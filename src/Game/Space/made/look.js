/*! Open Historia — made worlds: how everything on them is drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Five things to draw with for a whole world, whatever stands on it: the land, the sea, all that is put down on the land, the sky and its clouds. One sun with shadows,
// light from the sky, and an air that turns far things into its own colour. No picture is fetched. No loops, and each noise asked for in few places: Windows writes those out.
import { BufferAttribute, BufferGeometry, Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, MeshDepthMaterial, MeshLambertMaterial, RepeatWrapping, RGBADepthPacking, RGBAFormat, ShaderChunk, ShaderMaterial, UnsignedByteType, Vector3 } from "three";
import { rgb, soft } from "./noise.js";

/** Four soft noises beside each other in one small picture that repeats: wide, middling, and two leans. */
export const grainOf = (size = 256) => {
  const data = new Uint8Array(size * size * 4), high = new Float32Array(size * size), wrap = (x, y, cells, seed) => { const u = (x / size) * cells, v = (y / size) * cells, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), at = (p, q) => soft(((p + cells) % cells) + 0, ((q + cells) % cells) + 0, seed); return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; };
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) { high[y * size + x] = wrap(x, y, 8, 1) * 0.5 + wrap(x, y, 16, 2) * 0.26 + wrap(x, y, 32, 3) * 0.15 + wrap(x, y, 64, 4) * 0.09; data[(y * size + x) * 4 + 1] = 255 * (wrap(x, y, 16, 5) * 0.55 + wrap(x, y, 32, 6) * 0.28 + wrap(x, y, 96, 7) * 0.17); }
  const at = (x, y) => high[((y + size) % size) * size + ((x + size) % size)]; for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) { const o = (y * size + x) * 4; data[o] = 255 * at(x, y); data[o + 2] = 127.5 + 900 * (at(x + 1, y) - at(x - 1, y)); data[o + 3] = 127.5 + 900 * (at(x, y + 1) - at(x, y - 1)); }
  const t = new DataTexture(data, size, size, RGBAFormat, UnsignedByteType); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
};
const vec = (hex, k = 1) => new Vector3(...rgb(hex).map((v) => v * k));
/** What every shader of a world shares, from its description. */
export const sharedOf = (say, grain) => {
  const { sky, sea } = say, dir = ([high, way]) => { const h = (high * Math.PI) / 180, w = (way * Math.PI) / 180; return new Vector3(Math.cos(h) * Math.sin(w), Math.sin(h), -Math.cos(h) * Math.cos(w)); }, two = sky.suns[1] || sky.suns[0];
  return { seconds: { value: 0 }, eye: { value: new Vector3() }, toSun: { value: dir(sky.light.from) }, sunA: { value: dir(sky.suns[0].from) }, sunB: { value: dir(two.from) }, glowA: { value: vec(sky.suns[0].colour) }, glowB: { value: vec(two.colour, sky.suns[1] ? 1 : 0) }, wideOf: { value: new Vector3(sky.suns[0].wide, two.wide, 0) }, top: { value: vec(sky.top) }, rim: { value: vec(sky.rim) }, warm: { value: vec(sky.warm) }, thick: { value: new Vector3(1 / sky.far, 1 / sky.deep, sky.show ?? 1) }, grain: { value: grain }, waterAt: { value: sea ? sea.at : -1e4 }, lowest: { value: sea ? sea.at : say.base }, drink: { value: sea ? new Vector3(...sea.drink) : new Vector3() }, milk: { value: vec(sea ? sea.colour : "#000000") }, foam: { value: vec(sea ? sea.foam || "#ffffff" : "#ffffff") }, wind: { value: sky.wind ?? 1 }, sunlit: { value: vec(sky.light.colour) } };
};
// The sky without its clouds, the air between, water before something, and how light becomes what a screen shows.
const AIR = `uniform float seconds,waterAt,lowest,wind;uniform vec3 eye,toSun,sunA,sunB,glowA,glowB,wideOf,top,rim,warm,thick,drink,milk,foam,sunlit;uniform sampler2D grain;
vec3 skyAt(vec3 w){float y=max(w.y,0.);vec3 c=mix(rim,top,1.-exp(-y*3.4));float s=max(dot(w,toSun),0.);c+=warm*(pow(s,6.)*.22+pow(s,48.)*.35)*(1.-.55*y);return c;}
vec3 hazed(vec3 c,vec3 at){vec3 v=at-eye;float off=length(v),low=exp(-max(0.,min(at.y,eye.y)-lowest)*thick.y*.6);vec3 w=v/max(off,.001);float k=max(1.-exp(-pow(off*thick.x,1.35)*low),smoothstep(5000.,8100.,length(v.xz)));return mix(c,skyAt(vec3(w.x,abs(w.y)*.35,w.z)),k);}
float netted(vec2 p){float a=texture2D(grain,p).r,b=texture2D(grain,p*1.31+.41).g;return pow(clamp(1.-abs(a-b)*4.2,0.,1.),6.);}
vec3 wetted(vec3 c,vec3 at){if(at.y>=waterAt||eye.y<=waterAt)return c;vec3 v=at-eye;float down=waterAt-at.y,run=down*(1.+.75*(1.-abs(v.y)/length(v)));float net=netted(at.xz*.045+vec2(seconds*.010,-seconds*.007))+.6*netted(at.xz*.021-vec2(seconds*.005,seconds*.006));c*=1.+net*1.1*smoothstep(0.,.8,down)*exp(-down*.16)*smoothstep(220.,40.,length(v));c*=exp(-drink*run*1.3);return mix(c,milk*(1.-.30*smoothstep(4.,16.,down)),1.-exp(-.036*run));}
vec3 shown(vec3 c){c*=thick.z;float l=max(c.r,max(c.g,c.b)),k=(l*(1.+l*.045))/(1.+l*.62);c*=k/max(l,1e-4)*1.32;float m=dot(c,vec3(.25,.6,.15));return clamp(mix(vec3(m),c,1.10),0.,1.);}`;
const DITHER = "float dither_(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}";
// (three.js turns its few looks into the shadow picture differently at every point, which shows as dots on plain surfaces. Here all are turned the same way.)
const SHADOWS = ShaderChunk.shadowmap_pars_fragment.replaceAll("interleavedGradientNoise( gl_FragCoord.xy ) * PI2", "0.7");
const patched = (material, all, key, { vertexHead, normal = "", place, head = "", colour, last = "" }) => {
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, all, material.userData.own || {});
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${vertexHead}`).replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>\n${normal}`).replace("#include <begin_vertex>", `#include <begin_vertex>\n${place}`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${AIR}\n${DITHER}\n${head}`).replace("#include <shadowmap_pars_fragment>", SHADOWS).replace("#include <color_fragment>", colour.colour).replace("#include <normal_fragment_maps>", colour.normal || "").replace("#include <opaque_fragment>", `${last}\noutgoingLight=wetted(outgoingLight,vAt);outgoingLight=shown(hazed(outgoingLight,vAt));\n#include <opaque_fragment>`);
  };
  material.toneMapped = false; material.customProgramCacheKey = () => `made-${key}`; return material;
};
/** The land. */
export const landLook = (all) => patched(new MeshLambertMaterial(), all, "land", {
  vertexHead: "attribute float low;attribute float level;attribute vec4 dye;varying vec3 vAt;varying vec3 vDye;varying vec3 vUp;uniform vec3 eye;", normal: "vUp=objectNormal;",
  place: "vec3 at_=transformed+modelMatrix[3].xyz;float s_=64.*exp2(level),d_=distance(at_,eye);transformed.y=mix(transformed.y,low,smoothstep(s_*1.4,s_*2.05,d_));vAt=transformed+modelMatrix[3].xyz;vDye=dye.rgb*dye.rgb;",
  head: "varying vec3 vAt;varying vec3 vDye;varying vec3 vUp;",
  colour: { colour: "float off=length(vAt-eye);vec4 wide_=texture2D(grain,vAt.xz*.011),near_=texture2D(grain,vAt.xz*.19),tiny=texture2D(grain,vAt.xz*1.3);float close=smoothstep(60.,6.,off),mid_=smoothstep(420.,60.,off);vec3 c=vDye*(1.+.22*(wide_.r-.5)+.30*(near_.r-.5)*mid_+.26*(tiny.g-.5)*close);float shore=vAt.y-waterAt;c*=1.-.34*smoothstep(.55,.0,shore+.3*(near_.r-.5))*step(0.,shore);float steep_=smoothstep(.72,.45,normalize(vUp).y);if(steep_>0.){vec2 face=vec2((vAt.x+vAt.z)*.035+(vAt.x-vAt.z)*.02,vAt.y*.09);vec4 bed=texture2D(grain,face),crack=texture2D(grain,face*vec2(4.1,1.3)+.3);c*=mix(1.,(.62+.75*bed.r)*(.78+.44*crack.g),steep_*smoothstep(3000.,200.,off));near_.ba=mix(near_.ba,crack.ba,steep_);}diffuseColor.rgb=c;", normal: "normal=normalize(normal+(viewMatrix*vec4((near_.b-.5)*-.5*mid_+(tiny.b-.5)*-.35*close,0.,(near_.a-.5)*-.5*mid_+(tiny.a-.5)*-.35*close,0.)).xyz);" },
});

