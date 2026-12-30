"""Estimate symmetric Fabia hard points from the two Commons views.
Coordinates in metres along length, unsigned half width, height. Photo clicks at width 920.
Soft priors are estimates, not measurements. Only the wheel centres are locked.
"""
import json
from pathlib import Path
import numpy as np
from scipy.optimize import least_squares
root=Path(__file__).parent
cams=json.loads((root/'cameras.json').read_text())
views=[cams['fabia1'],cams['fabia2']]
def project(p,xyz,i):
    x,y,z,yaw,pitch,fov,shift,roll=p
    a,b,r=np.radians([yaw,pitch,roll])
    sa,ca,sb,cb=np.sin(a),np.cos(a),np.sin(b),np.cos(b)
    q=(xyz*np.array([1,1 if i==0 else -1,1])-[x,-z,y])@np.array([[ca,-sa,0],[-sa*sb,-ca*sb,cb],[sa*cb,ca*cb,sb]]).T
    h=[588,611][i]
    f=h/2/np.tan(np.radians(fov)/2)
    return q[:,:2]@np.array([[np.cos(r),np.sin(r)],[np.sin(r),-np.cos(r)]])*f/q[:,2:]+[460,h*(.5+shift)]

# Corresponding landmarks on both sides of the five-door hatch.
marks={
 'archF':([1.18,.815,.665],[498,344],[864,239]),
 'archR':([-1.28,.813,.673],[858,229],[516,352]),
 'baseA':([.72,.735,.98],[559,213],[809,171]),
 'topA':([.04,.64,1.423],[633,65],[716,65]),
 'baseB':([-.34,.741,.99],[731,166],[681,180]),
 'topB':([-.36,.644,1.426],[711,60],[647,65]),
 'baseC':([-1.33,.758,1.045],[852,138],[495,198]),
 'topC':([-1.23,.659,1.424],[812,60],[474,72]),
 'handleF':([-.17,.774,.85],[734,216],[727,227]),
 'handleR':([-1.13,.781,.864],[840,177],[564,250]),
 'sillF':([.744,.77,.237],[582,426],[827,340]),
 'sillR':([-.848,.77,.237],[812,318],[602,431]),
 'tail':([-1.61,.795,1.02],[876,144],[445,236]),
}
def fit():
    initial=np.array([v['pose'] for v in views])
    guess=np.array([p[0] for p in marks.values()])
    wheels=np.array([[1.18,.792,.293],[-1.28,.787,.293]])
    def fun(v):
        points=v[16:].reshape(-1,3)
        out=[((points-guess)/[.085,.036,.046]).ravel()]
        for i,pose in enumerate(v[:16].reshape(2,8)):
            out.append((pose-initial[i])/[.46,.17,.42,4,3,3,.001,1.8])
            out.append(((project(pose,points,i)-[p[i+1] for p in marks.values()])/5).ravel())
            out.append(((project(pose,wheels,i)-[[[491,472],[853,310]],[[858,317],[514,493]]][i])/3).ravel())
            # Symmetric windscreen and hatch corners visible on the same car.
            edges = [[.167,.597,1.41],[.799,.655,.981]] if i==0 else [[-1.38,.597,1.394],[-1.639,.673,1.067]]
            pair=np.array([p for x,w,z in edges for p in [[x,w,z],[x,-w,z]]])
            out.append(((project(pose,pair,i)-[[[610,62],[383,58],[520,215],[253,180]],[[421,78],[164,79],[384,205],[87,182]]][i])/10).ravel())
            for w,(l,r,t,b) in zip(wheels,[[[440,538,401,542],[834,873,268,357]],[[840,877,276,373],[467,557,412,561]]][i]):
                angle=np.linspace(0,2*np.pi,180)
                ring=w+np.stack((np.cos(angle),angle*0,np.sin(angle)),axis=1)*(.189 if i==0 else .2)
                px=project(pose,ring,i)
                out.append((np.r_[px.min(0),px.max(0)]-[l,t,r,b])/5)
        return np.concatenate(out)
    result=least_squares(fun,np.r_[initial.ravel(),guess.ravel()])
    for i,v in enumerate(views):
        v['pose']=result.x[8*i:8*i+8].tolist()
        print(np.round(v['pose'],3))
    for k,p in zip(marks,result.x[16:].reshape(-1,3)):
        print(k,np.round(p,3),*[np.round(project(v['pose'],p[None],i)[0]-marks[k][i+1],1) for i,v in enumerate(views)])
    return cams
if __name__=='__main__':
    (root/'fitted.json').write_text(json.dumps(fit(),indent=2)+'\n')
