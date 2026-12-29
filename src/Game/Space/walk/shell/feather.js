/*! Open Historia — the feathers of pearl that the Ouranth cover everything with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { cross, plus, tone, unit } from "./grow.js";
import { HUES, SHELL_KIND } from "./look.js";

/** A feather of pearl: from `p` along `way`, its face to `out`. `cup`: its sides stand back; `bow`: it bends away from `out` on its way; `tip`: its end turns out again. */
export const feather = (g, p, way, out, long, wide, { cup = 0.22, bow = 0.06, tip = 0.14, luck = 0.3, hex = HUES.feather, nu = 4, nv = 6, fat = 0.62 } = {}) => {
  if (g.level) { nu = 2; nv = Math.min(nv, g.level > 2 ? 3 : 4); }
  const z = unit(way), d = out[0] * z[0] + out[1] * z[1] + out[2] * z[2], n = unit(plus(out, z, -d)), x = cross(z, n), c = tone(hex), rows = Array.from({ length: nv + 1 }, (_, i) => { const t = i / nv, w = (wide / 2) * (0.12 + 0.88 * Math.sin(Math.PI * Math.min(1, t ** fat * 0.985 + 0.012)) ** 0.75) * (t === 1 ? 0.03 : 1), off = -bow * long * t * t + tip * long * Math.max(0, t - 0.55) ** 2 * 3; return Array.from({ length: nu + 1 }, (__, j) => { const s = (j / nu) * 2 - 1; return plus(plus(plus(p, z, long * t), x, s * w), n, off - cup * w * s * s); }); });
  return g.grid(rows, (i, j) => [SHELL_KIND.feather, c, luck, (j / nu) * 2 - 1, i / nv], () => plus(p, n, -9999), false);
};
