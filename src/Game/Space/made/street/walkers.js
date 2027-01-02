/*! Open Historia — made worlds: people with steps in a street that was lit beforehand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A handful of whole figures (each file holds a fine and a plain copy on the same bones, scripts/space-age/made-worlds/hurn/folk.py): some stand and talk, some work, some walk up and down a line of their own. They are lit by what
// the street itself looks like from there and by a few of its fires. Whoever he comes near to looks at him, whoever walks stops for him, and nobody lets him walk through them.
import { AnimationMixer, CanvasTexture, CylinderGeometry, BoxGeometry, Color, Group, LoopRepeat, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, PointLight, Quaternion, SRGBColorSpace, TextureLoader, Vector3 } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { fitted } from "../look.js";

/** In metres: within which a walker stops for him, within which anybody looks at him, how near he gets, from where on the plain copy does. */
export const STOPS = 1.5, LOOKS = 4, ROOM = 0.42, FINE = 4;
// (Which camera sees what: the fine copies only his own, the plain ones of those close by only the floor's mirror, street.js.)
const CLOSE = 1, MIRRORED = 2;
const TAU = Math.PI * 2, round = (a) => a - TAU * Math.round(a / TAU), soft = (k) => { const t = Math.min(1, Math.max(0, k)); return t * t * (3 - 2 * t); };

/** What moves them, without drawing. `rows`: [{ who, house, tall, does: "stand" | "talk" | "hammer" | "lean" | "walk", at: [x, z], turn (0 looks towards +z), way: [[x, z], …] for who walks, pace, rest: seconds at each end, part: where on the way one begins }]. */
export const createWalks = (rows) => {
  const list = rows.map((row, n) => {
    const way = row.way || [row.at], legs = way.slice(1).map((to, k) => Math.hypot(to[0] - way[k][0], to[1] - way[k][1])), long = legs.reduce((a, b) => a + b, 0);
    return { ...row, n, way, legs, long, gone: long * (row.part ?? 0), back: false, rests: 0, pace: 0, x: way[0][0], z: way[0][1], turn: row.turn ?? 0, seen: 0, head: 0 };
  });
  const on = (one) => { let off = one.gone; for (let k = 0; k < one.legs.length; k += 1) { if (off <= one.legs[k] || k === one.legs.length - 1) { const t = Math.min(1, off / one.legs[k]), a = one.way[k], b = one.way[k + 1]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[0] - a[0], b[1] - a[1])]; } off -= one.legs[k]; } return [one.x, one.z, one.turn]; };
  for (const one of list) if (one.long) { const [x, z, turn] = on(one); Object.assign(one, { x, z, turn }); }
  return {
    list,
    step(dt, him = null) {
      for (const one of list) {
        const ox = him ? him.x - one.x : 1e9, oz = him ? him.z - one.z : 1e9, off = Math.hypot(ox, oz), side = round(Math.atan2(ox, oz) - one.turn);
        if (one.long) {
          one.rests = Math.max(0, one.rests - dt); const ahead = off < STOPS && Math.abs(side) < 1.25, [, , way] = on(one), to = one.back ? way + Math.PI : way, about = Math.abs(round(to - one.turn));
          // (Another who walks the same way in front of one, or comes towards one, is let go first: the later in the list waits.)
          const other = list.some((two) => two.n < one.n && Math.hypot(two.x - one.x, two.z - one.z) < 1.05 && Math.abs(round(Math.atan2(two.x - one.x, two.z - one.z) - one.turn)) < 1.1);
          one.pace += ((one.rests || ahead || other || about > 0.9 ? 0 : one.speed ?? 1.2) - one.pace) * (1 - Math.exp(-dt * 5)); if (one.pace < 0.02) one.pace = 0; one.gone += one.pace * dt * (one.back ? -1 : 1);
          if (one.gone > one.long || one.gone < 0) { one.back = one.gone > one.long; one.gone = Math.min(one.long, Math.max(0, one.gone)); one.rests = one.rest ?? 3; }
          if (!one.rests) one.turn += round(to - one.turn) * (1 - Math.exp(-dt * 3)); const [x, z] = on(one); one.x = x; one.z = z;
        }
        const looks = off < LOOKS && Math.abs(side) < 1.75 && one.does !== "hammer"; one.seen += ((looks ? 1 : 0) - one.seen) * (1 - Math.exp(-dt * 3)); if (looks) one.head += (Math.max(-1.05, Math.min(1.05, side)) - one.head) * (1 - Math.exp(-dt * 5));
      }
    },
    /** Where he ends when he wants to be there: beside them, not in them. */
    clear(x, z, room = 0.3) { for (const one of list) { const dx = x - one.x, dz = z - one.z, off = Math.hypot(dx, dz), keep = ROOM + room * 0.5; if (off < keep) { const k = keep / Math.max(off, 1e-3); x = one.x + (off > 1e-3 ? dx : keep) * k; z = one.z + dz * k; } } return { x, z }; },
  };
};

