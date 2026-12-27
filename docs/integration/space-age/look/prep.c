// Detail, where water gathers and runs, how wet each place is, and two maps of cloud.
#include "n.h"
#define W 2048
#define H 1024
static float h[H*W],f[H*W],wet[H*W],riv[H*W],lake[H*W],c1[H*W],c2[H*W],tmp[H*W];static double acc[H*W];static int heap[H*W+8],hn,ord[H*W],on,to[H*W];static char dn[H*W];
static void push(int i){int k=hn++;while(k&&f[heap[(k-1)/2]]>f[i]){heap[k]=heap[(k-1)/2];k=(k-1)/2;}heap[k]=i;}
static int pop(){int r=heap[0],i=heap[--hn],k=0;for(;;){int c=2*k+1;if(c>=hn)break;if(c+1<hn&&f[heap[c+1]]<f[heap[c]])c++;if(f[heap[c]]>=f[i])break;heap[k]=heap[c];k=c;}heap[k]=i;return r;}
static void P(int i,float*p){float la=(90-(i/W+.5f)*180/H)*D2R,lo=((i%W+.5f)*360/W-180)*D2R;p[0]=cosf(la)*cosf(lo);p[1]=sinf(la);p[2]=cosf(la)*sinf(lo);}
static void blur(float*a,int r,int n){while(n--){for(int y=0;y<H;y++){float la=(90-(y+.5f)*180/H)*D2R;int R=r/fmaxf(.12f,cosf(la));if(R>400)R=400;double s=0;for(int k=-R;k<=R;k++)s+=a[y*W+((k+W)%W)];for(int x=0;x<W;x++){tmp[y*W+x]=s/(2*R+1);s+=a[y*W+(x+R+1)%W]-a[y*W+(x-R+W)%W];}}
 for(int x=0;x<W;x++)for(int y=0;y<H;y++){float s=0;int c=0;for(int k=-r;k<=r;k+=2){int Y=y+k;if(Y<0||Y>=H)continue;s+=tmp[Y*W+x];c++;}a[y*W+x]=s/c;}}}
int main(int n_,char**v_){const float ROUGH=n_>1?atof(v_[1]):420;FILE*g=fopen("h.f4","rb");fread(h,4,H*W,g);fclose(g);const float SEA=-1900;
 #pragma omp parallel for
 for(int i=0;i<H*W;i++){float p[3];P(i,p);float n=fbm(p[0]*38,p[1]*38,p[2]*38,5)-.5f;h[i]+=n*ROUGH;}
 for(int i=0;i<H*W;i++){f[i]=h[i];to[i]=-1;if(h[i]<SEA){dn[i]=1;push(i);}}
 while(hn){int i=pop(),x=i%W,y=i/W;ord[on++]=i;for(int b=-1;b<2;b++)for(int a=-1;a<2;a++){int Y=y+b;if((!a&&!b)||Y<0||Y>=H)continue;int j=Y*W+(x+a+W)%W;if(dn[j])continue;dn[j]=1;to[j]=i;f[j]=fmaxf(h[j],f[i]+.02f);push(j);}}
 for(int i=0;i<H*W;i++){float la=(90-(i/W+.5f)*180/H)*D2R;acc[i]=cosf(la);}
 for(int k=on-1;k>=0;k--){int i=ord[k];if(to[i]>=0)acc[to[i]]+=acc[i];}
 for(int i=0;i<H*W;i++){lake[i]=f[i]-h[i];if(h[i]<SEA)lake[i]=0;riv[i]=h[i]<SEA?0:st(420,4200,acc[i]);wet[i]=h[i]<SEA?1:lake[i]>260?.9f:riv[i]*.8f;}
 blur(wet,14,3);
 // cloud: noise pushed about by noise, wound up round storms
 float sv[26][4];for(int k=0;k<26;k++){float la=(k&1?1:-1)*(24+hs(k,3,1)*40),lo=hs(k,7,2)*360-180;sv[k][0]=cosf(la*D2R)*cosf(lo*D2R);sv[k][1]=sinf(la*D2R);sv[k][2]=cosf(la*D2R)*sinf(lo*D2R);sv[k][3]=(la>0?1:-1)*(1.8f+hs(k,1,9)*2.4f);}
 #pragma omp parallel for schedule(dynamic,16)
 for(int i=0;i<H*W;i++){float q[3];P(i,q);V p=v3(q[0],q[1],q[2]);float eye=0;for(int k=0;k<26;k++){V s=v3(sv[k][0],sv[k][1],sv[k][2]);float d=dot(p,s);if(d<.955f)continue;float r=acosf(cl(d,-1,1)),R=.10f+.09f*hs(k,2,2),e=expf(-r*r/(R*R));float a=sv[k][3]*e*(k<9?1.15f:.35f);V c=v3(s.y*p.z-s.z*p.y,s.z*p.x-s.x*p.z,s.x*p.y-s.y*p.x);p=add(add(mul(p,cosf(a)),mul(c,sinf(a))),mul(s,d*(1-cosf(a))));eye+=(k<9?.16f:.05f)*expf(-(r-R*.5f)*(r-R*.5f)/(R*R*.12f));}
  float a=fbm(p.x*2.2f+4,p.y*3+1,p.z*2.2f,4)-.5f,b=fbm(p.x*2.2f+31,p.y*3+9,p.z*2.2f+3,4)-.5f;float X=p.x+a*.55f,Y=p.y+b*.30f,Z=p.z-a*.45f;float big=fbm(X*3,Y*5.2f,Z*3,3),fine=fbm(X*11,Y*17,Z*11,6);float la=asinf(q[1])/D2R;float band=.10f*expf(-la*la/60)+.09f*expf(-(fabsf(la)-52)*(fabsf(la)-52)/200)-.10f*expf(-(fabsf(la)-24)*(fabsf(la)-24)/120);
  c1[i]=big*.56f+fine*.44f+band+eye*.5f;c2[i]=fbm(p.x*5+a*2+50,p.y*19+b*2,p.z*5+9,6);}
 g=fopen("maps.f4","wb");fwrite(h,4,H*W,g);fwrite(lake,4,H*W,g);fwrite(riv,4,H*W,g);fwrite(wet,4,H*W,g);fwrite(c1,4,H*W,g);fwrite(c2,4,H*W,g);fclose(g);puts("ok");}
