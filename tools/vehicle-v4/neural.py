"""CPU TripoSR adapter. Use the published checkpoint from stabilityai/TripoSR."""
from pathlib import Path
import sys,types
import torch,numpy as np
from PIL import Image
from skimage.measure import marching_cubes
torch.set_num_threads(4)
def cpu_mc(field,iso):
    v,f,_,_=marching_cubes(field.numpy(),level=iso,gradient_direction='ascent')
    return torch.from_numpy(v[:,::-1].copy()),torch.from_numpy(f.copy()).long()
# Native torchmcubes is optional here. Inputs are already isolated.
sys.modules['torchmcubes']=types.SimpleNamespace(marching_cubes=cpu_mc)
sys.modules['rembg']=types.SimpleNamespace()
import tsr.models.tokenizers.image as tokenizer
tokenizer.hf_hub_download=lambda **kwargs:str(Path('config.json').resolve())
from tsr.system import TSR
with torch.inference_mode():
    model=TSR.from_pretrained('.','config.yaml','model.ckpt').eval()
    model.renderer.set_chunk_size(32768)
    for name in ['clay','photo']:
        clay=np.asarray(Image.open(sys.argv[2]).convert('RGB'))
        im=clay if name=='clay' else np.asarray(Image.open(sys.argv[1]).convert('RGB').resize((clay.shape[1],clay.shape[0])))
        img=np.full((1720,1720,3),128,dtype=np.uint8)
        img[359:1361,75:1644]=np.where(clay.max(-1,keepdims=True)>30,im,128)
        code=model(Image.fromarray(img),device='cpu')
        m=model.extract_mesh(code,False,resolution=144)[0]
        m.fix_normals()
        m.export(name+'-tsr.ply')
        print(name,len(m.faces),m.extents,m.is_watertight,flush=True)
