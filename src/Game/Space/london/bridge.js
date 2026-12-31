/*! Open Historia — London: midnight on London Bridge © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Who stands there, what they hold, the show over the river, and the ring. bridge.py shapes the place: x to the south along the bridge, -z ahead, down the river.
import { BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, Group, LatheGeometry, Mesh, Quaternion, SphereGeometry, TorusGeometry, Vector2, Vector3 } from "three";
import { goes, hand } from "../arms/gait.js";
import { MADE } from "./look.js";
import { createPlace, solidOf } from "./place.js";
import { createFireworks, createSky } from "./sky.js";
import { createRiver } from "./water.js";
import { createBeads, createRain, createSplashes } from "./rain.js";
import { createFolk } from "./folk.js";

const lin = (hex) => [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
/** An umbrella over (0, 0, 0): eight ribs, cloth that sags between them, a steel shaft; the hand is at its foot. */
const umbrella = (solid, { colour = "#0d0e11", wide = .54, up = .64 }) => {
  const P = [], N = [], T = [], U = [], ROUND = 64, RINGS = 9, at = (i, j) => { const a = (j / ROUND) * Math.PI * 2, k = i / RINGS, sag = Math.abs(Math.sin(a * 4)), r = wide * Math.sin(k * 1.32) / Math.sin(1.32) * (1 - .075 * sag * k * k), y = wide * .36 * (Math.cos(k * 1.32) - Math.cos(1.32)) / (1 - Math.cos(1.32)) - sag * .022 * Math.sin(k * 3.1) - .012 * k ** 6; return new Vector3(Math.cos(a) * r, y + up, Math.sin(a) * r); };
  for (let i = 0; i <= RINGS; i += 1) for (let j = 0; j <= ROUND; j += 1) { const p = at(i, j), a = at(Math.min(RINGS, i + .2), j).sub(at(Math.max(0, i - .2), j)), b = at(Math.max(i, .3), j + .3).sub(at(Math.max(i, .3), j - .3)), n = b.cross(a).normalize(); if (n.y < 0) n.negate(); P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); U.push((j / ROUND) * 3, i / RINGS); if (i < RINGS && j < ROUND) { const c = i * (ROUND + 1) + j; T.push(c, c + 1, c + ROUND + 1, c + 1, c + ROUND + 2, c + ROUND + 1); } }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(P), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(N), 3)); g.setAttribute("uv", new BufferAttribute(new Float32Array(U), 2)); g.setIndex(T); const all = new Group(), put = (shape, how) => all.add(new Mesh(solidOf(shape, how), solid)), steel = { dye: [.55, .56, .58], mat: MADE.METAL, rough: .25 };
  put(g, { dye: lin(colour), mat: MADE.CLOTH, rough: .5 }); put(new CylinderGeometry(.0048, .0048, up + .22 + wide * .30, 8).translate(0, (up + wide * .30) / 2 - .03, 0), steel); put(new CylinderGeometry(.014, .012, .11, 12).translate(0, -.03, 0), { dye: [.02, .02, .02], rough: .4 });
  for (let n = 0; n < 8; n += 1) { const a = (n / 8) * Math.PI * 2, mid = at(RINGS * .55, (n / 8) * ROUND), low = new Vector3(0, up - .10, 0), way = mid.clone().sub(low), rod = new CylinderGeometry(.0018, .0018, way.length(), 5); rod.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), way.clone().normalize())).translate(...low.clone().add(mid).multiplyScalar(.5).toArray()); put(rod, steel); const end = at(RINGS, (n / 8) * ROUND); put(new CylinderGeometry(.0035, .0035, .03, 6).rotateZ(Math.PI / 2).rotateY(-a).translate(end.x, end.y, end.z), steel); } return all;
};
const phone = (solid) => { const all = new Group(); all.add(new Mesh(solidOf(new BoxGeometry(.074, .150, .008), { dye: [.01, .01, .012], rough: .2 }), solid), new Mesh(solidOf(new BoxGeometry(.066, .136, .001).translate(0, 0, .0046), { mat: MADE.GLOW, glow: [.55, .50, .60] }), solid)); return all; };

