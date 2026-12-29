"""Summarise native, uncompressed comparisons without resampling either image."""
from pathlib import Path
import sys
import json
from PIL import Image
import numpy as np

directory, view, photo = sys.argv[1:]
base = str(Path(directory)/view)
ref = np.asarray(Image.open(photo).convert('RGB'))
frame = np.asarray(Image.open(base+'.png').convert('RGB'))
source = np.asarray(Image.open(base+'-mask.png').getchannel('A'))>=128
rendered = np.fromfile(base+'-materials.u16','<u2').reshape(source.shape)
assert ref.shape==frame.shape and source.shape==ref.shape[:2]
common = source & (rendered>0)
error = np.abs(ref.astype(np.int16)-frame).mean(2,dtype=np.float32)


def metrics(mask):
    v = error[mask]
    return dict(pixels=len(v),mae=round(float(v.mean(dtype=np.float64)),4),
                p95=round(float(np.percentile(v,95)),2),over80=int((v>80).sum()))


report = dict(shared=metrics(common),fixed=metrics(source),missing=int((source&~common).sum()),
              extra=int(((rendered>0)&~common).sum()),materials={})
for i,label in enumerate(json.loads(Path(base+'-materials.json').read_text())[1:],1):
    group = common & (rendered==i)
    if np.any(group):
        report['materials'][label]=metrics(group)
Path(base+'-rgb.json').write_text(json.dumps(report,indent=2))
Image.fromarray(np.where(common,error,0).round().astype('uint8')).save(base+'-diff.png')
print(view,report['shared'],report['fixed'])
