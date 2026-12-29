"""Bounded incident energy fit, shared by both registered cameras.
Usage: python fit_incident.py probes mask-dir golf1.jpg golf2.jpg weights.json
"""
from pathlib import Path
import json
import sys
from PIL import Image
import numpy as np
from scipy.ndimage import gaussian_filter
from scipy.optimize import minimize

folder,masks,front,rear,dest=map(Path,sys.argv[1:])
ramp=np.array(Image.open(folder/'front-ramp.png'))[:,:,:3].mean((0,2))
lut=gaussian_filter(ramp,8)
gradient=np.gradient(lut)
def data(name,photo):
    incident=np.stack([np.load(folder/f'{name}-{i}.npy') for i in range(17)],axis=-1)
    h,w=incident.shape[:2]
    target=np.array(Image.open(photo).convert('RGB').resize((w,h),Image.Resampling.LANCZOS),float)
    coverage=np.array(Image.open(masks/(name+'-mask.png')).getchannel('A').resize((w,h)))>245
    ids=np.fromfile(masks/(name+'-materials.u16'),'<u2').reshape(568,850)
    ids=np.array(Image.fromarray(ids).resize((w,h),Image.Resampling.NEAREST))
    hit=coverage&(ids>0)
    def smooth(im):
        return gaussian_filter(im,(1.35,1.35)+(0,)*(im.ndim-2))
    density=smooth(hit.astype(float))
    valid=density>.95
    # Smooth inside the car only. Blend before fitting to avoid reacting to
    # individual branches, bright specular points and Monte Carlo noise.
    target=smooth(target*hit[...,None])[valid]/density[valid,None]
    incident=smooth(incident*hit[...,None,None])[valid]/density[valid,None,None]
    return incident.astype(float),target

views=[data(*v) for v in [('front',front),('rear',rear)]]
def score(gains,pair):
    a,target=pair
    power=np.einsum('ick,kc->ic',a,gains).clip(min=2**-15)
    j=(np.log2(power)+15)*((len(lut)-1)/20)
    lo=np.minimum(j.astype(int),len(lut)-2)
    tone=lut[lo]+(lut[lo+1]-lut[lo])*(j-lo)
    residual=tone-target
    robust=np.sqrt(residual**2+25)
    slope=gradient[lo]*(len(lut)-1)/(20*np.log(2)*power)
    return robust.mean(),np.einsum('ick,ic->kc',a,residual/robust*slope)/residual.size

def loss(v):
    g=v.reshape(17,3)
    total,grad=0.,np.zeros_like(g)
    for pair in views:
        val,deriv=score(g,pair)
        total+=val*.5
        grad+=deriv*.5
    for penalty,delta in [(1.3,g-1),(6.,g-g.mean(1,keepdims=True))]:
        total+=penalty*np.mean(delta**2)
        grad+=2*penalty*delta/g.size
    return total,grad.ravel()

result=minimize(loss,np.ones(51),method='L-BFGS-B',jac=True,bounds=[(.23,3.)]*51,
                options={'maxiter':70})
g=result.x.reshape(17,3)
for v in views:
    print('low resolution robust error',score(np.ones_like(g),v)[0],score(g,v)[0])
print(g.round(2))
dest.write_text(json.dumps(g.round(5).tolist(),indent=2))
