// A small studio renderer for looking at hair cards: many jittered passes are averaged, so edges, see-through locks and shadows come out soft.
// gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC render.c -o render.so -lm
#include <math.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <omp.h>
typedef float f; typedef struct{f x,y,z;}v3;
static inline v3 V(f x,f y,f z){v3 a={x,y,z};return a;}
static inline v3 add(v3 a,v3 b){return V(a.x+b.x,a.y+b.y,a.z+b.z);} static inline v3 sub(v3 a,v3 b){return V(a.x-b.x,a.y-b.y,a.z-b.z);} static inline v3 mul(v3 a,f s){return V(a.x*s,a.y*s,a.z*s);} static inline v3 mulv(v3 a,v3 b){return V(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline f dot(v3 a,v3 b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline v3 cross(v3 a,v3 b){return V(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);} static inline v3 nrm(v3 a){return mul(a,1.f/sqrtf(dot(a,a)+1e-20f));}
static inline f cl(f x,f a,f b){return x<a?a:x>b?b:x;} static inline f sst(f a,f b,f x){f t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t);} static inline f mx(f a,f b){return a>b?a:b;} static inline f mn(f a,f b){return a<b?a:b;}
static inline uint32_t hs(uint32_t x){x^=x>>16;x*=0x7feb352d;x^=x>>15;x*=0x846ca68b;x^=x>>16;return x;} static inline f rnd(uint32_t x){return (hs(x)>>8)*(1.f/16777216.f);}
typedef struct{int nv,nf;const f*V,*N,*T,*uv,*ex;const int*F;}Mesh; // ex: depth, rand, loose, kind
static uint8_t*TX[12];static int TL,TS;
void set_tex(const uint8_t*t,int S){ if(TX[0])for(int i=0;i<TL;i++)free(TX[i]); TS=S;TL=0;TX[0]=malloc(S*S*4);memcpy(TX[0],t,S*S*4);TL=1;
 while(S>16&&TL<9){int h=S/2;uint8_t*o=malloc(h*h*4),*p=TX[TL-1];for(int y=0;y<h;y++)for(int x=0;x<h;x++){int a[4]={0,0,0,0},w=0;for(int k=0;k<4;k++){uint8_t*q=p+4*((y*2+(k>>1))*S+x*2+(k&1));int r=q[0]+1;w+=r;a[0]+=q[0];for(int c=1;c<4;c++)a[c]+=q[c]*r;}o[4*(y*h+x)]=a[0]/4;for(int c=1;c<4;c++)o[4*(y*h+x)+c]=a[c]/w;}TX[TL++]=o;S=h;}}
static inline void tex1(int l,f u,f v,f*o){int S=TS>>l;f x=u*S-.5f,y=v*S-.5f;int xi=(int)floorf(x),yi=(int)floorf(y);f a=x-xi,b=y-yi;for(int c=0;c<4;c++)o[c]=0;for(int k=0;k<4;k++){int X=xi+(k&1),Y=yi+(k>>1);X=X<0?0:X>=S?S-1:X;Y=Y<0?0:Y>=S?S-1:Y;f w=((k&1)?a:1-a)*((k>>1)?b:1-b);uint8_t*q=TX[l]+4*(Y*S+X);for(int c=0;c<4;c++)o[c]+=w*q[c];}for(int c=0;c<4;c++)o[c]/=255.f;}
typedef struct{v3 r,u,d,o;f fx;int persp;int W,H;f cx,cy;}Cam; // projection
static inline int proj(const Cam*c,v3 p,f*o){v3 q=sub(p,c->o);f z=dot(q,c->d),x=dot(q,c->r),y=dot(q,c->u);if(c->persp){if(z<.02f)return 0;o[0]=c->cx+x*c->fx/z;o[1]=c->cy-y*c->fx/z;o[2]=z;}else{o[0]=c->cx+x*c->fx;o[1]=c->cy-y*c->fx;o[2]=z;}return 1;}
typedef struct{int m,t;f b0,b1,z;}Frag;
static int CUT=0; void set_cut(int c){CUT=c;}
// nearest surface of all meshes, see-through parts skipped at random
static void raster(const Cam*c,const Mesh*M,int nm,f*Z,Frag*G,uint32_t seed,f lodb){int W=c->W,H=c->H;for(int i=0;i<W*H;i++)Z[i]=1e9f;
 for(int m=0;m<nm;m++){const Mesh*q=M+m;f*S=malloc(sizeof(f)*3*q->nv);char*ok=malloc(q->nv);for(int i=0;i<q->nv;i++)ok[i]=proj(c,V(q->V[3*i],q->V[3*i+1],q->V[3*i+2]),S+3*i);
  for(int t=0;t<q->nf;t++){const int*I=q->F+3*t;if(!ok[I[0]]||!ok[I[1]]||!ok[I[2]])continue;const f*a=S+3*I[0],*b=S+3*I[1],*e=S+3*I[2];f A=(b[0]-a[0])*(e[1]-a[1])-(b[1]-a[1])*(e[0]-a[0]);if(fabsf(A)<1e-9f)continue;
   int x0=ceilf(mn(a[0],mn(b[0],e[0]))-.5f),x1=floorf(mx(a[0],mx(b[0],e[0]))-.5f),y0=ceilf(mn(a[1],mn(b[1],e[1]))-.5f),y1=floorf(mx(a[1],mx(b[1],e[1]))-.5f);if(x0<0)x0=0;if(y0<0)y0=0;if(x1>=W)x1=W-1;if(y1>=H)y1=H-1;if(x0>x1||y0>y1)continue;
   f iA=1/A;int l=0;if(q->uv){const f*u0=q->uv+2*I[0],*u1=q->uv+2*I[1],*u2=q->uv+2*I[2];f uA=fabsf((u1[0]-u0[0])*(u2[1]-u0[1])-(u1[1]-u0[1])*(u2[0]-u0[0]))*TS*TS;l=(int)cl(.5f*log2f(uA/fabsf(A)+1e-9f)+lodb+.5f,0,TL-1);}
   for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){f X=x+.5f,Y=y+.5f;f w1=((X-a[0])*(e[1]-a[1])-(Y-a[1])*(e[0]-a[0]))*iA,w2=((b[0]-a[0])*(Y-a[1])-(b[1]-a[1])*(X-a[0]))*iA,w0=1-w1-w2;if(w0<0||w1<0||w2<0)continue;f z;f B1=w1,B2=w2;
     if(c->persp){f i0=w0/a[2],i1=w1/b[2],i2=w2/e[2],s=1/(i0+i1+i2);z=s;B1=i1*s;B2=i2*s;}else z=w0*a[2]+w1*b[2]+w2*e[2];
     int k=y*W+x;if(z>=Z[k])continue;
     if(q->uv){f B0=1-B1-B2;const f*u0=q->uv+2*I[0],*u1=q->uv+2*I[1],*u2=q->uv+2*I[2];f o[4];tex1(l,B0*u0[0]+B1*u1[0]+B2*u2[0],B0*u0[1]+B1*u1[1]+B2*u2[1],o);f th=CUT?.5f:rnd(seed*2654435761u+k*31u+t*7919u);if(o[0]<=th)continue;}
     Z[k]=z;if(G){G[k].m=m;G[k].t=t;G[k].b0=B1;G[k].b1=B2;G[k].z=z;}}}
  free(S);free(ok);}}
static void look(Cam*c,v3 eye,v3 to){c->d=nrm(sub(to,eye));v3 up=fabsf(c->d.y)>.98f?V(0,0,1):V(0,1,0);c->r=nrm(cross(c->d,up));c->u=cross(c->r,c->d);c->o=eye;}
// how much light gets through to p from the light (1 = all of it); hair lets a little through
static inline f lit(const Cam*L,const f*Z,v3 p,f soft,f bias){f o[3];proj(L,p,o);int x=(int)floorf(o[0]),y=(int)floorf(o[1]);if(x<0||y<0||x>=L->W||y>=L->H)return 1;f d=o[2]-Z[y*L->W+x]-bias;if(d<=0)return 1;return soft>0?expf(-d*soft):0;}
static f P[64]; // face landmarks: brow, eyes, lips ...
static f seg(v3 p,f x0,f y0,f x1,f y1,f*t){f dx=x1-x0,dy=y1-y0;*t=cl(((p.x-x0)*dx+(p.y-y0)*dy)/(dx*dx+dy*dy),0,1);return hypotf(p.x-x0-*t*dx,p.y-y0-*t*dy);}
static v3 mixv(v3 a,v3 b,f t){return add(mul(a,1-t),mul(b,t));}
static f vn(f x,f y){int xi=floorf(x),yi=floorf(y);f a=x-xi,b=y-yi;a=a*a*(3-2*a);b=b*b*(3-2*b);f r=0;for(int k=0;k<4;k++)r+=rnd((xi+(k&1))*7349u+(yi+(k>>1))*9151u+77u)*((k&1)?a:1-a)*((k>>1)?b:1-b);return r;}
static int NLID;static f LID[600];
static v3 skin(v3 p,v3 n,f*sp){int him=P[0]>.5f;v3 c=him?V(.60f,.375f,.265f):V(.70f,.455f,.345f);*sp=.35f;f ax=fabsf(p.x);if(p.z>.02f&&p.y>-.09f){
  f ch=expf(-(powf((ax-.047f)/.018f,2)+powf((p.y-.006f)/.016f,2)));c=mixv(c,V(.72f,.36f,.27f),ch*.35f);
  // lips
  f ly=P[1],lt=P[2],lb=P[3],lw=P[4],lz=P[5];f q=cl(ax/lw,0,1);f up=lt+(-.0012f+.0030f*expf(-powf((ax-.006f)/.006f,2)))*(1-q);up=ly+(up-ly)*sqrtf(1-q*q*q);f lo=ly+(lb-ly)*sqrtf(1-q*q);f m=sst(.0012f,-.0012f,p.y-up)*sst(-.0012f,.0012f,p.y-lo)*(ax<lw)*(p.z>lz-.02f);c=mixv(c,him?V(.52f,.26f,.20f):V(.58f,.20f,.17f),m*.85f);*sp+=m*.5f;c=mul(c,1-.45f*m*expf(-powf((p.y-ly)/.0010f,2)));
  // brows, drawn as fine hairs
  f by=P[6],bx=P[7],t;f d1=seg(p.x<0?V(ax,p.y,0):p,bx-.016f,by-.0010f,bx+.008f,by+.0052f,&t);f th=him?.0036f:.0026f;f d=d1/(th*(.95f-.1f*t));f t2;f d2=seg(V(ax,p.y,0),bx+.008f,by+.0052f,bx+.021f,by-.0005f,&t2);f e=d2/(th*(.9f-.65f*t2));d=mn(d,e);f h=vn((p.x*1.0f+p.y*1.4f*(p.x>0?-1:1))*2600,p.y*500);f b=sst(1.15f,.45f,d+.55f*(h-.5f));c=mixv(c,V(.075f,.045f,.03f),b*.85f);
  // dark along the lids
  if(NLID){f md=1;for(int i=0;i<NLID;i++){f dx=p.x-LID[3*i],dy=p.y-LID[3*i+1],dz=p.z-LID[3*i+2];f r=dx*dx+dy*dy+dz*dz;if(r<md)md=r;}md=sqrtf(md);c=mixv(c,V(.05f,.03f,.025f),.85f*sst(.0017f,.0004f,md)*(him?.6f:1));}
  if(him){f s=sst(.004f,-.012f,p.y)*sst(-.075f,-.05f,p.y)*sst(-.01f,.03f,p.z);f m2=m;c=mixv(c,V(.22f,.15f,.12f),s*(1-m2)*(.22f+.22f*vn(p.x*3000,p.y*3000)));}
 }
 // a plain dark top
 f ne=-.205f-.045f*expf(-powf(p.x/.075f,2))*(p.z>-.03f)+.0f*n.x;f w=sst(.0008f,-.0008f,p.y-ne);if(P[8]>0){c=mixv(c,V(.045f,.047f,.055f),w);*sp*=1-w*.8f;}return c;}
void set_face(const f*p,int n,const f*lid,int nl){memcpy(P,p,n*sizeof(f));NLID=nl;memcpy(LID,lid,nl*3*sizeof(f));}
// eye balls
static f EY[2][4];void set_eyes(const f*e){memcpy(EY,e,sizeof(EY));}
static v3 tone(v3 c){f*a=&c.x;for(int i=0;i<3;i++){f x=mx(a[i],0);x=x*(2.51f*x+.03f)/(x*(2.43f*x+.59f)+.14f);a[i]=powf(cl(x,0,1),1/2.2f);}return c;}
typedef struct{v3 dir,col;f soft;}Light;
// base colour of the hair, how strong the shine is
static v3 HC;static f HS;void set_hair(f r,f g,f b,f s){HC=V(r,g,b);HS=s;}
static v3 hair(v3 T,v3 N,v3 W,v3 L,f sh,f lean,f gr,f rd,v3 base){v3 S=nrm(cross(T,N));v3 n=nrm(add(N,mul(S,(lean-.5f)*1.5f)));f sk=(rd-.5f)*.10f+(gr-.5f)*.16f;v3 H=nrm(add(L,W));f nl=dot(n,L);f wrap=cl((nl+.35f)/1.35f,0,1);f tl=dot(T,L);f dif=sqrtf(mx(0,1-tl*tl))*wrap*.75f+wrap*.25f;
 v3 t1=nrm(add(T,mul(n,.06f+sk))),t2=nrm(add(T,mul(n,-.12f+sk)));f a=dot(t1,H),b=dot(t2,H);f s1=powf(mx(0,1-a*a),90)*sst(-.15f,.35f,nl),s2=powf(mx(0,1-b*b),16)*sst(-.25f,.4f,nl);
 v3 o=mul(base,dif*.95f);o=add(o,mul(V(1.f,.95f,.88f),.075f*s1*HS));v3 tc=V(sqrtf(base.x)*.9f,sqrtf(base.y)*.72f,sqrtf(base.z)*.58f);o=add(o,mul(tc,.22f*s2*HS));
 f bt=powf(mx(0,-dot(W,L)),6)*.5f;o=add(o,mul(V(sqrtf(base.x),sqrtf(base.y)*.8f,sqrtf(base.z)*.6f),bt*.5f));return mul(o,sh);}
// out: H*W*3 bytes
void render(const Mesh*M,int nm,const f*eye,const f*to,f fov,int W,int H,int passes,const f*lights,int nl,const f*center,f radius,uint8_t*out,int mode){f*acc=calloc(W*H*3,sizeof(f));v3 C=V(center[0],center[1],center[2]);
 #pragma omp parallel
 {f*la=calloc(W*H*3,sizeof(f));f*Z=malloc(W*H*sizeof(f));Frag*G=malloc(W*H*sizeof(Frag));int SS=700;f*LZ[4];for(int i=0;i<nl;i++)LZ[i]=malloc(SS*SS*sizeof(f));
 #pragma omp for schedule(dynamic,1)
 for(int ps=0;ps<passes;ps++){Cam c;look(&c,V(eye[0],eye[1],eye[2]),V(to[0],to[1],to[2]));c.persp=1;c.W=W;c.H=H;c.fx=.5f*H/tanf(fov*.5f*3.14159265f/180);f jx=fmodf(ps*.754877666f+.5f,1)-.5f,jy=fmodf(ps*.569840291f+.5f,1)-.5f;c.cx=W*.5f+jx;c.cy=H*.5f+jy;raster(&c,M,nm,Z,G,ps+1,-1.1f);
  Cam lc[4];Light Lg[4];for(int i=0;i<nl;i++){const f*l=lights+7*i;v3 d=nrm(V(l[0],l[1],l[2]));v3 r=nrm(cross(d,V(.1f,1,.2f))),u=cross(r,d);f a=6.2831853f*rnd(ps*97+i*13+5),q=sqrtf((ps+.5f)/passes)*l[6];f a2=ps*2.399963f+a*.0f;d=nrm(add(d,add(mul(r,cosf(a2)*q),mul(u,sinf(a2)*q))));Lg[i].dir=d;Lg[i].col=V(l[3],l[4],l[5]);look(&lc[i],add(C,mul(d,1.f)),C);lc[i].persp=0;lc[i].W=lc[i].H=SS;lc[i].fx=SS*.5f/radius;lc[i].cx=lc[i].cy=SS*.5f+rnd(ps*3+i);raster(&lc[i],M,nm,LZ[i],0,ps*17+i*5+3,-.3f);}
  for(int k=0;k<W*H;k++){v3 col;if(Z[k]>1e8f){int y=k/W,x=k%W;f g=1-.55f*hypotf((x-W*.5f)/W,(y-H*.42f)/H);col=mul(V(.30f,.305f,.315f),g*g*1.3f);}else{Frag g=G[k];const Mesh*q=M+g.m;const int*I=q->F+3*g.t;f b[3]={1-g.b0-g.b1,g.b0,g.b1};v3 p=V(0,0,0),n=p,T=p;f ex[4]={0,0,0,0},uv[2]={0,0};for(int j=0;j<3;j++){p=add(p,mul(V(q->V[3*I[j]],q->V[3*I[j]+1],q->V[3*I[j]+2]),b[j]));n=add(n,mul(V(q->N[3*I[j]],q->N[3*I[j]+1],q->N[3*I[j]+2]),b[j]));if(q->T)T=add(T,mul(V(q->T[3*I[j]],q->T[3*I[j]+1],q->T[3*I[j]+2]),b[j]));for(int e=0;e<4;e++)ex[e]+=b[j]*q->ex[4*I[j]+e];if(q->uv)for(int e=0;e<2;e++)uv[e]+=b[j]*q->uv[2*I[j]+e];}
    n=nrm(n);v3 w=nrm(sub(c.o,p));int kind=(int)(ex[3]+.5f);col=V(0,0,0);f ao=ex[0];
    if(kind==1){T=nrm(T);f o[4];tex1(0,uv[0],uv[1],o);if(dot(n,w)<0&&0)n=mul(n,-1);f gr=o[1],le=o[2],de=o[3];
      if(mode==1)col=V(ex[0],ex[0],ex[0]);else if(mode==2){col=V(.5f+.5f*T.x,.5f+.5f*T.y,.5f+.5f*T.z);}else if(mode==3)col=V(.5f+.5f*n.x,.5f+.5f*n.y,.5f+.5f*n.z);else if(mode==4)col=mul(V(rnd((int)(ex[1]*9999)+1),rnd((int)(ex[1]*9999)+2),rnd((int)(ex[1]*9999)+3)),.8f);else{
      f gv=sst(.30f,.92f,de);f s_=sst(.12f,.80f,ao*(.40f+.60f*gv));f lm=.3f*HC.x+.59f*HC.y+.11f*HC.z,fa=sst(.03f,.35f,lm);v3 dp=mul(V(powf(HC.x,1.45f)*1.08f,powf(HC.y,1.6f),powf(HC.z,1.75f)*.8f),.30f+.14f*fa);v3 ba=mul(mixv(dp,mul(HC,1.14f),s_),(.62f+.76f*gr)*(.90f+.20f*ex[1]));ao=ao*(.55f+.45f*gv);f occ=.25f+.75f*ao;
      for(int i=0;i<nl;i++){f sh=lit(&lc[i],LZ[i],p,140,.0015f);col=add(col,mulv(hair(T,n,w,Lg[i].dir,sh*(.45f+.55f*ao),le,gr,ex[1],ba),Lg[i].col));}
      f up=.5f+.5f*n.y;v3 am=add(mul(V(.20f,.19f,.19f),1-up),mul(V(.52f,.54f,.58f),up));col=add(col,mul(mulv(ba,am),occ*occ*1.25f));}
    }else if(kind==0){f sp;v3 a=skin(p,n,&sp);for(int i=0;i<nl;i++){f nld=dot(n,Lg[i].dir);f sh=lit(&lc[i],LZ[i],add(p,mul(n,.001f)),0,.0025f);v3 d=V(cl((nld+.30f)/1.30f,0,1),cl((nld+.12f)/1.12f,0,1),cl((nld+.08f)/1.08f,0,1));d=mul(d,sh);v3 h=nrm(add(Lg[i].dir,w));f fr=.04f+.96f*powf(1-mx(0,dot(w,h)),5);f s=(powf(mx(0,dot(n,h)),22)*2.2f+powf(mx(0,dot(n,h)),70)*3.f)*fr*sp*mx(0,nld)*sh;col=add(col,mulv(add(mulv(a,d),V(s,s,s)),Lg[i].col));}
      f up=.5f+.5f*n.y;v3 am=add(mul(V(.26f,.21f,.19f),1-up),mul(V(.50f,.51f,.54f),up));col=add(col,mul(mulv(a,am),ao));}
    else{ // eye
      int e=p.x>0?0:1;v3 ce=V(EY[e][0],EY[e][1],EY[e][2]);v3 r=nrm(sub(p,ce));f a=hypotf(r.x-(e?.02f:-.02f)*0,r.y);v3 al=V(.62f,.58f,.55f);if(r.z>0){f ir=.50f;if(a<ir){f k1=vn(atan2f(r.y,r.x)*9,a*6);al=mul(V(.16f,.085f,.035f),.6f+1.1f*k1);al=mul(al,sst(ir,ir-.09f,a)*.8f+.2f);if(a<.21f)al=V(.006f,.006f,.006f);}}f sha=.35f+.65f*sst(.50f,.05f,r.y);
      for(int i=0;i<nl;i++){f nld=mx(0,dot(r,Lg[i].dir));col=add(col,mulv(mul(al,nld*sha),Lg[i].col));v3 h=nrm(add(Lg[i].dir,w));f s=powf(mx(0,dot(r,h)),900)*(i==0?2.5f:.6f);col=add(col,V(s,s,s));}col=add(col,mul(al,.38f*sha));}
    }
    if(mode==0||Z[k]>1e8f){col.x=mn(col.x,3);col.y=mn(col.y,3);col.z=mn(col.z,3);}
    la[3*k]+=col.x;la[3*k+1]+=col.y;la[3*k+2]+=col.z;}}
 #pragma omp critical
 for(int i=0;i<W*H*3;i++)acc[i]+=la[i];
 free(la);free(Z);free(G);for(int i=0;i<nl;i++)free(LZ[i]);}
 for(int k=0;k<W*H;k++){v3 c=mul(V(acc[3*k],acc[3*k+1],acc[3*k+2]),1.f/passes);if(mode==0)c=tone(mul(c,.52f));else{c.x=cl(c.x,0,1);c.y=cl(c.y,0,1);c.z=cl(c.z,0,1);}out[3*k]=(uint8_t)(c.x*255+.5f);out[3*k+1]=(uint8_t)(c.y*255+.5f);out[3*k+2]=(uint8_t)(c.z*255+.5f);}
 free(acc);}
// how open each point is to the sky all round: many views from outside, light dying off inside the hair
void openness(const Mesh*M,int nm,const f*X,const f*XN,int n,int dirs,const f*center,f radius,f soft,f*o){v3 C=V(center[0],center[1],center[2]);double*A=calloc(n,8),*B=calloc(n,8);
 #pragma omp parallel
 {int SS=420;f*Z=malloc(SS*SS*sizeof(f));double*a=calloc(n,8),*b=calloc(n,8);
 #pragma omp for schedule(dynamic,2)
 for(int i=0;i<dirs;i++){f y=1-1.75f*(i+.5f)/dirs,r=sqrtf(mx(0,1-y*y)),h=i*2.3999632f;v3 d=V(r*cosf(h),y,r*sinf(h));Cam c;look(&c,add(C,d),C);c.persp=0;c.W=c.H=SS;c.fx=SS*.5f/radius;c.cx=c.cy=SS*.5f;raster(&c,M,nm,Z,0,i*31+7,0);
  for(int k=0;k<n;k++){f w=XN?cl(dot(d,V(XN[3*k],XN[3*k+1],XN[3*k+2]))+.15f,0,1):1;if(w<=0)continue;a[k]+=w*lit(&c,Z,V(X[3*k],X[3*k+1],X[3*k+2]),soft,.0015f);b[k]+=w;}}
 #pragma omp critical
 for(int k=0;k<n;k++){A[k]+=a[k];B[k]+=b[k];}
 free(Z);free(a);free(b);}
 for(int k=0;k<n;k++)o[k]=B[k]>0?A[k]/B[k]:0;free(A);free(B);}
