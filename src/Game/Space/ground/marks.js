/*! Open Historia — what he left on Nova Prime, as models © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One for each life, each in that life's own hand: the Warlord drove a sword into the headland, the Architect set seven columns in a ring that is
// exact to a hair, and the Paragon built a doorway with nothing to shut anybody out. Measures as in buildings.js.
import { Color } from "three";
import { maker } from "./buildings.js";

const paint = (hex) => new Color(hex), IRON = paint("#4a4f57"), EDGE = paint("#8d949c"), DARK = paint("#5b554c"), PALE = paint("#e4e0d4"), FLOOR = paint("#b9b2a2"), GOLD = paint("#c8963e");
const MARKS = {
  headland: (m) => { m.round(0, 0, [[0, 0.52], [0.12, 0.46], [0.26, 0.3], [0.4, 0.13]], DARK, { sides: 9 }); m.box(0, 0, 0.055, 0.018, 1.42, IRON, { y: 0.3 }).box(0, 0, 0.02, 0.026, 1.42, EDGE, { y: 0.3 }).box(0, 0, 0.27, 0.04, 1.5, GOLD, { y: 1.42 }).box(0, 0, 0.032, 0.032, 1.8, DARK, { y: 1.5 }).round(0, 0, [[1.8, 0.03], [1.85, 0.06], [1.91, 0.03]], GOLD, { sides: 10 }); },
  river: (m) => { m.round(0, 0, [[-0.3, 0.78], [0.05, 0.78]], FLOOR, { sides: 42 }); for (let n = 0; n < 7; n += 1) { const t = (n / 7) * Math.PI * 2, x = Math.cos(t) * 0.6, z = Math.sin(t) * 0.6; m.box(x, z, 0.075, 0.075, 0.11, PALE, { y: 0.05 }).round(x, z, [[0.11, 0.055], [1.12, 0.048]], PALE, { sides: 14 }).box(x, z, 0.075, 0.075, 1.2, PALE, { y: 1.12 }); } m.box(0, 0, 0.09, 0.09, 0.2, GOLD, { y: 0.05 }); },
  bay: (m) => { m.box(0, 0.06, 0.56, 0.34, 0.06, FLOOR, { y: -0.3 }).box(0, 0, 0.48, 0.24, 0.12, FLOOR, { y: 0.06 }); for (const x of [-0.32, 0.32]) m.box(x, 0, 0.075, 0.09, 1.04, PALE, { y: 0.12 }); m.box(0, 0, 0.47, 0.11, 1.2, PALE, { y: 1.04 }).box(0, 0, 0.36, 0.075, 1.27, PALE, { y: 1.2 }); },
};
export const markShape = (shore) => { const m = maker(); MARKS[shore](m); return m.done(); };
