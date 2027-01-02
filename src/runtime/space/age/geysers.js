/*! Open Historia — when the geysers of a planet blow © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Like the weather (weather.js): worked out from the planet, the dice of this game and the hour alone, when somebody is there and asks. Nothing runs while nobody is, nothing is kept, and it doesn't matter to them who stands there. Pure.
import { lot, wordSeed } from "./fixedPlaces.js";

/** Which planets have any: `every`: how many hours lie between two outbreaks of the same one, as a rule; `long`: how long one lasts; `heals`: how long what it broke stays open afterwards. */
export const GEYSERS = Object.freeze({ "p:ross-154:4": Object.freeze({ every: 2.5, long: 0.7, heals: 0.6 }) });
/** `place`: the planet; `dice`: this game's. Gives { at(n, t) }: how the n-th geyser stands at the hour `t`: { blows, since: hours since it last broke out, ended: hours since that was over, under 0 while it blows, until: hours until it breaks out again }. */
export const geysersOn = (place, { dice = "" } = {}) => {
  const it = GEYSERS[place]; if (!it) return null; const seed = wordSeed(dice, place, "geysers"), begins = (n, k) => (k + 0.6 * lot(seed, n, k, 1)) * it.every, lasts = (n, k) => it.long * (0.75 + 0.5 * lot(seed, n, k, 2));
  return { ...it, at(n, t) { let k = Math.floor(t / it.every); if (begins(n, k) > t) k -= 1; const since = t - begins(n, k), ended = since - lasts(n, k); return { blows: ended < 0, since, ended, until: begins(n, k + 1) - t, key: k }; } };
};
