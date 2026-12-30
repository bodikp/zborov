"""Golf VI cage. Run in Blender with -- path/to/output-directory."""
from pathlib import Path
import math
import json
import sys
import bpy
import numpy as np

sys.path.insert(0,str(Path(__file__).parent))
from sections import basis

out = Path(sys.argv[sys.argv.index('--')+1]).resolve()
trial = Path(__file__).with_name('sections.json')
edits = json.loads(trial.read_text()) if trial.exists() else {}
out.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)


def finish(name, rgb, rough=.32, metal=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*rgb,1)
    shader.inputs['Metallic'].default_value = metal
    shader.inputs['Roughness'].default_value = rough
    if name in ('louvre','seal'):
        shader.inputs['Specular IOR Level'].default_value = .19 if name=='louvre' else .09
    if name=='tyre':
        shader.inputs['Specular IOR Level'].default_value = .079
    if name=='enamel':
        shader.inputs['Coat Weight'].default_value = .42
        shader.inputs['Coat Roughness'].default_value = .11
    return mat


white = finish('enamel',(.43,.387,.331),.225)
glass = finish('glazing',(.552,.618,.594),.008)
glass_shader = glass.node_tree.nodes['Principled BSDF']
glass_shader.inputs['Transmission Weight'].default_value = .985
glass_shader.inputs['IOR'].default_value = 1.44
black = finish('seal',(.002,.0025,.003),.32)
rubber = finish('tyre',(.0042,.0038,.003),.76)
alloy = finish('alloy',(.17,.155,.134),.33,.61)
smoke = finish('headlight blank',(.082,.089,.1),.15,.45)
red = finish('tail reflector',(.19,.0008,.004),.083,.41)


def patch(name, rows, normal, mat=white, mirror=True, level=2, loop=False, adjust=True):
    """Control net in Lab XYZ. Weld the sagittal seam before smoothing."""
    v = np.array(rows, float)
    n,m,_ = v.shape
    faces = []
    for i in range(n-1):
        for j in range(m if loop else m-1):
            a = i*m+j
            b = i*m+(j+1)%m
            faces.append((a,b,b+m,a+m))
    verts = v.reshape(-1,3)
    if edits and adjust and not name.startswith(('Tyre','Rim','Wheel')):
        weights = basis(verts,name.startswith('Mirror'))
        verts = verts + sum(weights[k]*value for k,value in edits.items())
    if name.startswith('Badge') and verts[:,0].mean()>0:
        verts[:,0] -= (verts[:,1]-.665)*.233
    area = sum(np.cross(verts[b]-verts[a],verts[d]-verts[a]) for a,b,c,d in faces)
    if area @ normal < 0:
        faces = [f[::-1] for f in faces]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts[:,[0,2,1]]*[1,-1,1],[],faces)
    mesh.update()
    obj = bpy.data.objects.new(name,mesh)
    bpy.context.scene.collection.objects.link(obj)
    mesh.materials.append(mat)
    for p in mesh.polygons:
        p.use_smooth = name != 'Reflector'
    if mirror:
        mod = obj.modifiers.new('Left and right','MIRROR')
        mod.use_axis = (False,True,False)
        mod.merge_threshold = .00001
    if level:
        mod = obj.modifiers.new('Limit surface','SUBSURF')
        mod.levels = mod.render_levels = level
        mod.boundary_smooth = "PRESERVE_CORNERS"
    if mat == glass:
        # Black ceramic border on the outer edges. Avoid a centre stripe on mirrored panes.
        for index,rail in enumerate([v[0],v[-1],v[:,0],v[:,-1]]):
            if np.all(rail[:,2]==0):
                continue
            near = [v[1],v[-2],v[:,1],v[:,-2]][index]
            band = near-rail
            band /= np.maximum(np.linalg.norm(band,axis=1)[:,None],.0001)
            size = .012 if name=='Side glass' else .022
            offset = np.array(normal)*.001
            patch(name+' seal',[rail+offset,rail+offset+band*size],normal,black)
        mod = obj.modifiers.new('Laminated glass','SOLIDIFY')
        mod.thickness = .004
    return obj


def interp(x, controls):
    return np.interp(x,*zip(*controls))


def hub(x,depth):
    centre = (x,.315,depth)
    axis = math.pi/2
    revolve('Wheel barrel',centre,axis,[(.0001,-.027),(.17,-.027),(.19,-.025),(.193,-.011),(.2,-.01),(.2,-.112)],graphite)
    revolve('Wheel rim',centre,axis,[(.197,-.013),(.201,0),(.204,.001),(.207,-.002),(.208,-.01)],alloy)
    revolve('Wheel dish',centre,axis,[(.0001,-.002),(.042,-.002),(.054,-.012),(.057,-.012),(.064,-.005)],alloy)
    revolve('Wheel centre',centre,axis,[(.0001,.003),(.031,.003),(.034,0),(.034,-.008)],black)
    revolve('Wheel chrome',centre,axis,[(.031,.001),(.032,.005),(.035,.004),(.037,-.001)],chrome)
    for s in [-1,1]:
        for line in [[(0,.001),(.014,.027)],[(0,-.004),(.012,-.023),(.025,.014)]]:
            patch('Hub symbol',[[(x+s*(a+t),.315+b,depth+.005) for t in [-.0025,.0025]]
                                for a,b in line],[0,0,1],alloy,level=0)
    for j in range(9):
        phase = j*math.tau/9+(-.031 if x>0 else -.201)
        for s in [-1,1]:
            rows = []
            for r,inner,outer,z in [(.055,0,.348,-.012),(.065,0,.348,-.004),(.086,0,.348,0),
                                    (.099,.019,.348,.002),(.113,.04,.291,.004),(.125,.052,.222,.005),
                                    (.153,.057,.211,.006),(.18,.044,.204,.004),(.195,.017,.202,.002),
                                    (.202,0,.202,0)]:
                row = []
                for t,offset in [(0,-.012),(0,-.004),(.12,0),(.5,.001),(.88,0),(1,-.004),(1,-.013)]:
                    a = phase+s*(inner+t*(outer-inner))
                    row.append((x+r*math.cos(a),.315+r*math.sin(a),depth+z+offset))
                rows.append(row)
            patch('Wheel spoke',rows,[0,0,1],alloy,level=1)


def wheels():
    for x in [-1.3485,1.2295]:
        for name,mat,section in [
            ('Tyre',rubber,[(.20,.684),(.257,.665),(.299,.677),(.315,.699),(.316,.79),(.315,.847),(.299,.872),(.266,.882),(.216,.875),(.194,.866)])]:
            patch(name,[[(x+r*math.cos(a),.315+r*math.sin(a),z)
                         for a in np.arange(48)*math.pi/24] for r,z in section],
                  [0,0,1],mat,loop=True,level=1)
        hub(x,.878 if x>0 else .886)


def shoulder(x):
    return interp(x,[(-1.78,1.048),(-1.28,1.033),(-.31,.987),(.74,.919),(1.3,.87),(1.61,.806)])


