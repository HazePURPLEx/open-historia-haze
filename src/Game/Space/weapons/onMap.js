/*! Open Historia — the superweapons on the one map: what stands where, and how a world goes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For zoom/zoomView.js. The Errant Moon is a world of the star it stands at. A Rookery lies beside that star, a Long Winter there or before the world it freezes. A Sunderer hangs beside that star, or over the world it is aimed at, and when that
// world is destroyed it is seen to happen: `filmAt` says what is to be seen so many seconds after it has begun. Pure.
import { ageOf } from "../../../runtime/space/age/record.js";
import { moonPlace } from "../../../runtime/space/age/stars.js";

// { gone: { place: day }, were: { place: its bars that day }, moons: [{ star, place, name, id }], ships: [{ id, name, kind, star, place }], roads: [{ id, name, kind, leg }] }. (One that is being built isn't there yet.)
export const weaponsSeen = (world, date) => {
  const { weapons, gone, were } = ageOf(world), done = weapons.filter(({ on }) => on && on <= date), here = done.filter(({ leg }) => !leg);
  return { gone, were, moons: here.filter(({ kind }) => kind === "moon").map(({ id, name, at }) => ({ id, star: at, place: moonPlace(at), name })), ships: here.filter(({ kind }) => kind !== "moon").map(({ id, name, kind, at, aim, over }) => ({ id, name, kind, star: at, place: aim?.place || over || "" })), roads: done.filter(({ leg }) => leg).map(({ id, name, kind, leg }) => ({ id, name, kind, leg })) };
};

// How large the Sunderer is beside a world of one, how far over the middle of that world its fore end is, and the way to it: to the left, up, and a little towards him.
const BOW = 2;
export const SHIP = Object.freeze({ small: 0.07, bow: BOW, high: BOW - 2.8 * 0.07, reach: (BOW - 0.98) / 0.07, from: Object.freeze([-0.8, 0.48, 0.32].map((v) => v / Math.hypot(0.8, 0.48, 0.32))) });
// The Long Winter before a world of one: how large, how far off, and where, on the side its star is on. (Not quite between the two as he sees them: it would hide the world.)
export const VEIL = Object.freeze({ size: 0.72, high: 1.6 });
export const veilTo = ([x, y, z]) => { const far = Math.hypot(x, y, 0.3 * z) || 1; return [x / far, y / far, (0.3 * z) / far]; };
export const LASTS = 18.3;
// (Under Reduce motion one still picture of it, for so long.)
export const STILL = Object.freeze({ at: 11.2, lasts: 6 });
const ease = (from, over, s) => { const t = Math.max(0, Math.min(1, (s - from) / over)); return t * t * (3 - 2 * t); };
// Its blades open from 0.3 to 2.6 while its core comes up; it fires from 3 on; the cracks run from 3.6 to 7.6, then the world opens; the beam goes out by 8.1 and the blades shut, and what is left drifts and fades into the field of asteroids that stays.
// `part`: how far the world has come (look/breaking.js); `open`: its blades, `charge`: its core, `rings`: the beam, `hit`: the burst where that meets the ground, `heat`: the light of the fire on it; `off`: how far it has backed away, in the world's own size; `back`: how far he has been drawn away; `much`: what is still seen of the world, `field`: of the asteroids.
const FIRES = 1.8;
export const filmAt = (seconds) => {
  const s = seconds - FIRES, rings = ease(1.2, 0.35, s) * (1 - ease(5.9, 0.4, s)), much = 1 - ease(12.5, 3.5, s);
  return { part: s < 1.8 ? 0 : s < 5.8 ? ease(1.8, 4, s) * 0.98 : 0.98 + (s - 5.8) * 0.42, open: ease(0.3, 2.3, seconds) * (1 - ease(7.2, 2.6, s)), charge: ease(1, 2, seconds) * (1 - ease(6.1, 1.4, s)), rings, hit: ease(1.35, 0.5, s) * (1 - ease(5.7, 0.8, s)), heat: 0.4 * rings + ease(5.6, 1.6, s) * Math.exp(-Math.max(0, s - 7.2) * 0.35), off: ease(6.3, 7, s) * 2.2, back: ease(5, 7, s), much, field: ease(11, 5, s) };
};
