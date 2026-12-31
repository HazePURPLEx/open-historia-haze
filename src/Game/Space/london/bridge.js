/*! Open Historia — London: midnight on London Bridge © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Who stands there, what they hold, the show over the river, and the ring. bridge.py shapes the place: x to the south along the bridge, -z ahead, down the river.
import { BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, Group, LatheGeometry, Matrix3, Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, SRGBColorSpace, SphereGeometry, TorusGeometry, Vector2, Vector3 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { goes, hand } from "../arms/gait.js";
import { ARM, CL, CS, CT, FING, FY, FZ, HY, LEAN, LEG, LIFT, NK, NN, NT, TILT } from "../../../SceneMaker/js/move/rig.js";
import { MADE } from "./look.js";
import { createPlace, solidOf } from "./place.js";
import { createFireworks, createSky } from "./sky.js";
import { createRiver } from "./water.js";
import { createBeads, createRain, createSplashes } from "./rain.js";
import { createFolk, wetted } from "./folk.js";
import { BLUE, GOLD, createBolts } from "./bolts.js";

const lin = (hex) => [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
/** Everything opaque in `all` as one shape: one call instead of twenty. */
const oneOf = (all, solid) => {
  const rows = [], n = new Vector3(), turn = new Matrix3(); all.updateMatrixWorld(true); all.traverse((mesh) => { if (mesh.material !== solid) return; const g = mesh.geometry.clone(), way = g.attributes.way; turn.getNormalMatrix(mesh.matrixWorld); g.attributes.position.applyMatrix4(mesh.matrixWorld); for (let i = 0; i < way.count; i += 1) { n.fromBufferAttribute(way, i).applyMatrix3(turn).normalize(); way.setXYZ(i, n.x, n.y, n.z); } rows.push([mesh, g]); });
  for (const [mesh] of rows) mesh.removeFromParent(); all.add(new Mesh(mergeGeometries(rows.map(([, g]) => g)), solid)); return all;
};
/** An umbrella over (0, 0, 0): eight ribs, cloth that sags between them, a steel shaft; the hand is at its foot. */
const umbrella = (solid, { colour = "#0d0e11", wide = .54, up = .64 }) => {
  const P = [], N = [], T = [], U = [], ROUND = 64, RINGS = 9, at = (i, j) => { const a = (j / ROUND) * Math.PI * 2, k = i / RINGS, sag = Math.abs(Math.sin(a * 4)), r = wide * Math.sin(k * 1.32) / Math.sin(1.32) * (1 - .075 * sag * k * k), y = wide * .36 * (Math.cos(k * 1.32) - Math.cos(1.32)) / (1 - Math.cos(1.32)) - sag * .022 * Math.sin(k * 3.1) - .012 * k ** 6; return new Vector3(Math.cos(a) * r, y + up, Math.sin(a) * r); };
  for (let i = 0; i <= RINGS; i += 1) for (let j = 0; j <= ROUND; j += 1) { const p = at(i, j), a = at(Math.min(RINGS, i + .2), j).sub(at(Math.max(0, i - .2), j)), b = at(Math.max(i, .3), j + .3).sub(at(Math.max(i, .3), j - .3)), n = b.cross(a).normalize(); if (n.y < 0) n.negate(); P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); U.push((j / ROUND) * 3, i / RINGS); if (i < RINGS && j < ROUND) { const c = i * (ROUND + 1) + j; T.push(c, c + 1, c + ROUND + 1, c + 1, c + ROUND + 2, c + ROUND + 1); } }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(P), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(N), 3)); g.setAttribute("uv", new BufferAttribute(new Float32Array(U), 2)); g.setIndex(T); const all = new Group(), put = (shape, how) => all.add(new Mesh(solidOf(shape, how), solid)), steel = { dye: [.55, .56, .58], mat: MADE.METAL, rough: .25 };
  put(g, { dye: lin(colour), mat: MADE.CLOTH, rough: .5 }); put(new CylinderGeometry(.0048, .0048, up + .22 + wide * .30, 8).translate(0, (up + wide * .30) / 2 - .03, 0), steel); put(new CylinderGeometry(.014, .012, .11, 12).translate(0, -.03, 0), { dye: [.02, .02, .02], rough: .4 });
  for (let n = 0; n < 8; n += 1) { const a = (n / 8) * Math.PI * 2, mid = at(RINGS * .55, (n / 8) * ROUND), low = new Vector3(0, up - .10, 0), way = mid.clone().sub(low), rod = new CylinderGeometry(.0018, .0018, way.length(), 5); rod.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), way.clone().normalize())).translate(...low.clone().add(mid).multiplyScalar(.5).toArray()); put(rod, steel); const end = at(RINGS, (n / 8) * ROUND); put(new CylinderGeometry(.0035, .0035, .03, 6).rotateZ(Math.PI / 2).rotateY(-a).translate(end.x, end.y, end.z), steel); } return oneOf(all, solid);
};
/** A paper hat: a cone with a band, spots of foil and a tuft. */
const partyHat = (solid, colour) => {
  const all = new Group(), cone = new CylinderGeometry(.004, .058, .165, 40, 1, true).translate(0, .0825, 0), foil = [.85, .72, .35]; all.add(new Mesh(solidOf(cone, { dye: lin(colour), mat: MADE.PAINT, rough: .30 }), solid), new Mesh(solidOf(new CylinderGeometry(.0535, .0590, .014, 40, 1, true).translate(0, .007, 0), { dye: foil, mat: MADE.METAL, rough: .3 }), solid), new Mesh(solidOf(new SphereGeometry(.013, 12, 10).translate(0, .166, 0), { dye: foil, mat: MADE.METAL, rough: .5 }), solid));
  for (let n = 0; n < 16; n += 1) { const a = n * 2.4, y = .026 + .118 * ((n + .5) / 16), r = .058 - .054 * (y / .165), dot = new Mesh(solidOf(new CylinderGeometry(.0052, .0052, .0012, 12).rotateX(Math.PI / 2), { dye: foil, mat: MADE.METAL, rough: .25 }), solid); dot.position.set(Math.sin(a) * r, y, Math.cos(a) * r); dot.rotation.set(-.33, a, 0, "YXZ"); all.add(dot); } return oneOf(all, solid);
};
// What its screen shows: the fireworks over the river, as a telephone sees them.
let filmed = null; const film_ = () => {
  if (filmed) return filmed; let seed = 4; const go = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }, c = document.createElement("canvas"); c.width = 264; c.height = 544; const g = c.getContext("2d"), dark = g.createLinearGradient(0, 0, 0, 544); dark.addColorStop(0, "#0b0e1a"); dark.addColorStop(.62, "#3a2a30"); dark.addColorStop(.66, "#0c0d12"); dark.addColorStop(1, "#15161c"); g.fillStyle = dark; g.fillRect(0, 0, 264, 544); g.globalCompositeOperation = "lighter";
  for (const [x, y, r, hue] of [[96, 150, 88, "255,150,50"], [190, 230, 60, "255,50,70"], [60, 290, 44, "80,230,130"], [200, 90, 52, "150,190,255"]]) { const glow = g.createRadialGradient(x, y, 0, x, y, r * 1.3); glow.addColorStop(0, `rgba(${hue},.55)`); glow.addColorStop(1, `rgba(${hue},0)`); g.fillStyle = glow; g.fillRect(0, 0, 264, 544); for (let n = 0; n < 90; n += 1) { const a = go() * 6.283, l = r * (.7 + .3 * go()); g.strokeStyle = `rgba(${hue},.8)`; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + Math.cos(a) * l * .3, y + Math.sin(a) * l * .3); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l + 5); g.stroke(); } g.fillStyle = `rgba(${hue},.22)`; for (let n = 0; n < 16; n += 1) g.fillRect(x - 14 - go() * 10, 366 + n * 9, 28 + go() * 20, 3); }
  g.globalCompositeOperation = "source-over"; g.fillStyle = "#c9cdd6"; for (const x of [96, 160]) g.fillRect(x, 322, 12, 34); g.fillRect(96, 330, 76, 3); for (let n = 0; n < 40; n += 1) { g.fillStyle = go() < .5 ? "#e8b36a" : "#55483c"; g.fillRect(go() * 264, 344 + go() * 10, 3, 3); }
  g.fillStyle = "rgba(0,0,0,.45)"; g.fillRect(0, 468, 264, 76); g.strokeStyle = "#fff"; g.lineWidth = 4; g.beginPath(); g.arc(132, 506, 25, 0, 7); g.stroke(); g.fillStyle = "#e8322a"; g.fillRect(122, 496, 20, 20); g.beginPath(); g.arc(104, 22, 5, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "18px sans-serif"; g.fillText("00:07", 114, 28); filmed = new CanvasTexture(c); filmed.colorSpace = SRGBColorSpace; filmed.anisotropy = 4; return filmed;
};
const phone = (solid, all_) => { const all = new Group(), screen = new MeshBasicMaterial({ map: film_(), color: new Color(1.5, 1.5, 1.6) }); wetted(screen, all_, { value: 0 }); all.add(new Mesh(solidOf(new BoxGeometry(.074, .150, .008), { dye: [.01, .01, .012], rough: .2 }), solid), new Mesh(new PlaneGeometry(.066, .136).translate(0, 0, .0046), screen)); return all; };