def width(x):
    return interp(x,[(-1.78,.77),(-1.28,.795),(-.4,.832),(.2,.834),(.74,.813),(1.3,.789),(1.61,.785)])


def flanks():
    xs = [-1.77,-1.744]
    for x in [-1.3485,1.2295]:
        xs.extend([x-.367,x-.362,x-.357])
        xs.extend(x-.355*np.cos(np.linspace(.04,math.pi-.04,19)))
        xs.extend([x+.357,x+.362,x+.367])
        if x < 0:
            xs.extend([-.92,-.77,-.55,-.29,.06,.36,.63,.805])
    xs.extend([1.617,1.63])
    rows = []
    for x in xs:
        d = min(abs(x+1.3485),abs(x-1.2295))
        y = .318+math.sqrt(.355**2-d*d) if d < .355 else interp(d,[(.355,.316),(.357,.279),(.362,.248),(.367,.237)])
        if x < -1.705:
            y = max(y,.269)
        if x > .86 and d < .355:
            y += .034*math.sqrt(1-(d/.355)**2)
        h,w = shoulder(x),width(x)
        flare = interp(d,[(.33,1),(.36,1),(.46,0)])
        base = interp(x,[(-1.77,.833),(-1.68,.852),(-1.38,.875),(-.8,.868),(.25,.875),(1.26,.871),(1.63,.86)])
        lip = base + flare*.014
        # Blend the shoulder rows into the crown without folding the net.
        rocker = interp(x,[(-1,0),(-.81,1),(.67,1),(.88,0)])
        high = max(y+.087,h-.14)
        shoulder_blend = interp(x,[(.7,0),(.95,1),(1.4,1),(1.63,0)])
        middle = .5*(y+.064+high)
        # A broad, almost planar bevel breaks at the top of the wheel lip.
        # The doors bow outward above a shallow concave rocker.
        bevel = flare*min(1,max(0,(y-.275)/.14))
        rows.append([(x,y+.006,lip-.055),(x,y,lip-.004),(x,y,lip),(x,y+.032,lip-.016*rocker-.006*bevel),
                     (x,y+.046,base+.005-.023*rocker+.002*bevel),(x,y+.064,base+.002-.023*rocker+.003*bevel),(x,middle,base-.002-.004*rocker+.005*bevel),
                     (x,high,base-.002+.003*rocker),(x,max(high+.012,h-.096),base-.002+.004*rocker),(x,max(high+.024,h-.076),base-.006+.004*rocker-.008*shoulder_blend),
                     (x,max(high+.032,h-.063),base-.015-.013*shoulder_blend),(x,h-.034,w+.023*shoulder_blend+.014),(x,h,w)])
    for axle in [-1.3485,1.2295]:
        arch = [r for r in rows if abs(r[1][0]-axle)<.366]
        patch('Wheel liner', [[(x,y+.008,z-.01),(x,y+.008,.598),(axle,.325,.595)]
                              for r in arch for x,y,z in [r[1]]],[0,-1,1],rubber,level=1)
    patch('Wing and side skin',rows,[0,0,1])
    return rows[0],rows[-1]


def cabin():
    # x, roof centre and roof eave heights, eave half-width.
    roof = [(-1.65,1.423,1.381,.56),(-1.635,1.437,1.401,.599),
            (-1.59,1.457,1.418,.624),(-1.26,1.473,1.439,.636),
            (-.74,1.482,1.454,.644),(-.29,1.477,1.44,.641),
            (-.03,1.463,1.425,.635),(.12,1.437,1.403,.622),(.174,1.416,1.385,.602)]
    patch('Roof', [[(x,c,0),(x,c-.002,w*.52),(x,c-.011,w*.86),(x,e+.022,w-.014),(x,e,w)]
                    for x,c,e,w in roof],[0,1,0])
    patch('Windscreen', [[(x,h,0),(x-.006,h-.002,z*.48),(x-d*.58,h-.012,z*.84),(x-d,e,z)]
                          for x,h,d,e,z in [(.174,1.416,0,1.385,.602),(.23,1.398,.022,1.36,.62),
                                            (.635,1.193,.066,1.15,.7),(.93,1.018,.095,1.025,.752),
                                            (.98,.986,.098,.977,.762)]],[1,1,0],glass)
    patch('Spoiler return', [[(-1.65,1.423,0),(-1.65,1.421,.34),(-1.65,1.412,.48),(-1.65,1.381,.56)],
                              [(-1.663,1.394,0),(-1.65,1.39,.31),(-1.64,1.377,.53),(-1.592,1.373,.61)],
                              [(-1.613,1.373,0),(-1.602,1.37,.3),(-1.58,1.354,.53),(-1.518,1.336,.624)]],[-1,-1,0])
    patch('Quarter return',[[(-1.525,1.378,.605),(-1.581,1.309,.625),(-1.744,1.095,.709),(-1.796,1.049,.735)],
                            [(-1.59,1.405,.624),(-1.626,1.316,.66),(-1.69,1.193,.721),(-1.77,1.048,.77)]],[-1,0,1],black)
    patch('Backlight', [[(x,h,0),(x+.01,h-.002,w*.49),(x+.045,h-.017,w*.88),(x+.12,e,w)]
                         for x,h,e,w in [(-1.645,1.395,1.378,.605),(-1.701,1.323,1.309,.625),
                                          (-1.864,1.101,1.095,.709),(-1.916,1.055,1.049,.735)]],[-1,1,0],glass)
    # Lower and upper endpoints of each daylight opening station.
    stations = [(-1.286,-1.248,1.331,.675),(-1.272,-1.221,1.386,.651),
                (-1.19,-1.14,1.403,.64),(-.98,-.961,1.413,.647),
                (-.55,-.594,1.417,.653),(-.322,-.406,1.413,.651),
                (-.19,-.24,1.406,.65),(.102,.039,1.382,.65),
                (.32,.239,1.318,.675),(.53,.486,1.19,.718),
                (.72,.714,1.045,.77),(.755,.746,.949,.806)]
    rows = []
    for a,b,h,w in stations:
        foot = np.array([a,shoulder(a),width(a)])
        top = np.array([b,h,w])
        rows.append([foot,foot*.6+top*.4+[0,0,.021],foot*.28+top*.72+[0,0,.018],top])
    patch('Side glass',rows,[0,0,1],glass)
    # Rolled returns follow the glass edge, including the curved forward corner.
    for path,dx,dy in [([row[-1] for row in rows],0,-.017),(rows[0],.019,0)]:
        patch('Window return',[[np.asarray(point)+[dx*f,dy*f,z]
                               for f,z in [(0,.002),(.9,.002),(1,-.004),(1,-.024),(.8,-.03),(0,-.03)]]
                              for point in path],[0,0,1],black,loop=True)
    patch('Upper B post',[[(x+u,y,z+v) for u,v in
                           [(-.042,0),(.042,0),(.046,-.008),(.043,-.047),(-.043,-.047),(-.046,-.008)]]
                          for x,y,z in [(-.31,.946,.799),(-.321,1.014,.794),
                                       (-.354,1.18,.751),(-.39,1.36,.663),(-.402,1.427,.631)]],
          [0,0,1],black,loop=True)
    patch('Cant rail',[[r[-1],r[-1]+[0,.018,-.002],
                        (min(.174,b),np.interp(b,[p[0] for p in roof],[p[2] for p in roof]),np.interp(b,[p[0] for p in roof],[p[3] for p in roof]))]
                       for r,(_,b,h,w) in zip(rows[:8],stations)],[0,0,1])
    patch('Rear roof fillet',[
        [(-1.59,1.418,.624),(-1.36,1.438,.633),(-1.248,1.44,.637)],
        [(-1.59,1.411,.628),(-1.366,1.431,.642),(-1.245,1.403,.649)],
        [(-1.59,1.405,.624),(-1.36,1.421,.634),rows[0][-1]]],[0,0,1])
    patch('Spoiler end',[[(-1.65,1.381,.56),(-1.635,1.401,.599),(-1.59,1.418,.624)],
                          [(-1.636,1.365,.599),(-1.625,1.374,.615),(-1.59,1.405,.624)],
                          [(-1.593,1.35,.612),(-1.592,1.373,.61),(-1.58,1.37,.625)]],[-1,0,1])
    patch('C pillar',[rows[0], [(-1.49,1.041,.79),(-1.458,1.2,.74),(-1.4,1.35,.682),(-1.36,1.421,.634)],
                      [(-1.77,1.048,.77),(-1.69,1.193,.721),(-1.626,1.316,.66),(-1.59,1.405,.624)]],[0,0,1])
    patch('Header corner', [[(.039,1.418,.629),(.128,1.402,.622),(.174,1.385,.602)],
                             [rows[7][-1],(.094,1.403,.638),(.174,1.385,.602)]],[0,1,1])
    patch('A pillar',[[rows[i][-1],mid,edge] for i,mid,edge in [
        (7,(.094,1.403,.638),(.174,1.385,.602)),(8,(.285,1.325,.667),(.289,1.321,.644)),
        (9,(.541,1.19,.719),(.569,1.15,.7)),(10,(.73,1.053,.778),(.835,1.025,.752)),
        (11,(.759,.917,.809),(.882,.977,.762))]],[0,0,1])
    for x,b,h,w in [(-.32,-.4,1.416,.657),(-.992,-.975,1.415,.654)]:
        size = .086 if x>-.5 else .018
        patch('Pillar trim', [[(x+t,shoulder(x),width(x)+.005),(.6*x+.4*b+t,shoulder(x)*.6+h*.4,width(x)*.6+w*.4+.026),
                               (.28*x+.72*b+t,shoulder(x)*.28+h*.72,width(x)*.28+w*.72+.022),(b+t,h,w)]
                              for t in [-size,size]],[0,0,1],black)



