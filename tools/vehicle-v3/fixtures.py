"""Registered lens apertures and separate mechanical fittings."""
from math import sin,cos,pi,sqrt
from mathutils import Vector
from body import mesh
from panels import material,tag
from registration import cameras

def patch(name,mat,n,m,fn,joint=''):
    verts=[fn(i/n,j/m) for j in range(m+1) for i in range(n+1)]
    faces=[]
    for j in range(m):
        for i in range(n):
            a=j*(n+1)+i
            faces.append((a,a+1,a+n+2,a+n+1))
    return tag(mesh(name,verts,faces),mat,joint)

def curve(p,t):
    a,b,c,d=[Vector(x) for x in p]
    return a*(1-t)**3+3*b*(1-t)**2*t+3*c*(1-t)*t*t+d*t**3

def bezier(top,lower,left,right):
    def at(u,v):
        a,b=curve(top,u),curve(lower,u)
        p=curve(left,v)-Vector(top[0]).lerp(Vector(lower[0]),v)
        q=curve(right,v)-Vector(top[-1]).lerp(Vector(lower[-1]),v)
        return a.lerp(b,v)+p.lerp(q,u)
    return at
head=bezier([(210,353),(250,320),(332,310),(381,323)],
            [(183,408),(236,408),(306,410),(351,374)],
            [(210,353),(197,367),(187,386),(183,408)],
            [(381,323),(376,345),(365,362),(351,374)])
tail=bezier([(378,229),(398,228),(429,231),(445,237)],
            [(294,358),(338,358),(380,349),(405,331)],
            [(378,229),(297,265),(298,306),(294,358)],
            [(445,237),(444,266),(426,305),(405,331)])
air=bezier([(174,472),(210,471),(274,476),(312,473)],
            [(182,508),(208,513),(257,515),(282,512)],
            [(174,472),(166,472),(166,507),(182,508)],
            [(312,473),(309,497),(298,509),(282,512)])

def finishes():
    material('optic bright',(.975,.98,.99),.081,.69)
    material('reflector',(.825,.846,.877),.094,.85)
    material('beam shade',(.18,.21,.23),.23,.52)
    material('headlamp lens',(.67,.73,.8),.09,.2,.067)
    material('indicator',(.55,.15,.015),.23,.18)
    material('stop light',(.31,.001,.008),.138,.51)
    material('garnet',(.165,.0008,.004),.177,.38)
    material('crystal',(.81,.84,.86),.11,.48)
    material('duct',(.003,.004,.005),.76,.01)

def face(cam,s,grid):
    def at(u,v,h=0):
        p,n=cam.locate(*grid(u,v))
        p+=n*h
        p.y=abs(p.y)*s
        return p
    return at

def rim(at,mat,width,h):
    for edge in [0,1]:
        patch('Edge return',mat,44,4,lambda u,v:at(u,edge+(1-2*edge)*width*v,h+.001*sin(pi*v)))
        patch('End return',mat,5,24,lambda u,v:at(edge+(1-2*edge)*width*.53*u,v,h+.001*sin(pi*u)))

