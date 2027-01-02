/*! Open Historia — made worlds, boarding: what the inside of a ship is made of © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Painted steel worn bare at its edges, a deck of plates that mirrors, rubber, leather, screens one can read: surfaces of their own for the shapes of kitSteel.js and the rooms made of it, drawn inside the engine's own look for things (look.js).
// A room is lit by its own long lamps, by sums (`rooms`: for each its `lamps`: from, to, colour, how strong, which way they shine): so steel gets their long soft lights, and nothing has to be drawn twice for it.
import { Vector3, Vector4 } from "three";
import { OF } from "../net.js";
import { rgb } from "../noise.js";
import { ROOMS } from "./plan.js";

const own = (code, y = 0) => Object.freeze({ kind: OF.metal, skin: () => [y, 20 + code] });
/** Surfaces for `sheet`. `edge`: of a plate, 0 at its rim and 1 within; `on`: a place of deckArt.js' sheet, laid from (0, 0) to (1, 1). */
export const S = Object.freeze({
  paint: (edge) => ({ kind: OF.metal, skin: (u, v) => [edge ? edge(u, v) : 1, 21] }), steel: (edge) => ({ kind: OF.metal, skin: (u, v) => [edge ? edge(u, v) : 1, 22] }), floor: own(3), rubber: own(4), leather: own(5), cloth: own(10), pipe: own(6), tube: own(7), /** A lamp, so bright. */ lit: (k = 1) => own(8, k),
  /** Slots lying one over the other, so many. */ slots: (many) => ({ kind: OF.metal, skin: (u, v) => [v * many, 29] }), bolt: { kind: OF.metal, skin: (u, v) => [u, 50 + v * 0.98] },
  screen: ([x, y, w, h]) => ({ kind: OF.metal, skin: (u, v) => [x + u * w, 40 + (y + (1 - v) * h) * 0.98] }), mark: ([x, y, w, h]) => ({ kind: OF.metal, skin: (u, v) => [x + u * w, 42 + (y + (1 - v) * h) * 0.98] }), keys: ([x, y, w, h]) => ({ kind: OF.metal, skin: (u, v) => [x + u * w, 44 + (y + (1 - v) * h) * 0.98] }),
});
const MOST = 44, STAND = 52, MANY = Object.keys(ROOMS).length;
const HEAD = `uniform vec4 dkA[${MOST}],dkB[${MOST}],dkC[${MOST}],dkD[${MOST}],dkS[${STAND}];uniform vec4 dkRoom[${MANY}],dkOf[${MANY}];uniform float dkHigh[${MANY}];uniform vec3 dkUp,dkAir;
/* (Which room a point belongs to: the one it lies in, or nearest to. Its lamps and what stands there are one stretch of the lists, dkOf.) */
int dkIn(vec3 p){int k=0;float l=1e9;for(int i=0;i<${MANY};i++){vec4 b=dkRoom[i];float d=max(max(b.x-p.x,p.x-b.z),max(b.y-p.z,p.z-b.w));if(d<l){l=d;k=i;}}return k;}
vec3 dkLot(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
float dkSeam(float x,float each,float px){float e=abs(fract(x/each+.5)-.5)*each;return (1.-smoothstep(.004,.006+px,e))*min(1.,.010/max(px,.002));}
/* (All long lamps of the room: what of them falls here, and what of them is seen in the surface.) */
void dkLit(int room,vec3 p,vec3 n,vec3 r,float rough,out vec3 falls,out vec3 seen){falls=vec3(0.);seen=vec3(0.);for(int i=int(dkOf[room].x);i<int(dkOf[room].y);i++){vec4 C=dkC[i];vec3 a=dkA[i].xyz,d=dkB[i].xyz-a;float long_=max(length(d),1e-3);d/=long_;vec3 q=p-a;float s=clamp(dot(q,d),0.,long_);vec3 l=a+d*s-p,m=a+d*long_*.5-p;float h=max(length(l),.12);vec3 k=l/h;
float t0=dot(q,d),perp=max(length(q-d*t0),.12),span=(atan((long_-t0)/perp)+atan(t0/perp))/perp,face=dot(-k,dkD[i].xyz)*.5+.5;face=mix(1.,face*face*1.6,dkD[i].w);falls+=C.rgb*C.w*span*face*(.6*max(0.,dot(n,k))+.4*max(0.,dot(n,normalize(m))));
/* (Where the look, thrown back, comes nearest to the lamp.) */
float rd=dot(r,d),u=clamp((dot(r,q)*rd-dot(q,d))/max(1e-3,1.-rd*rd)*-1.,0.,long_);vec3 w=a+d*u-p;float far=length(w);if(dot(w,r)<=0.||dot(w,n)<=0.)continue;w/=far;float wide=dkA[i].w/far,sp=rough*rough*.9+wide,off_=length(cross(w,r));seen+=C.rgb*dkB[i].w*exp(-off_*off_/(sp*sp))*min(1.,wide/sp)*mix(1.,step(0.,dot(-w,dkD[i].xyz)+.25),dkD[i].w);}}
/* (Less light comes into corners, and under and beside what stands about.) */
float dkHollow(int room,vec3 p,vec3 n){float lies=step(.7,n.y),a=1.;if(p.y<.12&&lies>.5){vec4 dkR=dkRoom[room];for(int i=int(dkOf[room].z);i<int(dkOf[room].w);i++){vec4 b=dkS[i];vec2 e=max(abs(p.xz-b.xy)-b.zw,0.);a*=mix(.30,1.,smoothstep(0.,.75,length(e)));}vec2 e=min(p.xz-dkR.xy,dkR.zw-p.xz);a*=mix(.35,1.,smoothstep(.3,1.5,min(e.x,e.y)));}else if(lies<.5)a*=mix(.50,1.,smoothstep(0.,.55,p.y))*mix(.55,1.,smoothstep(0.,.8,dkHigh[room]-p.y));return a;}`;
const BODY = `if(of_==15.&&vStuff.z>19.5){float is_=floor(vStuff.z+.001)-20.,y_=vStuff.y;vec3 flat_=normalize(cross(dFdx(vAt),dFdy(vAt))),n_=(is_>=5.&&is_<7.5)?N:flat_;if(dot(n_,look)>0.)n_=-n_;vec3 a_=abs(flat_),U_,V_;vec2 q_;
if(a_.y>.72){q_=vAt.zx;U_=vec3(0.,0.,1.);V_=vec3(1.,0.,0.);}else if(a_.x>a_.z){q_=vAt.zy;U_=vec3(0.,0.,1.);V_=vec3(0.,1.,0.);}else{q_=vAt.xy;U_=vec3(1.,0.,0.);V_=vec3(0.,1.,0.);}
int room_=dkIn(vAt+n_*.25);float px_=max(length(dFdx(q_)),length(dFdy(q_))),near2=smoothstep(.02,.004,px_),near3=smoothstep(.006,.0015,px_),rough2=.5,hid=dkHollow(room_,vAt,n_),wear=0.,mirror_=0.;vec3 dye_=vDye,F_=vec3(.045),glows=vec3(0.);vec2 lean2=vec2(0.);vec4 big_=texture2D(grain,q_*.13),mid2=texture2D(grain,q_*.71+.3),small=texture2D(grain,q_*3.7+.1);
if(is_<2.5){/* Painted steel: chipped along its rims, rubbed, with runs of dirt. Or the same, never painted. */
 float hair=(texture2D(grain,q_*vec2(1.3,41.)).g-.5)*near2,rim2=1.-clamp(y_,0.,1.);rim2=rim2*rim2;float chip=small.r*.34+texture2D(grain,q_*9.7+.6).g*.44+mid2.g*.22,run=texture2D(grain,vec2(q_.x*1.1,q_.y*.05)).g*.7+texture2D(grain,vec2(q_.x*7.,q_.y*.16)).r*.3,scr=texture2D(grain,(q_*mat2(.94,.34,-.34,.94))*vec2(.9,31.)).r;
 if(is_<1.5){wear=smoothstep(.600,.625,chip*.80+rim2*.20)*max(near2,.3);wear=max(wear,smoothstep(.79,.83,scr)*near2*.5);dye_=vDye*(.88+.26*big_.r)*(1.-.17*smoothstep(.53,.68,run)*step(a_.y,.72))*(.94+.12*small.g);rough2=.40+.22*(mid2.b-.5)+.10*(small.r-.5);F_=vec3(.05);lean2=(small.ba-.5)*.05*near2;
  float lip=smoothstep(.575,.60,chip*.80+rim2*.20)*(1.-wear);dye_*=1.-.45*lip*near2;}
 else{wear=.55+.45*smoothstep(.35,.6,chip+rim2*.3);}
 vec3 bare_=mix(vec3(.30,.31,.32),vDye*1.3,is_>1.5?.75:0.)*(.8+.5*hair+.3*(mid2.r-.5));dye_=mix(dye_,bare_*.22,wear);F_=mix(F_,bare_*1.25,wear);rough2=mix(rough2,.34+.2*(mid2.g-.5)+.1*hair,wear);lean2.y+=hair*.08*wear;}
else if(is_<3.5){/* The deck: plates with seams and bolts, a way of raised lozenges in the middle, trodden bright where people walk. */
 vec2 p=vAt.xz;float way=1.-step(1.5,abs(p.x));vec2 size=way>.5?vec2(1.5,2.):vec2(2.,1.5),g=(p+vec2(way>.5?1.5:0.,0.))/size,id=floor(g),f=min(fract(g),1.-fract(g))*size;vec3 each=dkLot(id+way*31.);float e=min(f.x,f.y),seam=(1.-smoothstep(.006,.009+px_,e))*min(1.,.014/max(px_,.004));
 float bolt=(1.-smoothstep(.016,.019+px_,length(f-.09)))*near2;vec2 dip=(f-.09)/.018*bolt;
 float scr=texture2D(grain,(p*mat2(.8,.6,-.6,.8))*vec2(.7,23.)).r,scr2=texture2D(grain,(p*mat2(.9,-.43,.43,.9))*vec2(19.,.5)).g,scuff=max(smoothstep(.66,.74,scr),smoothstep(.68,.76,scr2))*near2;
 rough2=.30+.16*(each.x-.5)+.14*(big_.g-.5)+.20*(small.r-.5)*near2;F_=vec3(.13)*(.8+.5*each.y);dye_=vDye*(.8+.4*each.z)*(.85+.3*mid2.r)*(1.-.15*smoothstep(.5,.7,big_.b));lean2=(mid2.ba-.5)*.009*near2+(each.xy-.5)*.005;
 if(way>.5){vec2 t=p*8.5;float odd=mod(floor(t.x)+floor(t.y),2.);vec2 c_=fract(t)-.5;c_=odd>.5?c_:c_.yx;c_=vec2(c_.x+c_.y,c_.y-c_.x)*.7071;float up=1.-smoothstep(.75,1.,length(c_/vec2(.43,.13))),k=smoothstep(.022,.006,px_);rough2=mix(rough2,.24,up*k);F_*=1.+1.1*up*k;dye_*=mix(1.,mix(.72,1.35,up),k);lean2+=c_*up*(1.-up)*3.*k;}
 dye_=mix(dye_,vec3(.13,.13,.13)*.6,scuff*.35);F_*=1.+.5*scuff;dye_*=1.-.85*seam;F_*=1.-.85*seam;dye_*=1.-.3*bolt;lean2+=dip*.25*near3;mirror_=1.-seam;}
else if(is_<4.5){rough2=.62+.2*(small.r-.5);dye_*=.9+.2*mid2.r;lean2=(small.ba-.5)*.07*near2;F_=vec3(.035);}
else if(is_<5.5){/* Leather: fine creases, shining where it has been sat on. */float cr=texture2D(grain,q_*11.).g;dye_*=.75+.5*cr*near2+.25*(1.-near2);rough2=.40+.25*(mid2.r-.5);lean2=(texture2D(grain,q_*9.).ba-.5)*.35*near2;F_=vec3(.05);}
else if(is_<6.5){rough2=.38+.2*(mid2.g-.5);wear=smoothstep(.66,.72,small.r*.5+mid2.g*.5)*near2;dye_=mix(vDye*(.85+.3*big_.r),vec3(.07),wear);F_=mix(vec3(.05),vec3(.4),wear);}
else if(is_<7.5){rough2=.26+.15*(mid2.g-.5);F_=min(vDye*1.3+.05,vec3(.7));dye_=vDye*.15;}
else if(is_<8.5){glows=vDye*y_;dye_*=.2;}
else if(is_<9.5){float s_=fract(y_),w_=fwidth(y_);float in_=mix(smoothstep(.34,.34+w_+.02,s_)*(1.-smoothstep(.94-w_,.96,s_)),.55,smoothstep(.3,.8,w_));dye_*=mix(1.15,.05,in_);F_*=1.-in_;rough2=.45;hid*=mix(1.,.3,in_);lean2.y=(1.-in_)*(.17-s_)*1.6*smoothstep(.5,.2,w_);}
else if(is_<10.5){/* Wool and linen: threads, and folds that catch no light. */vec2 w_=sin(q_*1500.)*smoothstep(.0014,.0005,px_);rough2=.95;F_=vec3(.02);dye_*=(.8+.4*mid2.r)*(1.+.2*w_.x*w_.y);}
else if(is_<29.5){/* What is drawn on the sheet: screens that shine, stencils worn off in places, keys. */
 vec2 o_=vec2(y_,fract(vStuff.z+.001)/.98-.001);vec2 dx=dFdx(o_),dy=dFdy(o_);vec4 a=textureGrad(art,o_,dx,dy);vec3 c2=a.rgb*a.rgb;
 if(is_<21.5){float rows=.92+.08*sin(o_.y*2048.*1.57)*smoothstep(.0016,.0004,length(dy)+length(dx));glows=c2*1.55*rows;dye_=vec3(.004);rough2=.10+.10*(mid2.r-.5);F_=vec3(.05);}
 else if(is_<23.5){if(a.a<.5||small.r*.5+mid2.g*.5>.68)discard;dye_=vDye*(.8+.3*mid2.r);rough2=.55;}
 else{float m=max(a.r,max(a.g,a.b));dye_=c2*.8;glows=c2*smoothstep(.62,.8,m)*1.1;rough2=.38;}}
else{vec2 c_=vec2(y_,fract(vStuff.z+.001)/.98)*2.-1.;float l=length(c_);if(l>1.)discard;rough2=.32;F_=min(vDye*1.3,vec3(.6));dye_=vDye*.25;float slot=(1.-smoothstep(.10,.16,abs(c_.x*.8+c_.y*.6)))*step(l,.62);F_*=1.-.8*slot;dye_*=1.-.6*slot;lean2=c_*smoothstep(.5,1.,l)*.8;}
vec3 n2=normalize(n_+U_*lean2.x+V_*lean2.y);float nv=clamp(-dot(n2,look),.03,1.);vec3 r_=reflect(look,n2),Fr=F_+(max(vec3(1.-rough2),F_)-F_)*pow(1.-nv,5.),falls_,seen_;dkLit(room_,vAt+n_*.01,n2,r_,clamp(rough2,.08,.9),falls_,seen_);
/* (The room itself, as a surface shows it: lighter to the sides, where its walls are lit.) */
vec3 about_=dkAir*(.55+.9*(1.-abs(r_.y)))*(.8+.4*mid2.r),all_=falls_*hid+mix(dkAir,dkUp,n2.y*.5+.5)*hid;seen_*=mix(hid,1.,.5);
#ifdef FINE
if(mirror_>0.&&mfOver<-9e3&&abs(mfFlat)<.1){vec2 u=gl_FragCoord.xy/mfDots+vec2(n2.x*.5,-n2.z*.8);float l=rough2*rough2*mix(.10,.30,smoothstep(1.,9.,off)),h=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;vec3 m=vec3(0.);for(int k=0;k<14;k++){float s=(float(k)-6.5+h)/6.5;vec2 e=vec2(s*l*.22*(mod(float(k),2.)*2.-1.),s*l);m+=mfOpen(texture2D(mfMirror,clamp(u+e,.002,.998)).rgb);}seen_=mix(seen_*.5+about_,m*.0714,mirror_);about_=vec3(0.);}
#endif
outgoingLight=dye_*(all_+reflectedLight.directDiffuse*.55/max(diffuseColor.rgb,vec3(.02)))+(seen_+about_)*Fr+glows;}`;

