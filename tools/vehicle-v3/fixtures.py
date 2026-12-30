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
    material('optic bright',(.96,.97,.98),.12,.13)
    material('reflector',(.68,.72,.76),.15,.69)
    material('beam shade',(.18,.21,.23),.23,.52)
    material('headlamp lens',(.67,.73,.8),.09,.2,.067)
    material('indicator',(.55,.15,.015),.23,.18)
    material('stop light',(.35,.002,.007),.151,.29)
    material('garnet',(.25,.001,.006),.24,.31)
    material('crystal',(.78,.8,.87),.19,.23)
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
    patch('Headlamp back','beam shade',44,20,lambda u,v:at(u,v,.001))
    rim(at,'seals',.052,.004)
    rim(lambda u,v,h:at(.027+.946*u,.052+.896*v,h),'chrome',.054,.0045)
    # Independent fluted reflector cells and bulb shields.
    for center,w,z,r in [(.372,.306,.629,.266),(.787,.132,.491,.331)]:
        def bowl(u,v,h):
            a=u*2*pi
            x=cos(a);y=sin(a)
            return at(center+w*v*x*(1+.25*y*y),z+r*v*y*(1+.26*x*x),h)
        patch('Reflector cup','optic bright',80,9,lambda u,v:bowl(u,v,.0017+.003*v*v+.0004*v*cos(u*48*pi)))
        patch('Reflector lip','reflector',64,4,lambda u,v:bowl(u,.919+.081*v,.005+.001*sin(pi*v)))
        patch('Bulb','beam shade',40,5,lambda u,v:bowl(u,v*.214,.006-.002*v*v))
        patch('Bulb rim','chrome',40,4,lambda u,v:bowl(u,.16+.063*v,.0065))
    patch('Upper reflector','crystal',96,10,lambda u,v:at(.046+.905*u,.102+.209*v+.067*sin(u*pi),.004+.00075*cos(86*pi*u)))
    patch('Bulb tip','indicator',12,8,lambda u,v:at(.749+.053*u,.167+.118*v,.006))
    patch('Dividing bar','reflector',48,5,lambda u,v:at(.061+.83*u,.307+.065*v+.065*sin(u*pi),.006+.001*sin(v*pi)))
    patch('Clear shell','headlamp lens',44,24,lambda u,v:at(.023+.954*u,.04+.92*v,.008+.009*sin(u*pi)*sin(v*pi)))
    rear=face(back,s,tail)
    patch('Tail housing','stop light',48,36,lambda u,v:rear(u,v,.004+.011*sin(pi*u)*sin(pi*v)))
    rim(rear,'garnet',.03,.005)
    for v0,v1,w in [(.38,.585,.534),(.716,.823,.38)]:
        patch('Clear signal','crystal',64,12,lambda u,v:rear(.026+w*u,v0+(v1-v0)*v,.0057+.011*sin(pi*(.026+w*u))*sin(pi*(v0+(v1-v0)*v))+.0007*cos(44*pi*u)+.0004*sin(14*pi*v)))
    for k in range(3):
        patch('Tail reflector','garnet',54,8,lambda u,v:rear(.53+.405*u,.215+.239*k+.027*sin(pi*u)+.073*v,.005+.011*sin(pi*(.53+.405*u))*sin(pi*(.215+.239*k+.027*sin(pi*u)+.073*v))+.0008*sin(v*pi)))
    duct=face(cam,s,air)
    patch('Corner vent','duct',48,20,lambda u,v:duct(u,v,.002))
    rim(duct,'seals',.04,.004)
    for h in [.32,.62]:
        patch('Louvre','seals',36,4,lambda u,v:duct(.04+.92*u,h+.077*v,.004+.003*sin(v*pi)))

def grille(cam):
    def front(y,z,d):
        p,n,_,_=cam.bvh.ray_cast(Vector((2.25,y,z)),Vector((-1,0,0)))
        return p+n*d
    def outline(u,v,h=0):
        t=2*u-1
        width=.324-.068*(1-v)**1.64-.014*v**9
        return front(width*t,.559+.023*t*t+v*(.227-.037*t*t),h)
    patch('Radiator','duct',80,28,lambda u,v:outline(u,v,.002))
    rim(outline,'chrome',.035,.005)
    for k in range(19):
        patch('Vertical slat','seals',6,18,lambda u,v:outline(.031+.051*k+.022*u,.044+.72*v,.004+.006*sin(pi*u)))
    patch('Grille crown','chrome',80,10,lambda u,v:outline(u,.786+.214*v-.157*(1-v)*max(0,1-abs(2*u-1)*4)**2,.009+.002*sin(v*pi)))
    for r,m,h in [(.05,'chrome',.017),(.044,'seals',.019),(.032,'steel',.021)]:
        patch('Crest',m,48,6,lambda u,v:front(cos(2*pi*u)*r*v,.744+sin(2*pi*u)*r*v,h+.003*(1-v*v)))
    lower=lambda u,v,d:front((u-.5)*(.515-.032*(2*v-1)**8),.306+.109*v+.008*(2*u-1)**2,d)
    patch('Lower radiator','duct',56,16,lambda u,v:lower(u,v,.003))
    rim(lower,'seals',.065,.005)
    for k in range(3):
        patch('Airfoil','seals',48,4,lambda u,v:lower(.026+.948*u,.19+.265*k+.063*v,.005+.002*sin(pi*v)))

def fittings(o):
    finishes()
    a,b=cameras(o)
    for s in [-1,1]:lamps((a,b),s)
    grille(a)
