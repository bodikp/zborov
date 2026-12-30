import bpy
from collections import defaultdict
from math import sin,cos,pi,hypot
from mathutils import Vector
from body import mesh

# All coordinates remain in the parked vehicle frame. Export carries the
# pivot metadata consumed by assets/vehicles/rig.js, in glTF coordinates.
def door(s,rear):
    return ('Rear doors' if rear else 'Front doors')+f':y:{-1.1*s}:{-.313 if rear else .729}:0:{-s*.729}'
handles=[(-.166,.857),(-1.078,.893)]
hatch='Hatch:z:-1.41:-1.303:1.43:0'
bonnet='Bonnet:z:1.04:.918:.979:0'

def material(name,rgb,rough=.39,metal=.05,alpha=1):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=(*rgb,1)
    bs.inputs['Roughness'].default_value=rough
    bs.inputs['Metallic'].default_value=metal
    if alpha<1:
        m.surface_render_method='BLENDED'
        bs.inputs['Alpha'].default_value=alpha
    return m

def materials(alloy=False):
    paint=material('enamel',(.93,.665,.14) if alloy else (.535,.552,.577),.213,.39 if alloy else .54)
    coat=paint.node_tree.nodes.get('Principled BSDF').inputs
    coat['Coat Weight'].default_value=.61
    coat['Coat Roughness'].default_value=.152
    material('seals',(.008,.011,.015),.46)
    material('safety glass',(.042,.061,.068),.076,.29,.53)
    material('tyres',(.009,.01,.011),.645)
    material('wheel alloy',(.53,.545,.555),.195 if alloy else .29,.77 if alloy else .39)
    material('steel',(.064,.07,.074),.28,.6)
    material('chrome',(.71,.74,.76),.14,.86)
    material('upholstery',(.048,.052,.06),.86,0)

def tag(o,name,joint=''):
    o.data.materials.append(bpy.data.materials[name])
    if joint:o['joint']=joint
    for p in o.data.polygons:p.use_smooth=True
    return o

def split(faces,field):
    # Split the two sides along the SAME interpolated edge, including
    # the vertex normals. A part stays flush when the joint is at rest.
    inner,outer=[],[]
    for face in faces:
        d=[field(*p[:3]) for p in face]
        if min(d)>=0:inner.append(face);continue
        if max(d)<=0:outer.append(face);continue
        groups=([],[])
        for i,b in enumerate(face):
            a=face[i-1]
            u,v=d[i-1],d[i]
            if u*v<0:
                t=u/(u-v)
                point=tuple(x+(y-x)*t for x,y in zip(a,b))
                for g in groups:g.append(point)
            if v>=0:groups[0].append(b)
            if v<=0:groups[1].append(b)
        for g,dest in zip(groups,(inner,outer)):
            if len(g)>=3:dest.append(g)
    return inner,outer

def smooth(t):return max(0,min(1,t))**2*(3-2*max(0,min(1,t)))
def base(x):return 1.009-.041*x
def center(z):return -.311-.046*smooth((z-.93)/.48)
def aft(z):
    return -1.336+.496*(1-smooth((z-.28)/.75))+.094*smooth((z-1.05)/.36)
def ahead(z):return .766-.04*smooth((z-.37)/.62)-1.41*max(0,z-.988)

def envelope(x,y,z):
    return min(abs(y)-.585,z-.286,1.422-z,x-aft(z),ahead(z)-x)

def aperture(x,y,z):
    a=x+.316
    curve=.127 if a<0 else .027
    bottom=base(x)
    back=-1.272+.176*(z-1.05)
    # radius at the bottom rear corner of the rear quarter glass
    dx=max(0,curve-(x-back))
    dz=max(0,curve-z+bottom)
    return min(z-bottom,1.413-z,x-back,ahead(z)-.044-x,curve-hypot(dx,dz),
               abs(x-center(z))-.064)
def windshield(x,y,z):
    return min(x-.142+.084*(abs(y)/.61)**2,.974-x-.144*(y/.66)**2,
               .542+.126*(x-.134)-abs(y),z-.974)
def rear_window(x,y,z):
    return min(-x-1.298,z-1.076,1.37-z,.672-.209*(z-1.071)-abs(y))
def rear_lid(x,y,z):
    return min(-x-1.314,z-.646,.557+.109*smooth((z-.897)/.143)-.047*smooth((z-1.08)/.32)-abs(y))
def hood(x,y,z):
    return min(x-.975+.144*(y/.66)**2,1.943-x-.34*(abs(y)/.64)**5,
               .644-.085*(x-.84)-abs(y),z-.766)

