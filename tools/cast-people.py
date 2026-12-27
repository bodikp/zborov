"""Bake modular clothed hm08 actors. See assets/life/cast.md for inputs and rebuild."""
import io
import json
import os
import re
import sys
from pathlib import Path
from zipfile import ZipFile

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import maximum_filter
from cast_glb import Character
from cast_motion import motions


def obj(text, base=False):
    points, uv, tris, groups = [], [], [], {}
    group = ''
    for line in text.splitlines():
        if line.startswith('v '):
            points.append(list(map(float,line.split()[1:4])))
        elif line.startswith('vt '):
            u,v = map(float,line.split()[1:3])
            uv.append([u,1-v])
        elif line.startswith('g '):
            group=line.split()[1]
            groups.setdefault(group,set())
        elif line.startswith('f '):
            f=[tuple(int(i)-1 for i in token.split('/')[:2]) for token in line.split()[1:]]
            if base:
                groups[group].update(i for i,j in f)
                if group!='body':continue
            for j in range(2,len(f)):
                tris.append([f[0],f[j-1],f[j]])
    return np.array(points),np.array(uv),np.array(tris),groups


def shape(base,changes):
    p=base.copy()
    for key,value in changes.items():
        delta=np.loadtxt(data/'targets'/(key+'.target.gz'))
        p[delta[:,0].astype(int)]+=delta[:,1:]*value
    return p


def expressions(base, child):
    expr='expression/units/caucasian/'
    return np.stack([
        base,
        shape(base,{'head/head-rectangular':.48,'chin/chin-width-incr':.58,'nose/nose-curve-convex':.64,
                    'nose/nose-scale-depth-incr':.43,'mouth/mouth-scale-horiz-decr':.33,
                    'eyebrows/eyebrows-trans-down':.26,'head/head-age-incr':0 if child else .4}),
        shape(base,{'head/head-round':.47,'chin/chin-height-decr':.38,'nose/nose-point-up':.38,
                    'nose/nose-scale-horiz-incr':.32,'mouth/mouth-scale-horiz-incr':.44,
                    'cheek/r-cheek-volume-incr':.48,'cheek/l-cheek-volume-incr':.48,
                    'eyebrows/eyebrows-trans-up':.27}),
        shape(base,{expr+'eye-left-closure':1,expr+'eye-right-closure':1}),
        shape(base,{expr+'mouth-corner-puller':.52,expr+'mouth-open':.21,
                    expr+'eyebrows-left-up':.20,expr+'eyebrows-right-up':.20})
    ])


def texture(path):
    return Image.open(io.BytesIO(pack.read(path)))


def visible_skin(file,uv,faces):
    # Transfer only the UV islands used by the clothed model.
    im=texture(file).convert('RGB')
    mask=Image.new('L',im.size)
    draw=ImageDraw.Draw(mask)
    for triangle in (uv[faces[:,:,1]]*im.size).astype(int):
        draw.polygon([tuple(p) for p in triangle],fill=255)
    mask=Image.fromarray(maximum_filter(np.asarray(mask),size=15))
    return Image.composite(im,Image.new('RGB',im.size,(138,97,75)),mask)


def garment(key,poses,weights):
    path=next(p for p in pack.namelist() if '/'+key+'/' in p and p.endswith('.mhclo'))
    meta=pack.read(path).decode('latin1')
    folder=os.path.dirname(path)
    def attr(s,k):
        match=re.search(r'^'+k+r'\s+([^\n\r]+)',s,re.M)
        return match[1].strip() if match else ''
    file=os.path.join(folder,attr(meta,'obj_file'))
    vertices,uv,tri,_=obj(pack.read(file).decode('latin1'))
    matpath=os.path.normpath(os.path.join(folder,attr(meta,'material')))
    mat=pack.read(matpath).decode('latin1')
    def image(field):
        f=attr(mat,field)
        if f:
            path=os.path.join(os.path.dirname(matpath),f)
            if path in pack.namelist():return texture(path)
    # hm08 mapping rows are reference triangles, barycentric coordinates and offsets.
    rows=[]
    deleted=set()
    in_map=False
    for line in meta.splitlines():
        values=line.split()
        if not values:continue
        if values[0]=='verts':in_map=True
        elif values[0]=='delete_verts':in_map=False
        elif in_map and values[0].isdigit():
            row=list(map(float,values))
            rows.append(row if len(row)>1 else [row[0],0,0,1,0,0,0,0,0])
        elif not in_map and values[0].isdigit():
            for lo,hi in re.findall(r'(\d+)(?:\s*-\s*(\d+))?',line):
                deleted.update(range(int(lo),int(hi or lo)+1))
    assert len(rows)==len(vertices),key
    scales=[]
    for j,axis in enumerate('xyz'):
        a,b,d=attr(meta,axis+'_scale').split()
        scales.append(abs(poses[:,int(a),j]-poses[:,int(b),j])/float(d))
    mapping=np.asarray(rows)
    ids=mapping[:,:3].astype(int)
    bary=mapping[:,3:6]
    fitted=np.einsum('pvij,vi->pvj',poses[:,ids],bary)+np.stack(scales,axis=1)[:,None,:]*mapping[:,6:]
    w=np.einsum('vij,vi->vj',weights[ids],bary)
    return fitted,uv,tri,w,deleted,image('diffuseTexture'),image('normalmapTexture')


