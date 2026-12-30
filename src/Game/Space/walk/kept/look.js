/*! Open Historia — what the city of the Ordin is made of: black metal, thin cold light, wet stone © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// More kinds for ../stuff.js (its `extra`), of the same look as their station. The ground shows the city in it: scene.js draws that first (`mirrorIn`).
import { FAR, SKY } from "../air.js";
import { marks } from "./marks.js";
import { AVENUE, BLOCK, HALL, PITCH, SPIRE } from "./plan.js";

/** Of all but the ground, `stuff` holds u along the face from its middle and v up, in metres. `plate`; `slits`: plates with columns of slits, one to a storey; `ribs`; `edge`: cut corners, worn bright; `roof`; `light`; `gate`: a lit hall behind an open gate; `core` (u round it, v up it: which field); `lit`: ribs in the light of a line close by (u: how far that is); `ground`: streets and avenue in one. */
export const KEPT_KIND = Object.freeze({ plate: 220, slits: 221, light: 222, ground: 223, ribs: 224, gate: 260, core: 261, roof: 262, edge: 263, lit: 264 });
export const HUES = Object.freeze({ plate: "#4a525c", stone: "#3b4047", light: "#dcecff", behind: "#a9c6e6" });

const f1 = (v) => v.toFixed(1);
/** GLSL: the colour of the air toward `w`, and how far things lie in it: thicker between the towers, where it is lit from the streets. Very far off there is nothing left but the sky just over the edge of the world (heaven.js). */
export const AIR = `uniform float dayKept;vec3 airTo(vec3 w){float h=max(w.y,0.),n=.5-.5*w.z/max(length(w.xz),.001);vec3 c=mix(vec3(.115,.150,.185),vec3(.014,.021,.030),1.-exp(-h*4.6));c+=vec3(.30,.40,.48)*pow(n,5.)*exp(-h*6.5)*.80+vec3(.36,.42,.45)*pow(n,60.)*exp(-h*7.)*.55;return c*mix(.42,1.,dayKept);}
vec3 seenKept(vec3 c,vec3 at,vec3 eye){vec3 v=at-eye;float l=length(v);vec3 d=v/l;float y0=max(0.,eye.y),y1=max(0.,at.y),dy=y1-y0,low_=abs(dy)<1.?exp(-y0/58.):58.*(exp(-y0/58.)-exp(-y1/58.))/dy;float far_=1.-exp(-l*l/(l+500.)*airy.z),mist=1.-exp(-l*l/(l+160.)*low_*.00150);d.y=max(d.y,0.)*.6+.02;c=mix(c,airTo(normalize(d)),far_);c=mix(c,mix(vec3(.150,.215,.270)*mix(.6,1.,dayKept),airTo(normalize(d))*.9,.35),mist*.85);return clamp(mix(c,airTo(normalize(vec3(v.x,0.,v.z)))*1.25,smoothstep(3600.,7600.,l)),0.,60.);}`;
const INSIDE = `
#define TOWER_Z ${f1(SPIRE.z)}
#define TOWER_IN ${f1(HALL.wall)}
#define TOWER_UP ${f1(HALL.up + 1)}
#define TOWER_W ${f1(HALL.well + 0.2)}
// Whether a place lies inside the great tower, and how light it is there: by the gates, and in the shaft in the middle.
float inTower(vec3 p){vec2 d=abs(p.xz-vec2(0.,TOWER_Z));return step(max(d.x,d.y),TOWER_IN)*step(p.y,TOWER_UP)*step(min(d.x,d.y),TOWER_W)+0.;}
vec3 hallLight(vec3 p,vec3 n){vec2 d=abs(p.xz-vec2(0.,TOWER_Z));float far_=max(d.x,d.y),shaft=exp(-max(0.,far_-26.)/16.);return vec3(.62,.80,1.)*(.20+.62*shaft+.34*exp(-(TOWER_IN-far_)/9.)+.16*max(0.,n.y))*mix(1.,.8,smoothstep(0.,30.,p.y));}
`;
const HEAD = `uniform sampler2D mirrorIn,cracks,deckSkin,deckBumps,rockSkin;uniform mat4 mirrorAt;uniform float mirrored_;
${AIR}${INSIDE}
// A thin line that keeps its light when it gets finer than a point.
float lineOf(float d,float w,float px){return smoothstep(w+px*.75,max(0.,w-px*.75),abs(d))*min(1.,2.*w/max(px,.0001));}
float skinOf(vec2 p){vec3 v=texture2D(deckSkin,p).rgb;return dot(v*v,vec3(.30,.55,.15))/.075;}
// What the streets throw up on the feet of the towers, and the lamps of the avenue on what stands along it.
vec3 thrown(vec3 p,vec3 n){return vec3(.46,.62,.78)*(.85*exp(-max(0.,p.y)/16.)+.22*exp(-max(0.,p.y)/70.))*(.55-.45*n.y);}
`;
const KINDS = `
if((k>219.&&k<224.5)||(k>259.&&k<264.5)){float px=max(fwidth(q.x),fwidth(q.y));vec4 t1=texture2D(grain,g*.031+luck),t2=texture2D(grain,g*.23+.3);
if(k==223.){
 float gx=max(fwidth(vAt.x),fwidth(vAt.z)),ax=abs(vAt.x),P=${f1(PITCH)},mz=mod(vAt.z+P*.5,P)-P*.5,sx=mod(ax-${f1(AVENUE - (PITCH - BLOCK) / 2)}+P*.5,P)-P*.5;bool avenue_=ax<${f1(AVENUE)};
 vec2 S=vec2(4.5,4.5),p=vAt.xz/S,id=floor(p),f=fract(p);float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y))*S.x,gone=smoothstep(.05,1.,gx),one=dice(id),l1=mix(skinOf(vAt.xz/4.1+one),1.,gone),worn_=texture2D(grain,vAt.xz*.017).r,fleck=texture2D(grain,vAt.xz*1.3).r;
 c=vec3(.040,.044,.050)*mix(.80+.4*one,1.,gone)*(.55+.45*l1)*(.7+.6*worn_);c*=1.-.65*smoothstep(.022+gx,.006,e)*(1.-gone);
 // (Thin lines let into it, all of them straight, and none that leads nowhere.)
 float lit=avenue_?max(max(lineOf(ax-9.5,.07,gx),lineOf(ax-30.6,.07,gx)),max(lineOf(vAt.x,.07,gx)*step(.35,fract(vAt.z/14.)),lineOf(abs(mz)-4.,.05,gx)*step(ax,9.5))):max(lineOf(sx,.08,gx)*step(.45,fract(vAt.z/9.))*step(14.,abs(mz)),lineOf(mz,.08,fwidth(vAt.z))*step(.45,fract(vAt.x/9.))*step(14.,abs(sx)));
 // (It has rained, and in the hollows the water still stands.)
 float pud=smoothstep(.44,.62,texture2D(grain,vAt.xz*.0093+.2).r*.65+texture2D(grain,vAt.xz*.047).r*.35+.05*(1.-l1)),wet=.35+.65*pud;vec4 on=mirrorAt*vec4(vAt,1.);vec2 uv=on.xy/on.w,rip=((texture2D(deckBumps,vAt.xz/4.1).rg-.5)*.010*(1.-pud)+(texture2D(grain,vAt.xz*.37).ba-.5)*.010*(1.-pud*.8))*(1.-gone);
 vec3 sharp,soft_=vec3(0.);if(mirrored_>.5){sharp=textureLod(mirrorIn,uv+rip*.3,.6).rgb;for(int n=0;n<9;n++){float a=(float(n)-4.)/4.;soft_+=textureLod(mirrorIn,uv+vec2(0.,a*.050)+rip,2.6).rgb*(1.-.7*abs(a));}soft_/=5.5;}else sharp=soft_=airTo(normalize(vec3(look.x+rip.x*8.,abs(look.y),look.z+rip.y*8.)))*(1.-.8*inTower(vAt));float fr=.04+.96*pow(1.-clamp(-look.y,0.,1.),4.);
 rough_=.9;metal_=0.;c*=1.-.45*wet;vec3 back_=mix(soft_*.80,sharp,pud*.85);back_*=1.+.6*smoothstep(.25,1.2,back_.g);glow=vec3(.80,.92,1.)*3.4*lit+back_*fr*wet*(.75+.35*l1*.5);bump_=0.;}
else if(k==222.){glow=vTint*(luck>.8?7.5:4.6);c=vTint*.3;rough_=.3;}
else if(k==260.){
 // Behind a gate a long black hall: lines of light down its walls, one along its ceiling, a wet floor that shows them again.
 vec3 T=normalize(cross(N,vec3(0.,1.,0.))),d=vec3(dot(look,T),look.y,max(.04,-dot(look,N)));bool big=luck>.8;vec3 B=big?vec3(18.4,34.,150.):vec3(6.4,13.,46.);float sx_=(d.x>0.?B.x-q.x:-B.x-q.x)/(abs(d.x)<1e-4?1e-4:d.x),sy=(d.y>0.?B.y-q.y:-q.y)/(abs(d.y)<1e-4?1e-4:d.y),sz=B.z/d.z,t=min(max(sx_,0.),min(max(sy,0.),sz));vec3 h=vec3(q,0.)+d*t;float bay=big?9.:4.6,fog=exp(-h.z/(B.z*.42)),lx=max(px*(1.+t*.02),.02),lz=max(lx/max(abs(d.x),.05)*d.z,lx);
 vec3 wall=vec3(.020,.026,.034)*(.6+.8*dice(floor(vec2(h.z/bay,h.y/bay*.6))));float up_=smoothstep(0.,1.2,h.y)*smoothstep(B.y,B.y-1.5,h.y);
 if(t==sz)glow=vec3(.42,.58,.74)*(.5+.5*smoothstep(B.x,0.,abs(h.x)))+vec3(.8,.92,1.)*2.4*lineOf(h.x,B.x*.03,lx);
 else if(t==max(sx_,0.)){float m=(fract(h.z/bay)-.5)*bay;glow=wall+vec3(.80,.92,1.)*2.6*lineOf(m,.09*bay*.35,lz)*up_*fog+vec3(.10,.14,.18)*exp(-abs(m)*1.1)*fog;}
 else if(d.y>0.)glow=wall*.7+vec3(.80,.92,1.)*3.*lineOf(abs(h.x)-B.x*.5,B.x*.018,lx)*fog;
 else{float m=(fract(h.z/bay)-.5)*bay;glow=vec3(.012,.016,.021)+vec3(.16,.22,.28)*exp(-abs(m)*.9)*smoothstep(B.x*.2,B.x,abs(h.x))*fog+vec3(.30,.40,.50)*exp(-abs(abs(h.x)-B.x*.5)*1.2)*.35*fog;}
 glow=mix(vec3(.20,.29,.37),glow,.25+.75*fog);c=vec3(.01);rough_=.5;bump_=0.;}
else if(k==261.){
 // The core: fields of black glass; round it run lines of light in broken rows, each as long as what it is thinking of.
 vec2 F=vec2(q.x*2.,q.y*2.),id=floor(F),f=fract(F);float row=id.y,run=floor((q.x+37.*dice(vec2(row,3.)))/ (6.+18.*dice(vec2(row,5.)))),on_=step(.52,dice(vec2(run,row)))*step(.30,dice(vec2(row,9.))),lx=fwidth(F.y);float wide_=.075;float lit=lineOf(f.y-.5,wide_,lx)*on_*mix(step(.24,f.x),.76,smoothstep(.3,1.,fwidth(F.x)));float waist=lineOf(q.y-32.,.10,fwidth(q.y));vec2 S=abs(fract(q*.5)-.5);c=vec3(.016,.019,.023)*(.7+.6*dice(floor(q*.5)));c*=1.-.6*smoothstep(.47,.495,max(S.x,S.y));rough_=.34+.2*t2.r;metal_=.7;glow=vec3(.80,.92,1.)*(2.6*lit+4.5*waist);}
else{
 float off_=an.y>.7?1.:0.,l1=mix(skinOf(g/7.3+luck*3.),1.,smoothstep(.1,1.2,px)),l2=mix(skinOf(g.yx/31.+luck),1.,.3),run=smoothstep(.50,.80,texture2D(grain,vec2(g.x*.17,g.y*.008+luck)).r)*(1.-off_);
 c=vTint*mix(.80,1.15,luck)*(.42+.58*l1)*(.55+.45*l2);metal_=.62;rough_=clamp(.36+.22*(l1-1.)+.16*t2.r,.20,.8);bump_=.03;
 if(k==220.||k==221.||k==262.){vec2 S=k==221.?vec2(6.,8.):vec2(7.5,12.),p=(k==262.?g:q)/S+vec2(.5,0.);vec2 id=floor(p),f=fract(p);float e=min(min(f.x,1.-f.x)*S.x,min(f.y,1.-f.y)*S.y),gone=smoothstep(.10,1.4,px),one=dice(id+luck*9.);c*=mix(.72+.52*one,1.,gone);{vec2 S2=S/vec2(3.,k==221.?2.:4.),p2=(k==262.?g:q)/S2+vec2(k==221.?1.5:1.5,0.),i2=floor(p2),f2=fract(p2);float one2=dice(i2+luck*5.),e2=min(min(f2.x,1.-f2.x)*S2.x,min(f2.y,1.-f2.y)*S2.y),in2_=step(.42,dice(id+luck*3.+4.));c*=mix(1.,mix(.80+.40*one2,1.,smoothstep(.2,1.6,px))*(1.-.55*smoothstep(.035+px,.01,e2)*min(1.,.07/max(px,.001)+.05)),in2_);
  // (Vents, set into some of the plates.)
  float vent=step(.90,one2)*in2_*step(.35,e2)*step(off_,.5);c*=1.-vent*(.35+.45*step(.5,fract(q.y*2.4))*(1.-smoothstep(.1,.4,px)));if(k==220.){float dot_=step(.965,dice(i2+luck*11.))*smoothstep(.10+px,.06,length((f2-.5)*S2))*min(1.,.03/max(px*px,.001));glow+=vec3(.70,.86,1.)*4.*dot_;}}
  float seam=smoothstep(.05+px,.015,e)*min(1.,.10/max(px,.001)+.12);c*=1.-.72*seam;c+=vec3(.020,.024,.028)*smoothstep(.05,.0,abs(e-.12))*(1.-gone)*l1;lean+=(vec2(one,dice(id+5.))-.5)*.022;rough_=clamp(rough_+.12*(one-.5),.18,.9);}
 if(k==224.){float W=1.5,m=(fract(q.x/W)-.5)*W,gone=smoothstep(.10,.75,px),rib=smoothstep(.42,.36,abs(m));c*=mix(mix(.22,1.1,rib),.72,gone);lean.x+=mix(0.,sign(m)*smoothstep(.30,.40,abs(m))*smoothstep(.48,.42,abs(m))*1.2,1.-gone);float H=24.,band=abs(fract(q.y/H+luck)-.5)*H;c*=1.-.55*smoothstep(.35+px,.12,band)*min(1.,.8/max(px,.1));}
 if(k==263.){c=mix(c*1.35,vec3(.17,.185,.20)*(.4+.6*l1),.40+.25*smoothstep(.9,1.4,l1));rough_=.30+.2*t2.r;metal_=.75;}
 if(k==262.){rough_=.75;metal_=.2;}
 if(k==264.){float H=9.,band=abs(fract(q.y/H)-.5)*H,far_=length(vec2(q.x,1.6));if(luck<.45){c*=1.-.6*smoothstep(.3+px,.1,band)*min(1.,.4/max(px,.1));glow+=c*vec3(.72,.90,1.)*34./(1.+far_*far_*.16);}else{float v=max(0.,luck>.55?3.9-q.y:q.y);glow+=c*vec3(.72,.90,1.)*(.10+4.2/(1.+v*v*1.5));}}
 c=mix(c,c*vec3(.62,.60,.58),run*.45);c=mix(c,vec3(.060,.042,.032)*l1,.35*smoothstep(1.15,1.7,l1*l2)*(1.-off_));
 if(k==221.&&off_<.5){
  // One slit to a storey, in columns; every tenth storey a line right round. From afar a column is one thin line.
  float W=6.,H=4.;float b_=floor(q.x/W+.5),m=(q.x/W-b_)*W,s_=floor(q.y/H),n=(fract(q.y/H)-.5)*H,own=dice(vec2(b_,luck*77.)),two=step(.55,own),has=step(.20,own),u_=two>.5?abs(abs(m)-.75):abs(m),col=lineOf(u_,.17,fwidth(q.x))*has,fy=fwidth(q.y),slit=mix(smoothstep(1.35+fy,1.35-fy,abs(n)),.66,smoothstep(1.2,3.6,fy)),top_=step(q.y,1e5);
  float reach_=step(12.,q.y)*step(.10,dice(vec2(b_,floor(s_/14.)+luck*31.)));vec3 cold=mix(vec3(.62,.80,1.),vec3(.95,.97,1.),dice(vec2(b_,luck*5.)));float level=step(mod(s_,18.),.5),line_=lineOf(n,.11,fy)*level;
  float rev=smoothstep(.55,.24,u_)*has*reach_*(1.-smoothstep(.2,1.,px));c*=1.-.6*rev;glow+=cold*(2.5*col*slit*reach_*(1.-level)*(.65+.6*own)+3.0*line_)*top_;}
}}
`;
export const layMore = (material) => { const lay = material.onBeforeCompile; material.onBeforeCompile = (s, renderer) => { lay(s, renderer); Object.assign(s.uniforms, marks); s.fragmentShader = s.fragmentShader.replace("#include <aomap_fragment>", "reflectedLight.indirectDiffuse+=material.diffuseContribution*thrown(vAt,N)*2.2;float in_=inTower(vAt);if(in_>.5){reflectedLight.directDiffuse=vec3(0.);reflectedLight.directSpecular=vec3(0.);reflectedLight.indirectSpecular*=.22;reflectedLight.indirectDiffuse=material.diffuseContribution*hallLight(vAt,N)*.75;}if(k==223.){reflectedLight.indirectSpecular*=.10;reflectedLight.directSpecular*=.3;}reflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(.62,.70,.80));reflectedLight.indirectSpecular=min(reflectedLight.indirectSpecular,vec3(.42,.49,.57));"); }; const key = material.customProgramCacheKey; material.customProgramCacheKey = () => `${key()}-kept`; return material; };
// (At the rim of a triangle finer than a point its colour can come out far beyond white, and one such point in the wet ground's picture spreads into a coloured spot: so colours are held to what there is.)
/** Puts a material that isn't this city's own (a model's) into its haze. `at`: GLSL for where a point is in the world, a vec4; `glow`: GLSL for what shines on it. */
export const inHaze = (skin, all, { at, glow = "", before = (vertex) => vertex, key = "kept-haze" }) => {
  skin.onBeforeCompile = (s) => { Object.assign(s.uniforms, all); s.vertexShader = before(s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAt;")).replace("#include <project_vertex>", `vec4 there=${at};vAt=there.xyz;vec4 mvPosition=viewMatrix*there;gl_Position=projectionMatrix*mvPosition;`); s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAt;\n${SKY}${FAR}${AIR}${INSIDE}`).replace("#include <aomap_fragment>", "float in_=inTower(vAt);if(in_>.5){reflectedLight.directDiffuse=vec3(0.);reflectedLight.directSpecular=vec3(0.);reflectedLight.indirectSpecular*=.22;reflectedLight.indirectDiffuse=(material.diffuseContribution+.25*material.specularColor)*hallLight(vAt,inverseTransformDirection(normal,viewMatrix))*.75;}").replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb=clamp(diffuseColor.rgb,0.,1.);").replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n${glow}`).replace("#include <opaque_fragment>", "outgoingLight=seenKept(outgoingLight,vAt,cameraPosition);\n#include <opaque_fragment>"); };
  skin.customProgramCacheKey = () => key; return skin;
};
export const ORDIN = Object.freeze({ key: "kept", uses: [], head: HEAD, kinds: KINDS, seen: "seenKept", chips: 0 });
