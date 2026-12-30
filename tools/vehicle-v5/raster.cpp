// Screen-space raster of GLB normals and part labels, for geometry review.
#include <algorithm>
#include <cmath>
using namespace std;
extern "C" void draw(int w,int h,int count,int* index,float* vertices,float* pixels){
    for(int i=0;i<count;i+=3){
        auto a=vertices+7*index[i],b=vertices+7*index[i+1],c=vertices+7*index[i+2];
        float dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],det=dx*ey-dy*ex;
        if(abs(det)<1e-7) continue;
        int xmax=min(w-1,int(max({a[0],b[0],c[0]}))),ymax=min(h-1,int(max({a[1],b[1],c[1]})));
        for(int y=max(0,int(min({a[1],b[1],c[1]})));y<=ymax;y++){
            for(int x=max(0,int(min({a[0],b[0],c[0]})));x<=xmax;x++){
                float u=((x+.5-a[0])*ey-(y+.5-a[1])*ex)/det;
                float v=((y+.5-a[1])*dx-(x+.5-a[0])*dy)/det;
                if(u<0||v<0||u+v>1.000001)continue;
                float t=(1-u-v)/a[2];u/=b[2];v/=c[2];
                float z=1/(t+u+v);
                auto p=pixels+5*(y*w+x);
                if(p[3]&&p[3]<z)continue;
                p[3]=z;p[4]=a[6];
                for(int j=0;j<3;j++)p[j]=z*(t*a[3+j]+u*b[3+j]+v*c[3+j]);
            }
        }
    }
}
