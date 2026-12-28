"""blender -b -t 4 -P tools/vehicle-panels.py -- /path/to/editable.blend
Control cages use metres and the road coordinates of the Lab (X forward, Y up).
Export the evaluated subdivision surfaces, preserving normals and common edges.
"""
import bpy, json, sys
from pathlib import Path
from math import pi,sin,cos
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
# Wide back, pinched entrance, high coach box. Separate side returns along the tub.
stations=[(-1.45,1.4,.53),(-1.42,1.31,.56),(-1.28,1.05,.583),(-1.16,.985,.59),(-.63,.98,.59),(-.53,.945,.58),(-.444,.69,.51),(-.35,.63,.49),(.14,.635,.49),(.25,.71,.475),(.32,1.058,.453),(.43,1.155,.439),(.97,1.12,.44),(1.24,1.18,.438),(1.38,1.34,.43),(1.406,1.46,.425)]
grid('victoria_tub',[[(x,y+h,z*d) for z,h in [(-1,.087),(-1,.026),(-.94,0),(-.75,0),(0,-.012),(.75,0),(.94,0),(1,.026),(1,.087)]] for x,y,d in stations],navy,gauge=.053)
# A collapsible hood with bowed hoops, full rear curtain and side gussets.
ribs=[(-1.431,1.26,.521),(-1.48,1.36,.554),(-1.51,1.81,.568),(-1.533,2.065,.584),(-1.515,2.127,.591),(-1.37,2.122,.598),(-1.15,2.128,.598),(-1.04,2.171,.599),(-.94,2.144,.598),(-.612,2.103,.588),(-.448,2.086,.579),(-.402,2.046,.57)]
grid('victoria_hood',[[(x,h+.061*(1-u*u),d*u) for u in [-1,-.94,-.78,-.46,0,.46,.78,.94,1]] for x,h,d in ribs],hide,gauge=.018)
for s in [-1,1]:
    grid('victoria_fan'+str(s),[[(x*t+(-1.19+.38*j/len(ribs))*(1-t),h*t+1.326*(1-t),s*(d*t+.517*(1-t)+.022*sin(pi*t))) for j,(x,h,d) in enumerate(ribs)] for t in [0,.07,.43,.9,1]],hide,gauge=.014)
    grid('victoria_wing'+str(s),[[(x,y-.048*u*u,s*(z+u*.099)) for u in [-1,-.8,0,.85,1]] for x,y,z in [(-1.61,1.288,.724),(-1.49,1.277,.723),(-1.28,1.307,.702),(-.93,1.319,.656),(-.687,1.221,.609),(-.561,.97,.568),(-.42,.748,.546),(-.271,.642,.534)]],navy,gauge=.016)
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
grid('ro_crown',rings,(.84,.722,.51),True,height=2.97)
# Bonnet centre spine and diverging pressed creases, grille lip rolled under.
rows=[]
for u in [0,.022,.12,.38,.68,.87,.964,.996,1]:
    row=[]
    for i in range(-16,17):
        q=abs(i)/16
        ridge= .019 if abs(q-(.625-.1875*u))<.04 else 0
        x=.941+u*1.388
        d=.862-.094*(max(0,x-2.0055)/.324)**2
        y=.938-.116*u**3+.044*(1-q*q)*(1-.67*u)+ridge+.008*(1-q)**7
        row.append((x,y,d*i/16))
    rows.append(row)
grid('octavia_bonnet',rows,(.55,.612,.672),gauge=.009)
# Continuous fascia, rounded bumper corners and a shallow waist under the light units.
grid('octavia_fascia',[[(2.3275+push-.025*q*q,y,q*width) for q in [i/12 for i in range(-12,13)]] for y,push,width in [(.184,-.052,.788),(.217,-.009,.821),(.29,0,.839),(.414,.017,.837),(.47,.023,.831),(.506,.018,.827),(.556,.014,.823),(.632,.003,.817),(.718,-.013,.808),(.821,-.016,.78)]],(.55,.612,.672),gauge=.014)
# Cross sections of the estate roof, rolled down into the glazing header.
sections=[(-1.985,1.403),(-1.985,1.444),(-1.936,1.451),(-1.796,1.452),(-1.44,1.463),(-.71,1.465),(-.29,1.456),(.046,1.438),(.132,1.422),(.155,1.382)]
grid('octavia_roof',[[(x+.061*max(0,(x+.52)/.675)*(1-u*u),y-drop,.711*u)
  for u,drop in [(-1,.065),(-1.001,.038),(-.984,.022),(-.88,.012),(-.57,.002),(0,0),(.57,.002),(.88,.012),(.984,.022),(1.001,.038),(1,.065)]] for x,y in sections],(.55,.612,.672),gauge=.015)
out=Path(__file__).resolve().parents[1]/'assets/vehicles/panels.js'
out.write_text('// Generated with Blender by tools/vehicle-panels.py. Units 0.1 mm.\nexport const panels='+json.dumps(panels,separators=(',',':'))+';\n')
if '--' in sys.argv:bpy.ops.wm.save_as_mainfile(filepath=sys.argv[sys.argv.index('--')+1])
