/*! Open Historia — what the Ouranth build with: pearl, thin gold and slate, in the low light of a dying star © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// More kinds for ../stuff.js (its `extra`). What they live in is like themselves: pearl that grew in layers, thin gold, violet glass with somebody asleep behind it. What they were building is plain dark slate.
import { BEDS, HALL } from "./plan.js";

/** `pearl`; `gold`; `deck`: the shell's edge, laid in triangles; `beam`: its beams and plates; `glass`: somebody asleep behind it (`stuff`: u across from -1 to 1, v up from 0 to 1); `gem`; `lamp`: what the one who is awake sees by; `dish`: the round thing a house hangs over (u: how far from its middle). */
export const SHELL_KIND = Object.freeze({ pearl: 210, gold: 211, deck: 212, beam: 213, glass: 214, gem: 215, lamp: 216, dish: 217 });
export const HUES = Object.freeze({ pearl: "#e9e0d6", violet: "#c9c0dc", gold: "#d39c48", slate: "#3a3f49", dark: "#23262d", glass: "#8f7fc4", lamp: "#f4eeff", star: "#ff8a3c" });

const HEAD = `uniform float asleep;
#define SLEEP vec3(.56,.46,1.)
// What the sleepers along the way throw on what is near them.
vec3 thrown(vec3 p,vec3 n){float first=${(HALL.from - HALL.apart / 2).toFixed(1)},last=${BEDS.at(-1).z.toFixed(1)};if(p.z<last-30.||p.z>first+30.||abs(p.x)>40.)return vec3(0.);vec3 a=vec3(0.);for(int s=0;s<2;s++)for(int k=-1;k<2;k++){float z=clamp(first-floor((first-p.z)/${HALL.apart.toFixed(1)}+.5+float(k))*${HALL.apart.toFixed(1)},last,first);vec3 l=vec3(s==0?-14.:14.,4.4,z)-p;float d=length(l);a+=SLEEP*max(0.,.25+.75*dot(n,l/d))*8./(6.+d*d);}return a*asleep;}
`;
const KINDS = `
#define TRI(s,o) (texture2D(grain,vAt.zy*(s)+(o))*tw.x+texture2D(grain,vAt.xz*(s)+(o))*tw.y+texture2D(grain,vAt.xy*(s)+(o))*tw.z)
if(k>209.){vec3 tw=pow(an,vec3(3.));tw/=tw.x+tw.y+tw.z;float px=max(fwidth(q.x),fwidth(q.y));vec4 t1=TRI(.09,.2),t2=TRI(.47,.6);float face_=clamp(-dot(look,N),0.,1.);
if(k==210.){
 // Pearl: laid down in thin layers, one over the other, so that fine lines run round it; violet where it is thin and seen from the side.
 float w_=q.y+.5*texture2D(grain,q*vec2(.06,.03)+luck).r,lay_=sin(w_*7.+luck*20.)*.5+sin(w_*17.3)*.3,gone=smoothstep(.05,.35,px);c*=.80+.24*t1.r+.10*(t2.g-.4);c*=1.+.025*lay_*(1.-gone);lean.y+=cos(w_*7.+luck*20.)*.035*(1.-gone);
 float vein=smoothstep(.035,.004,abs(texture2D(grain,q*vec2(.21,.012)+luck*3.).r-.5))*(1.-smoothstep(.04,.3,px));c=mix(c,vec3(.33,.27,.46),vein*.30);c=mix(c,c*vec3(.86,.80,1.08),.35*pow(1.-face_,1.6));vec3 film_=.5+.5*cos(6.2832*(face_*1.4+t1.r*.6+vec3(0.,.33,.67)));c*=mix(vec3(1.),.80+.40*film_,.45);glow+=vec3(.50,.46,.60)*asleep*pow(1.-face_,3.)*.42;
 float dust=smoothstep(.55,.95,N.y+.3*(t2.r-.5));c=mix(c,vec3(.23,.205,.195)*(.8+.4*t2.r),dust*.40);rough_=.20+.16*t2.r+.3*dust;bump_=.05;metal_=.0;}
else if(k==211.){c*=.80+.35*t2.r;c=mix(c,c*vec3(.55,.46,.42),smoothstep(.55,.75,t1.r)*.7);metal_=.95;rough_=.24+.25*t2.g;bump_=.05;}
else if(k==212.){
 // The shell's edge: great triangles of slate, each cast in one, laid so close that only a line shows; dust has settled on them for longer than anybody remembers, and one path is swept.
 float S=9.;vec2 e1=vec2(1.,0.),e2=vec2(.5,.8660254);vec2 p=vAt.xz/S;vec2 st=vec2(p.x-p.y*.57735,p.y*1.154700);vec2 id=floor(st),f=st-id;float up_=step(1.,f.x+f.y);vec3 b=up_>.5?vec3(1.-f.x,1.-f.y,f.x+f.y-1.):vec3(f.x,f.y,1.-f.x-f.y);float e=min(b.x,min(b.y,b.z))*S*.866,one=dice(id+up_*37.),gx=max(fwidth(vAt.x),fwidth(vAt.z)),gone=smoothstep(.15,1.6,gx);
 c*=mix(.62+.75*one,1.,gone*.7)*(.80+.30*t1.r);float wear=texture2D(grain,vAt.xz*.21+one*7.).r;c*=1.-.72*smoothstep(.055+gx,.015,e)*(1.-gone);c=mix(c,c*1.35,smoothstep(.20,.09,abs(e-.16))*.5*(1.-gone));
 float way_=abs(vAt.x)<${"11.0"}&&vAt.z>-262.?1.:0.,swept=smoothstep(3.4,2.2,abs(vAt.x+.8*sin(vAt.z*.05)))*step(-262.,vAt.z),d_=(.30+.70*smoothstep(.30,.70,texture2D(grain,vAt.xz*vec2(.012,.021)).r*.6+wide.r*.3+t2.r*.12))*(.72+.28*smoothstep(.0,1.2,e))*(1.-swept*.92);
 // (Two thin lines of gold go along the way.)
 float gold_=smoothstep(.10+gx,.08,abs(abs(vAt.x)-11.))*step(-262.,vAt.z)*step(vAt.z,262.)*min(1.,.18/max(gx,.001));
 c=mix(c,vec3(.150,.138,.140)*(.75+.5*t2.r),d_*.75);rough_=mix(.20+.18*wear+.10*one,.90,d_*.85);metal_=.25*(1.-d_);lean+=(vec2(one,dice(id+9.+up_))-.5)*.018;c=mix(c,vec3(.46,.31,.12),gold_);metal_=mix(metal_,.95,gold_);rough_=mix(rough_,.28,gold_);bump_=.10;}
else if(k==213.){
 // Slate for building: plates with a raised rim, scratched where they were taken hold of.
 vec2 f=abs(fract(q/vec2(4.6,4.6))-.5);float e=(.5-max(f.x,f.y))*4.6,gone=smoothstep(.1,.9,px),one=dice(floor(q/4.6)+luck*9.);c*=(.70+.5*mix(one,.5,gone))*(.75+.45*t1.r);c*=1.-.6*smoothstep(.10+px,.03,e)*(1.-gone);lean+=(t2.ba-.5)*.10;metal_=.45;rough_=.36+.3*t2.r;bump_=.06;}
else if(k==214.){
 // Glass, and light in it that comes and goes as slowly as they breathe. Somebody hangs in there, upright, their wings folded round them.
 float breath=.78+.22*sin(seconds*.35+luck*40.);vec2 m=vec2(q.x,q.y*2.-1.);float haze_=texture2D(grain,vec2(q.x*.12+luck,q.y*.20-seconds*.002)).r*.6+texture2D(grain,vec2(q.x*.3,q.y*.5+luck*3.+seconds*.003)).r*.4;
 float in_=exp(-dot(m*vec2(1.15,.80),m*vec2(1.15,.80))*1.5);vec3 its=mix(vec3(.16,.10,.42),vec3(.86,.74,1.25),in_*(.45+.9*haze_));its=mix(its,vec3(1.5,1.05,.62),smoothstep(.55,1.,in_)*.35);
 glow=its*breath*asleep*(.35+1.35*in_)*(.55+.45*face_);c=vec3(.05,.045,.08);rough_=.10+.1*t2.r;bump_=.0;}
else if(k==215.){glow=vTint*asleep*(.5+1.5*pow(face_,1.5))*(.7+.5*t1.r);c=vTint*.25;rough_=.06;}
else if(k==216.){glow=vTint*9.*asleep;c=vec3(.6);}
else if(k==217.){float r_=q.x;c*=.75+.4*t1.r;float ring_=abs(fract(r_*3.)-.5);c*=1.-.5*smoothstep(.10,.02,ring_)*(1.-smoothstep(.04,.2,px));glow=SLEEP*asleep*.16*exp(-r_*r_*3.2);rough_=.30+.25*t2.r;metal_=.15;bump_=.04;}
}
`;
/** Goes on over createStuff's own: what the sleepers throw on the way, and light that comes through pearl. */
export const layMore = (material) => {
  const lay = material.onBeforeCompile; material.onBeforeCompile = (s, renderer) => { lay(s, renderer); s.fragmentShader = s.fragmentShader.replace("#include <aomap_fragment>", "reflectedLight.indirectDiffuse+=material.diffuseContribution*thrown(vAt,N);{float low_=clamp(.5-.5*N.y,0.,1.);reflectedLight.indirectDiffuse*=mix(vec3(.74,.76,.88),vec3(.88,.80,.72),low_)*(.55+.75*smoothstep(-2.,60.,vAt.y));}if(k==210.){float back_=max(0.,-dot(N,toSun));reflectedLight.indirectDiffuse+=material.diffuseContribution*sunTint*vec3(1.,.72,.66)*pow(back_,2.)*.26;reflectedLight.indirectDiffuse+=material.diffuseContribution*SLEEP*.10*asleep*pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),1.5);}"); };
  const key = material.customProgramCacheKey; material.customProgramCacheKey = () => `${key()}-shell`; return material;
};
export const OURANTH = Object.freeze({ key: "shell", head: HEAD, kinds: KINDS, seen: "seenFar", chips: 0 });

