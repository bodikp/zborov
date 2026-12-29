"""Small, bounded edits to individual Golf sections. Lab coordinates in metres."""
import numpy as np


def basis(points, mirror=False):
    x,y,z = np.asarray(points).T
    w = np.abs(z)
    fields = {}

    def step(a):
        t = np.clip(a,0,1)
        return t*t*(3-2*t)

    def move(key,weight,axes='xyz'):
        for i in axes:
            v = np.zeros((len(x),3))
            v[:,'xyz'.index(i)] = weight*(np.sign(z)*step(w/.45) if i=='z' else 1)
            fields[key+'_'+i] = v

    sides = step(w/.64)
    wrap = step((w-.34)/.38)
    high = step((y-1.02)/.32)
    rear = step((-x-1.2)/.43)
    move('spoiler',rear*high,'xz')
    move('eave',step((-x-.3)/.86)*high*sides,'y')
    move('glass',rear*step((y-.96)/.15)*step((1.435-y)/.22),'xz')
    move('hatch',step((-x-1.59)/.32)*step((y-.55)/.22)*step((1.22-y)/.22),'xz')
    move('valance',step((-x-1.63)/.26)*step((.46-y)/.22),'y')
    move('rear_wrap',step((-x-1.65)/.26)*step((.83-y)/.28)*wrap,'xz')
    move('header',step((x+.19)/.47)*high,'xz')
    move('screen',step((x-.14)/.42)*step((y-.84)/.22)*step((1.43-y)/.2),'xz')
    move('cowl',step((x-.56)/.29)*step((1.52-x)/.44)*step((y-.77)/.15),'y')
    move('lip',step((x-1.57)/.4)*step((.4-y)/.16),'y')
    move('lower_wrap',step((x-1.61)/.29)*step((.617-y)/.2)*wrap,'xz')
    move('upper_wrap',step((x-1.61)/.23)*step((y-.35)/.2)*step((.66-y)/.1)*wrap,'xz')
    movement = np.broadcast_to(mirror,x.shape).astype(float)
    for key in fields:
        fields[key] *= (1-movement)[:,None]
    move('mirror',np.broadcast_to(mirror,x.shape).astype(float))
    return fields
