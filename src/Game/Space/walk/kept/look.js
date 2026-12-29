/*! Open Historia — what the city of the Ordin is made of: graphite plates, white lines of light, still water and polished stone © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// More kinds for ../stuff.js (its `extra`). All of it is grey; the one warm light comes from the open doors, for those the city was built for. The ground shows the city in it: scene.js draws that first (`mirrorIn`).
import { AVENUE, PITCH, SQUARE, WATER } from "./plan.js";

/** `plate`: graphite; `wall`: plates with rows of slits, every one lit (`stuff`: u along the wall, v up); `light`; `ground`: streets, squares and water in one; `leaf`: trees cut square; `door`: a hall behind an open door (u, v from its lower left corner in metres). */
export const KEPT_KIND = Object.freeze({ plate: 220, wall: 221, light: 222, ground: 223, leaf: 224, door: 225, bark: 226 });
export const HUES = Object.freeze({ plate: "#565c61", dark: "#2b2f33", pale: "#8a9196", light: "#e8f4ff", stone: "#4a4f53", leaf: "#4a6446", bark: "#3a3632", door: "#ffd9a6" });

const f1 = (v) => v.toFixed(1);
const HEAD = `uniform sampler2D mirrorIn;uniform mat4 mirrorAt;uniform float mirrorPx;
// A thin line that keeps its light when it gets finer than a point.
float lineOf(float d,float w,float px){return smoothstep(w+px*.75,max(0.,w-px*.75),abs(d))*min(1.,2.*w/max(px,.0001));}
// The open doors of the avenue throw a little of their light on the stones before them, and the lines on the pillars light the arcades.
vec3 thrown(vec3 p,vec3 n){float x=abs(p.x);if(x>${f1(AVENUE + 6)}||p.y>14.)return vec3(0.);float z=mod(p.z+${f1(PITCH / 2)},${f1(PITCH)})-${f1(PITCH / 2)},dz=abs(z)-(abs(z)<54.?36.:72.);vec3 l=vec3((${f1(AVENUE + 2)}-x),2.6-p.y,dz);float d=length(l);vec3 lines_=vec3(.62,.76,.88)*1.1*smoothstep(26.,34.,x)*(.55+.45*abs(n.x))*smoothstep(14.,4.,p.y)*step(18.,z);return lines_+vec3(1.,.66,.34)*9.*max(0.,.3+.7*dot(vec3(n.x*sign(p.x),n.y,n.z),l/d))/(5.+d*d);}
`;
const KINDS = `
if(k>219.){float px=max(fwidth(q.x),fwidth(q.y));vec4 t1=texture2D(grain,g*.07+luck),t2=texture2D(grain,g*.43+.3);
if(k==220.||k==221.){
 // Plates, each as large as the next, their seams as fine as a hair.
 vec2 S=vec2(4.5,4.),p=q/S,id=floor(p),f=fract(p);float e=min(min(f.x,1.-f.x)*S.x,min(f.y,1.-f.y)*S.y),gone=smoothstep(.02,.5,px),one=dice(id+luck*9.);c*=mix(.90+.16*one,1.,gone)*(.90+.18*t1.r);c*=1.-.62*smoothstep(.028+px,.008,e)*(1.-gone)*min(1.,.05/max(px,.001)+.25);
 float run=smoothstep(.55,.85,texture2D(grain,vec2(g.x*.31,g.y*.017+luck)).r);c*=1.-.14*run*step(an.y,.5);lean+=(vec2(one,dice(id+5.))-.5)*.012;metal_=.55;rough_=.34+.16*t2.r+.10*one;bump_=.02;if(N.y>.8){rough_=.85;metal_=.1;c*=.8;}
 if(k==221.&&an.y<.5){
  // Behind the slits there is light and nobody: every storey the same, and after every fifth a line right round.
  float W=2.25,H=4.;vec2 w_=vec2(q.x/W,q.y/H),wi=floor(w_),m=(fract(w_)-.5)*vec2(W,H);float fifth=step(mod(wi.y,5.),.5),slit=max(abs(m.x)-.34,abs(m.y)-1.45),near_=1.-smoothstep(.35,1.3,px),deep_=0.;
  vec3 T=normalize(cross(vec3(0.,1.,0.),N)),d=normalize(vec3(dot(look,T),look.y,max(.05,-dot(look,N))));vec2 at_=m+d.xy/d.z*.35;float in_=smoothstep(0.,-.03,max(abs(at_.x)-.34,abs(at_.y)-1.45)),on_=smoothstep(px*.6,-px*.6,slit)*(1.-fifth);
  vec3 room_=vec3(.55,.66,.74)*(.40+.85*smoothstep(-1.4,1.5,at_.y))*(.75+.25*step(.45,abs(fract(at_.x*1.4+.5)-.5)+.35)),rev_=vec3(.55,.66,.74)*.22;c=mix(c,vec3(.02),on_*near_);glow+=mix(rev_,room_,in_)*on_*near_*.95+vec3(.55,.66,.74)*.12*(1.-near_)*(1.-fifth);
  float band=lineOf(m.y,.16,fwidth(q.y))*fifth;c*=1.-.45*fifth*(1.-band);glow+=vec3(.86,.95,1.)*2.6*band;}}
else if(k==222.){glow=vTint*(luck>.5?5.5:2.8);c=vTint*.5;rough_=.3;}
else if(k==224.){float leaf=texture2D(grain,g*2.9).r*.6+texture2D(grain,g*6.7+.3).g*.4,clump=texture2D(grain,g*.8+.2).r;c*=(.18+1.35*smoothstep(.34,.68,leaf))*(.60+.7*clump);lean+=(texture2D(grain,g*2.9).ba-.5)*2.2*close;rough_=1.;}
else if(k==226.){c*=.6+.7*texture2D(grain,vec2(q.x*2.,q.y*.15)).r;rough_=.95;}
else if(k==225.){
 // A hall, lit and swept: a table, laid, and nobody at it.
 vec3 T=normalize(cross(vec3(0.,1.,0.),N)),d=normalize(vec3(dot(look,T),look.y,max(.03,-dot(look,N)))),B=vec3(7.5,5.6,11.);vec2 p=q+vec2((B.x-3.6)*.5,0.);vec3 t=vec3(((d.x>0.?B.x:0.)-p.x)/(abs(d.x)<1e-4?(d.x>0.?1e-4:-1e-4):d.x),((d.y>0.?B.y:0.)-p.y)/(abs(d.y)<1e-4?(d.y>0.?1e-4:-1e-4):d.y),B.z/d.z);float m=min(t.x,min(t.y,t.z));vec3 h=vec3(p,0.)+d*m,w=vec3(1.,.74,.47);
 float tm=(1.02-p.y)/min(d.y,-1e-4);vec3 r=vec3(.0);if(m==t.z){float niche=step(abs(h.x-B.x*.5),1.5)*step(h.y,4.)*step(.5,h.y);r=w*(.62-.05*h.y)*(1.-.35*niche)+w*1.1*niche*exp(-pow(h.y-3.6,2.)*1.4);}else if(m==t.y)r=d.y>0.?w*(.34+2.4*step(abs(abs(h.x-B.x*.5)-2.4),.10)):w*.30*(1.+.7*step(.965,fract(h.z)+.0)*0.+.35*smoothstep(1.,.0,abs(abs(h.x-B.x*.5)-2.4)));else r=w*(.50+.12*smoothstep(0.,4.,h.y))*(1.-.22*step(.955,fract(h.z/2.2)));
 vec3 hit=vec3(p,0.)+d*tm;if(p.y>1.02&&tm>0.&&tm<m&&abs(hit.x-B.x*.5)<.95&&hit.z>2.6&&hit.z<8.2){r=vec3(.40,.33,.26)*1.3;vec2 s=vec2(abs(hit.x-B.x*.5)-.62,mod(hit.z-2.6,1.4)-.7);r=mix(r,vec3(1.35,1.2,1.0),smoothstep(.24,.22,length(s)));}
 else{float tz=2.6/d.z;vec3 hz=vec3(p,0.)+d*tz;if(tz<m&&abs(hz.x-B.x*.5)<.95&&hz.y<1.02&&hz.y>.86)r=vec3(.30,.23,.17);if(tz<m&&abs(abs(hz.x-B.x*.5)-.8)<.07&&hz.y<.9)r=vec3(.24,.18,.13);}
 glow=r*(.62+.38*exp(-h.z*.08))*1.7;c=vec3(.01);rough_=.6;}
else if(k==223.){
 // The ground, in one: water in the avenue's middle and on some of the squares, stone slabs everywhere else, and lines of light let into them.
 float gx=max(fwidth(vAt.x),fwidth(vAt.z)),ax=abs(vAt.x),P=${f1(PITCH)},mz=mod(vAt.z+P*.5,P)-P*.5,z_=abs(mz);// (z_: 0 in the middle of a cross street)
 float ix=floor((ax-${f1(AVENUE)}+${f1((PITCH - SQUARE) / 2)})/P)+1.,mx=ax<${f1(AVENUE)}?0.:mod(ax-${f1(AVENUE)}+${f1((PITCH - SQUARE) / 2)},P)-P*.5,iz=floor(abs(vAt.z)/P)+1.;bool avenue_=ax<${f1(AVENUE)};
 float edge=avenue_?min(${f1(WATER)}-ax,z_-18.):min(${f1(SQUARE / 2)}-abs(mx),z_-18.);bool pool_=avenue_||(mod(iz,8.)==0.&&mod(ix,4.)==0.);float wet=pool_?smoothstep(-gx*.5,gx*.5,edge-.9):0.,rimmed=pool_?smoothstep(-gx*.5,gx*.5,edge)*(1.-wet):0.;
 vec2 S=vec2(3.,3.),p=vAt.xz/S,id=floor(p),f=fract(p);float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y))*3.,gone=smoothstep(.05,1.,gx),one=dice(id),worn_=texture2D(grain,vAt.xz*.05).r,fleck=texture2D(grain,vAt.xz*2.3).r;c*=mix(.86+.24*one,1.,gone)*(.86+.2*worn_)*(.85+.3*mix(fleck,.5,gone));c*=1.-.55*smoothstep(.016+gx,.006,e)*(1.-gone);c=mix(c,c*1.7,rimmed);
 // (Along the water, along the houses, and down the middle of every street.)
 float lit=0.;if(avenue_){lit=max(lineOf(edge-.45,.09,gx)*step(-.2,edge),max(lineOf(ax-28.5,.07,gx),lineOf(mod(vAt.x,36.)-0.,.07,gx)*step(z_,-1.)));}
 else{float sx=abs(mod(ax-${f1(AVENUE)}+${f1((PITCH - SQUARE) / 2)},P)),str=min(sx,P-sx);lit=max(lit,lineOf(str,.09,gx)*step(18.,z_)+lineOf(edge-.45,.09,gx)*(pool_?1.:0.));}
 lit=max(lit,lineOf(mz,.09,fwidth(vAt.z))*step(${f1(AVENUE)},ax));lit*=1.-wet;
 vec4 on=mirrorAt*vec4(vAt,1.);vec2 uv=on.xy/on.w;vec2 rip=(texture2D(grain,vAt.xz*.11+seconds*vec2(.004,.003)).ba-.5)*.0016+(texture2D(grain,vAt.xz*.9-seconds*vec2(.006,.002)).ba-.5)*.0016*close;
 vec3 sharp=textureLod(mirrorIn,uv+rip*(.4+wet),.4).rgb,soft_=vec3(0.);for(int n=0;n<7;n++){float a=(float(n)-3.)/3.;soft_+=textureLod(mirrorIn,uv+vec2((dice(floor(p))-.5)*.0014,a*.034)+(t2.ba-.5)*.006,3.).rgb*(1.-.7*abs(a));}soft_/=4.2;
 float fr=pow(1.-clamp(-look.y,0.,1.),5.);vec3 deep=vec3(.010,.016,.019);
 rough_=mix(.55+.2*fleck,.9,wet);metal_=0.;c=mix(c,vec3(.004),wet);c*=1.-lit;glow=vec3(.86,.95,1.)*4.2*lit+mix(soft_*(.05+.62*fr)*(.75+.25*one)*(1.-.4*smoothstep(.45,.75,worn_)),deep*airy.y+sharp*(.06+.90*fr),wet)*(1.-lit);bump_=.03*(1.-wet);}
}
`;
export const layMore = (material) => { const lay = material.onBeforeCompile; material.onBeforeCompile = (s, renderer) => { lay(s, renderer); s.fragmentShader = s.fragmentShader.replace("#include <aomap_fragment>", "reflectedLight.indirectDiffuse+=material.diffuseContribution*thrown(vAt,N);if(k==223.&&metal_<.01){reflectedLight.indirectSpecular*=.12;}"); }; const key = material.customProgramCacheKey; material.customProgramCacheKey = () => `${key()}-kept`; return material; };
export const ORDIN = Object.freeze({ key: "kept", head: HEAD, kinds: KINDS, seen: "seenFar", chips: 0 });
