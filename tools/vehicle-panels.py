"""blender -b -t 4 -P tools/vehicle-panels.py -- /path/to/editable.blend
Control cages use metres and the road coordinates of the Lab (X forward, Y up).
Export the evaluated subdivision surfaces, preserving normals and common edges.
"""
import bpy, json, sys
from pathlib import Path
from math import pi,sin,cos,exp
bpy.ops.wm.read_factory_settings(use_empty=True)
panels={}
def grid(name, rows, color, closed=False, gauge=0, height=None):
    n=len(rows[0])
    faces=[]
    for j in range(len(rows)-1):
        for i in range(n if closed else n-1):
            a=j*n+i
            b=j*n+(i+1)%n
            faces.append((a,b,b+n,a+n))
    data=bpy.data.meshes.new(name)
    data.from_pydata([(x,-z,y) for row in rows for x,y,z in row],[],faces)
    data.update()
    obj=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(obj)
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=(*color,1)
    data.materials.append(mat)
    sub=obj.modifiers.new('Coachwork','SUBSURF')
    sub.levels=sub.render_levels=1 if name.startswith('octavia') else 2
    if gauge:
        shell=obj.modifiers.new('Return','SOLIDIFY')
        shell.thickness=gauge
        shell.offset=0
    for face in data.polygons:face.use_smooth=True
    result=obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    result.calc_loop_triangles()
    gain=(height-2.53)/(max(v.co.z for v in result.vertices)-2.53) if height else 1
    def pack(x):return round(10000*x)
    panels[name]=[[pack(q) for v in result.vertices for q in (v.co.x,(v.co.z-2.53)*gain+2.53,v.co.y*-1)],
                  [pack(q) for v in result.vertices for q in (v.normal.x,v.normal.z,v.normal.y*-1)],
                  [i for f in result.loop_triangles for i in f.vertices]]
    obj.location.x={'victoria':-9,'octavia':9,'ro':0}[name.split('_')[0]]
navy=(.024,.028,.049)
hide=(.018,.014,.011)
# LS-VICTORIA-1. A short dropped well, rising splash board and rolled wings.
# Construction from the hub-relative profile, not measured body sections.
# LS-VICTORIA-PALACE shows the front board nearly as wide as the hood.
# Fan out above the turning circle and draw the vertical board aft.
stations=[(-1.235,1.254,.53),(-1.234,1.221,.56),(-1.2,1.01,.583),
          (-.83,.94,.59),(-.52,.94,.59),(-.44,.913,.58),(-.347,.756,.51),
          (-.22,.715,.49),(.104,.721,.49),(.21,.811,.503),(.28,1.013,.559),
          (.446,1.076,.611),(.672,1.062,.61),(.861,.977,.605),(1.159,.955,.611),
          (1.388,1.034,.591),(1.459,1.082,.58),(1.475,1.121,.584),
          (1.504,1.455,.601),(1.509,1.517,.605)]
# The cross rail caps the board. Flatten the upturned edges of the
# horizontal boards as the sheet climbs to the rail.
grid('victoria_tub',[[(x,y+h*max(0,min(1,(1.45-x)/.09)),z*d) for z,h in [(-1,.076),(-1,.026),(-.94,0),(-.75,0),(0,-.012),(.75,0),(.94,0),(1,.026),(1,.076)]] for x,y,d in stations],navy,gauge=.046)
# Tension at the three transverse bows. The spans sag independently.
ribs=[(-1.235,1.236,.522),(-1.215,1.319,.554),(-1.222,1.584,.564),
      (-1.216,1.823,.565),(-1.223,2.176,.584),(-1.197,2.228,.597),
      (-1.149,2.179,.593),(-.924,2.158,.589),(-.708,2.229,.591),
      (-.601,2.303,.606),(-.565,2.306,.604),(-.491,2.257,.598),
      (-.244,2.193,.583),(-.054,2.176,.578),(-.022,2.172,.588),
      (.007,2.165,.59),(.025,2.152,.588),(.035,2.139,.578)]
