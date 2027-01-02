/*! Open Historia — somebody cut through, or torn apart by a shot: the parts, what is seen where they were cut, and how they fall © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Whoever is cut is drawn from then on by copies of their own shapes, once for each part. A part has bones of its own, and the texture those are handed to the graphics card in also says where the
// cut goes: whatever lies beyond it is left out. So the shapes and the materials stay the person's own, and nothing new has to be made ready when it happens. The part that stood falls as struck.js
// has it; the others fly and tumble as stiff things do. Bodies of other peoples (races/found.js) are cut in the same way: their bones have other names, and the part that stood falls as races/stricken.js has it. There are never more than MOST of those: the oldest melt away.
import { BackSide, Bone, BufferAttribute, BufferGeometry, Color, DataTexture, FloatType, Group, Matrix4, Mesh, Quaternion, RGBAFormat, ShaderMaterial, Skeleton, SkinnedMesh, Vector3 } from "three";
import { createStricken, isCore } from "../races/stricken.js";
import { PeopleSkeleton, skinned } from "../../../SceneMaker/js/people/skeleton.js";
import { LEG, FY, SIZE } from "../../../SceneMaker/js/move/rig.js";
import { DOWNS, downRows, goesDown } from "./struck.js";

export const MOST = 8; const COOLS = 1.5, MELTS = 1.2, G = 9.8, STEP = 1 / 120;

// ---- What a material of a person's needs, so that a part of them can be left out ----
// In the last dot of the texture: [how many bones (0: nobody has cut them), how hot the cut is, how far they have melted away, 0]; in the one before it the plane: what lies beyond it, along its way, is gone; and before that the colour of their blood, or [-1, 0, 0] where the cut is burnt.
// After the bones as they are now come the bones as they were when it was cut; the last number of each says whether the plane decides (0), or whether what hangs on that bone stays (1) or is gone (-1).
const PARS = `
varying vec3 vCut;flat varying vec3 vCutDye;
#ifdef USE_SKINNING
vec3 cutAt_(vec3 at){int s=textureSize(boneTexture,0).x;vec4 say=texelFetch(boneTexture,ivec2(s-1),0);if(say.x<.5)return vec3(1.,0.,0.);vCutDye=texelFetch(boneTexture,ivec2(s-3,s-1),0).xyz;vec4 pl=texelFetch(boneTexture,ivec2(s-2,s-1),0),p=bindMatrix*vec4(at,1.);float k=0.;
for(int n=0;n<4;n++){float w=skinWeight[n];if(w<=0.)continue;int j=(int(skinIndex[n])+int(say.x+.5))*4;vec4 a=texelFetch(boneTexture,ivec2(j%s,j/s),0),b=texelFetch(boneTexture,ivec2((j+1)%s,(j+1)/s),0),c=texelFetch(boneTexture,ivec2((j+2)%s,(j+2)/s),0),d=texelFetch(boneTexture,ivec2((j+3)%s,(j+3)/s),0);k+=w*(abs(a.w)>.5?a.w*.5:clamp(pl.w-dot(pl.xyz,a.xyz*p.x+b.xyz*p.y+c.xyz*p.z+d.xyz),-.5,.5));}return vec3(k,say.yz);}
#endif`;
// (Only the first half of a shader is told whether what it draws has bones.)
const SAYS = "vCutDye=vec3(-1.,0.,0.);\n#ifdef USE_SKINNING\nvCut=cutAt_(transformed);\n#else\nvCut=vec3(1.,0.,0.);\n#endif"; const LEAVES = "if(vCut.x<0.||(vCut.z>0.&&fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)<vCut.z))discard;";
/** Gives a material of a person's (or that of their shadow) what it takes to leave a part out. To call before it is first drawn. */
export const parts = (material) => {
  if (!material || material.userData.parts || !(material.isMeshStandardMaterial || material.isMeshLambertMaterial || material.isMeshDepthMaterial || material.isMeshDistanceMaterial)) return; material.userData.parts = true; const was = material.onBeforeCompile, key = material.customProgramCacheKey();
  material.onBeforeCompile = (s, r) => {
    was.call(material, s, r); s.vertexShader = s.vertexShader.replace("void main() {", `${PARS}\nvoid main() {`).replace("#include <skinning_vertex>", `${SAYS}\n#include <skinning_vertex>`); if (!s.vertexShader.includes("vCut=cutAt_")) s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\n${SAYS}`);
    // (Beside the cut skin and cloth are charred, and the rim glows until it is cold; or they are soaked.)
    s.fragmentShader = s.fragmentShader.replace("void main() {", `varying vec3 vCut;flat varying vec3 vCutDye;\nvoid main() {\n${LEAVES}`)
      .replace("#include <color_fragment>", "#include <color_fragment>\n{float by_=smoothstep(.006,.040,vCut.x);diffuseColor.rgb=vCutDye.x<0.?diffuseColor.rgb*mix(.05,1.,by_):mix(vCutDye*(.35+.65*diffuseColor.rgb),diffuseColor.rgb,smoothstep(.004,.075,vCut.x));}")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vCut.y*(vec3(7.,2.1,.35)*smoothstep(.011,.0,vCut.x)+vec3(1.1,.16,.02)*smoothstep(.045,.005,vCut.x));");
  };
  material.customProgramCacheKey = () => `${key}-parts`; material.needsUpdate = true;
};

// ---- Where the cut is ----
const kindOf = (name) => (/^(neck|head|jaw|eye|tongue|oris|levator|temporalis|orbicularis|risorius|special|oculi)/.test(name) ? "head" : /^(shoulder|upperarm|lowerarm|wrist|finger|metacarpal)/.test(name) ? "arm" : /^(upperleg|lowerleg|foot|toe)/.test(name) ? "leg" : "trunk"), sideOf = (name) => (name.endsWith(".L") ? 0 : name.endsWith(".R") ? 1 : -1);
const sub = (a, b) => a.map((v, k) => v - b[k]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** How the blade lies when it goes through what is before him: from high on his right to low on his left. `way`: where he looks. Gives [the way along the blade, the way its flat faces (upwards)]. */
export const strokeOf = (way, tilt = 0.42) => { const l = Math.hypot(way[0], way[2]) || 1, right = [-way[2] / l, 0, way[0] / l], up = cross(right, way), along = right.map((v, k) => v * Math.cos(tilt) + up[k] * Math.sin(tilt)); return [along, unit(cross(along, way))]; };
/** Where a blade goes through somebody: there where he looks, as far as a body has something to cut there. `one`: a shot, which takes only one leg. `joint(name)`: where a joint of theirs is, [x, y, z]. `big`: how much larger than ours they are. Gives { what: "head", "body", "arm", "legs" or "leg", side, mid: [x, y, z][], n, d, wide }: `n` points up; for arms and legs it is what is below that comes off, else what is above. */
export const whereCut = ({ joint, eye, way, one: single = false, big = 1 }) => {
  const l = Math.hypot(way[0], way[2]) || 1e-3, neck = joint("neck02"), hip = joint("root"), chest = joint("spine02"), right = [-way[2] / l, 0, way[0] / l], ahead = [way[0] / l, 0, way[2] / l], y = eye[1] + (way[1] / l) * Math.max(0.3, dot(sub(chest, eye), ahead)), beside = -dot(sub(chest, eye), right), tall = Math.max(0.35, neck[1] - hip[1]), make = (what, tilt, mid, wide, side = -1) => { const [, n] = strokeOf(way, tilt), all = mid.reduce((sum, one) => sum + dot(n, one), 0) / mid.length; return { what, side, mid, n, d: all, wide: wide * big }; };
  if (y > neck[1] - 0.05 * tall && neck[1] - hip[1] > 0.25) return make("head", 0.2, [mix(neck, joint("head"), 0.30)], 0.085);
  // (Beside their body it can only be an arm.)
  if (Math.abs(beside) > 0.17 * big) {
    let best = null; for (const [side, s] of ["L", "R"].entries()) { const rows = [[joint(`upperarm01.${s}`), joint(`lowerarm01.${s}`)], [joint(`lowerarm01.${s}`), joint(`wrist.${s}`)]]; for (const [a, b] of rows) for (let t = 0.3; t <= 0.75; t += 0.15) { const at = mix(a, b, t), off = Math.hypot(dot(sub(at, eye), right), at[1] - y); if (!best || off < best.off) best = { side, at, off }; } } if (best.off < 0.22 * big) return make("arm", 0.45, [best.at], 0.062, best.side);
  }
  if (y > hip[1] + 0.05 * tall) { const at = clamp((y - hip[1]) / tall, 0.2, 0.56), mid = mix(hip, neck, at); return make("body", 0.36, [[mid[0], hip[1] + tall * at, mid[2]]], 0.19); }
  const legs = ["L", "R"].map((s) => { const top = joint(`upperleg01.${s}`), knee = joint(`lowerleg01.${s}`), foot = joint(`foot.${s}`), t = clamp((top[1] - y) / Math.max(0.2, top[1] - foot[1]), 0.24, 0.84); return t < 0.5 ? mix(top, knee, t * 2) : mix(knee, foot, t * 2 - 1); }); if (single) { const [left, right_] = legs.map((at) => Math.abs(dot(sub(at, eye), right))), side = left < right_ ? 0 : 1; return make("leg", 0.3, [legs[side]], 0.085, side); } return make("legs", 0.16, legs, 0.085);
};
/** Which bones go with which part. Gives the parts: the first is the one that stood; each { stays(name): 1 stays, -1 is gone, 0 the plane decides; below: whether it is what lies below the cut; which: the leg or arm }. */
export const partsOf = ({ what, side }, kinds = null) => {
  const of = (at) => (name) => { const [kind, s] = kinds ? kinds(name) : [kindOf(name), sideOf(name)]; return at(kind, s); };
  if (what === "head") return [{ below: true, stays: of((kind) => (kind === "head" ? 0 : 1)) }, { below: false, stays: of((kind) => (kind === "head" ? 0 : -1)) }];
  if (what === "body") return [{ below: true, stays: of((kind) => (kind === "trunk" ? 0 : kind === "leg" || kind === "seat" ? 1 : -1)) }, { below: false, stays: of((kind) => (kind === "trunk" ? 0 : kind === "leg" || kind === "seat" ? -1 : 1)) }];
  if (what === "arm") return [{ below: false, stays: of((kind, s) => (kind === "arm" && s === side ? 0 : 1)) }, { below: true, which: side, stays: of((kind, s) => (kind === "arm" && s === side ? 0 : -1)) }];
  if (what === "leg") return [{ below: false, stays: of((kind, s) => (kind === "leg" && s === side ? 0 : 1)) }, { below: true, which: side, stays: of((kind, s) => (kind === "leg" && s === side ? 0 : -1)) }];
  return [{ below: false, stays: of((kind) => (kind === "leg" ? 0 : 1)) }, ...[0, 1].map((which) => ({ below: true, which, stays: of((kind, s) => (kind === "leg" && s === which ? 0 : -1)) }))];
};

// ---- A stiff thing that falls ----
const q1 = new Quaternion(), v1 = new Vector3(), v2 = new Vector3();
/** `points`: [x, y, z, how thick] from its middle. `go`: metres a second, `spin`: radians a second. */
export const createLump = ({ at, points, go, spin }) => {
  const inner = Math.max(0.0016, points.reduce((sum, p) => sum + p[0] ** 2 + p[1] ** 2 + p[2] ** 2 + p[3] ** 2, 0) / points.length * 0.62), me = { at: new Vector3(...at), turn: new Quaternion(), go: new Vector3(...go), spin: new Vector3(...spin), still: 0, asleep: false, /** How hard it has just struck the ground. */ struck: 0 };
  const once = (dt, ground, free) => {
    me.go.y -= G * dt; const x = me.at.x + me.go.x * dt, z = me.at.z + me.go.z * dt; /* (A wall stops it only the way that goes into it; and whatever begins in one comes out.) */ if (!free || free(x, z) || !free(me.at.x, me.at.z)) { me.at.x = x; me.at.z = z; } else if (free(x, me.at.z)) { me.at.x = x; me.go.z *= -0.25; } else if (free(me.at.x, z)) { me.at.z = z; me.go.x *= -0.25; } else { me.go.x *= -0.25; me.go.z *= -0.25; } me.at.y += me.go.y * dt; const w = me.spin.length(); if (w > 14) me.spin.multiplyScalar(14 / w); if (w > 1e-4) me.turn.premultiply(q1.setFromAxisAngle(v1.copy(me.spin).multiplyScalar(1 / w), Math.min(w, 14) * dt)).normalize();
    let deep = 0, met = 0; for (const p of points) {
      v1.set(p[0], p[1], p[2]).applyQuaternion(me.turn); const low = ground(me.at.x + v1.x, me.at.z + v1.z) + p[3] - (me.at.y + v1.y); if (low < 0) continue; deep = Math.max(deep, low); met += 1; v1.y -= p[3];
      // (How fast that point goes; it is stopped there, and held back along the ground.)
      v2.copy(me.spin).cross(v1).add(me.go); if (v2.y < 0) { const share = 1 / (1 + (v1.x ** 2 + v1.z ** 2) / inner), hit = -v2.y * (v2.y < -1.2 ? 1.22 : 1) * share; me.struck = Math.max(me.struck, -v2.y); const slide = Math.hypot(v2.x, v2.z), grip = slide > 1e-4 ? Math.min(0.7 * hit, slide * 0.45) / slide : 0, jx = -v2.x * grip, jz = -v2.z * grip; me.go.x += jx; me.go.y += hit; me.go.z += jz; me.spin.x += (v1.y * jz - v1.z * hit) / inner; me.spin.y += (v1.z * jx - v1.x * jz) / inner; me.spin.z += (v1.x * hit - v1.y * jx) / inner; }
    }
    if (met) { me.at.y += deep * 0.5; const less = Math.exp(-dt * 3.2); me.spin.multiplyScalar(less); me.go.x *= less; me.go.z *= less; } const slow = met && me.go.length() < 0.16 && me.spin.length() < 0.5; me.still = slow ? me.still + dt : 0; if (me.still > 0.35) me.asleep = true;
  };
  me.step = (dt, ground, free) => { me.struck = 0; if (me.asleep) return; for (let t = Math.min(dt, 0.1); t > 1e-6; t -= STEP) once(Math.min(t, STEP), ground, free); }; return me;
};

// ---- What is seen where they were cut ----
// The inside of a shape is only ever seen through the cut. So whoever sees it sees, on the way there, the cut itself: burnt black, with embers in it that go out, and with blood on "full" flesh and bone in it; or, where nothing burnt it, raw.
// (Our own clothes are let out a little as they are drawn: there it stands a little nearer, or they would hide it.)
const LET_OUT = "at.xyz+=normalize(cameraPosition-at.xyz)*.03;";
const insideStuff = (own, ours = true) => { const m = new ShaderMaterial({ name: "cut-inside", side: BackSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4, uniforms: { ...own, n: { value: new Vector3(0, 1, 0) }, d: { value: 0 }, mids: { value: [new Vector3(), new Vector3()] }, wide: { value: 0.1 }, heat: { value: 0 }, luck: { value: 0 }, tint: { value: new Color(0.3, 0.01, 0.01) }, raw: { value: 0 }, worn: { value: 0 }, wet: { value: 0 } },
  vertexShader: `#include <common>\n#include <skinning_pars_vertex>\nvarying vec3 vAt;${PARS}\nvoid main() {\nvec3 objectNormal=normal;\n#include <skinbase_vertex>\nvec3 transformed=position;\n${SAYS}\n#include <skinning_vertex>\nvec4 at=modelMatrix*vec4(transformed,1.);vAt=at.xyz;${ours ? LET_OUT : ""}gl_Position=projectionMatrix*viewMatrix*at;}`,
  fragmentShader: `precision highp float;varying vec3 vAt,vCut;uniform vec3 n,mids[2],tint,light_;uniform float d,wide,heat,luck,raw,worn,wet;float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
void main(){/* (Only what is still theirs has an inside.) */if(vCut.x<0.)discard;float over=dot(n,cameraPosition)-d;if(over<=0.)discard;vec3 go=vAt-cameraPosition;float t=-over/min(dot(n,go),-1e-4);vec3 p=cameraPosition+go*t,a=p-mids[0],b=p-mids[1];vec3 q=dot(a,a)<dot(b,b)?a:b;vec3 u=normalize(abs(n.y)<.9?cross(n,vec3(0.,1.,0.)):cross(n,vec3(1.,0.,0.))),v=cross(n,u);vec2 s=vec2(dot(q,u),dot(q,v));float r=length(s)/wide;if(r>2.)discard;
vec2 g=s*62.+luck*40.;float lump=ns(g)*.55+ns(g*2.7)*.3+ns(g*6.1)*.15,crack=pow(1.-abs(ns(g*.8+7.)*2.-1.),7.);vec3 c=vec3(.030,.021,.017)*(.45+1.1*lump);
float flesh=raw*smoothstep(1.02,.72,r+.22*(lump-.5));c=mix(c,tint*(.30+.75*lump),flesh*.78);if(wet>.5){float fat=smoothstep(.80,.93,r+.10*(lump-.5));vec3 meat=tint*(.55+1.1*lump)*(.75+.5*ns(s*34.+luck*9.));c=mix(meat,mix(tint*1.4,vec3(.50,.34,.22),.45),fat*.75);c+=light_*.35*pow(ns(s*58.+luck*21.),9.);}float bone=raw*smoothstep(.030,.024,length(s)*(1.+.25*(ns(s*160.)-.5)));c=mix(c,vec3(.52,.44,.33)*(.6+.5*lump)*mix(1.,.35,smoothstep(.012,.002,length(s))),bone);
float cloth=worn*smoothstep(1.06,1.14,r);r=min(r,1.);c=mix(c,vec3(.012),cloth);c*=light_*(.55+.45*clamp(n.y,0.,1.));/* (Beyond the body it is only the inside of what hangs loose about it.) */c+=heat*(1.-cloth)*(vec3(5.,1.15,.14)*crack+vec3(1.1,.16,.02)*smoothstep(.62,1.,lump+.30*r)+vec3(5.,1.3,.2)*smoothstep(.84,1.02,r)*(.25+.75*lump));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }); if (ours) m.onBeforeCompile = skinned; m.customProgramCacheKey = () => (ours ? "cut-inside" : "cut-inside-found"); return m; };

const m1 = new Matrix4(), m2 = new Matrix4(), sizeFor = (bones) => Math.ceil(Math.sqrt(bones * 8 + 3) / 4) * 4;
/** The bones of a part. `from`: the person's; `bones`: those that move it. */
const skeletonOf = (from, bones, stays, n, d, dye) => {
  const many = bones.length, side = sizeFor(many), skeleton = new from.constructor(bones, from.boneInverses), data = new Float32Array(side * side * 4), end = data.length; skeleton.boneMatrices = data; skeleton.boneTexture = new DataTexture(data, side, side, RGBAFormat, FloatType); skeleton.boneTexture.needsUpdate = true;
  from.bones.forEach((bone, k) => { const e = m1.multiplyMatrices(bone.matrixWorld, from.boneInverses[k]).elements; data.set(e, (many + k) * 16); data[(many + k) * 16 + 3] = stays(bone.name); }); data.set([...n, d], end - 8); data.set(dye, end - 12); data.set([many, dye[0] < 0 ? 1 : 0, 0, 0], end - 4);
  const all = skeleton.update; /* (Where it came to rest is always handed on, however long the next picture takes.) */ skeleton.moved = true; skeleton.update = () => { if (!skeleton.moved) return; skeleton.moved = false; all.call(skeleton); }; skeleton.says = (heat, gone) => { data[end - 3] = heat; data[end - 2] = gone; skeleton.boneTexture.needsUpdate = true; }; return skeleton;
};

/** `ground(x, z)`; `free(x, z)`: whether something could lie there (no wall); `sun`: { value } the light there; `sounds`. */
export const createCleaves = ({ scene, ground, free = () => true, sun, sounds = null, raw = () => false, dice = Math.random }) => {
  const root = new Group(), light = { value: new Vector3(0.5, 0.5, 0.5) }, inside = insideStuff({ light_: light }), insideFound = insideStuff({ light_: light }, false); root.userData.unshot = true; root.matrixAutoUpdate = false; scene.add(root); let all = [];
  // (One hangs there unseen from the start, so that what is inside is made ready with all the rest.)
  const spare = [[inside, PeopleSkeleton], [insideFound, Skeleton]].map(([stuff, Kind]) => { const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(9), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(9), 3)); g.setAttribute("skinIndex", new BufferAttribute(new Uint8Array(12), 4)); g.setAttribute("skinWeight", new BufferAttribute(new Uint8Array(12), 4, true)); const bone = new Bone(), mesh = new SkinnedMesh(g, stuff); mesh.bind(new Kind([bone]), new Matrix4()); mesh.visible = false; mesh.frustumCulled = false; root.add(mesh); return mesh; });
  /** One part, drawn: copies of what they are drawn with. `bones`: its own, in the order of the skeleton's. */
  const drawn = (person, from, bones, part, cut) => {
    const { n, d } = cut, sign = part.below ? 1 : -1, way = n.map((v) => v * sign), skeleton = skeletonOf(from, bones, part.stays, way, d * sign, cut.wet ? cut.tint : [-1, 0, 0]), group = new Group(), loose = [], used = new Map(); group.matrixAutoUpdate = false; const mids = part.which === undefined || cut.mid.length < 2 ? cut.mid : [cut.mid[part.which]];
    const has = (g) => { if (used.has(g)) return used.get(g); const { skinIndex: I, skinWeight: W } = g.attributes; let some = false; const stays = bones.map((_, k) => part.stays(from.bones[k].name)); for (let k = 0; k < I.count && !some; k += 1) for (let c = 0; c < 4; c += 1) if (W.getComponent(k, c) > 0.4 && stays[I.getComponent(k, c)] >= 0) { some = true; break; } used.set(g, some); return some; };
    const now = { n: new Vector3(...way), d: d * sign, mids: [0, 1].map((k) => new Vector3(...(mids[k] || mids[0]))) };
    person.root.traverse((mesh) => {
      if (!mesh.isMesh || !mesh.visible || mesh.userData.inside) return; for (let up = mesh.parent; up && up !== person.root; up = up.parent) if (!up.visible) return;
      if (mesh.isSkinnedMesh && mesh.skeleton === from) {
        if (!has(mesh.geometry)) return; const copy = (stuff) => { const one = new SkinnedMesh(mesh.geometry, stuff); one.bindMode = "detached"; one.skeleton = skeleton; one.bindMatrix.copy(mesh.bindMatrix); one.bindMatrixInverse.copy(mesh.bindMatrix).invert(); one.matrixAutoUpdate = one.matrixWorldAutoUpdate = false; one.frustumCulled = false; if (mesh.morphTargetInfluences) { one.morphTargetInfluences = mesh.morphTargetInfluences.slice(); one.morphTargetDictionary = mesh.morphTargetDictionary; } group.add(one); return one; };
        const one = copy(mesh.material); one.castShadow = mesh.castShadow; one.receiveShadow = mesh.receiveShadow; one.customDepthMaterial = mesh.customDepthMaterial; one.renderOrder = mesh.renderOrder; one.onBeforeRender = mesh.onBeforeRender; one.userData.clear = mesh.userData.clear;
        const { attributes: a } = mesh.geometry, [stuff] = [mesh.material].flat(); if (!stuff.transparent && !a.ha && !a.grow) { const cutStuff = from instanceof PeopleSkeleton ? inside : insideFound, hollow = copy(cutStuff); hollow.castShadow = false; hollow.userData.clear = true; hollow.renderOrder = mesh.renderOrder + 0.5; hollow.onBeforeRender = () => { const u = cutStuff.uniforms; u.n.value.copy(now.n); u.d.value = now.d; u.mids.value = now.mids; u.wide.value = cut.wide; u.heat.value = cut.heat; u.luck.value = cut.luck; u.tint.value.setRGB(...cut.tint); u.raw.value = cut.raw; u.worn.value = a.scalpy || cut.bare ? 0 : 1; u.wet.value = cut.wet ? 1 : 0; cutStuff.uniformsNeedUpdate = true; }; }
      } else if (!mesh.isSkinnedMesh) { let up = mesh.parent; while (up && !up.isBone && up !== person.root) up = up.parent; const nth = up?.isBone ? from.bones.indexOf(up) : 0; if (nth < 0) return; const keeps = part.stays(from.bones[nth].name), at = v1.setFromMatrixPosition(mesh.matrixWorld); if (keeps < 0 || (keeps === 0 && at.dot(now.n) > now.d)) return; const one = new Mesh(mesh.geometry, mesh.material); one.matrixAutoUpdate = one.matrixWorldAutoUpdate = false; one.castShadow = mesh.castShadow; one.receiveShadow = mesh.receiveShadow; one.renderOrder = mesh.renderOrder; one.frustumCulled = false; one.userData.clear = mesh.userData.clear; one.matrixWorld.copy(mesh.matrixWorld); loose.push({ one, nth, own: new Matrix4().copy(from.bones[nth].matrixWorld).invert().multiply(mesh.matrixWorld) }); group.add(one); }
    });
    root.add(group); return { group, skeleton, loose, now, first: { n: now.n.clone(), d: now.d, mids: now.mids.map((v) => v.clone()) } };
  };
  /** Puts what is seen of the cut where `by` has taken it (a matrix) since it was made. */
  const carries = (part, by) => { const { now, first } = part; now.n.copy(first.n).transformDirection(by); now.mids.forEach((v, k) => v.copy(first.mids[k]).applyMatrix4(by)); v1.copy(first.n).multiplyScalar(first.d).applyMatrix4(by); now.d = now.n.dot(v1); for (const { one, nth, own } of part.loose) one.matrixWorld.multiplyMatrices(part.skeleton.bones[nth].matrixWorld, own); };
  // A part that flies: stiff, thrown on along the stroke, to his left and a little on. What stands on its foot only topples.
  const thrown = (it, { points, cut, along, ahead, limb, throws, frozen, firsts, tips = 0.8 }) => {
    const at = [0, 1, 2].map((k) => points.reduce((sum, p) => sum + p[k], 0) / points.length), light_ = cut.what === "head" || cut.what === "arm" || limb, wild = () => (dice() - 0.5) * 2, speed = light_ ? 1.7 : cut.what === "body" ? 2.1 : 0.35, spin = light_ ? 6.5 : cut.what === "body" ? 2.9 : tips;
    const go = [-along[0] * speed + ahead[0] * speed * (cut.what === "body" ? 0.25 : 0.55) + wild() * 0.2, light_ ? 1.5 + dice() * 0.7 : cut.what === "body" ? 0.5 : 0, -along[2] * speed + ahead[1] * speed * (cut.what === "body" ? 0.25 : 0.55) + wild() * 0.2]; if (throws) { go[0] = go[0] * 0.3 + ahead[0] * throws; go[2] = go[2] * 0.3 + ahead[1] * throws; go[1] += throws * 0.22; }
    const lump = createLump({ at, points: points.map((p) => [p[0] - at[0], p[1] - at[1], p[2] - at[2], p[3]]), go, spin: [go[2] * spin / Math.max(0.3, speed) * 0.7 + wild() * 0.5, wild() * spin * 0.35, -go[0] * spin / Math.max(0.3, speed) * 0.7 + wild() * 0.5] }); return Object.assign(it, { lump, frozen, firsts, from: new Vector3(...at), high: at[1] - ground(at[0], at[2]), tips: tips > 1 && !light_ && cut.what !== "body" ? new Vector3(go[2], 0, -go[0]).normalize() : null });
  };
  // Bones like theirs, for the part that stood. `where`: the group they stood in.
  const likeTheirs = (from, where) => {
    const stand = new Group(), foot = new Group(), copies = new Map(from.bones.map((bone) => { const one = new Bone(); one.name = bone.name; one.position.copy(bone.position); one.quaternion.copy(bone.quaternion); one.scale.copy(bone.scale); return [bone, one]; })); stand.position.copy(where.position); stand.quaternion.copy(where.quaternion); stand.scale.copy(where.scale); stand.add(foot);
    for (const [bone, one] of copies) { const up = copies.get(bone.parent); if (up) up.add(one); else { if (bone.parent) foot.matrix.copy(where.matrixWorld).invert().multiply(bone.parent.matrixWorld); foot.add(one); } } return { stand, foot, copies, bones: from.bones.map((bone) => copies.get(bone)) };
  };
  const tooMany = () => { for (let many = all.reduce((sum, it) => sum + (it.melts ? 0 : it.parts.length - 1), 0), n = 0; many > MOST && n < all.length - 1; n += 1) if (!all[n].melts) { all[n].melts = 1e-3; many -= all[n].parts.length - 1; } };
  /** As `splits`, for a body of another people (races/found.js). */
  const splitsFound = ({ view, turn, eye, way, tint, luck, there, wet, limb, throws }) => {
    const { found, group, rig } = view, { seen } = found, { skeleton: from, bones: named, stricken: theirs, shape } = seen, big = (found.height * found.tall) / 1.8, { six } = theirs; group.updateMatrixWorld(true); const place = (name) => { const e = named[name].matrixWorld.elements; return [e[12], e[13], e[14]]; };
    // (Where a bone of theirs belongs: with its head, an arm, a leg or the trunk; and so does whatever grows from there. What hangs from their shoulders, a cape or wings, goes whole with the upper half, and what hangs from their hips, a tail or a skirt, with the lower.)
    const kinds = new Map(), kindsOf_ = (name) => { if (kinds.has(name)) return kinds.get(name); let on = named[name]; while (on && !isCore(on.name) && !(six && /^([LR][123]|body$|head$)/.test(on.name)) && on.parent?.isBone) on = on.parent; const at = on?.name || "", side = /L$/.test(at) ? 0 : /R$/.test(at) ? 1 : -1, kind = six ? [/^[LR][123]/.test(at) ? "leg" : "trunk", -1] : /^(neck|head)$/.test(at) ? ["head", -1] : /^(arm|fore|hand)/.test(at) ? ["arm", side] : /^(leg|shin|hock|foot)/.test(at) ? ["leg", side] : [at === name ? "trunk" : at === "hips" ? "seat" : "back", -1]; kinds.set(name, kind); return kind; };
    let cut; if (six) { if (limb) return null; const mid = place("body"), [, n] = strokeOf(way, 0.42); cut = { what: "body", side: -1, mid: [mid], n, d: dot(n, mid), wide: 0.3 }; }
    else { const other = { neck02: "neck", neck01: "neck", head: "head", root: "hips", spine02: "chest", spine01: "chest" }, joint = (name) => place(other[name] || name.replace("upperarm01.", "arm").replace("lowerarm01.", "fore").replace("wrist.", "hand").replace("upperleg01.", "leg").replace("lowerleg01.", "shin").replace("foot.", "foot")); cut = whereCut({ joint, eye, way, one: limb, big });
      // (A snake has no legs to cut and is cut above her coils, and whoever wears a long gown is cut through gown and all, a little higher.)
      if ((theirs.snake && (cut.what === "body" || /^leg/.test(cut.what))) || (/^leg/.test(cut.what) && theirs.gowned && !limb)) { const hip = place("hips"), neck = place("neck"), at = theirs.snake ? 0.58 : 0.18, [, n] = strokeOf(way, theirs.snake ? 0.16 : 0.36), mid = hip.map((v, k) => v + (neck[k] - v) * at); cut = { what: "body", side: -1, mid: [mid], n, d: dot(n, mid), wide: 0.19 * big }; } }
    Object.assign(cut, { heat: wet && tint ? 0 : 1, luck, wet: wet && Boolean(tint), raw: tint && (wet || raw()) ? 1 : 0, tint: tint || [0.05, 0.05, 0.05], /* (All of it is them, but a gown.) */ bare: !theirs.gowned }); if (limb && cut.what === "body") return null;
    // (Cut through low, all that is their chest goes with the upper half, and cut through high all that is their hips with the lower: else what they hold out before them, or a coil of a snake, would be cut as well by the same plane.)
    if (cut.what === "body" && !six) { const hip = place("hips"), neck = place("neck"), chest = place("chest"), tall = Math.max(0.2, neck[1] - hip[1]), at = cut.mid[0][1]; if (chest[1] - at > 0.05 * tall) kinds.set("chest", ["back", -1]); if (at - hip[1] > 0.3 * tall) kinds.set("hips", ["seat", -1]); } const list = partsOf(cut, kindsOf_);
    // (How thick they really are there, and where the middle of that is: from their own surface.)
    const on = from.bones.map(({ name }) => list.map((part) => part.stays(name))); cut.mid = cut.mid.map((mid, nth) => {
      const which = cut.mid.length > 1 ? nth + 1 : 1, all_ = []; from.bones.forEach(({ name, matrixWorld: { elements: e } }, bone) => { const skin = shape[name]?.skin; if (!skin || on[bone][which] !== 0) return; for (let n = 0; n < skin.length; n += 3) { const x = skin[n], y = skin[n + 1], z = skin[n + 2], at = [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]]; if (Math.abs(dot(cut.n, at) - cut.d) < 0.03 * big) all_.push(at); } });
      if (all_.length < 6) return mid; const off = all_.map((at) => Math.hypot(...sub(at, mid))).sort((a, b) => a - b), reach_ = Math.min(off[Math.floor(off.length * 0.6)] * 1.6, 0.34 * big), close = all_.filter((at) => Math.hypot(...sub(at, mid)) < reach_); if (close.length < 6) return mid; const middle = [0, 1, 2].map((k) => close.reduce((sum, at) => sum + at[k], 0) / close.length), wide = close.map((at) => Math.hypot(...sub(at, middle))).sort((a, b) => a - b)[Math.floor(close.length * 0.8)]; if (nth === 0) cut.wide = clamp(wide * 1.06, 0.03 * big, 0.36 * big); return middle;
    });
    const { stand, foot, copies, bones } = likeTheirs(from, group); stand.userData.stands = true; foot.matrix.decompose(foot.position, foot.quaternion, foot.scale); stand.updateMatrixWorld(true); const main = drawn(found.person, from, bones, list[0], cut), sign = list[0].below ? -1 : 1, whole = Object.fromEntries(from.bones.map((bone, k) => [bone.name, k]));
    const fallen = createStricken(Object.fromEntries([...copies].map(([bone, one_]) => [bone.name, one_])), shape, { without: (name) => list[0].stays(name) < 0, keeps: (name, p) => { if (list[0].stays(name) !== 0) return true; const e = from.bones[whole[name]].matrixWorld.elements, at = [0, 1, 2].map((k) => e[k] * p[0] + e[4 + k] * p[1] + e[8 + k] * p[2] + e[12 + k]); return sign * (dot(cut.n, at) - cut.d) > 0; } }).knows(theirs);
    const l = Math.hypot(way[0], way[2]) || 1, ahead = [way[0] / l, way[2] / l], room = (k) => [0.35, 0.7, 1].every((t) => free(group.position.x + Math.sin(turn) * 1.7 * big * k * t, group.position.z - Math.cos(turn) * 1.7 * big * k * t)); let falls = ahead[0] * Math.sin(turn) - ahead[1] * Math.cos(turn) > 0 ? 1 : -1; if (!room(falls) && room(-falls)) falls = -falls; const stiff = theirs.gowned || theirs.snake; if (theirs.snake) falls = 1;
    const hows = cut.what === "body" ? ["heap"] : cut.what === "head" ? ["knees", "heap"] : /^leg/.test(cut.what) ? ["side", "flat"] : ["side", "spin", "flat"], how = stiff ? ["side", "flat"][luck > 0.5 ? 1 : 0] : room(falls) ? hows[Math.floor(luck * 0.999 * hows.length)] : "heap", row = new Float64Array(SIZE); let down = { turns: 0 };
    if (rig) { rig.stands(row); down = downRows(how, falls, rig.build, luck, (x) => rig.body.rest(x) - 0.02, () => new Float64Array(SIZE)); down.from = row.slice(); rig.pose(row); } fallen.begins(rig?.body || null, row); fallen.luck = luck;
    const one = { cut, there, age: 0, melts: 0, how: six ? "flat" : how, down, row, rig, stand, fallen, turns: down.turns, falls: ahead, push: [-(ahead[0] * Math.cos(turn) + ahead[1] * Math.sin(turn)), ahead[0] * Math.sin(turn) - ahead[1] * Math.cos(turn)], parts: [main] };
    main.near = whole[six ? "body" : cut.what === "body" ? "spine" : cut.what === "head" ? "neck" : `${cut.what === "arm" ? "arm" : "leg"}${"LR"[Math.max(0, cut.side)]}`] ?? 0; main.was = from.bones[main.near].matrixWorld.clone().invert(); const [along] = strokeOf(way, 0.42);
    for (const part of list.slice(1)) {
      const frozen = from.bones.map((bone) => { const it = new Bone(); it.matrixWorld.copy(bone.matrixWorld); return it; }), it = drawn(found.person, from, frozen, part, cut), firsts = frozen.map((bone) => bone.matrixWorld.clone()), side = part.below ? -1 : 1, outer = [];
      for (const bone of from.bones) { const stays = part.stays(bone.name); if (stays < 0) continue; const e = bone.matrixWorld.elements; for (const p of theirs.solid(bone.name)) { const at = [0, 1, 2].map((k) => e[k] * p[0] + e[4 + k] * p[1] + e[8 + k] * p[2] + e[12 + k]); if (stays === 1 || side * (dot(cut.n, at) - cut.d) > 0) outer.push(at); } }
      // (Of all that it has there only what is outermost: it tumbles on those points.)
      const mid = cut.mid[part.which !== undefined && cut.mid.length > 1 ? part.which : 0], points = []; for (let n = 0; n < 22 && outer.length; n += 1) { const y = 1 - (2 * n + 1) / 22, flat = Math.sqrt(1 - y * y), a = n * 2.39996, go = [Math.cos(a) * flat, y, Math.sin(a) * flat]; let best = outer[0], far = -Infinity; for (const at of outer) { const f = dot(go, at); if (f > far) { far = f; best = at; } } if (!points.some((p) => Math.hypot(p[0] - best[0], p[1] - best[1], p[2] - best[2]) < 0.02)) points.push([...best, 0.012]); } points.push([...mid, cut.wide * 0.55]);
      // (A leg in a broad boot, or on a claw, would stay standing there by itself: it is tipped until it is down.)
      one.parts.push(thrown(it, { points, cut, along, ahead, limb, throws, frozen, firsts, tips: 3.2 }));
    }
    all.push(one); tooMany(); return { what: cut.what, at: cut.mid[0], n: cut.n, wide: cut.wide };
  };
  const gone = (one) => { for (const part of one.parts) { part.group.removeFromParent(); part.skeleton.dispose(); } };
  return {
    root, inside, get many() { return all.reduce((sum, one) => sum + one.parts.length - 1, 0); },
    /** Whether somebody can be cut through: a body of the scene maker's, or of another people's, that is there. */
    can: (view) => Boolean(view && (view.found ? view.rig || view.found.seen.stricken.six : view.person?.skeleton?.bones && view.body?.bones)),
    /** Cuts somebody through who has just died of it. `view`: { person, body, x: the row they stand by, group }; `eye`, `way`: his; `push`: [x, z]; `tint`: their blood; `there()`: false once they are to go; `wet`: nothing burnt it: it bleeds; `limb`: a shot, which takes off a head, an arm or one leg, and nothing where it went into the body; `throws`: how hard the pieces fly the way it went, in metres a second. From now on they are drawn here, and not where they were. Gives what was cut and where, or null. */
    splits(how_) {
      const { view, turn, eye, way, tint, luck = dice(), there = null, wet = false, limb = false, throws = 0 } = how_; if (view.found) return splitsFound({ ...how_, luck });
      const { person, body, group } = view, from = person.skeleton, joints = new Map(from.bones.map((bone) => [bone.name, bone])); group.updateMatrixWorld(true); const joint = (name) => { const e = joints.get(name).matrixWorld.elements; return [e[12], e[13], e[14]]; }, cut = Object.assign(whereCut({ joint, eye, way, one: limb }), { heat: wet ? 0 : 1, luck, wet: wet && Boolean(tint), raw: tint && (wet || raw()) ? 1 : 0, tint: tint || [0.05, 0.05, 0.05] }); if (limb && cut.what === "body") return null; const list = partsOf(cut);
      // The part that stood: with bones like theirs, moved by their own rig.
      const { stand, foot, copies, bones } = likeTheirs(from, group), rig = body.bones.map((bone) => copies.get(bone) || null); foot.matrixAutoUpdate = false; stand.updateMatrixWorld(true);
      const main = drawn(person, from, bones, list[0], cut), l = Math.hypot(way[0], way[2]) || 1, ahead = [way[0] / l, way[2] / l], row = view.x.slice(), room = (k) => [0.35, 0.7, 1].every((t) => free(group.position.x + Math.sin(turn) * 1.7 * k * t, group.position.z - Math.cos(turn) * 1.7 * k * t)); let falls = ahead[0] * Math.sin(turn) - ahead[1] * Math.cos(turn) > 0 ? 1 : -1; if (!room(falls) && room(-falls)) falls = -falls;
      const hows = cut.what === "body" ? ["heap"] : cut.what === "head" ? ["knees", "heap"] : cut.what === "legs" || cut.what === "leg" ? ["side", "flat"] : ["side", "spin", "flat"], how = room(falls) ? hows[Math.floor(luck * 0.999 * hows.length)] : "heap", down = downRows(how, falls, view, luck, (x) => body.rest(x) - 0.02, () => new Float64Array(SIZE)); down.from = row.slice();
      const near = !["head", "body"].includes(cut.what) ? null : from.bones.findIndex((bone) => bone.name === (cut.what === "head" ? "neck02" : "spine04")), one = { cut, there, age: 0, melts: 0, how, down, row, body, rig, stand, turns: down.turns, falls: ahead, parts: [main] }; const nths = near !== null ? [near] : (cut.what === "legs" ? [0, 1] : [cut.side]).map((side) => from.bones.findIndex((bone) => bone.name === `${cut.what === "arm" ? "upperarm01" : "upperleg01"}.${"LR"[side]}`)); [main.near] = nths; main.was = from.bones[main.near].matrixWorld.clone().invert();
      // The others: stiff, thrown on along the stroke.
      const [along] = strokeOf(way, 0.42); for (const part of list.slice(1)) {
        const frozen = from.bones.map((bone) => { const it = new Bone(); it.matrixWorld.copy(bone.matrixWorld); return it; }), it = drawn(person, from, frozen, part, cut), firsts = frozen.map((bone) => bone.matrixWorld.clone()), points = [], add = (name, r, up = 0) => { const p = joint(name); points.push([p[0], p[1] + up, p[2], r]); }, mid = cut.mid[part.which !== undefined && cut.mid.length > 1 ? part.which : 0];
        if (cut.what === "head") { const a = joint("neck02"), b = joint("head"), u = unit(sub(b, a)); for (const [t, r] of [[0.02, 0.07], [0.09, 0.088], [0.15, 0.085]]) points.push([...b.map((v, k) => v + u[k] * t), r]); points.push([...mid, 0.05]); }
        else if (cut.what === "body") { add("head", 0.09, 0.02); add("head", 0.08, 0.13); add("neck01", 0.07); for (const s of ["L", "R"]) { add(`upperarm01.${s}`, 0.065); add(`lowerarm01.${s}`, 0.045); add(`wrist.${s}`, 0.035); add(`finger3-1.${s}`, 0.02); } add("spine01", 0.115); add("spine02", 0.12); points.push([...mid, 0.11]); for (const s of [-1, 1]) points.push([...mid.map((v, k) => v + along[k] * s * 0.10), 0.05]); }
        else if (cut.what === "arm") { const s = "LR"[cut.side], elbow = joint(`lowerarm01.${s}`); if (dot(cut.n, elbow) < cut.d) add(`lowerarm01.${s}`, 0.045); add(`wrist.${s}`, 0.032); add(`finger3-1.${s}`, 0.018); points.push([...mid, 0.042]); }
        else { const s = "LR"[part.which], knee = joint(`lowerleg01.${s}`); if (dot(cut.n, knee) < cut.d) add(`lowerleg01.${s}`, 0.06); add(`foot.${s}`, 0.045); add(`toe.${s}`, 0.028); points.push([...mid, 0.06]); }
        one.parts.push(thrown(it, { points, cut, along, ahead, limb, throws, frozen, firsts }));
      }
      all.push(one); tooMany(); return { what: cut.what, at: cut.mid[0], n: cut.n, wide: cut.wide };
    },
    step(dt) {
      const { value: s } = sun, bright = Math.max(0.12, Math.min(1, (s.r + s.g + s.b) / 3)); light.value.set(s.r, s.g, s.b).multiplyScalar(0.55 + 0.25 * bright);
      all = all.filter((one) => {
        one.age += dt; const was = one.cut.heat; one.cut.heat = one.age < 9 && !one.cut.wet ? Math.exp(-one.age / COOLS) : 0; if (!one.melts && one.there && !one.there()) one.melts = 1e-3; if (one.melts) one.melts += dt / MELTS; if (one.melts >= 1) { gone(one); return false; }
        const [main, ...others] = one.parts, { long } = DOWNS[one.how], falls = one.age < long + 0.15; if (falls) { main.skeleton.moved = true;
          const { body, row, stand } = one, had = body?.bones; if (one.turns && one.age < long * 0.62) stand.rotation.y -= (one.turns / (long * 0.62)) * dt; if (one.age < 0.5) { const k = 0.9 * Math.exp(-one.age * 6) * dt, x = stand.position.x + one.falls[0] * k, z = stand.position.z + one.falls[1] * k; if (free(x, z)) { stand.position.x = x; stand.position.z = z; } }
          if (one.fallen) { const t = Math.min(1, one.age / long); if (one.rig) { goesDown(row, one.down, t); for (const leg of LEG) row[leg + FY] = Math.max(0, row[leg + FY]); one.rig.pose(row); } if (one.fallen.six) one.fallen.folds(t, { push: one.push }); else one.fallen.falls(one.rig.body, row, t, dt); stand.updateMatrixWorld(true); carries(main, m2.multiplyMatrices(main.skeleton.bones[main.near].matrixWorld, main.was)); } else { goesDown(row, one.down, Math.min(1, one.age / long)); for (const leg of LEG) row[leg + FY] = Math.max(0, row[leg + FY]); body.bones = one.rig; body.x.set(row); body.trunk(); for (let k = 0; k < 2; k += 1) { body.handGoal(reach, k); body.arm(k, reach); body.leg(k); } body.write(); body.bones = had; stand.updateMatrixWorld(true); carries(main, m2.multiplyMatrices(main.skeleton.bones[main.near].matrixWorld, main.was)); }
        }
        for (const part of others) { const { lump } = part; if (lump.asleep) continue; part.skeleton.moved = true; if (part.tips && one.age < 3 && lump.at.y - ground(lump.at.x, lump.at.z) > part.high * 0.55) { lump.still = 0; lump.spin.addScaledVector(part.tips, (16 + 45 * one.age) * dt); } lump.step(dt, ground, free); if (lump.struck > 1.1) sounds?.falls?.(Math.min(1, lump.struck / 5)); m2.makeRotationFromQuaternion(lump.turn).setPosition(lump.at).multiply(m1.makeTranslation(-part.from.x, -part.from.y, -part.from.z)); part.frozen.forEach((bone, k) => bone.matrixWorld.multiplyMatrices(m2, part.firsts[k])); carries(part, m2); }
        if (one.melts || was > 0.004) for (const part of one.parts) part.skeleton.says(one.cut.heat < 0.004 ? 0 : one.cut.heat, Math.min(1, one.melts)); return true;
      });
    },
    clear() { for (const one of all) gone(one); all = []; },
    dispose() { this.clear(); for (const one of spare) { one.geometry.dispose(); one.skeleton.dispose(); } inside.dispose(); insideFound.dispose(); root.removeFromParent(); },
  };
};
const reach = [0, 0, 0];
