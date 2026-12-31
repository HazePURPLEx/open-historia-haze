/*! Open Historia — made worlds, crowds: how hundreds of people are drawn at once © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everybody of one look who is seen from about as far is one piece for the graphics card, in four finenesses that pass into each other dot by dot. What their bones do is read from a picture
// (pack.js), two moments of it at once, so that one clip passes into another. Their shadows are thrown flat on what they stand on, once however many lie over each other, and not where it is dark already.
import { BufferAttribute, BufferGeometry, CustomBlending, DstColorFactor, Frustum, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, KeepStencilOp, Matrix4, Mesh, MeshLambertMaterial, NotEqualStencilFunc, PlaneGeometry, Quaternion, ReplaceStencilOp, ShadowMaterial, Sphere, Vector3, ZeroFactor } from "three";
import { createArm } from "../../arms/models.js";
import { batchLooks, batchShader } from "./batches.js";
import { fitted } from "../look.js";

export const ROW = 12;
// How far off each fineness ends, in metres, for somebody of a man's height on a screen of 1,080 lines; beyond the last there is nobody.
// (`CLOSE`: who has a fifth, for a talk face to face.)
export const FAR = [13, 32, 85, 420], CLOSE = 3.6, SHADE = 75, BLEND = 0.3;
const HEAD = `attribute vec4 aAt,aHow,aRows,bone,much;attribute float heady;uniform sampler2D moves;uniform vec2 movesIn;uniform vec3 neck;uniform float chest;
vec4 bone_(float n,float r,float y){return textureLod(moves,vec2((n*3.+r+.5)*movesIn.x,(y+.5)*movesIn.y),0.);}
void line_(float n,out vec4 X,out vec4 Y,out vec4 Z){X=bone_(n,0.,aRows.x);Y=bone_(n,1.,aRows.x);Z=bone_(n,2.,aRows.x);if(aRows.z>.004){X=mix(X,bone_(n,0.,aRows.y),aRows.z);Y=mix(Y,bone_(n,1.,aRows.y),aRows.z);Z=mix(Z,bone_(n,2.,aRows.y),aRows.z);}}
void posed_(inout vec3 p,inout vec3 w){vec4 X,Y,Z,a,b,c;line_(bone.x,a,b,c);X=a*much.x;Y=b*much.x;Z=c*much.x;
#if BONES > 1
if(much.y>.01){line_(bone.y,a,b,c);X+=a*much.y;Y+=b*much.y;Z+=c*much.y;}if(much.z>.01){line_(bone.z,a,b,c);X+=a*much.z;Y+=b*much.z;Z+=c*much.z;}if(much.w>.01){line_(bone.w,a,b,c);X+=a*much.w;Y+=b*much.w;Z+=c*much.w;}
#else
float all_=1./much.x;X*=all_;Y*=all_;Z*=all_;
#endif
vec4 q=vec4(p,1.);p=vec3(dot(X,q),dot(Y,q),dot(Z,q));w=vec3(dot(X.xyz,w),dot(Y.xyz,w),dot(Z.xyz,w));
#if BONES > 1
float k_=heady/32767.;if(k_>.01&&abs(aHow.y)>.01){line_(chest,a,b,c);vec4 n_=vec4(neck,1.);vec2 m_=vec2(dot(a,n_),dot(c,n_));float t_=aHow.y*k_,s_=sin(t_),o_=cos(t_);p.xz=m_+vec2(o_*(p.x-m_.x)+s_*(p.z-m_.y),-s_*(p.x-m_.x)+o_*(p.z-m_.y));w.xz=vec2(o_*w.x+s_*w.z,-s_*w.x+o_*w.z);}
#endif
float s=-sin(aHow.x),o=-cos(aHow.x);p=vec3(o*p.x-s*p.z,p.y,s*p.x+o*p.z)*aAt.w;w=vec3(o*w.x-s*w.z,w.y,s*w.x+o*w.z);}`;
const DOTS = "float dot_(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}";
const base = (s, uniforms) => { Object.assign(s.uniforms, uniforms); s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${HEAD}\nattribute vec4 dyed;attribute vec2 onto;varying vec2 vOnto;varying vec3 vDyed;varying float vFade;`); };
/** What comes from the sky comes from above and from where the Sun stands, as on the game's own people (arms/people.js). */
const SIDED = "{vec3 side_=normalize((viewMatrix*vec4(normalize(skySide*vec3(1.,.35,1.)+vec3(0.,.75,0.)),0.)).xyz);float k_=dot(normal,side_)*.5+.5;k_=mix(.62,1.95,k_*k_*(3.-2.*k_));reflectedLight.indirectDiffuse*=k_;reflectedLight.indirectDiffuse+=(.8-.72*night_)*diffuseColor.rgb*vec3(1.,.95,.87)*(.10+.12*max(0.,dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz)*.7+normal.z*.5));}";
// By night the lamps are warm and the skins are blue: turned from the moon a face was black. What a lit city throws back from all sides, most to where one looks from, and little where the moon falls. By day it does nothing.
// (And the lamps and shop windows near by: on the side towards them, and along the edge.)
// (Whoever is dark of skin gets more of it, in the colour they have: under lamps of one colour a dark face would be black.)
const GLOW = (dye) => `\nif(mw_lamps>0.){float g_=(.50+.50*max(normal.z,0.))*mix(1.,.30,max(0.,dot(normal,(viewMatrix*vec4(mw_toSun,0.)).xyz)));reflectedLight.indirectDiffuse+=mw_lamps*g_*vec3(.98,1.16,1.24)*(${dye}+.012)*mix(1.8,1.,smoothstep(.02,.34,dot(${dye},vec3(.21,.72,.07))))*GLOWS;vec3 w_=inverseTransformDirection(normal,viewMatrix),l_=mfLamps(mw_at,w_);reflectedLight.indirectDiffuse+=mw_lamps*l_*(${dye}*.8+.22*pow(1.-clamp(normal.z,0.,1.),2.5));}`.replace("GLOWS", "0.17");
/** The same light on one of the game's whole models. To call before look.js's fitted. */
export const glowed = (material) => {
  if (!(material?.isMeshStandardMaterial || material?.isMeshLambertMaterial) || material.userData.fitted) return; const was = material.onBeforeCompile, key = material.customProgramCacheKey(), dye = material.isMeshStandardMaterial ? "material.diffuseColor" : "diffuseColor.rgb";
  material.onBeforeCompile = (s, r) => { was.call(material, s, r); s.fragmentShader = s.fragmentShader.replace("#include <lights_fragment_end>", `#include <lights_fragment_end>${GLOW(dye)}`); }; material.customProgramCacheKey = () => `${key}-glowed`;
};
/* (Rain lies on them: small drops on hair and shoulders and whatever else looks up, that take the light of the lamps; only close by, where one could see them.) */
const DROPS = `if(soaked>0.&&vOnto.x<.999){vec2 c_=vOnto*1100.,w_=fwidth(c_);float see_=1.-smoothstep(.35,1.1,max(w_.x,w_.y));if(see_>0.){vec2 i_=floor(c_),f_=fract(c_)-.5;float h_=fract(sin(dot(i_,vec2(12.9898,78.233)))*43758.5453),up_=smoothstep(-.05,.65,dot(normalize(normal),(viewMatrix*vec4(0.,1.,0.,0.)).xyz)),on_=step(1.-.16*up_*soaked,h_)*(1.-smoothstep(.06,.24,length(f_+vec2(h_*7.-3.,-.1)*.03)));reflectedLight.directDiffuse+=on_*see_*(.10+.9*fract(h_*91.7))*(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(diffuseColor.rgb,vec3(.03))*.11;}}`;
const skinOf = (all, look, bones) => {
  const m = new MeshLambertMaterial(), { moves } = look, own = { moves: { value: moves.picture }, movesIn: { value: [1 / moves.wide, 1 / moves.many] }, neck: { value: moves.neck }, chest: { value: moves.chest }, sheet: { value: look.sheet }, skySide: all.toSun, night_: all.lamps, soaked: all.soaked || { value: 0 } }; m.defines = { BONES: bones };
  m.onBeforeCompile = (s) => {
    base(s, own); s.vertexShader = s.vertexShader.replace("#include <beginnormal_vertex>", "vec3 at_=position.xyz/8192.,objectNormal=normal;posed_(at_,objectNormal);").replace("#include <begin_vertex>", "vec3 transformed=at_+aAt.xyz;vOnto=onto;vDyed=dyed.rgb*dyed.rgb;vFade=aHow.w;vHead=heady/32767.;").replace("#include <common>", "#include <common>\nvarying float vHead;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nuniform sampler2D sheet;uniform vec3 skySide;uniform float night_,soaked;varying float vHead;varying vec2 vOnto;varying vec3 vDyed;varying float vFade;${DOTS}`)
      .replace("#include <map_fragment>", "if(vFade<1.){float d_=dot_();if(vFade>0.?d_>vFade:d_<=-vFade)discard;}diffuseColor.rgb=vOnto.x>.999?vDyed:texture2D(sheet,vOnto*1.0000153).rgb;/* (Rain: cloth gets darker and loses half of its colour; the face stays.) */{float w_=soaked*(1.-smoothstep(.2,.7,vHead)),l_=dot(diffuseColor.rgb,vec3(.21,.72,.07));diffuseColor.rgb=mix(diffuseColor.rgb,(diffuseColor.rgb*.42+l_*vec3(.62,.57,.52))*.72,w_);}").replace("#include <lights_fragment_end>", `#include <lights_fragment_end>\n${SIDED}${GLOW("diffuseColor.rgb")}${DROPS}`);
    if (look.sheet.isDataArrayTexture) batchShader(s);
  };
  m.customProgramCacheKey = () => `crowd-${bones}`; fitted(m, all); return m;
};
const shadeOf = (all, look, batched = false) => {
  // (By evening and by night the light in the sky is low and weak, and lamps light the ground from all sides: shadows are half as long then, light, and gone where the head would be.)
  // (In one go: three.js draws a clear thing with two sides twice and works out its program anew each time, which took more time than all the rest of the crowd.)
  const m = new ShadowMaterial({ transparent: true, depthWrite: false, forceSinglePass: true, side: 2, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -6 }), { moves } = look; Object.assign(m, { toneMapped: false, defines: { BONES: 1 }, blending: CustomBlending, blendSrc: DstColorFactor, blendDst: ZeroFactor, stencilWrite: true, stencilRef: 1, stencilFunc: NotEqualStencilFunc, stencilFail: KeepStencilOp, stencilZFail: KeepStencilOp, stencilZPass: ReplaceStencilOp });
  m.onBeforeCompile = (s) => {
    base(s, { moves: { value: moves.picture }, movesIn: { value: [1 / moves.wide, 1 / moves.many] }, neck: { value: moves.neck }, chest: { value: moves.chest }, sunAt: all.toSun, eyeAt: all.eye, dims: all.dims || { value: new Vector3(0.45, 0.47, 0.55) } });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform vec3 sunAt,eyeAt;varying float vThere;").replace("#include <beginnormal_vertex>", "vec3 at_=position.xyz/8192.,objectNormal=normal;posed_(at_,objectNormal);objectNormal=vec3(0.,1.,0.);").replace("#include <begin_vertex>", `vec3 transformed=at_+aAt.xyz;{vec3 s_=sunAt/max(.2,sunAt.y);float low_=1.-smoothstep(.45,.7,sunAt.y),up_=max(0.,transformed.y-aAt.y);transformed-=s_*up_*mix(1.,.5,low_);transformed.y=aAt.y+.015;float d_=distance(transformed,eyeAt);transformed+=normalize(eyeAt-transformed)*min(.15,d_*.004);vThere=(1.-smoothstep(${SHADE * 0.6}.,${SHADE}.,d_))*mix(1.,.55*(1.-min(1.,up_*.5)),low_);}`);
    s.fragmentShader = s.fragmentShader.replace("uniform vec3 color;", "uniform vec3 color,dims;varying float vThere;").replace(/gl_FragColor = [^;]*;/, "/* (only where the sun itself comes, the first light; the sky's own shade is another matter) */ DirectionalLightShadow sun_=directionalLightShadows[0];float lit_=getShadow(directionalShadowMap[0],sun_.shadowMapSize,sun_.shadowIntensity,sun_.shadowBias,sun_.shadowRadius,vDirectionalShadowCoord[0])*vThere;if(lit_<.03)discard;gl_FragColor=vec4(mix(vec3(1.),dims,lit_),1.);").replace("#include <colorspace_fragment>", "").replace("#include <tonemapping_fragment>", "");
    if (batched) batchShader(s);
  };
  m.customProgramCacheKey = () => "crowd-shade"; return m;
};

// What people carry hangs on the bone of a hand. How it lies there comes from the movement it is held in: a case between both hands, a pane of light on the left one.
const HELD = { covers: "face", aims: "aim", aimsWalk: "aim", rifle: "low", rifleRuns: "low", carries: "case", holds: "case", reads: "pane", pane: "pane", sitsPane: "pane", drinks: "glass", bars: "glass", sitsDrinks: "glass", brolly: "brolly", brollyStands: "brolly", phones: "phone" };
const sqrt = (hex) => [1, 3, 5].map((n) => Math.round(255 * (parseInt(hex.slice(n, n + 2), 16) / 255) ** 1.1));
const HELD_IN = { case: "holds", pane: "pane", glass: "drinks", aim: "aims", low: "rifle", face: "covers", brolly: "brollyStands", phone: "phones" }, ARMED = ["aim", "low", "face"];
/** `arm`: createArm's, for what is held as a rifle. */
const heldOn = (moves, what, arm = null) => {
  const clip = moves.clips[HELD_IN[what]], side = what === "pane" || what === "phone" ? 0 : 1, handAt = (k) => { const o = (clip.from * moves.bones + moves.hands[k]) * 7, t = moves.turns, m = new Matrix4().compose(new Vector3(t[o + 4], t[o + 5], t[o + 6]).divideScalar(4096), new Quaternion(t[o], t[o + 1], t[o + 2], t[o + 3]).normalize(), new Vector3(1, 1, 1)); return { m, at: (moves.wrists ? new Vector3(...moves.wrists[k]) : new Vector3(moves.wrist[0] * (k ? 1 : -1), moves.wrist[1], moves.wrist[2])).applyMatrix4(m), ...(moves.palms ? { palm: new Vector3(...moves.palms[k].slice(0, 3)).applyMatrix4(m), faces: new Vector3(...moves.palms[k].slice(3, 6)).transformDirection(m) } : {}) }; }, [l, r] = [handAt(0), handAt(1)], mid = l.at.clone().add(r.at).multiplyScalar(0.5), back = (side ? r : l).m.clone().invert(), at = [], nor = [], dye = [], order = [];
  const box = (c, [w, h, d], hex, lean = 0) => { const s = Math.sin(lean), o = Math.cos(lean); for (const [ax, u, v] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) for (const way of [-1, 1]) { const first = at.length / 3, half = [w / 2, h / 2, d / 2]; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = [0, 0, 0], n = [0, 0, 0]; p[ax] = way * half[ax]; p[u] = a * half[u]; p[v] = b * half[v]; n[ax] = way; const q = new Vector3(p[0], o * p[1] - s * p[2], s * p[1] + o * p[2]).add(c).applyMatrix4(back), e = new Vector3(n[0], o * n[1] - s * n[2], s * n[1] + o * n[2]).transformDirection(back); at.push(...q.toArray()); nor.push(...e.toArray()); dye.push(...sqrt(hex), 255); } if (way > 0) order.push(first, first + 1, first + 2, first, first + 2, first + 3); else order.push(first, first + 2, first + 1, first, first + 3, first + 2); } };
  /** Something turned round an upright: rings of [r, y, colour]. `flat`: so many corners round. */
  const turned = (c, rings, corners = 10) => { rings.forEach(([r, y, hex], j) => { if (!j) return; const [r0, y0] = rings[j - 1], first = at.length / 3, slope = Math.atan2(r0 - r, y - y0); for (let k = 0; k <= corners; k += 1) { const a = (k / corners) * Math.PI * 2, u = Math.sin(a), v = Math.cos(a), n = new Vector3(u * Math.cos(slope), Math.sin(slope), v * Math.cos(slope)).transformDirection(back).toArray(); for (const [q, h] of [[r0, y0], [r, y]]) { at.push(...new Vector3(u * q, h, v * q).add(c).applyMatrix4(back).toArray()); nor.push(...n); dye.push(...sqrt(hex), 255); } if (k) { const o = first + k * 2; order.push(o - 2, o, o - 1, o - 1, o, o + 1); } } }); };
  /** A box with its edges taken off: a rounded outline, drawn out from side to side. */
  const shell = (c, wide, tall, deep, r, hex) => { const line = []; for (const [sy, sz, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let k = 0; k <= 3; k += 1) { const a = (a0 + k / 3) * Math.PI / 2; line.push([sy * (tall / 2 - r) + Math.cos(a) * r, sz * (deep / 2 - r) + Math.sin(a) * r, Math.cos(a), Math.sin(a)]); } const put = (x, y, z, n) => { at.push(...new Vector3(x, y, z).add(c).applyMatrix4(back).toArray()); nor.push(...new Vector3(...n).transformDirection(back).toArray()); dye.push(...sqrt(hex), 255); return at.length / 3 - 1; }, ends = [[-wide / 2, 0.93, -1], [-wide / 2 + r * 0.5, 1, -0.4], [wide / 2 - r * 0.5, 1, 0.4], [wide / 2, 0.93, 1]], rows = ends.map(([x, k, n]) => line.map(([y, z, ny, nz]) => put(x, y * k, z * k, [n, ny, nz]))); for (let e = 0; e < 3; e += 1) for (let k = 0; k < line.length; k += 1) { const l = (k + 1) % line.length, a = rows[e][k], b = rows[e][l], d = rows[e + 1][k], f = rows[e + 1][l]; order.push(a, b, d, d, b, f); } for (const e of [0, 3]) { const [x, k0, n] = ends[e], mid_ = put(x, 0, 0, [n, 0, 0]), rim = line.map(([y, z]) => put(x, y * k0, z * k0, [n, 0, 0])); rim.forEach((a, k) => { const b = rim[(k + 1) % rim.length]; if (e) order.push(mid_, a, b); else order.push(mid_, b, a); }); } };
  if (arm) {
    // One of the game's own rifles (arms/models.js), as it is: metres, the muzzle towards -z, 0 where the thumb lies on the grip.
    const up = what === "low" ? 0.02 : 0.035, way = what === "face" ? /* (at the eyes of somebody who stands right there: prison/keep.js TAKES) */ new Vector3(0, 1.64 - up, 1.5).sub(r.at).normalize() : l.at.clone().sub(r.at).normalize(); if (what === "aim") { way.y *= 0.15; way.x *= 0.3; way.normalize(); } const s = new Vector3().crossVectors(new Vector3(0, 1, 0), way).normalize(), u = new Vector3().crossVectors(way, s), to = new Matrix4().makeBasis(s.clone().negate(), u, way.clone().negate()).setPosition(r.at.clone().addScaledVector(way, 0.05).add(new Vector3(0, up, 0))).premultiply(back), p = new Vector3(), tint = [];
    arm.group.updateMatrixWorld(true); arm.group.traverse((mesh) => { if (!mesh.isMesh) return; const g = mesh.geometry, m = new Matrix4().multiplyMatrices(to, mesh.matrixWorld), { position, normal } = g.attributes, dyes = g.attributes.color || g.attributes.tint, first = at.length / 3; for (let n = 0; n < position.count; n += 1) { at.push(...p.fromBufferAttribute(position, n).applyMatrix4(m).toArray()); nor.push(...p.fromBufferAttribute(normal, n).transformDirection(m).toArray()); tint.push(dyes.getX(n), dyes.getY(n), dyes.getZ(n)); } for (let n = 0; n < (g.index || position).count; n += 1) order.push(first + (g.index ? g.index.getX(n) : n)); });
    for (let n = 0; n < tint.length; n += 3) dye.push(...[0, 1, 2].map((k) => Math.round(255 * Math.sqrt(Math.min(1, Math.max(0, tint[n + k]))))), 255);
  } else if (what === "case") { /* (It lies on both palms and reaches a little over them.) */ const wide = Math.abs(r.palm.x - l.palm.x) + 0.12, c = l.palm.clone().add(r.palm).multiplyScalar(0.5).add(new Vector3(0, 0.097, 0)); shell(c, wide, 0.15, 0.21, 0.035, "#f1f0ea"); for (const s of [-1, 1]) shell(c.clone().add(new Vector3(s * wide * 0.33, 0, 0)), 0.022, 0.158, 0.218, 0.037, "#b98a45"); shell(c.clone().add(new Vector3(0, 0.074, 0)), wide * 0.34, 0.010, 0.05, 0.005, "#3fc4c8"); }
  else if (what === "pane") { /* (Flat on the left palm, its bright side to the one who reads.) */ const lean = -0.32, lies = (y) => new Vector3(0, Math.cos(lean) * y, Math.sin(lean) * y), c = l.palm.clone().add(new Vector3(-0.03, 0, 0.015)).add(lies(0.030)); box(c, [0.27, 0.012, 0.19], "#2a4450", lean); box(c.clone().add(lies(0.008)), [0.245, 0.006, 0.165], "#a8f1ff", lean); }
  else if (what === "phone") { /* (In the left hand, its lit side to the one who reads.) */ const lean = -0.95, lies = (y) => new Vector3(0, Math.cos(lean) * y, Math.sin(lean) * y), c = l.palm.clone().add(new Vector3(-0.012, 0.012, 0.012)).add(lies(0.014)); box(c, [0.070, 0.009, 0.142], "#16171a", lean); box(c.clone().add(lies(0.0052)), [0.062, 0.002, 0.120], "#dbe8ff", lean); }
  else if (what === "brolly") { /* (Upright in the fist: a crook, the shaft, eight panels that hang a little between their ribs, dark from below.) */ const c = r.palm.clone().addScaledVector(r.faces, 0.022), hue = moves.name === "her" ? "#3d1118" : "#17181c", under = moves.name === "her" ? "#22090d" : "#0e0f11"; turned(c, [[0.0, -0.13, "#2a1c12"], [0.014, -0.125, "#4a2f1c"], [0.013, 0.05, "#4a2f1c"], [0.005, 0.055, "#8c8e92"], [0.005, 0.83, "#8c8e92"]], 8); turned(c, [[0.54, 0.585, hue], [0.47, 0.655, hue], [0.33, 0.735, hue], [0.17, 0.785, hue], [0.02, 0.805, hue], [0.004, 0.83, "#3c3d40"], [0, 0.835, "#3c3d40"]], 8); turned(c, [[0.02, 0.795, under], [0.17, 0.775, under], [0.33, 0.725, under], [0.47, 0.647, under], [0.54, 0.582, under]], 8); }
  else { /* (In the fist: as far from the palm as it is wide.) */ const c = r.palm.clone().addScaledVector(r.faces, 0.040); turned(c, [[0.024, -0.05, "#dff3f2"], [0.029, 0.035, "#4fd0cf"], [0.032, 0.075, "#e8f7f6"], [0.029, 0.075, "#ffffff"], [0.026, 0.036, "#bfe9e8"], [0.0, 0.035, "#58d6d2"]]); }
  if (!arm) { /* (Each side looks outwards, or one sees through to the inside.) */ const [a, b, c, n] = [0, 1, 2, 3].map(() => new Vector3()); for (let k = 0; k < order.length; k += 3) { const [i, j, o] = order.slice(k, k + 3); a.fromArray(at, i * 3); b.fromArray(at, j * 3).sub(a); c.fromArray(at, o * 3).sub(a); n.set(0, 0, 0); for (const q of [i, j, o]) n.add(a.fromArray(nor, q * 3)); if (b.cross(c).dot(n) < 0) { order[k + 1] = o; order[k + 2] = j; } } }
  const many = at.length / 3, g = new BufferGeometry(), set = (key, list, Kind, size, normal) => g.setAttribute(key, new BufferAttribute(new Kind(list), size, normal)); set("position", at.map((v) => Math.round(v * 8192)), Int16Array, 3); set("heady", new Array(many).fill(0), Int16Array, 1); set("normal", nor.map((v) => Math.round(v * 127)), Int8Array, 3, true); set("onto", new Array(many * 2).fill(65535), Uint16Array, 2, true); set("dyed", dye, Uint8Array, 4, true); set("bone", Array.from({ length: many }, () => [moves.hands[side], 0, 0, 0]).flat(), Uint8Array, 4); set("much", Array.from({ length: many }, () => [255, 0, 0, 0]).flat(), Uint8Array, 4, true); g.setIndex(order); return g;
};

/** `made`: made/scene.js's world (its renderer with a stencil, for the shadows); `pack`: pack.js's; `most`: how many people at most; `arm`: { kind, look }, the rifle their guards carry (arms/models.js). */
export const createFigures = ({ made, pack, most, arm: arm_ = null }) => {
  const arm = arm_ && createArm(arm_.kind, { stuff: new MeshLambertMaterial(), look: arm_.look });
  const { scene, camera, all } = made, held = [], group = [], plain = [];
  const many = (g, room, material, { order = 0, takes = true } = {}) => { const own = new InstancedBufferGeometry(); for (const [key, value] of Object.entries(g.attributes)) own.setAttribute(key, value); own.setIndex(g.index); const it = { own, room: 0, n: 0, list: null, buffer: null, mesh: new Mesh(own, material) }; grow(it, room); it.mesh.userData.dry = order > 0; Object.assign(it.mesh, { frustumCulled: false, matrixAutoUpdate: false, receiveShadow: takes, renderOrder: order, visible: false }); scene.add(it.mesh); group.push(it.mesh); held.push(own); plain.push(it); return it; };
  const grow = (it, room) => { const list = new Float32Array(room * ROW); if (it.list) list.set(it.list); const buffer = new InstancedInterleavedBuffer(list, ROW); buffer.setUsage(35048); ["aAt", "aHow", "aRows"].forEach((key, n) => it.own.setAttribute(key, new InterleavedBufferAttribute(buffer, 4, n * 4))); Object.assign(it, { list, buffer, room }); it.own.instanceCount = 0; };
  const sets = pack.looks.map(look => ({ look, nets: [], shades: [] }));
  const streams = batchLooks({ made, sets, most, group, held, skinOf, shadeOf });
  for (const set of sets) {
    const { look } = set;
    if (!set.nets.length) {
      const near = skinOf(all, look, 4), far = skinOf(all, look, 1);
      held.push(near, far);
      set.nets = look.levels.map((g, n) => many(g, 8, n < look.levels.length - 1 ? near : far));
    }
    if (set.shades.length) continue;
    const shade = shadeOf(all, look);
    held.push(shade);
    set.shades = [3, 2].map(n => many(look.levels.at(-n), 8, shade, { order: 2 }));
  }
  const carried = {}; for (const moves of Object.values(pack.moves)) if (moves.hands) { const material = skinOf(all, { moves, sheet: pack.looks[0].sheet }, 1); held.push(material); for (const what of Object.keys(HELD_IN)) if (moves.clips[HELD_IN[what]] && (arm || !ARMED.includes(what))) { const g = heldOn(moves, what, ARMED.includes(what) ? arm : null); held.push(g); carried[moves.name + what] = many(g, 8, material); } }
  // The dim place under whoever stands there, where the sky's own light doesn't come.
  const flat = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), dim = new ShadowMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }); dim.toneMapped = false; dim.onBeforeCompile = (s) => { Object.assign(s.uniforms, { eyeAt: all.eye }); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 aAt,aHow;uniform vec3 eyeAt;varying vec2 vOn;varying float vThere;").replace("#include <begin_vertex>", "vOn=uv*2.-1.;vec3 transformed=position*.95+aAt.xyz+vec3(0.,.012,0.);vThere=1.-smoothstep(30.,55.,distance(transformed,eyeAt));transformed+=normalize(eyeAt-transformed)*.02;"); s.fragmentShader = s.fragmentShader.replace("uniform vec3 color;", "uniform vec3 color;varying vec2 vOn;varying float vThere;").replace(/gl_FragColor = [^;]*;/, "float r_=1.-length(vOn);if(r_<0.)discard;gl_FragColor=vec4(DEEP,.52*pow(r_,1.5)*vThere);".replace("DEEP", all.dims ? ".006,.005,.004" : ".03,.035,.05")).replace("#include <colorspace_fragment>", "").replace("#include <tonemapping_fragment>", ""); }; dim.customProgramCacheKey = () => "crowd-dim"; held.push(flat, dim);
  const feet = many(flat, 64, dim, { order: 1, takes: false });
  const seen = new Frustum(), both = new Matrix4(), ball = new Sphere();
  const put = (to, one, f) => {
    if (!to.stream && to.n >= to.room) grow(to, Math.min(most + 8, to.room * 2));
    const o = to.stream ? 0 : to.n * ROW, { list } = to;
    list[o] = one.x; list[o + 1] = one.y; list[o + 2] = one.z; list[o + 3] = one.tall;
    list[o + 4] = one.turn; list[o + 5] = -one.look; list[o + 6] = to.layer || 0; list[o + 7] = f;
    list[o + 8] = one.rowA; list[o + 9] = one.rowB; list[o + 10] = one.mix; list[o + 11] = 0;
    if (to.stream) { to.stream.put(to); triangles += to.triangles; }
    else to.n += 1;
  };
  const LEVELS = Math.max(...pack.looks.map((look) => look.levels.length)), none = () => new Array(LEVELS).fill(0), ENDS = new Map([[4, FAR], [5, [CLOSE, ...FAR]]]); let drawn = none(), triangles = 0;
  return {
    sets, get drawn() { return drawn; }, get triangles() { return triangles; },
    /** `list`: whoever is there: { which: number of the look, x, y, z, tall, turn, look, rowA, rowB, mix, own: how much (0 to 1) a body of the game's own stands in for them }; `fine`: 1, more where the computer has room. */
    show(list, dt, fine = 1) {
      camera.updateMatrixWorld(); seen.setFromProjectionMatrix(both.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); const eye = camera.position; for (const to of plain) to.n = 0; drawn = none(); triangles = 0;
      for (const one of list) {
        if (one.away) { one.net = -1; continue; } const d = Math.hypot(one.x - eye.x, one.y + 1 - eye.y, one.z - eye.z); one.off = d; if (d > FAR[3] * Math.max(1, fine)) { one.net = -1; continue; }
        // (Each fineness is held a little longer than it was taken, so that nobody goes to and fro between two.)
        const ends = ENDS.get(sets[one.which].look.levels.length), last = ends.length - 1; let net = 0; while (net < last && d > ends[net] * fine * (one.net > net ? 0.94 : 1.04)) net += 1; if (one.net === undefined || one.net < 0) { one.net = one.was = net; one.part = 1; } else if (net !== one.net && one.part >= 1) { one.was = one.net; one.net = net; one.part = 0; } if (one.part < 1) one.part = Math.min(1, one.part + dt / BLEND);
        ball.center.set(one.x, one.y + 1, one.z); ball.radius = one.state === "down" ? 2.2 : 1.3; const set = sets[one.which], there = seen.intersectsSphere(ball); if (d < SHADE) { ball.radius = 4.2; if (there || seen.intersectsSphere(ball)) put(set.shades[d < 16 ? 0 : 1], one, 1); } if (!there) continue; if (d < 55) put(feet, one, 1);
        if (d < 45 && HELD[one.name]) { const to = carried[set.look.moves.name + HELD[one.name]]; if (to) put(to, one, 1); } const own = one.own || 0; if (own >= 1) continue; drawn[one.net] += 1; if (own > 0) { put(set.nets[one.net], one, -own); continue; } if (one.part < 1) { put(set.nets[one.net], one, Math.max(0.001, one.part)); put(set.nets[one.was], one, -Math.max(0.001, one.part)); } else put(set.nets[one.net], one, 1);
      }
      for (const stream of streams) stream.finish();
      for (const to of plain) { to.own.instanceCount = to.n; to.mesh.visible = to.n > 0; if (to.n) { triangles += (to.n * to.own.index.count) / 3; to.buffer.clearUpdateRanges(); to.buffer.addUpdateRange(0, to.n * ROW); to.buffer.needsUpdate = true; } }
    },
    /** Shows the graphics card each kind of piece once, so that nothing stops later. */
    all(on) { for (const mesh of group) mesh.visible = on; }, dispose() { for (const mesh of group) mesh.removeFromParent(); for (const one of held) one.dispose(); arm?.dispose(); },
  };
};