chrome = finish('bright chrome',(.77,.78,.79),.14,1)
reflector = finish('vacuum aluminium',(.93,.94,.95),.056,.99)
graphite = finish('louvre',(.006,.007,.008),.215,.26)
lens = finish('polycarbonate',(.995,.997,1),.023)
shader = lens.node_tree.nodes['Principled BSDF']
shader.inputs['Transmission Weight'].default_value = 1
shader.inputs['IOR'].default_value = 1.345


def revolve(name,centre,yaw,profile,mat,mirror=True,segments=32,level=1):
    # The positive longitudinal axis is the optical axis.
    c,s = math.cos(yaw),math.sin(yaw)
    rows = []
    for r,x in profile:
        rows.append([np.array(centre)+[x*c-r*s*math.cos(a),r*math.sin(a),x*s+r*c*math.cos(a)]
                     for a in np.arange(segments)*math.tau/segments])
    patch(name,rows,[c,0,s],mat,mirror,level,loop=True)


def emblem(x,y,r,rev=False):
    centre = (x,y,0)
    angle = math.pi if rev else 0
    direction = -1 if rev else 1
    revolve('Badge recess',centre,angle,[(.0001,.007),(.84*r,.006),(r,.003),(1.05*r,-.004),(1.04*r,-.026)],black,False)
    revolve('Badge rim',centre,angle,[(.86*r,.006),(.89*r,.013),(.96*r,.014),(r,.009),(r,.001)],chrome,False)
    for points in [[(0,.04),(.08,.04),(.445,.78)],[(0,-.145),(.035,-.145),(.33,-.73),(.36,-.73),(.79,.37)]]:
        rows = []
        for i,(z,h) in enumerate(points):
            a,b = np.subtract(points[min(i+1,len(points)-1)],points[max(0,i-1)])
            n = np.hypot(a,b)
            rows.append([(x+direction*d,y+r*(h+a*t/n),r*(z-b*t/n))
                         for t,d in [(-.074,.004),(-.074,.011),(-.059,.014),(.059,.014),(.074,.011),(.074,.004)]])
        patch('Badge letter',rows,[direction,0,0],chrome,level=1)


def lamp(net):
    a = np.asarray(net)
    # Moulded edge, forward face, then the return on the inside of the cover.
    outer = np.concatenate([a[0],a[1:,-1],a[-1,-2::-1],a[-2:0:-1,0]])
    centre = np.array([1.857,.696,.62])
    inward = np.array([-.083,-.003,-.056])
    collar = (outer-centre)*.046
    collar[:,0] *= .45
    collar[:,2] *= .45
    patch('Lamp surround',[outer+collar+inward*.15,outer+collar*.61-inward*.012,
                           outer,outer*.966+centre*.034,outer*.95+centre*.05+inward*.34],
          [1,0,1],black,loop=True)
    patch('Lamp case',[outer+inward*.12,outer+inward*.91,outer*.9+centre*.1+inward,
                       outer*.1+centre*.9+inward,outer*.001+centre*.999+inward],
          [1,0,1],graphite,loop=True)
    tray = finish('reflector tray',(.49,.48,.47),.285,.68)
    # Back plate, embossed shoulder and a darker sill below the bowls.
    back = a.copy()
    back[0,:,1] -= .012
    back[-1,:,1] += .052
    back[-2,:,1] += .018
    back[0] += inward*.59
    back[1:-1] += inward*1.16
    back[-1] += inward*1.27
    patch('Lamp tray',back,[1,0,1],tray)
    for side in [0,1]:
        cover = a.copy()
        cover[1:-1,1:-1] += [.006,0,.004]
        patch('Lens surface',cover+inward*side*.023,[1-2*side,0,1-2*side],lens)
    # Chrome indicator tube with fine concentric ridges in its clear cap.
    turn = (1.84,.724,.576)
    for i in range(6):
        d = -.006-i*.0068
        revolve('Indicator sleeve',turn,.51,[(.033,d),(.035,d-.002),(.033,d-.006)],chrome,segments=24)
    for i in range(7):
        r = .0044*(i+1)
        revolve('Indicator ridge',turn,.51,[(r-.002,.004),(r,.006),(r+.002,.004)],lens,segments=24)
    opal=finish('indicator diffuser',(.61,.585,.55),.294,.21)
    revolve('Indicator diffuser',turn,.51,[(.0001,.003),(.015,.002),(.026,0),(.031,-.003)],opal)
    for centre,r,angle in [((1.748,.707,.67),.068,.116),((1.916,.671,.509),.047,.095),
                           (turn,.032,.51)]:
        revolve('Reflector sleeve',centre,angle,[(r+.002,.001),(r+.003,-.004),(r+.004,-.049),(r-.004,-.059)],chrome)
        revolve('Reflector',centre,angle,[(r*t,r*(t*t-1)*.414) for t in [.01,.18,.34,.52,.69,.84,.94,1]],
                reflector,segments=17,level=0)
        if r>.04:
            # Shallow stepped reflector sectors surrounding the optical axis.
            revolve('Chrome return',centre,angle,[(r+.003,.001),(r+.007,-.005),(r+.009,-.024),
                                                 (r+.01,-.047),(r+.011,-.061)],tray)
        revolve('Chrome bezel',centre,angle,[(r*.95,-.004),(r,.002),(r+.003,.002),(r+.006,-.006),(r+.006,-.02)],chrome)
        revolve('Bulb shield',centre,angle,[(.0001,-r*.11),(.007,-r*.13),(.009,-r*.18),(.007,-r*.7)],alloy)


