"""Differentiate perspective-correct triangle depth and normals, holding
visibility fixed within each step. Recompute visible faces at every step."""
from fit import *
import torch as t
from PIL import Image
from scipy.ndimage import binary_erosion

def render_indices(px,z,f,h,w):
    # Pixel/triangle candidates come from screen-space boxes, batched by area.
    p=px[f]
    low=np.maximum(0,np.ceil(p.min(1)).astype(int))
    high=np.minimum([w-1,h-1],np.floor(p.max(1)).astype(int))
    size=np.maximum(0,high-low+1)
    count=size.prod(1)
    tri=np.repeat(np.arange(len(f)),count)
    j=np.arange(len(tri))-np.repeat(np.cumsum(count)-count,count)
    uv=low[tri]+np.stack([j%size[tri,0],j//size[tri,0]],1)
    q=p[tri]-uv[:,None]
    det=q[:,:,0]*np.roll(q[:,:,1],-1,axis=1)-q[:,:,1]*np.roll(q[:,:,0],-1,axis=1)
    a=det.sum(1)
    ok=((det.min(1)>=0)|(det.max(1)<=0))&(abs(a)>1e-10)
    tri=tri[ok]
    ids=uv[ok]@[1,w]
    iz=(np.roll(det[ok],1,axis=1)/z[f[tri]]).sum(1)/a[ok]
    order=np.lexsort((-iz,ids))
    first=order[np.r_[True,np.diff(ids[order])!=0]]
    return ids[first],tri[first]

def run(folder):
    t.set_num_threads(3)
    data=np.load(folder/'shell.npz')
    v,f=data['v'],data['f']
    h,w=147,230
    A=np.linalg.inv(cams[0][:,:3])
    R=np.array([A[:,0],-A[:,1],-cams[0][2,:3]])
    R/=np.linalg.norm(R,axis=1)[:,None]
    n=np.array(Image.open(folder/'normals.png').convert('RGB').resize((w,h)),float)
    valid=binary_erosion(n.max(-1)>55,iterations=2).ravel()
    norm=(n.reshape(-1,3)/127.5-1)@R
    norm/=np.maximum(1e-6,np.linalg.norm(norm,axis=1)[:,None])
    target=np.load(folder/'integrated-0.npy')[1::2,1::2,3].flatten()
    D=lambda x:t.as_tensor(x,dtype=t.float64)
    B=D(basis(v))
    sign=D(np.stack([np.ones(len(v)),np.tanh(v[:,1]*10),np.ones(len(v))],1))
    points=load(folder)
    W=t.zeros((15,3),dtype=t.float64,requires_grad=True)
    opt=t.optim.Adam([W],lr=.002)
    P=D(cams[0])
    for step in range(41):
        opt.zero_grad()
        vertices=D(v)+(B@W)*sign
        q=vertices@P[:,:3].T+P[:,3]
        z=q[:,2]
        px=(q[:,:2]/z[:,None])/4-.5
        ids0,tri=render_indices(px.detach().numpy(),z.detach().numpy(),f,h,w)
        ok=valid[ids0]&(target[ids0]>0)
        pix=ids0[ok]
        faces=f[tri[ok]]
        u=px[faces]-D(np.stack([pix%w,pix//w],1))[:,None]
        cross=u[:,:,0]*t.roll(u[:,:,1],-1,1)-u[:,:,1]*t.roll(u[:,:,0],-1,1)
        zp=cross.sum(1)/(t.roll(cross,1,1)/z[faces]).sum(1)
        a,b,c=vertices[faces].unbind(1)
        normal=t.nn.functional.normalize(t.linalg.cross(b-a,c-a))
        cos=(normal*D(norm[pix])).sum(1).abs()
        # Robust shape prior. The depth target includes a V3 scale fit.
        depth=t.sqrt((zp-D(target[pix])).square()+.01**2).mean()
        angle=(1-cos).mean()
        loss=depth+angle*.3+.01*(W/.019).square().mean()
        if step%10==0:print(step,len(pix),float(depth.detach()),float(angle.detach()))
        if step==40:break
        loss.backward()
        opt.step()
    field=W.detach().numpy()
    np.save(folder/'dense.npy',field)
    print('landmark errors',[e.mean() for e in errors(warp(points,field))])
if __name__=='__main__':run(Path(sys.argv[1]))