// A room one can't see into is left out before any of its points is painted: behind a wall it would cost as much as before it.
const HIDES = `#include <fog_vertex>\nfor(int i=0;i<${MANY};i++){vec4 b=dkRoom[i];if(dkShow[i]<.5&&vAt.x>b.x&&vAt.z>b.y&&vAt.x<b.z&&vAt.z<b.w)gl_Position=vec4(0.,0.,9.,1.);}`;
/** The lamps and what stands about, as the shader wants them. */
const numbers = ({ rooms, up, air }) => {
  const ids = Object.keys(ROOMS), lamps = ids.flatMap((id) => rooms[id].lamps), stand = ids.flatMap((id) => rooms[id].stand), upTo = (key) => { let sum = 0; return ids.map((id) => [sum, (sum += rooms[id][key].length)]); }, a = upTo("lamps"), b = upTo("stand");
  const four = (rows, many, make) => ({ value: Array.from({ length: many }, (_, n) => (rows[n] ? new Vector4(...make(rows[n])) : new Vector4())) }); if (lamps.length > MOST || stand.length > STAND) throw new Error("deckSkin.js: more lamps or things than it has room for");
  return { dkA: four(lamps, MOST, (l) => [...l.from, l.wide]), dkB: four(lamps, MOST, (l) => [...l.to, l.bright]), dkC: four(lamps, MOST, (l) => [...rgb(l.colour), l.strong]), dkD: four(lamps, MOST, (l) => (l.way ? [...l.way, 1] : [0, 0, 0, 0])), dkS: four(stand, STAND, (b) => b), dkOf: { value: ids.map((_, n) => new Vector4(...a[n], ...b[n])) }, dkHigh: { value: Object.values(ROOMS).map((r) => r.high) }, dkUp: { value: new Vector3(...rgb(up)) }, dkAir: { value: new Vector3(...rgb(air)) }, dkRoom: { value: Object.values(ROOMS).map((r) => new Vector4(r.x0, r.z0, r.x1, r.z1)) }, dkShow: { value: Object.keys(ROOMS).map(() => 1) } };
};
/** Puts these surfaces into the engine's look for things, before it is first made ready. */
export const surfaced = (look, lit) => {
  if (look.userData.deck) return look.userData.deck; const was = look.onBeforeCompile, key = look.customProgramCacheKey(), END = "outgoingLight=wetted(outgoingLight,vAt);", own_ = numbers(lit), names = Object.keys(ROOMS); look.userData.deck = { /** Only these rooms are drawn (a Set of their names). */ shows(seen) { names.forEach((name, n) => { own_.dkShow.value[n] = seen.has(name) ? 1 : 0; }); } };
  look.onBeforeCompile = (s, r) => { was.call(look, s, r); Object.assign(s.uniforms, own_); if (!s.fragmentShader.includes(END)) throw new Error("the look for things has changed: deckSkin.js finds no place in it"); if (!s.vertexShader.includes("#include <fog_vertex>")) throw new Error("the look for things has changed: deckSkin.js finds no place in its shapes"); s.vertexShader = s.vertexShader.replace("void main() {", `uniform vec4 dkRoom[${names.length}];uniform float dkShow[${names.length}];\nvoid main() {`).replace("#include <fog_vertex>", HIDES); s.fragmentShader = s.fragmentShader.replace("void main() {", `${HEAD}\nvoid main() {`).replace(END, `${BODY}\n${END}`); }; look.customProgramCacheKey = () => `${key}-deck`; look.needsUpdate = true; return look.userData.deck;
};
