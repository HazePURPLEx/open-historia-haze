/*! Open Historia — creatures: what their skin looks like © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One way to draw all of them. The colours come with the points (net.js); what one sees close by, folds, grains, scales and plates, comes out of five small pictures that are worked out once and laid on from three sides of the body as it
// stands in its net: so nothing is stretched and nothing slides when it walks. No picture is fetched. No loops: Windows writes those out.
import { DataArrayTexture, DoubleSide, LinearFilter, LinearMipmapLinearFilter, MeshStandardMaterial, RepeatWrapping, RGBAFormat, UnsignedByteType, Vector3 } from "three";

const SIZE = 256, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lot = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s + 7, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }, wrap = (v, n) => ((v % n) + n) % n;
const noise = (u, v, n, s) => { const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), at = (p, q) => lot(wrap(p, n), wrap(q, n), s); return mix(mix(at(i, j), at(i + 1, j), a), mix(at(i, j + 1), at(i + 1, j + 1), a), b); };
// (How far to the edge of the cell one is in, 0 on it; and which cell.)
const grid = (u, v, n, s, loose = 0.8) => { const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y); let f1 = 9, f2 = 9, own = 0, ax = 0, ay = 0; for (let a = -1; a < 2; a += 1) for (let b = -1; b < 2; b += 1) { const p = wrap(i + a, n), q = wrap(j + b, n), dx = i + a + 0.5 + loose * (lot(p, q, s) - 0.5) - x, dy = j + b + 0.5 + loose * (lot(p, q, s + 1) - 0.5) - y, d = Math.hypot(dx, dy); if (d < f1) { f2 = f1; f1 = d; own = lot(p, q, s + 2); ax = dx; ay = dy; } else if (d < f2) f2 = d; } return [f2 - f1, own, f1, ax, ay]; };
const scale = (u, v, n) => { let best = -9, own = 0; const y = v * n * 1; for (let r = 0; r < 3; r += 1) { const j = Math.floor(y) - r, x = u * n + 0.5 * wrap(j, 2), i = Math.floor(x), dx = (x - i - 0.5) * 2, dy = (y - j) / 1.55, d = 1 - (Math.abs(dx) ** 2.2 * 0.85 + Math.max(0, dy * 1.05 - 0.05) ** 2.4); if (d > 0) { const h = 0.55 + 0.40 * dy - 0.28 * dx * dx + 0.25 * smooth(0, 0.18, d) - r * 0.02; if (h > best) { best = h; own = lot(wrap(i, n), wrap(j, n), 3); } } } return [Math.max(0, best), own]; };
/** The five: how high it is (0 to 1) and how light, at a place. */
export const LAYERS = Object.freeze({
  // Folds and pores of thick hide.
  hide: (u, v) => { const [e] = grid(u + 0.02 * noise(u, v, 8, 1), v + 0.02 * noise(u, v, 8, 2), 22, 5), [f] = grid(u, v, 46, 9), big = noise(u, v, 6, 3); const h = 0.30 * smooth(0, 0.30, e) + 0.30 * smooth(0, 0.35, f) + 0.25 * noise(u, v, 32, 4) + 0.15 * big; return [h, 0.45 + 0.35 * h + 0.2 * big]; },
  // Scales that lie one over the other.
  scales: (u, v) => { const [h, own] = scale(u, v, 16); return [h, 0.25 + 0.5 * h + 0.25 * own]; },
  // Grains of many sizes, as a toad has.
  grains: (u, v) => { const [, o, d] = grid(u, v, 10, 11, 0.9), [, p, e] = grid(u, v, 26, 13, 0.9), a = Math.sqrt(Math.max(0, 1 - (d / (0.18 + 0.28 * o)) ** 2)), b = Math.sqrt(Math.max(0, 1 - (e / (0.25 + 0.25 * p)) ** 2)); return [0.12 + 0.55 * a + 0.3 * b * (1 - a) + 0.08 * noise(u, v, 40, 5), 0.35 + 0.35 * a + 0.2 * b + 0.15 * noise(u, v, 9, 6)]; },
  // Plates with worn faces, and deep joints between them.
  plates: (u, v) => { const [e, own, , ax, ay] = grid(u + 0.012 * noise(u, v, 14, 21), v + 0.012 * noise(u, v, 14, 22), 9, 15, 0.75), rim = smooth(0.02, 0.16, e); return [rim * (0.62 + 0.25 * own + 0.18 * (ax + ay)) + 0.10 * noise(u, v, 40, 23), 0.22 + rim * (0.35 + 0.35 * own) + 0.1 * noise(u, v, 24, 24)]; },
  // Smooth wet skin with fine veins.
  smooth: (u, v) => { const n = noise(u, v, 7, 31), a = Math.abs(noise(u, v, 11, 32) - noise(u, v, 13, 33)); return [0.45 + 0.20 * n + 0.10 * noise(u, v, 48, 34) + 0.18 * smooth(0.07, 0, a), 0.5 + 0.25 * (n - 0.5) - 0.18 * smooth(0.05, 0, a) + 0.1 * noise(u, v, 64, 35)]; },
});
const ORDER = Object.keys(LAYERS); let made = null;
/** The five as one picture: how it leans (two), how light it is, how high. */
export const layersOf = () => {
  if (made) return made; const data = new Uint8Array(SIZE * SIZE * 4 * ORDER.length), high = new Float32Array(SIZE * SIZE); for (const [n, name] of ORDER.entries()) { const on = LAYERS[name], from = n * SIZE * SIZE * 4; for (let y = 0; y < SIZE; y += 1) for (let x = 0; x < SIZE; x += 1) { const [h, l] = on((x + 0.5) / SIZE, (y + 0.5) / SIZE), o = y * SIZE + x; high[o] = h; data[from + o * 4 + 2] = 255 * clamp(l); data[from + o * 4 + 3] = 255 * clamp(h); } const at = (x, y) => high[wrap(y, SIZE) * SIZE + wrap(x, SIZE)]; for (let y = 0; y < SIZE; y += 1) for (let x = 0; x < SIZE; x += 1) { const o = from + (y * SIZE + x) * 4; data[o] = clamp(127.5 + 320 * (at(x + 1, y) - at(x - 1, y)), 0, 255); data[o + 1] = clamp(127.5 + 320 * (at(x, y + 1) - at(x, y - 1)), 0, 255); } }
  made = new DataArrayTexture(data, SIZE, SIZE, ORDER.length); Object.assign(made, { format: RGBAFormat, type: UnsignedByteType, wrapS: RepeatWrapping, wrapT: RepeatWrapping, magFilter: LinearFilter, minFilter: LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 4, needsUpdate: true }); return made;
};

