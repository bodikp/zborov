from pathlib import Path
import sys,zlib,numpy as np,json,hashlib
d=Path(sys.argv[1]); data=Path(__file__).resolve().parents[1]/'data'
years={}
for y in ('1680','1955','2026'):
 if not (d/(y+'.raw')).exists(): continue
 f=np.fromfile(d/(y+'.raw'),dtype=np.uint8).reshape(172,66,148,4)
 # Filter within similar sky visibility only. Don't smear window boundaries.
 g=f.astype('f')
 w=np.ones(g.shape[:3],'f')
 for dim in range(3):
  for k in (-1,1):
   a=np.roll(f,k,axis=dim).astype('f')
   sim=.45*np.maximum(0,1-np.abs(a[...,0]-f[...,0])/42)**2
   g+=a*sim[...,None];w+=sim
 q=g/w[...,None]
 # Quantise just below visual threshold, then compress across homogeneous regions.
 q=(np.round(q/3)*3).clip(0,255).astype('uint8')
 q[np.all(f==[219,0,0,0],axis=3)]=[219,0,0,0]
 out=zlib.compress(q.tobytes(),8);(data/(y+'.lut')).write_bytes(out)
 # Trilinear interpolation at exact route and room cameras.
 r=np.vstack([np.loadtxt(d/'points.txt'),np.loadtxt(d/'rooms.txt')])[:,1:]+[93,33,57]
 coords=np.floor(r).astype(int);frac=r-coords
 val=0
 for z,y0,x in np.ndindex(2,2,2):
  i,j,k=(coords+[x,y0,z]).T
  t=np.where([x,y0,z],frac,1-frac).prod(axis=1)
  val+=q[k,j,i]*t[:,None]
 ref=np.loadtxt(d/(y+'.ref'))[:,1:]
 decoded=val/[212,850,850,850]
 err=abs(ref-decoded)
 years[y]=dict(geometry=hashlib.sha256((d/(y+'.geo')).read_bytes()).hexdigest(),bytes=len(out),meanAbs=np.round(err.mean(0),4).tolist(),maxAbs=np.round(err.max(0),4).tolist(),pathAndRooms=np.round(np.hstack((decoded,ref)),3).tolist())
 print(y,len(out),err.mean(0),err.max(0),decoded[:4,0],ref[:4,0])
if len(years)==3:
 (Path(__file__).parent/'light-results.json').write_text(json.dumps(years,indent=1))
a=(d/'rooms.rgb').read_bytes();assert len(a)==10*128*64*3
(data/'rooms.lut').write_bytes(zlib.compress(a,9))
print('Rooms',len(zlib.compress(a,9)))
