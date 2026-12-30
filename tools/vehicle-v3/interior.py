"""Approximate left-hand drive cabin, engine bay and inner door panels."""
from math import sin,cos,pi
from mathutils import Vector
from trim import oval,box,tube
from fixtures import patch
from panels import door,center,aft,ahead,base,hatch
from registration import cameras

def cabin(o):
    from panels import material
    material("stop trim",(.37,.004,.003))
    cam,_=cameras(o)
    box('Floor','seals',(.002,0,.312),(1.706,1.41,.08),.024)
    box('Console','seals',(.105,0,.455),(.792,.184,.23),.056)
    box('Console inlay','steel',(.153,0,.575),(.348,.122,.018),.008)
    tube('Gear lever','seals',(.183,0,.571),(.136,0,.688),.018)
    oval('Shift knob','steel',(.136,0,.69),(.033,.029,.036))
    for s in [-1,1]:
        y=s*.357
        box('Seat rail','seals',(.042,y,.432),(.416,.425,.155),.037)
        box('Seat cushion','upholstery',(.051,y,.548),(.491,.467,.148),.065)
        box('Seat back','upholstery',(-.197,y,.816),(.162,.45,.566),.08)
        for d in [-1,1]:
            box('Bolster','upholstery',(-.149,y+d*.187,.828),(.153,.093,.465),.046)
            tube('Headrest post','steel',(-.217,y+d*.063,1.057),(-.217,y+d*.063,1.179),.007)
        box('Headrest','upholstery',(-.211,y,1.196),(.126,.244,.178),.061)
        box('Rear headrest','upholstery',(-1.039,y,1.146),(.107,.244,.163),.052)
        for rear in [False,True]:
            joint=door(s,rear)
            def lining(u,v):
                z=.302+.65*v
                x=aft(z)+.008+(center(z)-aft(z)-.016)*u if rear else center(z)+.008+(ahead(z)-center(z)-.016)*u
                return (x,s*(.714-.035*v+.008*sin(v*pi)),z)
            patch('Inner door card','upholstery',36,18,lining,joint)
            for edge in [0,1]:
                def edge_return(u,v):
                    p=Vector(lining(edge,v))
                    pad=cam.bvh.ray_cast(Vector((p.x,s*1.08,p.z)),Vector((0,-s,0)))[0]
                    return p.lerp(pad,.94*u) if pad else p
                patch('Folded door edge','seals',4,26,edge_return,joint)
            patch('Door cap','seals',32,6,lambda u,v:Vector(lining(u,1)).lerp(
                Vector((lining(u,1)[0],s*.719,base(lining(u,1)[0])-.015)),v),joint)
            x=-.688 if rear else .216
            box('Armrest','seals',(x,s*.67,.662),(.344,.086,.064),.029,joint)
            box('Release','chrome',(x+.113,s*.683,.837),(.104,.02,.024),.008,joint)
    box('Rear bench','upholstery',(-.78,0,.528),(.427,1.26,.161),.077)
    box('Rear back','upholstery',(-1.039,0,.802),(.161,1.2,.491),.079)
    box('Parcel shelf','seals',(-1.346,0,1.006),(.541,1.22,.048),.016)
    box('Luggage floor','upholstery',(-1.394,0,.644),(.804,1.252,.065),.019)
    box('Fascia','seals',(.679,0,.843),(.406,1.261,.225),.089)
    box('Centre stack','steel',(.492,0,.751),(.133,.265,.348),.026)
    box('Radio','seals',(.422,0,.805),(.019,.211,.08),.007)
    for j in [-1,0,1]:
        oval('Vent dial','seals',(.421,j*.071,.709),(.021,.026,.026))
    oval('Instrument hood','seals',(.598,.355,.928),(.156,.21,.084))
    tube('Column','seals',(.523,.36,.777),(.364,.36,.866),.044)
    def wheel(u,v):
        t=u*pi*2;b=v*pi*2
        r=.171+.016*cos(b)
        return (.364+.384*r*cos(t)+.015*sin(b),.36+r*sin(t),.866+.923*r*cos(t)-.006*sin(b))
    patch('Steering rim','seals',64,12,wheel)
    oval('Horn','seals',(.364,.36,.866),(.051,.073,.057))
    for u in [.25,.5,.75]:
        tube('Spoke','seals',(.364,.36,.866),wheel(u,.5),.02)
    for s in [-1,1]:
        box('Belt buckle','seals',(-.152,s*.111,.609),(.039,.046,.068),.008)
        box('Buckle release','stop trim',(-.152,s*.111,.643),(.024,.037,.008),.003)
        tube('Shoulder belt','seals',(-.331,s*.633,.454),(-.363,s*.587,1.248),.014)
        box('Back pocket','upholstery',(-.277,s*.357,.746),(.037,.331,.21),.018)
        box('Pocket welt','seals',(-.298,s*.357,.844),(.007,.318,.008),.003)
        box('Vent surround','steel',(.473,s*.501,.89),(.028,.114,.101),.012)
        for k in range(6):
            box('Air vent','seals',(.455,s*.501,.856+.013*k),(.014,.099,.008),.003)
        oval('Instrument surround','chrome',(.448,.36+s*.075,.917),(.019,.068,.068))
        oval('Instrument dial','seals',(.443,.36+s*.075,.917),(.021,.062,.062))
        tube('Gauge needle','white',(.421,.36+s*.075,.917),(.427,.36+s*.11,.902),.002)
    # Engine envelope and trays below the moving bonnet.
    box('Bulkhead','seals',(1.261,0,.534),(.779,.869,.457),.042)
    box('Motor cover','steel',(1.277,.045,.766),(.46,.542,.124),.052)
    box('Intake','seals',(1.346,-.37,.741),(.385,.215,.156),.029)
    for j in range(5):
        box('Cooling rib','seals',(1.285,.07*j-.083,.829),(.304,.021,.016),.006)
    for s in [-1,1]:
        box('Bay side','seals',(1.252,s*.522,.703),(.679,.134,.108),.031)
        box('Visor','upholstery',(.086,s*.331,1.384),(.14,.356,.028),.012)
    box('Inside mirror','seals',(.439,0,1.256),(.043,.227,.063),.018)
    for i,(start,end) in enumerate([(-.535,.068),(-.041,.553)]):
        def blade(t,v):
            y=start+(end-start)*t
            x=.921-.139*(y/.66)**2-.024*t-.013*v-.035*i
            p,n,_,_=cam.bvh.ray_cast(Vector((x,y,2)),Vector((0,0,-1)))
            return p+n*.008
        p=blade(0,0)
        joint=f'Wipers:screen:1.01:{p.x}:{p.z}:{-p.y}'
        patch('Wiper blade','seals',44,4,blade,joint)
        tube('Wiper arm','seals',p,blade(.55,.5),.005,joint)