def louvres(name,upper,lower,count):
    a,b = np.array(upper),np.array(lower)
    patch(name+' recess',[a-[.015,0,0],b-[.015,0,0]],[1,0,0],black)
    for f in np.linspace(.34 if count==2 else .19,.71 if count==2 else .84,count):
        line = a*(1-f)+b*f
        patch(name+' blade',[line+[x,y,0] for x,y in [(-.016,.005),(.009,.004),(.012,.002),(.012,-.003),(-.012,-.006)]],
              [1,0,0],graphite,level=1)
    for rail,sign in [(a,1),(b,-1)]:
        patch(name+' trim',[np.array(rail)+[x,sign*y,0] for x,y in [(-.019,-.005),(.003,-.006),(.004,.001),(-.008,.003)]],
              [1,0,0],black)


def on_skin(name, source, paths, radius, material, axis=2):
    """Trace a reveal on the evaluated surface so moving the cage updates the joint."""
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    graph = bpy.context.evaluated_depsgraph_get()
    trees = [BVHTree.FromObject(bpy.data.objects[item],graph) for item in source]
    direction = Vector([( -1,0,0),(0,0,1),(0,-1,0),(1,0,0)][axis])
    for path in paths:
        points = []
        for a,b in zip(path,path[1:]):
            length = np.linalg.norm(np.subtract(a,b))
            for u in np.linspace(0,1,max(3,int(length/.015)),endpoint=False):
                x,y = np.array(a)*(1-u)+np.array(b)*u
                eye = Vector([(-3,-x,y),(x,-y,2),(x,-2,y),(3,-x,y)][axis])
                hits = [tree.ray_cast(eye,-direction)[0] for tree in trees]
                pt = next((hit for hit in hits if hit is not None),None)
                if pt is None:
                    continue
                points.append(np.array([pt.x,pt.z,-pt.y]))
        if len(points)<3:
            continue
        rows = []
        for p,t in zip(points,np.gradient(points,axis=0)):
            t = t/np.linalg.norm(t)
            n = np.eye(3)[axis%3]
            side = np.cross(n,t)
            side = side/np.linalg.norm(side)
            rows.append([p+radius*(np.cos(a)*side+np.sin(a)*n) for a in np.arange(6)*math.tau/6])
        patch(name,rows,np.eye(3)[axis%3],material,mirror=name not in ('Fuel flap','Tow eye cover'),level=1,loop=True,adjust=False)


def seams():
    on_skin('Tailgate reveal',['Tailgate'],[
        [(0,.684),(.31,.683),(.478,.665),(.529,.674),(.562,.694),(.569,.74),(.581,.828)],
        [(.578,.977),(.591,1.02),(.602,1.043)]],.003,black,axis=0)
    on_skin('Tow eye cover',['Bumper'],[
        [(.334+.031*math.cos(t),.468+.031*math.sin(t)) for t in np.linspace(0,math.tau,49)]],
        .0014,graphite,axis=3)
    side = ['Wing and side skin']
    on_skin('Door cut',side,[
        [(.748,.915),(.774,.858),(.793,.751),(.799,.606),(.799,.407),(.792,.257)],
        [(-.317,.986),(-.304,.915),(-.287,.796),(-.276,.653),(-.28,.467),(-.294,.296)],
        [(-1.284,1.029),(-1.26,.98),(-1.183,.878),(-1.07,.738),(-.969,.577),(-.902,.425),(-.864,.35),(-.816,.311),(-.757,.298),(-.695,.296),(.791,.288)]],.0022,black)
    on_skin('Waist seal',side,[
        [(x,shoulder(x)-.006) for x in np.linspace(-1.283,.743,21)]],.006,black)
    on_skin('Sill joint',side,[[(-.983,.253),(.862,.253)]],.0025,graphite)
    on_skin('Fuel flap',side,[
        [(-1.522+.081*math.cos(t),.904+.082*math.sin(t)) for t in np.linspace(0,math.tau,33)]],.0018,black)


    on_skin('Fender joint',['Bumper','Bumper cheek','Wing and side skin'],[
        [(1.46,.593),(1.552,.593),(1.626,.593),(1.669,.596),(1.708,.644),(1.734,.658),(1.74,.659)]],.0016,graphite)
    on_skin('Bonnet seam',['Bonnet and shoulder'],[
        [(.92,.733),(1.01,.731),(1.106,.721),(1.42,.696),(1.722,.675)]],.002,black,axis=1)


