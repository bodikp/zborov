"""Retarget the Y-up CMU BVH conversions to a particular MPFB body, in metres."""
import re

import numpy as np
from scipy.spatial.transform import Rotation as R
from scipy.ndimage import gaussian_filter1d


def take(file):
    header, values = file.read_text().split('Frame Time:')
    names = [n.replace('HandIndex1', 'HandFinger1') for n in re.findall(r'(?:ROOT|JOINT)\s+(\w+)',header)]
    offsets = [np.fromstring(m,sep=' ') for m in re.findall(r'(?:ROOT|JOINT)\s+\w+\s+\{\s+OFFSET\s+([^\n]+)',header)]
    data = np.loadtxt(values.splitlines()[2:])  # omit the calibration T pose
    return names, dict(zip(names,offsets)), data


def aim(a,b):
    a,b = a/np.linalg.norm(a), b/np.linalg.norm(b)
    return R.from_quat(np.r_[np.cross(a,b),1+a@b])


def loop(a,k):
    # Overlap the last k samples with the onset, keeping the centre untouched.
    x = (1-np.cos(np.linspace(0,np.pi,k)))/2
    a[:k] += (a[-k:]-a[:k])*(1-x[:,None])
    return np.vstack([a[:-k],a[0]])


def motions(folder, joints, parents, sole, child):
    for name,source,start,stop,yaw,blend in [
        ('Walk','143_32',134,298,-90,6),
        ('Wave','143_25',310,655,90,10),
        ('Laugh','79_70',12,745,0,12),
        ('Stretch','143_30',48,369,180,9)
    ]:
        order,offset,raw = take(folder/(source+'.bvh'))
        data = raw[start:stop:4]
        turn = R.from_euler('y',yaw,degrees=True)
        quats, loc, correction = {}, {}, {}
        for side in ['Left','Right']:
            for k,end in [('Arm','ForeArm'),('ForeArm','Hand'),('UpLeg','Leg'),('Leg','Foot')]:
                parent, tip = side+k,side+end
                a = joints[tip]-joints[parent]
                align = aim(a,offset[tip])
                if k=='ForeArm':
                    spin = correction[side+'Arm']
                    align = aim(spin.apply(a),offset[tip])*spin
                correction[parent]=align
            correction[side+'Hand'] = correction[side+'ForeArm']
            correction[side+'FingerBase'] = correction[side+'Hand']
            correction[side+'HandFinger1'] = correction[side+'Hand']
            correction[side[0]+'Thumb'] = correction[side+'Hand']
        rotations = {}
        for i,key in enumerate(order):
            parent=parents[key]
            local=R.from_euler('ZYX',data[:,3+3*i:6+3*i],degrees=True)
            if not parent:
                local=turn*local
            else:
                local=correction.get(parent,R.identity()).inv()*local
            local=local*correction.get(key,R.identity())
            # MPFB head bind has a different neutral pitch from the capture rig.
            if key=='Head':
                local=local*R.from_euler('x',-21 if name=='Walk' else -9,degrees=True)
            if 'Finger' in key or 'Thumb' in key:
                # The BVH has no reliable finger capture. Relax the hand along
                # its oblique knuckle line, opening the palm when waving.
                sign=1 if key.startswith('L') else -1
                axis=np.array([.31,-.54*sign,-.78*sign])
                bend={'Walk':17,'Wave':5,'Laugh':13,'Stretch':8}[name]
                if 'Base' in key:bend*=.25
                if 'Thumb' in key:bend*=.16
                phase=np.linspace(0,np.pi*2,len(data))
                local=R.from_rotvec(np.deg2rad(bend*(1+.22*np.sin(phase*2+sign)))[:,None]*axis)
            q=local.as_quat()
            q[1:]*=np.cumprod(np.where(np.sum(q[1:]*q[:-1],axis=1)<0,-1,1))[:,None]
            q=R.from_quat(loop(q,blend)).as_quat()
            quats[key]=q
            l=R.from_quat(q)
            if parent:
                rotations[key]=rotations[parent]*l
                loc[key]=loc[parent]+rotations[parent].apply(joints[key]-joints[parent])
            else:
                rotations[key]=l
                loc[key]=np.zeros((len(q),3))
        # Anchor the lower of the two transformed sole clouds, including toe roll.
        bottom=[]
        for bone,points in sole.items():
            feet=np.einsum('ni,ki->nk',rotations[bone].as_matrix()[:,1,:],points-joints[bone])
            bottom.append(feet.min(axis=1)+loc[bone][:,1])
        height=-np.min(bottom,axis=0)
        pos=turn.apply(data[:,:3])
        pos-=pos.mean(0)
        if name=='Walk':
            pos[:,2]=0
        pos=loop(pos,blend)*joints['Hips'][1]/np.mean(data[:,1])
        pos[:,1]=np.r_[gaussian_filter1d(height[:-1],.62,mode='wrap'),0]
        pos[-1]=pos[0]
        rate=(1.16 if child else 1) * 30
        yield name,np.arange(len(pos))/rate,quats,pos
