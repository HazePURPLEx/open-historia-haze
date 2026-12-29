/*! Open Historia — what the Hurn build with: black stone, forged iron, lacquered plates and fire, in a canyon of red rock © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// More kinds for ../stuff.js (its `extra`). The only light but the sun is fire. Deep in the canyon little of the sky is seen, and what the forge pours down the street lights the walls.
import { ShaderChunk } from "three";
import { STOREY, TOP } from "./plan.js";

/** `rock`: the canyon's own, cut smooth and hollowed out under the holds; `ground`: its floor; `stone`: walls of black blocks; `rooms`: the same with deep slits, lit from inside; `iron`: forged plates; `plate`: roofs of lacquered plates; `horn`: ringed, like their own; `fire`: what glows; `cloth`; `paving`. */
export const HOLD_KIND = Object.freeze({ rock: 200, ground: 201, stone: 202, rooms: 203, iron: 204, plate: 205, horn: 206, fire: 207, cloth: 208, paving: 209 });
export const HUES = Object.freeze({ rock: "#a4583a", sand: "#a5653f", stone: "#433a37", dark: "#2f2927", iron: "#4b4542", lacquer: "#ffffff", horn: "#4a413b", fire: "#ff6a1f", cloth: "#6d1511", bone: "#b7a68d" });

