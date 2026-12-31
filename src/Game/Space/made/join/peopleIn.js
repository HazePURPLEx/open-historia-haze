/*! Open Historia — made worlds in the game: the game's own people in a made city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// They stay as they are; what the bright ground throws back at them (`airy`) is this city's. `made`: made/scene.js's world; `base`: where the game's files lie; `dressed(row)`: another look for some of them.
import { createPeople } from "../../arms/people.js";
import { createSharedCast } from "../../people/castOf.js";
import { lookOfRace } from "../../races/looks.js";

const OPEN = { domes: [{ x: 0, z: 0, open: [] }], ways: [], under: () => 0, airAt: () => 1, chokes: () => 0, pull: () => [0, 0], stopped: (_, x, z) => ({ x, z }) };
/** How one of them looks: as `dressed` has it, or, where that gives nothing (also only after a while), as their people do. */
export const looksBy = (dressed, base, plain = lookOfRace) => async (row) => (await dressed?.(row)) || plain(row.kind, row, base);
// (Those who keep the shops, whoever is close to him and the high people are asked for one by one, and are of the same skins, bodies and clothes: opened once, and once in the graphics card.)
// (`early`: opened before there was a city, by aheadIn.js. The next one that is made takes it.)
let early = null; const casts = new WeakMap(), castIn = (made, assets) => { let one = casts.get(made); if (one) return one.joins(); if (early?.assets === assets) { const { own } = early; one = early.one; early = null; casts.set(made, one); const mine = one.joins(); own.dispose(); return mine; } one = createSharedCast(assets); casts.set(made, one); return one.joins(); };
/** What people are made of, asked for before their city is there: a promise of it (SceneMaker/js/people/people.js). `letsGo()`: nobody goes there after all. */
export const castAhead = (assets) => { if (!early) { const one = createSharedCast(assets); early = { assets, one, own: one.joins() }; } return early.own.open(); };
export const letsGo = () => { early?.own.dispose(); early = null; };
export const peopleIn = (made, { base, assets, dressed = null }) => createPeople({
  scene: made.scene, base: assets, cast: castIn(made, assets), city: { domes: [], ways: [], plots: [] }, air: OPEN, solid: { clear: (x, z) => ({ x, z }) }, toSun: made.all.toSun, ready: made.joins,
  // (By night the ground throws nothing back: what the lamps give comes by look.js.)
  airy: { value: { x: 1, get y() { return 0.2 + 0.72 * (made.all.lamps?.value || 0); }, z: 0, w: 0, isVector4: true } },
  looks: looksBy(dressed, base),
});
