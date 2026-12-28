/*! Open Historia — the superweapons on the one map: what stands where, and how a world goes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For zoom/zoomView.js. The Errant Moon is a world of the star it stands at. A Sunderer hangs beside that star, or over the world it is aimed at, and when that
// world is destroyed it is seen to happen: `filmAt` says what is to be seen so many seconds after it has begun. Pure.
import { ageOf } from "../../../runtime/space/age/record.js";
import { moonPlace } from "../../../runtime/space/age/stars.js";

// { gone: { place: day }, were: { place: its bars that day }, moon: { star, place, name, id } | null, ships: [{ id, name, star, place }], roads: [{ id, name, kind, leg }] }. (One that is being built isn't there yet.)
export const weaponsSeen = (world, date) => {
  const { weapons, gone, were } = ageOf(world), done = weapons.filter(({ on }) => on && on <= date), here = done.filter(({ leg }) => !leg), moon = here.find(({ kind }) => kind === "moon");
  return { gone, were, moon: moon ? { id: moon.id, star: moon.at, place: moonPlace(moon.at), name: moon.name } : null, ships: here.filter(({ kind }) => kind === "sunderer").map(({ id, name, at, aim }) => ({ id, name, star: at, place: aim?.place || "" })), roads: done.filter(({ leg }) => leg).map(({ id, name, kind, leg }) => ({ id, name, kind, leg })) };
};

// How large the ship is beside a world of one, how far over the middle of that world its bow is, and the way to it: to the left, up, and a little towards him.
const BOW = 2;
export const SHIP = Object.freeze({ small: 0.06, bow: BOW, high: BOW - 2.8 * 0.06, reach: (BOW - 0.98) / 0.06, from: Object.freeze([-0.74, 0.46, 0.5].map((v) => v / Math.hypot(0.74, 0.46, 0.5))) });
export const LASTS = 16.5;
// (Under Reduce motion one still picture of it, for so long.)
export const STILL = Object.freeze({ at: 9.4, lasts: 6 });
const ease = (from, over, s) => { const t = Math.max(0, Math.min(1, (s - from) / over)); return t * t * (3 - 2 * t); };
// It fires from 1.2 on; the cracks run from 1.8 to 5.8, then the world opens; the laser goes out by 6.3, and what is left drifts and fades into the field of asteroids that stays.
// `part`: how far the world has come (look/breaking.js); `rings`: the laser, `heat`: the light of the fire on the ship; `off`: how far the ship has backed away, in the world's own size; `back`: how far he has been drawn away; `much`: what is still seen of the world, `field`: of the asteroids.
export const filmAt = (s) => {
  const rings = ease(1.2, 0.35, s) * (1 - ease(5.9, 0.4, s)), much = 1 - ease(12.5, 3.5, s);
  return { part: s < 1.8 ? 0 : s < 5.8 ? ease(1.8, 4, s) * 0.98 : 0.98 + (s - 5.8) * 0.42, rings, heat: 0.4 * rings + ease(5.6, 1.6, s) * Math.exp(-Math.max(0, s - 7.2) * 0.35), off: ease(6.3, 7, s) * 2.2, back: ease(5, 7, s), much, field: ease(11, 5, s) };
};
