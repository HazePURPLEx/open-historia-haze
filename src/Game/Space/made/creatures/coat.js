/*! Open Historia — creatures: what their skin looks like © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One way to draw all of them. The colours come with the points (net.js); what one sees close by, folds, grains, scales and plates, comes out of five small pictures that are worked out once and laid on from three sides of the body as it
// stands in its net: so nothing is stretched and nothing slides when it walks. No picture is fetched. No loops: Windows writes those out.
import { DataArrayTexture, DoubleSide, LinearFilter, LinearMipmapLinearFilter, MeshStandardMaterial, RepeatWrapping, RGBAFormat, UnsignedByteType, Vector3 } from "three";
import { drawLayers, ORDER, SIZE } from "./layers.js";

let made = null, given = null;
/** Hands over the pictures of skin a worker has drawn (growWorker.js, { id, layers: true }). Without them they are drawn here, at the first coat. */
export const giveLayers = (data) => { given = data; };
export const layersOf = () => { if (made) return made; made = new DataArrayTexture(given || drawLayers(), SIZE, SIZE, ORDER.length); given = null; Object.assign(made, { format: RGBAFormat, type: UnsignedByteType, wrapS: RepeatWrapping, wrapT: RepeatWrapping, magFilter: LinearFilter, minFilter: LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 4, needsUpdate: true }); return made;
};

/** What one kind of them is drawn with. `C`: its coat (kinds.js); `shared`: { seconds, toSun, sunlit } of the world it stands in (look.js). */
export const coatOf = (C, shared) => {
  const m = new MeshStandardMaterial({ side: DoubleSide, metalness: 0, roughness: 0.8 }); m.shadowSide = DoubleSide;
  const own = { cLayers: { value: layersOf() }, cOver: { value: new Vector3(ORDER.indexOf(C.above), ORDER.indexOf(C.below), C.grain) }, cDeep: { value: new Vector3(C.deep, C.wet, C.strong ?? 1) }, cMark: { value: new Vector3(...C.mark) }, cMouth: { value: new Vector3(...C.mouth) }, cIris: { value: new Vector3(...C.iris) }, cGlow: { value: new Vector3(...C.glow).multiplyScalar(C.bright ?? 1) }, cTime: shared.seconds, cSun: shared.toSun, cLit: shared.sunlit }; m.userData.own = own;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, own);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 dye;attribute vec4 coat;attribute vec4 fold;attribute float sort;varying vec4 cFold;uniform float cTime;varying vec4 cDye;varying vec4 cCoat;varying vec3 cRest;varying vec3 cLean;varying float cSort;").replace("#include <begin_vertex>", "#include <begin_vertex>\ncDye=vec4(dye.rgb*dye.rgb,dye.a);cCoat=coat;cFold=fold;cSort=sort;cRest=position;cLean=normal;if(coat.w>0.)transformed+=coat.w*vec3(sin(cTime*1.7+position.z*5.+position.y*2.),.25*sin(cTime*2.3+position.z*4.),sin(cTime*1.3+position.x*5.+position.y*3.));").replace("#include <skinning_vertex>", "#include <skinning_vertex>\n/* (What hangs on a thread hangs straight down, however it bends its neck.) */if(coat.z<0.)transformed.y+=coat.z;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
uniform highp sampler2DArray cLayers;uniform vec3 cOver,cDeep,cMark,cMouth,cIris,cGlow,cSun,cLit;uniform float cTime;varying vec4 cDye;varying vec4 cCoat;varying vec4 cFold;varying vec3 cRest;varying vec3 cLean;varying float cSort;
vec4 cFrom(vec3 p,vec3 w,float n,out vec3 up){vec4 a=texture(cLayers,vec3(p.zy,n)),b=texture(cLayers,vec3(p.xz,n)),c=texture(cLayers,vec3(p.xy,n));vec3 d=(vec3(a.g,b.g,c.g)-.5)*w,e=(vec3(a.r,b.r,c.r)-.5)*w;up=vec3(e.y+e.z,d.x+d.z,e.x+d.y)*2.;return a*w.x+b*w.y+c*w.z;}`)
      .replace("#include <color_fragment>", `float cOff=length(vViewPosition),cNear=smoothstep(60.,10.,cOff);vec3 cW=pow(abs(normalize(cLean)),vec3(4.));cW/=cW.x+cW.y+cW.z;vec3 cUp=vec3(0.),cShine=vec3(0.);float cRough=mix(.86,.30,cDeep.y),cKind=floor(cSort+.5);vec3 c=cDye.rgb;
