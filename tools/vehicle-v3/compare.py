"""Common-pixel colour diagnostics. No crop, colour fit, warp or tone mapping."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

# Boxes in the original 480 px grid. They include panel edges and adjacent paint.
zones=[
    dict(headlight=(93,163,202,215),grille=(17,178,87,222),
         windshield=(136,29,315,109),wheel=(218,189,290,301)),
    dict(taillight=(150,119,232,189),hatch=(36,102,149,205),
         glass=(53,44,206,103),wheel=(228,190,302,316))]
def compare(directory,photos):
    for i,regions in enumerate(zones,1):
        ref=np.array(Image.open(photos/f'fabia{i}.jpg').convert('RGB'),float)
        cars=[np.array(Image.open(directory/f'{key}{i}.png').convert('RGBA'),float) for key in ['v2','photo']]
        assert all(car[:,:,:3].shape==ref.shape for car in cars)
        mask=(cars[0][:,:,3]>=128)&(cars[1][:,:,3]>=128)
        errors=np.stack([np.abs(c[:,:,:3]-ref).mean(axis=2) for c in cars])
        for k,e in enumerate(errors):
            Image.fromarray(np.where(mask,e,0).round().astype('uint8')).save(directory/f'error{i}-{k}.png')
        for name,(x,y,r,b) in dict(all=(0,0,ref.shape[1],ref.shape[0]),**regions).items():
            valid=mask[y:b,x:r]
            assert valid.any()
            print(i,name,valid.sum(),*errors[:,y:b,x:r][:,valid].mean(axis=1).round(2))
if __name__=='__main__':
    compare(*map(Path,sys.argv[1:]))
