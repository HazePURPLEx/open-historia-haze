// The land round one colony, seen from a height: relief, water, plants and the city itself, all one height field, marched ray by ray.
// ground W H SS: a line a frame (air warm water life city t sunturn), writes rgb24.
#include "n.h"
#define N 2304
#define SZ 26.f
static float hb[N*N],ht[N*N],mx[N*N];static uint8_t id[N*N];static float n1a[N*N],n2a[N*N],n3a[N*N],bh1[N*N];static uint8_t bm[N*N];static float need[N*N];
#define CC 24
#define CN (N/CC)
static float co[CN*CN],cd[CN*CN];
typedef struct{float x,z,r;int k;float seed;}Tr;
static float land(float x,float z){ // hills behind, a basin to the right and in front where the water will come, craters
 float w=fbm(x*.30f+3,z*.30f+8,1,4)-.5f;float h=(fbm(x*.26f+w+11,z*.26f+4+w,2,8)-.5f)*1.9f+.12f;float back=st(3.6f,9.5f,z+1.3f*sinf(x*.42f+1)-.10f*fabsf(x));float rd=1-fabsf(2*fbm(x*.30f+20,z*.30f+2,3,8)-1);h+=2.7f*back*(.22f+1.05f*powf(rd,3.f));
 float b=st(4.2f,8.2f,x*.92f-z*.42f+w*3.0f);h-=1.75f*b;h-=1.05f*expf(-powf((z+7.0f+.9f*sinf(x*.45f+.6f)+w*1.5f)/1.25f,2))*st(-9,1,x);
 float cr[7][3]={{-7.2f,3.6f,1.25f},{-7.0f,-3.4f,.9f},{1.2f,-5.7f,.55f},{-4.4f,6.6f,.8f},{6.8f,6.4f,1.1f},{-10.f,.2f,1.f},{-4.2f,-6.6f,.6f}};for(int k=0;k<7;k++){float d=hypotf(x-cr[k][0],z-cr[k][1])/cr[k][2];d+=(fbm(x*1.5f,z*1.5f,k,3)-.5f)*.35f;h+=.36f*cr[k][2]*(expf(-(d-1)*(d-1)*10)*1.f-1.35f*expf(-d*d*2.4f));}
 float r=hypotf(x+.55f,(z+.15f)*1.04f)+(fbm(x*.9f,z*.9f,4,3)-.5f)*.9f;float f=st(6.1f,4.35f,r);return mix(h,.12f+.07f*(fbm(x,z,9,4)-.5f),f);}
