/*! Open Historia — what a city is made of, drawn close © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One material for all that is built: each point says what it is made of (shapes.js KIND) and this works out its colour, its roughness and the small bumps on
// it from where it is, over the scans of human/surfaces.js once they are there. Light and shadow are three.js's own. Behind a window there is a room, worked out from the way he looks: a
// back wall, a floor, a lit ceiling, a blind. Nothing stands there.
import { CustomBlending, DataTexture, DoubleSide, FrontSide, LinearFilter, LinearMipmapLinearFilter, MeshStandardMaterial, OneFactor, OneMinusSrcAlphaFactor, RepeatWrapping, RGBAFormat } from "three";
import { NOISE, noiseNumbers } from "../ground/numbers.js";
import { HOME } from "../human/homeRooms.js";
import { SURFACES, surfaces, surfacesReady } from "../human/surfaces.js";
import { FAR, SKY } from "./air.js";
import { FLOOR, GROUND_FLOOR } from "./plan.js";
import { SHOP } from "./shopRooms.js";

/** Smooth noise that repeats: coarse, fine, and which way the fine one rises, for bumps. */
export const createGrain = () => {
  const work = noiseNumbers(); let made; do made = work.next(); while (!made.done); const from = made.value, n = NOISE, data = new Uint8Array(n * n * 4), at = (x, y) => from[(((y + n) % n) * n + ((x + n) % n)) * 2 + 1];
  for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) { const o = y * n + x; data[o * 4] = from[o * 2]; data[o * 4 + 1] = from[o * 2 + 1]; data[o * 4 + 2] = Math.max(0, Math.min(255, 128 + (at(x + 1, y) - at(x - 1, y)) * 3)); data[o * 4 + 3] = Math.max(0, Math.min(255, 128 + (at(x, y + 1) - at(x, y - 1)) * 3)); }
  const t = new DataTexture(data, n, n, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
};

