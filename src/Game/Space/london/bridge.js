/*! Open Historia — London: midnight on London Bridge © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Who stands there, what they hold, the show over the river, and the ring. bridge.py shapes the place: x to the south along the bridge, -z ahead, down the river.
import { BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, Group, Matrix4, Mesh, Quaternion, TorusGeometry, Vector3 } from "three";
import { goes, hand } from "../arms/gait.js";
import { MADE } from "./look.js";
import { createPlace, solidOf } from "./place.js";
import { createFireworks, createSky } from "./sky.js";
import { createRiver } from "./water.js";
import { createBeads, createRain, createSplashes } from "./rain.js";
import { createFolk } from "./folk.js";

const lin = (hex) => [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
/** An umbrella over (0, 0, 0): eight ribs, cloth that sags between them, a steel shaft; the hand is at its foot. */
const umbrella = (solid, { colour = "#0d0e11", wide = .54, up = .82 }) => {
  const P = [], N = [], T = [], U = [], ROUND = 64, RINGS = 9, at = (i, j) => { const a = (j / ROUND) * Math.PI * 2, k = i / RINGS, sag = Math.abs(Math.sin(a * 4)), r = wide * Math.sin(k * 1.32) / Math.sin(1.32) * (1 - .075 * sag * k * k), y = wide * .36 * (Math.cos(k * 1.32) - Math.cos(1.32)) / (1 - Math.cos(1.32)) - sag * .022 * Math.sin(k * 3.1) - .012 * k ** 6; return new Vector3(Math.cos(a) * r, y + up, Math.sin(a) * r); };
  for (let i = 0; i <= RINGS; i += 1) for (let j = 0; j <= ROUND; j += 1) { const p = at(i, j), a = at(Math.min(RINGS, i + .2), j).sub(at(Math.max(0, i - .2), j)), b = at(Math.max(i, .3), j + .3).sub(at(Math.max(i, .3), j - .3)), n = b.cross(a).normalize(); if (n.y < 0) n.negate(); P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); U.push((j / ROUND) * 3, i / RINGS); if (i < RINGS && j < ROUND) { const c = i * (ROUND + 1) + j; T.push(c, c + 1, c + ROUND + 1, c + 1, c + ROUND + 2, c + ROUND + 1); } }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(P), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(N), 3)); g.setAttribute("uv", new BufferAttribute(new Float32Array(U), 2)); g.setIndex(T); const all = new Group(), put = (shape, how) => all.add(new Mesh(solidOf(shape, how), solid)), steel = { dye: [.55, .56, .58], mat: MADE.METAL, rough: .25 };
  put(g, { dye: lin(colour), mat: MADE.CLOTH, rough: .5 }); put(new CylinderGeometry(.0048, .0048, up + .22 + wide * .30, 8).translate(0, (up + wide * .30) / 2 - .03, 0), steel); put(new CylinderGeometry(.014, .012, .11, 12).translate(0, -.03, 0), { dye: [.02, .02, .02], rough: .4 });
  for (let n = 0; n < 8; n += 1) { const a = (n / 8) * Math.PI * 2, mid = at(RINGS * .55, (n / 8) * ROUND), low = new Vector3(0, up - .10, 0), way = mid.clone().sub(low), rod = new CylinderGeometry(.0018, .0018, way.length(), 5); rod.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), way.clone().normalize())).translate(...low.clone().add(mid).multiplyScalar(.5).toArray()); put(rod, steel); const end = at(RINGS, (n / 8) * ROUND); put(new CylinderGeometry(.0035, .0035, .03, 6).rotateZ(Math.PI / 2).rotateY(-a).translate(end.x, end.y, end.z), steel); } return all;
};
const phone = (solid) => { const all = new Group(); all.add(new Mesh(solidOf(new BoxGeometry(.074, .150, .008), { dye: [.01, .01, .012], rough: .2 }), solid), new Mesh(solidOf(new BoxGeometry(.066, .136, .001).translate(0, 0, .0046), { mat: MADE.GLOW, glow: [.55, .50, .60] }), solid)); return all; };

// How they stand. (hand: out, up, forward, in lengths of the arm from the shoulder.)
const base = (x, view, s, o = {}) => goes(x, { speed: 0, step: 0, seconds: 0, luck: view.row.luck ?? .3, gasps: 0, ...o }, view), RIGHT = 1, LEFT = 0;
export const POSES = {
  watch: (x, v, s) => { base(x, v, s); },
  cheer: (x, v, s) => { base(x, v, s); hand(x, 0, [.26, .86, .10], { elbow: 50, bend: -4, palm: 50, shape: "open" }); hand(x, 1, [.20, .92, .16], { elbow: 40, bend: -8, palm: 60, shape: "fist" }); },
  one: (x, v, s) => { base(x, v, s); hand(x, v.row.side ?? 1, [.14, .93, .18], { elbow: 30, bend: 0, palm: 40, shape: "fist" }); },
  holds: (x, v, s) => { base(x, v, s); hand(x, v.row.side ?? 1, [-.06, -.26, .44], { elbow: 14, bend: 10, palm: 10, shape: "fist" }); },
  films: (x, v, s) => { base(x, v, s); hand(x, 1, [-.10, .22, .74], { elbow: 24, bend: -12, palm: 20, shape: "hold" }); hand(x, 0, [-.16, .16, .72], { elbow: 24, bend: -12, palm: 20, shape: "hold" }); },
  leans: (x, v, s) => { base(x, v, s); hand(x, 0, [.06, -.42, .58], { elbow: 30, bend: -30, palm: 0, shape: "wrap" }); hand(x, 1, [.06, -.42, .58], { elbow: 30, bend: -30, palm: 0, shape: "wrap" }); },
  points: (x, v, s) => { base(x, v, s); hand(x, v.row.side ?? 1, [.16, .30, .90], { elbow: 10, bend: 0, palm: 0, shape: "point" }); },
  arm: (x, v, s) => { base(x, v, s); hand(x, v.row.side ?? 1, [.62, .02, .22], { elbow: 40, bend: 10, palm: 0, shape: "relaxed" }); },
  covers: (x, v, s) => { base(x, v, s); hand(x, 0, [-.10, .10, .40], { elbow: 40, bend: 10, palm: 30, shape: "flat" }); hand(x, 1, [-.10, .10, .40], { elbow: 40, bend: 10, palm: 30, shape: "flat" }); },
  // His own hand, in front of him: he looks at the ring.
  mine: (x, v, s) => { base(x, v, s); hand(x, LEFT, v.row.reach ?? [-.17, .10, .72], { elbow: v.row.elbow ?? 24, bend: v.row.bend ?? -10, palm: v.row.palm ?? 90, shape: "relaxed" }); },
};

