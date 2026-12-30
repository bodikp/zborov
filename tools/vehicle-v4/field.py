import numpy as np
# Gaussian basis for shoulder, door mouldings, grille, nose and rear panel.
# The sparse and smooth versions share the same data. Zero at wheel hubs.
def basis(xyz,wide=False):
    x,y,z=xyz.T
    points=np.stack([x,abs(y),z],1)
    centers=np.array([
      [-.16,.81,.86],[-1.08,.82,.9],[.68,.81,.54],[-.31,.82,.58],[-.91,.82,.6],
      [.89,.8,.75],[.54,.86,1.09],[1.84,.306,.77],[1.95,.24,.58],
      [1.88,.45,.7],[1.55,.68,.7],[-1.63,.72,1.01],[-1.79,.57,.75],
      [1.98,.12,.48],[-1.83,.16,.78]])
    widths=np.array([[.19,.14,.16]]*7+[[.19,.14,.105],[.18,.22,.105]]+
                    [[.2,.16,.16]]*4+[[.2,.26,.14]]*2)
    b=np.exp(-.5*(((points[:,None]-centers)/(widths*(1.52 if wide else 1)))**2).sum(-1))
    fade=np.clip((np.minimum(np.hypot(x-1.18,z-.304),np.hypot(x+1.28,z-.304))-.39)/.12,0,1)
    return b*(fade*fade*(3-2*fade))[:,None]
def warp(v,w,wide=False):
    return v+basis(v,wide)@w*np.stack([np.ones(len(v)),np.tanh(v[:,1]*10),np.ones(len(v))],1)
