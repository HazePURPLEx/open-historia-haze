/*! Open Historia — the exotic worlds round other stars © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A few worlds are like no other of their kind, and each of these is something astronomers have found or expect to find. Which one a world is comes from
// its key, like its other looks (worldTypes.js), so nothing of it is kept; what it is worth stays with its kind. Near the Sun they are chosen by hand (AT),
// farther out one world in EVERY is one. Pure.
import { seedOf } from "../../../runtime/space/age/madeGround.js";

const row = (exotic, name, kinds, more = {}) => Object.freeze({ exotic, name, kinds: Object.freeze(kinds), ...more });
// `odd`: how its ball is drawn (globeGl.js). `locked`: one side always faces its star. `side`: where the light comes from when he is close, for what is best
// seen at dusk. `wide`: how much farther off all of it is seen whole. `paint`, `style`, `sea`: as in worldTypes.js. `globe`: a giant's skin (globes.js).
const ROCK = ["#2a2523", "#574a42", "#94826f", "#3a2a24"];
export const EXOTIC = Object.freeze({
  eye: row("eye", "eye world", ["sea"], { odd: 1, locked: true, paint: ["#8fb4c6", "#d3e2ea", "#f7fbfd", "#6d97b0"], style: "eye", sea: [0.7, 1.05, 1.2] }),
  diamond: row("diamond", "diamond world", ["rock"], { odd: 2, paint: ["#0b0c0e", "#1b1d21", "#cfe4ee", "#e9f6fb"], style: "diamond", sea: [1, 1, 1] }),
  living: row("living", "living light", ["green"], { odd: 3, side: [-0.93, 0.3, -0.02], paint: ["#3f3a2c", "#5d5a40", "#8d8a72", "#4a4430"], style: "", sea: [0.55, 0.95, 1] }),
  broken: row("broken", "broken world", ["rock"], { odd: 4, wide: 1.45, paint: ROCK, style: "broken", sea: [1, 1, 1] }),
  aurora: row("aurora", "aurora world", ["ice"], { odd: 5, side: [-0.86, -0.12, 0.2], paint: ["#1c2f3e", "#46667a", "#b9cdd6", "#22384a"], style: "cracks", sea: [0.6, 0.9, 1] }),
  twins: row("twins", "twin worlds", ["sea"], { twin: true, wide: 1.4, paint: ["#7a6a4c", "#c0a878", "#ead8ac", "#6a7a4c"], style: "", sea: [0.7, 1.35, 1.35] }),
  tail: row("tail", "boiling giant", ["giant"], { from: 700, side: [-0.88, 0.34, 0.3], wide: 1.9, globe: "ember" }),
  vast: row("vast", "giant with vast rings", ["giant"], { to: 400, wide: 2.3, globe: "cream" }),
});
const AT = Object.freeze({ "p:teegardens-star:1": "eye", "p:van-maanens-star:2": "diamond", "p:eta-cassiopeiae:4": "living", "p:sirius:3": "broken", "p:ross-248:4": "aurora", "p:61-cygni:2": "twins", "p:51-pegasi:1": "tail", "p:epsilon-eridani:4": "vast" });
// (The other of twin worlds: dry and red beside the blue one.)
const SECOND = Object.freeze({ exotic: "second", name: "", paint: Object.freeze(["#5e2415", "#a9532c", "#d99a68", "#7a3420"]), style: "dunes", sea: Object.freeze([1, 1, 1]) });
export const EVERY = 9;
const FAR = /^p:[rm]\d/;
/** What a world is of EXOTIC, or null. */
export const exoticOf = ({ key, kind, warm = 0 }) => {
  if (key.endsWith("/twin")) return SECOND; if (Object.hasOwn(AT, key)) return EXOTIC[AT[key]]; if (!FAR.test(key)) return null;
  const dice = seedOf(`${key}/exotic`); if (dice % EVERY) return null; const all = Object.values(EXOTIC).filter(({ kinds, from = 0, to = Infinity }) => kinds.includes(kind) && warm >= from && warm <= to); return all.length ? all[Math.floor(dice / EVERY) % all.length] : null;
};
