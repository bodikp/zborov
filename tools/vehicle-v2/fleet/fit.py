"""Register two photos per vehicle, then compare front-only and joint corrections."""
from pathlib import Path
import sys,json
import numpy as np
from PIL import Image,ImageDraw
from scipy.spatial import ConvexHull
from scipy.optimize import least_squares
from scipy.ndimage import distance_transform_edt,binary_erosion,gaussian_filter
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from calibration import axes

root=Path(sys.argv[1])
here=Path(__file__).parent
obs=json.loads((here/'observations.json').read_text())
types=json.loads((root/'types.json').read_text())
def save(path,data):
    path.write_text(json.dumps(data,indent=1)+'\n')

def register(key,index,anchors=False):
    width,height,side,front,rear,edge=obs[key][index]
    outline=np.array(edge).reshape(-1,2)
    t=types[key]
    L,H,W,B,O,r=[t[k] for k in 'LHWBOr']
    car=np.fromfile(root/'base'/(key+'.xyz'),'<f4').reshape(-1,3).astype(float)
    car=car[ConvexHull(car).vertices]
    hubs=np.array([[L/2-O-j*B,r+dr,side*(W/2-.025)] for j in [0,1] for dr in [0,-r,r]])
    target=np.array([[x,y+dr] for x,y,radius in (front,rear) for dr in [0,radius,-radius]])
    a=np.arange(40)*np.pi/20
    directions=np.array([np.sin(a),np.cos(a)])
    support=(outline@directions).max(0)
    def pose(p):
        az,elev,distance,fov,u,v,roll=p
        yaw=-az if index!=1 else az
        if side<0:yaw=np.sign(yaw)*(180-abs(yaw))
        rot,f,_=axes(np.array([0,0,0,yaw,-elev,fov,0,roll,0]),width,height)
        eye=np.array([0,H*.5,0])-distance*rot[2]-(rot[0]*u+rot[1]*v)*distance/f
        return np.array([*eye,yaw,-elev,fov,0,roll,0])
    if anchors:
        # Approximate plate centres and near lamp inner/outer edges.
        # Sprinter mounts the plate on the left door, T5 uses a shorter plate.
        py,pz,pw,plate,lights={
          'fabia':(.729,0,.52,[51,153,114,165],[[.05,.75,.51,155,169],[.26,.93,.786,231,128]]),
          'kodiaq':(.853,0,.52,[290,84,251,86],[[.043,.946,.41,236,77],[.31,.98,.904,172,75]]),
          'sprinter':(.774,.444,.52,[302,226,254,232],[[.09,1.0,.73,240,207],[.24,1.,.967,216,208]]),
          't5':(.883,0,.37,[92,167,129,171],[[.062,.91,.714,192,178],[.21,.92,.922,229,174]])
        }[key]
        anchors3=np.array([[-L/2+.07,py,side*(pz+i*pw/2)] for i in (-1,1)]+
                          [[-L/2+x,y,side*z] for x,y,z,*_ in lights])
        marks=np.vstack([np.array(plate).reshape(2,2),np.array(lights)[:,3:]])
    def residual(p):
        q=pose(p)
        rot,f,c=axes(q,width,height)
        def project(x):
            d=(x-q[:3])@rot.T
            return c+f*d[:,:2]/d[:,2:]
        wheel=(project(hubs)-target)*np.tile([[2,2],[0,1.1],[0,1.1]],(2,1))
        if anchors:
            delta=(project(anchors3)-marks)*[[3,.75],[3,.75],[1.6,.48],[1.6,.48]]
            return np.r_[wheel.flatten()*1.6,delta.ravel(),.53*((project(car)@directions).max(0)-support),p[6]*2,p[1]*.18]
        return np.r_[wheel.flatten(),(project(car)@directions).max(0)-support,p[6]*2,p[1]*.18]
    result=least_squares(residual,[42,9,L*2,25,0,0,0],bounds=([8,0,L*.8,6,-90,-90,-6],[80,29,L*9,65,90,90,6]),loss='soft_l1',f_scale=4,x_scale='jac')
    if anchors:print('anchors',residual(result.x)[12:20].round(2))
    p=pose(result.x)
    print(key,index,np.round(p,2),np.round(residual(result.x)[:12:6],2))
    return dict(frame='asset',status='fitted',width=width,height=height,pose=p[:8].tolist(),exposure=1.15,environmentYaw=100)

