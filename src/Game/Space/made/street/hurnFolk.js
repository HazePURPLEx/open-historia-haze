/*! Open Historia — made worlds: who is in the Hurn's street, and what they do there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For walkers.js. Only the corner at the forge so far. The forge stands at x 6 and further right, from z -5.2 to -17.6; its counter is at x 6.9, its anvils at x 9 and 10.2 (scripts/space-age/made-worlds/hurn/street.py).
const LEFT = -Math.PI / 2, RIGHT = Math.PI / 2;
export const HURN_FOLK = Object.freeze([
  // The smiths: one at the near anvil, one who looks after the iron as it runs, one behind the counter.
  { who: "coat-man", house: "dhorn", tall: 1.05, does: "hammer", at: [9.48, -11.4], turn: LEFT }, { who: "coat-woman", house: "varr", tall: 1.02, does: "stand", at: [9.95, -14.6], turn: -0.99 }, { who: "coat-man", house: "varr", tall: 1.0, does: "lean", at: [7.74, -9.7], turn: LEFT },
  // At the counter and before it: a customer, two who talk.
  { who: "armour-woman", house: "keld", tall: 1.04, does: "stand", at: [6.0, -9.05], turn: RIGHT - 0.35 }, { who: "coat-man", house: "keld", tall: 1.06, does: "talk", at: [4.05, -10.4], turn: 0.28 }, { who: "armour-woman", house: "dhorn", tall: 1.0, does: "talk", at: [4.35, -9.35], turn: 0.28 + Math.PI },
  // The guard at the gate of horns, and those who pass or wait for the tram.
  { who: "guard", house: "dhorn", tall: 1.08, does: "stand", at: [4.5, -20.9], turn: -0.5 },
  { who: "coat-woman", house: "ovrane", tall: 1.03, does: "walk", way: [[-0.45, -24], [-0.35, -12], [-0.45, -1.5]], part: 0.55, rest: 4 }, { who: "coat-man", house: "durrow", tall: 1.0, does: "walk", way: [[0.6, -2], [0.55, -14], [0.65, -30]], part: 0.35, rest: 5 }, { who: "armour-woman", house: "ovrane", tall: 1.06, does: "walk", way: [[-1.5, -32], [-1.4, -18], [-1.6, -5]], part: 0.3, rest: 3 }, { who: "guard", house: "keld", tall: 1.05, does: "walk", way: [[3.95, -32], [3.95, -22.6]], part: 0.1, rest: 6 },
  { who: "coat-woman", house: "dhorn", tall: 0.99, does: "talk", at: [-2.35, -15.2], turn: -3.03 }, { who: "coat-man", house: "ovrane", tall: 1.03, does: "stand", at: [-2.45, -16.1], turn: 0.11 },
]);
/** The fires they are lit by: the iron that runs, the furnace, the channel, the tram's doors. */
export const HURN_FIRES = Object.freeze([{ at: [8.4, 2.3, -14.9], colour: "#ffb066", strong: 60, reach: 11 }, { at: [8.2, 2.9, -9.4], colour: "#ffb878", strong: 30, reach: 10 }, { at: [2.2, 0.5, -11], colour: "#ff7a28", strong: 16, reach: 8 }, { at: [-2.6, 2.4, -13], colour: "#ffc088", strong: 30, reach: 12 }]);
/** All of it, as createWalkers takes it. */
export default { rows: HURN_FOLK, fires: HURN_FIRES, folder: "space-age/made/street/hurn/folk/", seen: 0.35 };
