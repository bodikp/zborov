"""Invert the standard Lab camera on the master surface, before panel cuts."""
import json
from pathlib import Path
from math import radians,sin,cos,tan
from mathutils import Matrix,Vector
from mathutils.bvhtree import BVHTree
import bpy

class Camera:
    def __init__(self,src,i):
        self.bvh=src
        v=json.loads(Path(__file__).with_name('fitted.json').read_text())['fabia'+str(i)]
        x,y,z,yaw,pitch,fov,shift,roll=v['pose']
        a,b,r=map(radians,(yaw,pitch,roll))
        self.origin=Vector((x,-z,y))
        self.side=1 if i==1 else -1
        self.rot=Matrix.Rotation(-r,3,'Z')@Matrix([[cos(a),-sin(a),0],
            [-sin(a)*sin(b),-cos(a)*sin(b),cos(b)],[sin(a)*cos(b),cos(a)*cos(b),sin(b)]])
        self.inv=self.rot.transposed()
        h=920*v['height']/v['width']
        self.f=h/(2*tan(radians(fov)/2))
        self.cy=h*(.5+shift)

    def locate(self,u,v):
        direction=self.inv@Vector(((u-460)/self.f,(self.cy-v)/self.f,1))
        point,n,_,_=self.bvh.ray_cast(self.origin,direction)
        if point is None:raise ValueError(f'No shell under {u}, {v}')
        return point,n

    def project(self,x,y,z):
        u,v,d=self.rot@(Vector((x,self.side*abs(y),z))-self.origin)
        return 460+u*self.f/d,self.cy-v*self.f/d

def cameras(o):
    tree=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get())
    return Camera(tree,1),Camera(tree,2)
