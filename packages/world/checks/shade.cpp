#include<cmath>
#include<algorithm>
#include<cstdio>
#include<vector>
using namespace std;
struct V{float x,y,z;
V operator-(V a){return{x-a.x,y-a.y,z-a.z};}
V cross(V a){return{y*a.z-z*a.y,z*a.x-x*a.z,x*a.y-y*a.x};}
float dot(V a){return x*a.x+y*a.y+z*a.z;}};
extern "C" void raster(int w,int h,float f,V *m, V *P,int cnt,unsigned char *out,float *depth,int type,int *id){
 for(int i=0;i<cnt;i+=3){
 V p[3];bool ok=true;
 for(int j=0;j<3;j++){
 V v=P[i+j]-m[0];float d=v.dot(m[3]);if(d<.12){ok=false;break;}
 p[j]={w*.5f+v.dot(m[1])*f/d,h*.5f+v.dot(m[2])*f/d,1.f/d};}
 if(!ok)continue;
 V a=p[0],b=p[1],c=p[2];
 int l=max(0,(int)min({a.x,b.x,c.x})),r=min(w-1,(int)max({a.x,b.x,c.x}));
 if(l>r)continue;
 int t=max(0,(int)min({a.y,b.y,c.y})),d=min(h-1,(int)max({a.y,b.y,c.y}));if(t>d)continue;
 V u=b-a,v=c-a;float det=u.x*v.y-u.y*v.x;if(fabs(det)<1e-7)continue;
 V n=(P[i+1]-P[i]).cross(P[i+2]-P[i]);
 float k=(n.y*.86f-n.x*.39f+n.z*.33f)/sqrtf(n.dot(n));if(n.dot(P[i]-m[0])>0)k=-k;
 float col=.6+.36*k;
 for(int y=t;y<=d;y++)for(int x=l;x<=r;x++){
 float s=((x-a.x)*v.y-(y-a.y)*v.x)/det,q=(u.x*(y-a.y)-u.y*(x-a.x))/det;if(s<-.0001||q<-.0001||s+q>1.0001)continue;
 float Z=a.z+s*u.z+q*v.z;int idx=y*w+x;
 if(Z<=depth[idx])continue;depth[idx]=Z;
 id[idx]=i/3+type*1000000;
 int colr[3][3]={{151,115,88},{240,222,198},{138,174,102}};for(int c=0;c<3;c++)out[idx*3+c]=col*colr[type][c];
 }
 }}