// How they stand. (hand: out, up, forward, in lengths of the arm from the shoulder. `head`: [turned, up, tipped], `lean`, `twist`: degrees.)
const LEFT = 0, D = Math.PI / 180, fingers = (x, k, all) => all.forEach((v, n) => { x[ARM[k] + FING + n] = v; });
const base = (x, view, o = {}) => { const { row } = view; goes(x, { speed: 0, step: 0, seconds: (row.luck ?? .3) * 40 + (view.lives || 0), luck: row.luck ?? .3, gasps: 0, ...row.walks, ...o }, view); if (row.head) { x[NT] = row.head[0] * D; x[NN] = -row.head[1] * D; x[NK] = (row.head[2] || 0) * D; } if (row.lean) x[LEAN] += row.lean * D; if (row.twist) x[CT] += row.twist * D; if (row.tilt) { x[TILT] += row.tilt * D; x[CS] -= row.tilt * .8 * D; } };
const jumps = (x, up, one = .5) => { x[HY] += up; LEG.forEach((l, k) => { x[l + FY] += up * (k ? one : 1); x[l + FZ] -= k ? .22 : .10; x[l + LIFT] = (k ? 58 : 30) * D; }); };
const ARMS = {
  hangs: null,
  high: (x, k) => hand(x, k, [.42, .60, .22], { elbow: 14, bend: -8, palm: 50, shape: "open" }),
  fist: (x, k) => hand(x, k, [.34, .62, .30], { elbow: 10, bend: 0, palm: 60, shape: "fist" }),
  wide: (x, k) => hand(x, k, [.70, .40, .22], { elbow: 40, bend: -14, palm: 40, shape: "open" }),
  sky: (x, k) => hand(x, k, [.14, .52, .72], { elbow: 14, bend: 0, palm: 0, shape: "point" }),
  phone: (x, k) => hand(x, k, [.04, .44, .62], { elbow: 24, bend: -10, palm: 10, shape: "hold" }),
  over: (x, k) => hand(x, k, [.80, .14, -.02], { elbow: 30, bend: 26, palm: 0, shape: "relaxed" }),
  behind: (x, k) => hand(x, k, [.62, -.36, -.30], { elbow: 20, bend: 10, palm: 0, shape: "relaxed" }),
  cup: (x, k) => hand(x, k, [.04, .10, .62], { elbow: 24, bend: 0, palm: 10, shape: "hold" }),
  toast: (x, k) => hand(x, k, [.24, .58, .50], { elbow: 24, bend: 0, palm: 10, shape: "hold" }),
  shaft: (x, k) => hand(x, k, [-.10, -.22, .34], { elbow: 14, bend: 10, palm: 10, shape: "fist" }),
  spark: (x, k) => hand(x, k, [.34, .50, .48], { elbow: 24, bend: 0, palm: 20, shape: "fist" }),
  waist: (x, k) => hand(x, k, [k ? -.34 : -.28, k ? -.32 : -.20, .50], { elbow: 40, bend: 24, palm: 10, shape: "flat" }),
  neck: (x, k) => hand(x, k, [-.30, k ? .14 : .22, .54], { elbow: 54, bend: 24, palm: 10, shape: "flat" }),
  mouth: (x, k) => hand(x, k, [-.22, .30, .28], { elbow: 40, bend: 6, palm: 40, shape: "flat" }),
  bottle: (x, k) => hand(x, k, k ? [-.10, .10, .62] : [-.18, -.06, .56], { elbow: 30, bend: 0, palm: 20, shape: "fist" }),
  pocket: (x, k) => hand(x, k, [.14, -.66, .16], { elbow: 30, bend: 6, palm: 0, shape: "curled" }),
  chest: (x, k) => hand(x, k, [-.20, -.18, .40], { elbow: 30, bend: 6, palm: 0, shape: "relaxed" }),
  offers: (x, k) => hand(x, k, [.16, -.34, .62], { elbow: 28, bend: -16, palm: 120, shape: "open" }),
  // The other hand, open, for what wakes in it.
  lifts: (x, k, row) => { hand(x, k, row.reach2 ?? [.02, .10, .74], { elbow: 30, bend: -16, palm: 120, shape: "open" }); },
  // His own hand before him, its back to his eyes: he looks at the ring.
  mine: (x, k, row) => { hand(x, k, row.reach ?? [-.17, .30, .76], { elbow: row.elbow ?? 24, bend: row.bend ?? -6, palm: row.palm ?? 74, shape: "relaxed" }); fingers(x, k, row.shape ?? [13, 19, .16, 4.5, -58]); },
};
/** `arms`: [left, right] of the words above. */
export const posed = (x, view) => { const { row } = view; base(x, view); (row.arms || []).forEach((word, k) => ARMS[word]?.(x, k, row)); if (row.jump) jumps(x, row.jump); if (row.bends) { x[CL] += row.bends * D; x[LEAN] += row.bends * .5 * D; } };

