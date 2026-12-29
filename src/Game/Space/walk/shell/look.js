/*! Open Historia — what the Ouranth build with: old bone, worn gold, violet glass and slate, in the low light of a dying star © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// More kinds for ../stuff.js (its `extra`). What they live in was grown, as they were: bone in long fibres, a line of gold let into every edge. It is very old. It has cracked, and whoever had the watch has filled the cracks
// with gold; dust lies on whatever is level. What they were building when they fell asleep is plain dark metal.
import { marks } from "./marks.js";
import { BEDS, HALL } from "./plan.js";

/** `bone`: grown round; `gold`; `deck`: the shell's edge, laid in triangles; `beam`: its beams and plates; `glass`: somebody asleep behind it (u across from -1 to 1, v up from 0 to 1); `eye` (u and v from -1 to 1, luck: how far it is open); `lamp`; `dish`: the round thing a house hangs over (u: how far from its middle); `petal`: grown broad and thin (u: from edge to edge, v metres along); `dust`. */
export const SHELL_KIND = Object.freeze({ bone: 210, gold: 211, deck: 212, beam: 213, glass: 214, eye: 215, lamp: 216, dish: 217, petal: 218, dust: 219 });
export const HUES = Object.freeze({ bone: "#dbd4c8", lilac: "#aca5ae", sinew: "#7b7580", gold: "#b98a3c", slate: "#3a3f49", dark: "#23262d", glass: "#8f7fc4", lamp: "#f4eeff", dust: "#6b5f58" });

