/*! Open Historia — made worlds: the light of all lamps in the streets © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// However many there are, they cost nothing when a picture is drawn: they are laid once into one picture from above, a dot for each metre, and every surface looks up there how much light falls on it.
import { DataTexture, DataUtils, HalfFloatType, LinearFilter, RGBAFormat } from "three";
import { rgb } from "./noise.js";

/** `lights`: [x, how high, z, colour, how strong, how long it is along z]. `at`: [from x, from z, to x, to z]. */
export const layLights = (lights, [x0, z0, x1, z1]) => {
  const w = Math.round(x1 - x0), h = Math.round(z1 - z0), sum = new Float32Array(w * h * 4), out = new Uint16Array(w * h * 4);
  for (const [x, y, z, hex, strong, long = 0] of lights) { const [r, g, b] = rgb(hex), reach = Math.min(26, 5 + y * 4.5), l = long / 2, lum = r * 0.25 + g * 0.6 + b * 0.15; for (let j = Math.max(0, Math.floor(z - l - reach - z0)); j <= Math.min(h - 1, Math.ceil(z + l + reach - z0)); j += 1) for (let i = Math.max(0, Math.floor(x - reach - x0)); i <= Math.min(w - 1, Math.ceil(x + reach - x0)); i += 1) { const dx = x0 + i + 0.5 - x, dz = Math.max(0, Math.abs(z0 + j + 0.5 - z) - l), d2 = dx * dx + dz * dz, k = Math.max(0, 1 - d2 / (reach * reach)), e = (strong * k * k * y * y) / (d2 + y * y), o = (j * w + i) * 4; sum[o] += r * e; sum[o + 1] += g * e; sum[o + 2] += b * e; sum[o + 3] += lum * e; } }
  for (let n = 0; n < sum.length; n += 1) out[n] = DataUtils.toHalfFloat(Math.min(60, sum[n])); const t = new DataTexture(out, w, h, RGBAFormat, HalfFloatType); t.minFilter = t.magFilter = LinearFilter; t.needsUpdate = true; return t;
};
