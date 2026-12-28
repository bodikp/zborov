"""Check the frozen estate against Charles01's 1 March 2014 right flank."""
import json
import sys

import numpy as np
from scipy.optimize import least_squares
from vehicle_projection import project, local_camera

# 960 x 686 inspection copy. Use only the visible wheel geometry for
# registration. Do not optimise against the roof, bodywork or lamps.
def fit(focal=2330, rim=.218):
    marks = []
    for x, u, v, top, bottom, ground in [
        (-1.2465, 391, 443, 394, 494, 514),
        (1.4395, 843, 411, 368, 456, 472),
    ]:
        marks.extend([
            ([x, -.883, .316], [u, v], 2.5),
            ([x, -.883, .316+rim], [None, top], 3),
            ([x, -.883, .316-rim], [None, bottom], 3),
            ([x, -.805, 0], [None, ground], 3),
        ])
    # Partially visible opposite rear tyre limits the range of yaw.
    marks.append(([-1.2465, .805, 0], [193, 485], 12))
    points, picks, weights = zip(*marks)
    prior = np.array([1.02, .02, 0, 11, focal, 480, 343])

    def residual(p):
        errors = project(p, np.array(points), .79)[0]-np.array(picks, dtype=float)
        return np.r_[(errors/np.array(weights)[:,None])[np.isfinite(errors)],
                     p[2]/.045, (p[4:]-prior[4:])/[175,42,32]]

    solution = least_squares(residual, prior)
    if not solution.success:
        raise RuntimeError(solution.message)
    view = local_camera(solution.x, .79, (960,686), zip(points, picks))
    view.update(status='fitted', source='LS-OCTAVIA-DIESEL-2014',
                asset='object.vehicle.octavia', original=[2709,1935], checks=[
                    [-2.30,.909,0,89,290],[-2.266,.733,0,99,325],
                    [-2.2121,.8168,.7107,197,324],[-1.479,.910,.888,367,302]])
    return view, solution.x


if __name__ == '__main__':
    if '--sensitivity' in sys.argv:
        for focal in (2140, 2330, 2550):
            for rim in (.207, .218, .228):
                v, params = fit(focal, rim)
                xyz = np.array([[a,-c,b] for a,b,c,*_ in v['checks']])
                observed = np.array(v['checks'])[:,3:]
                err = project(params,xyz,.79)[0]-observed
                print(focal, rim, np.round(err,1).tolist())
    else:
        view, _ = fit(rim=.207 if '--small-rim' in sys.argv else .218)
        print(json.dumps({'diesel': view}, indent=2))
