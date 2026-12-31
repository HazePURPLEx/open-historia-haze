/*! Open Historia — made worlds: animals that are only there to be seen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A world's description says who lives where (`wildlife`): 
//   shoals: [{ kind, many, water, closed, deep: [least, most], size: [least, most] in metres, speed, ring: { at: [x, z], r } | way: [[x, z], …], wide, long }]
//   drifts: [{ kind, many, water, closed, at: [x, z], wide: [x, z], deep, size, beat }]
//   gliders: [{ kind, many, size, air: { way: [[x, z], …], high: [least, most], wide }, perches: [[x, y, z, which way they look], …], sit: how many of them rest (0 to 1) }] (flocks.js)
// `water`: how high its water lies (the sea's if it isn't said), `closed`: water one can't see into, as a canal that only mirrors.
// Nobody can hunt, catch or harm them, and nothing about them is told to the game's AI. All is made before he walks; what is far away rests.
import { bellLook, bellShape } from "./bells.js";
import { fishLook, fishShape } from "./fish.js";
import { createFlock } from "./flocks.js";
import { BELLS, FISH, GLIDERS } from "./kinds.js";
import { createDrawn, lightOf } from "./light.js";
import { perchesOf } from "./perches.js";
import { sailLook, sailShape } from "./sails.js";
import { createDrift, createShoal } from "./shoals.js";
import { Vector4 } from "three";

const FEARS = 12;
/** What swims under a city (`goes`: { shape: [rows, how many] }, as its lanes put them): the nearest of them, for the shoals to part before. */
const near_ = new Float32Array(FEARS * 5), SWIMS = { shuttle: 5, minnow: 4, turtle: 11, whale: 32 };
const swimmers = (goes, eye, to, from) => { let many = 0; for (const [name, half] of Object.entries(SWIMS)) { const got = goes[name]; if (!got) continue; const [list, count] = got, each = list.length / Math.max(1, Math.floor(list.length / 10)); for (let n = 0; n < count; n += 1) { const o = n * each, d = Math.hypot(list[o] - eye.x, list[o + 2] - eye.z); if (d > 170 || list[o + 4] <= 0) continue; let k = many; if (many >= FEARS - from) { let far = 0; k = -1; for (let q = 0; q < many; q += 1) if (near_[q * 5 + 4] > far) { far = near_[q * 5 + 4]; if (far > d) k = q; } if (k < 0) continue; } else many += 1; near_.set([list[o], list[o + 1], list[o + 2], half, d], k * 5); } } for (let n = 0; n < many; n += 1) for (let q = 0; q < 4; q += 1) to[(from + n) * 4 + q] = near_[n * 5 + q]; return from + many; };
export const createWildlife = ({ say, all, land = null, rows = null, seed = 1 }) => {
  const own = say.wildlife, light = lightOf(say), sea = say.sea?.at ?? 0, groups = [], drawn = {}, sum = (list, kind) => list.filter((one) => one.kind === kind).reduce((many, one) => many + one.many, 0), fears = new Float32Array(FEARS * 4), lens = Array.from({ length: 6 }, () => new Vector4()); let last = null, left = false;
  const add = (kinds, list, make, build, reaches = 130) => { for (const name of new Set(list.map((one) => one.kind))) { const kind = kinds[name]; drawn[name] = createDrawn({ name, most: sum(list, name), ...build(kind) }); } list.forEach((one, n) => { groups.push({ ...one, far: Math.min(kinds[one.kind].far.at(-1), one.far ?? (one.size?.[1] ?? 1) * reaches), mind: make({ water: sea, ...one }, seed * 31 + groups.length * 7 + n + 1) }); }); };
  add(FISH, own.shoals || [], createShoal, (kind) => ({ shapes: [[fishShape(kind, 1), kind.far[0]], [fishShape(kind, 0.4), kind.far[1]]], look: fishLook(all, light, kind.dyes) }));
  // (The feet of a city's squares stand in the sea.)
  const feet = (say.city?.floors || []).filter((one) => one.stem).map(({ at, r }) => [at[0], at[1], r * 0.45]);
  add(BELLS, own.drifts || [], (one, luck) => createDrift({ ...one, stands: one.closed ? [] : feet }, luck), (kind) => ({ shapes: [[bellShape(1), kind.far[0]], [bellShape(0.4), kind.far[1]]], look: bellLook(all, light, kind.dyes), order: 12 }));
  add(GLIDERS, own.gliders || [], (one, luck) => createFlock({ dark: say.sky.lamps ?? 0, ...one, perches: perchesOf(one, { say, land, rows }) }, luck), (kind) => ({ shapes: [[sailShape(1), kind.far[0]], [sailShape(0.4), kind.far[1]]], look: sailLook(all, light, kind.dyes), order: 9 }), 400);
  const nets = Object.values(drawn), meshes = nets.flatMap((one) => one.meshes); for (const [name, one] of Object.entries(drawn)) if (!GLIDERS[name]) for (const mesh of one.meshes) mesh.userData.dry = true; // (The water mirrors the gliders, but not what swims in it.)
  const seen = (x, y, z) => { for (const p of lens) if (p.x * x + p.y * y + p.z * z + p.w < -4) return false; return true; };
  return {
    meshes, groups, get many() { return nets.reduce((n, one) => n + one.many, 0); },
    /** Left out, or there again (for measuring). */ show(on) { left = !on; },
    /** One picture. `seconds`: the world's time, `eye`: where he looks from, `planes`: the six sides of what he sees; `goes`: what swims in a city's lanes. */
    step(seconds, eye, planes, goes = null) {
      const dt = last === null ? 9 : seconds - last; last = seconds; planes.forEach((plane, n) => lens[n].set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant)); for (const one of nets) one.begin(); if (left) { for (const one of nets) one.end(); return; }
      fears.set([eye.x, eye.y - 1.2, eye.z, 0.6]); const count = goes ? swimmers(goes, eye, fears, 1) : 1;
      for (const { mind, kind, far } of groups) { const off = Math.hypot(mind.middle[0] - eye.x, (mind.high ?? mind.water) - eye.y, mind.middle[1] - eye.z) - mind.reach; if (off > far) { mind.sleep(); continue; } mind.step(seconds, dt, fears, count, Math.min(1, (far - off) / (far * 0.15)), eye); drawn[kind].add(mind.list, mind.many, eye, seen); }
      for (const one of nets) one.end();
    },
    dispose() { for (const one of nets) one.dispose(); },
  };
};
