/*! Open Historia — how the exotic worlds round other stars look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Which world is which is runtime/space/age/exotic.js, and what it gives him exoticGifts.js there. Pure.
import { exoticKey, EXOTICS, SECOND } from "../../../runtime/space/age/exotic.js";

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
// The homes of the races (homesGl.js): seven great worlds, and `y1` to `y30`, those of the young peoples. No world in the game is one of them yet.
export const HOME_LOOKS = Object.freeze({
  kept: row("", { odd: 11, side: [-0.80, 0.22, 0.34], paint: ROCK, style: "", sea: [1, 1, 1] }),
  forge: row("", { odd: 12, side: [-0.70, 0.40, 0.45], paint: ROCK, style: "", sea: [1, 1, 1] }),
  mind: row("", { odd: 13, wide: 1.1, side: [-0.75, 0.42, 0.45], paint: ROCK, style: "", sea: [1, 1, 1] }),
  hurn: row("", { odd: 14, side: [-0.80, 0.30, 0.30], paint: ROCK, style: "", sea: [1, 1, 1] }),
  liss: row("", { odd: 15, wide: 1.35, side: [-0.62, 0.40, 0.62], paint: ROCK, style: "", sea: [1, 1, 1] }),
  thrum: row("", { odd: 16, wide: 1.35, side: [-0.70, 0.45, 0.45], paint: ROCK, style: "", sea: [1, 1, 1] }),
  ...Object.fromEntries(Array.from({ length: 30 }, (_, n) => [`y${n + 1}`, row("", { odd: 101 + n, side: [-0.74, 0.34, 0.52], paint: ROCK, style: "", sea: [1, 1, 1] })])),
  ouranth: row("", { odd: 17, wide: 1.25, side: [-0.75, 0.45, 0.42], paint: ROCK, style: "", sea: [1, 1, 1] }),
});
/** How an exotic world looks, or null for any other. */
export const exoticOf = (world) => EXOTIC[exoticKey(world)] || HOME_LOOKS[exoticKey(world)] || null;
