"""Frozen photo observations at width 920. World space in Blender metres."""
import json
from pathlib import Path
import numpy as np
from scipy.optimize import least_squares
here=Path(__file__).resolve().parent
v3=here.parent/'vehicle-v3'
def camera(p,h,reverse):
    x,y,z,a,b,fov,shift,r=p
    a,b,r=np.radians([a,b,r])
    R=np.array([[np.cos(a),-np.sin(a),0],[-np.sin(a)*np.sin(b),-np.cos(a)*np.sin(b),np.cos(b)],[np.sin(a)*np.cos(b),np.cos(a)*np.cos(b),np.sin(b)]])
    R=np.array([[np.cos(r),np.sin(r),0],[-np.sin(r),np.cos(r),0],[0,0,1]])@R
    f=h*.5/np.tan(np.radians(fov/2))
    K=np.array([[f,0,460],[0,-f,h*(.5+shift)],[0,0,1]])
    return K@R@np.column_stack([np.diag([1,-1 if reverse else 1,1]),[-x,z,-y]])
def project(P,X):
    p=X@P[:,:3].T+P[:,3]
    return p[...,:2]/p[...,2:]
base=json.loads((v3/'fitted.json').read_text())
poses=[base['fabia'+str(i+1)]['pose'] for i in range(2)]
H=[588,611,639,626]
cams=[camera(p,H[i],i) for i,p in enumerate(poses)]
# Sole calibration observations on the other two photos.
for i,(centers,edges,glass,r) in enumerate([
    ([[556,504],[858,328]],[[516,427,598,581],[839,281,874,376]],[[643,68],[378,68],[575,229],[237,197]],.201),
    ([[863,320],[507,497]],[[845,272,882,369],[457,422,554,575]],[[416,77],[166,73],[373,207],[92,176]],.189)]):
    def fun(p):
        P=camera(p,H[2+i],i)
        w=np.array([[1.18,.798,.293],[-1.28,.793,.293]])
        corner=[(.142,.55,1.42),(.841,.624,.995)] if not i else [(-1.48,.609,1.37),(-1.626,.665,1.076)]
        res=[(p-poses[i])/[2,.45,2,14,6,10,.00001,4],((project(P,w)-centers)/4).ravel(),
             ((project(P,np.array([[x,y*s,z] for x,y,z in corner for s in (1,-1)]))-glass)/13).ravel()]
        for c,bbox in zip(w,edges):
            t=np.arange(180)*np.pi/90
            px=project(P,c+r*np.stack([np.cos(t),0*t,np.sin(t)],1))
            res.append((np.r_[px.min(0),px.max(0)]-bbox)/6)
        return np.concatenate(res)
    p=least_squares(fun,poses[i]).x
    poses.append(p.tolist())
    cams.append(camera(p,H[2+i],i))
# handles, rubbing strip start/join/end, repeater, mirror, lamp corners,
# grille (front only), plate. None of these fit the held-out cameras.
observations=[
[[733,216],[840,177],[593,366],[750,295],[833,253],[560,290],[634,177],
[209,354],[381,323],[183,408],[351,374],[170,354],[137,405],[44,371],[50,307],
[121,424],[119,469],[29,389],[34,432]],
[[728,228],[565,251],[824,290],[708,317],[587,354],[836,225],[817,153],
[378,229],[445,237],[294,358],[405,331],[220,292],[213,341],[99,271],[94,311]],
[[764,229],[851,189],[648,385],[784,303],[846,265],[621,307],[686,188],
[282,382],[463,345],[251,442],[439,402],[232,383],[197,441],[59,400],[57,336],
[177,471],[177,517],[45,430],[48,474]],
[[732,225],[563,250],[826,286],[715,322],[584,357],[843,217],[829,152],
[364,230],[436,238],[276,367],[392,341],[201,299],[197,341],[92,274],[89,313]]]
observations=list(map(np.asarray,observations))
# Manually clicked clay image, 1569 x 1002. No displacement correction.
clay=np.array([[1252,372],[1436,310],[1008,623],[1279,493],[1420,426],[954,496],[1083,305],
[355,605],[650,552],[314,696],[599,641],[290,605],[236,692],[71,643],[79,526],
[205,725],[210,797],[48,665],[55,735]])*[920/1569,588/1002]
def load(folder):
    data=np.load(folder/'points.npz')
    return np.vstack([data[k] for k in ('side','front','rear')])
ids=[np.r_[0:19],np.r_[0:7,19:27]]*2
if __name__=='__main__':
    import sys
    pts=load(Path(sys.argv[1]))
    for i,p in enumerate(cams):
        print(i,np.round(project(p,pts[ids[i]])-observations[i],1).T)
    print('clay offset',np.round(np.linalg.norm(clay-observations[0],axis=1),2))
    np.save(Path(sys.argv[1])/'views.npy',cams+[camera([3.2,3.9,5.1,-32,-26.5,25,0,0],588,False)])
