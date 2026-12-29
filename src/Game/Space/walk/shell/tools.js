/*! Open Historia — small things that several works of the Ouranth share © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { tone } from "./grow.js";
import { HUES, SHELL_KIND } from "./look.js";

const { dish } = SHELL_KIND, TURN = Math.PI * 2;
/** The dish in the ground that a thing hangs over, with a rim worn round. */
export const under = (b, x, z, r, low) => {
  const n = low ? 24 : 72, rings = low ? [[0, 0.05], [0.9, 0.16], [1, 0.30], [1.04, 0]] : [[0.001, 0.05], [0.3, 0.05], [0.32, 0.10], [0.62, 0.11], [0.64, 0.16], [0.90, 0.18], [0.93, 0.27], [0.965, 0.33], [1.0, 0.33], [1.03, 0.27], [1.05, -0.05]], hex = tone(HUES.slate);
  return b.grid(rings.map(([q, y]) => Array.from({ length: n }, (_, k) => { const a = (k / n) * TURN; return [x + Math.cos(a) * q * r, y * Math.min(1, 0.4 + r * 0.1), z + Math.sin(a) * q * r]; })), (i) => [dish, hex, 0.3, rings[i][0], i], () => [x, -r * 3, z]);
};