/** What one kind of them is drawn with. `C`: its coat (kinds.js); `shared`: { seconds, toSun, sunlit } of the world it stands in (look.js). */
export const coatOf = (C, shared) => {
  const m = new MeshStandardMaterial({ side: DoubleSide, metalness: 0, roughness: 0.8 }); m.shadowSide = DoubleSide;
  const own = { cLayers: { value: layersOf() }, cOver: { value: new Vector3(ORDER.indexOf(C.above), ORDER.indexOf(C.below), C.grain) }, cDeep: { value: new Vector3(C.deep, C.wet, C.strong ?? 1) }, cMark: { value: new Vector3(...C.mark) }, cIris: { value: new Vector3(...C.iris) }, cGlow: { value: new Vector3(...C.glow).multiplyScalar(C.bright ?? 1) }, cTime: shared.seconds, cSun: shared.toSun, cLit: shared.sunlit }; m.userData.own = own;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, own);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 dye;attribute vec4 coat;attribute float sort;uniform float cTime;varying vec4 cDye;varying vec4 cCoat;varying vec3 cRest;varying vec3 cLean;varying float cSort;").replace("#include <begin_vertex>", "#include <begin_vertex>\ncDye=vec4(dye.rgb*dye.rgb,dye.a);cCoat=coat;cSort=sort;cRest=position;cLean=normal;if(coat.w>0.)transformed+=coat.w*vec3(sin(cTime*1.7+position.z*5.+position.y*2.),.25*sin(cTime*2.3+position.z*4.),sin(cTime*1.3+position.x*5.+position.y*3.));").replace("#include <skinning_vertex>", "#include <skinning_vertex>\n/* (What hangs on a thread hangs straight down, however it bends its neck.) */if(coat.z<0.)transformed.y+=coat.z;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
