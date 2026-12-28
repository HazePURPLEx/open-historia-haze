/*! Open Historia — the weapons among his things, and what goes in them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A weapon is a thing of his like any other (character.js possessions, belongings.js): bought, given, sold, carried or left at home. Which kind it is is said on
// it and never read from its name:
//   item   { …, arm: one of ARMS, loaded: how many are in it }          a weapon; `loaded` missing: full
//   item   { …, fits: one of ROUNDS, per: how many in a full box, left: how many in the open one }   what goes in one, kept as bottles are (taking.js)
// Whatever is with him, worn, in a hand, a holster, a pocket or a bag, can be used where he walks; what is at home can't. Pure.
import { amountLeft, usedUp } from "./taking.js";

const arm = (id, name, says, fits, holds, more) => Object.freeze({ id, name, says, fits, holds, ...more });
// `harm`: each hit, of the 100 a hunter of the hive has. `every`: seconds from one shot to the next. `wide`: how far off a shot may go from the hip and aimed, in degrees.
// `kick`: how far it throws his aim up. `reload`: seconds, for one shell at a time with `each`. `zoom`: how many times nearer when he aims.
export const ARMS = Object.freeze({
  pistol: arm("pistol", "Pistol", "Small, quick, in a holster.", "9mm", 17, { harm: 34, many: 1, every: 0.14, wide: [1.5, 0.12], kick: 1.5, reload: 1.6, zoom: 1.25, reach: 200, puts: "holster" }),
  shotgun: arm("shotgun", "Shotgun", "Nine balls a shot. Best up close.", "12g", 7, { harm: 15, many: 9, every: 0.85, wide: [2.6, 1.9], kick: 4.2, reload: 0.55, each: true, zoom: 1.2, reach: 70 }),
  rifle: arm("rifle", "Rifle", "Keeps firing while you hold the button.", "5.56", 30, { harm: 32, many: 1, every: 0.08, auto: true, wide: [1.9, 0.14], kick: 0.62, reload: 2.1, zoom: 1.45, reach: 500 }),
  long: arm("long", "Long rifle", "One shot, very far, through a scope.", ".338", 5, { harm: 260, many: 1, every: 1.45, wide: [4.5, 0], kick: 3.4, reload: 2.7, zoom: 7, reach: 1500, scope: true }),
  coil: arm("coil", "Coil rifle", "Magnets throw a steel dart through everything in its way.", "dart", 12, { harm: 170, many: 1, every: 0.85, wide: [1.4, 0], kick: 1.7, reload: 2.2, zoom: 2, reach: 1500, charge: 0.28, through: true }),
  beam: arm("beam", "Beam rifle", "Burns whatever you hold it on. It loads itself.", "", 100, { harm: 240, many: 1, every: 0, wide: [0, 0], kick: 0, zoom: 1.6, reach: 800, burns: 22, fills: 16, waits: 0.7 }),
});
export const ROUNDS = Object.freeze({ "9mm": Object.freeze({ name: "9 mm rounds", per: 50 }), "12g": Object.freeze({ name: "Shotgun shells", per: 25 }), 5.56: Object.freeze({ name: "Rifle rounds", per: 60 }), ".338": Object.freeze({ name: "Long rifle rounds", per: 20 }), dart: Object.freeze({ name: "Steel darts", per: 24 }) });

const whole = (value, most) => Math.max(0, Math.min(most, Math.trunc(Number(value)) || 0));
export const armOf = (item) => (Object.hasOwn(ARMS, item?.arm ?? "") ? ARMS[item.arm] : null);
/** An item's own fields here, read from a raw record: only what is set is kept. */
export const armFields = (raw) => {
  const kind = armOf(raw); if (kind) return { arm: kind.id, ...(raw.loaded === undefined || raw.loaded === null || raw.loaded === "" ? {} : { loaded: whole(raw.loaded, kind.holds) }) };
  if (!Object.hasOwn(ROUNDS, raw?.fits ?? "")) return {}; const per = whole(raw.per, 1000) || ROUNDS[raw.fits].per, left = whole(raw.left, 1000); return { fits: raw.fits, per, ...(left && left < per ? { left } : {}) };
};
export const loadedIn = (item) => { const kind = armOf(item); return kind ? item.loaded ?? kind.holds : 0; };
const withHim = (item) => Boolean(item.wearing || item.carried), FIRST = ["right-hand", "left-hand", "holster", "waist", "back"];
/** The weapons he has with him: in his hands first, then his holster and his back, then the rest as he owns them. */
export const armsWithHim = (character) => { const all = character?.possessions || [], rank = (item) => { const bag = item.inside && all.find((one) => one.id === item.inside), n = FIRST.indexOf(item.place || bag?.place); return n < 0 ? FIRST.length : n; }; return all.filter((item) => armOf(item) && withHim(item)).map((item, n) => ({ item, n })).sort((a, b) => rank(a.item) - rank(b.item) || a.n - b.n).map(({ item }) => item); };
const boxes = (character, fits) => (character?.possessions || []).filter((item) => fits && item.fits === fits && withHim(item));
/** How many more he has with him for a weapon of this kind. */
export const roundsFor = (character, kind) => boxes(character, ARMS[kind]?.fits).reduce((sum, item) => sum + amountLeft(item), 0);
export const withLoaded = (character, id, loaded) => ({ ...character, possessions: character.possessions.map((item) => (item.id === id && armOf(item) ? { ...item, loaded: whole(loaded, armOf(item).holds) } : item)) });
/** So many put into it from what he has with him: { character, got }. An empty box is gone. */
export const withReloaded = (character, id, many = Infinity) => {
  const item = character.possessions.find((one) => one.id === id), kind = armOf(item); if (!kind?.fits) return { character, got: 0 };
  let need = Math.min(many, kind.holds - loadedIn(item)), got = 0, { possessions } = character;
  for (const box of boxes(character, kind.fits)) { if (need < 1) break; const { item: rest, used } = usedUp(box, need); need -= used; got += used; possessions = possessions.flatMap((one) => (one === box ? (rest ? [rest] : []) : [one])); }
  return got ? { character: withLoaded({ ...character, possessions }, id, loadedIn(item) + got), got } : { character, got };
};