grid('victoria_hood',[[(x-(.023*(1-u*u)*(1+.35*sin(28*h+5*u)) if x < -1.2 else 0),h+.029*(1-u*u),d*u) for u in [-1,-.94,-.78,-.46,0,.46,.78,.94,1]] for x,h,d in ribs],hide,gauge=.018)
for s in [-1,1]:
    def fan(j,t):
        x,h,d=ribs[j]
        v=j/(len(ribs)-1)
        # LS-VICTORIA-1. Strain radiates from the lower hinge. The loose
        # leather buckles above the horizontal welt and under the front bow.
        # Fade the displacement to zero at the shared canopy edge.
        px=x*t+(-1.21+.604*v)*(1-t)
        py=h*t+(1.235-.046*sin(v*pi))*(1-t)
        # The front seam kinks at the rolled edge of the apron, then
        # follows a straight diagonal to the outermost bow. Preserve the
        # join with the roof and taper through the adjacent rib stations.
        # Use one displacement per row to keep neighbouring controls
        # in order, including the two tightly spaced front stations.
        bend=(1.333-1.235)/(2.139-1.235)
        px+=.641*v**4*(max(0,(t-bend)/(1-bend))-t)
        def crease(y, width):
            d=(py-y)/width
            return exp(-d*d)-.75*exp(-(d-1.32)**2)
        a=px+1.18
        gathers=(.017*crease(1.329+.066*a+.027*sin(10*a+s),.024)
                 +.018*crease(1.444+.264*a+.026*sin(11*a),.029)
                 -.018*crease(1.411+.56*a,.029)
                 +.019*crease(1.92+.17*a,.026))
        slack=.013*sin(5*pi*v+3*t)+.009*cos(13*pi*v-4*t)
        # Interrupted valleys at the hinge, easing into the taut upper hide.
        roll=(.012*crease(1.263+.08*a+.018*sin(13*a+s),.019)
              -.009*crease(1.465-.025*sin(9*a+s),.031))*exp(-3*(a-.29)**2)*min(1,6*t,7*(1-t))
        # Local folds converge on the two sewn corners. Suppress the ridges
        # across the central taut panel and fade before the roof seam.
        pinch=(.026*crease(1.483-.087*a-.021*sin(8*a+s),.037)
               -.018*crease(1.556+.168*a,.041)
               +.015*crease(1.46+.473*a,.036)*exp(-6*(a-.25)**2))
        edge=min(1,7*t,8*(1-t))*exp(-3.8*(a-.37)**2)
        return (px,py,s*(d*t+.54*(1-t)+sin(pi*t)*(.013+.72*slack+gathers)+1.42*roll+pinch*edge))
    grid('victoria_fan'+str(s),[[fan(j,t) for j in range(len(ribs))]
         for t in [0,.023,.046,.07,.094,.124,.154,.19,.222,.25,.28,.31,.34,.38,
                   .42,.46,.5,.55,.61,.67,.73,.79,.85,.9,.93,.965,1]],hide,gauge=.014)
# LS-VICTORIA-1. Roll the leading bow into the side returns. The
# rows wrap from the crown, through the corner, to the low hinge.
# The skin and its rounded edge are a continuous U, open at the bottom.
bow=[
    ((.035,2.168,0),(.157,2.04,0)),
    ((.035,2.163,.266),(.15,2.023,.23)),
    ((.035,2.15,.451),(.112,2.00,.378)),
    ((.035,2.142,.543),(.082,1.985,.456)),
    ((.035,2.139,.578),(.048,1.965,.498)),
    ((.004,2.10,.58),(-.004,1.895,.522)),
    ((-.094,1.98,.576),(-.149,1.75,.536)),
    ((-.302,1.721,.572),(-.309,1.573,.542)),
    ((-.454,1.531,.571),(-.442,1.441,.532)),
    ((-.529,1.436,.562),(-.523,1.388,.53)),
    ((-.602,1.333,.548),(-.581,1.33,.531))]
def rolled(pair,t,side):
    (x,y,z),(a,b,c)=pair
    # Eased shoulder carries the leather over the wood before it turns down.
    f=sin(pi*t/2)
    drop=1-cos(pi*t/2)
    return (x+(a-x)*f+.011*sin(pi*t),y+(b-y)*drop,side*(z+(c-z)*t))