def nose():
    # Stations run from the centreline out to the right wing. The same rails
    # bound neighbouring panels so edits propagate through each junction.
    brow = [(2.05,.716,0),(2.046,.716,.18),(2.021,.714,.352),(1.994,.714,.43),
            (1.925,.753,.514),(1.83,.775,.578),(1.73,.815,.678),
            (1.669,.822,.749),(1.641,.817,.774),(1.63,.806,.785)]
    heel = [(2.071,.594,0),(2.064,.594,.18),(2.043,.594,.35),(2.016,.596,.467),
            (1.954,.601,.539),(1.88,.613,.631),(1.802,.633,.716),
            (1.729,.662,.756),(1.675,.644,.824),(1.63,.642,.86)]
    crest = [(.98,.986,0),(.974,.984,.359),(.923,.974,.64),(.9,.966,.71),
             (.882,.977,.762),(.856,.955,.772),(.819,.943,.789),
             (.794,.934,.799),(.766,.925,.807),(.741,.919,.813)]
    rows = [crest]
    for t in [.1,.37,.61,.84,.96]:
        r = np.array(crest)*(1-t)+np.array(brow)*t
        r[:,1] += t*(1-t)*np.array([.129,.135,.16,.188,.218,.19,.12,.062,.032,0])
        r[:,2] += t*(1-t)*np.array([0,.038,.036,.038,.042,.063,.073,.045,.012,0])
        r[-1] = (r[-1,0],shoulder(r[-1,0]),width(r[-1,0]))
        rows.append(r)
    patch('Bonnet and shoulder',rows+[brow],[0,1,0])
    patch('Bonnet leading edge',[[np.array(v)+[dx,dy,0] for v in brow[:7]]
                                  for dx,dy in [(-.008,-.002),(.001,-.002),(.002,-.005),(-.009,-.008)]],[1,0,0],black)
    mid = [(2.083,.65,0),(2.076,.65,.18),(2.05,.65,.355),(2.037,.647,.417),
           (1.957,.671,.536),(1.876,.691,.641),(1.761,.711,.73),
           (1.653,.777,.772),(1.642,.754,.815),(1.63,.734,.852)]
    for name,a,b,mat in [('Upper grille',0,4,black),('Lamp',3,8,smoke),('Fender',7,10,white)]:
        curves = [brow,mid,heel]
        if name != 'Upper grille':
            top = np.array(brow)*.62+np.array(mid)*.38
            top[7] = (1.652,.818,.759)
            mid2 = np.array(mid)*.87+np.array(heel)*.13
            mid2[3] = (2.039,.642,.417)
            mid2[7] = (1.664,.738,.775)
            middle = np.array(mid)*.77+np.array(heel)*.23
            middle[7] = (1.689,.697,.771)
            curves = [brow,top,mid,mid2,middle,heel]
        net = [row[a:b] for row in curves]
        if name == 'Lamp':
            lamp(net)
        elif name == 'Upper grille':
            louvres(name,brow[:4],heel[:4],2)
            patch('Grille backing',np.array(net)-[.042,0,0],[1,0,0],black)
        else:
            patch(name,net,[1,0,.5],mat)
    emblem(2.07,.665,.075)
    rim = [(2.0995,.411,0),(2.092,.414,.18),(2.07,.407,.37),(2.041,.406,.445),
           (1.984,.409,.54),(1.905,.41,.648),(1.865,.411,.691),
           (1.779,.411,.79),(1.697,.411,.85),(1.63,.411,.864)]
    lower = [(2.082,.249,0),(2.071,.249,.18),(2.042,.248,.356),(2.015,.247,.433),
             (1.963,.246,.525),(1.898,.264,.621),(1.876,.288,.65),
             (1.766,.275,.788),(1.688,.271,.841),(1.63,.267,.86)]
    crown = np.array(heel)*.76+np.array(rim)*.24
    crown[:,0] += [.009,.009,.008,.009,.01,.01,.012,.01,.004,0]
    crown[:,2] += [0,0,.003,.007,.009,.016,.022,.021,.013,0]
    for curve in [rim,lower]:
        for i,dist in enumerate([0,.005,.013,.027,.035,.036,.025,.014,.008,0]):
            x,y,z=curve[i]
            curve[i]=(x+dist,y,z+dist*.39)
    # End subdivision boundaries at the same station as the bottom of
    # the fender. Otherwise the long bumper spline bridges the lamp corner.
    patch('Bumper', [row[:8] for row in (heel,crown,rim)],[1,0,.5])
    patch('Bumper cheek',[row[7:] for row in (heel,crown,rim)],[1,0,1])
    # Rounded side termination with a rolled paint return into the intake.
    upper_end,lower_end = np.array(rim[6:]),np.array(lower[6:])
    end_rows = []
    for f,bump in [(0,0),(.022,.013),(.09,.023),(.25,.024),(.55,.015),(.78,.004),(.94,.004),(1,0)]:
        row = upper_end*(1-f)+lower_end*f
        row[0,2] += bump
        row[0,0] -= bump*.78
        row[0,:2] += [0,-.009*math.sin(f*math.pi)]
        end_rows.append(row)
    # Close the small gap left by the intake blade return at the corner.
    patch('Intake corner backing',[[r[0]+offset for offset in [(-.011,0,-.01),(-.009,0,0),(-.01,0,.03)]]
                                    for r in end_rows],[1,0,1],white)
    patch('Bumper ends',end_rows,[1,0,.5],white)
    patch('Intake surround',[[r[0]+v for v in [[.004,0,.004],[.004,0,0],[-.001,0,-.005],[-.022,0,-.012]]]
                            for r in end_rows],[1,0,-.3],white)
    louvres('Intake',rim[:7],lower[:7],4)
    patch('Intake seal',[[r[0]-[.016,0,.055],r[0]-[.015,0,.002]] for r in end_rows],[1,0,.5],black)
    centre = np.array([2.065,.328,.425])
    patch('Intake upright',[[centre+[d,y,z] for z in [-.016,-.012,.012,.016]]
                                  for d,y in [(.01,.08),(.005,.065),(-.008,-.054),(-.011,-.071)]],[1,0,.4],graphite)
    edge = np.array(lower)
    edge[:,1] = [.189,.189,.201,.207,.204,.205,.212,.219,.226,.237]
    edge[:,0] -= [.018,.018,.015,.015,.015,.01,.008,.007,.005,0]
    fold = np.array([(.015,.006,0)]*9+[(0,0,0)])
    # Preserve the intake corner at station 6 on both adjoining patches.
    lip = [lower,edge,edge-fold,edge-fold*2]
    patch('Chin',[r[:7] for r in lip],[1,-1,.2])
    patch('Chin corner',[r[6:] for r in lip],[1,-1,1])
    patch('Intake ledge',[np.array(lower[:7])+d for d in [[-.022,.006,0],[.004,.006,0],[.007,-.001,0],[-.002,-.008,0]]],[1,1,.3])
    patch('Bonnet corner', [[(.741,.919,.813),(.794,.934,.799),(.856,.955,.772),(.882,.977,.762)],
                            [(.755,.949,.806),(.764,.964,.8),(.843,.975,.767),(.882,.977,.762)]],[0,1,1])