const shade = () => { const c = document.createElement("canvas"); c.width = c.height = 64; const t = c.getContext("2d"), d = t.createImageData(64, 64); for (let y = 0; y < 64; y += 1) for (let x = 0; x < 64; x += 1) { const r = Math.hypot(x - 31.5, y - 31.5) / 31.5; d.data[(y * 64 + x) * 4 + 3] = 205 * soft(1 - r) ** 1.3; } t.putImageData(d, 0, 0); return new CanvasTexture(c); };
const a = new Vector3(), b = new Vector3(), c = new Vector3(), d = new Vector3(), q = new Quaternion(), r = new Quaternion(), UP = new Vector3(0, 1, 0);
/** Turns a bone so that the bone after it lies towards `to` (a way in the world). */
const aim = (bone, next, to) => { bone.updateWorldMatrix(true, true); a.setFromMatrixPosition(bone.matrixWorld); b.setFromMatrixPosition(next.matrixWorld).sub(a).normalize(); q.setFromUnitVectors(b, d.copy(to).normalize()); bone.getWorldQuaternion(r).premultiply(q); bone.parent.getWorldQuaternion(q).invert(); bone.quaternion.copy(q.multiply(r)); };
/** An arm that reaches: its hand gets to `to`, its elbow hangs to `out`. */
const reach = ([upper, fore, hand], to, out) => {
  upper.updateWorldMatrix(true, true); const from = new Vector3().setFromMatrixPosition(upper.matrixWorld), elbow = new Vector3().setFromMatrixPosition(fore.matrixWorld), end = new Vector3().setFromMatrixPosition(hand.matrixWorld), l1 = from.distanceTo(elbow), l2 = elbow.distanceTo(end), way = c.copy(to).sub(from), long = Math.min(way.length(), (l1 + l2) * 0.995); way.normalize();
  const k = (l1 * l1 - l2 * l2 + long * long) / (2 * long), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)), side = out.clone().addScaledVector(way, -out.dot(way)).normalize(), at = from.clone().addScaledVector(way, k).addScaledVector(side, h), goal = from.clone().addScaledVector(way, long); aim(upper, fore, at.clone().sub(from)); aim(fore, hand, goal.sub(at));
};

