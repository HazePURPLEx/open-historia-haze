/*! Open Historia — made worlds: how a city street of brick and stone looks at night in the rain © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Another set of looks for street.js, for a place whose file says `look: "wet"`: its light is worked out beforehand like that of the Liss' street; what is drawn here is what rain and lamps make of it. Brick, flagstones, asphalt and boards come from ten
// squares (skins.webp, relief.webp, made by scripts/space-age/london/skins.py), all that is written from one sheet. The numbers of what a thing is made of are those of scripts/space-age/london/forms.py.
import { AdditiveBlending, BufferAttribute, BufferGeometry, DataArrayTexture, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, Mesh, RepeatWrapping, RGBAFormat, ShaderMaterial, Texture, Vector3, Vector4 } from "three";
import { AIR } from "../look.js";
import { createRainSound } from "./rainSound.js";

const [PAINT, , , , , SLAB, , , , PLASTER, GRANITE, METAL, SIGN, PRINT, GLOW, PANES, , ROAD, CLOTH] = Array.from({ length: 20 }, (_, n) => n);
const WIDE = [1, 1.8, 1.8, 3, 2, 2.4, 2, 1.6, 1.2, 2.5, 1.6], DEEP = [0, 0.011, 0.011, 0.006, 0.007, 0.007, 0.008, 0.004, 0.002, 0.0018, 0.0012], NEAR = 6;
const floats = (list) => `float[${list.length}](${list.map((v) => v.toFixed(4)).join()})`;

const HEAD = `precision highp float;precision highp sampler2DArray;varying vec3 vAt,vWay,vLight;varying vec4 vDye;varying vec2 vOn;varying float vKind,vWet;uniform float over_,probed;uniform highp samplerCube around0,around1,around2,around3;uniform vec3 spots;uniform vec4 walls;uniform sampler2DArray stuffs;uniform sampler2D sheet;${AIR}
const float WIDE[11]=${floats(WIDE)};const float DEEP[11]=${floats(DEEP)};
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float hash_(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 wide(vec3 c){return c/max(1.-.4*max(c.r,max(c.g,c.b)),.02);}
// (What is around: from the nearest two of three spots along the street, or from inside the house.)
vec3 seen(vec3 r,float rough){if(probed<.5)return skyAt(vec3(r.x,abs(r.y),r.z))*.6;float l=rough*6.,k=-vAt.z;if(vAt.x>walls.y+.12&&(vAt.y>3.5||abs(k)<.5))return wide(textureLod(around3,r,l).rgb);if(k<spots.y)return wide(mix(textureLod(around0,r,l).rgb,textureLod(around1,r,l).rgb,smoothstep(spots.x,spots.y,k)));return wide(mix(textureLod(around1,r,l).rgb,textureLod(around2,r,l).rgb,smoothstep(spots.y,spots.z,k)));}
// (Colour and relief of one of the ten squares. Its height comes back in h.)
vec3 covered(int skin,vec3 g,float off,inout vec3 n,out float h){vec3 at=vec3(vOn/WIDE[skin],float(skin-1));vec2 dx=dFdx(at.xy),dy=dFdy(at.xy);vec4 s=textureGrad(stuffs,at,dx,dy);h=s.a;float near_=smoothstep(24.,3.,off);if(near_>0.){const float e=1.5/1024.;float hx=textureGrad(stuffs,at+vec3(e,0.,0.),dx,dy).a-h,hy=textureGrad(stuffs,at+vec3(0.,e,0.),dx,dy).a-h;vec3 px=dFdx(vAt),py=dFdy(vAt);vec2 ux=dFdx(vOn),uy=dFdy(vOn);float det=ux.x*uy.y-ux.y*uy.x;vec3 T=normalize((px*uy.y-py*ux.y)*sign(det)+1e-9),B=normalize((py*ux.x-px*uy.x)*sign(det)+1e-9);n=normalize(g-(T*hx+B*hy)*min(DEEP[skin]/(e*WIDE[skin])*near_,2.5));}return pow(s.rgb*2.,vec3(skin==${PLASTER}?.7:1.15));}
`;
const SOLID = `${HEAD}
// (Houses further on: sash windows in brick, a third of them lit, curtains drawn a little; shops at their foot, half of them shut. The City's towers: floors of offices.)
vec3 homes(vec3 g,vec3 look){bool tower=vDye.a<.7;vec2 cell=tower?vec2(3.,3.7):vec2(2.3,3.2),p=vOn/cell,w=fwidth(p),f=fract(p),id=floor(p);float key=floor(vDye.r*97.)+floor(vDye.g*61.)*3.,a=hash_(id+key),b=hash_(id*1.7+key+3.),far_=smoothstep(.35,1.2,max(w.x,w.y));
if(tower){float fl=step(.72,hash_(vec2(id.y,key))),on_=max(fl*step(.25,a),step(.80,b));vec2 e_=smoothstep(vec2(.04)-w,vec2(.04)+w,f)*(1.-smoothstep(vec2(.96,.62)-w,vec2(.96,.62)+w,f));return vec3(.010,.012,.017)+mix(vec3(1.,.80,.55),vec3(.80,.92,1.),a)*on_*mix(e_.x*e_.y,.55,far_)*(.05+.16*b*b);}
float up=vAt.y-.13;vec3 n=g;float h;vec3 wall=vLight*covered(1,g,length(vAt-eye),n,h)*.62;wall=mix(lum(wall)*vec3(1.30,.95,.64),wall,.58);if(up<3.9){vec2 q=vec2(vOn.x/5.2,up/3.5);float s=hash_(vec2(floor(q.x),key)),open2=step(.52,s);vec2 r=vec2(fract(q.x),q.y);vec2 wq=fwidth(q);float in_=smoothstep(.05-wq.x,.05+wq.x,r.x)*(1.-smoothstep(.95-wq.x,.95+wq.x,r.x))*smoothstep(.13-wq.y,.13+wq.y,r.y)*(1.-smoothstep(.74-wq.y,.74+wq.y,r.y));vec3 warm_=mix(vec3(1.,.58,.27),vec3(.92,.94,1.),step(.80,s));float fine_=smoothstep(.10,.02,wq.x*3.),sort_=fract(s*13.);
/* (What one sees through the glass: a lit ceiling, shelves of goods or a bare wall with tables before it, the bars of the window, a door.) */
vec2 ware=floor(vec2(r.x*34.,r.y*14.)),in2=fract(vec2(r.x*34.,r.y*14.));float a_=hash_(ware+s*9.),shelf_=step(.42,sort_);vec3 goods=mix(vec3(.55,.42,.30),mix(vec3(.75,.20,.12),mix(vec3(.18,.42,.25),vec3(.85,.72,.40),step(.6,fract(a_*7.))),step(.35,fract(a_*3.))),.75)*(.35+.9*a_)*step(in2.y,.55+.4*a_)*step(.08,in2.x);
vec3 bare=vec3(.62,.50,.38)*(.5+.6*smoothstep(.2,.7,r.y))*(1.-.75*step(r.y,.30)*step(.35,fract(r.x*4.5)))*(1.-.6*step(abs(fract(r.x*4.5)-.2),.09)*step(r.y,.45));
vec3 room=warm_*(.05+.13*fract(s*7.))*mix(vec3(.5),mix(bare,goods,shelf_*step(.20,r.y)*step(r.y,.62)),fine_);room+=warm_*.55*step(.66,r.y)*step(r.y,.69)*step(.25,fract(r.x*3.+.1))*fine_*step(.3,sort_);room*=1.-.92*fine_*max(step(abs(fract(r.x*3.)-.5),.018),step(abs(r.x-.80),.012));
vec3 shut_=vLight*.45*(.75+.25*sin(up*80.)*smoothstep(.05,.01,wq.y));vec3 board_=mix(vec3(.20,.05,.04),mix(vec3(.05,.12,.09),vec3(.10,.10,.13),step(.6,fract(s*31.))),step(.35,fract(s*17.)));vec3 c=mix(wall*.5,mix(shut_,room,open2),in_);return mix(c,(vLight/max(vDye.rgb,vec3(.02)))*board_*.8+board_*open2*.10,step(.80,r.y)*step(r.y,.98));}
vec2 lo=vec2(.28,.26),hi=vec2(.72,.78),in_=smoothstep(lo-w,lo+w,f)*(1.-smoothstep(hi-w,hi+w,f));float pane=mix(in_.x*in_.y,.24,far_),on_=step(.66,a);vec3 hue=mix(vec3(1.,.50,.19),vec3(1.,.74,.44),b);float cur=smoothstep(.30,.34,abs(f.x-.5)/.44+.28*b),bar=smoothstep(.006,.012,min(abs(f.x-.5),abs(f.y-.52)));vec3 r_=skyAt(reflect(look,g))*.6,glass=mix(r_*.5+vec3(.003,.0035,.005),hue*(.10+.42*b*b)*mix(1.,.45,cur),on_)*mix(mix(.35,1.,bar),1.,far_);float sill=step(abs(f.x-.5),.26)*step(abs(f.y-.235),.022)*(1.-far_);return mix(wall*(1.+.9*sill),glass,pane);}
void main(){if(vAt.y<over_)discard;vec3 look=vAt-eye,g=normalize(vWay);float off=length(look),h=.5;look/=off;if(dot(g,look)>0.)g=-g;int m=int(vKind+.5);vec3 n=g,c=vLight;float rough=vDye.a,wet=vWet;
if(m==${GLOW}){gl_FragColor=vec4(shown(hazed(c,vAt)),1.);
#include <colorspace_fragment>
return;}
if(m==${SIGN})c*=pow(texture2D(sheet,vOn/16.).rgb,vec3(2.2));else if(m==${PANES})c=homes(g,look);else{int skin=m==${ROAD}?4:m<=10?m:0;
if(skin>0)c*=covered(skin,g,off,n,h);if(m==${PRINT})c*=pow(texture2D(sheet,vOn/16.).rgb,vec3(2.2));vec4 fine=texture2D(grain,vAt.xz*.9+vAt.y*vec2(.61,.37));float near_=smoothstep(12.,2.,off);
/* (Brick under orange lamps: the lamp has hardly any red or blue to bring out, so its own colour shows only half.) */ if(skin==1||skin==2)c=mix(lum(c)*vec3(1.30,.95,.64),c,.58);
/* (Rain: what soaks it up gets darker, everything gets smoother; on upright walls it runs in bands.) */ float up_=smoothstep(.3,.8,abs(g.y)),runs=mix(.35+.65*smoothstep(.42,.62,texture2D(grain,vec2((vAt.x+vAt.z)*.31,vAt.y*.021)).r),1.,up_),soak=(m==${PAINT}||m==${METAL}||m==${PRINT})?.10:.50;c*=1.-soak*wet*mix(.55+.45*runs,1.,up_);rough=mix(rough,max(.12,rough*.45),wet*runs);
if(m==${CLOTH}){vec2 w=vOn*2600.;c*=mix(1.,.82+.36*(.5+.5*sin(w.x)*sin(w.y)),smoothstep(2.2,.6,max(fwidth(w.x),fwidth(w.y))));}
/* (The light was worked out for the flat face; the relief catches a little more or less of it.) */ c*=clamp(1.+2.1*dot(n-g,vec3(-.60*sign(vAt.x),.66,.30)),.45,1.7);c*=.93+.14*fine.r;
if(m==${PAINT}||m==${METAL})n=normalize(n+(vec3(fine.b,fine.g,fine.a)-.5)*(.020+.05*wet)*near_);
vec3 v=-look,r=reflect(look,n);float nv=clamp(dot(v,n),0.,1.),fr=pow(1.-nv,5.),open_=smoothstep(.0,.05,lum(vLight/max(vDye.rgb,vec3(.03))));vec3 q=seen(r,rough);if(m==${METAL}){vec3 F0=max(vDye.rgb,vec3(.03));c=c*.55+q*(F0+(1.-F0)*fr*.6)*open_;}else c+=q*(.035+(1.-rough*.85)*.80*fr)*mix(.6,1.,wet)*open_;}
gl_FragColor=vec4(shown(hazed(c,vAt)),1.);
#include <colorspace_fragment>
}`;
// Shop windows: what they mirror, and close by the drops on them.
const CLEAR = `${HEAD}void main(){if(vAt.y<over_)discard;vec3 look=vAt-eye,n=normalize(vWay);float off=length(look);look/=off;if(dot(n,look)>0.)n=-n;float nv=clamp(-dot(n,look),0.,1.),F=.045+.955*pow(1.-nv,5.);vec3 back=seen(reflect(look,n),.03);float a=clamp(F+.02,0.,1.);vec3 c=back*F*1.1;
if(vWet>.5&&off<6.){vec2 at=vec2(abs(n.x)>abs(n.z)?vAt.z:vAt.x,vAt.y);float on=0.;vec2 bend=vec2(0.);for(int k=0;k<2;k++){float s=k==0?.011:.024;vec2 q=at/s+float(k)*7.3,id=floor(q),f=fract(q)-.5;float u=hash_(id+float(k)*5.);vec2 o=(vec2(hash_(id+7.),hash_(id+13.))-.5)*.5;float r=.10+.22*u*u,d=length((f-o)*vec2(1.,.85))/r;if(u>.52&&d<1.){on=max(on,1.-d*d);bend=(f-o)/r;}}on*=smoothstep(6.,2.5,off)*smoothstep(.5,.25,fwidth(at.x/.011));vec3 T=normalize(cross(vec3(0.,1.,0.),n));vec3 d_=seen(normalize(-n*.6+T*bend.x-vec3(0.,bend.y,0.)),.25);c=mix(c,d_*.55+back*.10,on*.75);a=mix(a,.72,on*.8);}
gl_FragColor=vec4(shown(hazed(c/max(a,.01),vAt)),a);
#include <colorspace_fragment>
}`;
// The ground: flagstones, asphalt, kerbs and the lines on the road, wet; in the low places water stands. Each lamp is drawn out towards him, the more the rougher the stone.
const FLOOR = `${HEAD}uniform sampler2D ground,mirror;uniform vec4 lies;uniform vec2 dots_,of_;
void main(){if(over_>-9e3)discard;vec3 look=vAt-eye;float off=length(look),h=.5;look/=off;vec3 g=vec3(0.,1.,0.),n=g,c;bool mapped=of_.x>.5;int m=mapped?int(of_.y+.5):int(vKind+.5),skin=m==${ROAD}?4:m<=10?m:0;vec4 wide_=texture2D(grain,vAt.xz*.071),fine=texture2D(grain,vAt.xz*.9);
float near_=smoothstep(26.,3.,off);if(skin>0){vec2 on=vec2(vAt.x,-vAt.z)/WIDE[skin];if(m==${SLAB})on=on.yx;vec3 at=vec3(on,float(skin-1));vec2 dx=dFdx(on),dy=dFdy(on);vec4 s=textureGrad(stuffs,at,dx,dy);h=s.a;const float e=1.5/1024.;vec2 t=vec2(textureGrad(stuffs,at+vec3(e,0.,0.),dx,dy).a-h,textureGrad(stuffs,at+vec3(0.,e,0.),dx,dy).a-h)*min(DEEP[skin]/(e*WIDE[skin])*near_,2.5);if(m==${SLAB})t=t.yx;n=normalize(vec3(-t.x,1.,t.y));c=pow(s.rgb*2.,vec3(1.35));}else c=vec3(1.);
if(mapped){vec3 l=texture2D(ground,vec2((vAt.x-lies.x)/(lies.y-lies.x),(-vAt.z-lies.z)/(lies.w-lies.z))).rgb/vec3(.107,.102,.093);c*=l*(m==${ROAD}?vec3(.060,.061,.066):vec3(.175,.165,.148));}else c*=vLight*(m==${PAINT}?.55+.5*smoothstep(.35,.6,fine.r):1.);
float low=smoothstep(.40,.56,wide_.r*.60+wide_.g*.30+fine.r*.12-h*.14+(m==${ROAD}?-.085:-.075)),pool=(m==${ROAD}||m==${SLAB})?low:low*.4;
/* (Rings where drops have met the water.) */ vec2 ring=vec2(0.);if(off<15.){for(int k=0;k<3;k++){float s=k==0?.23:k==1?.37:.55;vec2 q=vAt.xz/s+float(k)*3.7,id=floor(q),f=fract(q)-.5;float go=seconds*(.8+.4*hash_(id+4.))+hash_(id+float(k)),t=fract(go),a=hash_(id+floor(go)+9.);vec2 o=f-(vec2(a,fract(a*17.))-.5)*.4;float d=length(o),w=d-t*.32;ring+=o/max(d,1e-3)*sin(w*95.)*exp(-w*w*900.)*(1.-t)*(1.-t);}ring*=smoothstep(15.,6.,off);}
c*=mix(.62,.40,pool);c*=clamp(1.+1.8*dot(n-g,vec3(-.4,.6,.5)),.5,1.6);vec3 flat_=normalize(vec3((fine.b-.5)*.010+ring.x*.20,1.,(fine.a-.5)*.010+ring.y*.20));n=normalize(mix(n,flat_,pool*.94)+vec3(ring.x,0.,ring.y)*.05*(1.-pool));float rough=mix(m==${ROAD}?.55:.36,.05,pool)+.10*(wide_.b-.5)*(1.-pool);
vec2 u=gl_FragCoord.xy/dots_,lean=clamp(vec2(n.x,n.z)*mix(.30,.75,pool)*vec2(.55,.70)*mix(1.,.45,smoothstep(3.,14.,off)),-.10,.10);float long_=mix(.17+.62*rough,.055,pool)*mix(.75,1.2,smoothstep(1.,14.,off)),lod=mix(1.3+rough*4.,1.0,pool);vec3 s=vec3(0.);float sum=0.,j=hash_(gl_FragCoord.xy)-.5;for(int i=-5;i<=5;i++){float k=(float(i)+j*.8)/5.,q=exp(-k*k*1.7);s+=min(wide(textureLod(mirror,clamp(u+lean+vec2(0.,k*long_),.003,.997),lod*(.6+.4*abs(k))).rgb),vec3(14.))*q;sum+=q;}s/=sum;s*=1.+2.2*smoothstep(.12,1.2,lum(s))*(1.-pool*.7);
float nv=clamp(-dot(look,n),0.,1.),F=mix(.055+(m==${ROAD}?.62:.70)*pow(1.-nv,3.2),.03+.97*pow(1.-nv,4.6),pool);gl_FragColor=vec4(shown(hazed(c*(1.-F)+s*F,vAt)),1.);
#include <colorspace_fragment>
}`;

/** The ten squares, colour and height together, one layer for each. */
const squares = async (base) => {
  const read = async (name) => { const picture = await createImageBitmap(await (await fetch(`${base}${name}`)).blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" }), { width: w, height: h } = picture, ctx = new OffscreenCanvas(w, h).getContext("2d", { willReadFrequently: true }); ctx.drawImage(picture, 0, 0); picture.close(); return ctx.getImageData(0, 0, w, h); };
  const [colour, relief] = await Promise.all([read("skins.webp"), read("relief.webp")]), data = new Uint8Array(colour.data.buffer), w = colour.width; for (let i = 0; i < data.length; i += 4) data[i + 3] = relief.data[i];
  const t = new DataArrayTexture(data, w, w, colour.height / w); t.format = RGBAFormat; t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
};
const written = async (base, name) => { const t = new Texture(await createImageBitmap(await (await fetch(`${base}${name}.webp`)).blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" })); t.flipY = false; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };

/** Lamps in wet air: a soft round light before and behind each. */
const hazes = (lamps, all) => {
  const g = new InstancedBufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = lamps.length; g.setAttribute("lamp", new InstancedBufferAttribute(new Float32Array(lamps.flatMap((l) => l.slice(0, 4))), 4)); g.setAttribute("hue", new InstancedBufferAttribute(new Float32Array(lamps.flatMap((l) => l.slice(4, 7))), 3));
  const m = new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false, uniforms: { ...all }, vertexShader: "attribute vec4 lamp;attribute vec3 hue;varying vec2 vP;varying vec3 vHue;varying float vOff;void main(){vP=position.xy;vHue=hue;vec4 at=viewMatrix*modelMatrix*vec4(lamp.xyz,1.);vOff=-at.z;at.xy+=position.xy*lamp.w*(1.+vOff*.012);at.z+=min(.4,vOff*.1);gl_Position=projectionMatrix*at;}", fragmentShader: "precision highp float;varying vec2 vP;varying vec3 vHue;varying float vOff;void main(){float d=length(vP);if(d>1.)discard;float k=1.-d;float l=.020*k*k+.055*pow(k,7.);gl_FragColor=vec4(vHue*l*smoothstep(1.,5.,vOff),1.);}" });
  const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 14; mesh.userData.hazes = true; return mesh;
};
/** Rain round whoever looks: fine short lines, seen where a lamp stands behind them. None falls under a roof (`dry`: from x to x, from z to z, how high). */
const rainOf = (say, all, own) => {
  const many = 11000, g = new InstancedBufferGeometry(), a = new Float32Array(many * 4); let seed = 7; const go = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }; for (let i = 0; i < a.length; i += 1) a[i] = go();
  g.setAttribute("position", new BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute("one", new InstancedBufferAttribute(a, 4)); g.instanceCount = many;
  const m = new ShaderMaterial({ transparent: true, depthWrite: false, side: 2, forceSinglePass: true, blending: AdditiveBlending, toneMapped: false, uniforms: { seconds: all.seconds, eye: all.eye, near: own.near, hues: own.hues, falls: own.falls, dryA: { value: new Vector4(...say.dry[0]) }, dryB: { value: new Vector4(...say.dry[1]) }, roofs: { value: new Vector3(say.dry[0][4], say.dry[1][4], 0) } },
    vertexShader: `attribute vec4 one;uniform float seconds,falls;uniform vec3 eye,roofs;uniform vec4 dryA,dryB,near[${NEAR}];uniform vec3 hues[${NEAR}];varying vec3 vC;varying vec2 vP;const vec3 BOX=vec3(15.,9.,15.);