def separate(o,relief=None):
    dg=bpy.context.evaluated_depsgraph_get()
    g=o.evaluated_get(dg).data
    g.calc_loop_triangles()
    points=[tuple(v.co)+tuple(v.normal) for v in g.vertices]
    body=[]
    out=defaultdict(list)
    for tri in g.loop_triangles:
        face=[points[j] for j in tri.vertices]
        c=sum((Vector(q[:3]) for q in face),Vector())/3
        if c.z<.18 or any(abs(c.x-x)<.36 and c.z<.67 and
           (abs(abs(c.y)-.46)<.0001 or abs(tri.normal.y)<.00001) for x in [1.18,-1.28]):
            out['seals',''].append(face)
        else:body.append(face)
    def glass(parts,joint,field,gap):
        a,paint=split(parts,field)
        b,border=split(a,lambda *p:field(*p)-gap)
        out['seals',joint].extend(border)
        if relief:b=relief(b,.012 if joint and 'doors' in joint else .006,joint)
        out['safety glass',joint].extend(b)
        return paint
    def cut(parts,field):
        a,b=split(parts,field)
        part,line=split(a,lambda *p:field(*p)-.004)
        if relief:line=relief(line,.006,'')
        out['seals',''].extend(line)
        return part,b
    doors,body=cut(body,envelope)
    for s in [1,-1]:
        side=[f for f in doors if f[0][1]*s>0]
        front,back=cut(side,lambda x,y,z:x-center(z))
        for rear,part in enumerate([front,back]):
            joint=door(s,rear)
            black,part=split(part,lambda x,y,z:min(z-base(x),1.414-z,max(.072-abs(x-center(z)),z-1.392,x-ahead(z)+.042)))
            out['seals',joint].extend(black)
            part=glass(part,joint,aperture,.012)
            if rear:
                # Fixed triangular light in the moving rear door.
                pane=out['safety glass',joint]
                bar,remainder=split(pane,lambda x,y,z:.012-abs(x+1.027-.055*(z-1.05)))
                out['safety glass',joint]=remainder
                out['seals',joint].extend(bar)
            # Split at the four limits separately. A small circular field
            # can miss the interior of a large, almost planar triangle.
            cx,cz=handles[rear]
            for axis,limit,sign in [(0,cx-.068,1),(0,cx+.068,-1),(2,cz-.059,1),(2,cz+.059,-1)]:
                part,rest=split(part,lambda *p:(p[axis]-limit)*sign)
                out['enamel',joint].extend(rest)
            assert part
    lid,body=cut(body,rear_lid)
    # Cut the plate pocket out of the hatch and loft the return onto
    # the original pressing, preserving the original edge at the join.
    pocket,lid=split(lid,lambda x,y,z:min(.485-abs(y),.132-abs(z-.798)))
    from fixtures import patch
    from registration import cameras
    tree=cameras(o)[0].bvh
    def recess(u,v):
        y,z=1.024*(u-.5),.798+.294*(v-.5)
        p,n,_,_=tree.ray_cast(Vector((-2.18,y,z)),Vector((1,0,0)))
        d=hypot(max(0,abs(y)-.269),max(0,abs(z-.775)-.055))-.023
        p.x-=.001
        p.x+=(max(0,-1.788-p.x))*smooth((.034-d)/.031)
        p.x-=.008*smooth((z-.86)/.008)*(1-smooth((z-.88)/.061))*(1-smooth((abs(y)-.432)/.072))
        return p
    patch('Plate well','enamel',90,52,recess,hatch)
    out['enamel',hatch].extend(glass(lid,hatch,rear_window,.017))
    cover,body=cut(body,hood)
    out['enamel',bonnet].extend(cover)
    sidepost,body=split(body,lambda x,y,z:min(x-.08,abs(y)-(.541+.126*(x-.134) if relief else .519),z-.985,1.417-z,x-ahead(z)+.055,.983-.156*(abs(y)/.66)**2-x))
    material('A pillar',(.007,.009,.011),.29,.14)
    out['A pillar',''].extend(sidepost)
    valance,body=split(body,lambda x,y,z:min(x-1.538,.271-z-.023*(abs(y)/.778)**2))
    out['seals',''].extend(valance)
    out['enamel',''].extend(glass(body,'',windshield,.031))
    from fixtures import punch
    camera=cameras(o)[0]
    for key in [('enamel',''),('enamel',bonnet)]:
        out[key]=punch(out[key],camera)
    for (name,joint),parts in out.items():
        if not parts:continue
        ids={}
        fs=[]
        for face in parts:
            loop=list(dict.fromkeys(ids.setdefault(q,len(ids)) for q in face))
            if len(loop)>=3:fs.append(loop)
        piece=tag(mesh((joint.split(':')[0] or 'Body')+' '+name,[q[:3] for q in ids],fs),name,joint)
        piece.data.normals_split_custom_set_from_vertices([Vector(q[3:]).normalized() for q in ids])
    o.hide_render=True
    o.hide_set(True)