/** The layers of the Hurn world's rock, from the canyon's floor up, as its own ground has them (open/canyons.js in the wild), so that a band in these walls goes on in those: [how thick, how much of it is the soft rock at its foot, the colour of the soft, of the hard]. */
const LAYERS = [
  [34, 0.46, [0.2, 0.058, 0.028], [0.34, 0.112, 0.05]], [52, 0.34, [0.24, 0.07, 0.032], [0.42, 0.17, 0.085]], [22, 0.5, [0.13, 0.038, 0.024], [0.3, 0.088, 0.04]],
  [44, 0.4, [0.27, 0.085, 0.04], [0.47, 0.165, 0.062]], [70, 0.3, [0.19, 0.055, 0.028], [0.39, 0.135, 0.06]], [28, 0.55, [0.42, 0.2, 0.105], [0.58, 0.31, 0.16]],
  [38, 0.42, [0.16, 0.046, 0.026], [0.36, 0.11, 0.046]], [60, 0.36, [0.25, 0.075, 0.034], [0.45, 0.18, 0.09]], [26, 0.5, [0.12, 0.036, 0.022], [0.27, 0.078, 0.036]],
];
const FIRE = "vec3(1.,.42,.11)";
const HEAD = `uniform float forge;
float axisAt(float z){float a=20.*sin((z+165.)/230.);return mix(0.,a,smoothstep(-420.,-165.,z));}
// How much of the sky a place sees, and what the poured iron in the street and the fire in the gate throw at it.
float openTo(vec3 p,vec3 n){float up=clamp(p.y/${TOP}.,0.,1.);return mix(.70,1.,pow(up,.85))*(.72+.28*n.y);}
vec3 thrown(vec3 p,vec3 n){vec3 l=vec3(axisAt(p.z)-p.x,.1-p.y,0.);float d=length(l)+.6,on=smoothstep(-142.,-120.,p.z)*smoothstep(126.,112.,p.z);vec3 a=${FIRE}*on*(.25+.75*max(0.,dot(n,l/d)))*1.0/(d+.08*d*d);
vec3 g=vec3(1.3,15.,-154.)-p;float e=length(g);a+=${FIRE}*max(0.,.2+.8*dot(n,g/e))*smoothstep(4.,-10.,g.z)*260./(120.+e*e);return a*forge;}
`;
const KINDS = `
#define TRI(s,o) (texture2D(grain,vAt.zy*(s)+(o))*tw.x+texture2D(grain,vAt.xz*(s)+(o))*tw.y+texture2D(grain,vAt.xy*(s)+(o))*tw.z)
if(k>199.){vec3 tw=pow(an,vec3(3.));tw/=tw.x+tw.y+tw.z;float side_=1.-an.y,px=max(fwidth(q.x),fwidth(q.y));
if(k==200.){
 // Beds of sandstone: broad ones by their height, thin ones in them; soft ones darker and crumbling, black varnish running down from every ledge.
 vec4 big=TRI(.0065,.2),t1=TRI(.05,.1),t2=TRI(.21,.5),t3=TRI(.9,.3);float cut_at=0.,h=vAt.y+5.*(big.r-.45)+.9*(t1.r-.45),b1=texture2D(grain,vec2(h*.0125,.31+big.g*.02)).r,b2=texture2D(grain,vec2(h*.052,.77)).r,b3=texture2D(grain,vec2(h*.23,.13+t1.r*.03)).r;
 float at_=mod(h,${LAYERS.reduce((sum,[thick])=>sum+thick,0).toFixed(1)}),low_=0.;vec3 soft_=vec3(.2,.06,.03),hard_=vec3(.4,.14,.06);${LAYERS.map(([thick,share,soft,hard])=>`if(at_>=low_){soft_=vec3(${soft});hard_=vec3(${hard});cut_at=smoothstep(${(share-.05).toFixed(2)},${(share+.05).toFixed(2)},(at_-low_)/${thick.toFixed(1)});}low_+=${thick.toFixed(1)};`).join("")}
 float s=b1*.62+b2*.38;c=mix(soft_,hard_,cut_at)*mix(.50,1.0,smoothstep(.28,.68,s));float thin_=smoothstep(.45,.65,t1.g*.5+big.g*.5);c*=mix(1.,.80+.42*smoothstep(.2,.8,b3),thin_);c*=.70+.36*t2.r+.30*(t3.g-.2);
 vec2 e=an.x>an.z?vAt.zy:vAt.xy;float run=texture2D(grain,vec2(e.x*.019,e.y*.0021)).r*.55+texture2D(grain,vec2(e.x*.071,e.y*.006)).r*.25+big.g*.35,var_=smoothstep(.50,.66,run)*side_;c=mix(c,vec3(.046,.022,.018)*(.7+.6*t2.r),var_*.72*(1.-luck*.4));
 // (Joints: long upright cracks, broken where a bed ends.)
 float jw=abs(texture2D(grain,vec2(e.x*.017+.006*t2.r,big.g*.4+e.y*.0024)).r-.5),jn=abs(texture2D(grain,vec2(e.x*.061+.01*t2.g,.4+e.y*.0065)).r-.5);float crack=max(smoothstep(.012,.002,jw),.6*smoothstep(.014,.002,jn)*smoothstep(.5,.6,t1.r))*side_*(1.-luck);c*=1.-.72*crack;
 float part=smoothstep(.10,.0,abs(fract(h*.40)-.5))*side_;c*=1.-.24*part*smoothstep(.9,.2,px);lean.y=((b3-.5)*.7*thin_+(b2-.5)*.3)*side_;{vec3 fn=normalize(cross(dFdx(vAt),dFdy(vAt)));fn*=sign(dot(fn,N));vec3 df=fn-N;lean-=vec2(dot(df,gu),dot(df,gv))*.95*smoothstep(3.,16.,off);}lean+=(t2.ba-.5)*vec2(1.6)*(1.-luck*.6)+(t1.ba-.5)*1.4*(1.-luck*.7);
 // (Thin beds: a dark undercut line at each, and between two of them blocks that have parted.)
 float bh=h*.78+.35*sin(h*.9),bi=floor(bh),bf=fract(bh),bed_=dice(vec2(bi,5.)),near_b=smoothstep(.55,.08,px);float under_=smoothstep(.0,.10,bf)*smoothstep(1.,.80,bf);float bx=e.x*(.16+.30*bed_)+bed_*19.+.5*t1.r,bw=abs(fract(bx)-.5),gap_=smoothstep(.482,.497,bw)*step(.45,dice(vec2(floor(bx+.5),bi)));c*=1.-(.40*(1.-under_)+.45*gap_)*side_*near_b*(1.-luck)*(.35+.65*thin_);c*=1.+.16*(dice(vec2(floor(bx),bi+9.))-.5)*side_*near_b*(1.-luck);lean.y+=(smoothstep(.22,.0,bf)-smoothstep(.78,1.,bf))*.55*side_*near_b*(1.-luck);
 // (Sand lies wherever it can.)
 float sand_=smoothstep(.42,.80,N.y+.30*(t2.r-.5));c=mix(c,vec3(.36,.155,.075)*(.80+.4*t2.r),sand_*(1.-.35*luck));lean*=1.-.6*sand_;rough_=.96;bump_=.8;
 if(luck>.02&&side_>.6){
  // Dressed by hand: long strokes of the chisel, and galleries hollowed out, storey over storey, pillars left standing between them.
  float cut_=smoothstep(.35,.8,luck);float st_=sin((e.x*.9+e.y*.5)*13.+t1.r*8.)*close;c=mix(c,c*(1.+.10*st_)+vec3(.02,.008,.005),cut_);lean+=vec2(.12,.07)*st_*cut_;
  float W=5.4,H_=6.4;vec2 g_=vec2(e.x/W,(vAt.y+.8)/H_),id=floor(g_),f=(fract(g_)-vec2(.5,0.))*vec2(W,H_);float zone=smoothstep(.40,.52,texture2D(grain,vec2(id.x*.031+an.x,id.y*.17)).r)*step(.7,luck)*step(1.,id.y),r=dice(id+3.7),hw=1.75,sp=3.0;
  float arch=f.y>sp?length(vec2(abs(f.x)+2.2,f.y-sp))-(2.2+hw):max(abs(f.x)-hw,.9-f.y),lx=1.-smoothstep(.4,2.5,px);
  if(zone>.5&&arch<.42){float fr=smoothstep(.0,-.05-px,arch);vec3 d=vec3(an.x>an.z?look.z:look.x,look.y,max(.05,-dot(look,N)));
   vec2 at_=f+d.xy/d.z*2.6;float back=max(abs(at_.x)-W*.72,at_.y-5.);vec3 in_=mix(vec3(.075,.026,.015),vec3(.030,.013,.010),smoothstep(0.,1.5,back))*(.6+.8*t2.r);float fire_=step(.55,r)*exp(-pow(length((at_-vec2((r-.75)*3.,1.5))*vec2(.8,.6)),2.)*.55);vec3 gl=${FIRE}*(fire_*1.5+step(.55,r)*.10);gl*=.8+.25*sin(seconds*(3.+4.*r)+id.x*7.);
   c=mix(c*(.62+.3*smoothstep(.42,.2,arch)),in_,fr*lx);glow+=gl*fr*mix(.35,1.,lx);c=mix(c,vec3(.06,.03,.022),(1.-lx)*.45*fr);lean*=1.-fr;}}}
else if(k==201.){vec4 t1=TRI(.021,.2),t2=TRI(.11,.6);c=vec3(.255,.118,.066);c=mix(c,vec3(.175,.076,.045),smoothstep(.30,.70,t1.r));c*=.70+.45*t2.r+.25*(fine.g-.4);float peb=smoothstep(.62,.70,texture2D(grain,g*1.3).r)*close;c=mix(c,vec3(.10,.045,.032)*(.7+fine.g),peb*.8);lean+=(t2.ba-.5)*.7;rough_=1.;bump_=1.1;}
else if(k==202.||k==203.){
 // Black blocks in courses of their own height, their edges worn round, red dust in the joints and on whatever is level.
 float y=q.y/1.84,row=floor(y),off_=dice(vec2(row,luck*13.)),bw=2.5+2.1*dice(vec2(row,3.)),x=q.x/bw+off_,ix=floor(x);vec2 f=vec2(fract(x),fract(y));float e=min(min(f.x,1.-f.x)*bw,min(f.y,1.-f.y)*1.84),one=dice(vec2(ix,row)+luck*7.),gone=smoothstep(.10,.8,px);
 vec4 t1=TRI(.09,.3),t2=TRI(.42,.8);c*=.80*mix(.84+.28*one,1.,gone)*(.66+.50*t1.r+.40*(t2.g-.3));float joint=smoothstep(.050+px,.012,e)*(1.-gone);c=mix(c,c*.45,joint);vec2 r_=smoothstep(vec2(.16),vec2(0.),min(f,1.-f)*vec2(bw,1.84))*sign(f-.5);lean+=r_*.30*(1.-gone)+(dice(vec2(ix,row)+4.)-.5)*.10;
 vec2 e2=an.x>an.z?vAt.zy:vAt.xy;float run=smoothstep(.54,.80,texture2D(grain,vec2(e2.x*.27,e2.y*.021+luck)).r)*side_;c=mix(c,vec3(.10,.046,.030),run*.26);float dust=smoothstep(.35,.8,N.y)*.85+smoothstep(5.,0.,vAt.y)*.22*t1.r*side_;c=mix(c,vec3(.27,.115,.058)*(.7+.6*t2.r),clamp(dust,0.,.9));rough_=.80+.15*t2.g-.16*t1.r;bump_=.50;
 if(k==203.&&side_>.5){float W=3.5,hi=${STOREY.toFixed(1)};vec2 g_=vec2(q.x/W+.5,q.y/hi),id=floor(g_),p=vec2((fract(g_.x)-.5)*W,fract(g_.y)*hi);float r=dice(id+luck*61.),r2=dice(id*1.7+luck*23.+5.),hw=.40+.12*step(.8,r2),lo=1.0,sp=2.9;
  // (A slit: straight, and at the top drawn together to a point.)
  #define SLIT(v) ((v).y>sp?abs((v).x)*1.9+((v).y-sp)-hw*1.9:max(abs((v).x)-hw,lo-(v).y))
  float s=SLIT(p),is_=step(.24,r2)*step(1.,id.y),lit_=step(.46,r)*(.30+1.0*lamps),fl=.80+.14*sin(seconds*(2.3+3.*r)+r*40.)+.06*sin(seconds*11.*(1.+r));
  if(is_>.5&&s<.50){float t_=smoothstep(.0,-.02-px,s),lx=1.-smoothstep(.25,1.3,px);vec3 T=normalize(cross(vec3(0.,1.,0.),N)),d=normalize(vec3(dot(look,T),look.y,max(.06,-dot(look,N))));vec2 at_=p+d.xy/d.z*.85;float s2=SLIT(at_),in_=smoothstep(.0,-.05,s2);
   vec3 room=mix(vec3(.16,.050,.016),${FIRE},exp(-pow((at_.y-1.7)*1.15,2.)-at_.x*at_.x*2.))*(.15+.95*texture2D(grain,at_*.35+id*.17).r)*2.4*fl,rev=${FIRE}*.20*exp(-max(0.,s2)*2.2);
   vec3 gl=mix(rev,room,in_)*lit_*(.55+.45*forge);gl=mix(vec3(.62,.21,.045)*lit_*.62*fl,gl,lx);glow+=gl*t_*mix(.55,1.,lx);c=mix(c,vec3(.012,.009,.008),t_*mix(.7,1.,lx));lean*=1.-t_;float bars=max(smoothstep(.035+px*.5,.02,abs(p.x)),smoothstep(.03+px*.5,.018,abs(fract(p.y*1.55)-.5)/1.55))*t_*lx;c=mix(c,vec3(.03,.026,.024),bars);glow*=1.-bars*.92;
   // (An iron frame with a brow.)
   float fr=smoothstep(.17+px,.14,s)*(1.-t_)*lx;c=mix(c,vec3(.040,.034,.031),fr);metal_=.7*fr;rough_=mix(rough_,.45,fr);glow+=${FIRE}*.05*lit_*exp(-max(0.,s)*7.)*(1.-t_)*lx;}}}
else if(k==204.||k==205.){
 vec4 t1=TRI(.16,.2),t2=TRI(.72,.6);
 if(k==204.){
  // Forged iron: hammered, with ridges that flow over it like grain in wood, rust where water stood, bright where hands and boots rub.
  vec2 p=q/vec2(2.3,1.9);vec2 id=floor(p+vec2(.5*mod(floor(p.y),2.),0.)),f=fract(p+vec2(.5*mod(floor(p.y),2.),0.));float e=min(min(f.x,1.-f.x)*2.3,min(f.y,1.-f.y)*1.9),gone=smoothstep(.06,.5,px);float w_=q.y*5.+4.*texture2D(grain,q*.09+luck).r+1.6*texture2D(grain,q*.27+luck*3.).r,rid=sin(w_*2.6+sin(q.x*1.3+luck*20.)*1.6);
  float much=step(.5,luck)*(1.-gone);lean.y+=rid*.34*much;c*=(.60+.55*t1.r+.35*(t2.g-.3))*(1.+.22*rid*much);c*=1.-.62*smoothstep(.035+px,.010,e)*(1.-gone);vec2 v_=abs(f-.5)*vec2(2.3,1.9)-vec2(1.02,.82);float nail=smoothstep(.075,.05,length(v_))*(1.-gone);c=mix(c,c*1.7,nail);lean+=(t2.ba-.5)*.55;
  float rust=smoothstep(.50,.72,t1.g*.55+t2.r*.30+.20*smoothstep(.2,.0,e));c=mix(c,vec3(.155,.050,.020)*(.6+.8*t2.r),rust*.55);float dust=smoothstep(.45,.9,N.y);c=mix(c,vec3(.27,.115,.058)*(.7+.5*t2.r),dust*.62);metal_=.82*(1.-rust*.7)*(1.-dust*.8);rough_=.40+.28*t2.r+.22*rust+.2*dust;bump_=.16;}
 else{
  // Broad plates of iron under old lacquer, each with a ridge down its middle and its lower edge drawn to a point; the lacquer is worn off at the edges and dull with dust.
  float W=2.3,x=q.x/W+luck*3.,ix=floor(x),fx=x-ix-.5,seam=(.5-abs(fx))*W,gone=smoothstep(.10,.8,px),one=dice(vec2(ix,luck*31.));vec3 lac=mix(c,vec3(dot(c,vec3(.3,.5,.2))),.30)*.52*(.60+.45*one)*(.60+.75*t1.r);float bare=smoothstep(.52,.70,t2.r*.55+t1.g*.35+.22*smoothstep(.30,.0,seam)+.10*smoothstep(.12,.0,abs(fx)*W));c=mix(lac,vec3(.070,.055,.048)*(.6+.8*t2.r),bare);
  c*=1.-.65*smoothstep(.07+px,.02,seam)*(1.-gone);lean.x+=sign(fx)*(.34*smoothstep(.45,.05,abs(fx)*2.)+.10)*(1.-gone);float run=smoothstep(.5,.75,texture2D(grain,vec2(q.x*.7,q.y*.05+luck)).r);c=mix(c,vec3(.115,.042,.020),run*.38);
  float dust=smoothstep(.62,1.,N.y+.45*(t1.r-.5));c=mix(c,vec3(.27,.115,.058)*(.7+.5*t2.r),dust*.55);metal_=mix(.45,.8,bare)*(1.-dust);rough_=.40+.30*t2.r+.25*dust-.08*bare;bump_=.14;lean+=(t2.ba-.5)*.35;}}
else if(k==206.){float w=q.y+.35*texture2D(grain,q*vec2(.2,.1)).r,ring_=sin(w*6.2832),gone=smoothstep(.08,.45,px),fib=texture2D(grain,vec2(q.x*1.1,q.y*.06)).r;c*=(.55+.75*fib)*(1.+.30*ring_*(1.-gone));c=mix(c,c*vec3(1.5,1.32,1.12)+.012,smoothstep(.3,1.,luck));lean.y+=cos(w*6.2832)*.75*(1.-gone);lean.x+=(fib-.5)*.6;float dust=smoothstep(.5,.95,N.y);c=mix(c,vec3(.24,.105,.055),dust*.5);rough_=.46+.25*fib;metal_=.10;bump_=.20;}
else if(k==207.){
 // What glows: iron as it is poured (luck under .5), or coals with flames over them.
 if(luck<.5){float t=seconds*.10;vec2 p=vec2(q.x*.8,q.y*.22-t);float a=texture2D(grain,p*.5).r,b=texture2D(grain,p*1.7+a*.3).r,skin=smoothstep(.46,.64,a*.55+b*.45);glow=mix(vec3(6.,2.05,.36),vec3(1.05,.13,.012),skin);c=vec3(.02);rough_=.5;}
 else{float a=texture2D(grain,q*.8+vec2(0.,-seconds*.35)).r,b=texture2D(grain,q*2.1+vec2(.3,-seconds*.7)).r,h=a*.6+b*.4-.03*q.y;glow=mix(vec3(.55,.055,.004),vec3(5.,1.75,.30),smoothstep(.30,.66,h));c=vec3(.02);}
 glow*=forge;}
else if(k==208.){float fold=sin(q.x*5.2+1.6*sin(q.y*.35+luck*9.)),w=length(vec2(q.x,(q.y-3.2)*1.));c*=(.72+.24*fold)*(.80+.35*mid.r);
 // (Five strokes under one bar: five houses, one throne.)
 vec2 m=vec2(q.x,q.y-3.2);float five=max(abs(fract(m.x/.34+.5)-.5)*.34-.055,max(abs(m.x)-.80,abs(m.y-.62)-.62-.32*(1.-abs(m.x)))),bar_=max(abs(m.x)-1.0,abs(m.y+.30)-.075),hem=max(abs(abs(q.x)-1.13)-.035,-9.);float on_=smoothstep(.02+px,.0,min(min(five,bar_),hem));c=mix(c,vec3(.27,.19,.125)*(.75+.35*fold)*(.6+.7*mid.r),on_*.75);float torn=smoothstep(.55,.7,texture2D(grain,q*.35+luck).r)*smoothstep(4.,12.,q.y);c*=1.-.4*torn;c=mix(c,vec3(.25,.105,.055),.22*mid.r);float through=max(0.,dot(-N,toSun));glow+=c*through*sunTint*.9*airy.y;lean.x+=cos(q.x*5.2+1.6*sin(q.y*.35+luck*9.))*.35;rough_=.95;}
else if(k==209.){
 // Slabs of black stone as large as a bed, polished by boots where most go, sand blown into the joints and lying in drifts.
 vec2 p=q/vec2(2.5,1.7);p.x+=.5*mod(floor(p.y),2.)+.2*dice(vec2(floor(p.y),1.));vec2 id=floor(p),f=fract(p);float e=min(min(f.x,1.-f.x)*2.5,min(f.y,1.-f.y)*1.7),one=dice(id+luck*9.),gone=smoothstep(.08,.6,px);vec4 t1=TRI(.07,.2),t2=TRI(.4,.6);c*=mix(.70+.55*one,1.,gone)*(.74+.35*t1.r+.3*(t2.g-.3));c*=1.-.6*smoothstep(.045+px,.012,e)*(1.-gone);lean+=(vec2(dice(id+1.),dice(id+2.))-.5)*.05;float cr=smoothstep(.012,.002,abs(texture2D(grain,g*.05+one).r-.5))*step(.7,one)*close;c*=1.-.5*cr;
 float way_=abs(q.x),worn_=smoothstep(8.,2.,way_)*(.5+.5*t1.r),drift=smoothstep(.40,.82,t1.r*.50+wide.g*.30+.22*t2.r+.14*smoothstep(4.,8.,way_)+.10*smoothstep(.12,.0,e)*(1.-gone));c=mix(c,vec3(.225,.115,.070)*(.75+.5*t2.r),drift*.85);lean.y+=sin((g.y+t1.r*2.)*22.)*.05*drift*close;rough_=mix(.62-.22*worn_+.2*(t2.r-.5),1.,drift);bump_=.22;}
}
`;
// One sun with two shadows: a fine one round whoever walks there, and beyond it one for the whole canyon. The second light has no brightness of its own, so nothing else sees it (scene.js).
const DIRECT = "#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )", SUNS = ShaderChunk.lights_fragment_begin.replace(DIRECT, `${DIRECT}\nfloat near_ = 0.;\n#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1\nvec3 nearAt = abs( vDirectionalShadowCoord[ 0 ].xyz - .5 );\nnear_ = receiveShadow ? smoothstep( .5, .44, max( nearAt.x, max( nearAt.y, nearAt.z ) ) ) : 1.;\n#else\nnear_ = 1.;\n#endif`)
  .replace("getDirectionalLightInfo( directionalLight, directLight );", "getDirectionalLightInfo( directionalLight, directLight );\nif ( UNROLLED_LOOP_INDEX == 0 ) directLight.color *= near_;\nif ( UNROLLED_LOOP_INDEX == 1 ) directLight.color = directionalLights[ 0 ].color * ( 1. - near_ );");
