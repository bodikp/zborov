// Low-frequency window and wall visibility at the ten room cameras.
// The texture represents reflection lighting only. No photograph is projected.
#define main bakeMain
#include "bake.cpp"
#undef main
int main(int argc,char**argv){
 init(argv[1]); int id;V o;
 while(scanf("%d%f%f%f",&id,&o.x,&o.y,&o.z)==4){
  unsigned seed=1331+id;
  for(int j=0;j<64;j++)for(int i=0;i<128;i++){
    V total={};
    for(int s=0;s<5;s++){
     float a=((i+rnd(seed))/128-.5)*6.2831853f,b=((j+rnd(seed))/64-.5)*3.14159265f;
     V d={cosf(a)*cosf(b),sinf(b),sinf(a)*cosf(b)};
     float t=400;int ix=trace(o,d,t,false);V c;
     if(ix<0)c=V{.76,.88,1}*(1.38f+max(0.f,d.y));
     else{
      auto&tri=ts[ix];V n=tri.e.cross(tri.f).unit();if(n.dot(d)>0)n=n*(-1.f);
      V hit=o+d*t+n*.01f;
      V q=hemisphere(n,seed);float maxD=140;
      float sky=trace(hit,q,maxD)<0&&q.y>0?1.28f:.0f;
      float warm=albedo[tri.mat]*(.28f+max(0.f,n.y)*.21f);
      c=V{1.f,.76f,.53f}*warm+V{.96f,.97f,1.f}*(sky*albedo[tri.mat]);
     }
     total=total+c*.2f;
    }
    for(int a=0;a<3;a++)putchar(int(min(255.f,roundf(sqrtf(total[a]*.4f)*255))));
  }
 }
 return 0;
}
