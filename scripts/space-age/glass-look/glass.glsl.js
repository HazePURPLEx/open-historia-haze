/*! Open Historia — the glass world, a trial for its look: what its glass is made of © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One piece of banded glass, worked out from the place alone, so that the ball from space, the floor and every blade are cut from the same one.
export const GLASS = `
precision highp float;precision highp int;precision highp sampler2D;
uniform sampler2D bands;uniform vec3 toSun;uniform float sunWide;
float hs(ivec3 p){uvec3 u=uvec3(p);uint n=u.x*374761393u+u.y*668265263u+u.z*2246822519u;n=(n^(n>>13))*1274126177u;return float((n^(n>>16))&0xffffffu)/16777216.;}
vec3 h3(ivec3 p){return vec3(hs(p),hs(p+ivec3(71,13,5)),hs(p+ivec3(17,131,47)));}
float n3(vec3 p){ivec3 i=ivec3(floor(p)),o=ivec3(0,1,0);vec3 f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(mix(hs(i),hs(i+o.yxx),f.x),mix(hs(i+o.xyx),hs(i+o.yyx),f.x),f.y),mix(mix(hs(i+o.xxy),hs(i+o.yxy),f.x),mix(hs(i+o.xyy),hs(i+o.yyy),f.x),f.y),f.z);}
float fbm(vec3 p,int o){float s=0.,a=.5,t=0.;for(int i=0;i<o;i++){s+=a*n3(p);t+=a;a*=.5;p=vec3(p.x*1.6+p.y*1.2+7.1,-p.x*1.2+p.y*1.6+3.3,p.z*2.01+1.7);}return s/t;}
// Where on the line of bands a place is; and its colour there, blurred over that much of the line.
float layer(vec3 p){return p.y*.13+1.9*n3(p*vec3(.027,.045,.027))+.42*n3(p*vec3(.09,.15,.09)+5.)+.040*n3(p*.46+9.);}
vec3 band(float at,float blur){vec3 c=textureLod(bands,vec2(at,.5),clamp(log2(max(1e-6,blur)*2048.),0.,8.)).rgb;return c;}
float bright(vec3 c){return dot(c,vec3(.25,.45,.3));}
// How far from where two plates of a flat net meet, and whose plate it is.
vec4 plate(vec2 p){ivec2 i=ivec2(floor(p));vec2 f=fract(p),to=vec2(0.);ivec2 by=ivec2(0),nx=ivec2(0);float best=9.,edge=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 b=ivec2(x,y);vec2 r=vec2(b)+.1+.8*h3(ivec3(i+b,3)).xy-f;float d=dot(r,r);if(d<best){best=d;to=r;by=b;}}for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){ivec2 b=by+ivec2(x,y);vec2 r=vec2(b)+.1+.8*h3(ivec3(i+b,3)).xy-f;if(dot(to-r,to-r)>1e-5){float e=dot(.5*(to+r),normalize(r-to));if(e<edge){edge=e;nx=b;}}}return vec4(edge,hs(ivec3(i+by,9)),hs(ivec3(i+by,9))+hs(ivec3(i+nx,9)),0.);}
`;
// Where something struck the floor: cracks that run out from there, and shorter ones across from one to the next. How far to the nearest one in metres, whose piece it is, and how far out of all of it.
export const STRUCK = `
vec3 struck(vec2 g){vec3 best=vec3(9.,0.,1.);ivec2 c=ivec2(floor(g/9.));for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){ivec2 i=c+ivec2(x,y);vec3 k=h3(ivec3(i,21));if(k.z<.25)continue;vec2 r=g-(vec2(i)+k.xy)*9.;float R=1.4+5.5*fract(k.z*37.),d=length(r);if(d>R)continue;
  float n=floor(9.+9.*fract(k.z*91.)),a=(atan(r.y,r.x)/6.28318+.5)*n+.22*(n3(vec3(g*1.1,5.))-.5)*min(1.,d)/max(1.,d*.8),lo=-9.,hi=99.;for(int s=-1;s<=2;s++){float w=floor(a)+float(s),e=w+.7*(hs(ivec3(i*31,int(mod(w,n))+50))-.5);if(e<=a)lo=max(lo,e);else hi=min(hi,e);}
  float turn=6.28318/n,sect=floor(mod(lo+.01,n)*5.+100.),mid=(lo+hi)*.5,out_=R*(.35+.65*hs(ivec3(i*5,int(sect)))),side=d<out_?d*sin(min((a-lo),(hi-a))*turn):9.,chord=d*cos((a-mid)*turn),across=9.,ring=0.;for(int s=1;s<5;s++){float at=out_*pow((float(s)-.35+.6*hs(ivec3(i*17,int(sect)*8+s)))/5.,1.4);if(hs(ivec3(i*13,int(sect)*8+s+90))>.5){across=min(across,abs(chord-at));if(chord>at)ring+=1.;}}
  if(d/R<best.z)best=vec3(min(side,d<out_?across:9.),d<out_?hs(ivec3(i*3,int(sect)*8+int(ring)))+.01:0.,d/R);}return best;}`;
// Its sky: no air, so space itself; and what there is of gas and stars out there is blue and violet too.
export const SKY = `
uniform vec3 galaxy,heart;
float stars(vec3 d,float k,float few){vec3 q=d*k;ivec3 i=ivec3(floor(q));vec3 r=h3(i),f=fract(q)-.5-(r-.5)*.6;float on=step(few,r.x);return on*pow(hs(i+7),7.)*exp(-dot(f,f)*420.);}
vec3 space(vec3 d,float fine){float across=dot(d,galaxy),along=dot(d,heart);float warp=fbm(d*3.1+4.,4),fluff=fbm(d*11.+warp*1.2,6),lane=fbm(d*vec3(8.)+warp*1.5+17.,7);float a2=across+(warp-.5)*.10;
  float river=exp(-a2*a2*38.)*(.30+.70*smoothstep(-.7,1.,along)),core=exp(-a2*a2*170.)*smoothstep(-.1,1.,along),dust=smoothstep(.44,.66,lane)*exp(-(a2-.02)*(a2-.02)*90.)*.9;
  vec3 c=vec3(.0008,.0010,.0026);c+=(river*(.10+.90*fluff*fluff*2.4)*mix(vec3(.004,.008,.026),vec3(.009,.007,.026),smoothstep(.40,.62,warp))+core*vec3(.014,.016,.034)*(.3+1.2*fluff))*(1.-dust);
  float many=river*(1.-dust);c+=fine*(stars(d,130.,.84)*vec3(2.0,2.1,2.6)+stars(d.zxy,64.,.95)*vec3(6.,6.4,8.)+(many*1.6+.08)*(stars(d.yzx,250.,.35)*vec3(1.6,1.6,2.1)+stars(d.zyx,430.,.15)*vec3(1.1,1.1,1.5)));return c;}
vec3 sunny(vec3 d,float soft){float a=acos(clamp(dot(d,toSun),-1.,1.)),r=a/sunWide,rim=sqrt(max(0.,1.-r*r));vec3 disc=mix(vec3(.70,.60,.98),vec3(1.,.96,.98),pow(rim,.5))*(9.+16.*rim);float px=max(soft,.0012)/sunWide;return disc*smoothstep(1.+px,1.-px,r)/(1.+soft*soft*18.);}
`;
export const FLOOR = `
uniform sampler2D shade0,shade1;uniform mat4 sunView0,sunView1;uniform float seconds;
// How much sun comes to a place on the surface: what stands in its way is glass, so its shadow is blue, not black.
// (Its star is wide in the sky, so the edge of a shadow is soft: five looks, turned by chance.)
vec4 look1(sampler2D m,mat4 v,vec3 p,float soft_){vec4 q=v*vec4(p,1.);vec3 u=q.xyz*.5+.5;if(any(lessThan(u.xy,vec2(.004)))||any(greaterThan(u.xy,vec2(.996))))return vec4(0.,0.,0.,-1.);float a=hs(ivec3(ivec2(gl_FragCoord.xy),17))*6.283;vec3 c=vec3(0.);for(int i=0;i<5;i++){float r=soft_*sqrt((float(i)+.5)/5.),b=a+float(i)*2.4;vec4 t=textureLod(m,u.xy+vec2(cos(b),sin(b))*r,0.);c+=mix(vec3(1.),t.rgb,step(t.a+.0006,u.z));}return vec4(c/5.,1.);}
vec3 sunAt(vec3 p){vec4 a=look1(shade0,sunView0,p,.0016);if(a.a<0.)a=look1(shade1,sunView1,p,.0011);return a.a<0.?vec3(1.):a.rgb;}
`;