rim=[(p,-1) for p in bow[:0:-1]]+[(p,1) for p in bow]
grid('victoria_bow',[[rolled(p,t,side) for p,side in rim]
     for t in [0,.05,.18,.32,.5,.67,.8,.94,1]],hide,gauge=.017)
for s in [-1,1]:
    wing=[(-1.684,1.244,.729),(-1.585,1.233,.724),(-1.425,1.242,.722),
          (-1.263,1.306,.71),(-1.135,1.297,.695),(-.87,1.216,.687),
          (-.682,1.076,.671),(-.552,.839,.646),(-.452,.606,.629),(-.436,.553,.622)]
    grid('victoria_wing'+str(s),[[(x,y-.029*u*u,s*(z+u*.096))
        for u in [-1,-.89,0,.89,1]] for x,y,z in wing],navy,gauge=.017)

# Domed bus crown. Each level draws the tail inward ahead of the front.
rings=[]
for y,t in [(2.53,0),(2.554,.008),(2.691,.089),(2.816,.287),(2.91,.648),(2.958,.87),(2.97,.969),(2.97,1)]:
    pts=[]
    for a,b in [(1,1),(-1,1),(-1,-1),(1,-1)]:
        x=(4.963-.82*t if a>0 else 4.955-1.205*t)
        z=1.176*(1-t)
        r=(.465 if a>0 else .592)*(1-t)
        for i in range(7):
            u=i*pi/12 if a*b>0 else (6-i)*pi/12
            pts.append((a*(x-r+r*cos(u)),y,b*(z-r+r*sin(u))))
    rings.append(pts)
grid('ro_crown',rings,(.84,.722,.51),True,height=2.937)
# The long raised cover seen edge-on in 2453 and 2454. Return its edges
# into the crown. The underside and internal vent gear are inferred.
rows=[]
for x,drop in [(-4.084,.154),(-4.068,.054),(-4.04,.02),(-3.99,.016),
               (-3.76,.003),(-3.54,0),(0,0),(3.62,0),(3.91,.008),
               (4.01,.018),(4.052,.056),(4.065,.154)]:
    rows.append([(x,2.97-dy-drop,z) for z,dy in [
        (-.795,.244),(-.79,.139),(-.775,.123),(-.71,.105),
        (-.435,.061),(-.21,.02),(-.073,0),(0,0),(.073,0),
        (.21,.02),(.435,.061),(.71,.105),(.775,.123),(.79,.139),(.795,.244)]])
grid('ro_cover',rows,(.74,.68,.54),gauge=.012,height=2.97)
# Bonnet centre spine and diverging pressed creases, grille lip rolled under.
rows=[]
for u in [0,.022,.12,.38,.68,.87,.964,.996,1]:
    row=[]
    for i in range(-16,17):
        q=abs(i)/16
        ridge= .019 if abs(q-(.625-.1875*u))<.04 else 0
        x=.941+u*1.388
        d=.862-.049*(max(0,x-2.0055)/.324)**2
        # Hold the outer corner on the wing pressing as the bonnet rolls
        # under at the leading edge. Only the central spine rises above it.
        edge=.938-.116*(max(0,x-1.8085)/.521)**2
        centre=.938-.116*u**3+.033*(1-q*q)*(1-.67*u)+ridge+.008*(1-q)**7
        y=centre+(edge-centre)*q**6
        row.append((x,y,d*i/16))
    rows.append(row)
grid('octavia_bonnet',rows,(.55,.612,.672),gauge=.009)
# Continuous fascia, rounded bumper corners and a shallow waist under the light units.
# Keep a narrow painted return around the trapezoidal lower intake.
# Press the centre and corners independently across the plate carrier.
rows=[]
for y,push,width in [(.145,-.043,.789),(.163,-.008,.808),(.196,.009,.822),
                     (.215,.008,.831),(.235,-.015,.837),(.321,-.021,.84),
                     (.421,-.019,.84),(.438,.006,.84),(.453,.019,.836),
                     (.475,.023,.831),(.518,.018,.827),(.574,.015,.825),
                     (.61,.013,.821),(.622,-.006,.817),(.718,-.013,.808),(.821,-.016,.78)]:
    row=[]
    for i in range(-20,21):
        q=i/20
        edge=max(0,(abs(q)-.8)*5)
        # Roll the last fifth of the section into a common return behind
        # the lamp. The lip fades out before the joint with the side wing.
        fall=edge*edge
        x=(2.3275+push-.018*q*q)*(1-fall)+2.241*fall
        z=q*(width+(.842-width)*fall)
        row.append((x,y,z))
    rows.append(row)
