/*! Open Historia — London: the people of the opening, how they stand and what they hold © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The game's own people (scene maker), each in one pose with a little life in it. Their light is that of the place: its nearest lamps and the fireworks.
import { BufferAttribute, Frustum, Group, Matrix4, Sphere, Vector3 } from "three";
import { Body, FY, LEG, N, SIZE } from "../../../SceneMaker/js/move/rig.js";
import { v3 } from "../../../SceneMaker/js/move/math.js";
import { newcomer } from "../../../SceneMaker/js/people/newcomer.js";
import { createCast } from "../people/castOf.js";
import { buildOf } from "../arms/gait.js";
import { handOf } from "./hand.js";

const to = v3(), carry = ({ thing, bone, off, on }) => { const e = bone.matrixWorld.elements; if (on) { thing.matrixAutoUpdate = false; thing.matrix.multiplyMatrices(bone.matrixWorld, on); thing.matrixWorldNeedsUpdate = true; } else thing.position.set(e[12] + off.x, e[13] + off.y, e[14] + off.z); };
const free = (person) => person.root.traverse((mesh) => { if (mesh.isSkinnedMesh) { mesh.bindMode = "detached"; mesh.matrixWorldAutoUpdate = false; mesh.matrixWorld.identity(); mesh.bindMatrixInverse.copy(mesh.bindMatrix).invert(); } if (mesh.isMesh) { mesh.castShadow = mesh.receiveShadow = !mesh.userData.clear; mesh.frustumCulled = false; } });
// The film wants light pressed together (film.js), and out in the rain hair and cloth are darker and smoother.
export const wetted = (material, all, wet, own = null) => {
  if (!material || material.userData.london || !material.isMaterial) return; material.userData.london = true; const was = material.onBeforeCompile, key = material.customProgramCacheKey?.() ?? "";
  material.onBeforeCompile = function (s, r) { was?.call(this, s, r); s.uniforms.raw = all.raw; s.uniforms.rain = all.rain; s.uniforms.wetHere = wet; s.uniforms.stands = all.stands; Object.assign(s.uniforms, own?.uniforms); if (own?.vertex) s.vertexShader = s.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>\n${own.vertex}`); s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nuniform float raw,rain,wetHere,stands;\n${own?.head ?? ""}`).replace("#include <tonemapping_fragment>", `{vec3 c=gl_FragColor.rgb;${own?.end ?? ""}gl_FragColor.rgb=raw>.5?min(c,vec3(60.)):c/(1.+.4*max(c.r,max(c.g,c.b)));}`).replace("#include <lights_physical_fragment>", `${own?.body ?? ""}
float soaked=rain*wetHere;roughnessFactor=mix(roughnessFactor,max(.2,roughnessFactor*.80),soaked);diffuseColor.rgb*=1.-.35*soaked;
{/* (Beads of rain on it, near by, while the world stands still.) */vec3 at_=cameraPosition-transpose(mat3(viewMatrix))*vViewPosition,g_=normalize(transpose(mat3(viewMatrix))*normal);float off_=length(vViewPosition);if(stands*soaked>.05&&off_<3.5){vec3 a_=abs(g_);vec2 q_=a_.y>max(a_.x,a_.z)?at_.xz:a_.x>a_.z?at_.zy:at_.xy;for(int k=0;k<2;k++){vec2 c_=q_*(k==0?190.:330.)*mix(2.1,1.,smoothstep(.45,1.,wetHere))+float(k)*3.3,i_=floor(c_),f_=fract(c_)-.5;vec3 h_=fract(sin(vec3(dot(i_,vec2(12.98,78.23)),dot(i_,vec2(39.34,11.13)),dot(i_,vec2(73.15,52.23))))*43758.5453);vec2 o_=f_-(h_.xy-.5)*.5;float r_=.12+.26*h_.z*h_.z,d_=length(o_);if(h_.z>mix(.93,.66,smoothstep(.45,1.,wetHere))-.25*max(g_.y,0.)*wetHere&&d_<r_&&fwidth(c_.x)+fwidth(c_.y)<1.3){vec3 t_=a_.y>max(a_.x,a_.z)?vec3(o_.x,0.,o_.y):a_.x>a_.z?vec3(0.,o_.y,o_.x):vec3(o_,0.);normal=normalize(normal+mat3(viewMatrix)*(t_/r_)*.6);roughnessFactor=.07;}}}}
#include <lights_physical_fragment>`); };
  material.customProgramCacheKey = () => `${key}-london${own ? own.name ?? "-hand" : ""}`; material.needsUpdate = true;
};

