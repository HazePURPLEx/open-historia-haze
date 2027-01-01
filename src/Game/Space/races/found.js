/*! Open Historia — a found body that moves by its own moves © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Bodies that aren't the scene maker's: one file near and a light one far off (public/space-age/races/, made by scripts/space-age/races/found-body.py), each with its bones and with the moves
// walk, run, stand, talk and blow; a walk says in its name how many metres a second it goes. `foundBody(key, base, how)` stands in for a person in arms/people.js: { group, show(one, dt, ground), P, person, dispose }.
// How they are hit, fall and lie there is stricken.js: it has the bones once the moves of their own have been put on them.
// Each file is fetched once and given up again when the last of them has gone.
import { AnimationMixer, Box3, Color, Group, Quaternion, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { N } from "../../../SceneMaker/js/move/rig.js";
import { createStricken, madeOf, rodsOf } from "./stricken.js";

const FAR = 16, RESTS = 7, HEAD = 2.5, held = new Map(), at = new Vector3(), up = new Vector3(), UP = new Vector3(0, 1, 0), q = new Quaternion(), turn = new Quaternion();
const fetched = (url) => {
  let it = held.get(url); if (!it) { it = { used: 0, ready: new GLTFLoader().loadAsync(url) }; held.set(url, it); it.ready.catch(() => held.delete(url)); } it.used += 1; return it;
};
const givenUp = (url, it) => {
  it.used -= 1; if (it.used > 0) return; held.delete(url);
  it.ready.then(({ scene }) => scene.traverse((mesh) => { if (!mesh.isMesh) return; mesh.geometry.dispose(); for (const m of [mesh.material].flat()) { for (const v of Object.values(m)) if (v?.isTexture) v.dispose(); m.dispose(); } })).catch(() => {});
};
// (The bones a shot is measured by, arms/people.js: ours by the scene maker's names.)
const BONES = Object.entries({ head: "head", neck02: "neck", spine01: "chest", "upperleg01.L": "legL", "lowerleg01.L": "shinL", "foot.L": "footL", "upperleg01.R": "legR", "lowerleg01.R": "shinR", "foot.R": "footR", "upperarm01.L": "armL", "lowerarm01.L": "foreL", "wrist.L": "handL", "upperarm01.R": "armR", "lowerarm01.R": "foreR", "wrist.R": "handR" }).map(([theirs, ours]) => [N[theirs], ours]);
const soft = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };

// What makes one of them another: how worn the iron is, and how much of the fire shows, and in which colour.
const worn = (m, { fire, colour, dull }) => {
  const own = m.clone(); own.emissiveIntensity = fire; own.envMapIntensity = m.envMapIntensity; const by = { heated: { value: m.name === "woman" ? 1 : 0.55 }, fireOf: { value: new Color(colour) }, dull: { value: dull } };
  own.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, by); s.fragmentShader = s.fragmentShader.replace("void main() {", "uniform vec3 fireOf; uniform float dull, heated;\nvoid main() {")
      .replace("#include <color_fragment>", "#include <color_fragment>\n{ float warm = clamp((diffuseColor.r - diffuseColor.b) * 3.2, 0., 1.), l = dot(diffuseColor.rgb, vec3(.3, .59, .11)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(l) * vec3(.98, .94, .9), warm * dull); }")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n{ float l = max(totalEmissiveRadiance.r, max(totalEmissiveRadiance.g, totalEmissiveRadiance.b)); totalEmissiveRadiance = mix(totalEmissiveRadiance, l * fireOf + l * l * vec3(.35, .22, .06), heated); }");
  };
  own.customProgramCacheKey = () => "found-worn"; return own;
};

// (Lighter than white, a speck of metal would throw back more light than falls on it, and what is left over is less than none: coloured dots.)
const capped = (s) => { const own = "#include <lights_physical_fragment>"; s.fragmentShader = s.fragmentShader.replace(own, `${own}\nmaterial.diffuseColor = min(material.diffuseColor, vec3(1.)); material.specularColorBlended = min(material.specularColorBlended, vec3(1.));`); };
// Whoever is as their file has them: only lighter, since the rooms and streets here are darker than where they were painted.
const LIT = 2.2, asMade = (m, fire, lit, tint) => { const own = m.clone(); own.color.multiplyScalar(lit); if (tint) own.color.multiply(new Color(tint)); own.emissiveIntensity = fire; own.onBeforeCompile = capped; return own; };

/** `how`: { tall: times as big as in its file, without: names of pieces it doesn't wear, fire, colour, dull, seconds: where in its moves it begins, faces: how far round (radians) its head has to go to look at whoever it speaks to, own: whether it keeps the colours of its file as they are, lit: how much lighter then, tint: a colour laid over them }. */
export const foundBody = async (key, base, { tall = 1, without = [], fire = 3, colour = "#ff7a2a", dull = 0, seconds = 0, faces = 0, own = false, lit = LIT, tint = "" } = {}) => {
  const urls = [`${base}space-age/races/${key}.glb`, `${base}space-age/races/${key}-far.glb`], files = urls.map(fetched), group = new Group(), made = new Map(); let views; group.userData.stands = true;
  try { views = (await Promise.all(files.map(({ ready }) => ready))).map(({ scene, animations }) => {
    const root = clone(scene), mixer = new AnimationMixer(root), bones = {}, acts = {}, meshes = []; let skeleton = null; root.scale.multiplyScalar(tall); group.add(root);
    root.traverse((one) => { if (one.isBone) bones[one.name] = one; if (!one.isMesh) return; /* (All of them hang on the same bones: those are handed on once.) */ if (one.isSkinnedMesh) { if (skeleton) { one.skeleton.dispose(); one.bind(skeleton, one.bindMatrix); } else skeleton = one.skeleton; meshes.push(one); } one.castShadow = one.receiveShadow = true; one.frustumCulled = false; for (let on = one; on && on !== root; on = on.parent) if (without.some((name) => on.name.startsWith(name))) one.visible = false; if (!made.has(one.material)) made.set(one.material, own ? asMade(one.material, fire, lit, tint) : worn(one.material, { fire, colour, dull })); one.material = made.get(one.material); });
    for (const clip of animations) { const [name, speed] = clip.name.split(" "), act = mixer.clipAction(clip); acts[name] = { act, speed: Number(speed) || 0 }; act.play(); act.weight = 0; }
    const shape = madeOf(scene, skeleton, meshes), stricken = createStricken(bones, shape); acts.stand.act.weight = 1; mixer.update(0); stricken.stands(); acts.stand.act.weight = 0; const { elements: e } = skeleton.boneInverses[0].clone().invert(); return { axis: [e[12], e[14]], root, mixer, bones, acts, skeleton, meshes, shape, stricken, own: new Map() };
  }); } catch (error) { files.forEach((it, n) => givenUp(urls[n], it)); throw error; }
  const P = []; for (const [k] of BONES) P[k] = [0, 0, 0]; P[0] = [0, 1, 0]; for (const k of [N.spine02, N.spine04]) P[k] = [0, 1, 0]; let late = seconds, blow = 0, looks = 0, says = 0;
  const pose = ({ mixer, acts, bones, own }, one, dt) => {
    // (What a hit bent, or a fall, is taken back first: a move only tells a bone what has changed in it.)
    for (const [bone, had] of own) { bone.quaternion.copy(had.q); bone.position.copy(had.p); } own.clear();
    const go = soft(one.speed / 0.5), run = acts.run ? soft((one.speed - 1.9) / 0.9) : 0, hit = blow > 0 && acts.blow ? soft(Math.min(blow, acts.blow.act.getClip().duration - blow) / 0.25) : 0;
    const long = acts.talk?.act.getClip().duration || 0, still = acts.walk ? (1 - go) * (1 - hit) : 1; says = one.talks && long ? says + dt : 0; const t = says % (long + RESTS), talk = says ? soft(Math.min(t, long - t) / 0.6) : 0; if (acts.talk) { acts.talk.act.weight = still * talk; if (talk) acts.talk.act.time = t; } acts.stand.act.weight = still * (1 - talk); if (acts.walk) acts.walk.act.weight = go * (1 - run) * (1 - hit); if (acts.run) { acts.run.act.weight = go * run * (1 - hit); acts.run.act.timeScale = Math.max(0.6, one.speed / tall / acts.run.speed); } if (acts.walk) acts.walk.act.timeScale = Math.max(0.5, one.speed / tall / acts.walk.speed); if (acts.blow) acts.blow.act.weight = hit; if (hit) acts.blow.act.time = blow; mixer.update(dt);
    // (Whoever is spoken to is looked at: the neck does a third of it.)
    looks += ((one.talks && one.speed < 0.3 ? 1 : 0) - looks) * (1 - Math.exp(-dt * 3)); if (faces && looks > 0.01) for (const [name, part] of [["neck", 0.35], ["head", 0.65]]) { const bone = bones[name]; if (!bone) continue; bone.parent.getWorldQuaternion(q); up.copy(UP).applyQuaternion(q.invert()); bone.quaternion.premultiply(turn.setFromAxisAngle(up, faces * part * looks)); }
  };
  let top = 0, lying = null; const rods = rodsOf(views[0].bones, views[0].shape, HEAD).map((rod) => ({ ...rod, a: [0, 0, 0], b: [0, 0, 0] }));
  // Where everything of them is just now, from where they stand.
  const tells = (view) => {
    group.updateMatrixWorld(true); const put = (o, bone) => { at.setFromMatrixPosition(bone.matrixWorld); group.parent?.worldToLocal(at); o[0] = at.x; o[1] = at.y; o[2] = at.z; };
    for (const [k, name] of BONES) if (view.bones[name]) put(P[k], view.bones[name]); const middle = view.bones.hips || view.bones.body; if (middle) put(P[0], middle); put(P[N.spine02], view.bones.chest || middle); put(P[N.spine04], view.bones.spine || middle); if (!view.bones.hips && middle) { for (const k of [N.neck02, N.spine01]) put(P[k], middle); if (view.bones.head) put(P[N.head], view.bones.head); }
    for (const rod of rods) { const bone = view.bones[rod.bone], { size } = view.stricken, to = view.bones[rod.to]; rod.wide = rod.r * size; put(rod.a, bone); if (to) put(rod.b, to); else { at.set(0, Math.max(0.02, (view.shape[rod.bone]?.long || 0.1) - rod.r * 0.8), 0).applyMatrix4(bone.matrixWorld); group.parent?.worldToLocal(at); rod.b[0] = at.x; rod.b[1] = at.y; rod.b[2] = at.z; } }
  };
  return {
    group, P, key, tall, views,
    /** How high they stand, to the crown of the head or near it. */ get height() { const { P: own, of } = views[0].stricken, n = of.head ?? of.body; return n === undefined ? 1.8 : Math.max(1, own[n].y + 0.16) / tall; },
    /** Which bone is nearest to a place, as `P` has places. */
    nearest(p) { let best = Infinity, name = ""; for (const { a, b, wide, bone } of rods) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = u[0] ** 2 + u[1] ** 2 + u[2] ** 2 || 1e-6, t = Math.max(0, Math.min(1, (u[0] * (p[0] - a[0]) + u[1] * (p[1] - a[1]) + u[2] * (p[2] - a[2])) / l)), off = Math.hypot(...p.map((v, k) => v - a[k] - u[k] * t)) - wide; if (off < best) { best = off; name = bone; } } return name; },
    /** How high the top of them is over the ground, as they stand. */
    get top() { if (!top) { const root = views[1].root, box = new Box3(); group.updateMatrixWorld(true); box.setFromObject(root); top = box.max.y - group.getWorldPosition(new Vector3()).y; } return top; },
    person: { root: group, setFace() {}, update() {}, dispose() { group.removeFromParent(); for (const { mixer, root } of views) { mixer.stopAllAction(); mixer.uncacheRoot(root); root.traverse((one) => { if (one.isSkinnedMesh) one.skeleton.dispose(); }); } for (const m of made.values()) m.dispose(); files.forEach((it, n) => givenUp(urls[n], it)); } },
    /** They strike once. */
    strike() { if (!(blow > 0) && views[0].acts.blow) blow = 1e-3; },
    /** The bones of whichever of the two is seen just now, for a cut (arms/cleave.js): { bones, skeleton, root, shape, stricken }. */
    get seen() { return views[views[0].root.visible ? 0 : 1]; },
    /** What a shot can hit: [{ a, b, r, part, times }], where they stand, as `P`. */ rods,
    /** One moment. `far`: metres from whoever looks; `hit`: struck.js's, if they have been hit. Whoever dies is told so by `falls`. */
    show(one, dt, far = 0, hit = null) {
      const near = far < FAR, view = views[near ? 0 : 1]; if (blow > 0) { blow += dt; if (blow >= view.acts.blow.act.getClip().duration) blow = 0; }
      if (one.health > 0) { views[0].root.visible = near; views[1].root.visible = !near; for (const each of views) each.stricken.rises(); lying = null; group.rotation.x = 0; group.position.y = 0; pose(view, one, dt + late); late = 0; if (hit && (hit.wakes || hit.limps)) { for (const bone of Object.values(view.bones)) view.own.set(bone, { q: bone.quaternion.clone(), p: bone.position.clone() }); view.stricken.bends(hit, one.step); } }
      tells(view);
    },
    /** They fall: `t` 0 to 1. `driver`, `row`: our rig and the row it is posed by (arms/people.js); without it they go over like a tree. `push`: [x, z] the way the shot went, as they see it. */
    falls(one, t, { driver = null, row = null, push = [0, -1], dt = 1 / 60 } = {}) {
      const view = (lying ||= views[views[0].root.visible ? 0 : 1]), { stricken } = view; if (!stricken.falling) { if (!view.own.size) for (const bone of Object.values(view.bones)) view.own.set(bone, { q: bone.quaternion.clone(), p: bone.position.clone() }); stricken.begins(driver, row); stricken.luck = one.luck; }
      if (!stricken.six && !driver) { const k = soft(Math.min(1, t) ** 1.6); group.rotation.x = k * (Math.PI / 2) * one.way; group.position.y = k * 0.24 * tall; } else if (stricken.six) stricken.folds(t, { push, over: one.luck > 0.45 }); else stricken.falls(driver, row, t, dt); tells(view); return t >= 1;
    },
    /** Somebody who lies there is come nearer to, or left behind: the other body of the two takes the same place. */
    lies(far) { if (!lying) return; const view = views[far < FAR ? 0 : 1]; if (view.root.visible) return; const other = views[far < FAR ? 1 : 0]; if (!view.own.size) for (const bone of Object.values(view.bones)) view.own.set(bone, { q: bone.quaternion.clone(), p: bone.position.clone() }); for (const [name, bone] of Object.entries(other.bones)) if (view.bones[name]) { view.bones[name].quaternion.copy(bone.quaternion); view.bones[name].position.copy(bone.position); } other.root.visible = false; view.root.visible = true; group.updateMatrixWorld(true); },
  };
};
