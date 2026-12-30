"""Constrained revision. Refit only parts whose real attachments permit motion."""
from fit import *
def revise(folder):
    v=load(folder)
    # Door furniture slides along panels. Grille must retain bilateral symmetry.
    def move(t):
        a=v.copy()
        a[:6,0]+=t[:6]
        a[:6,2]+=t[6:12]
        a[11:15,1]+=np.array([t[12],t[13],-t[13],-t[12]])
        a[11:15,2]+=np.array([t[14],t[15],t[15],t[14]])
        a[11:15,0]+=np.array([t[16],t[17],t[17],t[16]])
        return a
    limits=np.array([.035,.035,.035,.002,.056,.047,.02,.02,.03,.024,.025,.023,.019,.024,.023,.013,.034,.01])
    def fun(t):
        a=move(t)
        return np.concatenate([t/limits*1.7]+[((project(cams[i],a[ids[i]])-observations[i])/4).ravel() for i in range(2)])
    t=least_squares(fun,np.zeros(18),bounds=(-limits,limits)).x
    print('revision mm',np.rint(t*1000))
    print('idealised before surface attachment',[np.round(e.mean(),2) for e in errors(move(t))])
    np.save(folder/'controls.npy',t)
if __name__=='__main__':revise(Path(sys.argv[1]))
