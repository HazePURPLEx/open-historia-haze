/*! Open Historia — the colours of a harbour, for each look of a station © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One harbour, built once (hall.js inside, look.js outside, stands.js what stands in it), in the colours of whoever built the station. A look (look.js LOOKS) says as `harbour` only what is other than this.
export const HUMAN = Object.freeze({
  /** Inside, as walk/stuff.js has colours: the wall, its foot, what is dark, the frame of the glass, ribs, lines and stripes, the deck, the grating along the wall, the lift. */
  wall: "#cfd0cd", foot: "#747b81", dark: "#33383d", frame: "#9aa1a6", rib: "#4c545b", line: "#c79a3f", deck: "#7d8388", grate: "#8b9298", end: "#a3a8aa", shaft: "#c9cbc9", pipes: ["#8f979d", "#a8452f", "#8f979d", "#6c757c"],
  /** What the lamps under the roof throw, the dust in it (null: warm), the light all round, and the fire of the power plant (null: as it is). `tint`: over all that stands about. */
  pool: [2.3, 1.9, 1.38], air: null, fill: [0.9, 0.86, 0.78], fire: null, tint: [1, 1, 1],
  /** What is written on signs and on the job board: the words, the board, its lines, what stands out, and what is quiet. */
  ink: { sign: "#fff3df", board: "#0c1216", rule: "#26323a", words: "#f1f4f6", bright: "#dba94c", quiet: "#aab4ba" },
  /** The light in its street: from above, from its lamps and over the tables of its bar. */
  day: [1, 0.95, 0.86], post: [2, 1.36, 0.74], table: [2.3, 1.25, 0.52],
  /** Where somebody builds otherwise: `street` (as street.js streetOf), `stuff` (more kinds for walk/stuff.js), `hall` (the shape of a harbour, for hall.js), `cart` (what is pushed through it, for hands.js), `seen` and `mouth` (the same from outside, for look.js). `soft`: how much of `fill` comes from everywhere, so that white walls stay white in the shade. `pane`: what mirrors in the glass over it. `lit`: how bright the windows of its houses are, where that is more than in ours. */
  street: null, pane: [0.42, 0.44, 0.45], soft: 0, lit: 0, stuff: null, hall: null, cart: null, seen: null, mouth: null,
  /** Seen from outside: paints of look.js that are other here ({ <name>: { paint, … } }), and the lamps round the mouth: all of them, and every fourth. */
  paints: {}, lamps: [[1, 0.93, 0.8], [0.3, 1, 0.45]],
});
/** All of it for one look. */
export const tonesOf = (its) => ({ ...HUMAN, ...its?.harbour });
