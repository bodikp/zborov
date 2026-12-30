"""Fabia II exterior master in Blender coordinates (+X forward, +Z up)."""
import bpy
import numpy as np
from math import pi, cos, sin
# x, top, half crown width, belt height, belt width, shoulder width, bottom,
# longitudinal bow at centre of crown, bow at middle of side.
# Each row spans the centre plane to the sill. The nose and tail have
# additional control rings to roll the ends back into the side surfaces.
stations=[
(1.958,.746,.143,.69,.18,.203,.261, .0,.012),
(1.943,.777,.241,.702,.27,.312,.25, .0,-.001),
(1.909,.793,.334,.713,.369,.406,.244, .0,-.018),
(1.85,.829,.423,.732,.467,.511,.237, .0,-.048),
(1.734,.875,.517,.751,.56,.627,.233, .0,-.071),
(1.538,.921,.602,.8,.674,.769,.229, .0,-.042),
(1.308,.96,.624,.855,.737,.814,.219, .0,-.018),
(1.105,.986,.635,.914,.746,.811,.215, .0,-.018),
(.946,1.005,.637,.959,.742,.806,.213,.041,-.012),
(.816,1.017,.636,.977,.73,.803,.212,.12,0),
(.756,1.037,.635,.98,.725,.803,.212,.13,0),
(.695,1.084,.628,.984,.724,.804,.212,.124,0),
(.45,1.251,.604,.994,.724,.807,.211,.099,0),
(.199,1.418,.580,1.003,.727,.81,.211,.07,0),
(.12,1.456,.581,1.006,.728,.811,.211,.043,0),
(.016,1.480,.591,1.011,.73,.812,.211,.021,0),
(-.34,1.497,.599,1.024,.738,.815,.212,.0,0),
(-.78,1.499,.6,1.04,.747,.819,.216,.0,0),
(-1.074,1.486,.6,1.05,.752,.82,.225,.0,0),
(-1.222,1.474,.6,1.056,.756,.82,.24,-.016,0),
(-1.302,1.464,.601,1.059,.758,.818,.26,-.047,0),
(-1.367,1.429,.607,1.06,.76,.815,.283,-.067,0),
(-1.431,1.353,.617,1.059,.76,.812,.3,-.093,0),
(-1.542,1.164,.64,1.041,.76,.802,.313,-.11,0),
(-1.602,1.077,.645,1.016,.754,.797,.317,-.133,0),
(-1.667,1.035,.623,.999,.736,.782,.319,-.122,0),
(-1.749,1.012,.584,.966,.695,.755,.32,-.085,0),
(-1.805,.98,.552,.94,.65,.724,.325,-.055,0),
(-1.837,.935,.524,.899,.589,.682,.336,-.023,0),
(-1.859,.911,.382,.852,.448,.544,.345,0,0),
(-1.874,.872,.193,.791,.227,.267,.351,0,0)]
def ring(row,refined=True):
    x,h,c,b,w,f,l,bow,sweep=row
    window=min(1,max(0,(h-b-.07)/.24))
    drop=min(.036,(h-b)*.4)
    edge=h-drop
    corner=min(.034,(w-c)*.6)
    body=x+sweep
    front=max(0,min(1,(x-1.55)/.43))
    rear=max(0,min(1,(-x-1.62)/.234))
    def lower(z):
        return body+front*(.031-.052*((z-.50)/.27)**2)-rear*(.124/(1+np.exp((z-.615)*53))-.069*((z-.462)/.19)**4 if z<.63 else .004)
    peak=b-.078
    profile=[
        (x+bow,0,h),(x+bow*.92,c*.38,h-.11*drop),
        (x+bow*.53,c*.74,h-.4*drop),(x+bow*.15,c*.95,h-.71*drop),
        (x,c,edge),(x,c+corner*.62,edge-.016*window-.002),
        (x,c+corner,edge-.042*window-.004),
        (x,(c+corner)*.48+w*.52+.01*window,edge*.49+b*.51),
        (x,w-.005,b+.02*window+.003),(x,w,b),
        (x+sweep*.24,w+.019,b-.012),(x+sweep*.59,f-.012,peak+.017),
        (body,f,peak),(body,f+.002,peak-.022),
        (lower(.584),f+.004,.584),(lower(.442),f+.002,.442),
        (lower(l+.074),f-.009,l+.074),(lower(l+.038),f-.02,l+.038),
        (lower(l+.017),f-.018,l+.017),(lower(l),f-.025,l),
        (lower(l),f-.051,l-.003),(lower(l),f*.66,l-.004),(lower(l),0,l-.004)]
    if not refined:return profile
    # Roll the upper sections around the corner where they approach
    # the lamps. Keep the door shoulder distinct through the cabin.
    factor=max(0,min(1,(x-.79)/.52,)) if x>0 else max(0,min(1,(-x-1.44)/.26))
    factor=factor**2*(3-2*factor)
    high=profile[0]
    low=profile[14]
    # Principal change in direction is in the plan at the ends,
    # and in the transverse section above the wheels.
    frontness=min(1,max(0,(x-1.24)/.68))
    backness=min(1,max(0,(-x-1.565)/.28))
    centre=high[0]
    cornerX=body
    if x>0:
        cornerX-=.065*frontness*(1-frontness)
    else:
        cornerX-=.014*backness
    for j,t in enumerate([0,.18,.34,.45,.51,.56,.61,.665,.72,.765,.815,.86,.91,.95,1]):
        end=max(frontness,backness)
        u=1-(1-t)**2.7
        y=f*(1-(1-t)**(1.72+end*.48))
        X=centre+(cornerX-centre)*u
        if x>0:
            Z=h-(h-.584)*t**(2.7-1.18*end)
        else:
            Z=h-(h-.584)*t**(3.35-2.2*end)
            X-=backness*.084*max(0,(.70-Z)/.116)**2
        profile[j]=tuple(np.array(profile[j])*(1-factor)+np.array([X,y,Z])*factor)
    # The hatch is close to vertical below the rear glass. Hold the
    # transverse crease through the centre until the lamp return.
    if x < -1.43:
        for j,(xx,yy,zz) in enumerate(profile):
            t=min(1,max(0,(-xx-1.45)/.29))
            if zz<1.1:
                # Broad bumper belly and rolled-in top lip.
                a=max(0,(1.1-zz)/.12)
                q=min(1,a)*min(1,max(0,(-xx-1.45)/.28))
                crest=np.interp(zz,[.30,.36,.44,.53,.59,.624,.655,.76,.914,.974,1.02,1.1],
                          [-1.895,-1.965,-2.007,-2.005,-1.985,-1.931,-1.896,-1.876,-1.858,-1.842,-1.805,-1.74])
                u=yy/.81
                target=crest+.117*u*u+.213*u**9
                if zz>.62:
                    # Avoid pulling side control loops across one another.
                    q*=.92
                xx=xx*(1-q)+q*target
            profile[j]=(xx,yy,zz)
    # Bonnet character line widens towards the scuttle. Sculpt the
    # cage before subdivision to preserve the shared wing shut lines.
    if .82<x<1.944:
        for j,(xx,yy,zz) in enumerate(profile[:8]):
            d=yy-(.242+.177*(1.94-x))
            strength=min(1,(x-.82)/.22,(1.944-x)/.12)
            profile[j]=(xx,yy,zz+strength*(.012*np.exp(-((d+.052)/.093)**2)-.007*np.exp(-((d-.071)/.082)**2)))
    return profile

