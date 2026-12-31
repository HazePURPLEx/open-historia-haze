/*! Open Historia — made worlds: animals that are only there to be seen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A world's description says who lives where (`wildlife`): 
//   shoals: [{ kind, many, water, closed, deep: [least, most], size: [least, most] in metres, speed, ring: { at: [x, z], r } | way: [[x, z], …], wide, long }]
//   drifts: [{ kind, many, water, closed, at: [x, z], wide: [x, z], deep, size, beat }]
//   birds:  [{ kind, many, size, air: { way: [[x, z], …], high: [least, most], wide }, perches: [[x, y, z, which way they look], …], sit: how many of them sit (0 to 1) }] (flocks.js)
// `water`: how high its water lies (the sea's if it isn't said), `closed`: water one can't see into, as a canal that only mirrors.
// Nobody can hunt, catch or harm them, and nothing about them is told to the game's AI. All is made before he walks; what is far away rests.
import { bellLook, bellShape } from "./bells.js";
import { birdLook, birdShape } from "./feathers.js";
import { fishLook, fishShape } from "./fish.js";
import { createFlock } from "./flocks.js";
import { BELLS, BIRDS, FISH } from "./kinds.js";
import { createDrawn, lightOf } from "./light.js";
import { perchesOf } from "./perches.js";
import { createDrift, createShoal } from "./shoals.js";
import { Vector4 } from "three";

const FEARS = 12;
export const createWildlife = ({ say, all, land = null, rows = null, seed = 1 }) => {
  const own = say.wildlife, light = lightOf(say), sea = say.sea?.at ?? 0, groups = [], drawn = {}, sum = (list, kind) => list.filter((one) => one.kind === kind).reduce((many, one) => many + one.many, 0), fears = new Float32Array(FEARS * 4), lens = Array.from({ length: 6 }, () => new Vector4()); let last = null, left = false;
  const add = (kinds, list, make, build) => { for (const name of new Set(list.map((one) => one.kind))) { const kind = kinds[name]; drawn[name] = createDrawn({ name, most: sum(list, name), ...build(kind) }); } list.forEach((one, n) => { groups.push({ ...one, far: kinds[one.kind].far.at(-1), mind: make({ water: sea, ...one }, seed * 31 + groups.length * 7 + n + 1) }); }); };
  add(FISH, own.shoals || [], createShoal, (kind) => ({ shapes: [[fishShape(kind, 1), kind.far[0]], [fishShape(kind, 0.4), kind.far[1]]], look: fishLook(all, light, kind.dyes) }));
  add(BELLS, own.drifts || [], createDrift, (kind) => ({ shapes: [[bellShape(1), kind.far[0]], [bellShape(0.4), kind.far[1]]], look: bellLook(all, light, kind.dyes), order: 12 }));
  add(BIRDS, own.birds || [], (one, luck) => createFlock({ ...one, perches: perchesOf(one, { say, land, rows }) }, luck), (kind) => ({ shapes: [[birdShape(1), kind.far[0]], [birdShape(0.4), kind.far[1]]], look: birdLook(all, light, kind.dyes), order: 9 }));
  const nets = Object.values(drawn), meshes = nets.flatMap((one) => one.meshes); for (const [name, one] of Object.entries(drawn)) if (!BIRDS[name]) for (const mesh of one.meshes) mesh.userData.dry = true; // (The water mirrors the birds, but not what swims in it.)
  const seen = (x, y, z) => { for (const p of lens) if (p.x * x + p.y * y + p.z * z + p.w < -4) return false; return true; };
  return {
    meshes, groups, get many() { return nets.reduce((n, one) => n + one.many, 0); },
    /** Left out, or there again (for measuring). */ show(on) { left = !on; },
    /** One picture. `seconds`: the world's time, `eye`: where he looks from, `planes`: the six sides of what he sees; `near`: others who frighten them, [[x, y, z, how wide], …]. */
    step(seconds, eye, planes, near = null) {
      const dt = last === null ? 9 : seconds - last; last = seconds; planes.forEach((plane, n) => lens[n].set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant)); for (const one of nets) one.begin(); if (left) { for (const one of nets) one.end(); return; }
      let count = 1; fears.set([eye.x, eye.y - 1.2, eye.z, 0.6]); for (const one of near || []) { if (count >= FEARS) break; fears.set(one, count * 4); count += 1; }
      for (const { mind, kind, far } of groups) { const off = Math.hypot(mind.middle[0] - eye.x, (mind.high ?? mind.water) - eye.y, mind.middle[1] - eye.z) - mind.reach; if (off > far) { mind.sleep(); continue; } mind.step(seconds, dt, fears, count, Math.min(1, (far - off) / (far * 0.15)), eye); drawn[kind].add(mind.list, mind.many, eye, seen); }
      for (const one of nets) one.end();
    },
    dispose() { for (const one of nets) one.dispose(); },
  };
};
