#include<cmath>
#include<cstdio>
#include<algorithm>
#include<vector>
#include<array>
using namespace std;
struct V {
 float x,y,z;
 float& operator[](int i){return i==0?x:i==1?y:z;}
 V operator+(V b) const {return{x+b.x,y+b.y,z+b.z};}
 V operator-(V b) const {return{x-b.x,y-b.y,z-b.z};}
 V operator*(V b) const {return{x*b.x,y*b.y,z*b.z};}
 V operator*(float s) const {return{x*s,y*s,z*s};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V cross(V b) const {return{y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 V unit()const{return *this*(1.f/sqrt(dot(*this)));}
};
struct T{V a,e,f,m;int mat;};
struct N{V a={1e18,1e18,1e18},b={-1e18,-1e18,-1e18};int start,end,r;};
vector<T>ts;
vector<N>ns;
int build(int l,int h){
 int n=ns.size();ns.emplace_back();N& q=ns[n];q.start=l;q.end=h;q.r=0;
 for(int i=l;i<h;i++){T&t=ts[i];for(int j=0;j<3;j++){
    float a=t.a[j],b=a+t.e[j],c=a+t.f[j];q.a[j]=min(q.a[j],min(a,min(b,c))-.0001f);q.b[j]=max(q.b[j],max(a,max(b,c))+.0001f);
 }}
 if(h-l<8)return n;
 V b=q.b-q.a;int k=b.x>b.y?0:1;if(b.z>b[k])k=2;int m=(l+h)/2;
 nth_element(ts.begin()+l,ts.begin()+m,ts.begin()+h,[k](T&a,T&b){return a.m[k]<b.m[k];});
 build(l,m);q.r=build(m,h);return n;
}
int trace(V o,V d,float&t,bool shadow=true){
 V inv={1.f/d.x,1.f/d.y,1.f/d.z};int stk[64],sp=0,hit=-1;stk[sp++]=0;
 while(sp){
 int n=stk[--sp];const N&q=ns[n];V a=(q.a-o)*inv,b=(q.b-o)*inv;
 float l=max(.001f,max(min(a.x,b.x),max(min(a.y,b.y),min(a.z,b.z)))),h=min(t,min(max(a.x,b.x),min(max(a.y,b.y),max(a.z,b.z))));
 if(h<l)continue;
 if(q.r){stk[sp++]=q.r;stk[sp++]=n+1;continue;}
 for(int i=q.start;i<q.end;i++){
 const T& f=ts[i];V p=d.cross(f.f);float det=f.e.dot(p);if(abs(det)<1e-10f)continue;
 V s=o-f.a;float u=s.dot(p)/det;if(u<0||u>1)continue;
 V r=s.cross(f.e);float v=r.dot(d)/det;if(v<0||u+v>1)continue;
 float a=f.f.dot(r)/det;if(a>.001&&a<t){hit=i;t=a;if(shadow)return i;}
 }
 }
 return hit;
}
void init(const char*file){
 FILE* fp=fopen(file,"rb");T t;while(fread(&t,sizeof(t),1,fp))ts.push_back(t);
 fclose(fp);ns.reserve(ts.size());build(0,ts.size());
}

// House diffuse transfer adapted to a metre-scale irradiance volume.
// X-fast, 1 model unit spacing. Sky + bounced sun for each of the three presets.
// No direct sun here. Live shadow maps handle it, including the drawbridge.
constexpr int W=148,H=66,D=172,totalCells=W*H*D;
V origin={-93,-33,-57};
unsigned char zone[totalCells],lut[totalCells][4];
V sun[3]={V{-127,104,-60}.unit(),V{142,97,72}.unit(),V{-114,147,88}.unit()};
float albedo[]={.38,.20,.29,.11,.29,.23,.13,.27,.34,.23,.31,.29,.27,.33};
unsigned step(unsigned&s){s^=s<<13;s^=s>>17;s^=s<<5;return s;}
float rnd(unsigned&s){return (step(s)>>8)*5.96046448e-8f;}
V hemisphere(V n,unsigned&s){
 float u=rnd(s),p=6.2831853f*rnd(s),r=sqrtf(u);
 V t=(fabsf(n.z)<.85?V{0,0,1}:V{1,0,0}).cross(n).unit();
 return t*(r*cosf(p))+n.cross(t)*(r*sinf(p))+n*sqrtf(1-u);
}
void sample(V pos,int nrays,unsigned seed,float *c){
 float turn=rnd(seed)*6.2831853f;
 for(int i=0;i<nrays;i++){
  float y=1-2*(i+.5f)/nrays,r=sqrtf(1-y*y),p=turn+i*2.39996323f;
  V d={r*cosf(p),y,r*sinf(p)},o=pos;
  float rate=1.f/nrays;
  for(int j=0;j<=2;j++){
    float t=500;int id=trace(o,d,t,false);
    if(id<0){if(d.y>0)c[0]+=rate*(1.55f+.90f*d.y);break;}
    if(j==2)break;
    T& tri=ts[id];V n=tri.e.cross(tri.f).unit();
    if(n.dot(d)>0)n=n*(-1.f);
    rate*=albedo[tri.mat];o=o+d*t+n*.008f;
    for(int a=0;a<3;a++){
     float cosTheta=n.dot(sun[a]);float reach=360;
     if(cosTheta>.001f&&trace(o,sun[a],reach)<0)c[a+1]+=rate*cosTheta;
    }
    d=hemisphere(n,seed);
  }
 }
}
int main(int argc,char**argv){
 if(argc<3)return 1;
 init(argv[1]);int nsample=argc>3?atoi(argv[3]):40;
 if(nsample>128){
  V o;int k;
  while(scanf("%d%f%f%f",&k,&o.x,&o.y,&o.z)==4){
    float c[4]={};sample(o,nsample,1234+k,c);
    printf("%d %.5f %.5f %.5f %.5f\n",k,c[0],c[1],c[2],c[3]);
  }
  return 0;
 }
 // Rasterize boxes then grow the valid region, so no occluding surface
 // has to interpolate to an empty cell. Store exterior light elsewhere.
 for(T t:ts){
  V a=t.a-origin,b=a+t.e,c=a+t.f;int lo[3],hi[3],dim[3]={W,H,D};
  for(int k=0;k<3;k++){
    lo[k]=max(0,int(floor(min(a[k],min(b[k],c[k])))));
    hi[k]=min(dim[k]-1,int(ceil(max(a[k],max(b[k],c[k])))));
  }
  for(int z=lo[2];z<=hi[2];z++)for(int y=lo[1];y<=hi[1];y++)
   for(int x=lo[0];x<=hi[0];x++)zone[(z*H+y)*W+x]=4;
 }
 for(int k:{1,W,W*H}){
  for(int i=k;i<totalCells;i++)if(zone[i-k]>zone[i])zone[i]=zone[i-k]-1;
  for(int i=totalCells-k;i-->0;)if(zone[i+k]>zone[i])zone[i]=zone[i+k]-1;
 }
 // Include the comparison cameras at former upper floor height in the ruins.
 if(atoi(argv[1])!=1680)for(int z=34;z<68;z++)for(int y=30;y<48;y++)for(int x=75;x<110;x++)
    zone[(z*H+y)*W+x]=5;
 int n=0;
 #pragma omp parallel for schedule(dynamic,128) reduction(+:n)
 for(int i=0;i<totalCells;i++){
  if(!zone[i]){lut[i][0]=219;continue;}
  n++; int x=i%W,y=(i/W)%H,z=i/(W*H);
  V o=origin+V{float(x),float(y),float(z)};
  float c[4]={};sample(o,nsample,(i+1)*2654435761u,c);
  for(int k=0;k<4;k++)lut[i][k]=int(min(255.f,round(c[k]*(k?850:212))));
 }
 fprintf(stderr,"%d probes, %d directions, %ld faces\n",n,nsample,ts.size());
 FILE*f=fopen(argv[2],"wb");fwrite(lut,1,sizeof(lut),f);fclose(f);return 0;
}