const HEAD = `uniform float asleep,marked;uniform sampler2D grown,cracks,rockSkin,rockBumps,deckSkin;
#define SLEEP vec3(.60,.50,1.)
float grey(vec3 v){return dot(v,vec3(.30,.55,.15));}
vec3 photo(sampler2D m,vec2 p){vec3 v=texture2D(m,p).rgb;return v*v;}
vec3 roundSkin(sampler2D m,vec3 p,vec3 w){return photo(m,p.zy)*w.x+photo(m,p.xz)*w.y+photo(m,p.xy)*w.z;}
// Bone from three sides: which way its fibres lean, in the world, and how high they stand.
vec4 roundBone(vec3 p,vec3 w){vec3 a=texture2D(grown,p.zy).rgb,b=texture2D(grown,p.xz).rgb,c=texture2D(grown,p.xy).rgb;a.rg=a.rg*2.-1.;b.rg=b.rg*2.-1.;c.rg=c.rg*2.-1.;return vec4(vec3(0.,a.g,a.r)*w.x+vec3(b.r,0.,b.g)*w.y+vec3(c.r,c.g,0.)*w.z,a.b*w.x+b.b*w.y+c.b*w.z);}
// What the sleepers along the way throw on what is near them.
vec3 thrown(vec3 p,vec3 n){float first=${(HALL.from - HALL.apart / 2).toFixed(1)},last=${BEDS.at(-1).z.toFixed(1)};if(p.z<last-30.||p.z>first+30.||abs(p.x)>40.)return vec3(0.);vec3 a=vec3(0.);for(int s=0;s<2;s++)for(int k=-1;k<2;k++){float z=clamp(first-floor((first-p.z)/${HALL.apart.toFixed(1)}+.5+float(k))*${HALL.apart.toFixed(1)},last,first);vec3 l=vec3(s==0?-14.:14.,3.4,z)-p;float d=length(l);a+=SLEEP*max(0.,.25+.75*dot(n,l/d))*15./(6.+d*d);}return a*asleep;}
`;
const KINDS = `
float thin_=0.;
if(k>209.){vec3 tw=pow(an,vec3(3.));tw/=tw.x+tw.y+tw.z;float px=max(fwidth(vAt.x),max(fwidth(vAt.y),fwidth(vAt.z))),face_=clamp(-dot(look,N),0.,1.);
if(k==210.||k==218.){
 // Bone. Its fibres run along what has grown; pits between them, darkest where they lie deep; every petal was laid down a little at a time, so that faint lines run across it.
 vec4 m,m2;vec2 cq;
 if(k==218.){vec3 dp1=dFdx(vAt),dp2=dFdy(vAt);vec2 d1=dFdx(q),d2=dFdy(q);vec3 r1=cross(dp2,N),r2=cross(N,dp1);vec3 T=r1*d1.x+r2*d2.x,B=r1*d1.y+r2*d2.y;float l=max(length(T),1e-9);gu=length(T)<1e-9?gu:T/l;gv=cross(N,gu);if(dot(gv,B)<0.)gv=-gv;
  float W=clamp(length(fwidth(vAt))/max(fwidth(q.x)+fwidth(q.y)*.2,1e-5),.3,6.);vec3 a=texture2D(grown,vec2(q.x*.24+luck*7.,q.y/15.+luck)).rgb,b=texture2D(grown,vec2(q.x*.80+luck*3.,q.y/4.6)).rgb;m=vec4(a.rg*2.-1.,0.,a.b);m2=vec4(b.rg*2.-1.,0.,b.b);cq=vec2(q.x*.16+luck*5.,q.y/13.+luck*3.);}
 else{m=roundBone(vAt/8.,tw);m2=roundBone(vAt/2.3+.37,tw);m.xy=vec2(dot(m.xyz,gu),dot(m.xyz,gv));m2.xy=vec2(dot(m2.xyz,gu),dot(m2.xyz,gv));cq=g/17.+luck*3.;}
 vec4 m3=roundBone(vAt/.62,tw);float fade1=1.-smoothstep(.05,.5,px),fade2=1.-smoothstep(.015,.16,px);vec3 s1=roundSkin(rockSkin,vAt/3.3,tw);float l1=grey(s1)/.16;
 float h=mix(.5,m.a*.55+m2.a*.33+m3.a*.12*fade2+.06,marked),deep=smoothstep(.50,.16,h),ridge=smoothstep(.55,.85,h);lean+=(m.xy*.95*fade1+m2.xy*.75*fade1+vec2(dot(m3.xyz,gu),dot(m3.xyz,gv))*.45*fade2)*marked;
 float gold_=smoothstep(1.75,2.55,vTint.r/max(vTint.b,.001));vec3 own=vTint;
 c=own*(.52+.46*h)*(.66+.34*l1);c=mix(c,vec3(.075,.060,.068),deep*.62);c=mix(c,c*vec3(1.16,1.08,.94)+.012,ridge*.5);rough_=clamp(.70-.26*ridge+.20*(l1-1.)+.18*deep,.30,.95);
 // (Stained by whatever has run down it, and yellower where it is oldest.)
 float run=smoothstep(.46,.74,texture2D(grain,vec2(dot(vAt,normalize(cross(vec3(0.,1.,0.),N)+1e-4))*.23,vAt.y*.016+luck)).r)*(1.-an.y);c=mix(c,c*vec3(.52,.47,.46),run*.55);c=mix(c,c*vec3(1.04,.93,.76),smoothstep(.45,.70,texture2D(grain,g*.031+luck).r)*.45);
 // (Cracks. The wide ones have been filled with gold, by hand, and stand up a little.)
 vec4 cr=texture2D(cracks,cq),cf=texture2D(cracks,cq*3.1+.23);float zone=smoothstep(.44,.60,texture2D(grain,g*.0121+luck*3.).r+.12*(cr.b-.5))*marked,wide_=smoothstep(.80,.96,cr.r)*zone*fade1,hair=smoothstep(.45,.9,cf.g)*smoothstep(.40,.58,texture2D(grain,g*.05+luck).r)*fade2*marked;
 c=mix(c,vec3(.040,.026,.026),hair*.75*(1.-gold_));c*=1.-.45*smoothstep(.50,.80,cr.r)*zone*fade1;lean+=vec2(dFdx(cr.r),dFdy(cr.r))*0.;
 float line_=0.;if(k==218.){float e=abs(q.x),w_=fwidth(q.x)*.7;thin_=smoothstep(1.02,.80,e)*.7+.3;
  // (The line of gold along either edge, laid in a groove; it has come out in places.)
  float at_=.835+.018*sin(q.y*.9+luck*20.);line_=smoothstep(.046+w_,.032,abs(e-at_))*min(1.,.045/max(w_,.001));float groove=smoothstep(.085,.050,abs(e-at_))*(1.-line_);c*=1.-.45*groove*fade1;float out_=smoothstep(.60,.70,texture2D(grain,vec2(q.y*.11+luck*9.,luck*5.+sign(q.x)*.3)).r);line_*=1.-out_;c*=1.-.18*out_*smoothstep(.05,.03,abs(e-at_))*fade1;lean.x+=clamp((e-at_)*22.,-1.,1.)*sign(q.x)*.5*line_*fade1;
  float lay_=q.y*2.1-q.x*q.x*1.8+texture2D(grain,vec2(q.x*.2,q.y*.05)+luck).r*3.;lean.y+=sin(lay_*6.2832)*.10*fade2;c*=1.+.05*sin(lay_*6.2832)*fade2;}
 float au=max(max(wide_,line_),gold_*(1.-.75*smoothstep(.55,.20,h)));vec3 rich=vec3(.60,.375,.135)*(.45+.75*h)*(.60+.40*l1);rich=mix(rich,vec3(.13,.080,.045),deep*.7+.25*smoothstep(.5,.75,texture2D(grain,g*.19).r));c=mix(c,rich,au);metal_=.94*au*(1.-.6*deep);rough_=mix(rough_,clamp(.42+.22*(l1-1.)-.12*ridge+.20*deep,.24,.8),au);
 glow+=vec3(.42,.36,.60)*asleep*pow(1.-face_,3.)*.10*(1.-au)*h;
 float dust=smoothstep(.50,.92,N.y+.28*(l1-1.)*.5+.22*(.5-h));c=mix(c,vec3(.185,.150,.135)*(.55+.45*l1),dust*.86);metal_*=1.-dust;rough_=mix(rough_,.97,dust);lean*=1.-.65*dust;thin_*=(1.-au)*(1.-dust)*(.35+.9*h);bump_=.03;}
else if(k==211.){vec4 m=roundBone(vAt/1.7,tw);float l1=grey(roundSkin(rockSkin,vAt/1.3,tw))/.16,h=m.a;c=mix(vec3(.62,.39,.14),vec3(.10,.065,.040),smoothstep(.45,.15,h)*.8)*(.55+.45*l1);c=mix(c,vec3(.13,.085,.050),smoothstep(.55,.75,texture2D(grain,g*.13+luck).r)*.7);lean+=vec2(dot(m.xyz,gu),dot(m.xyz,gv))*.35*(1.-smoothstep(.01,.12,px));metal_=.95;rough_=clamp(.40+.25*(l1-1.)+.25*smoothstep(.5,.2,h),.22,.85);float dust=smoothstep(.6,1.,N.y+.2*(l1-1.));c=mix(c,vec3(.17,.14,.125),dust*.7);metal_*=1.-dust*.8;rough_=mix(rough_,.95,dust);}
else if(k==212.||k==219.){
 // The shell's edge: great triangles, each cast in one, laid so close that only a line shows, scratched and dull. Dust as fine as flour lies on them, blown into low waves by nothing but the star's own breath; the way is swept.
 vec2 p=vAt.xz;float S=9.;vec2 a_=p/S,st=vec2(a_.x-a_.y*.57735,a_.y*1.154700),id=floor(st),f=st-id;float up_=step(1.,f.x+f.y);vec3 b=up_>.5?vec3(1.-f.x,1.-f.y,f.x+f.y-1.):vec3(f.x,f.y,1.-f.x-f.y);float e=min(b.x,min(b.y,b.z))*S*.866,one=dice(id+up_*37.),gone=smoothstep(.15,1.6,px),gx=px;
 vec3 d1=photo(deckSkin,p/5.3+one*3.),d2=photo(deckSkin,p.yx/19.);float l1=grey(d1)/.075,l2=grey(d2)/.075;vec3 r1=photo(rockSkin,p/2.9);float g1=grey(r1)/.16;
 c=vec3(.085,.086,.096)*mix(.70+.6*one,1.,gone*.7)*(.35+.65*l1)*(.55+.45*l2);c=mix(c,d1*.42,.20);rough_=clamp(.40+.24*(l1-1.)+.14*one,.22,.92);metal_=.6;lean+=(texture2D(grain,p*.33).ba-.5)*.10+(vec2(one,dice(id+9.+up_))-.5)*.022;
 float seam=smoothstep(.055+gx,.012,e)*(1.-gone);c*=1.-.80*seam;metal_*=1.-seam;float rub=smoothstep(.22,.06,abs(e-.13))*smoothstep(.35,.65,texture2D(grain,p*.27).r)*(1.-gone);c=mix(c,vec3(.17,.165,.16)*(.5+.5*l1),rub*.55);
 // (Gold let into the ground: along the way, round the ring, and from every bed a thread that ends at the watch.)
 float in_=step(-262.,p.y)*step(p.y,262.),ax=abs(p.x),gold_=smoothstep(.10+gx,.07,abs(ax-11.))*in_*min(1.,.2/max(gx,.001));{
  // (It grows like the veins of a leaf: one stem down the middle of the way, and from it a vein bends out to every bed, with thin ones between.)
  float stem=.22*sin(p.y*.061)+.12*sin(p.y*.147),sx=abs(p.x-stem*smoothstep(9.,0.,ax)),gap=${HALL.apart.toFixed(1)},on=in_*step(-178.,p.y);float zz=(p.y-${(HALL.from - HALL.apart / 2).toFixed(1)})/gap,bend=.62*pow(clamp(1.-sx/12.5,0.,1.),2.1),v1=abs(fract(zz+bend+.5)-.5)*gap,v2=abs(fract(zz*3.+bend*3.4+.12*sin(sx*1.1)+.5)-.5)*gap/3.,slope=1.+1.5*clamp(1.-sx/12.5,0.,1.);
  #define VEIN(d,w) (smoothstep((w)+gx*.8,(w)*.55,d)*min(1.,(w)*1.6/max(gx,.001)))
  float th=max(VEIN(sx,.060-.020*sin(p.y*.4)),max(VEIN(v1/slope,.048*(1.15-sx/14.))*step(sx,13.6),VEIN(v2/slope,.020)*step(sx,7.+2.5*sin(floor(zz*3.+bend*3.4+.5)*2.4))));gold_=max(gold_,th*on);}
 float R=length(p-vec2(0.,-300.));gold_=max(gold_,smoothstep(.22+gx,.14,abs(R-62.))*min(1.,.4/max(gx,.001)));
 float worn_=mix(.30,1.,smoothstep(.66,.44,texture2D(grain,p*.13).r))*smoothstep(.75,.62,texture2D(grain,p*.53+.4).r);c=mix(c,vec3(.50,.32,.12)*(.4+.6*l1),gold_*worn_);metal_=mix(metal_,.95,gold_*worn_);rough_=mix(rough_,.40,gold_*worn_);
 float path=1.6+.35*sin(p.y*.043)+.25*sin(p.y*.11),swept=(1.-smoothstep(path+1.8,path+6.,ax+1.8*(texture2D(grain,p*vec2(.05,.03)).r-.5)))*in_;float lies_=texture2D(grain,p*.0135).r*.55+texture2D(grain,p*.041+.3).r*.30+.22*(g1-1.)*.5+.10*smoothstep(1.2,.0,e);float d_=smoothstep(.30,.58,lies_+.10)*(1.-swept*.93);if(k==219.)d_=max(d_,1.-swept);
 // (Low waves in the dust, and the long strokes of whoever sweeps it.)
 float wv=texture2D(grain,p*.021).r*9.+dot(p,vec2(.42,1.55)),rip=sin(wv*3.1+2.*texture2D(grain,p*.09).r),stroke=sin((ax*2.3+p.y*.55+2.*texture2D(grain,p*.05).r)*5.2);float near_=1.-smoothstep(.08,.6,px);lean+=vec2(.27,.96)*cos(wv*3.1+2.*texture2D(grain,p*.09).r)*.085*d_*near_;lean.x+=stroke*.07*(1.-swept)*smoothstep(9.,3.,ax)*d_*near_;
 vec3 fl=vec3(.150,.122,.112)*(.72+.28*g1)*(.80+.40*texture2D(grain,p*.0075).r)*(1.+.05*rip*near_);c=mix(c,fl,d_*.93);metal_*=1.-d_;rough_=mix(rough_,1.,d_);lean+=-(texture2D(rockBumps,p/2.9).rg*2.-1.)*.34*d_*marked*near_;float peb=smoothstep(.66,.74,texture2D(grain,p*1.7).r)*close*d_;c=mix(c,vec3(.30,.27,.24)*(.6+fine.g),peb*.5);bump_=.10*near_;}
else if(k==213.){
 // Metal for building: cast plates with a raised rim, oiled once, now dull, with scale and long scratches.
 vec2 f=abs(fract(q/vec2(4.6,4.6))-.5);float e=(.5-max(f.x,f.y))*4.6,gone=smoothstep(.1,.9,px),one=dice(floor(q/4.6)+luck*9.);vec3 d1=roundSkin(deckSkin,vAt/6.1,tw),d2=roundSkin(deckSkin,vAt/23.,tw);float l1=grey(d1)/.075,l2=grey(d2)/.075;c*=(.62+.5*mix(one,.5,gone))*(.35+.65*l1)*(.45+.55*l2)*.85;c=mix(c,vec3(.120,.060,.034)*(.4+.6*l1),smoothstep(1.05,1.6,l1*l2)*.6);c*=1.-.6*smoothstep(.10+px,.03,e)*(1.-gone);metal_=.55;rough_=clamp(.50+.26*(l1-1.),.28,.95);float dust=smoothstep(.55,.95,N.y);c=mix(c,vec3(.15,.122,.112),dust*.85);metal_*=1.-dust;rough_=mix(rough_,1.,dust);bump_=.05;}
else if(k==214.){
 // Glass as old as the rest: clouded from below with dust, scratched, wet with breath on the inside; light in it comes and goes as slowly as they breathe.
 float breath=.80+.20*sin(seconds*.35+luck*40.);vec2 m=vec2(q.x,q.y*2.-1.);vec4 gr=texture2D(grown,vec2(q.x*.22+luck,q.y*.6+luck));float cloud=texture2D(grain,vec2(q.x*.14+luck,q.y*.22)).r*.6+texture2D(grain,vec2(q.x*.5,q.y*.8+luck*3.)).r*.4;
 float in_=exp(-dot(m*vec2(1.05,.75),m*vec2(1.05,.75))*1.7);vec3 its=mix(vec3(.10,.075,.20),vec3(.92,.80,1.10),in_*(.35+.9*cloud));its=mix(its,vec3(1.35,1.05,.80),smoothstep(.45,1.,in_)*.45)*(.55+.75*gr.b);
 glow=its*breath*asleep*(.22+1.05*in_)*(.50+.50*face_)*(luck<.35&&luck>.29?.30:1.);c=vec3(.045,.040,.055);float dull_=smoothstep(.65,.0,q.y+.5*(cloud-.5))+smoothstep(.55,.95,N.y);c=mix(c,vec3(.15,.125,.115),clamp(dull_,0.,1.)*.7);glow*=1.-.6*clamp(dull_,0.,1.);rough_=mix(.14,.85,clamp(dull_,0.,1.))+.15*(1.-gr.b);lean+=(gr.rg*2.-1.)*.10;bump_=.0;}
else if(k==215.){
 // An eye like the ones in their own bodies: a white core drawn out to two points, dark strands standing round it, a pale rim. Asleep it is shut but for a slit.
 float r=length(q),a=atan(q.y,q.x),px2=fwidth(r)+1e-4,open_=luck;vec4 gr=texture2D(grown,vec2(a*.75,r*.35)),g2=texture2D(grown,vec2(abs(q.x)*.45+q.y*q.y*.10,q.y*.30)+.2);
 float w=(1.-pow(min(1.,abs(q.y)),2.2)),lid=smoothstep(-.02-px2,.03+px2,abs(q.x)-open_*w*(1.+.12*(gr.b-.5)));
 float core=smoothstep(.40,.16,abs(q.x)/max(.05,1.-abs(q.y)*1.15)*.62+r*.12),strand=smoothstep(.30,.62,gr.b)*smoothstep(.10,.30,r);vec3 eye_=mix(vec3(.050,.040,.085),vec3(.62,.56,.80),strand*.75);eye_=mix(eye_,vec3(3.1,2.9,3.3),core);eye_=mix(eye_,vec3(.85,.80,1.),smoothstep(.72,.95,r)*.5);
 glow=eye_*asleep*(1.-lid)*(.9+.1*sin(seconds*.3+vAt.x));glow+=SLEEP*asleep*.30*exp(-max(0.,abs(q.x)-open_*w)*9.)*lid*w;vec3 skin_=vec3(.50,.45,.40)*(.42+.62*g2.b);skin_*=1.-.55*smoothstep(.10,.02,abs(abs(q.x)-open_*w-.10));skin_=mix(skin_,vec3(.42,.27,.10),smoothstep(.10,.03,abs(r-.90))*.9);c=mix(vec3(.02),skin_,lid);metal_=.9*smoothstep(.10,.03,abs(r-.90))*lid;rough_=mix(.10,.55+.2*(1.-g2.b),lid);lean+=(g2.rg*2.-1.)*.4*lid;}
else if(k==216.){glow=vTint*9.*asleep;c=vec3(.6);}
else if(k==217.){float r_=q.x,l1=grey(photo(rockSkin,vAt.xz/2.1))/.16;c=vec3(.060,.058,.066)*(.4+.6*l1);float ring_=abs(fract(r_*3.)-.5);c*=1.-.5*smoothstep(.10,.02,ring_)*(1.-smoothstep(.04,.2,px));glow=SLEEP*asleep*.07*exp(-r_*r_*3.2);rough_=clamp(.55+.2*(l1-1.),.3,.95);metal_=.35;float dust=smoothstep(.30,.60,texture2D(grain,vAt.xz*.11).r+.25*(l1-1.)*.5+.25*r_)*step(.5,N.y);c=mix(c,vec3(.150,.122,.112)*(.6+.4*l1),dust*.9);metal_*=1.-dust;rough_=mix(rough_,1.,dust);bump_=.04;}
}
`;
/** Goes on over createStuff's own: what the sleepers throw on the way, and the star seen through what is grown thin. */
export const layMore = (material) => {
  const lay = material.onBeforeCompile; material.onBeforeCompile = (s, renderer) => { lay(s, renderer); Object.assign(s.uniforms, marks); s.fragmentShader = s.fragmentShader.replace("#include <aomap_fragment>", "reflectedLight.indirectDiffuse+=material.diffuseContribution*thrown(vAt,N);{float low_=clamp(.5-.5*N.y,0.,1.);reflectedLight.indirectDiffuse*=mix(vec3(.74,.76,.88),vec3(.88,.80,.72),low_)*(k>211.5&&k<212.5||k>218.5?.62:.30+.70*smoothstep(-6.,60.,vAt.y)*(abs(vAt.x)<30.?1.:.8)+.30*step(abs(vAt.x),32.)*smoothstep(260.,240.,vAt.z)*smoothstep(-200.,-170.,vAt.z));}if(thin_>0.){float back_=max(0.,-dot(N,toSun));reflectedLight.indirectDiffuse+=material.diffuseContribution*sunTint*vec3(1.,1.02,1.05)*pow(back_,1.5)*thin_*THROUGH;}").replace("THROUGH", ".62"); };
  const key = material.customProgramCacheKey; material.customProgramCacheKey = () => `${key()}-shell`; return material;
};
export const OURANTH = Object.freeze({ key: "shell", head: HEAD, kinds: KINDS, seen: "seenFar", chips: 0 });