const SET = `attribute vec4 dyeAt;attribute vec2 sizes;attribute vec4 dyes;`;
const TURNED = "float ca_=cos(dyeAt.w),sa_=sin(dyeAt.w);";
const PUT = `transformed*=vec3(sizes.x,sizes.y,sizes.x);transformed=vec3(ca_*transformed.x-sa_*transformed.z,transformed.y,sa_*transformed.x+ca_*transformed.z);if(stuff.w>0.){float t_=seconds*1.7+dot(dyeAt.xz,vec2(.071,.053));transformed+=vec3(sin(t_)+.45*sin(t_*2.7+position.y*1.3+dyes.w*6.),.12*sin(t_*2.1+position.x*2.),.6*cos(t_*.83)+.3*sin(t_*3.1+position.x))*stuff.w*wind*.11;}transformed+=dyeAt.xyz;`;
/** All that is put down on the land. `reach`: { value: [from where, to where] } it is drawn. */
export const thingLook = (all, reach) => {
  const m = new MeshLambertMaterial({ side: 2, alphaToCoverage: true }); m.userData.own = { reach };
  return patched(m, all, "thing", {
    vertexHead: `${SET}attribute vec3 dye;attribute vec4 stuff;varying vec3 vAt;varying vec3 vDye;varying vec4 vStuff;varying vec3 vShow;uniform vec3 eye;uniform vec2 reach;uniform float seconds,wind;`,
    normal: `${TURNED}objectNormal=normalize(objectNormal/vec3(sizes.x,sizes.y,sizes.x));objectNormal=vec3(ca_*objectNormal.x-sa_*objectNormal.z,objectNormal.y,sa_*objectNormal.x+ca_*objectNormal.z);`,
    place: `${PUT}vAt=transformed;vDye=dye*dye*(stuff.x>2.5?dyes.rgb:vec3(1.));vStuff=vec4(stuff.xyz,dyes.w);float d_=distance(dyeAt.xyz,eye);vShow=vec3(reach.x>0.?smoothstep(reach.x*.86,reach.x,d_):1.,1.-smoothstep(reach.y*.86,reach.y,d_),sizes.x);`,
    head: "varying vec3 vAt;varying vec3 vDye;varying vec4 vStuff;varying vec3 vShow;",
    colour: {
      colour: `float show_=dither_();if(vShow.x<1.&&show_<1.-vShow.x)discard;if(vShow.y<1.&&show_>=vShow.y)discard;float kind=floor(vStuff.x+.5),off=length(vAt-eye);vec3 look=(vAt-eye)/off;vec4 near_=texture2D(grain,vAt.xz*.23+vAt.y*vec2(.19,.13)),tiny=texture2D(grain,vAt.zy*.9+vAt.x*.37);float close=smoothstep(45.,5.,off);vec3 c=vDye*(1.+.16*(near_.r-.5)+.16*(tiny.g-.5)*close),glow_=vec3(0.);if(kind==0.&&vStuff.z>=8.&&vStuff.z<10.){float row=floor(vStuff.y),t=(vStuff.z-8.)*2.1+.5*mod(row,2.),py=fwidth(vStuff.y),px=fwidth(t),j=min(min(fract(vStuff.y),1.-fract(vStuff.y)),min(fract(t),1.-fract(t))*1.1),id=fract(sin(dot(vec2(row+floor(vStuff.w*50.),floor(t)),vec2(12.9898,78.233)))*43758.5);c*=mix(1.,.84+.28*id,smoothstep(.7,.2,py));c*=1.-.42*(1.-smoothstep(.015,.03+py,j))*smoothstep(.5,.1,py);}if(kind==0.&&vStuff.z>=10.){float r=(vStuff.z-10.)*vShow.z/1.15,row=floor(r),n=max(6.,floor(row*4.2)),t=vStuff.y*n+.5*mod(row,2.),px=fwidth(r),j=min(min(fract(r),1.-fract(r)),min(fract(t),1.-fract(t))*6.2832*r/n),id=fract(sin(dot(vec2(row,floor(mod(t,n))),vec2(12.9898,78.233)))*43758.5);c*=mix(1.,.86+.24*id,smoothstep(.7,.2,px));c*=1.-.42*(1.-smoothstep(.015,.03+px,j))*smoothstep(.5,.1,px);}diffuseColor.rgb=c;`,
      normal: `vec3 N=inverseTransformDirection(normal,viewMatrix);float edge=abs(dot(N,look));if(kind==3.){if(vStuff.y>.5){float rim_=edge-.42*tiny.g-.18*near_.r;if(rim_<-fwidth(rim_))discard;}N=normalize(N+vec3(0.,.55,0.)+(vec3(near_.b,tiny.g,near_.a)-.5)*.7*vStuff.y);normal=normalize((viewMatrix*vec4(N,0.)).xyz);diffuseColor.rgb*=.82+.5*near_.g;glow_=diffuseColor.rgb*sunlit*(pow(max(dot(look,toSun),0.),3.)*.9+.10);}else if(kind==4.){glow_=vDye*vDye*sunlit*vec3(1.15,.86,.66)*max(0.,dot(-N,toSun))*.62;}else if(kind==5.){glow_=diffuseColor.rgb*sunlit*max(0.,dot(-N,toSun))*.55;}else normal=normalize(normal+(viewMatrix*vec4(near_.b-.5,tiny.b-.5,near_.a-.5,0.)).xyz*.16*close);`,
    },
    last: `if(kind==1.){vec3 r=reflect(look,N);r.y=abs(r.y)*.9+.04;vec3 deep_=vDye*.45;if(vStuff.z<8.){float col=fract(vStuff.y),row=vAt.y/3.6,px=fwidth(vStuff.y),py=fwidth(row),bar=max(1.-smoothstep(.05,.05+px*1.5,min(col,1.-col)),1.-smoothstep(.05,.05+py*1.5,min(fract(row),1.-fract(row))));bar*=1.-smoothstep(.25,.7,max(px,py));float id=fract(sin(dot(vec2(floor(vStuff.y),floor(row)),vec2(12.9,78.2))+floor(vStuff.w*97.+.5))*43758.5);deep_=mix(deep_*(.6+.8*id),vec3(1.,.72,.42)*.55,step(.80,id)*.7);outgoingLight=mix(deep_,skyAt(r)*.85,.22+.68*pow(1.-edge,3.));outgoingLight=mix(outgoingLight,vec3(.86,.62,.42)*.65,bar*.75);}else outgoingLight=mix(deep_*1.6,skyAt(r),.15+.8*pow(1.-edge,4.));}
    else if(kind==2.)outgoingLight=vDye*2.6;else if(kind==4.){float t=1.-edge;vec3 h=reflect(look,N);float s=pow(max(dot(h,toSun),0.),40.);outgoingLight+=sunlit*s*.30+vDye*skyAt(h)*(.05+.40*t*t*t);outgoingLight*=mix(vec3(1.),vec3(1.05,.97,.93)+.09*cos(6.2832*(t*1.3+vStuff.z*.7+vec3(0.,.33,.67))),.65);}
    outgoingLight+=glow_;`,
  });
};
export const thingShade = (all) => { const m = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: 2 }); m.onBeforeCompile = (s) => { Object.assign(s.uniforms, all); s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${SET}attribute vec4 stuff;uniform float seconds,wind;`).replace("#include <begin_vertex>", `#include <begin_vertex>\n${TURNED}${PUT}`); }; m.customProgramCacheKey = () => "made-shade"; return m; };

/** The sea: drawn on the land's own nets, which know how deep it is. What lies under it has been coloured by the water already. */
export const seaLook = (all) => new ShaderMaterial({
  uniforms: all, transparent: true, depthWrite: false, premultipliedAlpha: true, blending: 5, blendSrc: 201, blendDst: 205,
  vertexShader: "attribute float low;varying vec3 vAt;varying float vDeep,vLean;uniform float waterAt,seconds;uniform vec3 eye;void main(){vec3 p=position+modelMatrix[3].xyz;vDeep=waterAt-p.y;vLean=max(length(normal.xz)/max(normal.y,.1),.035);float off=distance(p,eye);p.y=waterAt+(sin(p.x*.21+seconds*.9)+sin(p.z*.27-seconds*1.1+p.x*.07))*.045*smoothstep(260.,60.,off)*smoothstep(.1,1.6,vDeep);vAt=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",
  fragmentShader: `precision highp float;varying vec3 vAt;varying float vDeep,vLean;${AIR}
  void main(){if(vDeep<-.6)discard;vec3 v=vAt-eye;float off=length(v);v/=off;vec2 g=vAt.xz,w=vec2(seconds*.012,seconds*.008);vec4 a=texture2D(grain,g*.018+w*.6),b=texture2D(grain,g*.083-w*1.7),c_=texture2D(grain,g*.37+w*3.3);float mid=smoothstep(500.,60.,off),close=smoothstep(80.,8.,off);
  vec2 s=(a.ba-.5)*.42+(b.ba-.5)*.5*mid+(c_.ba-.5)*.30*close;s*=mix(.34,.16,smoothstep(80.,1500.,off));vec3 n=normalize(vec3(-s.x,1.,-s.y));float f=.03+.97*pow(1.-max(dot(n,-v),0.),5.);f=min(f,.80);vec3 r=reflect(v,n);r.y=abs(r.y);vec3 c=skyAt(r);vec3 h=normalize(toSun-v);float glint=pow(max(dot(n,h),0.),mix(420.,130.,smoothstep(40.,900.,off)))*step(0.,toSun.y);
  float rag=b.r*.7+c_.g*.5,shore=vDeep/vLean,line=shore+2.2*(rag-.6),swell=sin(shore*.75+seconds*.95+a.r*9.);float white=smoothstep(1.1,.35,line)+smoothstep(.80,.97,swell+.5*(rag-.6))*smoothstep(13.,2.,shore)*.8;white=clamp(white,0.,1.)*mix(1.,.6,smoothstep(100.,900.,off))*smoothstep(-.6,-.1,vDeep);
  vec3 light=c*f+sunlit*glint*1.6;float solid=f;light=mix(light,foam*(sunlit*1.15+rim*.45),white*.88);solid=mix(solid,1.,white*.88);solid=clamp(solid,0.,1.);
  vec3 out_=light/max(solid,.02);out_=shown(hazed(out_,vAt));float veil=max(1.-exp(-pow(off*thick.x,1.35)),smoothstep(5000.,8100.,length(vAt.xz-eye.xz)));solid=clamp(max(solid,veil),0.,1.);if(eye.y<waterAt){out_=milk;solid=.6;}
  gl_FragColor=vec4(out_,1.);\n#include <colorspace_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*solid,solid);}`,
});

/** The sky: its light, its suns and what hangs in it (`hangs`: a piece of shader, vec3 hangs(vec3 c, vec3 w)). */
export const skyLook = (all, hangs = "") => new ShaderMaterial({
  uniforms: all, side: 2, depthWrite: false, depthTest: true, vertexShader: "varying vec3 vWay;void main(){vWay=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}",
  fragmentShader: `precision highp float;varying vec3 vWay;${AIR}${hangs || "vec3 hangs(vec3 c,vec3 w){return c;}"}
  vec3 sun_(vec3 c,vec3 w,vec3 to,vec3 hue,float wide){float d=acos(clamp(dot(w,to),-1.,1.))/wide,e=fwidth(d);c+=hue*(.9*exp(-d*.55)+.16*exp(-d*.10));return mix(c,hue*1.4+4.5,smoothstep(1.+e,1.-e,d));}
  void main(){vec3 w=normalize(vWay),c=skyAt(vec3(w.x,w.y<0.?-w.y*.35:w.y,w.z));if(w.y>-.02){c=hangs(c,w);c=sun_(c,w,sunA,glowA,wideOf.x);if(glowB.r+glowB.g+glowB.b>0.)c=sun_(c,w,sunB,glowB,wideOf.y);}gl_FragColor=vec4(shown(c),1.);\n#include <colorspace_fragment>\n}`,
});
/** Heaped clouds: how thick one is at a place, and again a little nearer to the sun, says how light it is there. */
export const cloudLook = (all) => new ShaderMaterial({
  uniforms: all, transparent: true, depthWrite: false, side: 2,
  vertexShader: "attribute vec4 dyeAt;attribute vec2 sizes;varying vec2 vOn,vSize;varying float vOwn;varying vec3 vAt,vSide;uniform vec3 eye;uniform float seconds;void main(){vec3 out_=normalize(vec3(dyeAt.x,0.,dyeAt.z)),side=vec3(-out_.z,0.,out_.x);vOn=position.xy;vSize=sizes;vOwn=dyeAt.w;vSide=side;vAt=dyeAt.xyz+vec3(eye.x,0.,eye.z)+side*position.x*sizes.x+vec3(0.,position.y*sizes.y,0.);gl_Position=projectionMatrix*viewMatrix*vec4(vAt,1.);}",
  fragmentShader: `precision highp float;varying vec2 vOn,vSize;varying float vOwn;varying vec3 vAt,vSide;${AIR}
  float heap(vec2 p){vec2 q=p*vSize*.00042+vec2(vOwn*.37,vOwn*.11);vec4 a=texture2D(grain,q),b=texture2D(grain,q*3.3+seconds*.0006);float x=p.x*p.x,top_=(1.-x)*(.34+.95*a.r);return (top_-p.y)*1.25+(b.r-.5)*.62+(b.g-.5)*.16;}
  void main(){float d=heap(vOn);float base_=smoothstep(.02,.20,vOn.y+.10*(d-.3)),solid=smoothstep(.0,.20,d)*base_*smoothstep(1.,.86,abs(vOn.x));if(solid<.004)discard;vec3 v=normalize(vAt-eye);vec2 to=normalize(vec2(dot(toSun,vSide),toSun.y+.35))*vec2(vSize.y/vSize.x,1.)*.17;float lit=smoothstep(-.10,.30,d-heap(vOn+to));lit=mix(lit,1.,.35*smoothstep(.45,.0,d));lit*=.55+.45*smoothstep(.0,.55,vOn.y);
  vec3 c=mix(mix(rim,top,.18)*1.02+.10,sunlit*1.35+.12,lit);c+=warm*pow(max(dot(v,toSun),0.),8.)*(1.-solid)*.6;float off=length(vAt.xz-eye.xz);c=mix(c,skyAt(vec3(v.x,abs(v.y)*.5,v.z)),smoothstep(2500.,13000.,off)*.62);gl_FragColor=vec4(shown(c),solid*.96);\n#include <colorspace_fragment>\n}`,
});
export const domeOf = () => { const g = new BufferGeometry(), pos = [], index = [], N = 24, M = 12; for (let j = 0; j <= M; j += 1) for (let i = 0; i <= N; i += 1) { const a = (i / N) * Math.PI * 2, e = (j / M - 0.5) * Math.PI; pos.push(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)); } for (let j = 0; j < M; j += 1) for (let i = 0; i < N; i += 1) { const a = j * (N + 1) + i; index.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); } g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setIndex(index); return g; };
export { Color };