def stern(edge):
    emblem(-2.014,.888,.058,True)
    glass_base = [(-1.916,1.055,0),(-1.906,1.053,.36),(-1.871,1.038,.647),(-1.796,1.049,.735)]
    hatch = [glass_base]
    for point in edge[:4:-1]:
        x,y,z = point
        h = max(.625,y)
        centre = interp(h,[(.625,-2.022),(.69,-2.026),(.9,-2.007),(1.048,-1.958)])
        taper = np.clip((h-.68)/.12,0,1)
        hatch.append([(centre,h,0),(centre+.011+.006*taper,h,.392),(centre+.074+.065*taper,h,.71),point])
    patch('Tailgate',hatch,[-1,0,.25])
    ruby = finish('red acrylic',(.14,.0007,.005),.076,.32)
    dark_red = finish('lamp gasket',(.025,.001,.002),.173,.22)
    clear = finish('reverse diffuser',(.123,.089,.071),.089,.74)
    window = finish('clear optic',(.51,.54,.55),.065,.17)
    window.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = .68
    shade = finish('smoked outer optic',(.042,.034,.029),.13,.48)
    # Sample the evaluated body in local radial coordinates. Use the same
    # surface for the lens, gasket and optics so the bowls cannot stand proud.
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    graph = bpy.context.evaluated_depsgraph_get()
    trees = [BVHTree.FromObject(bpy.data.objects[item],graph) for item in ['Tailgate','Wing and side skin']]
    def surface(t,y,d):
        n = Vector((-math.cos(t),-math.sin(t),0))
        eye = Vector((-1.525,-.4,y))+n*.85
        hits = [tree.ray_cast(eye,-n,.65) for tree in trees]
        hit = min((p for p in hits if p[0] is not None),key=lambda v:v[3])
        v = hit[0]+n*d
        return np.array([v.x,v.z,-v.y])
    # E04u backprojected rails (trace_tail.py), spaced by radial angle.
    angles = np.linspace(-.012,1.251,81)
    def row(heights,d):
        return np.array([surface(t,h,d) for t,h in zip(angles,heights)])
    def rail(points):
        return np.interp(angles,*zip(*points))
    top = rail([(-.012,.861),(-.003,.894),(.032,.929),(.11,.949),(.277,.963),(.513,.976),
                (.751,.99),(.975,.998),(1.05,.989),(1.128,.962),(1.182,.924),(1.251,.867)])
    seam = rail([(-.012,.855),(.08,.853),(.262,.854),(.461,.851),(.69,.852),(.874,.853),
                 (1.055,.859),(1.251,.865)])
    bottom = rail([(-.012,.853),(.024,.834),(.116,.813),(.238,.809),(.44,.807),(.687,.804),
                   (.895,.805),(1.072,.809),(1.216,.813),(1.251,.827)])
    upper,divide,foot = row(top,.006),row(seam,.009),row(bottom,.006)
    facing = np.array([[-math.cos(t),0,math.sin(t)] for t in angles])
    normal = [-1,0,.66]
    ring = np.concatenate((upper,foot[::-1]))
    offset = np.concatenate((facing,facing[::-1]))
    patch('Lamp seat',[ring+offset*.001,ring-offset*.004,ring-offset*.017],
          normal,dark_red,loop=True,adjust=False)
    for name,u,v,lo,hi,mat in [('Stop lamp', upper,divide,top,seam,ruby),('Clear strip',divide,foot,seam,bottom,clear)]:
        net = [u]+[row((1-f)*lo+f*hi,.009+.002*math.sin(math.pi*f)) for f in [.2,.4,.6,.8]]+[v]
        cover = patch(name,net,normal,mat,adjust=False,level=1)
        if name=='Clear strip':
            cover.data.materials.append(window)
            cover.data.materials.append(shade)
            for face in cover.data.polygons:
                t = angles[face.index % (len(angles)-1)]
                if .264<t<.418 or .49<t<.745:
                    face.material_index = 1
                elif t>.917 or .422<t<.484 or t<.055:
                    face.material_index = 2
        for r in [u,v]:
            patch(name+' edge',[r+facing*.001+[0,.002,0],r+facing*.002,r+facing*.001-[0,.002,0]],
                  normal,dark_red,adjust=False)
    for start in [0,-1]:
        line = [upper[start],(upper[start]+divide[start])*.5+facing[start]*.004,divide[start],foot[start]]
        patch('Lamp end',[line,line-facing[start]*.012],normal,dark_red,adjust=False)
    # Conform concentric moulded prisms to the curved face of the red cover.
    tree = BVHTree.FromObject(bpy.data.objects['Stop lamp'],bpy.context.evaluated_depsgraph_get())
    def optic(t,h,depth):
        n=Vector((-math.cos(t),-math.sin(t),0))
        hit=tree.ray_cast(Vector((-1.525,-.4,h))+n*.85,-n)[0]
        if hit is None:
            raise ValueError((t,h))
        v=hit+n*depth
        return (v.x,v.z,-v.y)
    for t,h,r in [(.258,.904,.043),(.812,.92,.056)]:
        for f in [.33,.8,.91]:
            patch('Tail flute',[[optic(t+(f*r+b)*math.cos(a)/.48,h+(f*r+b)*math.sin(a),d)
                                 for a in np.arange(36)*math.tau/36]
                                for b,d in [(-.001,.0002),(0,.0008),(.001,.0002)]],
                  normal,red,level=0,loop=True,adjust=False)
    for i in range(1,len(angles)):
        # Paired facets on either side of each prism valley direct environment
        # light into different directions across the reversing light.
        t = angles[i]
        insert = black if abs(t-.457)<.024 or t>1.125 else reflector
        glint = .003 if .22<t<.72 else .001
        net = []
        for f in [.04,.31,.53,.76,.96]:
            h = (1-f)*seam+f*bottom
            net.append([surface(angles[i-1]*(1-u)+t*u,h[i-1]*(1-u)+h[i]*u,
                                .002+glint*g+.001*math.sin(10*f)) for u,g in [(0,0),(.5,1),(1,0)]])
        patch('Prism',net,normal,insert,level=0,adjust=False)
    path = [upper[33],(upper[33]+divide[30])*.5+.006*facing[32],divide[30],foot[29]]
    patch('Lens division',[np.array(path)+[-.004,0,z] for z in [-.007,.007]],normal,dark_red,adjust=False)
    patch('Centre brake light',[[(-1.654,1.418,0),(-1.654,1.418,.135),(-1.65,1.409,.189)],
                                 [(-1.664,1.407,0),(-1.664,1.407,.162),(-1.657,1.401,.195)],
                                 [(-1.661,1.389,0),(-1.661,1.389,.132),(-1.654,1.391,.178)]],[-1,0,0],red)
    bumper = []
    for y,x,z,d in [(.665,-2.018,.818,0),(.633,-2.039,.824,0),(.608,-2.09,.83,0),
                    (.6,-2.099,.832,0),(.595,-2.102,.831,.056),(.586,-2.109,.833,.066),
                    (.447,-2.089,.833,.048),(.422,-2.08,.833,.032),(.42,-2.078,.833,.001),
                    (.406,-2.06,.834,0),(.368,-2.035,.816,0),(.308,-2.001,.803,0),
                    (.269,-1.97,.774,0),(.234,-1.878,.713,0)]:
        bumper.append([(x+d,y,0),(x+d+.003,y,.209),(x+d+.003,y,.245),(x+.008,y,.253),
                       (x+.009,y,.276),(x+.018,y,.41),(x+.06,y,.676),(x+.131,y,z-.016),
                       (-1.823,max(.265,y),z),(-1.748,max(.268,y),.84)])
    patch('Rear bumper',bumper,[-1,0,.5])
    base = np.array(bumper[-4:])[:,:7]
    base[:,:,0] -= .008
    base[:,-1,2] -= [.101,.048,.043,.028]
    base[:,-1,0] += [.018,.021,.018,.009]
    patch('Rear apron',base,[-1,0,0],graphite)
    patch('Apron return',[base[-1],base[-1]+[.015,.001,0],base[-1]+[.15,.017,0]],[-1,-1,0],graphite)
    patch('Wiper arm',[[(-1.926,1.126,0),(-1.931,1.146,0),(-1.932,1.154,0)],
                        [(-1.926,1.129,.037),(-1.929,1.151,.037),(-1.927,1.158,.037)],
                        [(-1.907,1.132,.192),(-1.91,1.146,.192),(-1.909,1.15,.192)],
                        [(-1.883,1.13,.289),(-1.89,1.148,.289),(-1.885,1.151,.289)]],[-1,0,0],black,False)
    patch('Wiper blade',[[(-1.931+.055*z,1.116,z),(-1.932+.055*z,1.128,z),(-1.915+.055*z,1.131,z)]
                          for z in [.088,.167,.28,.44,.498]],[-1,0,0],black,False)
    revolve('Wiper pivot',(-1.904,1.138,0),math.pi,[(.001,.027),(.032,.026),(.035,.006),(.034,-.054)],graphite,False)
    patch('Bumper reflector',[[(-2.013,.398,.6),(-1.98,.399,.71),(-1.922,.398,.797),(-1.866,.393,.822)],
                               [(-2.005,.379,.625),(-1.982,.378,.72),(-1.92,.375,.802),(-1.868,.376,.823)],
                               [(-1.997,.361,.651),(-1.967,.358,.72),(-1.922,.358,.796),(-1.887,.362,.805)]],normal,ruby)