uniform highp sampler2DArray cLayers;uniform vec3 cOver,cDeep,cMark,cIris,cGlow,cSun,cLit;uniform float cTime;varying vec4 cDye;varying vec4 cCoat;varying vec3 cRest;varying vec3 cLean;varying float cSort;
vec4 cFrom(vec3 p,vec3 w,float n,out vec3 up){vec4 a=texture(cLayers,vec3(p.zy,n)),b=texture(cLayers,vec3(p.xz,n)),c=texture(cLayers,vec3(p.xy,n));vec3 d=(vec3(a.g,b.g,c.g)-.5)*w,e=(vec3(a.r,b.r,c.r)-.5)*w;up=vec3(e.y+e.z,d.x+d.z,e.x+d.y)*2.;return a*w.x+b*w.y+c*w.z;}`)
      .replace("#include <color_fragment>", `float cOff=length(vViewPosition),cNear=smoothstep(60.,10.,cOff);vec3 cW=pow(abs(normalize(cLean)),vec3(4.));cW/=cW.x+cW.y+cW.z;vec3 cUp=vec3(0.),cShine=vec3(0.);float cRough=mix(.86,.30,cDeep.y),cKind=floor(cSort+.5);vec3 c=cDye.rgb;
if(cKind<.5){vec3 u1,u2;vec4 t1=cFrom(cRest*cOver.z,cW,cOver.x,u1),t2=cFrom(cRest*cOver.z*1.35,cW,cOver.y,u2);float k=smoothstep(.35,.65,cCoat.z+(t1.a-.5)*.5),horn=smoothstep(1.35,1.6,cCoat.z+(t1.a-.5)*.2);vec4 t=mix(t2,t1,k);cUp=mix(u2*.6,u1,k)*cDeep.x*(1.-.8*horn);
float m=cCoat.x+(t.b-.5)*.55,w=max(fwidth(cCoat.x),.05);m=smoothstep(-w,w,m);c=mix(c,mix(cMark,c*.6,.22)*(.8+.4*t.b),m*.92*(1.-horn));c*=mix(1.,.52+.96*t.b,1.-.6*horn);c*=mix(1.,smoothstep(-.25,.45,t.a),.55*cNear);cRough=mix(cRough+(.5-t.a)*.22,.34,horn);
float h=smoothstep(-1.,.1,cCoat.y);cShine=cGlow*h*h*.10;}
else if(cKind<1.5){vec3 u1;vec4 t=cFrom(cRest*cOver.z*vec3(1.6,.5,1.6),cW,4.,u1);cUp=u1*.5*cDeep.x;c*=.7+.6*t.b;cRough=.40+.25*t.a;}
else if(cKind<2.5){float m=smoothstep(-.12,.12,cCoat.x);c=mix(c,cMark,m*.8);float v=dot(normalize(vNormal),normalize(vViewPosition));cShine=c*cLit*(.16+.40*max(0.,dot(normalize(-vViewPosition),(viewMatrix*vec4(cSun,0.)).xyz)))+cGlow*smoothstep(.1,.5,cCoat.y)*.8;cRough=mix(.7,.35,cDeep.y);}
else if(cKind<3.5){float a=cCoat.x,b=cCoat.y,r=length(vec2(a,b)),p=cCoat.z>.5?length(vec2(a*3.4,b*.95)):r*1.15,ray=.75+.25*sin(atan(b,a)*23.+sin(atan(b,a)*9.)*2.);vec3 iris=cIris*mix(.95,.30,smoothstep(.32,.74,r))*ray;c=mix(c,iris,smoothstep(.80,.76,r));c*=mix(1.,.15,smoothstep(.10,.0,abs(r-.78)));c=mix(vec3(.004),c,smoothstep(.40,.46,p));cShine=iris*.10*smoothstep(.40,.46,p)*smoothstep(.80,.76,r);cRough=.06;}
else{float e=smoothstep(0.,.55,cCoat.y);cShine=cGlow*(1.1+.3*sin(cTime*1.4+cRest.z*4.))*mix(.18,1.,e*e);c*=.35;cRough=.25;}
c*=mix(.30,1.,cDye.a);diffuseColor.rgb=c;`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=clamp(cRough,.05,1.);")
      // (Which way the little hills lean, turned to the eye as the skin itself is, however it is bent.)
      .replace("#include <normal_fragment_maps>", "if(cNear>0.){vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float det=dot(px,r1);vec2 h=vec2(dot(cUp,dFdx(cRest)),dot(cUp,dFdy(cRest)))*faceDirection;vec3 up=sign(det)*(h.x*r1+h.y*r2);normal=normalize(abs(det)*normal-up*cNear);}")
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance+=cShine;");
  };
  m.customProgramCacheKey = () => "creature"; return m;
};