def basis(p,t):
    x,y,z=p.T
    l,h,w,r=t['L']/2,t['H'],t['W']/2,t['r']
    f=l-t['O']
    b=f-t['B']
    def weights(v,n):
        a=np.maximum(0,1-abs(v[:,None].clip(0,1)*(n-1)-np.arange(n)))
        return a*a*(3-2*a)
    grid=np.einsum('ij,ik,il->ijkl',weights(.5+x/(2*l),5),weights(y/h,4),weights(abs(z)/w,2)).reshape(len(x),40)
    a=np.hypot(np.minimum(abs(x-b),abs(x-f)),np.maximum(y-r,0))
    pin=np.clip((a-r-.07)/.22,0,1)*np.clip((y-.16)/.27,0,1)
    scale=np.array([np.clip((l-abs(x))/.24,0,1),np.clip((h-y)/.081,0,1),np.clip(z/.32,-1,1)*np.clip((w-abs(z))/.093,0,1)]).T
    return (grid*pin[:,None])[:,:,None]*scale[:,None,:]

def measure(key,i):
    name=key+str(i+1)
    v=poses[name]
    w,h=v['width'],v['height']
    mask=Image.new('L',(w,h))
    ImageDraw.Draw(mask).polygon(obs[key][i][-1],fill=255)
    mask=np.array(mask)>0
    depth=np.fromfile(folder/(name+'.f32'),'<f4').reshape(h,w)
    mesh=np.isfinite(depth)
    def contour(m):return m&~binary_erosion(m)
    dist=distance_transform_edt(~mask)-distance_transform_edt(mask)
    errors=np.r_[distance_transform_edt(~contour(mask))[contour(mesh)],distance_transform_edt(~contour(mesh))[contour(mask)]]
    scores[name]=[round(100*(mesh&mask).sum()/(mesh|mask).sum(),3),round(float(np.percentile(errors,95)),2)]
    print(name,scores[name])
    colors=np.array([[20,24,28],[255,97,42],[0,222,245],[55,79,88]],np.uint8)
    Image.fromarray(colors[mesh.astype(int)+2*mask]).save(folder/(name+'-diff.png'))
    y,x=np.where(contour(mesh))
    q=np.r_[v['pose'],0]
    R,f,c=axes(q,w,h)
    uv=np.c_[x,y]+.5
    xyz=q[:3]+np.c_[(uv-c)/f,np.ones(len(x))]@R/depth[y,x,None]
    gy,gx=np.gradient(gaussian_filter(dist.astype(float),1.2))
    normal=np.c_[gx[y,x],gy[y,x]]
    grad=np.c_[normal,-(normal*(uv-c)).sum(1)/f]@R*(f*depth[y,x,None])
    A=(basis(xyz,types[key])*grad[:,None,:]).reshape(len(x),120)
    return A,-dist[y,x]-.95

if '--rear' in sys.argv:
    poses=json.loads((root/'poses.json').read_text())
    for k in obs:poses[k+'2']=register(k,1,True)
    save(root/'poses.json',poses)
elif len(sys.argv)==2:
    save(root/'poses.json',{k+str(i+1):register(k,i) for k in obs for i in range(len(obs[k]))})
else:
    poses=json.loads((root/'poses.json').read_text())
    folder=root/sys.argv[2]
    scores={}
    proposals={'single':{},'joint':{}}
    for key in obs:
        rows=[measure(key,i) for i in [0,1]]
        # The Vienna SUV is only for validation.
        if len(obs[key])>2:measure(key,2)
        for j,trial in enumerate(proposals):
            A,b=[np.concatenate(t) for t in zip(*rows[:j+1])]
            x=np.zeros(120)
            for iteration in range(5):
                w=1/np.hypot(1,(A@x-b)/4)
                x=np.linalg.solve(A.T@(w[:,None]*A)+np.eye(120)*17000,A.T@(w*b))
            proposals[trial][key]=(1000*x).clip(-82,82).reshape(40,3).round(2).tolist()
    save(folder/'scores.json',scores)
    if sys.argv[2] in ('base','press'):
        for trial,data in proposals.items():
            if sys.argv[2]=='press':trial='press-'+trial
            (root/trial).mkdir(exist_ok=True)
            save(root/trial/'fit.json',data)
