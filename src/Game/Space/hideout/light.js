/*! Open Historia — the light of some hundred lamps at once © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A graphics card can't work out some hundred lamps for each point of a picture. They don't move here, so how much of their light comes to each place of the hall, and from where, is worked out once and
// kept in two small blocks of numbers; everything in the hall looks its own light up in them (LIT). A lamp behind the rock doesn't shine through it.
import { ClampToEdgeWrapping, Data3DTexture, DataUtils, HalfFloatType, LinearFilter, RGBAFormat, Vector3 } from "three";
import { atOnce } from "../ground/laidOut.js";
import { HALL } from "./cave.js";

const CELL = 4, SOFT = 5, BRIGHT = [0.3, 0.55, 0.15];
/** `lamps`: [{ at: [x, y, z], hue: [r, g, b], much, reach }]; `far`: cave.js's. Gives the uniforms LIT needs. */
export const createLight = (lamps, far) => atOnce(lightSteps(lamps, far));
/** The same, a little at a time (ground/laidOut.js between). */
export function* lightSteps(lamps, far) {
  const { from, to, low, high, wide } = HALL, nx = Math.ceil((to - from) / CELL) + 1, ny = Math.ceil((high - low) / CELL) + 1, nz = Math.ceil((wide * 2) / CELL) + 1, many = nx * ny * nz, light = new Float32Array(many * 4), ways = new Float32Array(many * 4);
  for (const { at: [x, y, z], hue, much, reach = 40 } of lamps) {
    const r = Math.ceil(reach / CELL), ci = Math.round((x - from) / CELL), cj = Math.round((y - low) / CELL), ck = Math.round((z + wide) / CELL), worth = hue[0] * BRIGHT[0] + hue[1] * BRIGHT[1] + hue[2] * BRIGHT[2]; yield;
    for (let k = Math.max(0, ck - r); k <= Math.min(nz - 1, ck + r); k += 1) for (let j = Math.max(0, cj - r); j <= Math.min(ny - 1, cj + r); j += 1) for (let i = Math.max(0, ci - r); i <= Math.min(nx - 1, ci + r); i += 1) {
      const dx = x - (from + i * CELL), dy = y - (low + j * CELL), dz = z - (-wide + k * CELL), d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2); if (d > reach) continue; let free = 1; if (d > 7) for (let n = 1; n < 6; n += 1) free = Math.min(free, Math.max(0, Math.min(1, 0.6 + far(x - (dx * n) / 6, y - (dy * n) / 6, z - (dz * n) / 6) * 0.35))); if (free <= 0) continue;
      const fade = 1 - (d / reach) ** 2, e = (much * free * fade * fade) / (d2 + SOFT * SOFT), o = ((k * ny + j) * nx + i) * 4; light[o] += hue[0] * e; light[o + 1] += hue[1] * e; light[o + 2] += hue[2] * e; const w = (worth * e) / Math.max(d, 1); ways[o] += dx * w; ways[o + 1] += dy * w; ways[o + 2] += dz * w; ways[o + 3] += worth * e;
    }
  }
  for (let o = 0; o < many * 4; o += 4) { const all = ways[o + 3] || 1, l = Math.hypot(ways[o], ways[o + 1], ways[o + 2]), k = l > 0 ? 1 / l : 0; ways[o] *= k; ways[o + 1] *= k; ways[o + 2] *= k; ways[o + 3] = Math.min(1, l / all); }
  yield; const block = (rows) => { const half = new Uint16Array(rows.length); for (let n = 0; n < rows.length; n += 1) half[n] = DataUtils.toHalfFloat(rows[n]); const t = new Data3DTexture(half, nx, ny, nz); t.format = RGBAFormat; t.type = HalfFloatType; t.minFilter = t.magFilter = LinearFilter; t.wrapS = t.wrapT = t.wrapR = ClampToEdgeWrapping; t.needsUpdate = true; return t; };
  const lampLight = { value: block(light) }; yield; const lampWay = { value: block(ways) }; yield;
  return { lampLight, lampWay, lampLow: { value: new Vector3(from - CELL / 2, low - CELL / 2, -wide - CELL / 2) }, lampSpan: { value: new Vector3(nx, ny, nz).multiplyScalar(CELL) }, lampMuch: { value: 1 } };
}
/** lampsAt(where, which way it faces, the way to the eye, how rough): what comes back of the lamps' light, [as the colour takes it, as a shine]. */
export const LIT = `uniform highp sampler3D lampLight;uniform highp sampler3D lampWay;uniform vec3 lampLow,lampSpan;uniform float lampMuch;
void lampsAt(vec3 at,vec3 n,vec3 v,float rough,out vec3 soft_,out vec3 shine_){vec3 q=(at+n*2.6-lampLow)/lampSpan;vec3 c=texture(lampLight,q).rgb*lampMuch;c/=1.+.16*dot(c,vec3(.3,.55,.15));vec4 w=texture(lampWay,q);vec3 d=normalize(w.xyz+vec3(0.,1e-4,0.));float s=dot(n,d);soft_=c*mix(1.,.16+1.75*max(0.,s*.8+.2),w.w*.9);float g=max(.09,rough*rough),nh=max(dot(n,normalize(d+v)),0.),t=nh*nh*(g*g-1.)+1.;shine_=c*min(6.,g*g/(3.14*t*t))*max(0.,s*.7+.3)*.5*w.w;}`;