def interpolate(grid):
    # Cubic Hermite sections with chord-weighted tangents. Nonuniform
    # spacing limits overshoot between tightly packed support loops.
    delta=np.diff(grid,axis=0)
    dt=np.sqrt(np.maximum(np.linalg.norm(delta,axis=2,keepdims=True),1e-8))
    m=delta/dt
    tangents=np.concatenate([m[:1],(m[1:]*dt[:-1]+m[:-1]*dt[1:])/(dt[1:]+dt[:-1]),m[-1:]])
    frames=[]
    for t in [0,.25,.5,.75]:
        frames.append(grid[:-1]+delta*t*t*(3-2*t)+dt*t*(1-t)*((1-t)*tangents[:-1]-t*tangents[1:]))
    return np.concatenate([np.stack(frames,1).reshape(-1,*grid.shape[1:]),grid[-1:]])

def mesh(name,vertices,faces):
    m=bpy.data.meshes.new(name)
    m.from_pydata(vertices,[],faces)
    m.update()
    o=bpy.data.objects.new(name,m)
    bpy.context.collection.objects.link(o)
    return o

def master(method):
    grid=np.array([ring(r,method=='shell') for r in stations])
    if method=='loft':
        grid=interpolate(interpolate(grid).transpose(1,0,2)).transpose(1,0,2)
        # Flatten the end caps in X above the bumpers.
        for end in [0,-1]:
            grid[end,:53,0]=grid[end,0,0]
    n,k,_=grid.shape
    # Mirror the half-sections around the centre. Close the two end caps
    # with horizontal face strips so subdivision also rounds the bumpers.
    grid=np.concatenate([grid,grid[:,-2:0:-1]*[1,-1,1]],axis=1)
    size=grid.shape[1]
    faces=[]
    for i in range(n-1):
        for j in range(size):
            a=i*size+j
            b=i*size+(j+1)%size
            faces.append([a,b,b+size,a+size])
    for i in [0,n-1]:
        for j in range(k-1):
            row=[i*size+q%size for q in [j,j+1,-j-1,-j]]
            face=list(dict.fromkeys(row))
            faces.append(face[::-1] if i==0 else face)
    o=mesh('Fabia II master '+method,grid.reshape(-1,3).tolist(),faces)
    if method!='loft':
        mod=o.modifiers.new('Body curvature','SUBSURF')
        mod.levels=2
        mod.render_levels=2
    for x in [1.18,-1.28]:
      for side in [-1,1]:
        pts=[(x+.358,.10)]+[(x+.358*cos(i*pi/48),.304+.361*sin(i*pi/48)) for i in range(49)]+[(x-.358,.10)]
        cnt=len(pts)
        verts=[(a,y,b) for y in sorted([side*.46,side]) for a,b in pts]
        cutfaces=[list(range(cnt)),list(reversed(range(cnt,2*cnt)))]
        for i in range(cnt):
            j=(i+1)%cnt
            cutfaces.append((j,i,i+cnt,j+cnt))
        tool=mesh('Arch cutter',verts,cutfaces)
        tool.hide_render=True
        tool.display_type='WIRE'
        mod=o.modifiers.new('Wheel opening','BOOLEAN')
        mod.operation='DIFFERENCE'
        mod.object=tool
        mod.solver='EXACT'
    for p in o.data.polygons:p.use_smooth=True
    return o
