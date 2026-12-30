"""Loft each optic on the underlying bare pressing. Freeze the resulting 3D
control net in vehicle coordinates. The runtime mirrors this one physical part."""
from pathlib import Path
import sys,json
import numpy as np
from scipy.ndimage import gaussian_filter,map_coordinates,median_filter
from scipy.interpolate import PchipInterpolator
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from calibration import axes
# Inner to outer at the lower rim and upper rim. Near-side image pixels.
rails={
'fabia1':([[97,212],[138,212],[165,207],[185,193],[199,168]],[[109,186],[134,172],[162,166],[186,166],[199,168]]),
'fabia2':([[153,187],[181,184],[201,179],[214,170],[224,152]],[[158,153],[179,127],[195,120],[215,120],[233,122]]),
'kodiaq1':([[101,96],[118,96],[139,96],[150,93],[159,81]],[[110,86],[122,85],[139,83],[152,82],[159,81]]),
'kodiaq2':([[236,77],[218,86],[201,89],[179,90],[173,83]],[[237,76],[219,74],[200,73],[183,72],[171,71]]),
'sprinter1':([[109,230],[128,231],[152,231],[172,225],[178,217]],[[122,207],[135,204],[153,203],[170,201],[183,200]]),
'sprinter2':([[240,232],[232,232],[225,232],[218,232],[215,230]],[[241,180],[231,181],[224,184],[218,192],[216,201]]),
't51':([[341,194],[331,200],[312,199],[274,196],[250,192]],[[334,171],[313,170],[289,168],[266,164],[252,162]]),
't52':([[230,196],[221,196],[212,196],[202,196],[192,195]],[[229,149],[218,149],[207,151],[198,153],[194,156]])
}
root=Path(sys.argv[1])
poses=json.loads((root/'poses.json').read_text())
types=json.loads((root/'types.json').read_text())
nets={}
for view,(bottom,top) in rails.items():
    cam=poses[view]
    w,h=cam['width'],cam['height']
    q=np.r_[cam['pose'],0]
    R,f,c=axes(q,w,h)
    depth=np.fromfile(root/sys.argv[2]/(view+'.f32'),'<f4').reshape(h,w)
    valid=np.isfinite(depth)
    inv=gaussian_filter(np.where(valid,depth,0),1.9)/np.maximum(gaussian_filter(valid.astype(float),1.9),.001)
    u=np.linspace(0,1,17)
    sections=[PchipInterpolator(np.linspace(0,1,len(a)),a,axis=0)(u) for a in (bottom,top)]
    uv=np.array([sections[0]*(1-v)+sections[1]*v for v in np.linspace(0,1,7)])+.5
    yx=uv.reshape(-1,2)[:,::-1].T-.5
    rays=np.c_[(uv.reshape(-1,2)-c)/f,np.ones(uv.size//2)]@R
    z=1/map_coordinates(inv,yx,order=1)
    # Smooth the skin to bridge panel gaps and small discontinuities.
    z=z.reshape(uv.shape[:2])
    sm=gaussian_filter(median_filter(z,(3,3),mode='nearest'),(.7,.8),mode='nearest')
    z=np.minimum(z+.003,sm+.015)-.014
    points=(q[:3]+rays*z.reshape(-1,1)).reshape((*z.shape,3))
    points[:,:,2]=abs(points[:,:,2])
    if view.endswith('2'):
        key=view[:-1]
        if key=='t5': points=points[:,::-1].copy()
        # A single oblique view can place the whole lamp on the side panel.
        # Constrain the span on the diagonal section and resample its depth.
        l,w=types[key]['L']/2,types[key]['W']/2
        inner,outer={'fabia':(-.279,.276),'kodiaq':(-.486,.397),
                     'sprinter':(-.203,.129),'t5':(-.21,.141)}[key]
        diag=np.fromfile(root/sys.argv[2]/(key+'-corner.f32'),'<f4').reshape(800,900)
        a=points[:,:,0]+l+points[:,:,2]-w
        a+=np.linspace(inner-a[:,0].mean(),outer-a[:,-1].mean(),17)
        y=points[:,:,1]
        from scipy.ndimage import grey_closing
        diag=grey_closing(diag,size=(39,39))
        # Fill any larger opening from the nearest visible edge.
        from scipy.ndimage import distance_transform_edt
        gap=diag<l+w-.73
        diag=diag[tuple(distance_transform_edt(gap,return_distances=False,return_indices=True))]
        depth=map_coordinates(diag,[799.5-500*y,449.5+500*a],order=1)
        assert np.isfinite(depth).all()
        depth=gaussian_filter(depth,(.59,.74),mode='nearest')+.021
        points[:,:,0]=(a-l+w-depth)/2
        points[:,:,2]=(a-l+w+depth)/2
    assert np.max(np.linalg.norm(np.diff(points,axis=1),axis=2))<.12
    print(view,np.round(points.min((0,1)),3),np.round(points.max((0,1)),3),
          'max step',np.round(np.max(np.linalg.norm(np.diff(points,axis=1),axis=2)),3))
    nets[view]=(points*10000).round().astype(int).tolist()
Path(sys.argv[3]).write_text('export const nets='+json.dumps(nets,separators=(',',':'))+';\n')
