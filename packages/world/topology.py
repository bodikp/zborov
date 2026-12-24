import numpy as np,json,sys
from pathlib import Path
def audit(d,k):
 path=str(Path(d)/str(k))
 b=json.load(open(path+'.json'));P=np.fromfile(path+'.pos','<f4').reshape(-1,3);I=np.fromfile(path+'.idx','<u4').reshape(-1,3)
 assert np.isfinite(P).all()
 counts=[]
 for j,v in enumerate(b):
  ids=I[v["start"]:v["end"]]
  q,u=np.unique(P[ids.ravel()],axis=0,return_inverse=True);u=u.reshape(-1,3).astype('int64')
  a=u.ravel();c=np.roll(u,-1,axis=1).ravel()
  key=np.minimum(a,c)*len(q)+np.maximum(a,c)
  e,ix,nn=np.unique(key,return_inverse=True,return_counts=True)
  winding=np.bincount(ix,weights=np.sign(c-a))
  counts.append([len(ids),(nn==1).sum(),(nn>2).sum(),((nn==2)&(winding!=0)).sum(),(a==c).sum()])
  if sum(counts[-1][1:])and 'before' not in d and j<55:print('issue',j,counts[-1],np.round(q[e[nn!=2][:2]//len(q)],3).tolist())
 a=np.array(counts);print(d,k,'triangles, boundaries, multi, winding, collapsed edges:',a.sum(0),'open runs',sum(a[:,1]>0))
 return a
if __name__=='__main__':
 for d in sys.argv[1:]:
  for k in ('shared','repair','lost'):
   assert not audit(d,k)[:,1:].any(), 'Invalid wall edges'