/** Every shape somebody is drawn with, in the order they hang on one another. */
export const shapesOf = (view) => { const found = new Set(); view.person.root.traverse((mesh) => { if (mesh.isMesh && mesh.geometry.index) found.add(mesh.geometry); }); return [...found]; };
/** `less`: people.bin as fewer.mjs wrote it: a table of who has which shapes, and their triangles in three coarser cuts. Whose shapes aren't those any more stays as they are. */
const lighter = (people, less) => {
  const long = new Uint32Array(less, 0, 1)[0], table = JSON.parse(new TextDecoder().decode(new Uint8Array(less, 4, long))), from = 4 + long + (-long & 3);
  for (const view of people) { const had = table[view.row.name]; if (!had) continue; view.levels = shapesOf(view).flatMap((geometry, n) => { const one = had[n]; if (!one || one.points !== geometry.attributes.position.count || one.many !== geometry.index.count) return []; return [{ geometry, index: [geometry.index, ...one.cuts.map(([at, many]) => new BufferAttribute(new Uint32Array(less, from + at * 4, many), 1))] }]; }); }
};

/** `rows`: [{ drawn, name, age, x, z, turn, wear, colours, hair, face, pose(x, view), wet, holds(place) }]; turn 0 looks to +z. */
// Somebody as a dark shop window gives him back.
// (Its depth is that of a point just behind the pane, so that no shelf stands before it.)
const inGlass = { name: "-glass", uniforms: {}, vertex: "{vec4 q_=projectionMatrix*vec4(mvPosition.xyz*.56,1.);gl_Position.z=q_.z/q_.w*gl_Position.w;}", end: "gl_FragColor.a*=.34;" };
// Somebody made of light: his own shape and face, brightest at its edges, with threads of the other colour running up through him.
const ofLight = ([r, g, b], [r2, g2, b2], much) => ({ name: "-light", uniforms: { lightA: { value: new Vector3(r, g, b) }, lightB: { value: new Vector3(r2, g2, b2) }, lightMuch: much }, head: "uniform vec3 lightA,lightB;uniform float lightMuch;", end: `{float nv_=abs(dot(normalize(vViewPosition),normal)),rim_=pow(1.-nv_,2.4),l_=dot(c,vec3(.3,.55,.15));c=lightMuch*(mix(c*vec3(1.5),lightA*l_*2.2,.24)+lightA*(.004+1.15*pow(rim_,1.5))+lightB*.25*smoothstep(.55,.95,rim_));gl_FragColor.a*=min(1.,lightMuch)*clamp(.93+rim_,0.,1.);}` });