def lamps(pair,s):
    cam,back=pair
    at=face(cam,s,head)
    patch('Headlamp back','beam shade',44,20,lambda u,v:at(u,v,-.047))
    for edge in [0,1]:
        patch('Bucket ledge','reflector',56,6,lambda u,v:at(u,edge,.005-.054*v))
        patch('Bucket side','reflector',6,32,lambda u,v:at(edge,v,.005-.054*u))
    rim(at,'seals',.066,.004)
    rim(lambda u,v,h:at(.027+.946*u,.052+.896*v,h),'chrome',.054,.0045)
    # Independent fluted reflector cells and bulb shields.
    for center,w,z,r in [(.372,.306,.629,.266),(.787,.132,.491,.331)]:
        def bowl(u,v,h):
            a=u*2*pi
            x=cos(a);y=sin(a)
            return at(center+w*v*x*(1+.25*y*y),z+r*v*y*(1+.26*x*x),h)
        patch('Reflector cup','optic bright',80,9,lambda u,v:bowl(u,v,-.038+.037*v*v+.0013*v*cos(u*32*pi)))
        patch('Reflector lip','reflector',64,4,lambda u,v:bowl(u,.919+.081*v,.005+.001*sin(pi*v)))
        patch('Bulb','beam shade',40,5,lambda u,v:bowl(u,v*.214,-.012-.006*v*v))
        patch('Bulb rim','chrome',40,4,lambda u,v:bowl(u,.16+.063*v,-.011))
    patch('Upper reflector','crystal',96,10,lambda u,v:at(.046+.905*u,.102+.209*v+.067*sin(u*pi),.004+.00075*cos(86*pi*u)))
    patch('Bulb tip','indicator',12,8,lambda u,v:at(.749+.053*u,.167+.118*v,.006))
    patch('Dividing bar','reflector',48,5,lambda u,v:at(.061+.83*u,.307+.065*v+.065*sin(u*pi),.006+.001*sin(v*pi)))
    patch('Angled lamp separator','chrome',8,28,lambda u,v:at(.654-.053*v+.026*u,.351+.436*v,.003+.002*sin(pi*u)))
    for i in range(6):
        patch('Prism','optic bright' if i%2 else 'beam shade',36,4,lambda u,v:at(.117+.453*u,.425+.018*i+.009*v-.055*u,-.004+.001*sin(pi*v)))
    for i in range(10):
        # Radial silver facets terminate against a separate cut-off shelf.
        patch('Mirror facet','crystal' if i%3 else 'chrome',4,10,lambda u,v:
            at(.142+.044*i+.024*u,.576+.255*v-.071*(u+i)/10,-.014+.008*v+.001*sin(pi*u)))
    patch('Clear shell','headlamp lens',44,24,lambda u,v:at(.023+.954*u,.04+.92*v,.008+.009*sin(u*pi)*sin(v*pi)))
    rear=face(back,s,tail)
    patch('Tail housing','stop light',48,36,lambda u,v:rear(u,v,.004+.011*sin(pi*u)*sin(pi*v)))
    rim(rear,'garnet',.03,.005)
    signals=[(.397,.594,.491),(.728,.827,.307)]
    for v0,v1,w in signals:
        patch('Clear signal','reflector' if v0<.7 else 'beam shade',64,16,lambda u,v:rear(.032+(.089 if v0>.7 else 0)+w*u,v0+(v1-v0)*v,.0057+.011*sin(pi*(.026+w*u))*sin(pi*(v0+(v1-v0)*v))+.0007*cos(44*pi*u)+.00072*sin(14*pi*v)))
    for v0,v1,w in signals:
        for j in range(1,12):
            def facet(u,v):
                a=.033+(.089 if v0>.7 else 0)+w*(j+.28*u)/12
                b=v0+(v1-v0)*v
                return rear(a,b,.007+.011*sin(pi*a)*sin(pi*b)+.0007*sin(pi*u))
            patch('Clear dividing prism','crystal' if j%2 else 'beam shade',3,8,facet)
    for j in range(14):
        def flute(u,v):
            a=.566+.026*j+.019*u
            b=.123+.688*v
            return rear(a,b,.0049+.011*sin(pi*a)*sin(pi*b)+.00064*sin(pi*u))
        patch('Red optics','stop light' if j%4 else 'garnet',4,26,flute)
    for k in range(3):
        patch('Tail reflector','garnet',54,8,lambda u,v:rear(.53+.405*u,.215+.239*k+.027*sin(pi*u)+.073*v,.006+.011*sin(pi*(.53+.405*u))*sin(pi*(.215+.239*k+.027*sin(pi*u)+.073*v))+.0008*sin(v*pi)))
    duct=face(cam,s,air)
    patch('Corner vent','duct',48,20,lambda u,v:duct(u,v,-.026))
    for edge in [0,1]:
        patch('Vent ledge','seals',44,4,lambda u,v:duct(u,edge,.003-.031*v))
        patch('Vent side','seals',4,30,lambda u,v:duct(edge,v,.003-.031*u))
    rim(duct,'seals',.053,.004)
    for h in [.32,.62]:
        patch('Louvre','seals',36,4,lambda u,v:duct(.04+.92*u,h+.077*v,-.006+.003*sin(v*pi)))