grid('octavia_fascia',rows,(.55,.612,.672),gauge=.014)
# Cross sections of the estate roof, rolled down into the glazing header.
# Bring the screen header into the roof with a shared shallow tangent.
# The wheel-fitted side view constrains the change of slope around the
# forward rail foot. The cowl stays aligned with both wiper pivots.
sections=[(-1.985,1.403),(-1.985,1.444),(-1.936,1.451),(-1.796,1.452),
          (-1.44,1.463),(-.71,1.465),(-.32,1.458),(-.16,1.45),
          (-.055,1.441),(.044,1.423),(.11,1.404),(.121,1.394)]
grid('octavia_roof',[[(x+.075*max(0,(x+.52)/.641)*(1-u*u),y-drop,.711*u)
  for u,drop in [(-1,.065),(-1.001,.038),(-.984,.022),(-.88,.012),(-.57,.002),(0,0),(.57,.002),(.88,.012),(.984,.022),(1.001,.038),(1,.065)]] for x,y in sections],(.55,.612,.672),gauge=.015)
def windshield(v,u):
    camber=.14*v*(1-v)
    return (.941118-.832*v+.079*(1-u*u),.94053+.44647*v+camber+.012*v-.009*v*u**4,
            u*(.862-.162918*v))
grid('octavia_screen',[[windshield(v,i/12) for i in range(12,-13,-1)]
     for v in [0,.018,.075,.16,.26,.38,.51,.64,.76,.86,.94,.985,1]],(.12,.166,.19))
# Continuous cant rail and windscreen pillars. Carry both folds of
# the pressing around the upper corners instead of mitering separate bars.
def jamb(t):
    x,y,z=windshield(t,1)
    toe=max(0,1-t/.17)**2
    return (x+.018,y+.006,z-.028,x-.055-.033*t-.016*toe,
            y-.035+.01*t+.032*toe,z+.037-.039*toe)
stations=[jamb(t) for t in [0,.012,.045,.085,.14,.23,.44,.6,.75,.85,.91,.955]]
stations.extend([
    (.121,1.397,.675,-.021,1.366,.729),
    (.056,1.415,.677,-.084,1.366,.724),
    (-.057,1.431,.679,-.156,1.368,.722),
    (-.24,1.441,.681,-.26,1.362,.719),
    (-.68,1.447,.682,-.68,1.362,.719),
    (-1.26,1.447,.682,-1.26,1.362,.719),
    (-1.621,1.441,.68,-1.621,1.353,.717),
    (-1.731,1.433,.68,-1.746,1.351,.714),
    (-1.804,1.428,.678,-1.836,1.354,.709),
    (-1.862,1.424,.669,-1.89,1.361,.698),
    (-1.912,1.418,.651,-1.916,1.372,.678),
    (-1.932,1.412,.638,-1.932,1.38,.654)])
def flange(pair,t,s):
    x,y,z,a,b,c=pair
    return (x+t*(a-x),y+(b-y)*t+.012*sin(pi*t),
            s*(z+(c-z)*t+.02*sin(pi*t)))
for side in (-1,1):
    grid('octavia_pillar'+str(side),[[flange(p,t,side) for t in
        [0,.055,.19,.36,.58,.81,.957,1]] for p in stations],(.55,.612,.672),gauge=.012)
out=Path(__file__).resolve().parents[1]/'assets/vehicles/panels.js'
out.write_text('// Generated with Blender by tools/vehicle-panels.py. Units 0.1 mm.\nexport const panels='+json.dumps(panels,separators=(',',':'))+';\n')
if '--' in sys.argv:bpy.ops.wm.save_as_mainfile(filepath=sys.argv[sys.argv.index('--')+1])