spec={
    'man':('male',['short04','short02','afro01'],['male_casualsuit05','male_casualsuit03','male_worksuit01','male_elegantsuit01'],'shoes01'),
    'woman':('female',['bob01','ponytail01','braid01','short03'],['female_elegantsuit01','female_casualsuit01','male_casualsuit01'],'shoes04'),
    'child':('male',['short02','short04','bob01','ponytail01'],['male_casualsuit01','male_casualsuit02','male_worksuit01','male_casualsuit03'],'shoes05')
}
targets=['angular','round','blink','smile']


def build(subject):
    sex,hair,outfits,shoes=spec[subject]
    child=subject=='child'
    vertices,uv,faces,groups=obj((data/'3dobjs/base.obj').read_text(),True)
    age='child' if child else 'young'
    base=shape(vertices,{'macrodetails/caucasian-'+sex+'-'+age:1})
    refine={'hands/l-hand-fingers-distance-decr':.58,'hands/r-hand-fingers-distance-decr':.58}
    if child:
        refine.update({'head/head-age-decr':.33,'torso/measure-shoulder-dist-decr':.26,
                       'arms/l-upperarm-shoulder-muscle-decr':.21,'arms/r-upperarm-shoulder-muscle-decr':.21,
                       'eyebrows/eyebrows-trans-up':.16})
    base=shape(base,refine)
    poses=expressions(base,child)
    rig=json.loads((data/'rigs/standard/rig.cmu_mb.json').read_text())
    weights=np.zeros((len(base),len(rig)))
    for k,v in json.loads((data/'rigs/standard/weights.cmu_mb.json').read_text())['weights'].items():
        vals=np.array(v)
        weights[vals[:,0].astype(int),list(rig).index(k)]=vals[:,1]
    fitted=garment(shoes,poses,weights)
    origin=np.array([0,fitted[0][0,:,1].min(),0])
    def metric(p):return (p-origin)*.1
    def pivot(b):
        h=b['head']
        index=list(groups[h['cube_name']]) if 'cube_name'in h else h['vertex_indices']
        return metric(base[index].mean(0))
    joints={key:pivot(b) for key,b in rig.items()}
    parents={key:b['parent'] for key,b in rig.items()}
    asset=Character(joints,parents)

    def piece(key,name,face=False,values=None,alpha=False):
        p,tex,tri,w,delete,im,norm=values or garment(key,poses,weights)
        if face:
            w[:]=0
            w[:,asset.ids['Head']]=1
        if im is None:raise ValueError('No material for '+key)
        if name=='Eyes':
            colour={'man':'brown','woman':'brownlight','child':'brownlight'}[subject]
            im=texture('eyes/materials/'+colour+'_eye.png')
            p[3:]=p[0]
        mat=asset.material(name,im,norm,alpha,1024 if face else 1536,.20 if name=='Eyes' else .72)
        asset.mesh(name,metric(p),tex,tri,w,mat,targets if face else ())
        return delete

    shoe_delete=piece(shoes,'Shoes',values=fitted)
    piece('high-poly','Eyes',True,alpha=True)
    piece('eyebrow001','Brows',True,alpha=True)
    piece('eyelashes01','Lashes',True,alpha=True)
    piece('teeth_base','Teeth',True)
    for k in hair:
        piece(k,'Hair_'+k,True,alpha=True)
    # Split skin by actual garment coverage. Never export an undressed body.
    cuts={}
    for k in outfits:
        delete=piece(k,'Outfit_'+k)
        assert len(delete)>1000,k
        cuts[k]=~np.isin(faces[:,:,0],list(delete|shoe_delete)).all(1)
    common=np.logical_and.reduce(list(cuts.values()))
    visible=np.logical_or.reduce(list(cuts.values()))
    diffuse=next(p for p in pack.namelist() if p.startswith('skins/young_caucasian_'+sex+'/') and p.endswith('.png'))
    skin=asset.material('Skin',visible_skin(diffuse,uv,faces[visible]),size=2048,rough=.56)
    asset.mesh('Face',metric(poses),uv,faces[common],weights,skin,targets)
    for k,c in cuts.items():
        if np.any(c&~common):
            asset.mesh('Cuffs_'+k,metric(poses),uv,faces[c&~common],weights,skin)
    # Each foot is represented by its actual sole, so the same motion can be fitted to all three bodies.
    feet=metric(fitted[0][0])
    soles={}
    for side,sign in [('Left',1),('Right',-1)]:
        points=feet[(feet[:,0]*sign>0)&(feet[:,1]<.068)]
        toe=points[:,2]>joints[side+'ToeBase'][2]
        soles[side+'Foot']=points[~toe]
        if toe.any():soles[side+'ToeBase']=points[toe]
    for action in motions(bvh,joints,parents,soles,child):asset.animation(*action)
    asset.save(output/(subject+'.glb'))
    print(subject, 'height',round(metric(base[:13380])[:,1].max(),3), 'head',joints['Head'].round(3), 'bytes',len(asset.data))


if __name__=='__main__':
    data,packfile,bvh,output=map(Path,sys.argv[1:5])
    output.mkdir(parents=True,exist_ok=True)
    with ZipFile(packfile) as pack:
        for subject in sys.argv[5:] or spec:
            build(subject)