def grille(cam,controls=None):
    def front(y,z,d):
        p,n,_,_=cam.bvh.ray_cast(Vector((2.25,y,z)),Vector((-1,0,0)))
        return p+n*d
    def outline(u,v,h=0):
        t=2*u-1
        width=.324-.068*(1-v)**1.64-.014*v**9
        p=front(width*t,.559+.023*t*t+v*(.227-.037*t*t),h)
        if controls is not None:
            dy,dz,dx=[controls[j]*v+controls[j+1]*(1-v) for j in (12,14,16)]
            p+=Vector((dx*t*t,dy*t,dz*t*t))
        return p
    if controls is not None:
        for edge in (0,1):
            patch('Grille side wall','seals',6,36,lambda u,v:outline(edge,v,.005)-Vector((.048*u,0,0)))
            patch('Grille return','seals',80,5,lambda u,v:outline(u,edge,.005)-Vector((.048*v,0,0)))
    patch('Radiator','duct',80,28,lambda u,v:outline(u,v,.002))
    rim(outline,'chrome',.035,.005)
    for k in range(19):
        patch('Vertical slat','seals',6,18,lambda u,v:outline(.031+.051*k+.022*u,.044+.72*v,.004+.006*sin(pi*u)))
    patch('Grille crown','chrome',80,10,lambda u,v:outline(u,.786+.214*v-.157*(1-v)*max(0,1-abs(2*u-1)*4)**2,.009+.002*sin(v*pi)))
    lower=lambda u,v,d:front((u-.5)*(.515-.032*(2*v-1)**8),.306+.109*v+.008*(2*u-1)**2,d)
    patch('Lower radiator','duct',56,16,lambda u,v:lower(u,v,.003))
    rim(lower,'seals',.065,.005)
    for k in range(22):
        patch('Airfoil','seals',5,16,lambda u,v:lower(.034+.0435*k+.014*u,.048+.901*v,.005+.004*sin(pi*u)))

def fittings(o,controls=None):
    finishes()
    a,b=cameras(o)
    for s in [-1,1]:lamps((a,b),s)
    grille(a,controls)

def punch(parts,cam):
    # A physical opening behind each bowl. Use the boundary only to cut
    # the master. Reflectors and glass are independently editable geometry.
    from functools import lru_cache
    from panels import split
    from math import hypot
    for grid,top,bottom in [(head,.84,.556),(air,.456,.248)]:
        loop=[grid(t/16,0) for t in range(16)]+[grid(1,t/16) for t in range(16)]
        loop+=[grid(1-t/16,1) for t in range(16)]+[grid(0,1-t/16) for t in range(16)]
        lines=[]
        for i,a in enumerate(loop):
            d=(loop[(i+1)%len(loop)]-a).normalized()
            lines.append((a.x,a.y,d.x,d.y))
        @lru_cache(maxsize=None)
        def field(x,y,z):
            if x<1.378 or z>top or z<bottom or abs(y)<.24:return -140
            u,v=cam.project(x,y,z)
            inside=False
            dist=1e6
            for j,(a,b,dx,dy) in enumerate(lines):
                c,d=loop[(j+1)%len(loop)]
                if (b>v)!=(d>v) and u<a+(v-b)*(c-a)/(d-b):inside=not inside
                h=max(0,min((c-a)*dx+(d-b)*dy,(u-a)*dx+(v-b)*dy))
                dist=min(dist,hypot(u-a-h*dx,v-b-h*dy))
            return (dist if inside else -dist)-.55
        # Extra local triangles resolve corners without introducing a
        # full-body subdivision level or changing the underlying surface.
        split_faces=[]
        for f in parts:
            if len(f)!=3 or not all(p[0]>1.36 and bottom-.078<p[2]<top+.078 and abs(p[1])>.21 for p in f):
                split_faces.append(f)
                continue
            a,b,c=f
            ab,bc,ca=[tuple((i+j)*.5 for i,j in zip(p,q)) for p,q in [(a,b),(b,c),(c,a)]]
            split_faces.extend([[a,ab,ca],[ab,b,bc],[ca,bc,c],[ca,ab,bc]])
        _,parts=split(split_faces,field)
    return parts
