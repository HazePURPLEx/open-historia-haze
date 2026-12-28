/*! Open Historia — which worlds round other stars are exotic © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A few worlds are like no other of their kind, and each of these is something astronomers have found or expect to find. Which one a world is comes from
// its key, so nothing of it is kept. Near the Sun they are chosen by hand (AT), farther out one world in EVERY is one. What each gives him is exoticGifts.js,
// how it looks Game/Space/world/exotic.js. Pure.
import { seedOf } from "./madeGround.js";

// `kinds`: which kinds of world (stars.js KINDS) are among it. `from`, `to`: how warm, in kelvin with no air.
const row = (key, name, kinds, more = {}) => Object.freeze({ key, name, kinds: Object.freeze(kinds), ...more });
export const EXOTICS = Object.freeze({
  eye: row("eye", "Eye world", ["sea"]),
  diamond: row("diamond", "Diamond world", ["rock"]),
  living: row("living", "Living light", ["green"]),
  broken: row("broken", "Broken world", ["rock"]),
  aurora: row("aurora", "Aurora world", ["ice"]),
  twins: row("twins", "Twin worlds", ["sea"]),
  tail: row("tail", "Boiling giant", ["giant"], { from: 700 }),
  vast: row("vast", "Giant with vast rings", ["giant"], { to: 400 }),
});
const AT = Object.freeze({ "p:teegardens-star:1": "eye", "p:van-maanens-star:2": "diamond", "p:eta-cassiopeiae:4": "living", "p:sirius:3": "broken", "p:ross-248:4": "aurora", "p:61-cygni:2": "twins", "p:51-pegasi:1": "tail", "p:epsilon-eridani:4": "vast" });
// The other of twin worlds, which is a world of its own (stars.js `twinOf`).
export const SECOND = "second";
export const EVERY = 9;
const FAR = /^p:[rm]\d/;
// (Where a young people lives, homes.js, and is no exotic world besides.)
const LIVED = new Set(["p:r349-1:3", "p:r146-2:3", "p:r21-1:3", "p:r15-1:4", "p:r83-1:4"]);
/** Which of EXOTICS a world is, by its key there; "second" for the other of twin worlds; "" for any other. */
export const exoticKey = ({ key, kind, warm = 0, twinOf = "" }) => {
  if (twinOf) return SECOND; if (Object.hasOwn(AT, key)) return AT[key]; if (!FAR.test(key) || LIVED.has(key)) return "";
  const dice = seedOf(`${key}/exotic`); if (dice % EVERY) return ""; const all = Object.values(EXOTICS).filter(({ kinds, from = 0, to = Infinity }) => kinds.includes(kind) && warm >= from && warm <= to); return all.length ? all[Math.floor(dice / EVERY) % all.length].key : "";
};
