// Paints fine round hairs, nearest on top, into the picture of locks.
// each hair: k points of x, y, z, radius (pixels) and one tone
#include <math.h>
#include <stdlib.h>
void paint(const float*P,const float*tone,const float*bend,int n,int k,int W,int H,int x0,int x1,int y0,int y1,float*Z,float*G,float*B){
 for(int i=0;i<n;i++)for(int j=0;j<k-1;j++){const float*a=P+4*(i*k+j),*b=a+4;float r=a[3]>b[3]?a[3]:b[3];if(r<=0)continue;float dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy+1e-9f;
  int X0=floorf(fminf(a[0],b[0])-r),X1=ceilf(fmaxf(a[0],b[0])+r),Y0=floorf(fminf(a[1],b[1])-r),Y1=ceilf(fmaxf(a[1],b[1])+r);if(X0<x0)X0=x0;if(X1>x1-1)X1=x1-1;if(Y0<y0)Y0=y0;if(Y1>y1-1)Y1=y1-1;
  for(int y=Y0;y<=Y1;y++)for(int x=X0;x<=X1;x++){float px=x+.5f-a[0],py=y+.5f-a[1],t=(px*dx+py*dy)/L;t=t<0?0:t>1?1:t;float ex=px-t*dx,ey=py-t*dy,d=ex*ex+ey*ey,R=a[3]+(b[3]-a[3])*t;if(R<=0||d>R*R)continue;float h=sqrtf(R*R-d),z=a[2]+(b[2]-a[2])*t+h;int q=y*W+x;if(z<=Z[q])continue;Z[q]=z;G[q]=tone[i*k+j];float bb=.5f+.36f*ex/R+bend[i*k+j];B[q]=bb<0?0:bb>1?1:bb;}}}
