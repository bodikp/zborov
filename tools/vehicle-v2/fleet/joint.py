"""Jointly fit two camera corrections and a symmetric shell using E11 depth."""
import json,sys
from pathlib import Path
import numpy as np
from scipy import ndimage as nd
from scipy.spatial import ConvexHull
from PIL import Image,ImageDraw
from targets import regions,rear,traces,plates,side_windows
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from calibration import axes

base,dest=map(Path,sys.argv[1:3])
dest.mkdir(exist_ok=True,parents=True)
detail='--detail' in sys.argv
read=lambda p:json.loads(p.read_text())
if detail:
    # Reuse the coarse controls to restrain the SUV cabin during refinement.
    prior=np.array(read(base/'nodes.json')['kodiaq'])
    cabin=slice(3,10)
obs=read(Path(__file__).with_name('observations.json'))
poses=read(base/'poses.json')
types=read(base/'types.json')

def smooth(x):
    u=x.clip(0,1)
    return u*u*(3-2*u)

def controls(t):
    l,h,w=t['L']/2,t['H'],t['W']/2
    hood=l*({'fabia':.49,'kodiaq':.45,'sprinter':.736,'t5':.73}[t['key']])
    waist=h*({'fabia':.643,'kodiaq':.667,'sprinter':.488,'t5':.585}[t['key']])
    # Centre, influence radius and displacement scale for each axis.
    return np.array([
      [l,waist-.16,0, .48,.38,.54, 0,.046,.063],
      [l-.18,waist-.11,w-.14, .56,.39,.38, .078,.055,.038],
      [l-.03,.32,w-.18, .44,.32,.55, .061,.05,.04],
      [hood,waist,0, .61,.43,w, .09,.062,.035],
      [hood,waist,w, .56,.39,.405, .072,.054,.054],
      [hood-.70,h-.08,w*.48, .73,.38,w, .061,.022,.029],
      [-.31,waist,w, l*.79,.53,.38, .052,.031,.026],
      [-.54,h-.11,w, l*.78,.44,.45, .056,.02,.028],
      [-l+.40,h-.13,w*.6, .66,.39,w, .094,.046,.051],
      [-l+.10,waist,w*.58, .55,.54,w, .073,.048,.058],
      [-l+.18,.58,w-.17, .48,.41,.34, .061,.046,.035],
      [-l,.31,0, .41,.34,.54, 0,.054,.025],
    ])

def basis(p,t,nodes):
    x,y,z=p.T
    mirror=p.copy()
    mirror[:,2]=abs(z)
    influence=np.exp(-np.sum(((mirror[:,None,:]-nodes[:,:3])/nodes[:,3:6])**2,axis=2))
    l,h,r=t['L']/2,t['H'],t['r']
    axle=l-t['O']
    gap=np.hypot(np.minimum(abs(x-axle),abs(x-axle+t['B'])),np.maximum(0,y-r))
    pin=smooth((gap-r-.04)/.31)
    bounds=np.c_[smooth((l-abs(x))/.285),smooth((h-y)/.22)*smooth(y/.25),np.sign(z)*smooth(abs(z)/.52)]
    return (pin[:,None]*influence)[:,:,None]*bounds[:,None,:]*nodes[:,6:]