def fittings():
    for x,y,z in [(-.15,.836,.871),(-1.031,.88,.865)]:
        for name,mat,profile in [
            ('Handle pocket',white,[(.001,.002),(.03,.003),(.039,.004),(.045,-.006)]),
            ('Door handle',white,[(.005,.041),(.016,.04),(.021,.035),(.021,.023),(.017,.012)])]:
            rows = []
            for r,d in profile:
                extent = .071 if name=='Handle pocket' else .088
                rows.append([(x+extent*r*math.cos(a)/max(item[0] for item in profile),y+r*math.sin(a),z+d-.023*math.cos(a)**6)
                             for a in np.arange(24)*math.tau/24])
            patch(name,rows,[0,0,1],mat,loop=True)
    ink = finish('plate lettering',(.005,.016,.071),.4)
    ivory = finish('plate enamel',(.71,.655,.543),.4)
    from mathutils.bvhtree import BVHTree
    tree = BVHTree.FromObject(bpy.data.objects['Tailgate'],bpy.context.evaluated_depsgraph_get())
    for mark,x,y,z in [('GOLF',-1.973,.759,-.496),('TSI',-1.985,.763,.51)]:
        bpy.ops.object.text_add(location=(x,-z,y),rotation=(math.pi/2,0,-math.pi/2))
        ob = bpy.context.object
        ob.data.body = mark
        ob.data.align_x = ob.data.align_y = 'CENTER'
        ob.data.size = .045
        ob.data.offset = .001
        ob.data.extrude = .004
        ob.data.bevel_depth = .0007
        ob.data.bevel_resolution = 1
        ob.data.resolution_u = 4
        ob.data.materials.append(chrome)
        bpy.ops.object.convert(target='MESH')
        ob.name = 'Model lettering'
        matrix = ob.matrix_world
        inv = matrix.inverted()
        for vertex in ob.data.vertices:
            p = matrix@vertex.co
            hit = tree.ray_cast((-3,p.y,p.z),(1,0,0))[0]
            if hit:
                p.x = hit.x + (p.x-x)-.002
                vertex.co = inv@p
    for direction,x,y in [(1,2.102,.469),(-1,-2.055,.508)]:
        for name,offset,w,h,mat in [('Plate carrier',-.01,.397,.143,black),('Registration plate',.003,.367,.104,ivory)]:
            bpy.ops.mesh.primitive_cube_add(size=1,location=(x+offset*direction,0,y))
            ob = bpy.context.object
            ob.name = name
            ob.dimensions = (.022 if offset<0 else .005,w,h)
            bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
            mod = ob.modifiers.new('Rolled edge','BEVEL')
            mod.width,mod.segments = (.009 if offset<0 else .002),3
            ob.data.materials.append(mat)
        if '--specimen' in sys.argv:
            for text,dy,w,h,mat in [('YCC - 207',0,.336,.081,ink),('CAMBERWELL VOLKSWAGEN',-.061,.239,.012,alloy)]:
                bpy.ops.object.text_add(location=(x+.006*direction,0,y+dy),rotation=(math.pi/2,0,direction*math.pi/2))
                obj = bpy.context.object
                obj.data.body = text
                obj.data.align_x = obj.data.align_y = 'CENTER'
                obj.data.extrude = .003
                obj.data.resolution_u = 4
                obj.data.materials.append(mat)
                bpy.ops.object.convert(target='MESH')
                obj.name = 'Specimen registration'
                size = [max(v.co[i] for v in obj.data.vertices)-min(v.co[i] for v in obj.data.vertices) for i in [0,1]]
                obj.scale = (w/size[0],h/size[1],.08)


def block(name, pos, size, material, bevel=.012, tilt=0):
    x,y,z = pos
    a,b,c = size
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y))
    ob = bpy.context.object
    ob.name = name
    ob.dimensions = a,c,b
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    ob.rotation_euler[1] = tilt
    ob.data.materials.append(material)
    mod = ob.modifiers.new('Upholstery radius','BEVEL')
    mod.width,mod.segments = bevel,3
    ob.modifiers.new('Normals','WEIGHTED_NORMAL')

