/*! Open Historia — how the exotic worlds round other stars look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Which world is which is runtime/space/age/exotic.js, and what it gives him exoticGifts.js there. Pure.
import { exoticKey, EXOTICS, SECOND } from "../../../runtime/space/age/exotic.js";
import { YOUNG, youngBall } from "./youngGl.js";

const row = (exotic, more = {}) => Object.freeze({ exotic, name: EXOTICS[exotic]?.name || "", ...more });
// `odd`: how its ball is drawn (globeGl.js). `locked`: one side always faces its star; how far round it he first sees it from. `side`: where the light comes from when he is close, for what is best
// seen at dusk. `wide`: how much farther off all of it is seen whole. `paint`, `style`, `sea`: as in worldTypes.js. `globe`: a giant's skin (globes.js).
const ROCK = ["#2a2523", "#574a42", "#94826f", "#3a2a24"];
export const EXOTIC = Object.freeze({
  eye: row("eye", { odd: 1, locked: 0.62, paint: ["#8fb4c6", "#d3e2ea", "#f7fbfd", "#6d97b0"], style: "eye", sea: [0.7, 1.05, 1.2] }),
  diamond: row("diamond", { odd: 2, paint: ["#0b0c0e", "#1b1d21", "#cfe4ee", "#e9f6fb"], style: "diamond", sea: [1, 1, 1] }),
  living: row("living", { odd: 3, side: [-0.93, 0.3, -0.02], paint: ["#3f3a2c", "#5d5a40", "#8d8a72", "#4a4430"], style: "", sea: [0.55, 0.95, 1] }),
  broken: row("broken", { odd: 4, wide: 1.45, paint: ROCK, style: "broken", sea: [1, 1, 1] }),
  aurora: row("aurora", { odd: 5, side: [-0.86, -0.12, 0.2], paint: ["#1c2f3e", "#46667a", "#b9cdd6", "#22384a"], style: "cracks", sea: [0.6, 0.9, 1] }),
  twins: row("twins", { twin: true, wide: 1.4, paint: ["#7a6a4c", "#c0a878", "#ead8ac", "#6a7a4c"], style: "", sea: [0.7, 1.35, 1.35] }),
  tail: row("tail", { locked: 1.2, wide: 1.9, globe: "ember" }),
  vast: row("vast", { wide: 2.3, globe: "cream" }),
  // (The other of twin worlds: dry and red beside the blue one.)
  [SECOND]: row(SECOND, { wide: 1.4, paint: ["#5e2415", "#a9532c", "#d99a68", "#7a3420"], style: "dunes", sea: [1, 1, 1] }),
});
// The homes of the other peoples (homesGl.js, youngGl.js), under the names runtime/space/age/homes.js gives them. `air`: air and warmth as it is drawn from near by. Seen as a small ball it has
// its `paint` and `sea`, with `water` (0 to 100) and `haze` in place of the world's own.
const ball = (odd, paint, more = {}) => row("", { odd, side: [-0.74, 0.34, 0.52], paint, style: "patches", sea: [1, 1, 1], air: [55, 60, 0, 0], water: 0, haze: 0, ...more });
export const HOME_LOOKS = Object.freeze({
  kept: ball(11, ["#15191d", "#2a3138", "#4a5661", "#16303f"], { side: [-0.8, 0.22, 0.34], air: [52, 50, 0, 0] }),
  forge: ball(12, ["#0c0a0a", "#1c1817", "#332a26", "#ff7a22"], { side: [-0.7, 0.4, 0.45], air: [0, 40, 0, 0], style: "strata" }),
  mind: ball(13, ["#0e1114", "#1c2126", "#30383f", "#8fd0e4"], { wide: 1.1, side: [-0.75, 0.42, 0.45], air: [0, 40, 0, 0], style: "cracks" }),
  hurn: ball(14, ["#5c2312", "#a04a24", "#c27a48", "#6e2c18"], { side: [-0.8, 0.3, 0.3], air: [14, 55, 3, 0], style: "dunes" }),
  liss: ball(15, ["#1f7f86", "#48b0a8", "#d8d2b0", "#5a8a5c"], { wide: 1.35, side: [-0.62, 0.4, 0.62], air: [80, 75, 95, 62], sea: [1, 2, 1.7], water: 84, haze: 60 }),
  // (A world the Liss settled beside their home: a sea under ice from pole to pole, made/system/.)
  ismere: ball(0, ["#7f9fb0", "#a9c0cc", "#cfdce2", "#3f7288"], { side: [-0.7, 0.36, 0.5], air: [42, 12, 0, 0], style: "cracks", haze: 24 }),
  kessari: ball(0, ["#7a5228", "#c08a4a", "#e2bd82", "#4d3420"], { side: [-0.78, 0.36, 0.4], air: [40, 78, 4, 4], style: "dunes" }),
  green: ball(0, ["#21401f", "#3d6b30", "#7f9a4e", "#2c5247"], { side: [-0.7, 0.4, 0.5], air: [84, 84, 62, 90], sea: [0.55, 1.15, 1.05], water: 48, haze: 40 }),
  naiun: ball(18, ["#0e1c33", "#1d4468", "#2f6fa8", "#3a3a5c"], { side: [-0.82, 0.36, -0.02], air: [82, 70, 60, 20], sea: [0.35, 0.8, 1.4], water: 96, haze: 50 }),
  velune: ball(0, ["#4a3d5c", "#7d6e8c", "#cdbfa8", "#3a4a5c"], { side: [-0.72, 0.4, 0.5], air: [76, 60, 50, 40], sea: [0.6, 0.9, 1.3], water: 42, haze: 55 }),
  thrum: ball(16, ["#1d1511", "#3a2a20", "#5a4434", "#e8862a"], { wide: 1.35, side: [-0.7, 0.45, 0.45], air: [0, 40, 0, 0], style: "cracks" }),
  ouranth: ball(17, ["#4a2a14", "#a8571c", "#f0a040", "#39424e"], { wide: 1.25, side: [-0.75, 0.45, 0.42], air: [0, 40, 0, 0] }),
  ...Object.fromEntries(YOUNG.map((_, n) => { const { thin, paint, ...more } = youngBall(n + 1); return [`y${n + 1}`, ball(101 + n, paint, { ...more, ...(thin ? { air: [30, 60, 0, 0] } : {}) })]; })),
});
/** How an exotic world looks, or null for any other. */
export const exoticOf = (world) => EXOTIC[exoticKey(world)] || null;