def sample(key,i,t,nodes):
    view=key+str(i+1)
    cam=poses[view]
    w,h,side,front,back,outline=obs[key][i]
    q=np.r_[cam['pose'],0.]
    R,f,c=axes(q,w,h)
    path=base/'final'
    depth=np.fromfile(path/(view+'.f32'),'<f4').reshape(h,w)
    labels=read(path/(view+'-materials.json'))
    ids=np.fromfile(path/(view+'-materials.u16'),'<u2').reshape(h,w)
    def layer(*names):
        return np.isin(ids,[j for j,a in enumerate(labels) if any(a.startswith(n+' ') for n in names)])
    def trace(poly):
        im=Image.new('L',(w,h))
        ImageDraw.Draw(im).polygon(poly,fill=1)
        return np.array(im)>0
    def xyz(y,x):
        return q[:3]+np.c_[(np.c_[x,y]+.5-c)/f,np.ones(len(x))]@R/depth[y,x,None]
    rows=[]
    def collect(name,mask,poly,weight,mode='part'):
        ref=trace(poly)
        if mode=='part':
            labels,n=nd.label(nd.binary_closing(mask,iterations=2))
            mask=mask&(labels==np.argmax(np.bincount(labels[ref],minlength=n+1)[1:])+1)
        if mode=='hull':
            y,x=np.where(mask)
            points=np.c_[x,y]
            hull=trace(points[ConvexHull(points).vertices].ravel().tolist())
            edge=hull&~nd.binary_erosion(hull)
            y,x=nd.distance_transform_edt(~mask,return_distances=False,return_indices=True)[:,edge]
        else:
            closed=nd.binary_fill_holes(nd.binary_closing(mask,iterations=2))
            y,x=np.where(mask&~nd.binary_erosion(closed))
        points=xyz(y,x)
        dist=nd.distance_transform_edt(~ref)-nd.distance_transform_edt(ref)
        dist=nd.gaussian_filter(dist-.5*np.sign(dist),1.)
        rows.append((name,points,np.array([dist,*np.gradient(dist)[::-1]]),weight))
    collect('shell',np.isfinite(depth),outline,3. if detail else 1.5,'outline')
    screen,lamp=regions[key][:2] if i==0 else rear[key][::-1]
    if screen:collect('screen',layer('safety glass'),screen,1.65)
    collect('lamp',layer('lamp cover') if not i else layer('stop light','clear optic','ribbed acrylic'),lamp,(24 if key=="kodiaq" else 13) if detail else 3.2)
    if not i:collect('grille',layer('radiator inset'),traces[key],14. if detail else 3.6,'hull')
    y,x=np.where(layer('safety glass'))
    flank=np.zeros_like(ids,dtype=bool)
    pos=xyz(y,x)
    keep=(pos[:,2]*side>t['W']*.346)&nd.binary_dilation(trace(side_windows[view]),iterations=13)[y,x]
    if screen:keep&=~nd.binary_erosion(trace(screen),iterations=2)[y,x]
    flank[y[keep],x[keep]]=True
    if keep.sum()>50:collect('side',flank,side_windows[view],.75,'hull')
    plate=xyz(*np.where(layer('plate'))).mean(0)
    # The visible tyre flank sits 21 mm inside the nominal body width.
    track=t['W']/2-(.021 if detail else 0.)
    hubs=[[t['L']/2-t['O']-j*t['B'],t['r'],side*track] for j in [0,1]]
    fixed=np.array([*hubs,plate])
    # Keep the old, misplaced plate mark only to reproduce frozen E12.
    marks=np.array([front[:2],back[:2],plates[view] if detail or view!='kodiaq1' else (51,95)])
    P=np.vstack([fixed]+[a[1] for a in rows])
    B=basis(P,t,nodes)
    B[:3]=0
    if detail and key=='kodiaq':
        P[3:]-=basis(P[3:],t,prior[cabin]).sum(1)
    scales=np.array([.37,.31,.96,3.2,2.7,q[5]*.13,1.15])
    def pose(p):
        a=q.copy()
        v=p[7*i:7*i+7]*scales
        a[:3]+=v[:3]@R
        a[[3,4,5,7]]+=v[3:]
        return a
    def project(p,X):
        a=pose(p)
        rot,F,C=axes(a,w,h)
        Z=(X-a[:3])@rot.T
        return C+F*Z[:,:2]/Z[:,2:]
    def calc(p):
        X=P+np.einsum('ijk,jk->ik',B,p[14:].reshape(-1,3))
        uv=project(p,X)
        J=np.zeros((len(P),2,len(p)))
        for j in range(7*i,7*i+7):
            trial=p.copy()
            trial[j]+=.0001
            J[:,:,j]=(project(trial,X)-uv)*10000
        for j in range(3):
            dx=np.eye(3)[j]*.0001
            J[:,:,14+j::3]=(project(p,X+dx)-uv)[:,:,None]*10000*B[:,None,:,j]
        err=[(uv[:3]-marks).ravel()]
        jac=[J[:3].reshape(-1,len(p))]
        wt=[np.repeat([72,72,8] if detail else [63,63,18],2)]
        start=3
        for name,points,d,weight in rows:
            part=slice(start,start+len(points))
            xy=uv[part,::-1].T-.5
            e,gx,gy=[nd.map_coordinates(m,xy,order=1,mode='nearest') for m in d]
            err.append(e)
            jac.append(np.einsum('ij,ijk->ik',np.c_[gx,gy],J[part]))
            wt.append(np.full(len(points),weight))
            start+=len(points)
        return np.concatenate(err),np.vstack(jac),np.concatenate(wt)
    return calc,pose