float cBend=0.;vec3 cView=normalize(vViewPosition);float cRim=pow(1.-clamp(abs(dot(normalize(vNormal),cView)),0.,1.),3.);
if(cKind<.5){vec3 u1,u2,u3;vec4 t1=cFrom(cRest*cOver.z,cW,cOver.x,u1),t2=cFrom(cRest*cOver.z*1.35,cW,cOver.y,u2),t3=cFrom(cRest.yzx*cOver.z*2.9+.37,cW.yzx,cOver.x,u3);u3=u3.zxy;float fine=cFold.z;
t1=mix(t1,t3,fine);u1=mix(u1,u3,fine);float k=smoothstep(.35,.65,cCoat.z+(t1.a-.5)*.5),horn=smoothstep(1.35,1.6,cCoat.z+(t1.a-.5)*.2);vec4 t=mix(t2,t1,k);cUp=(mix(u2*.6,u1,k)+u3*.38*(1.-fine))*cDeep.x*(1.-.8*horn);
/* (What is marked: darker at its edge than in its middle, a light seam round it, and freckles between.) */
float M=cCoat.x+(t.b-.5)*.55,w=max(fwidth(cCoat.x),.05),m=smoothstep(-w,w,M),far=length(vec2(length(dFdx(cRest)),length(dFdy(cRest)))),wide=smoothstep(45.,15.,length(vec2(dFdx(cCoat.x),dFdy(cCoat.x)))/max(far,1e-6)),in_=smoothstep(.12,.75,M)*wide;vec3 dark=mix(cMark,c*.6,.18+.34*in_);dark*=mix(1.,mix(.72,1.,smoothstep(0.,.3,M)),wide);c*=1.+.16*smoothstep(-.5,-.05,M)*(1.-m);c=mix(c,mix(c,cMark,.55),smoothstep(.60,.95,t3.b)*(1.-m)*k*.55);
c=mix(c,dark*(.8+.4*t.b),m*.92*(1.-horn));c*=mix(1.,.50+1.0*t.b,1.-.6*horn);c*=mix(1.,smoothstep(-.30,.45,t.a)*smoothstep(-.9,.35,t3.a),.62*cNear);
/* (Folds: narrow and dark between broad backs.) */
float ph=cFold.x+(t2.b-.5)*3.2+(t3.a-.5)*.9,s1=.5+.5*sin(ph),gro=s1*s1*s1,pw=fwidth(cFold.x),f=cFold.y*smoothstep(2.4,.8,pw)*(1.-horn);cBend=1.9*f*s1*s1*cos(ph);c*=1.-.46*f*gro;
float wet=cDeep.y*(.55+.45*t.a);cRough=mix(mix(.90,.20,wet)+(.5-t.a)*.28+.25*f*gro,.34,horn);cShine+=cLit*cRim*cDeep.y*.045;
float away=abs(cFold.w),mw=fwidth(cFold.w),lip=smoothstep(3.2,.9,away),mo=1.-smoothstep(.80-mw*.6,.80+mw*.6,away);c*=1.-.35*lip;c=mix(c,cMouth*.5,mo);cRough=mix(cRough,.25,mo);cUp*=1.-.7*mo;
float h=smoothstep(-1.,.1,cCoat.y);cShine+=cGlow*h*h*.10;}
/* (A tooth, 3, is smooth and wet: no hide on it.) */
else if(cKind<1.5){float tooth=step(2.5,cCoat.z);vec3 u1;vec4 t=cFrom(cRest*cOver.z*vec3(2.2,1.1,2.2),cW,tooth*4.,u1);cUp=u1*mix(.55,.05,tooth);c*=mix((.55+.8*t.b)*mix(.7,1.1,smoothstep(.15,.7,t.a)),.90+.2*t.b,tooth);cRough=mix(.34+.30*(1.-t.a),.16,tooth);}
else if(cKind<2.5){vec3 u1;vec4 t=cFrom(cRest*cOver.z*2.6,cW,4.,u1);cUp=u1*.45;c*=.45+1.05*t.b;float m=smoothstep(-.12,.12,cCoat.x+(t.b-.5)*.5);c=mix(c,cMark,m*.8);float v=dot(normalize(vNormal),normalize(vViewPosition));cShine=c*cLit*(.16+.40*max(0.,dot(normalize(-vViewPosition),(viewMatrix*vec4(cSun,0.)).xyz)))+cGlow*smoothstep(.1,.5,cCoat.y)*.8;cRough=mix(.7,.35,cDeep.y);}
else if(cKind<3.5){float a=cCoat.x,b=cCoat.y,ang=atan(cCoat.y,cCoat.x),r=length(vec2(a,b)),p=cCoat.z>.5?length(vec2(a*3.4,b*.95)):r*1.15,ray=.68+.22*sin(ang*23.+sin(ang*9.)*2.)+.14*sin(ang*61.+r*18.);vec3 iris=cIris*mix(.95,.30,smoothstep(.32,.74,r))*ray;c=mix(c,iris,smoothstep(.80,.76,r));c*=mix(1.,.15,smoothstep(.10,.0,abs(r-.78)));c=mix(vec3(.004),c,smoothstep(.40,.46,p));float lid=smoothstep(.62,.05,b);c*=mix(.32,1.,lid);cShine=iris*.07*lid*smoothstep(.40,.46,p)*smoothstep(.80,.76,r);cRough=.06;}
else{float e=smoothstep(0.,.55,cCoat.y);cShine=cGlow*(1.1+.3*sin(cTime*1.4+cRest.z*4.))*mix(.18,1.,e*e);c*=.35;cRough=.25;}
c*=mix(.30,1.,cDye.a);diffuseColor.rgb=c;`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=clamp(cRough,.05,1.);")
      // (Which way the little hills lean, turned to the eye as the skin itself is, however it is bent.)
      .replace("#include <normal_fragment_maps>", "if(cNear>0.){vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float det=dot(px,r1);vec2 dr=vec2(length(dFdx(cRest)),length(dFdy(cRest))),dp=vec2(dFdx(cFold.x),dFdy(cFold.x));vec2 h=(vec2(dot(cUp,dFdx(cRest)),dot(cUp,dFdy(cRest)))-cBend*dp*length(dr)/max(length(dp),1e-5))*faceDirection;vec3 up=sign(det)*(h.x*r1+h.y*r2);normal=normalize(abs(det)*normal-up*cNear);}")
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance+=cShine;");
  };
  m.customProgramCacheKey = () => "creature"; return m;
};