#define HS .80f
static int hexOf(float x,float z,int*Q,int*K,float*lx,float*lz){x+=.55f;z+=.15f;z=-z;float q=x/(1.5f*HS),k=z/(1.7320508f*HS)-q/2;float s=-q-k;int a=roundf(q),b=roundf(k),c=roundf(s);float da=fabsf(a-q),db=fabsf(b-k),dc=fabsf(c-s);if(da>db&&da>dc)a=-b-c;else if(db>dc)b=-a-c;*Q=a;*K=b;*lx=x-1.5f*HS*a;*lz=-(z-1.7320508f*HS*(b+a/2.f));return abs(a)<4&&abs(b)<4&&abs(a+b)<4;}
// what stands in each plot, as in the picture he has seen
static char what(int q,int k){static const char*P[]={"0,0T","1,0T","0,-1P","-1,0T","0,1H","1,-1T","-1,1L","2,-1H","2,-2P","2,0P","-2,0W","-2,1W","-3,1M","-3,2M","-3,0E","-2,-1E","-3,3A","-2,2A","-1,2Y","0,2O","1,1H","1,-2D","0,-2H","0,-3F","1,-3F","2,-3F","3,-3F","-1,-1R","3,-2H","3,-1H","-1,-2L"};for(int i=0;i<31;i++){int a,b;char c;sscanf(P[i],"%d,%d%c",&a,&b,&c);if(a==q&&b==k)return c;}return 0;}
static int order(int q,int k){return (abs(q)+abs(k)+abs(q+k))/2;}
// height of what is built at a spot in a plot, and what it is made of: 1 white, 2 stone, 3 dark, 4 glass, 5 pavement, 6 crop, 7 pool, 8 panel, 9 park, 10 pit, 11 tower glass
static float build(char c,float x,float z,int q,int k,float g,int*m){float h=0;*m=5;x/=HS;z/=HS;
 #define BOX(cx,cz,w,d,hh,mm) if(fabsf(x-(cx))<(w)&&fabsf(z-(cz))<(d)&&(hh)>h){h=(hh);*m=mm;}
 #define CYL(cx,cz,r,hh,mm) if(hypotf(x-(cx),z-(cz))<(r)&&(hh)>h){h=(hh);*m=mm;}
 if(c=='T'||c=='H'){int n=c=='T'?4:5;float s=1.36f/n;int ix=floorf((x+.68f)/s),iz=floorf((z+.68f)/s);if(ix>=0&&iz>=0&&ix<n&&iz<n){float a=hs(ix+q*17,iz+k*31,3),b=hs(ix+q*7,iz+k*13,8);float X=(ix+.5f)*s-.68f,Z=(iz+.5f)*s-.68f;if(hypotf(X,Z)<.74f&&a>.10f){float hh=c=='T'?.42f+1.05f*b*b*st(.9f,.0f,hypotf(X,Z))+.30f*b:.16f+.22f*b;BOX(X,Z,s*.33f,s*(.27f+.08f*a),hh,c=='T'?(b>.45f?11:1):(a>.5f?1:2));if(c=='T'&&b>.5f)BOX(X,Z,s*.17f,s*.17f,hh+.12f,1);}}}
 else if(c=='P'){*m=9;h=.01f;if(hypotf(x-.2f,(z+.1f)*1.5f)<.27f){*m=7;h=-.01f;}}
 else if(c=='F'){if(fabsf(x)<.66f&&fabsf(z)<.60f){*m=6;h=.03f+.012f*sinf(z*70);}CYL(.72f,.1f,.10f,.32f,1);}
 else if(c=='R'){if(hypotf(x,z)<.52f){h=.02f;*m=7;}else if(hypotf(x,z)<.58f){h=.08f;*m=1;}CYL(-.60f,.42f,.13f,.42f,1);CYL(.60f,.42f,.13f,.42f,1);}
 else if(c=='E'){float X=x+.68f,Z=z+.62f;int iz=floorf(Z/.25f);float fz=Z-iz*.25f;int ix=floorf(X/.35f);float fx=X-ix*.35f;if(X>0&&X<1.38f&&Z>0&&Z<1.25f&&fz<.17f&&fx<.31f){h=.05f+fz*.55f;*m=8;}}
 else if(c=='M'){float d=hypotf(x,z);if(d<.70f){h=-.34f*floorf((.70f-d)/.14f)/4.f*1.2f;*m=10;}BOX(.62f,.40f,.09f,.09f,.55f,3);}
 else if(c=='W'){BOX(-.20f,-.05f,.40f,.30f,.20f,3);BOX(.42f,.05f,.18f,.38f,.32f,2);CYL(-.35f,.42f,.085f,.80f,1);CYL(-.08f,.46f,.085f,.92f,1);float t=fmodf(fabsf(x+10),.16f);if(*m==3&&t<.05f)h+=.03f;}
 else if(c=='L'){BOX(-.25f,-.1f,.30f,.24f,.24f,1);float d=hypotf(x-.32f,z-.12f);if(d<.30f){float v=.10f+sqrtf(.09f-d*d);if(v>h){h=v;*m=1;}}CYL(-.3f,.46f,.10f,.34f,2);}
 else if(c=='A'){for(int i=0;i<2;i++){float d=hypotf(x-(i?.33f:-.33f),z-.05f);float R=.27f-.0f;if(d<R&&d>.0f){float v=d>.19f?.62f:.50f;if(v>h){h=v;*m=1;}}}BOX(0,-.45f,.5f,.10f,.14f,3);}
 else if(c=='Y'){BOX(0,0,.60f,.16f,.10f,3);float d=fabsf(z)/.13f+powf(fabsf(x)/.58f,2.4f);if(d<1){float v=.16f+.17f*(1-d);if(v>h){h=v;*m=1;}}BOX(-.45f,.36f,.05f,.05f,.62f,2);BOX(.45f,.36f,.05f,.05f,.62f,2);}
 else if(c=='O'){float d=hypotf(x,z);if(d<.70f){h=.03f;*m=3;}if(d>.50f&&d<.56f){h=.035f;*m=12;}float e=fabsf(z)/.17f+powf(fabsf(x-.02f)/.46f,3.f);if(e<1){float v=.10f+.20f*sqrtf(1-e);if(v>h){h=v;*m=1;}}}
 else if(c=='D'){float d=hypotf(x,z);if(d<.62f){h=.05f+sqrtf(.385f-d*d)*.85f;*m=4;}}
 return h*HS*(h>0?g:1);}