void main(){float fast=6.2+1.6*one.w;vec3 p=one.xyz*BOX;p.y-=seconds*fast;p.x+=seconds*.35;p=eye+mod(p-eye,BOX)-BOX*.5;p.y+=1.;vP=vec2(position.x,position.y);vec2 to=normalize(p.xz-eye.xz+1e-4);vec3 side=vec3(-to.y,0.,to.x),long_=vec3(.115,-1.,.03)*(.10+.16*one.w);float off=length(p-eye);vec3 q=p+long_*position.y+side*position.x*max(.0007,off*.00048);
bool dry=(p.x>dryA.x&&p.x<dryA.y&&p.z>dryA.z&&p.z<dryA.w&&p.y<roofs.x)||(p.x>dryB.x&&p.x<dryB.y&&p.z>dryB.z&&p.z<dryB.w&&p.y<roofs.y);vC=vec3(.018,.021,.029);vec3 v=(p-eye)/off;for(int i=0;i<${NEAR};i++){vec3 l=near[i].xyz-p;float d2=dot(l,l);vC+=hues[i]*near[i].w*(.18+1.6*pow(max(dot(normalize(l),v),0.),8.))/(d2+3.);}vC*=falls*smoothstep(.7,2.2,off)*smoothstep(7.4,4.5,off)*min(1.,.0010/(off*.00062)+.2)*.80;gl_Position=dry||falls<.01?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(q,1.);}`,
    fragmentShader: "precision highp float;varying vec3 vC;varying vec2 vP;void main(){gl_FragColor=vec4(vC*max(0.,1.-vP.x*vP.x)*sin(clamp(vP.y,0.,1.)*3.1416),1.);}" });
  const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 15; return mesh;
};

/** What street.js needs to draw such a place. `say`: the head of its file. */
export const wear = async ({ base, folder, say, all }) => {
  const floors = say.floors || [], inside = (x, z) => floors.find(([x0, x1, z0, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1);
  const [stuffs, sheet] = await Promise.all([squares(`${base}${folder}`), written(`${base}${folder}`, say.sheets)]), [, front, kerb, up] = say.walls, own = { near: { value: Array.from({ length: NEAR }, () => new Vector4(0, -1e4, 0, 0)) }, hues: { value: Array.from({ length: NEAR }, () => new Vector3()) }, falls: { value: 1 } }, rain = rainOf(say, all, own), halos = hazes(say.halos, all), lamps = [...say.halos.map((l) => ({ at: l, much: 26 })), ...say.shops.map((l) => ({ at: l, much: l[3] }))];
  const sound = createRainSound();
  return {
    SOLID, CLEAR, FLOOR, uniforms: { stuffs: { value: stuffs }, sheet: { value: sheet }, walls: { value: new Vector4(...say.walls) } }, meshes: [halos, rain], held: [sound, stuffs, sheet, rain.geometry, rain.material, halos.geometry, halos.material],
    /** From where it is looked round once for what glass and wet stone mirror: three along the pavement, one in the flat. */
    from: [[6.4, 1.75, -1.5], [6.4, 1.75, -13.5], [6.0, 1.9, -29], [10.8, 5.05, -2.45]], spots: [1.5, 13.5, 29], plane: say.plane,
    ground: (x, z) => { const it = x > front - 0.1 ? inside(x, z) : null; return it ? it[4] + (it[5] - it[4]) * ((x - it[0]) / (it[1] - it[0])) : Math.abs(x) < kerb ? 0 : up; }, indoors: (at) => at.x > front + 0.05 && Boolean(inside(at.x, at.z)),
    /** On the stair and the landing nothing is seen of the street; in the hall it is, for the door opens there. */
    blind: (at) => { const it = at.x > front + 1.6 && inside(at.x, at.z); return Boolean(it) && it !== floors.at(-1); },
    /** What shines round the lamps of something that drives. */
    glow: (lamps) => hazes(lamps, all),
    /** Which lamps are nearest to him: the rain shows before them. */
    look(eye) { const k = lamps.map((l) => [Math.hypot(l.at[0] - eye.x, l.at[1] - eye.y, l.at[2] - eye.z), l]).sort((a, b) => a[0] - b[0]); for (let i = 0; i < NEAR; i += 1) { const { at, much } = k[i][1]; own.near.value[i].set(at[0], at[1], at[2], much); own.hues.value[i].set(at[4], at[5], at[6]); } },
    rain(much) { own.falls.value = much; }, sound,
  };
};