// How they stand. (hand: out, up, forward, in lengths of the arm from the shoulder.)
const base = (x, view, s, o = {}) => goes(x, { speed: 0, step: 0, seconds: 0, luck: view.row.luck ?? .3, gasps: 0, ...o }, view), LEFT = 0;
export const POSES = {
  watch: (x, v, s) => { base(x, v, s); },
  cheer: (x, v, s) => { base(x, v, s); hand(x, 0, [.26, .86, .10], { elbow: 50, bend: -4, palm: 50, shape: "open" }); hand(x, 1, [.20, .92, .16], { elbow: 40, bend: -8, palm: 60, shape: "fist" }); },
  one: (x, v, s) => { base(x, v, s); hand(x, v.row.side ?? 1, [.14, .93, .18], { elbow: 30, bend: 0, palm: 40, shape: "fist" }); },
  holds: (x, v, s) => { base(x, v, s); hand(x, v.row.side ?? 1, [-.10, -.22, .34], { elbow: 14, bend: 10, palm: 10, shape: "fist" }); },
  films: (x, v, s) => { base(x, v, s); hand(x, 1, [-.10, .22, .74], { elbow: 24, bend: -12, palm: 20, shape: "hold" }); hand(x, 0, [-.16, .16, .72], { elbow: 24, bend: -12, palm: 20, shape: "hold" }); },
  leans: (x, v, s) => { base(x, v, s); hand(x, 0, [.06, -.42, .58], { elbow: 30, bend: -30, palm: 0, shape: "wrap" }); hand(x, 1, [.06, -.42, .58], { elbow: 30, bend: -30, palm: 0, shape: "wrap" }); },
  points: (x, v, s) => { base(x, v, s); hand(x, v.row.side ?? 1, [.16, .30, .90], { elbow: 10, bend: 0, palm: 0, shape: "point" }); },
  arm: (x, v, s) => { base(x, v, s); hand(x, v.row.side ?? 1, [.62, .02, .22], { elbow: 40, bend: 10, palm: 0, shape: "relaxed" }); },
  covers: (x, v, s) => { base(x, v, s); hand(x, 0, [-.10, .10, .40], { elbow: 40, bend: 10, palm: 30, shape: "flat" }); hand(x, 1, [-.10, .10, .40], { elbow: 40, bend: 10, palm: 30, shape: "flat" }); },
  bottle: (x, v, s) => { base(x, v, s); hand(x, 1, [-.10, .06, .62], { elbow: 30, bend: 0, palm: 20, shape: "fist" }); hand(x, 0, [-.18, -.10, .56], { elbow: 30, bend: 0, palm: 20, shape: "fist" }); },
  round: (x, v, s) => { base(x, v, s); hand(x, 0, [-.30, -.18, .50], { elbow: 40, bend: 20, palm: 10, shape: "flat" }); hand(x, 1, [-.36, -.30, .48], { elbow: 40, bend: 20, palm: 10, shape: "flat" }); },
  neck: (x, v, s) => { base(x, v, s); hand(x, 0, [-.34, .22, .56], { elbow: 50, bend: 20, palm: 10, shape: "flat" }); hand(x, 1, [-.26, .16, .58], { elbow: 50, bend: 20, palm: 10, shape: "flat" }); },
  sparkler: (x, v, s) => { base(x, v, s); hand(x, v.row.side ?? 1, [.12, .16, .74], { elbow: 20, bend: 0, palm: 20, shape: "fist" }); },
  // His own hand, in front of him: he looks at the ring.
  mine: (x, v, s) => { base(x, v, s); hand(x, LEFT, v.row.reach ?? [-.20, .16, .80], { elbow: v.row.elbow ?? 24, bend: v.row.bend ?? -10, palm: v.row.palm ?? 90, shape: "relaxed" }); },
};