/** `made`: scene.js's world with a `street`, once it is ready. `folder`: where the figures lie. `fires`: [{ at: [x, y, z], colour, strong, reach }]. `seen`: how bright the street's own look falls on them. */
export const createWalkers = async ({ made, rows, folder, fires = [], seen = 1 }) => {
  const group = new Group(), loader = new GLTFLoader(), pictures = new TextureLoader(), held = [], walks = createWalks(rows), files = {}, sashes = {}; let gone = false;
  await Promise.all([...[...new Set(rows.map((row) => row.who))].map(async (who) => { files[who] = await loader.loadAsync(`${folder}hurn-${who}.glb`); }), ...[...new Set(rows.map((row) => row.house))].map(async (house) => { const t = await pictures.loadAsync(`${folder}sash-${house}.webp`); t.colorSpace = SRGBColorSpace; t.flipY = false; t.anisotropy = 4; sashes[house] = t; held.push(t); })]);
  const dark = shade(), under = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), shadow = new MeshBasicMaterial({ map: dark, transparent: true, depthWrite: false, color: "#000000", toneMapped: false }); held.push(dark, under, shadow);
  const iron = new MeshStandardMaterial({ color: "#4a4440", roughness: 0.38, metalness: 0.9 }), wood = new MeshStandardMaterial({ color: "#4a2f20", roughness: 0.7 }), stick = new CylinderGeometry(0.014, 0.017, 0.40, 9).translate(0, 0.12, 0), head = new BoxGeometry(0.065, 0.075, 0.17).translate(0, 0.32, 0); held.push(iron, wood, stick, head);
  const looks = new Set([iron, wood]), all = walks.list.map((one) => {
    const file = files[one.who], body = clone(file.scene), mixer = new AnimationMixer(body), clip = (name) => file.animations.find((each) => each.name.startsWith(name)), act = (name, much) => { const got = clip(name); if (!got) return null; const action = mixer.clipAction(got).setLoop(LoopRepeat); action.play(); action.time = (one.n * 1.37) % got.duration; action.setEffectiveWeight(much); return action; }, walk = clip("walk"), bones = {}, fine = [], plain = [];
    const own = new Map(); body.traverse((each) => {
      if (each.isBone) bones[each.name] = each; if (!each.isMesh) return; each.frustumCulled = false; (each.name.startsWith("far-") || each.parent?.name.startsWith("far-") ? plain : fine).push(each); each.castShadow = true; each.receiveShadow = false;
      if (/sash/.test(each.name) || /sash/.test(each.parent?.name || "")) { const m = own.get("sash") || each.material.clone(); m.map = sashes[one.house]; m.side = 2; own.set("sash", m); each.material = m; } looks.add(each.material);
    });
    body.scale.setScalar(one.tall ?? 1); body.position.set(one.x, 0, one.z); group.add(body); const spot = new Mesh(under, shadow); spot.scale.set(1.15, 1, 1.15); spot.renderOrder = 4; group.add(spot);
    one.speed = (one.pace_ ?? 1) * Number(walk?.name.split(" ")[1] || 1.2) * (one.tall ?? 1); const still = one.does === "talk" && clip("talk") ? "talk" : "stand", acts = { still: act(still, 1), walk: one.long ? act("walk", 0) : null };
    if (one.does === "hammer") { const tool = new Group(); tool.add(new Mesh(stick, wood), new Mesh(head, iron)); bones.handR.add(tool); one.tool = tool; }
    return { one, body, mixer, acts, bones, fine, plain, spot, arm: { L: [bones.armL, bones.foreL, bones.handL], R: [bones.armR, bones.foreR, bones.handR] } };
  });
  for (const m of looks) { m.envMapIntensity = seen; if (m.emissiveMap) m.emissiveIntensity = 0.75; fitted(m, made.all); } for (const { at, colour, strong, reach: far } of fires) { const l = new PointLight(new Color(colour), strong, far, 2); l.position.set(...at); group.add(l); } made.scene.add(group); made.camera.layers.enable(CLOSE); for (const { fine } of all) for (const each of fine) each.layers.set(CLOSE);
  const to = new Vector3(), out = new Vector3(), pose = (it, seconds) => {
    const { one, bones, arm, body } = it, tall = one.tall ?? 1, fx = Math.sin(one.turn), fz = Math.cos(one.turn), point = (ahead, side, y) => to.set(one.x + fx * ahead + fz * side, y, one.z + fz * ahead - fx * side);   // (side: to one's own left)
    if (one.does === "hammer") {
      const t = ((seconds + one.n) * 0.85) % 1, up = t < 0.62 ? soft(t / 0.62) : 1 - soft((t - 0.62) / 0.13), lift = Math.max(0, up); body.updateWorldMatrix(true, true); bones.spine?.rotateX(0.16 - 0.10 * lift);
      reach(arm.R, point(0.22 - 0.06 * lift, -0.20 - 0.06 * lift, (1.06 + 0.50 * lift) * tall), out.set(fx * -0.3 - fz * 0.8, -0.5, fz * -0.3 + fx * 0.8)); reach(arm.L, point(0.46, 0.16, 1.07 * tall), out.set(fz * 0.8, -0.6, -fx * 0.8));
      // (The hammer lies across the hand and turns with the blow.)
      bones.handR.getWorldQuaternion(q).invert(); const lean = -1.35 + 1.25 * lift; d.set(fx * Math.cos(lean * 0.9 + 1.2), Math.sin(lean * 0.9 + 1.2), fz * Math.cos(lean * 0.9 + 1.2)); one.tool.quaternion.copy(q).multiply(r.setFromUnitVectors(UP, d.normalize()).multiply(new Quaternion().setFromAxisAngle(UP, one.turn))); one.tool.scale.setScalar(1 / tall);
    } else if (one.does === "lean") { bones.spine?.rotateX(0.14); for (const [side, each] of [[1, arm.L], [-1, arm.R]]) reach(each, point(0.46, 0.25 * side, (one.rail ?? 1.06) + 0.05), out.set(fz * side * 0.9, -0.5, -fx * side * 0.9)); }
    if (one.seen > 0.01 && bones.head) { const k = one.seen * one.head; for (const [bone, much] of [[bones.neck, 0.4], [bones.head, 0.6]]) { if (!bone) continue; bone.updateWorldMatrix(true, false); bone.getWorldQuaternion(r).premultiply(q.setFromAxisAngle(UP, k * much)); bone.parent.getWorldQuaternion(q).invert(); bone.quaternion.copy(q.multiply(r)); } }
  };
  let time = 0;
  return {
    group, walks, clear: walks.clear,
    /** What the street looks like from its three spots, for them to shine in (street.js `around` must have looked). */
    shine() { const cubes = made.seen?.(); if (!cubes) return; for (const m of looks) { m.envMap = cubes[0]; m.needsUpdate = true; } },
    step(dt, him = null, eye = him) {
      if (gone) return; time += dt; walks.step(dt, him);
      for (const it of all) {
        const { one, body, mixer, acts, fine, plain, spot } = it, k = acts.walk ? Math.min(1, one.pace / one.speed) : 0; if (acts.walk) { acts.walk.setEffectiveWeight(k); acts.walk.setEffectiveTimeScale(Math.max(0.35, k)); acts.still.setEffectiveWeight(1 - k); } mixer.update(dt); body.position.set(one.x, 0, one.z); body.rotation.y = one.turn; pose(it, time);
        const near = !eye || Math.hypot(eye.x - one.x, eye.z - one.z) < FINE; if (it.near !== near) { it.near = near; for (const each of fine) each.visible = near; for (const each of plain) each.layers.set(near ? MIRRORED : 0); } spot.position.set(one.x, 0.014, one.z);
      }
    },
    dispose() { gone = true; made.scene.remove(group); for (const one of held) one.dispose(); for (const { scene } of Object.values(files)) scene.traverse((each) => { each.geometry?.dispose(); }); for (const m of looks) { for (const key of ["map", "roughnessMap", "metalnessMap", "normalMap", "emissiveMap"]) m[key]?.dispose(); m.dispose(); } },
  };
};
