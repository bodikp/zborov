from math import pi,cos,sin,sqrt,hypot
import bpy
from mathutils import Vector
from body import mesh
from fixtures import patch
from panels import smooth,tag,door,hatch,material,handles
from registration import cameras

def box(name,mat,pos,size,r=.002,joint=''):
    vs=[(pos[0]+i*size[0]/2,pos[1]+j*size[1]/2,pos[2]+k*size[2]/2)
        for i in [-1,1] for j in [-1,1] for k in [-1,1]]
    fs=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    o=tag(mesh(name,vs,fs),mat,joint)
    if r:
        mod=o.modifiers.new('Rolled edge','BEVEL')
        mod.width=r
        mod.segments=4
        mod.harden_normals=True
    return o

def oval(name,mat,at,r,joint=''):
    def p(u,v):
        t=u*2*pi;a=(v-.5)*pi
        return (at[0]+r[0]*cos(t)*cos(a),at[1]+r[1]*sin(t)*cos(a),at[2]+r[2]*sin(a))
    return patch(name,mat,36,16,p,joint)

def tube(name,mat,start,end,r,joint=''):
    d=Vector(end)-Vector(start)
    a=d.orthogonal().normalized()*r
    b=d.normalized().cross(a)
    return patch(name,mat,12,1,lambda u,v:Vector(start)+v*d+a*cos(2*pi*u)+b*sin(2*pi*u),joint)