const HEAD = `varying vec3 vAt;varying vec3 vOut;varying vec4 vStuff;varying vec3 vTint;uniform sampler2D grain;uniform vec3 soil;uniform float sandy,indoors,lamps,dusted,mirrors;${SKY}${FAR}
${SURFACES}float dice(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float line(float x,float w){float d=fwidth(x)*.75;return smoothstep(w+d,w-d,abs(x))*min(1.,w*2./max(d,.0001));}
// A room seen through a wall: p is where on the opening, big its size, d the way he looks (right, up, in).
vec3 room(vec2 p,vec3 big,vec3 d,float luck){vec3 t=vec3(((d.x>0.?big.x:0.)-p.x)/(abs(d.x)<1e-4?(d.x>0.?1e-4:-1e-4):d.x),((d.y>0.?big.y:0.)-p.y)/(abs(d.y)<1e-4?(d.y>0.?1e-4:-1e-4):d.y),big.z/max(d.z,1e-3));float m=min(t.x,min(t.y,t.z));vec3 q=vec3(p,0.)+d*m;
vec3 wall=mix(vec3(.72,.68,.62),mix(vec3(.60,.66,.66),vec3(.74,.58,.44),fract(luck*7.3)),.55),c;
if(m==t.z){c=wall*.8;float px=q.x/big.x;if(luck>.35&&abs(px-.3-luck*.3)<.13&&q.y>.9&&q.y<2.1)c=mix(vec3(.10,.16,.20),vec3(.62,.36,.20),fract(luck*13.));if(q.y<.85&&fract(px*2.+luck)<.6)c=vec3(.24,.18,.13)*(1.+luck);if(luck<.3&&fract(px*1.5+luck)<.18&&q.y<2.15)c=vec3(.16,.12,.09);}
else if(m==t.y)c=d.y>0.?vec3(.86,.85,.82)+step(abs(q.x-big.x*.5),.18)*step(.4,q.z)*step(.55,luck)*vec3(2.6,2.2,1.6):mix(vec3(.34,.25,.17),vec3(.42,.40,.38),step(.5,fract(luck*3.)));
else c=wall*(.75+.1*d.x);
float in_=exp(-q.z*.30)*.85+.12;in_*=.65+.35*smoothstep(0.,.7,min(q.y,big.y-q.y));return c*(in_*indoors+lamps*step(.6,luck)*vec3(1.,.72,.42)*.55);}
${SHOP}${HOME}// What a pane shows of the other side of the street: the houses there, the ribs of the dome (mirrors 2) and the sky. r: the way it is thrown back, w: where on the pane.
vec3 mirrored(vec3 r,vec3 w,vec3 n){vec3 c=skyBare(normalize(vec3(r.x,max(r.y,.03),r.z)));
if(mirrors>1.5&&r.y>.02){vec2 p=(w+r*((44.-w.y)/r.y)).xz/11.;float rib=0.;for(int k=0;k<3;k++){float a=float(k)*1.0472+.35,x=abs(fract(dot(p,vec2(cos(a),sin(a))))-.5),d=fwidth(x);rib=max(rib,smoothstep(.045+d,.03,x)*min(1.,.09/max(d,.001)));}c=mix(c,vec3(.36,.35,.34)*airy.y*(.8+.5*r.y),rib*.9);}
vec3 to=w+r*(26./max(.12,dot(r,n)));float u=dot(to,normalize(cross(vec3(0.,1.,0.),n))),id=floor(u/13.),x=u-id*13.,high=5.2+3.4*floor(2.6*dice(vec2(id,4.))),edge=max(fwidth(to.y),.02),ue=max(fwidth(x),.02);
vec3 wall=mix(vec3(.50,.47,.42),vec3(.44,.23,.14),step(.6,dice(vec2(id,9.))))*airy.y*(.62+.30*dice(vec2(id,2.)));vec2 f=abs(fract(vec2(x/3.1,to.y/3.4))-vec2(.5,.52));float pane=smoothstep(.28+ue/3.1,.28,f.x)*smoothstep(.27+edge/3.4,.27,f.y);wall=mix(wall,c*.62,.75*pane*(1.-smoothstep(.6,2.,edge)));wall*=.75+.25*smoothstep(0.,9.,to.y);
return mix(c,wall,smoothstep(high+edge,high-edge,to.y)*smoothstep(12.2,12.2-ue,x));}
// The pictures on the adverts, none with a word in it: a planet with a ring, a world that turns, a city by night, a leaf, waves, and the ships that come in. p: 0 to 1 across and up to tall.
vec3 advert(vec2 p,float tall,float which,vec3 tint){vec2 m=p-vec2(.5,tall*.5);vec3 other=tint.brg*.5+vec3(.05,.25,.45),c=mix(tint*.035,other*.05,p.y/tall);float d=max(fwidth(p.x),.002),star=step(.985,dice(floor(p*46.)))*.8;
if(which<.5){vec2 q=mat2(.94,.34,-.34,.94)*(m-vec2(0.,tall*.08));float r=length(q),ring=length(q*vec2(1.,3.6)),on=smoothstep(d,-d,r-.24),band=.6+.4*sin(q.y*46.+texture2D(grain,q*.7).r*5.);c+=star;c=mix(c,tint*(band*(.45+1.1*smoothstep(.26,-.2,q.x+q.y*.5))),on);float hoop=smoothstep(.055+d,.055-d,abs(ring-.40))*(1.-smoothstep(.006,.0,abs(ring-.405)));c=mix(c,other*1.7+.12,hoop*(1.-on*step(0.,q.y)));}
else if(which<1.5){vec2 q=(m-vec2(0.,tall*.06))/.36;float r=length(q);c+=star;if(r<1.){float z=sqrt(1.-r*r);vec2 g=vec2(atan(q.x,z)*.16+seconds*.006,asin(clamp(q.y,-1.,1.))*.16);float land=smoothstep(.50,.54,texture2D(grain,g).r*.6+texture2D(grain,g*2.7).r*.4);c=mix(tint*.42,mix(tint,vec3(1.),.45),land)*(.25+.9*z);c+=tint*pow(1.-z,3.)*1.2;vec2 n=abs(fract(vec2(g.x*22.,g.y*22.))-.5);c+=tint*.14*smoothstep(.46,.5,max(n.x,n.y));}else c+=tint*.7*exp(-(r-1.)*9.);}
else if(which<2.5){float up=p.y/tall;c=mix(other*.40,tint*.06,up);c+=vec3(1.,.72,.5)*smoothstep(.17+d,.17-d,length(m-vec2(.12,tall*.10)))*.9;for(int n=0;n<3;n++){float k=float(n),w=9.+k*4.,col=floor(p.x*w+k*.37),h=tall*(.62-.17*k)*(.45+.75*dice(vec2(col,k+3.)));float in_=step(p.y,h);vec2 f=fract(vec2(p.x*w+k*.37,p.y*w*1.4)*vec2(4.,3.));float win=step(.35,f.x)*step(.4,f.y)*step(.62,dice(floor(vec2(p.x*w+k*.37,p.y*w*1.4)*vec2(4.,3.))+k));c=mix(c,tint*(.22-.07*k)+win*mix(vec3(1.,.8,.5),tint,.4)*.75,in_);}float t=fract(seconds*.02);c+=vec3(1.)*smoothstep(.012,.0,length(p-vec2(t,tall*(.80+.06*t))))+tint*smoothstep(.006,.0,abs(p.y-tall*(.80+.06*p.x)))*step(p.x,t)*smoothstep(.35,0.,t-p.x);}
else if(which<3.5){vec2 q=mat2(.80,.60,-.60,.80)*(m-vec2(0.,tall*.05));float a=length(q-vec2(.30,0.))-.46,b=length(q+vec2(.30,0.))-.46,leaf=max(a,b),on=smoothstep(d,-d,leaf);float vein=min(abs(q.x),abs(fract((q.y-abs(q.x)*.8)*9.)-.5)/9.);c=mix(c,tint*(.55+.5*smoothstep(-.3,.3,q.y))*(.35+.65*smoothstep(.004,.012,vein)),on);c+=tint*smoothstep(.012,.0,abs(leaf-.035))*.9;}
else if(which>4.5){c=tint*.020;float low=tall*.40;if(p.y>low){vec2 q=p-vec2(.30,low+(tall-low)*.50);c+=step(.988,dice(floor(p*70.)))*.55;float r=length(q)/.17;if(r<1.){float z=sqrt(1.-r*r);vec2 g=vec2(atan(q.x/.17,z)*.16+seconds*.004,q.y*1.1);float land=texture2D(grain,g).r*.6+texture2D(grain,g*3.1).r*.4;c=mix(vec3(.46,.17,.07),vec3(.85,.44,.22),smoothstep(.35,.65,land))*(.10+1.1*smoothstep(-.5,.9,dot(vec3(q/.17,z),vec3(-.6,.35,.7))));}else c+=vec3(.9,.4,.2)*.35*exp(-(r-1.)*11.);
for(int n=0;n<2;n++){float k=float(n);vec2 o=q*vec2(1.,2.5+k*.7);o.y+=q.x*(.35-.6*k);float l=length(o),R=.27+.16*k;float behind=step(0.,o.y)*step(r,1.);c+=tint*.55*smoothstep(d*1.6,0.,abs(l-R))*(1.-behind);float t=seconds*(.09-.03*k)+k*2.4;vec2 at=vec2(cos(t),sin(t))*R;c+=(1.-behind)*(k<.5?vec3(1.,.62,.25):vec3(.75,.95,1.))*smoothstep(.016,.008,length(o-at))*1.4;}}
else{float row=floor((low-p.y)/(low/5.)),y=fract((low-p.y)/(low/5.))-.5,own=dice(vec2(row,floor(seconds*.05+row*.2)));vec3 hue=own>.66?vec3(1.,.55,.18):tint*1.25;c+=tint*.05*step(.5,fract(row*.5));float bar=step(abs(y),.15)*step(.17,p.x)*step(p.x,.24+.34*own)*step(.12,fract(p.x*19.));c+=hue*bar*.85;c+=tint*.5*step(abs(y),.15)*step(.66,p.x)*step(p.x,.80)*step(.3,fract(p.x*27.));vec2 s=vec2((p.x-.10)/.030,y/.26);c+=hue*step(abs(s.x),.55-.55*s.y)*step(abs(s.y),1.)*.9;float lit=smoothstep(.013,.009,length(vec2(p.x-.89,y*low/5.)));c+=lit*(own>.66?vec3(1.,.55,.18)*(.4+.6*step(.5,fract(seconds*.8))):vec3(.35,.95,.45));}
c+=tint*.45*smoothstep(d,0.,abs(p.y-low));}
else{for(int n=0;n<5;n++){float k=float(n),y=tall*(.22+.14*k)+.05*tall*sin(p.x*(5.+k)+seconds*(.25+.07*k)+k*1.7);c+=mix(tint,other*1.6,k*.25)*smoothstep(.020,.0,abs(p.y-y))+mix(tint,other,k*.25)*.16*step(p.y,y);}}
return c;}
`;
const BODY = (more, chips = 1) => `
float k=floor(vStuff.x+.5),coat=step(abs(k-16.),.5);if(coat>.5)k=3.;float luck=floor(vStuff.y*4096.+.5)/4096.;vec2 q=vStuff.zw;vec3 N=normalize(vOut);if(!gl_FrontFacing)N=-N;vec3 look=vAt-cameraPosition;float off=length(look);look/=off;
vec3 an=abs(N);vec2 g=an.y>max(an.x,an.z)?vAt.xz:an.x>an.z?vec2(vAt.z,vAt.y):vec2(vAt.x,vAt.y);vec3 gu=an.y>max(an.x,an.z)?vec3(1.,0.,0.):an.x>an.z?vec3(0.,0.,1.):vec3(1.,0.,0.),gv=an.y>max(an.x,an.z)?vec3(0.,0.,1.):vec3(0.,1.,0.);
vec4 fine=texture2D(grain,g*.55),mid=texture2D(grain,g*.085+.37),wide=texture2D(grain,g*.013+.11);
vec3 c=vTint;float rough_=.8,metal_=0.,glass_=0.,bump_=.0;vec2 lean=vec2(0.);vec3 glow=vec3(0.);float close=smoothstep(60.,8.,off);
if(k==0.){float l=vAt.y/.14+mid.r*.8;float s=sin(l*6.2832);c*=.86+.18*mid.r+.16*(wide.r-.5)+.035*s*close;c*=1.-.16*smoothstep(.45,.75,texture2D(grain,vec2(g.x*.11,g.y*.012)).r);lean.y=cos(l*6.2832)*.13*close;rough_=.93;bump_=.5;
 if(worn>.5){worked(g,0.,2.);c*=mix(vec3(1.),skin,.85);lean=lean*.45+lies*.55;rough_=clamp(dull+.1,.5,1.);bump_=.2;}}
else if(k==1.){vec2 p=q/vec2(2.4,1.7);float s=max(line(fract(p.x)-.5,.006),line(fract(p.y)-.5,.008));vec2 id=floor(p);c*=.95+.07*dice(id+luck*37.)+.08*(mid.r-.5);c*=1.-.55*s;c*=1.-.10*smoothstep(.5,.8,texture2D(grain,vec2(g.x*.21,g.y*.02)).r);rough_=.42+.18*fine.r;bump_=.04;
 if(worn>.5){vec2 f=fract(p)-.5,m=vec2(.5)-abs(f);float edge=min(m.x*2.4,m.y*1.7);worked(g+luck*7.,1.,2.);float grey=dot(skin,vec3(.333));c*=mix(1.,grey,.55);lean+=lies*.10;worked(g*1.0+luck*3.,2.,2.5);c*=1.+.16*(dot(skin,vec3(.333))-1.);float dirt=smoothstep(.16,.0,edge)*smoothstep(.30,.75,mid.r*.6+fine.g*.4);float run=smoothstep(.52,.80,texture2D(grain,vec2(g.x*1.15,g.y*.045+luck)).r)*smoothstep(-.5,.35,f.y)*step(an.y,.5);c*=1.-.34*dirt-.20*run;float chip=smoothstep(.035,.008,edge)*smoothstep(.60,.70,texture2D(grain,g*.9+.2).r);c=mix(c,vec3(.20,.20,.21),chip*.8*close);rough_=mix(rough_,.62,dirt+run*.5)+.12*(dull-.3);}}
else if(k==2.){c*=.85+.3*(mid.r-.3);rough_=.36+.25*mid.r;metal_=.82;bump_=.06;if(worn>.5){worked(g*1.4+luck*5.,2.,2.5);c*=mix(1.,dot(skin,vec3(.333)),.7);lean+=lies*.12;float rub=smoothstep(.55,.78,mid.g*.5+fine.r*.5);c*=1.-.25*rub;rough_=clamp(.30+dull*.4+.22*rub,.2,.8);}}
else if(k==3.||k==4.||k==11.){
 float low=k==4.&&q.y<${GROUND_FLOOR.toFixed(1)}?1.:0.;float hi=k==11.||low>.5?${GROUND_FLOOR.toFixed(1)}:${FLOOR.toFixed(1)},y=k==11.||low>.5?q.y:q.y-${GROUND_FLOOR.toFixed(1)};vec3 T=normalize(cross(vec3(0.,1.,0.),N));vec3 d=normalize(vec3(dot(look,T),look.y,max(.02,-dot(look,N))));
 vec2 cell=k==4.?vec2(3.1,hi):vec2(k==11.?6.:4.5,hi),p=vec2(q.x,y),id=floor(p/cell);p-=id*cell;float r=dice(id+luck*91.);if(k==11.)r=.6+.4*r;float open_=1.;vec2 at=p;
 if(k==4.){vec2 lo=vec2(.72,.85),up=vec2(2.38,2.85);if(luck>.5){lo=vec2(.35,.32);up=vec2(2.75,2.9);}if(low>.5){lo.y=1.05;up.y=3.5;}float in_=step(lo.x,p.x)*step(p.x,up.x)*step(lo.y,p.y)*step(p.y,up.y);vec2 w=fwidth(p);in_*=1.-smoothstep(.35,1.4,max(w.x,w.y));
  if(in_>.5){at=p+d.xy/d.z*.24;float seen=step(lo.x,at.x)*step(at.x,up.x)*step(lo.y,at.y)*step(at.y,up.y);if(seen<.5){open_=0.;c*=.62+.1*fine.r;rough_=.9;}else{vec2 e=min(at-lo,up-at);float bar=max(step(min(e.x,e.y),.055),step(abs(at.x-(lo.x+up.x)*.5),.025));if(bar>.5){open_=0.;c=vec3(.055,.06,.066);rough_=.45;}}}
  else{open_=0.;float l=vAt.y/.14;c*=.88+.16*mid.r+.16*(wide.r-.5);c*=1.-.14*smoothstep(.45,.75,texture2D(grain,vec2(g.x*.13,g.y*.014)).r);c*=1.-.35*smoothstep(.35,1.4,max(w.x,w.y))*.8;rough_=.92;bump_=.35;
   if(worn>.5){float clay=smoothstep(.10,.22,max(vTint.r,max(vTint.g,vTint.b))-min(vTint.r,min(vTint.g,vTint.b)));vec3 a;vec2 b;float e;worked(g,0.,2.);a=skin;b=lies;e=dull;worked(g+luck*5.,1.,2.);a=mix(vec3(dot(a,vec3(.333))),a,.4);skin=mix(skin,mix(vec3(1.),a,.55)*mix(vec3(1.),skin,.6),clay);lies=mix(lies*.8,b*.8,clay);dull=mix(dull,e,clay);c*=mix(vec3(1.),skin,.9);lean+=lies*.6;rough_=clamp(dull,.5,1.);bump_=.15;
    // (Rain and washing leave their marks under the sills, and feet and wheels along the foot of the wall.)
    float under=smoothstep(lo.x-.12,lo.x+.1,p.x)*smoothstep(up.x+.12,up.x-.1,p.x)*smoothstep(lo.y-1.5,lo.y,p.y)*step(p.y,lo.y+.02);float run=smoothstep(.42,.72,texture2D(grain,vec2(g.x*1.7,g.y*.05+luck)).r);c*=1.-.42*under*run;float foot=low*smoothstep(1.25,.05,q.y+.7*(mid.r-.5)+.35*(fine.g-.5));c=mix(c,mix(c*vec3(.56,.50,.45),soil*.85,.75*dusted),foot*mix(.75,.88,dusted));c*=1.-.22*smoothstep(.55,.8,texture2D(grain,vec2(g.x*.5,g.y*.02+luck*3.)).r)*smoothstep(1.4,.0,hi-p.y);}}}
 else{float m=k==11.?3.:1.5;float bar=max(line(mod(p.x+m*.5,m)-m*.5,k==11.?.045:.035),max(line(p.y-.02,.05),line(p.y-(k==11.?3.5:.95),.02)));if(bar>.5){open_=0.;c=vec3(.07,.075,.08);rough_=.4;metal_=.5;}if(k==3.&&p.y>hi-.42){open_=0.;c=mix(vTint*.55,vec3(.06,.075,.085),.55);rough_=.25;}}
 if(open_>.5){glass_=1.;rough_=.05;float far_=k==11.?smoothstep(.06,.30,max(fwidth(p.x),fwidth(p.y))):smoothstep(.10,.5,max(fwidth(p.x),fwidth(p.y)));vec3 in_=vec3(0.);if(far_<1.){in_=k==11.?shop(at,vec3(cell,9.),d,dice(id+luck*91.)):k==4.?home(at,vec3(cell,5.2),d,r):room(at,vec3(cell,5.5),d,r);if(k==3.&&r>.74)in_=mix(in_,vec3(.72,.69,.63)*indoors*1.1,step(hi*(1.-(r-.74)*2.6),at.y)*.92);}
  in_=mix(in_,k==11.?vec3(.19,.155,.12):vec3(.17,.17,.17)*indoors+lamps*step(k==4.?.46:.6,r)*vec3(.36,.26,.15)*(k==4.?1.7:1.),far_);glow=in_*mix(vec3(.80,.90,.88),vTint*1.7,coat*(1.-min(1.,lamps*1.4)));c=vec3(.0);lean=(texture2D(grain,id*.37+q*.018).ba-.5)*.035;}}
else if(k==5.){vec2 p=g/vec2(.6,.3);p.x+=.5*mod(floor(p.y),2.);vec2 id=floor(p),f=fract(p);float j=max(line(f.x-.5,.494),0.);j=1.-min(smoothstep(0.,.02+fwidth(p.x),min(f.x,1.-f.x)),smoothstep(0.,.035+fwidth(p.y),min(f.y,1.-f.y)));j*=smoothstep(45.,10.,off);c*=.86+.22*dice(id)+.20*(mid.r-.5)+.14*(wide.r-.5);c*=1.-.45*j;float dark_=max(step(mod(id.y,28.),.5),step(mod(g.x+.15,8.4),.3));c*=1.-.34*dark_;rough_=.66+.25*fine.r-.18*smoothstep(.55,.7,wide.g);bump_=.14;
 if(worn>.5){vec3 was=vTint*(.86+.20*(mid.r-.5)+.14*(wide.r-.5)+.1);worked(g,3.,1.8);vec2 st=g/vec2(.6,.3);st.x+=.5*mod(floor(st.y),2.);float own=dice(floor(st)+7.);c=was*mix(vec3(1.),skin,.95)*(.88+.24*own);lean+=lies*.8;rough_=clamp(dull-.22*smoothstep(.50,.72,wide.g),.35,1.);bump_=.05;
  // (Where most people walk it is polished and paler, in corners darker; here and there something was spilt, and a stone was put in anew.)
  float spilt=smoothstep(.66,.74,texture2D(grain,g*.21+.13).r)*smoothstep(.5,.62,wide.g);c*=1.-.38*spilt;rough_-=.16*spilt;c*=1.-.24*smoothstep(.52,.76,texture2D(grain,g*.045+.7).r);c=mix(c,c*1.22,step(.975,own));}}
else if(k==6.){vec2 f=abs(fract(g/4.)-.5);float j=smoothstep(.492-fwidth(g.x)*.2,.497,max(f.x,f.y));c*=.82+.26*mid.r+.12*(fine.r-.5);c*=1.-.4*j*smoothstep(70.,14.,off);rough_=.62+.3*mid.g;bump_=.12;if(worn>.5){worked(g,4.,2.);c*=mix(vec3(1.),skin,.75);lean+=lies*.45;rough_=clamp(dull,.35,1.);c*=1.-.30*smoothstep(.58,.76,texture2D(grain,g*.09+.4).r);}}
else if(k==7.){c=mix(c,c*vec3(1.5,1.25,.7),smoothstep(.45,.7,wide.r)*.5);if(worn>.5){worked(g,6.,1.6);vec3 a=skin;vec2 l=lies;worked(g.yx*.73+.37,6.,1.6);float m=smoothstep(.4,.6,mid.g);c*=mix(a,skin,m)*(.72+.40*mid.r);lean+=mix(l,lies.yx,m)*.9;bump_=.1;}else{c*=.55+.55*fine.g+.35*mid.r;bump_=.8;}rough_=1.;}
else if(k==8.){glow=vTint*(2.+lamps*9.);c=vec3(.8);}
else if(k==9.){float b=fract(q.x/.14),id=floor(q.x/.14);c*=.75+.3*dice(vec2(id,3.))+.35*(texture2D(grain,vec2(q.x*1.3,q.y*.12)).r-.5);c*=1.-.6*smoothstep(.06,.0,min(b,1.-b))*close;rough_=.7;}
else if(k==10.){vec2 w=vec2(seconds*.012,seconds*.008);lean=(texture2D(grain,g*.16+w).ba+texture2D(grain,g*.37-w*1.3).ba-1.)*mix(.02,.16,smoothstep(160.,12.,off));c=vec3(.012,.045,.045);rough_=.03;glass_=.5;}
else if(k==12.){c*=.70+.45*mid.r+.30*(fine.g-.5);rough_=1.;bump_=1.;}
else if(k==13.){vec2 f=fract(q/vec2(.9,1.5)),e=min(f,1.-f);c=mix(vec3(.012,.022,.06),vec3(.35,.37,.4),max(line(min(e.x,e.y),.03),0.));vec2 h=abs(fract(q/.15)-.5);c+=.02*step(.47,max(h.x,h.y))*close;rough_=.12;}
else if(k==14.){c*=.94+.12*mid.r;rough_=.5;if(worn>.5){worked(g*1.3,2.,2.5);c*=mix(1.,dot(skin,vec3(.333)),.8);c=mix(c,c*.35+.05,smoothstep(.60,.70,texture2D(grain,g*.8).r)*smoothstep(.45,.6,mid.g)*close*${chips.toFixed(2)});rough_=.35+.4*dull;}}
else if(k==15.){float r=abs(fract(g.x/1.4)-.5)*2.;c=mix(vec3(.10,.065,.04),c*(.6+.7*fine.g),smoothstep(.75,.35,r+.4*(fine.r-.5)));rough_=1.;bump_=.8;}
else if(k==17.){float tall=fract(luck)*16.;vec3 p3=advert(q,tall,floor(luck),vTint);vec2 dot_=abs(fract(q*vec2(96.,96.))-.5);float grid=smoothstep(.5,.3,max(dot_.x,dot_.y));p3*=mix(1.,.55+.6*grid,smoothstep(26.,6.,off));vec2 e=min(q,vec2(1.,tall)-q);p3*=smoothstep(0.,.02,min(e.x,e.y));glow=p3*(.75+lamps*1.9);c=vec3(.02);rough_=.2;}
else if(k==18.){c=vTint*.75+.02;rough_=.05+.12*smoothstep(.5,.75,mid.r);metal_=.85;c+=vec3(.05,.045,.04)*smoothstep(.55,.8,wide.r*.5+fine.r*.5);}
else if(k==40.){/* cloth, thick and creased */c*=.90+.16*mid.r;lean=sin(g*326.)*.10*smoothstep(7.,1.5,off)+(texture2D(grain,g*1.7).ba-.5)*1.5*close;c*=1.-.16*smoothstep(.5,.8,texture2D(grain,g*1.1+.4).r);rough_=.95;}
else if(k==19.){glow=vTint*(.75+lamps*1.5);c=vTint*.3;rough_=.3;}
// (Red dust that came in on boots and wheels: along the foot of all that stands, and in drifts on the stones.)
if(dusted>0.&&glass_<.5&&k!=40.&&k!=8.&&k!=17.&&k!=19.&&k!=7.){float s=an.y<.6?smoothstep(.75,.0,vAt.y+.45*(mid.r-.5)+.3*(fine.g-.5))*.42:k==5.||k==6.?smoothstep(.54,.80,mid.r*.45+wide.g*.35+fine.r*.2)*(k==6.?.32:.5):0.;c=mix(c,mix(soil,vec3(dot(soil,vec3(.3,.5,.2))),.3)*(.75+.5*fine.r),s*dusted);rough_=mix(rough_,1.,s*dusted);}
${more}if(sandy>0.&&N.y>.6&&glass_<.5&&k!=8.){float s=smoothstep(.62-.3*sandy,.86-.25*sandy,mid.r*.5+wide.r*.42+fine.g*.16);c=mix(c,soil*(.8+.4*fine.r),s*min(1.,sandy*1.4)*.85);rough_=mix(rough_,1.,s);}
if(sandy>0.&&an.y<.5&&glass_<.5)c=mix(c,soil,smoothstep(1.6,0.,vAt.y)*sandy*.45*(.4+mid.r));
diffuseColor.rgb=c;lean+=(fine.ba-.5)*bump_*(.3+.7*close);vec3 leans=(viewMatrix*vec4(-gu*lean.x-gv*lean.y,0.)).xyz;
`;
/** Where a dome is left open for the passages: `ways` has a bit for each of its six sides (city.js sideOf), `vFrom` is measured from its middle. Drawn in no place inside a passage. */
export const OPEN = `varying vec3 vFrom;varying float vWays;void opened(){float a=atan(vFrom.z,vFrom.x),k=floor((a-.5235988)/1.0471976+.5),t=a-(k*1.0471976+.5235988),l=length(vFrom.xz),w=abs(sin(t)*l)/2.92;k=mod(k+6.,6.);if(cos(t)*l>48.&&w<1.&&vFrom.y<sqrt(1.-w*w)*3.27&&mod(floor(floor(vWays+.5)/exp2(k)),2.)>.5)discard;}`;
// Land and water that end softly, so that what lies behind shows there: `rim` is where they begin to go and where they are gone, in metres from the middle.
export const RIM = "uniform vec2 rim;float within(vec3 at){return 1.-smoothstep(rim.x,rim.y,length(at.xz));}";
export const OVER = { blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, premultipliedAlpha: true };
/** `extra`: another world's own kinds: { key, head (GLSL before main), kinds (GLSL that goes on after the last kind), seen (what stands in for seenFar), chips (how much of its paint has come off: 1 as out in the street) }. */
export const createStuff = (all, { both = false, open = false, extra = null, rim = null } = {}) => {
  surfacesReady(); const m = new MeshStandardMaterial({ side: both ? DoubleSide : FrontSide, ...(rim ? OVER : {}) });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, surfaces);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 tint;attribute vec4 stuff;varying vec3 vAt;varying vec3 vOut;varying vec4 vStuff;varying vec3 vTint;")
      .replace("#include <project_vertex>", "#include <project_vertex>\n{vec4 q=vec4(transformed,1.);vec3 n=objectNormal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;n=mat3(instanceMatrix)*n;\n#endif\nvAt=(modelMatrix*q).xyz;vOut=normalize(mat3(modelMatrix)*n);vStuff=stuff;vTint=tint;\n#ifdef USE_INSTANCING_COLOR\nvTint*=instanceColor;\n#endif\n}");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${HEAD}${extra?.head || ""}`).replace("#include <color_fragment>", BODY(extra?.kinds || "", extra?.chips))
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=rough_;").replace("#include <metalnessmap_fragment>", "float metalnessFactor=metal_;")
      .replace("#include <normal_fragment_maps>", "normal=normalize(normal+leans);")
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance+=glow;")
      .replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\nif(glass_>.9){material.specularColor=mix(vec3(.10,.125,.13)*(mirrors>.5?.35:1.)*(1.-.62*min(1.,lamps*1.4)),vTint*.55,coat);material.specularColorBlended=material.specularColor;float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),5.);totalEmissiveRadiance*=.86*(1.-fr);if(mirrors>.5){vec3 off_=reflect(look,normalize(N-(gu*lean.x+gv*lean.y)*.3));totalEmissiveRadiance+=mirrored(off_,vAt,N)*(.24+.76*fr)*mix(vec3(1.),vTint*1.7,coat);}}")
      .replace("#include <opaque_fragment>", "if(any(isnan(outgoingLight))||any(isinf(outgoingLight)))outgoingLight=vec3(.1);outgoingLight=SEEN(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>".replace("SEEN", extra?.seen || "seenFar"));
    if (rim) { s.uniforms.rim = rim; s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${RIM}`).replace("#include <opaque_fragment>", "diffuseColor.a=within(vAt);\n#include <opaque_fragment>"); }
    if (open) { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float ways;varying vec3 vFrom;varying float vWays;").replace("#include <project_vertex>", "#include <project_vertex>\nvFrom=transformed;vWays=ways;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${OPEN}`).replace("#include <clipping_planes_fragment>", "opened();\n#include <clipping_planes_fragment>"); }
  };
  m.customProgramCacheKey = () => `walk-stuff${open ? "-open" : ""}${extra ? `-${extra.key}` : ""}${rim ? "-rim" : ""}`; return m;
};
