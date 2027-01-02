/*! Open Historia — where things are on a planet © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Whatever lies, stands or lives somewhere on a planet has its place from here: old halls, wrecks, herds. The place comes from the planet, from what it is, and from the dice of this game (diceOf), and from nothing
// else: not from where somebody lands, nor from when. So it is there before anybody comes, the same each time, and somewhere else in another new game. Nothing is kept of it in the save. Pure.
//
//   spotsOn(…)      a few large things, far apart, each where it fits best
//   spreadOn(…)     many of a kind all over the globe, asked for only round one place, so that it costs the same on any planet
//
// A place is `up`: the way to it from the planet's middle, one long, as [x, y, z] (y: its north pole).
import { ageOf } from "./record.js";

const RAD = Math.PI / 180;
/** A whole number for some words, always the same one. */
export const wordSeed = (...words) => { let n = 2166136261; for (const c of words.join("|")) n = Math.imul(n ^ c.charCodeAt(0), 16777619); return n | 0; };
/** 0 to 1 for a seed and some whole numbers, always the same. */
export const lot = (seed, ...numbers) => { let n = seed | 0; for (const one of [...numbers, 17]) { n = Math.imul(n ^ (one | 0), 2654435761); n ^= n >>> 15; n = Math.imul(n, 2246822519); n ^= n >>> 13; } return (n >>> 0) / 4294967296; };
/** What is thrown once for each new game: the word its people's traits are thrown with already (world.nature). A game without one has the planets' own. */
export const diceOf = (world) => String(world?.nature?.seed || ageOf(world).powers?.seed || "");
export const upOf = (lng, lat) => [Math.sin(lng * RAD) * Math.cos(lat * RAD), Math.sin(lat * RAD), Math.cos(lng * RAD) * Math.cos(lat * RAD)];
export const placeOf = ([x, y, z]) => ({ lng: Math.atan2(x, z) / RAD, lat: Math.asin(Math.max(-1, Math.min(1, y))) / RAD });
const between = (a, b) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) / RAD;
/**
 * A few large things. `what`: a word for them; `many`; `apart`: how far from each other at least, in degrees; `fits({ lng, lat, up })`: how well that ground and climate suit it, 0 for not at all;
 * `tries`: how many places are looked at for each; `belt`: [from, to] in degrees of latitude, where it lives only there. Gives [{ lng, lat, up, turn }], fewer where there isn't room.
 */
export const spotsOn = ({ dice = "", place, what, many = 1, apart = 20, fits = () => 1, tries = 60, belt = [-90, 90] }) => {
  const seed = wordSeed(dice, place, what), low = Math.sin(belt[0] * RAD), high = Math.sin(belt[1] * RAD), all = [];
  for (let n = 0; n < many; n += 1) {
    let best = null; for (let k = 0; k < tries; k += 1) { const lng = lot(seed, n, k, 1) * 360 - 180, lat = Math.asin(low + (high - low) * lot(seed, n, k, 2)) / RAD, up = upOf(lng, lat); if (all.some((one) => between(one.up, up) < apart)) continue; const fit = fits({ lng, lat, up }); if (fit > (best?.fit || 0)) best = { lng, lat, up, turn: lot(seed, n, k, 3) * 360, fit }; if (fit >= 1) break; }
    if (best) { const { fit: _fit, ...one } = best; all.push(one); }
  } return all;
};
/**
 * Many of a kind, those near one place. `cell`: how large a square of ground has one at the most, in metres; `chance`: how many of the squares have one, 0 to 1; `radius`: the planet's, in metres; `round`: an `up`; `reach`: how far round it, in metres; `fits`: as above, here the chance goes by it.
 * Gives [{ id, lng, lat, up, turn, own }], `own` a number from 0 to 1 of its own.
 */
export const spreadOn = ({ dice = "", place, what, cell, chance = 1, radius, round, reach, fits = () => 1 }) => {
  const seed = wordSeed(dice, place, what), rise = cell / radius / RAD, rows = Math.round(180 / rise), at = placeOf(round), far = reach / radius / RAD, all = [];
  for (let j = Math.max(0, Math.floor((at.lat - far + 90) / rise)); j <= Math.min(rows - 1, Math.floor((at.lat + far + 90) / rise)); j += 1) {
    const middle = (j + 0.5) * rise - 90, wide = Math.max(1e-3, Math.cos(middle * RAD)), cells = Math.max(1, Math.round((360 * wide) / rise)), each = 360 / cells, half = Math.min(cells / 2, Math.ceil(far / wide / each) + 1), here = Math.floor((at.lng + 180) / each);
    for (let n = Math.ceil(-half); n < half || n === Math.ceil(-half); n += 1) { const i = (((here + n) % cells) + cells) % cells, lng = (i + lot(seed, i, j, 1)) * each - 180, lat = Math.max(-90, Math.min(90, middle + (lot(seed, i, j, 2) - 0.5) * rise)), up = upOf(lng, lat); if (between(up, round) > far || lot(seed, i, j, 3) >= chance * fits({ lng, lat, up })) continue; all.push({ id: `${i}.${j}`, lng, lat, up, turn: lot(seed, i, j, 4) * 360, own: lot(seed, i, j, 5) }); }
  } return all;
};