/** Goes on over createStuff's own: the lacquer only of plates, cloth in the wind, the two shadows, and what little of the sky is seen down there. */
export const layMore = (material) => {
  const lay = material.onBeforeCompile; material.onBeforeCompile = (s, renderer) => {
    lay(s, renderer); s.vertexShader = s.vertexShader.replace("vTint*=instanceColor;", "if(abs(stuff.x-205.)<.5)vTint*=instanceColor;").replace("#include <common>", "#include <common>\nuniform float seconds;").replace("#include <begin_vertex>", "#include <begin_vertex>\nif(abs(stuff.x-208.)<.5){float w=stuff.w*.035;transformed+=normal*(sin(seconds*1.3+stuff.w*.4+position.x*.7+position.z*.7)*w+sin(seconds*2.9+stuff.w*.9)*w*.3);}");
    s.fragmentShader = s.fragmentShader.replace("#include <lights_fragment_begin>", SUNS).replace("#include <aomap_fragment>", "{float seen_=openTo(vAt,N);reflectedLight.indirectDiffuse*=seen_;reflectedLight.indirectSpecular*=seen_*seen_;reflectedLight.indirectDiffuse+=material.diffuseContribution*(thrown(vAt,N)+BOUNCE*(1.-seen_));}").replace("BOUNCE", "vec3(.60,.34,.21)*airy.y*sunTint.r");
  }; const key = material.customProgramCacheKey; material.customProgramCacheKey = () => `${key()}-hold`; return material;
};
export const HURN = Object.freeze({ key: "hold", head: HEAD, kinds: KINDS, seen: "seenFar", chips: 0 });
export { FIRE };