/** What somebody holds: an umbrella, a telephone, a glass; into `held`. */
export const handed = ({ folk, held, solid, clear, all, go }) => {
  const up = new Vector3(0, 1, 0), hold = (thing, at, lean = [0, 1, 0]) => { thing.position.set(...at); thing.quaternion.setFromUnitVectors(up, new Vector3(...lean).normalize()); held.add(thing); };
  const middle = (view, k, name = "finger3-1") => new Vector3(...folk.where(view, `${name}.${k ? "R" : "L"}`));
  const flute = new LatheGeometry([[0, 0], [.030, 0], [.031, .002], [.006, .008], [.0042, .02], [.0042, .075], [.012, .092], [.021, .125], [.0235, .16], [.0215, .205], [.0205, .205], [.0222, .16], [.019, .125], [.0, .094]].map(([r, y]) => new Vector2(r, y)), 32), wine = new CylinderGeometry(.0216, .016, .055, 28).translate(0, .147, 0);
  for (const view of folk.people) for (let k = 0; k < 2; k += 1) {
    const { row } = view, word = row.arms?.[k], t = row.turn || 0; if (word === "shaft" && row.umbrella) { const [aside, back] = row.umbrella.lean ?? [0, .3]; /* (It leans back over whoever holds it.) */ const one = umbrella(solid, row.umbrella); one.userData.stays = true; hold(one, middle(view, k).toArray(), [Math.cos(t) * aside - Math.sin(t) * back, 1, -Math.sin(t) * aside - Math.cos(t) * back]); folk.carries(view, k ? "finger3-1.R" : "finger3-1.L", one); }
    if (word === "phone") { const a = middle(view, k, "finger3-2"), one = phone(solid, all); one.position.copy(a).add(new Vector3(Math.sin(t) * -.012, .055, Math.cos(t) * -.012)); one.rotation.set(-.30, t + Math.PI, 0, "YXZ"); held.add(one); folk.carries(view, k ? "finger3-1.R" : "finger3-1.L", one); }
    if (word === "cup" || word === "toast") { const one = new Group(), a = middle(view, k); one.add(new Mesh(solidOf(flute, { dye: [.9, .95, .95], mat: MADE.GLASS, rough: .05, wet: 0 }), clear), new Mesh(solidOf(wine, { dye: [.60, .40, .12], mat: MADE.GLASS, rough: .06 }), solid)); one.position.copy(a).add(new Vector3(Math.sin(t) * .02, -.075, Math.cos(t) * .02)); one.rotation.set((go() - .5) * .3, 0, (go() - .5) * .3); held.add(one); folk.carries(view, k ? "finger3-1.R" : "finger3-1.L", one); }
  }
  for (const view of folk.people) if (view.row.party) { const e = view.person.bones.head.matrixWorld.elements, out = new Vector3(e[4], e[5], e[6]).normalize(), a = view.row.turn || 0, one = partyHat(solid, view.row.party); hold(one, new Vector3(e[12], e[13], e[14]).addScaledVector(out, .178).add(new Vector3(Math.sin(a) * .012, 0, Math.cos(a) * .012)).toArray(), [out.x + .10 * Math.cos(a), out.y, out.z - .10 * Math.sin(a)]); one.userData.stays = true; folk.carries(view, "head", one, false); }
  return { up, hold, middle };
};