/** `rows`: who stands there; `me`: { x, z, turn }, his own body; `show`: the seconds of the fireworks that have gone by. */
export const createBridge = async ({ renderer, base: from, people: assets, rows, bursts, me = null, many = 26000 }) => {
  const place = await createPlace({ renderer, base: from, file: "bridge.bin" }), { scene, all, solid, say, unseen } = place, sky = createSky(all), river = createRiver(all, say.river), show = createFireworks(all, bursts), rain = createRain(all, { many, ground: say.plane }); scene.add(sky, river, show.sparks, show.smoke, rain.drops); unseen.ground.push(river, rain.drops); unseen.river.push(river, rain.drops); unseen.round.push(rain.drops);
  let seed = 21; const go = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }, spots = []; for (let n = 0; n < 700; n += 1) { const a = go() * 6.283, r = 8.5 * Math.sqrt(go()), x = (me?.x ?? 0) + Math.cos(a) * r, z = (me?.z ?? -11) + Math.sin(a) * r; if (z > -15.75 && z < -10.05) spots.push([x, say.plane + .002, z]); else if (z < -15.8 && z > -16.2) spots.push([x, .885, z]); } const splashes = createSplashes(all, spots); scene.add(splashes.mesh); unseen.river.push(splashes.mesh); unseen.round.push(splashes.mesh);
  // (What hangs under the rail, and what stands on the stone.)
  const hang = []; for (let x = -9; x < 9; x += .018 + .07 * go() ** 2) { hang.push([(me?.x ?? 0) + x, 1.17 - .052 - .003, -16 + (go() - .5) * .012, .0022 + .0030 * go()]); if (go() < .3) hang.push([(me?.x ?? 0) + x, .795, -15.779, .002 + .0022 * go()]); } const beads = createBeads(all, hang); scene.add(beads); unseen.ground.push(beads); unseen.river.push(beads); unseen.round.push(beads);
  const folk = createFolk({ scene, base: assets, all, ground: say.plane }), held = new Group(); scene.add(held); await folk.fill([...rows.map((row) => ({ ...row, pose: POSES[row.does] })), ...(me ? [{ ...me, pose: POSES.mine }] : [])]);
  const up = new Vector3(0, 1, 0), hold = (thing, at, lean = [0, 1, 0]) => { thing.position.set(...at); thing.quaternion.setFromUnitVectors(up, new Vector3(...lean).normalize()); held.add(thing); };
  for (const view of folk.people) { const { row } = view, side = (row.side ?? 1) ? "R" : "L"; if (row.umbrella) { const a = folk.where(view, `finger3-1.${side}`); const t = row.turn, [aside, back] = row.umbrella.lean ?? [0, .3]; /* (It leans back over whoever holds it.) */ hold(umbrella(solid, row.umbrella), a, [Math.cos(t) * aside - Math.sin(t) * back, 1, -Math.sin(t) * aside - Math.cos(t) * back]); }
    if (row.does === "films") { const a = new Vector3(...folk.where(view, "finger3-2.R")), b = new Vector3(...folk.where(view, "finger3-2.L")), t = phone(solid); t.position.copy(a).add(b).multiplyScalar(.5); t.position.y += .035; t.rotation.set(-.12, row.turn + Math.PI, 0, "YXZ"); held.add(t); } }
  // A bottle that has just been opened, and what comes out of it; a sparkler. Both hang in the air when time stops.
  const fine = []; for (const view of folk.people) {
    const { row } = view; if (row.does === "bottle") {
      const a = new Vector3(...folk.where(view, "finger3-1.R")), b = new Vector3(...folk.where(view, "finger3-1.L")), t = view.group.rotation.y, way = new Vector3(Math.sin(t) * .62, .78, Math.cos(t) * .62).normalize(), one = new Group(), P = [[0, 0], [.040, 0], [.044, .006], [.044, .165], [.041, .19], [.030, .222], [.018, .245], [.0148, .262], [.0148, .30], [.0168, .302], [.0168, .312], [.0140, .315], [.0095, .315]].map(([r, y]) => new Vector2(r, y)); one.add(new Mesh(solidOf(new LatheGeometry(P, 40), { dye: [.010, .030, .012], mat: MADE.GLASS, rough: .08 }), solid), new Mesh(solidOf(new CylinderGeometry(.0156, .0187, .062, 32, 1, true).translate(0, .272, 0), { dye: [.75, .56, .22], mat: MADE.METAL, rough: .32 }), solid), new Mesh(solidOf(new CylinderGeometry(.0447, .0447, .085, 40, 1, true).translate(0, .10, 0), { dye: [.62, .58, .48], mat: MADE.PAINT, rough: .55 }), solid)); one.quaternion.setFromUnitVectors(up, way); one.position.copy(a).lerp(b, .5).addScaledVector(way, -.10); held.add(one);
      const mouth = one.position.clone().addScaledVector(way, .315); for (let n = 0; n < 1500; n += 1) { const late = go() ** 1.3 * .42, speed = 4.2 * (.72 + .28 * go()), off = new Vector3(go() - .5, go() - .5, go() - .5).multiplyScalar(1.1 * (.3 + late * 2)), p = mouth.clone().addScaledVector(way, speed * late).addScaledVector(off, late); p.y -= 4.9 * late * late; fine.push([p.x, p.y, p.z, (.0011 + .0042 * go() ** 3) * (late < .06 ? 1.7 : 1)]); }
      const cork = new Mesh(solidOf(new CylinderGeometry(.012, .0095, .034, 16), { dye: [.52, .36, .20], rough: .8 }), solid); cork.position.copy(mouth).addScaledVector(way, 1.75).add(new Vector3(.05, -.16, .02)); cork.rotation.set(1.1, .3, .7); held.add(cork);
    }
    if (row.does === "sparkler") {
      const a = new Vector3(...folk.where(view, `finger2-2.${(row.side ?? 1) ? "R" : "L"}`)), way = new Vector3(-.12, .95, .2).normalize(), rod = new Mesh(solidOf(new CylinderGeometry(.0012, .0012, .24, 6).translate(0, .10, 0), { dye: [.3, .3, .3], mat: MADE.METAL, rough: .5 }), solid); hold(rod, a.toArray(), way.toArray()); const tip = a.clone().addScaledVector(way, .20), hot = new Mesh(solidOf(new SphereGeometry(.0055, 10, 8), { mat: MADE.GLOW, glow: [160, 120, 70] }), solid); hot.position.copy(tip); held.add(hot);
      const sparks = createFireworks(all, [0, .09, .17, .22].map((born) => ({ at: tip.toArray(), hue: "#ffb457", tip: "#fff4d8", born: 1.84 + born, many: 80, fast: 2.6 - born * 3, life: .42, tail: .045, wide: .0017, kind: "small", drop: .5 }))); sparks.sparks.material.uniforms.bright.value = 4; sparks.uniforms.show = show.uniforms.show; sparks.uniforms.high = show.uniforms.high; sparks.sparks.material.uniforms.show = show.uniforms.show; sparks.sparks.material.uniforms.high = show.uniforms.high; scene.add(sparks.sparks); place.small.push({ at: tip.toArray(), power: .55, hue: [1, .74, .42] });
    }
  }
  if (fine.length) { const spray = createBeads(all, fine, 16); scene.add(spray); unseen.ground.push(spray); unseen.river.push(spray); unseen.round.push(spray); }
  let ring = null; if (me) {
    const own = folk.people.at(-1); own.person.takeOff({ bones: new Set(["head"]), head: null, body: null }); await own.person.settled; for (let n = 0; n < 3; n += 1) folk.step(1 / 30, 0); unseen.round.push(own.group);
    const f = folk.finger(own, "finger4-1.L"); const R = f.r * 1.04; ring = new Group(); ring.add(new Mesh(solidOf(new TorusGeometry(R + .0010, .0017, 18, 72).scale(1, 1, 1.9), { dye: [.62, .63, .66], mat: MADE.METAL, rough: .16, wet: .2 }), solid), new Mesh(solidOf(new TorusGeometry(R + .0026, .0005, 10, 72), { mat: MADE.GLOW, glow: [1.2, 9, 22] }), solid)); ring.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), f.way); ring.position.copy(f.at); held.add(ring); unseen.round.push(ring);
  }
  /* (Where his own eyes are.) */ const eyes = () => { const own = folk.people.at(-1), [x, y, z] = folk.where(own, "head"), a = own.group.rotation.y; return [x + Math.sin(a) * .10, y + .085, z + Math.cos(a) * .10]; };
  return { ...place, eyes, folk, held, ring, rain, splashes, fireworks: show, /** 1: it rains and everything goes on; 0: time stands still. */ flows(v) { rain.uniforms.fall.value = v; splashes.uniforms.fall.value = v; all.stands.value = 1 - v; } , size(w, h) { place.size(w, h); show.uniforms.high.value = rain.uniforms.high.value = h; } };
};
