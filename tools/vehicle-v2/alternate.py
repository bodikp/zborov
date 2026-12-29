"""Check projection to the secondary silver 1.2 S photo. Never update the fit cameras."""
import json
from pathlib import Path
import sys
import numpy as np
from scipy.optimize import least_squares
from calibration import axes

source,dest = sys.argv[1:]
points = json.loads(Path(source+'.points').read_text())
w,h = 620,303
# Observations at 620 px width. Solve only on wheel ellipse extrema and side landmarks.
side = {'B top':[184,42],'B foot':[165,109],'C foot':[82,101],'C top':[111,47],
        'front glass foot':[272,126],'front handle':[172.5,134],'rear handle':[93,124]}
# Front and rear rim left / top / right / bottom in the same order.
rims = [(1.2295,.878,[312,233],[287,196,334,270]),
        (-1.3485,.886,[62.5,208],[44,176,80,241])]
angle = np.arange(90)*np.pi/45
init = np.array([5.8,1.43,5.6,-46,-5,19,0,0,0])


def proj(xyz,p):
    r,f,c = axes(p,w,h)
    v=(xyz-p[:3])@r.T
    return c+f*v[...,:2]/v[...,2:]


def loss(p):
    errors=[]
    for x,z,hub,rect in rims:
        ring = np.stack((x+.203*np.cos(angle),.315+.203*np.sin(angle),np.full_like(angle,z)),axis=-1)
        uv = proj(ring,p)
        errors.extend(proj([x,.315,z],p)-hub)
        errors.extend(np.r_[uv.min(0),uv.max(0)]-rect)
    for k,target in side.items():
        errors.extend((proj(points[k],p)-target)/1.7)
    return np.r_[errors,(p-init)/[4,.5,4,15,6,9,.08,2,.08]]


if __name__=='__main__':
    result = least_squares(loss,init,x_scale='jac',loss='soft_l1',bounds=(
        [2,.5,2,-76,-24,6,-.27,-7,-.25],[18,3,18,-10,14,45,.27,7,.25]))
    pose = result.x
    print('Side residuals',loss(pose)[:-9].round(2))
    # Sensitivity only. Independent two-pixel perturbations in normalized
    # residual units, with the camera priors kept as regularizers.
    # Linearize both the observations and the prediction. The robust
    # solver's rescaled Jacobian is unsuitable for this sensitivity check.
    def derivative(fn):
        return np.stack([(fn(pose+d)-fn(pose-d))/(2e-6) for d in np.eye(9)*1e-6],axis=-1)
    jac=derivative(loss)
    gain = np.linalg.pinv(jac)[:,:-9]
    draws = np.random.default_rng(71).normal(size=(512,gain.shape[1]))*2
    offsets = draws@gain.T
    for k,target in [('front badge',[524,178]),('lamp top',[454,167]),('lamp base',[455,188]),('lamp tip',[463,180])]:
        values = proj(points[k],pose) + offsets@derivative(lambda p:proj(points[k],p)).T
        print(k,proj(points[k],pose).round(1),'target',target,
              'perturbed 5/95',np.percentile(values,[5,95],axis=0).round(1).tolist())
    cam = dict(width=w*2,height=h*2,pose=pose[:8].tolist(),shiftX=pose[8],frame='asset',status='fitted',
               environmentYaw=100,exposure=1.5,original=[3644,1778],purpose='secondary shape only')
    Path(dest).write_text(json.dumps({'silver':cam},indent=2))
