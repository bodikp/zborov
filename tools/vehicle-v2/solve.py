"""Sparse multi-view Golf reconstruction. Pixels measured on 900-wide originals."""
import sys
import json
import numpy as np
from scipy.optimize import least_squares
from calibration import axes, cameras

# Prior XYZ in metres, front / rear / secondary profile and mirrored front observation.
# Give landmarks measured on sloping edges more freedom than wheel centres.
marks = {
    'front badge': ((2.081,.708,0), (748,366),None,None,None),
    'rear badge': ((-2.028,.864,0), None,(162,261),None,None),
    'lamp top': ((2.03,.76,.45),(625,364),None,None,(816,328)),
    'lamp tip': ((2.05,.68,.41),(638,390),None,None,(823,349)),
    'lamp base': ((2.02,.61,.46),(620,407),None,None,(827,362)),
    'lamp outer': ((1.68,.83,.81),(462,325),None,(754,236),None),
    'front glass foot': ((.74,.94,.81),(295,249),(786,207),(617,222),None),
    'B foot': ((-.32,.98,.818),(158,199),(686,208),(424,212),None),
    'B top': ((-.32,1.408,.65),(192,93),(625,88),(412,142),None),
    'C foot': ((-1.29,1.02,.8),(83,166),(522,217),(244,209),None),
    'C top': ((-1.23,1.375,.66),(121,95),(501,98),(268,151),None),
    'front handle': ((-.17,.835,.899),(163,240),(719,247),(456,240),None),
    'rear handle': ((-1.065,.86,.895),(83,206),(592,261),(291,237),None),
    'mirror top': ((.685,1.076,.939),(246,194),(789,171),(584,193),None),
    'tail tip': ((-1.665,.84,.841),None,(461,306),(170,248),None),
}
initial = np.array([[*c['pose'],c.get('shiftX',0)] for c in cameras.values()])
prior = np.array([m[0] for m in marks.values()])
sigma = np.full_like(prior,.043)
sigma[:2] = [.012,.032,.001]
sigma[6:11,2] = .023
sigma[11:13,2] = .015
dims = [(900,900*c['height']/c['width']) for c in cameras.values()]


def residual(x, report=False):
    poses = x[:27].reshape(3,9)
    points = x[27:].reshape(-1,3)
    loss = [*((poses-initial)/[.45,.2,.4,6,6,3,.085,2,.08]).flatten(),
            *(poses[:,6]/.07), *(poses[:,8]/.07), *((points-prior)/sigma).flatten()]
    for i,(name,cam) in enumerate(cameras.items()):
        pose = poses[i]
        rot,f,c = axes(pose,*dims[i])

        def project(pos):
            q = (np.asarray(pos)-pose[:3]) @ rot.T
            return c + f*q[..., :2]/q[...,2:]

        errors = []
        for row in cam['points'][:10]:
            target = np.array(row[3:],float)*900/cam['width']
            diff = project(row[:3])-target
            errors.extend(diff[np.isfinite(diff)])
        loss.extend(np.array(errors)/2.3)
        if report:
            print(name, 'wheel RMS', round(np.mean(np.square(errors))**.5,2),pose.round(4))
        for j,(key,m) in enumerate(marks.items()):
            if m[i+1]:
                err = project(points[j])-m[i+1]
                loss.extend(err/(4 if i==2 or key.endswith('top') else 2.5))
                if report:
                    print(key,points[j].round(3),err.round(1))
            if i==0 and m[4]:
                diff = project(points[j]*[1,1,-1])-m[4]
                loss.extend(diff/2.5)
                if report:
                    print('far',diff.round(1))
    return np.array(loss)


if __name__ == '__main__':
    fit = least_squares(residual,np.r_[initial.flatten(),prior.flatten()],loss='soft_l1',x_scale='jac')
    residual(fit.x,True)
    for camera,p in zip(cameras.values(),fit.x[:27].reshape(3,9)):
        camera.update(pose=p[:8].tolist(),shiftX=p[8])
    with open(sys.argv[1],'w') as dest:
        json.dump(cameras,dest,indent=2)
    with open(sys.argv[1]+'.points','w') as dest:
        json.dump(dict(zip(marks,fit.x[27:].reshape(-1,3).tolist())),dest,indent=2)