/** `rows`: who stands there; `me`: { x, z, turn }, his own body; `show`: the seconds of the fireworks that have gone by. */
export const createBridge = async ({ renderer, base: from, people: assets, rows, bursts, me = null, many = 26000 }) => {
  const place = await createPlace({ renderer, base: from, file: "bridge.bin" }), { scene, all, solid, say, unseen } = place, sky = createSky(all), river = createRiver(all, say.river), show = createFireworks(all, bursts), rain = createRain(all, { many, ground: say.plane }); scene.add(sky, river, show.sparks, show.smoke, rain.drops); unseen.ground.push(river, rain.drops); unseen.river.push(river, rain.drops); unseen.round.push(rain.drops);
  let seed = 21; const go = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }, spots = []; for (let n = 0; n < 700; n += 1) { const a = go() * 6.283, r = 8.5 * Math.sqrt(go()), x = (me?.x ?? 0) + Math.cos(a) * r, z = (me?.z ?? -11) + Math.sin(a) * r; if (z > -15.75 && z < -10.05) spots.push([x, say.plane + .002, z]); else if (z < -15.8 && z > -16.2) spots.push([x, .885, z]); } const splashes = createSplashes(all, spots); scene.add(splashes.mesh); unseen.river.push(splashes.mesh); unseen.round.push(splashes.mesh);
  // (What hangs under the rail, and what stands on the stone.)
  const hang = []; for (let x = -9; x < 9; x += .018 + .07 * go() ** 2) { hang.push([(me?.x ?? 0) + x, 1.17 - .052 - .003, -16 + (go() - .5) * .012, .0022 + .0030 * go()]); if (go() < .3) hang.push([(me?.x ?? 0) + x, .795, -15.779, .002 + .0022 * go()]); } const beads = createBeads(all, hang); scene.add(beads); unseen.ground.push(beads); unseen.river.push(beads); unseen.round.push(beads);
  const folk = createFolk({ scene, base: assets, all, ground: say.plane }), held = new Group(); scene.add(held); await folk.fill([...rows.map((row) => ({ ...row, pose: POSES[row.does] })), ...(me ? [{ ...me, pose: POSES.mine }] : [])]);
  const up = new Vector3(0, 1, 0), hold = (thing, at, lean = [0, 1, 0]) => { thing.position.set(...at); thing.quaternion.setFromUnitVectors(up, new Vector3(...lean).normalize()); held.add(thing); };
  for (const view of folk.people) { const { row } = view, side = (row.side ?? 1) ? "R" : "L"; if (row.umbrella) { const a = folk.where(view, `finger3-1.${side}`); hold(umbrella(solid, row.umbrella), a, row.umbrella.lean); }
    if (row.does === "films") { const a = new Vector3(...folk.where(view, "finger3-2.R")), b = new Vector3(...folk.where(view, "finger3-2.L")), t = phone(solid); t.position.copy(a).add(b).multiplyScalar(.5); t.position.y += .035; t.rotation.set(-.12, row.turn + Math.PI, 0, "YXZ"); held.add(t); } }
  let ring = null; if (me) {
    const own = folk.people.at(-1); own.person.takeOff({ bones: new Set(["head"]), head: null, body: null }); await own.person.settled; for (let n = 0; n < 3; n += 1) folk.step(1 / 30, 0); unseen.round.push(own.group);
    const f = folk.finger(own, "finger4-1.L"); const R = f.r * 1.04; ring = new Group(); ring.add(new Mesh(solidOf(new TorusGeometry(R + .0010, .0017, 18, 72).scale(1, 1, 1.9), { dye: [.62, .63, .66], mat: MADE.METAL, rough: .16, wet: .2 }), solid), new Mesh(solidOf(new TorusGeometry(R + .0026, .0005, 10, 72), { mat: MADE.GLOW, glow: [1.2, 9, 22] }), solid)); ring.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), f.way); ring.position.copy(f.at); held.add(ring); unseen.round.push(ring);
  }
  /* (Where his own eyes are.) */ const eyes = () => { const own = folk.people.at(-1), [x, y, z] = folk.where(own, "head"), a = own.group.rotation.y; return [x + Math.sin(a) * .10, y + .085, z + Math.cos(a) * .10]; };
  return { ...place, eyes, folk, held, ring, rain, splashes, fireworks: show, /** 1: it rains and everything goes on; 0: time stands still. */ flows(v) { rain.uniforms.fall.value = v; splashes.uniforms.fall.value = v; all.stands.value = 1 - v; } , size(w, h) { place.size(w, h); show.uniforms.high.value = rain.uniforms.high.value = h; } };
};
void Matrix4; void RIGHT;