/** Sparklers: the wire, its hot end, the sparks round it, and the light it throws. `time`: the uniforms of the fireworks, whose clock it follows. */
export const lights = ({ folk, all, scene, held, solid, small, hold, middle, time }) => {
  const lit = [];
  for (const view of folk.people) {
    const { row } = view;
    const k = row.arms?.indexOf("spark") ?? -1; if (k >= 0) {
      const a = middle(view, k, "finger2-2"), way = new Vector3(-.12, .95, .2).normalize(), rod = new Mesh(solidOf(new CylinderGeometry(.0012, .0012, .24, 6).translate(0, .10, 0), { dye: [.3, .3, .3], mat: MADE.METAL, rough: .5 }), solid); hold(rod, a.toArray(), way.toArray()); const tip = a.clone().addScaledVector(way, .20), hot = new Mesh(solidOf(new SphereGeometry(.0055, 10, 8), { mat: MADE.GLOW, glow: [160, 120, 70] }), solid); hot.position.copy(tip); held.add(hot);
      const sparks = createFireworks(all, [0, .09, .17, .22].map((born) => ({ at: tip.toArray(), hue: "#ffb457", tip: "#fff4d8", born: 1.84 + born, many: 80, fast: 2.6 - born * 3, life: .42, tail: .045, wide: .0017, kind: "small", drop: .5 }))); sparks.sparks.material.uniforms.bright.value = 4; sparks.uniforms.show = time.show; sparks.uniforms.high = time.high; sparks.sparks.material.uniforms.show = time.show; sparks.sparks.material.uniforms.high = time.high; scene.add(sparks.sparks); lit.push(sparks.sparks); small.push({ at: tip.toArray(), power: .55, hue: [1, .74, .42] });
    }
  }
  return lit;
};