def accessories(o,controls=None):
    front,rear=cameras(o)
    tree=front.bvh
    material('plate',(.009,.012,.017),.38,.03)
    material('white',(.82,.85,.88))
    material('emblem',(.009,.122,.054),.21,.42)
    for k in [-1,1]:
        back=k<0
        joint=hatch if back else ''
        h=.779 if back else .488
        x=-1.812 if back else 1.996
        box('Plate surround','seals',(x-k*.01,0,h),(.022,.544,.136),.008,joint)
        box('Display plate','plate',(x,0,h),(.006,.52,.11),.002,joint)
        for s in [-1,1]:
            box('Keyline','white',(x+k*.0036,s*.253,h),(.001,.002,.099),0,joint)
            box('Keyline','white',(x+k*.0036,0,h+.049*s),(.001,.506,.002),0,joint)
        # Real type geometry on the dealer plates.
        font=bpy.data.curves.new('Display lettering','FONT')
        font.body='Fabia';font.align_x='CENTER';font.align_y='CENTER'
        font.size=.078;font.extrude=.0006
        label=bpy.data.objects.new('Model designation',font)
        bpy.context.collection.objects.link(label)
        label.rotation_euler=(pi/2,0,pi/2*k)
        label.location=(x+k*.004,0,h)
        bpy.ops.object.select_all(action='DESELECT')
        label.select_set(True);bpy.context.view_layer.objects.active=label
        bpy.ops.object.convert(target='MESH')
        bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
        tag(label,'white',joint)
    for s in [-1,1]:
        # Bumper joins finish where the lamp edge meets the wing.
        for c,p1,p2 in [(front,(351,374),(412,396)),(rear,(405,331),(459,384))]:
            def seam(u,v):
                point,n=c.locate(p1[0]+(p2[0]-p1[0])*u,p1[1]+(p2[1]-p1[1])*u+.94*v)
                if abs(point.y)<.648:
                    raise ValueError(('Bumper split left the wing',point))
                point+=n*.002
                point.y=s*abs(point.y)
                return point
            patch('Bumper split','steel',42,2,seam)
    # Flat medallions with turned bezels. Use the outward-facing
    # normal at the centre instead of bending type over the bonnet.
    for k,origin,tilt,joint in [(1,(1.972,0,.743),.39,''),(-1,(-1.86,0,.954),.117,hatch)]:
        def medallion(y,z,h):
            return origin[0]+k*(h*cos(tilt)-z*sin(tilt)),k*y,origin[2]+z*cos(tilt)+h*sin(tilt)
        for r,d,h,mat in [(.045,.041,.009,'chrome'),(.041,.031,.01,'seals'),(.031,.027,.011,'chrome'),(.027,0,.012,'emblem')]:
            patch('Crest',mat,54,6,lambda u,v:medallion((r+(d-r)*v)*cos(2*pi*u),(r+(d-r)*v)*sin(2*pi*u),h+.001*sin(pi*v)),joint)
        patch('Bezel','steel',54,6,lambda u,v:medallion(.045*cos(2*pi*u),.045*sin(2*pi*u),.009-.044*v),joint)
        for j in range(5):
            a=pi/2+(j-2)*.287
            patch('Crest inset','white',5,3,lambda u,v:medallion((.034+.006*v)*cos(a+.126*(u-.5)),(.034+.006*v)*sin(a+.126*(u-.5)),.0116),joint)
    font=bpy.data.curves.new('Hatch lettering','FONT')
    font.body='Fabia';font.align_x='CENTER';font.align_y='CENTER'
    font.size=.046;font.shear=.21;font.extrude=.001
    label=bpy.data.objects.new('Rear script',font)
    bpy.context.collection.objects.link(label)
    label.rotation_euler=(pi/2,0,-pi/2+.15)
    label.location=(-1.84,-.411,.916)
    bpy.ops.object.select_all(action='DESELECT')
    label.select_set(True);bpy.context.view_layer.objects.active=label
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    tag(label,'chrome',hatch)
    box('Hatch release','seals',(-1.83,0,.858),(.037,.132,.011),.004,hatch)
    for s in [-1,1]:
        box('Plate light','crystal',(-1.836,s*.153,.858),(.032,.056,.009),.004,hatch)
    # Narrow spoiler with a light-catching rolled lip above the back glass.
    def lip(u,v):
        t=2*u-1;a=2*pi*v
        f=sqrt(max(0,1-max(0,(abs(t)-.9)/.1)**2))
        return -1.384+.049*t*t-.107*f*cos(a),t*.605,1.431-.022*t*t+.037*f*sin(a)
    patch('Spoiler','enamel',60,24,lip,hatch)
    box('Upper brake light','stop light',(-1.485,0,1.424),(.012,.32,.013),.004,hatch)
    tube('Hatch arm','seals',(-1.743,0,1.11),(-1.754,-.215,1.12),.012,hatch)
    tube('Hatch blade','seals',(-1.769,-.031,1.112),(-1.729,-.401,1.128),.008,hatch)
    oval('Wiper spindle','seals',(-1.733,0,1.11),(.025,.025,.025),hatch)
    tube('Roof aerial','seals',(-1.129,0,1.478),(-1.297,0,1.746),.0038)
    oval('Aerial foot','seals',(-1.136,0,1.477),(.04,.023,.018))
    # Tow eye below the valance.
    patch('Towing eye','enamel',32,8,lambda u,v:
          (-1.889+(.033+.007*cos(v*2*pi))*cos(u*2*pi),-.239+(.033+.007*cos(v*2*pi))*sin(u*2*pi),.326+.007*sin(v*2*pi)))
    tube('Eye mount','steel',(-1.866,-.239,.32),(-1.866,-.239,.381),.011)
    for s in [-1,1]:
        def side(x,z,h):
            p,n,_,_=tree.ray_cast(Vector((x,s*1.15,z)),Vector((0,-s,0)))
            if p is None:raise ValueError(('No wing',x,z))
            return p+n*h
        for back,(x,z) in enumerate(handles):
            joint=door(s,back)
            def bar(u,v):
                t=(1-u)*.984 if back else u
                X=(-.908+.594*u) if back else (-.308+.988*u)
                Z=.564-.043*X+.063*(v-.5)*(1-.98*t**18)
                if controls is not None:
                    i=4 if back else 3
                    X+=controls[i]*(1-u)+controls[i-1]*u
                    Z+=controls[6+i]*(1-u)+controls[5+i]*u
                return side(X,Z,.0015+.012*sin(v*pi)**.45*(1-t**16))
            patch('Protective rubbing strip','seals',64,8,bar,joint)
            def dish(u,v):
                dx,dz=.138*(u-.5),.12*(v-.5)
                r=hypot(dx/.058,dz/.048)
                return side(x+dx,z+dz,.00025-.017*smooth((1-r)/.68))
            patch('Handle dish','enamel',32,32,dish,joint)
            pos=side(x,z,.02)
            box('Pull handle','enamel',pos,(.158,.038,.032),.014,joint)
            for d in [-.057,.057]:
                oval('Handle foot','enamel',side(x+d,z,.008),(.018,.02,.013),joint)
        # Mirror head pivots with its door, including the reflecting face.
        joint=door(s,False)
        tube('Mirror bracket','seals',(.641,s*.69,1.014),(.566,s*.829,1.061),.025,joint)
        oval('Mirror plinth','seals',(.639,s*.72,1.013),(.072,.025,.04),joint)
        for j,mat in enumerate(['seals','enamel']):
            def mirror(u,v):
                a=u*2*pi
                b=((v-1) if not j else v)*pi/2
                return (.573+.062*cos(a)*cos(b),s*(.851+.123*sin(a)*cos(b)),1.077+(.078 if j else .043)*sin(b))
            patch('Mirror housing',mat,44,16,mirror,joint)
        oval('Mirror glass','chrome',(.526,s*.856,1.085),(.018,.104,.048),joint)
        for x in [1.18,-1.28]:
            def arch(u,v):
                a=pi*u*(.955 if x<0 else 1)
                r=.359+.036*v
                X=x+r*cos(a)
                Z=.304+(r+.003)*sin(a)
                return side(X,Z,.0006+.009*(1-v))
            patch('Folded arch flange','enamel',88,5,arch)
        patch('Sill','enamel',68,8,lambda u,v:side(-.897+1.686*u,.245+.033*v,.007*sin(pi*v)))
        rx,rz=(.893,.748) if controls is None else (.893+controls[5],.748+controls[11])
        oval('Side repeater','chrome',side(rx,rz,.003),(.021,.006,.019))
        oval('Repeater core','indicator',side(rx,rz,.007),(.009,.004,.011))
        if s==-1:
            patch('Filler lid perimeter','seals',60,2,
                  lambda u,v:side(-1.41+(.092+.002*v)*cos(u*2*pi),.875+(.092+.002*v)*sin(u*2*pi),.002))
