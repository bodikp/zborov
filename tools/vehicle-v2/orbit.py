"""Generate inspection cameras for the existing Cycles renderer. No evidence poses."""
import json
import math
import sys
from pathlib import Path

out = Path(sys.argv[1])
open_panels = '--open' in sys.argv
views = {}
road = '--road' in sys.argv
orbit = [(a,10) for a in range(0,360,45)]+[(315,44),(135,44),(0,88),(225,1)]
if road:
    orbit = [(330,18),(120,18),(55,19),(210,18)]
for angle,elevation in orbit:
    a,e = map(math.radians,[angle,elevation])
    distance = 5.6 if road else 8
    r = distance*math.cos(e)
    centre = 1.01 if open_panels else .745
    height = 4.25 if open_panels else 3.31
    if elevation > 30:
        height = 5.45 if open_panels else 4.96
    if open_panels and angle in (0,180):
        height = 5.25
    if angle in (0,180) and elevation==10 and not open_panels:
        height = 2.64
    if road:
        height = 4.45 if open_panels else 3.12
    fov = math.degrees(2*math.atan(height/(2*distance)))
    views[f'az{angle:03}-el{elevation:02}'] = dict(frame='asset',status='inspection',purpose='synthetic inspection only',width=1080 if road else 800,height=675 if road else 500,
        pose=[r*math.cos(a),centre+distance*math.sin(e),r*math.sin(a),angle-90,-elevation,fov,0,0],
        exposure=1.5,environmentYaw=100)
out.write_text(json.dumps(views,indent=2))
