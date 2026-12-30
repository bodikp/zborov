"""Optimise symmetric displacement fields in metres on the V3 assembly."""
from evidence import *
import sys

from field import basis,warp
def errors(v):
    return [np.linalg.norm(project(P,v[idx])-obs,axis=1) for P,idx,obs in zip(cams,ids,observations)]
def solve(v,mode):
    import torch as t
    t.set_num_threads(2)
    D=lambda x:t.as_tensor(x,dtype=t.float64)
    B=D(basis(v,mode=='fair'))
    sign=D(np.stack([np.ones(len(v)),np.tanh(v[:,1]*10),np.ones(len(v))],1))
    w=t.zeros((B.shape[1],3),dtype=t.float64,requires_grad=True)
    optimizer=t.optim.LBFGS([w],max_iter=100,line_search_fn='strong_wolfe')
    # Isotropic landmark splats. Integrate squared difference of two Gaussian
    # renders analytically over the image plane, one channel per landmark.
    # A second-difference penalty across a grid penalises added curvature.
    if mode=='fair':
        grid=np.stack(np.meshgrid(np.linspace(-2,2,41),np.linspace(0,.83,10),np.linspace(.26,1.46,13),indexing='ij'),-1)
        A=D(basis(grid.reshape(-1,3),True).reshape(*grid.shape[:-1],-1))
        C=t.cat([t.diff(A,n=2,dim=j).reshape(-1,15) for j in range(3)])
    def closure():
        optimizer.zero_grad()
        out=D(v)+(B@w)*sign
        loss=(w/D([.024,.009,.022])).square().sum()
        if mode=='fair':loss=loss+.04*((C@w)/.005).square().sum()
        for i in range(2):
            p=out[ids[i]]@D(cams[i][:,:3].T)+D(cams[i][:,3])
            d=p[:,:2]/p[:,2:]-D(clay if i==0 and mode=='clay' else observations[i])
            sq=d.square().sum(1)
            if mode in ('splat','fair'):
                loss=loss+(1-t.exp(-sq/(4*12**2))).sum()*36
            else:loss=loss+sq.sum()/16
        loss.backward()
        return loss
    optimizer.step(closure)
    return w.detach().numpy()

def triangulate(i,uv,j,st):
    def rows(P,xy):return P[:2]-xy[:,None]*P[2]
    M=np.vstack([rows(cams[i],uv),rows(cams[j],st)])
    return np.linalg.lstsq(M[:,:3],-M[:,3],rcond=None)[0]

def run(folder):
    v=load(folder)
    tri=np.array([triangulate(0,a,1,b) for a,b in zip(*[x[:7] for x in observations[:2]])])
    print('Triangulation mm offsets',np.rint(1000*(tri-v[:7])))
    rows={}
    for mode in ['v3','stereo','photo','clay','splat','fair']:
        if mode=='stereo':
            b=basis(v)[:7]
            w=np.linalg.lstsq(np.vstack([b,np.eye(15)*.65]),np.vstack([tri-v[:7],np.zeros((15,3))]),rcond=None)[0]
        elif mode=='v3':w=np.zeros((15,3))
        else:w=solve(v,mode)
        out=warp(v,w,mode=='fair')
        E=errors(out)
        rows[mode]=[e.tolist() for e in E]
        print(mode, np.round([e.mean() for e in E],2),'max move mm',round(1000*np.linalg.norm(out-v,axis=1).max(),1))
        print('held groups',np.round([[e[:7].mean(),e[7:11].mean(),e[-4:].mean()] for e in E[2:]],1))
        np.save(folder/(mode+'.npy'),w)
    (folder/'scores.json').write_text(json.dumps(rows,indent=2)+'\n')
if __name__=='__main__':run(Path(sys.argv[1]))