def structure(o):
    from panels import bonnet
    cam,_=cameras(o)
    for s in [-1,1]:
        def pillar(u,v,d=0):
            z=.271+1.157*v
            x=center(z)+(.117-.048*v)*(u-.5)
            y=.746-.034*v-.115*max(0,(z-.945)/.482)
            return (x,s*(y-d),z)
        for d in [.0,.058]:
            patch('Fixed centre pillar','seals',8,42,lambda u,v:pillar(u,v,d))
        for j in [0,1]:
            patch('Pillar return','upholstery',6,42,lambda u,v:pillar(j,v,u*.058))
        box('Sill return','seals',(-.038,s*.727,.271),(1.657,.112,.057),.018)
        tube('Front jamb','seals',(.74,s*.714,.28),(.704,s*.687,.978),.042)
        tube('Roof header','upholstery',(.092,s*.548,1.398),(-1.219,s*.562,1.393),.027)
        for back in [False,True]:
            joint=door(s,back)
            def ledge(u,v):
                x=(aft(.976)+(center(.976)-aft(.976))*u) if back else center(.976)+(.699-center(.976))*u
                return x,s*(.687+.037*v-.022*x),base(x)-.022
            patch('Door top seal','seals',28,5,ledge,joint)
            x=-.68 if back else .198
            box('Storage bin','seals',(x,.665*s,.422),(.416,.073,.11),.031,joint)
            box('Storage welt','upholstery',(x,.633*s,.468),(.399,.013,.02),.006,joint)
            box('Door pull insert','steel',(x,.626*s,.667),(.244,.016,.019),.007,joint)
        box('Cargo side bolster','upholstery',(-1.376,s*.532,.807),(.54,.142,.366),.055)
        tube('Hatch seal','seals',(-1.739,s*.507,.682),(-1.685,s*.5,.958),.012)
    # Inset bonnet reinforcement with folded front and rear margins.
    def liner(u,v,d):
        y=(2*u-1)*(.574-.104*v)
        x=.997-.29*y*y+v*(.881-.43*y*y)
        p,n,_,_=cam.bvh.ray_cast(Vector((x,y,2)),Vector((0,0,-1)))
        return p-Vector((0,0,d))
    patch('Bonnet return','enamel',44,36,lambda u,v:liner(u,v,.019),bonnet)
    for j in [0,1]:
        patch('Bonnet end fold','enamel',44,5,lambda u,v:liner(u,j,.001+.018*v),bonnet)
        patch('Bonnet side fold','enamel',6,36,lambda u,v:liner(j,v,.001+.018*u),bonnet)
    patch('Acoustic liner','seals',34,24,lambda u,v:liner(.082+.836*u,.114+.728*v,.024),bonnet)
    for i in range(2):
        patch('Reinforcement','steel',42,6,lambda u,v:liner(.06+.88*u,.19+.563*i+.053*v,.024+.012*sin(pi*v)),bonnet)
