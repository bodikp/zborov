"""Score candidates on the same four fixed cameras, plus template deformation."""
from fit import *
from sheet import shade
from PIL import Image,ImageDraw,ImageFont
folder=Path(sys.argv[1])
dest=Path(sys.argv[2])
dest.mkdir(parents=True,exist_ok=True)
v=load(folder)
names=['v3','stereo','photo','clay','splat','fair','dense','review']
scores={}
for name in names:
    if name=='review':
        data=np.load(folder/'revision.npz')
        pts=np.vstack([data[k] for k in ('side','front','rear')])
    else:pts=warp(v,np.load(folder/(name+'.npy')),name=='fair')
    e=errors(pts)
    spans=[np.linalg.norm(pts[j]-pts[j+2]) for j in [15,16,23,24]]
    scores[name]=dict(perFeature=[x.round(3).tolist() for x in e],
                      mean=[round(float(x.mean()),3) for x in e],
                      platesMm=np.round(np.array(spans)*1000,2).tolist())
    print(name,scores[name]['mean'],scores[name]['platesMm'])
    if name in ['review','v3']:
        print('heldout regional means',[[round(x[:7].mean(),2),round(x[7:11].mean(),2),round(x[-4:].mean(),2)] for x in e[2:]])
(dest/'scores.json').write_text(json.dumps(scores,indent=2)+'\n')
def sheet(file,rows,cols):
    canvas=Image.new('L',(460*len(cols),len(rows)*354),28)
    text=ImageDraw.Draw(canvas)
    for j,(key,label) in enumerate(rows):
        text.text((12,354*j+6),label,fill=240,font=ImageFont.truetype('DejaVuSans.ttf',17))
        for i,c in enumerate(cols):
            a=np.load(folder/f'{key}-{c}.npy')
            canvas.paste(shade(a,c),(i*460,354*j+32))
    canvas.save(dest/(file+'.jpg'),quality=94)
sheet('surface',[('loft','Cubic sections'),('cage','Subdivision cage'),('shell','V3 master'),('curvature','Bonnet curvature penalty'),('retopo','Recovered points fitted to cage')],[0,4])
sheet('depth',[('shell','V3 master'),('depth','Generated depth'),('integrated','Depth plus normals'),('retopo','Fitted cage')],[0,4])
sheet('neural',[(k,k[:-6]+' input, adjusted dimensions') for k in ['photoScaled','clayScaled']],[0,1,4])
sheet('held',[(n+'.glb',n) for n in names],[2,3,4])
sheet('compare',[('v3.glb','V3'),('review.glb','Revised assembly')],[2,3])