def wheels(alloy=False):
    for x,track in [(1.18,.718),(-1.28,.713)]:
      for s in [-1,1]:
        joint=f'wheel:{x}:.293:{-track*s}'
        def lathe(name,profile,n=72):
            verts=[];faces=[]
            for i in range(n):
                t=i*2*pi/n
                for j,(r,h) in enumerate(profile):
                    if alloy and name!='tyres':r*=1.063
                    verts.append((x+r*cos(t),s*(track+h),.293+r*sin(t)))
                    if not j:continue
                    a=i*len(profile)+j;b=((i+1)%n)*len(profile)+j
                    f=[a-1,a,b,b-1]
                    faces.append(f if s==1 else f[::-1])
            tag(mesh(name,verts,faces),name,joint)
        lathe('tyres',[(.18,-.064),(.218,-.087),(.265,-.081),(.288,-.065),(.293,-.046),
            (.293,-.028),(.287,-.026),(.287,-.021),(.293,-.019),
            (.293,-.004),(.287,-.002),(.287,.002),(.293,.004),
            (.293,.019),(.287,.021),(.287,.026),(.293,.028),
            (.293,.046),(.288,.065),(.265,.081),(.236,.087),(.208,.08),(.195,.079),(.177,.067),(.18,-.064)])
        lathe('steel',[(.001,-.06),(.178,-.066),(.184,.069),(.172,.067),(.137,.024),(.079,.048),(.001,.051)])
        lathe('wheel alloy',[(.17,.066),(.192,.071),(.194,.078),(.191,.081),(.182,.081),(.18,.079),(.179,.082),(.162,.079),(.153,.074),(.152,.062)])
        lathe('wheel alloy',[(.094,.059),(.089,.08),(.059,.086),(.055,.085),(.054,.081),(.052,.086),(.001,.089)])
        # Sidewall mould rings and a rounded shoulder outside the rim.
        for r,h in [(.198,.081),(.204,.081),(.253,.084)]:
            lathe('tyres',[(r-.002,h-.002),(r,h+.001),(r+.002,h+.001),(r+.003,h-.003)])
        lathe('chrome',[(.034,.087),(.035,.09),(.038,.09),(.039,.087)])
        lathe('emblem' if alloy else 'wheel alloy',[(.001,.091),(.034,.091),(.035,.089)])
        # Repeated diagonal sipes on the outer shoulder.
        verts=[];faces=[]
        for k in range(74):
            start=len(verts)
            for j,(r,h) in enumerate([(.2929,.037),(.293,.05),(.2884,.066),(.276,.077)]):
                for edge in (0,1):
                    t=2*pi*k/74+.013*edge+.007*j
                    verts.append((x+r*cos(t),s*(track+h),.293+r*sin(t)))
                if j:
                    a=start+2*j
                    faces.append([a-2,a-1,a+1,a])
        tag(mesh('Shoulder groove',verts,faces),'duct',joint)
        count=5 if alloy else 7
        for j in range(count):
            verts=[];faces=[]
            for a in range(11):
                t=a/10
                r=(.064+.105*t)*(1.063 if alloy else 1)
                for b in range(9):
                    u=b/4-1
                    angle=2*pi*j/count+(.102*sin(pi*t) if alloy else 0)+u*((.461-.192*t+.202*(2*t-1)**6) if alloy else (.45-.169*t+.135*(2*t-1)**4))
                    h=.078+.007*cos(t*pi)-.023*u**8+.003*sin(pi*t)-(.011*sin(t*pi)+.009*sin(t*pi)*u if alloy else 0)
                    verts.append((x+r*cos(angle),s*(track+h),.293+r*sin(angle)))
                    i=a*9+b
                    if a*b:faces.append([i-10,i-9,i,i-1][::s])
            tag(mesh('Hub cap spoke',verts,faces),'wheel alloy',joint)
        from trim import oval
        for j in range(5):
            a=2*pi*j/5
            oval('Recessed lug','steel',(x+.048*cos(a),s*(track+.086),.293+.048*sin(a)),(.010,.005,.010) if alloy else (.004,.002,.004),joint)
