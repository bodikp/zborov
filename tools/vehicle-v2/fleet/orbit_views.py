"""Write novel high-angle and low-angle views outside the calibration set."""
import sys,json,math
from pathlib import Path
root=Path(sys.argv[1])
types=json.loads((root/'types.json').read_text())
views={}
for key in ('fabia','kodiaq','sprinter','t5'):
    t=types[key]
    for label,a in [('aft',180),('nose',0),('angle',37),('back',145)]:
        l=t['L']
        views[key+'-'+label]=dict(width=560,height=360,frame='asset',status='inspection',
          environmentYaw=100,exposure=1.15,pose=[1.64*l*math.cos(math.radians(a)),
          t['H']*.52+.215*l,1.64*l*math.sin(math.radians(a)),a-90,-7.45,
          math.degrees(2*math.atan(.87/3.3)),0,0])
    views[key+"-side"]={**views[key+"-aft"],"pose":[0,t["H"]*.56,1.64*t["L"],0,-.67,25,0,0]}
    for label,angle,elevation in [('high',65,23),('low',146,8)]:
        if key=='t5':angle=-angle
        a,e=map(math.radians,[angle,elevation])
        distance=1.8*t['L']
        r=distance*math.cos(e)
        height=.79*t['L']
        fov=math.degrees(2*math.atan(height/(2*distance)))
        views[key+'-'+label]=dict(frame='asset',status='inspection',width=640,height=400,
            pose=[r*math.cos(a),.51*t['H']+distance*math.sin(e),r*math.sin(a),angle-90,-elevation,fov,0,0],
            environmentYaw=100,exposure=1.15)
(root/'inspection.json').write_text(json.dumps(views,indent=2))