export const createFolk = ({ scene, base, all, ground = 0, less = null }) => {
  const cast = createCast(base), people = [], field = new Frustum(), sees = new Matrix4(), ball = new Sphere(), to_ = new Vector3();
  return {
    people,
    async fill(rows, each = () => {}) {
      const from = await cast.open();
      for (const row of rows) {
        const own = newcomer(row.drawn, row.name, { age: row.age ?? 30 }); own.look.wear = { ...own.look.wear, ...row.wear }; own.look.colours = { ...own.look.colours, ...row.colours }; if (row.hair) own.look.hair = row.hair; if (row.skin) own.look.skin = row.skin;
        const person = from.create(row.drawn, own); person.strides = true; await person.settled; const group = new Group(), body = new Body(row.drawn).attach(person), wet = { value: row.wet ?? 1 }, skin = { value: .45 * wet.value }; group.add(person.root); scene.add(group); const view = { body, person, group, row, x: new Float64Array(SIZE), ...buildOf(body) }; people.push(view);
        free(person); if (row.ownHand && person.hands) wetted(person.hands.mesh.material, all, skin, handOf(person)); const dry = { value: 0 }, light = row.reflects ? inGlass : row.light && ofLight(...row.light, row.shines ??= { value: 1 }); person.root.traverse((mesh) => { for (const m of [mesh.material].flat()) if (light) { wetted(m, all, dry, light); if (m) Object.assign(m, { transparent: true, depthWrite: true }); mesh.castShadow = mesh.receiveShadow = false; } else wetted(m, all, m === person.skinMaterial || mesh === person.head || mesh === person.whole?.mesh ? skin : wet); }); if (row.face) person.setFace(row.face); group.position.set(row.x, ground + (row.up || 0), row.z); group.rotation.y = row.turn || 0; each(view);
      }
      for (let n = 0; n < 8; n += 1) this.step(1 / 30, n / 30);
      if (less) lighter(people, less);
    },
    /** Whoever is further off is drawn with fewer triangles (people.bin), and whoever is out of the picture not at all; the shadows of those far away are left out. */
    far(camera) { const eye = camera.position; field.setFromProjectionMatrix(sees.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); for (const view of people) { const { position: p } = view.group; view.person.root.visible = view.row.ownHand || Math.hypot(p.x - eye.x, p.z - eye.z) < 2 || field.intersectsSphere(ball.set(to_.set(p.x, p.y + 1, p.z), 1.5)); } for (const view of people) { const near = Math.hypot(view.group.position.x - eye.x, view.group.position.z - eye.z) < 14; if (near === (view.near ?? true)) continue; view.near = near; view.person.root.traverse((mesh) => { if (mesh.isMesh && mesh.receiveShadow) mesh.castShadow = near; }); } for (const view of people) if (view.person.root.visible) for (const one of view.levels || []) { const d = Math.hypot(view.group.position.x - eye.x, view.group.position.z - eye.z), n = d < 2.2 ? 0 : d < 5 ? 1 : d < 12 ? 2 : 3, index = one.index[Math.min(n, one.index.length - 1)]; if (one.geometry.index !== index) one.geometry.setIndex(index); } },
    /** A finger of theirs where a ring goes: its middle there, which way it points, and how thick it is. */
    finger(view, name, along = .55) {
      const e = view.person.bones[name].matrixWorld.elements, way = new Vector3(e[4], e[5], e[6]).normalize(), from = new Vector3(e[12], e[13], e[14]), found = [], p = new Vector3();
      view.person.root.traverse((mesh) => { if (!mesh.isSkinnedMesh) return; const n = mesh.skeleton.bones.indexOf(view.person.bones[name]), I = mesh.geometry.attributes.skinIndex, W = mesh.geometry.attributes.skinWeight; if (n < 0) return; for (let i = 0; i < I.count; i += 1) { let much = 0; for (let k = 0; k < 4; k += 1) if (I.getComponent(i, k) === n) much += W.getComponent(i, k); if (much > .6) { mesh.getVertexPosition(i, p); found.push(p.clone()); } } });
      const far = found.map((v) => v.clone().sub(from).dot(way)), low = Math.min(...far), high = Math.max(...far), cut = low + (high - low) * along, near = found.filter((_, i) => Math.abs(far[i] - cut) < (high - low) * .22), mid = near.reduce((a, v) => a.add(v), new Vector3()).divideScalar(near.length); return { at: mid, way, r: near.reduce((a, v) => { const d = v.clone().sub(mid); return a + d.addScaledVector(way, -d.dot(way)).length(); }, 0) / near.length, many: near.length };
    },
    /** Where a joint is in the place. */
where(view, name) { const e = view.person.bones[name].matrixWorld.elements; return [e[12], e[13], e[14]]; },
    /** `only`: whom to move, all of them if it is left out. */
    /** `thing` goes along with a bone of theirs from now on: as it hangs in the air beside it (`upright`), or turning with it. */
    carries(view, bone, thing, upright = true) { const e = view.person.bones[bone].matrixWorld; thing.updateMatrix(); (view.carried ||= []).push({ thing, bone: view.person.bones[bone], off: thing.position.clone().sub(new Vector3(e.elements[12], e.elements[13], e.elements[14])), on: upright ? null : e.clone().invert().multiply(thing.matrix) }); },
    step(dt, seconds, only = people) { for (const view of only) { const { body, x, person, group, row } = view; row.pose(x, view, seconds); for (const l of LEG) x[l + FY] = Math.max(0, x[l + FY]); body.x.set(x); body.trunk(); for (let k = 0; k < 2; k += 1) { body.handGoal(to, k); body.arm(k, to); body.leg(k); } body.write(); group.updateMatrixWorld(true); person.update?.(dt); for (const one of view.carried || []) carry(one); /* (Hair in the middle of a swing.) */ if (row.swing && person.worn?.hair) person.worn.hair.mat.userData.u?.fall?.value.set(...row.swing); } },
    dispose() { for (const { group, person } of people) { group.removeFromParent(); person.dispose(); } people.length = 0; cast.dispose(); },
  };
};