/** Points on somebody's coat, hands and head between two heights, each with the way out of him. */
const covered = (folk, view, low, high) => { const found = [], p = new Vector3(), [x, , z] = folk.where(view, "spine02"); view.person.root.traverse((mesh) => { if (!mesh.isSkinnedMesh || !mesh.visible) return; const { count } = mesh.geometry.attributes.position; for (let i = Math.floor(count / 90); i < count; i += Math.ceil(count / 45)) { mesh.getVertexPosition(i, p); if (p.y > low && p.y < high) found.push([p.clone(), new Vector3(p.x - x, .15, p.z - z).normalize()]); } }); return found; };

/** `rows`: who stands there; `me`: { x, z, turn }, his own body; `show`: the seconds of the fireworks that have gone by. */
export const createBridge = async ({ renderer, base: from, people: assets, rows, bursts, me = null, many = 26000, less = null }) => {
  const place = await createPlace({ renderer, base: from, file: "bridge.bin" }), { scene, all, solid, say, unseen } = place, sky = createSky(all), river = createRiver(all, say.river), show = createFireworks(all, bursts), rain = createRain(all, { many, ground: say.plane }); scene.add(sky, river, show.sparks, show.smoke, rain.drops); unseen.ground.push(river, rain.drops); unseen.river.push(river, rain.drops); unseen.round.push(rain.drops);
  let seed = 21; const go = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }, spots = []; for (let n = 0; n < 700; n += 1) { const a = go() * 6.283, r = 8.5 * Math.sqrt(go()), x = (me?.x ?? 0) + Math.cos(a) * r, z = (me?.z ?? -11) + Math.sin(a) * r; if (z > -15.75 && z < -10.05) spots.push([x, say.plane + .002, z]); else if (z < -15.8 && z > -16.2) spots.push([x, .885, z]); } const splashes = createSplashes(all, spots); scene.add(splashes.mesh); unseen.river.push(splashes.mesh); unseen.round.push(splashes.mesh);
  // (What hangs under the rail, and what stands on the stone.)
  const hang = []; for (let x = -9; x < 9; x += .018 + .07 * go() ** 2) { hang.push([(me?.x ?? 0) + x, 1.17 - .052 - .003, -16 + (go() - .5) * .012, .0022 + .0030 * go()]); if (go() < .3) hang.push([(me?.x ?? 0) + x, .795, -15.779, .002 + .0022 * go()]); } const beads = createBeads(all, hang); scene.add(beads); unseen.ground.push(beads); unseen.river.push(beads); unseen.round.push(beads);
  const folk = createFolk({ scene, base: assets, all, ground: say.plane, less }), held = new Group(); scene.add(held); await folk.fill([...rows.map((row) => ({ ...row, pose: posed })), ...(me ? [{ ...me, arms: ["mine", me.other ?? null], ownHand: true, pose: posed }] : [])]);
  unseen.river.push(held, ...folk.people.map((view) => view.group)); /* (The parapet hides them from the river.) */
  const { up, hold, middle } = handed({ folk, held, solid, clear: place.clear, all, go });
  // A bottle that has just been opened, and what comes out of it; a sparkler. Both hang in the air when time stops.
  const fine = []; for (const view of folk.people) {
    const { row } = view; if (row.arms?.[1] === "bottle") {
      const a = new Vector3(...folk.where(view, "finger3-1.R")), b = new Vector3(...folk.where(view, "finger3-1.L")), t = view.group.rotation.y, way = new Vector3(Math.sin(t) * .62, .78, Math.cos(t) * .62).normalize(), one = new Group(), P = [[0, 0], [.040, 0], [.044, .006], [.044, .165], [.041, .19], [.030, .222], [.018, .245], [.0148, .262], [.0148, .30], [.0168, .302], [.0168, .312], [.0140, .315], [.0095, .315]].map(([r, y]) => new Vector2(r, y)); one.add(new Mesh(solidOf(new LatheGeometry(P, 40), { dye: [.010, .030, .012], mat: MADE.GLASS, rough: .08 }), solid), new Mesh(solidOf(new CylinderGeometry(.0156, .0187, .062, 32, 1, true).translate(0, .272, 0), { dye: [.75, .56, .22], mat: MADE.METAL, rough: .32 }), solid), new Mesh(solidOf(new CylinderGeometry(.0447, .0447, .085, 40, 1, true).translate(0, .10, 0), { dye: [.62, .58, .48], mat: MADE.PAINT, rough: .55 }), solid)); one.quaternion.setFromUnitVectors(up, way); one.position.copy(a).lerp(b, .5).addScaledVector(way, -.10); held.add(one);
      const mouth = one.position.clone().addScaledVector(way, .315); for (let n = 0; n < 1500; n += 1) { const late = go() ** 1.3 * .42, speed = 4.2 * (.72 + .28 * go()), off = new Vector3(go() - .5, go() - .5, go() - .5).multiplyScalar(1.1 * (.3 + late * 2)), p = mouth.clone().addScaledVector(way, speed * late).addScaledVector(off, late); p.y -= 4.9 * late * late; fine.push([p.x, p.y, p.z, (.0011 + .0042 * go() ** 3) * (late < .06 ? 1.7 : 1)]); }
      const cork = new Mesh(solidOf(new CylinderGeometry(.012, .0095, .034, 16), { dye: [.52, .36, .20], rough: .8 }), solid); cork.position.copy(mouth).addScaledVector(way, 1.75).add(new Vector3(.05, -.16, .02)); cork.rotation.set(1.1, .3, .7); held.add(cork);
    }
  }
  /* (What is there only once time stands still: sparks, and what flies out of the bottle.) */ const hangs = lights({ folk, all, scene, held, solid, small: place.small, hold, middle, time: show.uniforms });
  if (fine.length) { const spray = createBeads(all, fine, 16); scene.add(spray); hangs.push(spray); unseen.ground.push(spray); unseen.river.push(spray); unseen.round.push(spray); }
  let ring = null, mine = null; if (me) {
    const own = folk.people.at(-1); own.person.takeOff({ bones: new Set(["head"]), head: null, body: null }); await own.person.settled; for (let n = 0; n < 3; n += 1) folk.step(1 / 30, 0); unseen.round.push(own.group);
    const f = folk.finger(own, "finger4-1.L"); const R = f.r * 1.04; ring = new Group(); ring.add(new Mesh(solidOf(new TorusGeometry(R + .0010, .0017, 18, 72).scale(1, 1, 1.9), { dye: [.62, .63, .66], mat: MADE.METAL, rough: .16, wet: .2 }), solid), new Mesh(solidOf(new TorusGeometry(R + .0026, .0005, 10, 72), { mat: MADE.GLOW, glow: [1.2, 9, 22] }), solid)); ring.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), f.way); ring.position.copy(f.at);
    // The way of lit drops that rises from it: close and small at the ring, then wider and slower, up into the rain.
    const t = own.group.rotation.y, ahead = new Vector3(Math.sin(t), 0, Math.cos(t)), aside = new Vector3(Math.cos(t), 0, -Math.sin(t)), lit = []; for (let n = 0; n < 5200; n += 1) { const k = go() ** 1.15, wide = .013 + .34 * k ** 1.15, a = k * 7.5 + go() * 6.283, r = wide * Math.sqrt(go()), p = f.at.clone().addScaledVector(ahead, .01 + 1.7 * k).addScaledVector(up, .018 + 1.05 * k ** .85 + Math.sin(a) * r).addScaledVector(aside, -.42 * k * k + .10 * Math.sin(k * 6) + Math.cos(a) * r); lit.push([p.x, p.y, p.z, (.00020 + .00125 * go() ** 5) * (.55 + 1.6 * k)]); } const way = createBeads(all, lit, 12, .8), round = new Group(), finger = own.person.bones["finger4-1.L"]; round.add(way); scene.add(round, ring); unseen.ground.push(way); unseen.round.push(way, ring);
    // (He can stand elsewhere, and lift his hand: the ring stays on its finger, the drops come with him.)
    ring.updateMatrix(); const on = finger.matrixWorld.clone().invert().multiply(ring.matrix), up_ = own.row.reach ?? [-.17, .30, .76], first = { x: own.group.position.x, z: own.group.position.z }; ring.matrixAutoUpdate = false;
    mine = { own, way, /** `lifted`: 0 the hand hangs before his chest, 1 it is before his eyes. */ stand(x, z, turn, lifted = 1) {
      own.group.position.x = x; own.group.position.z = z; own.group.rotation.y = turn; own.row.reach = [-.05, -.62, .42].map((v, n) => v + (up_[n] - v) * lifted); folk.step(1 / 60, 0, [own]); ring.matrix.copy(finger.matrixWorld).multiply(on); ring.matrixWorldNeedsUpdate = true; ring.position.setFromMatrixPosition(ring.matrix);
      const by = turn - t, c = Math.cos(by), s = Math.sin(by); round.rotation.y = by; round.position.set(x - (first.x * c + first.z * s), 0, z - (-first.x * s + first.z * c));
    } };
  }
  // The lightning that wakes in him: what it leaps to hangs round him already, and comes with him.
  let bolts = null; if (me) {
    const own = folk.people.at(-1), first = [own.group.position.x, own.group.position.z], hung = [], drops = []; for (let n = 0; n < 150; n += 1) { const a = go() * 6.283, r = .45 + 3.3 * Math.sqrt(go()), p = new Vector3(first[0] + Math.cos(a) * r, say.plane + .35 + 2.5 * go(), first[1] + Math.sin(a) * r); if (p.z < -15.9) continue; drops.push(p); hung.push([p.x, p.y, p.z, .0030 + .0028 * go()]); }
    const seen = createBeads(all, hung, 12), many = createBolts(all, { people: folk.people.filter((view) => view !== own && !view.row.light).map((view) => [view.group.position.x, view.group.position.z]), stone: say.plane }), hands = ["finger3-1.L", "finger3-1.R"], lit = [GOLD, BLUE].map((hue) => ({ at: [0, -9, 0], power: 0, hue: hue === GOLD ? [1, .66, .26] : [.30, .52, 1], strong: true })); scene.add(seen, many.mesh); unseen.round.push(seen, many.mesh); seen.visible = many.mesh.visible = false; let skin = null;
    bolts = { /** `much` 0 to 1, `beat`: which moment of it. */ charge(beat, much) {
      seen.visible = many.mesh.visible = much > 0; if (!place.small.includes(lit[0])) place.small.push(...lit); const dx = own.group.position.x - first[0], dz = own.group.position.z - first[1]; seen.position.set(dx, 0, dz); skin ??= covered(folk, own, say.plane + .75, say.plane + 1.62); const at = hands.map((name) => new Vector3(...folk.where(own, name))); many.strikes(beat, much, { hands: at, drops: drops.map((p) => p.clone().add(new Vector3(dx, 0, dz))), skin });
      lit.forEach((one, n) => { const near = many.touched.filter(([, hue]) => hue === (n ? BLUE : GOLD)).slice(0, 3).map(([p]) => p), p = near.reduce((a, b) => a.add(b), at[n].clone()).divideScalar(near.length + 1); one.at = p.toArray(); one.power = (n ? .95 : .70) * much * (.75 + .5 * Math.abs(Math.sin(beat * 12.9))); });
    }, forget() { skin = null; } };
  }
  // Whoever is made of light has it running over him.
  const shining = folk.people.filter((view) => view.row.light).map((view) => { const many = createBolts(all, { stone: -99 }); scene.add(many.mesh); unseen.round.push(many.mesh, view.group); return { view, many, skin: covered(folk, view, say.plane + .08, say.plane + 1.9), hands: ["finger3-1.L", "finger3-1.R"].map((name) => new Vector3(...folk.where(view, name))) }; }), crackle = (beat, much = 1) => shining.forEach(({ many, skin, hands }, n) => many.strikes(beat * 3 + n, much * .8, { hands, drops: [], skin })); crackle(1);
  /* (Where his own eyes are.) */ const eyes = () => { const own = folk.people.at(-1), [x, y, z] = folk.where(own, "head"), a = own.group.rotation.y; return [x + Math.sin(a) * .10, y + .085, z + Math.cos(a) * .10]; };
  return { ...place, eyes, folk, held, hangs, ring, mine, bolts, crackle, rain, splashes, fireworks: show, /** 1: it rains and everything goes on; 0: time stands still. */ flows(v) { rain.uniforms.fall.value = v; splashes.uniforms.fall.value = v; all.stands.value = 1 - v; } , size(w, h) { place.size(w, h); show.uniforms.high.value = rain.uniforms.high.value = h; } };
};
