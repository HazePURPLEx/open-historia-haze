// The heights of Nova Prime, made up: seas over two thirds of it, a few large lands with deep bays, chains of islands, and mountains where lands meet.
#include "n.h"
#define W 2048
#define H 1024
static float h[H*W];static int cmp(const void*a,const void*b){float x=*(float*)a,y=*(float*)b;return x<y?-1:x>y;}
int main(int c,char**v){int s=c>1?atoi(v[1]):1;float o=s*13.7f;
 #pragma omp parallel for schedule(dynamic,16)
 for(int i=0;i<H*W;i++){float la=(90-(i/W+.5f)*180/H)*D2R,lo=((i%W+.5f)*360/W-180)*D2R;float x=cosf(la)*cosf(lo),y=sinf(la),z=cosf(la)*sinf(lo);
  float a=fbm(x*2+o,y*2,z*2,4)-.5f,b=fbm(x*2+o+40,y*2+7,z*2,4)-.5f;float X=x+a*.5f,Y=y+b*.5f,Z=z-a*.4f+b*.2f;
  float land=fbm(X*1.35f+o,Y*1.35f+o,Z*1.35f,7)-.5f,ridge=1-fabsf(2*fbm(X*2.6f+9,Y*2.6f+o,Z*2.6f,6)-1);ridge=st(.80f,1,ridge);
  float arc=st(.90f,1,1-fabsf(2*fbm(x*3.1f+o+70,y*3.1f,z*3.1f,5)-1))*st(.55f,.68f,fbm(x*9+o,y*9,z*9,4));
  h[i]=land*6+ridge*.55f*st(-.08f,.12f,land)+arc*.75f*st(.02f,-.12f,land)*.9f-(fabsf(y)>.93f?(fabsf(y)-.93f)*6:0);}
 // the 68th part in a hundred of the ball is the shore
 static float so[H*W];int n=0;for(int y=0;y<H;y++){float k=cosf((90-(y+.5f)*180/H)*D2R);for(int x=0;x<W;x++)if(hs(x,y,5)<k)so[n++]=h[y*W+x];}qsort(so,n,4,cmp);float shore=so[(int)(n*.68f)],top=so[n-1-n/2000],deep=so[n/500];
 for(int i=0;i<H*W;i++){float d=h[i]-shore;h[i]=d<0?-1900-4800*powf(cl(-d/(shore-deep),0,1),.8f):-1900+7600*powf(cl(d/(top-shore),0,1.1f),1.35f);}
 FILE*g=fopen("h.f4","wb");fwrite(h,4,H*W,g);fclose(g);puts("ok");}
