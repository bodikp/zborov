"""Check the built assembly itself against the recorded observations."""
from pathlib import Path
import sys
import numpy as np
from fit import errors,load
folder=Path(sys.argv[1])
p=load(folder)
with np.load(folder/'revision.npz') as r:
    q=np.vstack([r[k] for k in ('side','front','rear')])
assert p.shape==q.shape==(27,3)
assert np.isfinite(q).all()
# Protect both lamps and the four corners on each plate.
np.testing.assert_allclose(p[7:11],q[7:11],atol=1e-5)
np.testing.assert_allclose(p[15:],q[15:],atol=1e-5)
for base,new in zip(errors(p),errors(q)):
    print(f'{base.mean():.3f} -> {new.mean():.3f} px')
    assert new.mean()<base.mean()
