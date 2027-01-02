/*! Open Historia — the nozzle of an engine as large as a hall © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For what is built in a forge (forge.js): `p` where it stands, `along` which way it blows, `k` how wide, in metres from its middle. Its wall is hot, and the fire is at the bottom of it.
import { IS } from "../../made/ships/forge.js";

const TURN = Math.PI * 2;
export const nozzle = (F, p, along, k, fine) => {
  const G = F.frame(p, Math.abs(along[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], along), many = fine ? 28 : 14, wall = (a, z, q) => F.on(G, Math.cos(a) * q, Math.sin(a) * q, z);
  F.turned(p, along, [[-0.3 * k, 1.04 * k, IS.works], [0, 1.04 * k, IS.plate], [0.14 * k, 0.9 * k, IS.works], [0.18 * k, 0.78 * k, IS.bright], [0.26 * k, 0.78 * k, IS.plate], [0.8 * k, 0.96 * k, IS.works], [0.86 * k, 1.02 * k, IS.bright], [0.92 * k, 1.02 * k, IS.works], [0.92 * k, 0.92 * k, IS.works]], { many });
  for (let n = 0; n < many; n += 1) { const a = (n / many) * TURN, b = ((n + 1) / many) * TURN, m = (a + b) / 2, into = [0, 1, 2].map((i) => -G.X[i] * Math.cos(m) - G.Y[i] * Math.sin(m)); F.quad(wall(a, 0.92 * k, 0.92 * k), wall(b, 0.92 * k, 0.92 * k), wall(b, 0.45 * k, 0.74 * k), wall(a, 0.45 * k, 0.74 * k), { is: IS.hot, dims: [0.25, 0.25, 1, 1], out: into }); F.quad(F.on(G, 0, 0, 0.45 * k), wall(a, 0.45 * k, 0.74 * k), wall(m, 0.45 * k, 0.74 * k), wall(b, 0.45 * k, 0.74 * k), { is: IS.flame, luck: 0.3, out: along }); }
};
