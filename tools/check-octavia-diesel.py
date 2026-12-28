"""Check the right flank against the British diesel and Essen Ambition photos."""
import json
import sys

import numpy as np
from scipy.optimize import least_squares
from vehicle_projection import project, local_camera

# Only the visible wheels determine registration. The German and
# British vehicles have different rims. Retain the frozen British fit.
views = {
    'diesel': dict(source='LS-OCTAVIA-DIESEL-2014', original=[2709,1935], size=(960,686),
                   rear=(391,443,394,494,514), front=(843,411,368,456,472), far=[193,485],
                   focal=(2140,2330,2550), rims=(.207,.218,.228), start=(1.02,.02,0,11),
                   checks=[[89,290],[99,325],[197,324],[367,302]]),
    'essen': dict(source='LS-OCTAVIA-AMBITION', original=[3371,1672], size=(1000,496),
                  rear=(550,375,313,437,462), front=(908,308,260,355,373), far=[226,420],
                  focal=(1500,1680,1880), rims=(.210,.221,.232), start=(.78,.08,0,7),
                  checks=[[164,190],[173,235],[339,231],[523,199]]),
}
landmarks = [[-2.30,.909,0],[-2.266,.733,0],[-2.2121,.8168,.7107],[-1.479,.910,.888]]


def fit(config,focal,rim):
    marks = []
    for x, (u,v,top,bottom,ground) in [(-1.2465,config['rear']), (1.4395,config['front'])]:
        marks.extend([
            ([x, -.883, .316], [u, v], 2.5),
            ([x, -.883, .316+rim], [None, top], 3),
            ([x, -.883, .316-rim], [None, bottom], 3),
            ([x, -.805, 0], [None, ground], 3),
        ])
    # Partially visible opposite rear tyre limits the range of yaw.
    marks.append(([-1.2465, .805, 0], config["far"], 12))
    points, picks, weights = zip(*marks)
    width,height = config["size"]
    prior = np.array([*config["start"], focal, width/2, height/2])

    def residual(p):
        errors = project(p, np.array(points), .79)[0]-np.array(picks, dtype=float)
        return np.r_[(errors/np.array(weights)[:,None])[np.isfinite(errors)],
                     p[2]/.045, (p[4:]-prior[4:])/[175,42,32]]

    solution = least_squares(residual, prior)
    if not solution.success:
        raise RuntimeError(solution.message)
    view = local_camera(solution.x,.79,config["size"],zip(points,picks))
    view.update(status='fitted',source=config['source'],asset='object.vehicle.octavia',
                original=config['original'],checks=[pt+uv for pt,uv in zip(landmarks,config['checks'])])
    return view, solution.x


if __name__ == '__main__':
    # Retain the previous marks for replaying the pre-adjustment checks.
    if '--original-flap' not in sys.argv:
        landmarks[-1] = [-1.429,.924,.887]
    if '--original-flap' not in sys.argv and '--original-optic' not in sys.argv:
        landmarks[2] = [-2.14072,.81676,.63387]
    key = 'essen' if '--essen' in sys.argv else 'diesel'
    config = views[key]
    if '--sensitivity' in sys.argv:
        xyz = np.array([[x,-z,y] for x,y,z in landmarks])
        for focal in config['focal']:
            for rim in config['rims']:
                _, params = fit(config,focal,rim)
                err = project(params,xyz,.79)[0]-config['checks']
                print(focal,rim,np.round(err,1).tolist())
    else:
        rim = config['rims'][0 if '--small-rim' in sys.argv else 1]
        view,_ = fit(config,config['focal'][1],rim)
        print(json.dumps({key:view},indent=2))
