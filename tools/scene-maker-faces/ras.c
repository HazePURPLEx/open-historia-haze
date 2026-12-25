#include <math.h>
// z-buffer: triangle number and weights for each picture point
void ras(const double*S,const int*F,int nf,int W,int H,double*zb,int*id,float*bw){
 for(int t=0;t<nf;t++){int a=F[t*3],b=F[t*3+1],c=F[t*3+2];double x0=S[a*3],y0=S[a*3+1],z0=S[a*3+2],x1=S[b*3],y1=S[b*3+1],z1=S[b*3+2],x2=S[c*3],y2=S[c*3+1],z2=S[c*3+2];
  double d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(fabs(d)<1e-9)continue;
  int ya=(int)fmax(fmin(y0,fmin(y1,y2)),0),yb=(int)fmin(fmax(y0,fmax(y1,y2))+1,H-1),xa=(int)fmax(fmin(x0,fmin(x1,x2)),0),xb=(int)fmin(fmax(x0,fmax(x1,x2))+1,W-1);
  for(int y=ya;y<=yb;y++)for(int x=xa;x<=xb;x++){double px=x+.5,py=y+.5,u=((px-x0)*(y2-y0)-(x2-x0)*(py-y0))/d,v=((x1-x0)*(py-y0)-(px-x0)*(y1-y0))/d;if(u<0||v<0||u+v>1)continue;double w=1-u-v,z=w*z0+u*z1+v*z2;long i=(long)y*W+x;if(z>=zb[i])continue;zb[i]=z;id[i]=t;bw[i*3]=w;bw[i*3+1]=u;bw[i*3+2]=v;}}}
