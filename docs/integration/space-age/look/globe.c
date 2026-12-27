// globe R W H: reads one line of numbers a frame (lon tilt air warm water life cloudshift t), writes rgb24.
#include "n.h"
#define MW 2048
#define MH 1024
static float M[6][MH*MW];static uint8_t img[2048*2048*3];static V base[MH*MW];
static inline float sm(const float*a,float u,float v){u=u*MW-.5f;v=cl(v*MH-.5f,0,MH-1.001f);int x=floorf(u),y=v;float s=u-x,t=v-y;x=(x%MW+MW)%MW;int X=(x+1)%MW;return mix(mix(a[y*MW+x],a[y*MW+X],s),mix(a[(y+1)*MW+x],a[(y+1)*MW+X],s),t);}
static inline V sc(const V*a,float u,float v){u=u*MW-.5f;v=cl(v*MH-.5f,0,MH-1.001f);int x=floorf(u),y=v;float s=u-x,t=v-y;x=(x%MW+MW)%MW;int X=(x+1)%MW;return vm(vm(a[y*MW+x],a[y*MW+X],s),vm(a[(y+1)*MW+x],a[(y+1)*MW+X],s),t);}
int main(int c,char**v){float R=atof(v[1]);int W=atoi(v[2]),H=atoi(v[3]);int S=c>4?atoi(v[4]):2;FILE*g=fopen("maps.f4","rb");fread(M,4,6*MH*MW,g);fclose(g);g=fopen("mars.rgb","rb");fread(img,1,2048*2048*3,g);fclose(g);
 for(int y=0;y<MH;y++)for(int x=0;x<MW;x++){float la=cl(90-(y+.5f)*180/MH,-84.5f,84.5f)*D2R;float Y=cl((.5f-logf(tanf(PI/4+la/2))/(2*PI))*2048-.5f,0,2046.9f);int b=Y;float t=Y-b;uint8_t*p=img+(b*2048+x)*3,*q=p+2048*3;V k=vm(v3(lin(p[0]/255.f),lin(p[1]/255.f),lin(p[2]/255.f)),v3(lin(q[0]/255.f),lin(q[1]/255.f),lin(q[2]/255.f)),t);base[y*MW+x]=v3(k.x*.92f,k.y*.98f+.004f,k.z*1.06f+.004f);}
 float *h=M[0],*lake=M[1],*riv=M[2],*wet=M[3],*c1=M[4],*c2=M[5];uint8_t*out=malloc(W*H*3);V*acc=malloc(sizeof(V)*W*H);
 const V sun=nrm(v3(-.62f,.34f,.71f));float lon,tilt,air,warm,wat,life,cs,T;
 while(scanf("%f %f %f %f %f %f %f %f",&lon,&tilt,&air,&warm,&wat,&life,&cs,&T)==8){
  float ct=cosf(tilt*D2R),sn=sinf(tilt*D2R),sea=wat<.12f?-9900:mix(-6900,-1900,powf(cl((wat-.12f)/.80f,0,1),.62f));
  V blue=v3(.20f,.42f,1.f),dust=v3(.85f,.50f,.28f);float bl=st(.12f,.62f,air);V tau=mul(vm(mul(dust,.10f),mul(v3(.16f,.36f,.92f),.17f),bl),powf(air,.75f)*1.0f+.03f);V sky=vm(v3(.80f,.46f,.27f),v3(.30f,.52f,1.f),bl);
  #pragma omp parallel for schedule(dynamic,8)
  for(int py=0;py<H;py++)for(int px=0;px<W;px++){V sum=v3(0,0,0);for(int q=0;q<S*S;q++){float x=(px+(q%S+.5f)/S-W*.5f)/R,y=-(py+(q/S+.5f)/S-H*.5f)/R,r2=x*x+y*y;V o=v3(0,0,0);
   if(r2<1){float z=sqrtf(1-r2);V n=v3(x,y,z);float y1=y*ct+z*sn,z1=-y*sn+z*ct;float la=asinf(cl(y1,-1,1)),lo=atan2f(x,z1)+lon*D2R;float u=lo/(2*PI)+.5f,w=.5f-la/PI;u-=floorf(u);float lad=la/D2R,cl_=fmaxf(.08f,cosf(la));V wp=v3(cosf(la)*cosf(lo),y1,cosf(la)*sinf(lo));
     float hh=sm(h,u,w),e=1.f/MW;float dx=(sm(h,u+e/cl_,w)-sm(h,u-e/cl_,w)),dy=(sm(h,u,w-2*e)-sm(h,u,w+2*e));float n1=fbm(wp.x*60,wp.y*60,wp.z*60,4),n2=fbm(wp.x*14+9,wp.y*14,wp.z*14+2,4);
     float lk=sm(lake,u,w),rv=sm(riv,u,w),ws=sm(wet,u,w);int isSea=hh<sea;float lkOn=st(.30f,.65f,wat);int isLake=!isSea&&lk>mix(1700,430,lkOn)&&lkOn>.02f;
     float temp=mix(-52,15,warm)+30*(cosf(la)*cosf(la)-.45f)-(isSea?0:fmaxf(0,(hh+2000)/1000))*3.4f*st(.1f,.8f,air)+(n2-.5f)*9;
     V col;float ex=5.5f,shine=0;
     // the ground, and how it comes to life
     {col=sc(base,u,w);float moist=cl(ws*1.5f+.22f*(n2-.5f)*2+.10f*wat,0,1);col=mul(col,mix(1,.66f,st(.25f,.8f,moist)*st(.2f,.6f,wat)));
      float ok=st(-7,6,temp)*st(.05f,.42f,moist+life*.33f+(n1-.5f)*.35f)*st(9000,3500,hh);float grow=st(0,1,life*1.45f+(n2-.5f)*.55f-(1-moist)*.95f)*ok;
      V moss=hex(0x85703f),grass=mul(vm(hex(0x8c8a4c),hex(0x6f8443),n2),1),forest=hex(0x37562f),jung=hex(0x28482a);V gcol=vm(moss,grass,st(.12f,.45f,grow+(n1-.5f)*.3f));gcol=vm(gcol,vm(forest,jung,st(14,26,temp)),st(.42f,.80f,grow*mix(.7f,1.15f,moist)+(n1-.5f)*.55f));col=vm(col,mul(gcol,.75f+.5f*n1),st(0,.42f,grow));
      if(rv>0&&lkOn>0)col=vm(col,v3(.03f,.11f,.15f),st(.10f,.6f,rv)*lkOn*.85f*st(-10,-2,temp));
      float snow=st(-9,-20,temp+(n1-.5f)*14+(n2-.5f)*10)*st(.10f,.32f,air)*st(.08f,.30f,wat)*mix(.65f,1,st(-14,-26,temp));col=vm(col,v3(.84f,.89f,.94f),snow*.94f);}
     if(isSea||isLake){float d=isSea?sea-hh:lk;V deep=hex(0x062a4e),mid=hex(0x0f5478),shal=hex(0x3c9a9e);V wc=vm(vm(shal,mid,st(20,520,d)),deep,st(420,2600,d));wc=mul(wc,.86f+.28f*n2);float ice=st(-5,-13,temp+(n1-.5f)*13);col=vm(wc,vm(v3(.62f,.76f,.84f),v3(.88f,.92f,.95f),n1),ice);shine=1-ice;ex=.12f+ice*.8f;}
     else if(hh<sea+110&&wat>.15f)col=vm(col,hex(0xc9b083),.55f*(1-(hh-sea)/110));
     {float cap=mix(80.5f,84.5f,warm)+ (n2-.5f)*7;float k=st(cap,cap+1.6f,fabsf(lad));if(k>0){col=vm(col,v3(.88f,.91f,.94f),k*(1-.9f*st(.55f,.95f,warm)));}}
     V nn;{float kx=dx/(2*6700.f)*ex*.5f,ky=dy/(2*6700.f)*ex*.5f;/* east, north on the turned globe */V ea=v3(cosf(lo-lon*D2R),0,-sinf(lo-lon*D2R));V no0=v3(-sinf(la)*sinf(lo-lon*D2R),cosf(la),-sinf(la)*cosf(lo-lon*D2R));V no=v3(no0.x,no0.y*ct-no0.z*sn,no0.y*sn+no0.z*ct);V e2=v3(ea.x,-ea.z*sn,ea.z*ct);nn=nrm(add(n,add(mul(e2,-kx),mul(no,-ky))));}
     float mu=dot(n,sun),ml=dot(nn,sun);
     // cloud, and its shadow
     float cover=st(.10f,.85f,air)*st(.05f,.55f,wat),cu=u+cs;float th=mix(.80f,.535f,cover);float cd=sm(c1,cu,w),k1=st(th,th+.13f,cd)*mix(.55f,.97f,cover);float k2=st(.60f,.80f,sm(c2,u+cs*1.6f+.3f,w))*.40f*st(.10f,.5f,air);float shd=st(th,th+.13f,sm(c1,cu-.0035f/cl_,w-.0025f))*.55f*cover;
     float dl=st(-.06f,.28f,mu);V tr=v3(expf(-tau.x*1.0f/(fmaxf(mu,0)+.10f)),expf(-tau.y*1.0f/(fmaxf(mu,0)+.10f)),expf(-tau.z*1.0f/(fmaxf(mu,0)+.10f)));V li=mul(tr,1.25f);
     o=had(col,add(mul(li,fmaxf(0,ml)*st(-.05f,.1f,mu)*(1-shd)),mul(sky,(.012f+.055f*air)*dl)));
     if(shine>0){V hv=nrm(add(sun,v3(0,0,1)));V wn=nrm(add(n,v3((n1-.5f)*.05f,(n2-.5f)*.05f,0)));float s=powf(fmaxf(0,dot(wn,hv)),260)*.85f+powf(fmaxf(0,dot(wn,hv)),26)*.05f;o=add(o,mul(li,s*shine*(1-shd)*(1-k1)*st(0,.15f,mu)));float fr=powf(1-z,4)*.12f;o=add(o,mul(sky,fr*dl*shine*air));}
     V cw=mul(li,.80f*st(-.10f,.75f,mu+(cd-.62f)*.8f)*mix(.72f,1,st(th,th+.3f,cd)));cw=add(cw,mul(sky,.06f*dl));o=vm(o,cw,k1);o=vm(o,cw,k2*(1-k1));
     // lights after dark
     float dark=st(.10f,-.10f,mu);if(dark>0){float coast=isSea||isLake?0:st(.15f,.5f,ws)*st(5200,1200,hh);float sp=fbm(wp.x*26+3,wp.y*26,wp.z*26,3),f=hs(floorf(wp.x*620),floorf(wp.y*620),floorf(wp.z*620));float ci=coast*st(.60f,.70f,sp+life*.17f-.02f)*(f>.55f?1:.12f)*st(.05f,.8f,life);o=add(o,mul(v3(1,.62f,.26f),ci*dark*.85f*(1-k1*.8f)));}
     // the air over it
     float pv=1/(z+.11f)-.55f;V ti=mix(0,1,1)>0?vm(tau,v3(tau.y*.9f,tau.y,tau.z*.62f),bl):tau;V ab=v3(1-expf(-ti.x*pv*.40f),1-expf(-ti.y*pv*.40f),1-expf(-ti.z*pv*.40f));V sl=vm(v3(1.25f,.42f,.16f),v3(1.1f,1.1f,1.1f),st(-.06f,.34f,mu));o=add(had(o,v3(1-ab.x,1-ab.y,1-ab.z)),had(had(ab,vm(sky,v3(.62f,.78f,1),.55f*bl)),mul(sl,st(-.18f,.50f,mu)*.85f)));
     float eg=(1-sqrtf(r2))*R;if(eg<1)o=mul(o,cl(eg+.2f,0,1));
   }else{float r=sqrtf(r2),hgt=r-1;if(hgt<.13f){float mu=(x*sun.x+y*sun.y)/r;float d=expf(-hgt/.0085f)*.9f+expf(-hgt/.022f)*.10f;V ab=v3(1-expf(-tau.x*8*d),1-expf(-tau.y*8*d),1-expf(-tau.z*8*d));V sl=vm(v3(1.25f,.42f,.16f),v3(1.1f,1.1f,1.1f),st(-.30f,.10f,mu));o=mul(had(had(ab,sky),sl),st(-.45f,.45f,mu)*.95f);}
     float ss=hs(px*3+q/9,py*7,5);if(ss>.9987f)o=add(o,mul(v3(.7f,.8f,1),(ss-.9987f)*260*hs(px,py,1)));}
   sum=add(sum,v3(tone(o.x),tone(o.y),tone(o.z)));}
   sum=mul(sum,1.f/(S*S));uint8_t*p=out+(py*W+px)*3;float dt=(hs(px,py,77)-.5f)/255;p[0]=cl(sum.x+7/255.f*(1-sum.x)+dt,0,1)*255;p[1]=cl(sum.y+9/255.f*(1-sum.y)+dt,0,1)*255;p[2]=cl(sum.z+12/255.f*(1-sum.z)+dt,0,1)*255;}
  fwrite(out,3,W*H,stdout);fflush(stdout);}
}