def bay():
    """Packaging study. Main transverse engine layout follows the public EA111 CBZB photo."""
    metal = finish('cast aluminium',(.32,.305,.25),.44,.59)
    cap = finish('service cap',(.009,.043,.16),.38)
    milk = finish('reservoir',(.55,.55,.47),.39)
    block('Undertray',(1.433,.242,0),(1.09,.064,1.124),black)
    block('Firewall',(.892,.568,0),(.082,.602,1.173),graphite)
    block('Radiator',(1.864,.461,0),(.089,.365,.992),graphite)
    block('Upper cross member',(1.857,.622,0),(.079,.06,1.155),black)
    block('Cowl',(.972,.856,0),(.118,.092,1.383),rubber,.028)
    block('Crankcase',(1.343,.479,.058),(.451,.365,.65),metal,.046)
    block('Cam cover',(1.363,.679,.12),(.235,.121,.536),metal,.03)
    block('Inlet plenum',(1.233,.773,.079),(.387,.084,.151),graphite,.028)
    block('Inlet ribs',(1.193,.813,.079),(.228,.013,.088),rubber,.004)
    block('Heat shield',(1.584,.617,.114),(.214,.169,.319),metal,.055)
    block('Air filter',(1.341,.574,-.414),(.317,.218,.234),black,.021)
    block('Battery',(1.054,.653,-.398),(.184,.203,.273),graphite,.017)
    block('Battery band',(1.054,.759,-.398),(.04,.013,.27),alloy,.005)
    block('Expansion tank',(1.506,.61,.453),(.152,.152,.14),milk,.048)
    for x,y,z,r,mat in [(1.358,.763,.305,.053,black),(1.51,.69,.453,.035,cap),
                         (1.076,.779,-.331,.019,red),(1.076,.779,-.464,.019,black)]:
        bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=r,depth=.028,location=(x,-z,y))
        ob=bpy.context.object
        ob.name='Filler'
        ob.data.materials.append(mat)
    for side in [-1,1]:
        block('Inner wing',(1.306,.484,side*.574),(.806,.415,.035),graphite,.014)
        block('Wing rail',(1.27,.739,side*.61),(.69,.04,.099),white,.018,.145)
        block('Floor edge',(-.067,.269,side*.782),(1.85,.089,.139),white,.026)
        block('B post',(-.306,.676,side*.761),(.077,.776,.043),black)
        block('Rear wheel tub',(-1.316,.473,side*.57),(.734,.47,.038),graphite)
    block('Luggage floor',(-1.484,.407,0),(.75,.095,1.187),graphite,.027)
    block('Rear cross member',(-1.827,.514,0),(.087,.259,1.457),black)
    for i in range(10):
        block('Filter pleat',(1.276+.018*i,.682,-.414),(.009,.016,.198),rubber,.003)
    for t in [-.045,-.015,.015,.045]:
        patch('Ignition cable',[[(x,y+.006*math.sin(a),z+t+.006*math.cos(a)) for a in np.arange(8)*math.tau/8]
                                for x,y,z in [(1.435,.782,.08),(1.46,.773,.079),(1.498,.743,.083),(1.505,.693,.143)]],
              [0,1,0],black,False,1,True)
    patch('Inlet hose',[[(x+r*math.sin(a),y+r*math.cos(a),z) for a in np.arange(16)*math.tau/16]
                         for x,y,z,r in [(1.134,.775,.03,.045),(1.133,.775,-.052,.045),(1.146,.77,-.135,.055),
                                         (1.381,.74,-.132,.056),(1.509,.654,-.136,.067),(1.528,.609,-.309,.067),
                                         (1.468,.589,-.412,.061)]],[0,1,0],graphite,False,1,True)


def interior():
    cloth = finish('cloth',(.026,.029,.031),.82)
    textile = finish('seat insert',(.046,.049,.051),.91)
    vinyl = finish('dash',(.015,.017,.019),.49)
    lining = finish('headliner',(.24,.24,.215),.92)

    block('Floor',(-.061,.282,0),(1.802,.058,1.55),black)
    block('Centre tunnel',(-.21,.43,0),(1.24,.302,.21),vinyl,.06)
    block('Parcel shelf',(-1.352,.981,0),(.747,.051,1.426),cloth)
    block('Headliner',(-.694,1.411,0),(1.58,.041,1.2),lining,.019)
    block('Dashboard',(.616,.83,0),(.5,.197,1.489),vinyl,.075)
    block('Console',(.418,.703,0),(.256,.419,.319),vinyl,.038)
    block('Instruments',(.47,.931,.395),(.267,.115,.353),vinyl,.054)
    block('Mirror',(.187,1.299,0),(.046,.076,.247),black,.019)
    block('Mirror mount',(.211,1.349,0),(.042,.113,.038),black)
    for side in (-1,1):
        block('Door lining',(-.071,.636,.765*side),(1.81,.555,.081),vinyl,.034)
        for x in [.18,-.621]:
            block('Armrest',(x,.651,side*.711),(.46,.064,.095),vinyl,.028)
            block('Door pull',(x+.058,.724,side*.701),(.038,.156,.042),vinyl,.016,.47)
            block('Release recess',(x+.11,.817,side*.724),(.142,.059,.026),black,.012)
            block('Release lever',(x+.105,.82,side*.708),(.092,.02,.015),alloy,.006)
            block('Door bin',(x,.424,side*.705),(.477,.11,.024),vinyl,.011)
        for row,x in enumerate([-.23,-1.076]):
            z = side*(.414 if row==0 else .437)
            block('Cushion',(x+.168,.52,z),(.489,.171,.497),cloth,.072)
            block('Seat back',(x,.823,z),(.156,.601,.49),cloth,.073,-.205)
            block('Seat insert',(x+.064,.838,z),(.072,.496,.324),textile,.035,-.205)
            block('Head restraint',(x-.077,1.188-.033*row,z),(.155,.209,.264),cloth,.067,-.11)
            for t in (-.072,.072):
                block('Seat post',(x-.067,1.114,z+t),(.012,.103,.012),alloy,.004)
    block('Rear bench',(-1.055,.788,0),(.21,.554,.539),cloth,.057,-.19)
    block('Middle restraint',(-1.127,1.083,0),(.139,.161,.222),cloth,.05)
    bpy.ops.mesh.primitive_torus_add(major_segments=40,minor_segments=10,major_radius=.168,minor_radius=.02,
                                    location=(.272,-.397,.808),rotation=(0,1.917,0))
    bpy.context.object.name='Steering wheel'
    bpy.context.object.data.materials.append(vinyl)
    block('Steering hub',(.285,.806,.397),(.088,.117,.296),vinyl,.037,-.354)


def mirrors():
    for name,mat,rings in [
        ('Mirror cap',white,[(.989,.085,.113),(1.006,.093,.124),(1.063,.082,.111),(1.083,.04,.061),(1.085,.005,.008)]),
        ('Mirror base',black,[(.953,.059,.096),(.964,.081,.112),(.986,.088,.117),(.991,.086,.113)])]:
        patch(name,[[(.545+rx*math.cos(t)-.04*math.sin(t),y+.022+.004*math.sin(t),.91+rz*math.sin(t))
                     for t in np.linspace(0,2*math.pi,16,endpoint=False)]
                     for y,rx,rz in rings],[0,1,0],mat,loop=True)
    patch('Mirror repeater', [[(.545+rx*math.cos(t)-.04*math.sin(t),y+.022+.004*math.sin(t),.91+rz*math.sin(t))
                               for t in np.linspace(-.48,1.77,20)]
                              for y,rx,rz in [(.983,.087,.116),(.984,.092,.121),
                                              (.995,.092,.122),(.996,.089,.118)]],
          [1,0,1],finish('mirror signal',(.30,.305,.302),.13,.56),level=1)
    patch('Mirror glass', [[(.477-.031*math.sin(t),1.014+r*.048*math.cos(t),.909+r*.098*math.sin(t))
                            for t in np.arange(24)*math.tau/24] for r in [.001,.9,1]],[-1,0,0],chrome,loop=True)
    patch('Mirror foot',[[(.502,.927,.826),(.65,.923,.817),(.749,.918,.816)],
                         [(.525,.985,.842),(.637,.992,.833),(.731,.968,.819)],
                         [(.617,1.05,.792),(.679,1.025,.798),(.719,.99,.81)]],[0,0,1],black)


mirrors()
wheels()
back,front = flanks()
cabin()
nose()
stern(back)
seams()
interior()
bay()
fittings()
if '--unfitted' in sys.argv:
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'golf.blend'))
    bpy.ops.export_scene.gltf(filepath=str(out/'golf.glb'),export_apply=True,export_yup=True)
else:
    from body_fit import deform
    deform(Path(__file__).with_name('clay-fit.json'),out)