static float bil(const float*a,float x,float z){float u=(x/SZ+.5f)*N-.5f,v=(z/SZ+.5f)*N-.5f;u=cl(u,0,N-1.01f);v=cl(v,0,N-1.01f);int i=u,j=v;float s=u-i,t=v-j;return mix(mix(a[j*N+i],a[j*N+i+1],s),mix(a[(j+1)*N+i],a[(j+1)*N+i+1],s),t);}
static char whatC[49];
int main(int c,char**v){for(int q=-3;q<4;q++)for(int k=-3;k<4;k++)whatC[(q+3)*7+k+3]=abs(q+k)>3?0:what(q,k);int W=atoi(v[1]),H=atoi(v[2]),S=atoi(v[3]);

 #pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<N;j++)for(int i=0;i<N;i++){int o=j*N+i;float x=((i+.5f)/N-.5f)*SZ,z=((j+.5f)/N-.5f)*SZ;hb[o]=land(x,z)+(fbm(x*7,z*7,3,4)-.5f)*.035f;n1a[o]=fbm(x*3+5,z*3,3,5);n2a[o]=fbm(x*17,z*17,1,4);n3a[o]=fbm(x*.8f+9,z*.8f,7,4);int q,k;float lx,lz;need[o]=99;if(hexOf(x,z,&q,&k,&lx,&lz)){char w=what(q,k);if(w){need[o]=order(q,k)*.24f+hs(q+9,k+9,4)*.14f;if(!order(q,k))need[o]=0;int m;bh1[o]=build(w,lx,lz,q,k,1,&m);bm[o]=m;}}}
 const float G=.150f;const int TN=(int)(SZ/G)+2;Tr*tr=malloc(sizeof(Tr)*TN*TN);float*tc=malloc(4*TN*TN),*tg=malloc(4*TN*TN);
 for(int Z=0;Z<TN;Z++)for(int X=0;X<TN;X++){int k=Z*TN+X;float x=(X+.5f+(hs(X,Z,1)-.5f)*.75f)*G-SZ/2,z=(Z+.5f+(hs(X,Z,2)-.5f)*.75f)*G-SZ/2;tr[k].x=x;tr[k].z=z;tr[k].r=G*(.36f+.27f*hs(X,Z,4));tr[k].seed=hs(X,Z,3);int i=cl((x/SZ+.5f)*N,0,N-1),j=cl((z/SZ+.5f)*N,0,N-1);tg[k]=hb[j*N+i];tc[k]=fbm(x*.6f+4,z*.6f+9,5,4);int q,h;float l1,l2;char w=0;if(hexOf(x,z,&q,&h,&l1,&l2)){w=what(q,h);}tr[k].k=w=='P'?((hypotf(l1/HS,l2/HS)>.78f||hypotf(l1/HS-.2f,(l2/HS+.1f)*1.5f)<.34f)?0:2):w?0:1;}
 uint8_t*out=malloc(W*H*3);float air,warm,wat,life,city,T,yw;
 while(scanf("%f %f %f %f %f %f %f",&air,&warm,&wat,&life,&city,&T,&yw)==7){
  float sea=wat<.10f?-9:mix(-2.6f,-.30f,powf(st(.08f,.95f,wat),.52f));float tall=mix(.36f,1,st(.84f,1.f,air));
  #pragma omp parallel for schedule(dynamic,8)
  for(int j=0;j<N;j++)for(int i=0;i<N;i++){int o=j*N+i;float x=((i+.5f)/N-.5f)*SZ,z=((j+.5f)/N-.5f)*SZ;float h=hb[o];int m=0;float g=st(need[o],need[o]+.16f,city);if(g>0&&need[o]<9){m=bm[o];if(m==9&&g<.6f)m=5;h=mix(hb[o],.14f,fminf(1,g*4))+bh1[o]*(bh1[o]>0?g*(m==1||m==2||m==11?tall:1):1);}
   if(m==0||m==9){int gx=floorf((x+SZ/2)/G),gz=floorf((z+SZ/2)/G);for(int a=-1;a<2;a++)for(int e=-1;e<2;e++){int X=gx+a,Z=gz+e;if(X<0||Z<0||X>=TN||Z>=TN)continue;int k=Z*TN+X;Tr*t=tr+k;if(t->k!=(m==9?2:1))continue;float gr;if(m==9)gr=st(.7f,1,g);else{if(tg[k]<sea+.05f)continue;float dn=st(.46f,1.02f,life+(tc[k]-.5f)*1.7f-.15f*(tg[k]-sea)+.04f)*st(2.6f,1.7f,tg[k]);if(t->seed>dn*.94f)continue;gr=st(0,.22f,dn*.94f-t->seed+.03f);}float r=t->r*(m==9?1.05f:mix(.45f,1,gr));float d=hypotf(x-t->x,z-t->z);if(d<r){float hh=(m==9?.14f:tg[k])+r*(1.15f+.9f*hs(X,Z,5))*powf(1-(d/r)*(d/r),.55f)+(hs(i/2,j/2,6)-.5f)*.026f;if(hh>h){h=hh;m=hs(X,Z,7)>.35f?13:14;break;}}}}
   ht[o]=h;id[o]=m;}
  #pragma omp parallel for
  for(int j=0;j<CN;j++)for(int i=0;i<CN;i++){float m=-9;for(int b=0;b<CC;b++)for(int a=0;a<CC;a++)m=fmaxf(m,ht[(j*CC+b)*N+i*CC+a]);co[j*CN+i]=m;}
  for(int j=0;j<CN;j++)for(int i=0;i<CN;i++){float m=-9;for(int b=-1;b<2;b++)for(int a=-1;a<2;a++){int J=j+b,I=i+a;if(I>=0&&J>=0&&I<CN&&J<CN)m=fmaxf(m,co[J*CN+I]);}cd[j*CN+i]=m+.01f;}
  const float CELL=SZ/CN*.96f;
  // the light, swept from the west
  float az=(143)*D2R,el=(37)*D2R;V L=v3(cosf(az)*cosf(el),sinf(el),-sinf(az)*cosf(el));
  // camera: long lens from the south, high
  float pit=38*D2R,yaw=yw*D2R;V f=v3(sinf(yaw)*cosf(pit),-sinf(pit),cosf(yaw)*cosf(pit));V r=v3(cosf(yaw),0,-sinf(yaw));V u=v3(f.y*r.z-f.z*r.y,f.z*r.x-f.x*r.z,f.x*r.y-f.y*r.x);if(u.y<0)u=mul(u,-1);V eye=add(v3(.25f,.1f,.42f),mul(f,-21));float fl=2.72f;
  float bl=st(.12f,.62f,air);V sky=vm(v3(.78f,.47f,.28f),v3(.34f,.56f,1),bl);V haze=vm(v3(.56f,.31f,.18f),v3(.44f,.62f,.86f),bl);V sunc=vm(v3(1.45f,1.12f,.86f),v3(1.75f,1.56f,1.26f),bl);
  #pragma omp parallel for schedule(dynamic,6)
  for(int py=0;py<H;py++)for(int px=0;px<W;px++){V sum=v3(0,0,0);for(int s=0;s<S*S;s++){float X=((px+(s%S+.5f)/S)-W*.5f)/(W*.5f),Y=-((py+(s/S+.5f)/S)-H*.5f)/(W*.5f);V d=nrm(add(add(mul(f,fl),mul(r,X)),mul(u,Y)));
   float t=(4.6f-eye.y)/d.y;if(t<0)t=0;V p=add(eye,mul(d,t));int hit=0,water=0;float pt=t;const float hz=sqrtf(d.x*d.x+d.z*d.z);for(int n=0;n<700;n++){if(p.y<sea){float a=(sea-eye.y)/d.y;V m=add(eye,mul(d,a));if(bil(ht,m.x,m.z)<sea){t=a;water=hit=1;break;}}int I=cl((p.x/SZ+.5f)*CN,0,CN-1),J=cl((p.z/SZ+.5f)*CN,0,CN-1);float mh=fmaxf(cd[J*CN+I],sea);if(p.y>mh+.004f){pt=t;t+=fmaxf(.006f,fminf((p.y-mh)/(-d.y),CELL/hz));p=add(eye,mul(d,t));if(p.z>SZ*.49f||fabsf(p.x)>SZ*.7f)break;continue;}float hh=bil(ht,p.x,p.z);if(p.y<hh){float a=pt,b=t;for(int e=0;e<7;e++){float g=(a+b)/2;V m=add(eye,mul(d,g));if(m.y<bil(ht,m.x,m.z))b=g;else a=g;}t=b;hit=1;break;}pt=t;t+=fmaxf(.0065f,fminf((p.y-hh)*.30f,.09f));p=add(eye,mul(d,t));}
   p=add(eye,mul(d,t));int i=cl((p.x/SZ+.5f)*N,1,N-2),j=cl((p.z/SZ+.5f)*N,1,N-2),o=j*N+i;float e=SZ/N;V nn;int m=id[o];float bump=.0f;
   {float q=m>=1&&m<13&&m!=6?1.f:1.5f;nn=nrm(v3(-(bil(ht,p.x+e*q,p.z)-bil(ht,p.x-e*q,p.z))/(2*e*q),1,-(bil(ht,p.x,p.z+e*q)-bil(ht,p.x,p.z-e*q))/(2*e*q)));}
   float n1=bil(n1a,p.x,p.z),n2=bil(n2a,p.x,p.z),n3_=bil(n3a,p.x,p.z);float gh=hb[o];float wetn=st(1.5f,-.1f,gh-sea-(n3_-.5f)*1.6f);float temp=mix(-40,16,warm)-(gh>.6f?(gh-.6f)*7:0);
   V col;float rough=1,wall=nn.y<.55f;
   if(m==0||m==9){V red=vm(hex(0x9c4a28),hex(0xc67a48),n1);red=vm(red,hex(0x5a3226),st(.52f,.75f,n3_)*.6f);red=mul(red,.72f+.56f*n2);float slope=st(.93f,.72f,nn.y);red=vm(red,mul(hex(0x6e4433),.7f+.6f*n2),slope*.75f);
     red=mul(red,mix(1,.62f,wetn*st(.10f,.4f,wat)));float gr=st(.0f,.46f,life*1.35f+(n1-.5f)*.55f+(n3_-.5f)*.5f-(1-wetn)*.52f)*st(-6,4,temp)*(1-slope*.75f);if(m==9)gr=1;V gc=vm(hex(0x77713a),vm(hex(0x858b48),hex(0x55753a),n1*1.2f-.1f),st(.1f,.55f,gr));gc=mul(gc,.72f+.55f*n2);col=vm(red,gc,gr);
     float sh=gh-sea;if(wat>.12f&&sh<.07f&&m==0)col=vm(col,mul(hex(0xd8c08e),.8f+.4f*n2),st(.075f,.03f,sh+(n1-.5f)*.05f));
     float sn=st(-9,-19,temp+(n1-.5f)*12+(n3_-.5f)*8+(nn.y<.8f?6:0))*st(.10f,.28f,air)*st(.06f,.22f,wat);col=vm(col,v3(.86f,.90f,.95f),sn);}
   else if(m==13)col=mul(vm(hex(0x3d6330),hex(0x5c7f3c),hs(p.x/.2f,p.z/.2f,3)),.62f+.75f*n2);else if(m==14)col=mul(hex(0x2b4f30),.62f+.75f*n2);
   else{switch(m){case 1:col=hex(0xe6e6e2);break;case 2:col=hex(0xcdb08a);break;case 3:col=hex(0x59626b);break;case 4:col=hex(0x9cc4c4);rough=.2f;break;case 6:{int R=floorf(p.z/.09f);col=mul(vm(hex(0x5c8a34),hex(0xb9ab45),hs(R/2,floorf(p.x/1.2f),2)),.8f+.4f*n2);break;}case 7:col=hex(0x2b8390);rough=.1f;break;case 8:col=hex(0x173a6b);rough=.25f;break;case 10:col=mul(hex(0x7c4128),.7f+.5f*n2);break;case 11:col=hex(0xa9c0cb);rough=.35f;break;case 12:col=hex(0xe0ac4e);break;default:{col=mul(hex(0xa58d74),.82f+.3f*n2);int q,k;float lx,lz;hexOf(p.x,p.z,&q,&k,&lx,&lz);float ax=fabsf(lx),az2=fabsf(lz);float ed=fmaxf(az2,ax*.8660254f+az2*.5f)/(HS*.8660254f);col=vm(col,hex(0x4c4844),st(.90f,.93f,ed));if(ed>.985f)col=hex(0xc9b088);}}
     if(wall&&(m==1||m==2||m==11||m==3)&&p.y>.17f){float a=fabsf(nn.x)>fabsf(nn.z)?p.z:p.x;float fy=(p.y-.12f)/.062f,fx=a/.052f;fy-=floorf(fy);int ix=floorf(fx);fx-=floorf(fx);if(fx>.24f&&fx<.78f&&fy>.25f&&fy<.74f)col=vm(col,hs(ix,floorf((p.y-.12f)/.062f),j/40)>.80f?hex(0xffdf9c):hex(0x2c3d4a),m==11?.85f:.72f);}
   }
   // shade
   float shd=1;{V a=add(p,mul(nn,.012f));if(water)a.y=sea+.004f;float k=.02f;for(int n=0;n<90;n++){V b=add(a,mul(L,k));if(b.y>4.6f||fabsf(b.x)>SZ/2||fabsf(b.z)>SZ/2)break;float mh=cd[(int)cl((b.z/SZ+.5f)*CN,0,CN-1)*CN+(int)cl((b.x/SZ+.5f)*CN,0,CN-1)];if(b.y>mh){k+=fmaxf(.03f,fminf((b.y-mh)*.9f+.02f,CELL));shd=fminf(shd,(b.y-mh+.05f)/(k*.035f));continue;}float g=b.y-bil(ht,b.x,b.z);if(g<0){shd=0;break;}shd=fminf(shd,g/(k*.035f)+.0f);k+=fmaxf(.016f,fminf(g*.5f,.2f));}shd=cl(shd,0,1);}
   float ao=1;{float s0=0;for(int n=1;n<=4;n++){float R=.05f*n*n;for(int a=0;a<6;a++){float an=a*1.0472f+n;s0+=cl((bil(ht,p.x+R*cosf(an),p.z+R*sinf(an))-p.y)/R,0,1.4f);}}ao=1/(1+s0*.115f);}
   float cloudS=1-.42f*st(.56f,.72f,fbm(p.x*.28f+T*.55f+3,p.z*.36f+1,2,5))*st(.25f,.7f,air)*st(.1f,.5f,wat);shd*=cloudS;
   V o2;if(water){float dep=sea-hb[o];float rp=fbm(p.x*9+T*2,p.z*15-T,T*1.4f,3)-.5f,rq=fbm(p.x*11,p.z*17+T*2,4+T,3)-.5f;V wn=nrm(v3(rp*.16f,1,rq*.16f));V deep=hex(0x0b3f63),sha=hex(0x3fa3a0);V wc=vm(sha,deep,st(.02f,.85f,dep));wc=vm(vm(col,sha,.45f),wc,st(0,.16f,dep));float ice=st(-4,-12,mix(-40,16,warm)+(n1-.5f)*12);wc=vm(wc,v3(.80f,.88f,.93f),ice);float fo=st(.020f,.0f,dep+(rp)*.02f)*(1-ice);wc=vm(wc,v3(.9f,.94f,.95f),fo*.6f);o2=had(wc,add(mul(sunc,L.y*shd*.9f),mul(sky,.30f)));V hv=nrm(add(L,mul(d,-1)));float sp=powf(fmaxf(0,dot(wn,hv)),90)*1.0f;float fr=.03f+.5f*powf(1-fmaxf(0,-dot(d,wn)),5);o2=add(o2,mul(sunc,sp*shd*(1-ice)));o2=vm(o2,mul(sky,.95f),fr*(1-ice));}
   else{float df=fmaxf(0,dot(nn,L));o2=had(col,add(mul(sunc,df*shd),mul(add(mul(sky,.34f*(.55f+.45f*nn.y)),v3(.06f,.045f,.035f)),ao)));if(rough<1){V hv=nrm(add(L,mul(d,-1)));V n4=m==4?nn:nn;o2=add(o2,mul(sunc,powf(fmaxf(0,dot(n4,hv)),60)*.7f*shd*(1-rough)));o2=vm(o2,mul(sky,.9f),(1-rough)*.22f);}}
   float dist=st(20,36,t);o2=vm(o2,haze,dist*mix(.30f,.42f,air));if(!hit)o2=haze;
   {float gl=1-st(.84f,.97f,air);if(gl>0)for(int q=-3;q<4;q++)for(int k=-3;k<4;k++){if(abs(q+k)>3)continue;char w=whatC[(q+3)*7+k+3];if(!(w=='T'||w=='H'||w=='P'||w=='F'))continue;float nd=order(q,k)?order(q,k)*.24f+hs(q+9,k+9,4)*.14f:0;float g=st(nd,nd+.12f,city);if(g<=0)continue;float cx=1.5f*HS*q-.55f,cz=-1.7320508f*HS*(k+q/2.f)-.15f;const float A=HS*.80f*g,B=HS*.66f*g;V e=v3((eye.x-cx)/A,(eye.y-.13f)/B,(eye.z-cz)/A),D=v3(d.x/A,d.y/B,d.z/A);float aa=dot(D,D),bb=dot(e,D),cc=dot(e,e)-1,ds=bb*bb-aa*cc;if(ds<=0)continue;float tt=(-bb-sqrtf(ds))/aa;if(tt>t+.02f||tt<0)continue;V m=add(e,mul(D,tt));if(m.y<0)continue;V no=nrm(v3(m.x/A,m.y/B,m.z/A));float fr=.05f+.75f*powf(1-fabsf(dot(no,d)),2.6f);float an=atan2f(m.z,m.x)/(PI/6),el2=asinf(cl(m.y,0,1))/(PI/7);an-=floorf(an+.5f);el2-=floorf(el2+.5f);float rib=fmaxf(st(.050f,.02f,fabsf(an)*sqrtf(1-m.y*m.y)),st(.045f,.02f,fabsf(el2)));V hv=nrm(add(L,mul(d,-1)));float sp=powf(fmaxf(0,dot(no,hv)),900)*2.6f;V gc=vm(mul(sky,.75f),v3(.75f,.86f,.88f),.45f);o2=vm(o2,gc,(fr*.62f+.06f)*gl);o2=vm(o2,v3(.78f,.82f,.84f),rib*.42f*gl);o2=add(o2,mul(sunc,sp*gl));}}
   sum=add(sum,v3(tone(o2.x*1.12f),tone(o2.y*1.12f),tone(o2.z*1.12f)));}
   sum=mul(sum,1.f/(S*S));uint8_t*q=out+(py*W+px)*3;float dt=(hs(px,py,77)-.5f)/255;q[0]=cl(sum.x+dt,0,1)*255;q[1]=cl(sum.y+dt,0,1)*255;q[2]=cl(sum.z+dt,0,1)*255;}
  fwrite(out,3,W*H,stdout);fflush(stdout);}
}