result={}
for key in obs:
    t=types[key]
    nodes=controls(t)
    if detail:
        # Paired rows along each lens and the radiator lip.
        nodes[:,6:]*=.55
        l,w=t['L']/2,t['W']/2
        level={'fabia':.75,'kodiaq':.951,'sprinter':.89,'t5':.967}[key]
        nodes=np.vstack([nodes,[
            [l-d,level+dy,w-dz,.294,.166,.241,.032,.029,.024]
            for d,dz in [(.055,.47),(.122,.259),(.335,.103)] for dy in [-.085,.084]
        ]])
        nodes=np.vstack([nodes,[
            [l-.03,level+dy,z,.306,.167,.236,0,.033,.023]
            for dy in [-.111,.083] for z in [0.,.26]
        ]])
        if key=='kodiaq':
            nodes[cabin,6:]=0
            nodes=np.vstack([nodes,[
                [-l+dx,.94+dy,w-dz,.32,.24,.23,.039,.034,.032]
                for dx,dz in [(.061,.28),(.20,.086)] for dy in [-.123,.115]
            ]])
    pairs=[sample(key,i,t,nodes) for i in range(2)]
    p=np.zeros(14+3*len(nodes))
    for j in range(12):
        err,J,w=[np.concatenate(a) for a in zip(*(fn(p) for fn,_ in pairs))]
        if j in [0,11]:print(key,j,round(np.average(abs(err),weights=w),3),err[:6].round(1))
        W=w/np.hypot(1.,err/8.)
        camera,body=((175 if key=='kodiaq' else 480),180) if detail else (210,540)
        penalty=np.diag(np.r_[np.full(14,camera),np.full(len(p)-14,body)])
        if '--pose' in sys.argv:penalty[14:,14:]*=100000000
        step=np.linalg.solve(J.T@(W[:,None]*J)+penalty,-J.T@(W*err)-penalty@p)
        p=np.clip(p+.62*step,-1.25,1.25)
    for i,(_,pose) in enumerate(pairs):
        poses[key+str(i+1)]['pose']=pose(p)[:8].tolist()
    nodes[:,6:]*=p[14:].reshape(-1,3)
    if detail and key=='kodiaq':
        nodes[cabin,6:]=-prior[cabin,6:]
    result[key]=nodes.round(6).tolist()
(dest/'poses.json').write_text(json.dumps(poses,indent=1)+'\n')
(dest/'nodes.json').write_text(json.dumps(result)+'\n')
name='detail' if detail else 'control'
with (dest/(name+'.js')).open('w') as out:
    source='E12' if detail else 'E11'
    print(f'// Generated by joint.py from paired {source} projections. Metres.\nexport const {name}={{',file=out)
    for key,rows in result.items():
        print('  '+key+':[',file=out)
        for row in rows:print('    '+json.dumps(row,separators=(',',':'))+',',file=out)
        print('  ],',file=out)
    print('};',file=out)
