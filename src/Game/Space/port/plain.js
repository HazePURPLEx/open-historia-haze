/*! Open Historia — the land round a space port on the Earth: only that, and nothing of the rest of the Earth © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Nobody flies over the Earth's ground: he chooses a port and is in it. So nothing is fetched and nothing measured. The field is level, the land round it is open and gentle, and what stands on the edge
// of the sky is hills, mountains or the sea, as it suits the place. The same questions as open/real.js answers. Pure; it runs beside the picture (open/worker.js) and in it.
import { ripple, smooth } from "../open/height.js";
import { CROWNS, growsBy, LITTER, richer, warmAt, woodedAt, woodsAt } from "../open/real.js";
import { BLOWN, builtOf, levelFor, portAxes } from "./plan.js";

const RAD = Math.PI / 180, ROCK = [[0.17, 0.155, 0.135], [0.3, 0.2, 0.13]], SNOW = [0.84, 0.88, 0.94], SAND = [0.5, 0.41, 0.27], SHINGLE = [0.23, 0.22, 0.2], NONE = -1e9;
/** How high the hills are at the edge of the sky, in metres, where they begin and where they are as high as they get, by what the port is built of (plan.js builtOf); and how high its field lies over the sea. */
const HILLS = Object.freeze({ dry: [230, 2600, 15000], mild: [260, 2200, 14000], cold: [1050, 1700, 7000] }), HIGH = 7;
/** What the land round a port is of: { hue: its colour in light, warm: degrees over the year }, out of the Earth's own picture of colours (`base`), which the game has already. Water doesn't count. */
export const landAt = (base, { lng, lat }) => {
  const sum = [0, 0, 0], c = [0, 0, 0]; let many = 0; for (let j = -2; j <= 2; j += 1) for (let i = -2; i <= 2; i += 1) { const x = (((Math.floor(((lng + 180) / 360) * base.w) + i) % base.w) + base.w) % base.w, y = Math.max(0, Math.min(base.h - 1, Math.floor(((90 - lat) / 180) * base.h) + j)), n = (y * base.w + x) * 4; for (let k = 0; k < 3; k += 1) c[k] = (base.data[n + k] / 255) ** 2; if (c[2] > c[1] * 1.04 && c[2] > c[0]) continue; many += 1; for (let k = 0; k < 3; k += 1) sum[k] += c[k]; }
  return { hue: many ? richer(sum.map((v) => v / many)) : [0.14, 0.15, 0.07], warm: warmAt(lat, 0) };
};
/** What light the land of createPlain's `plain` throws up at what stands on it: snow a good deal, sand a warm one. */
export const underOf = ({ land: { hue, warm } }) => ({ dry: [0.3, 0.215, 0.14], mild: [0.21, 0.215, 0.175], cold: [0.42, 0.45, 0.5] })[builtOf(warm, growsBy(hue))];
/** `port`: { lng, lat, turn, freighters or launch }; `land`: landAt's; `sea`: which way the sea lies, by the compass, and how far off its shore is: { way, off }, or null; `look`: as real.js takes it. */
export const createPlain = ({ radius, look, plain: { port: at_, land, sea = null } }) => {
  const port = { turn: 0, ...at_, high: HIGH }, flat = levelFor(port, radius), { up, east, south } = portAxes({ ...port, turn: 0 }), { hue, warm } = land, grows = growsBy(hue), kind = builtOf(warm, grows), [tall, from, to] = HILLS[kind], own = { high: 0, water: NONE, hue: [0, 0, 0], patch: [0, 0] }, way = sea && [Math.sin(sea.way * RAD), -Math.cos(sea.way * RAD)];
  // (Metres east and south of its middle. Past the edge of the sky it is all the same.)
  const on = [0, 0], here = (x, y, z) => { on[0] = (x * east[0] + y * east[1] + z * east[2]) * radius; on[1] = (x * south[0] + y * south[1] + z * south[2]) * radius; return x * up[0] + y * up[1] + z * up[2] > 0; };
  const high = (X, Y, Z, front, fine) => {
    const [a, b] = on, far = Math.hypot(a, b), fold = (wide, by) => 1 - 2 * Math.abs(ripple(X / wide + by, Y / wide, Z / wide)), swell = ripple(X / 1900, Y / 1900 + 3, Z / 1900) * 9 + ripple(X / 420, Y / 420, Z / 420) * 2.4; if (!front || far > 90000) return HIGH;
    let much = smooth(from, to, far), its = HIGH + swell * smooth(250, 1100, far), shore = 1e9; if (way) { shore = sea.off + 260 * ripple(X / 900, Y / 900 + 11, Z / 900) + 70 * ripple(X / 260, Y / 260, Z / 260) - (a * way[0] + b * way[1]); much *= smooth(200, 5200, shore); }
    if (much > 0) { const ridge = fold(5200, 3) ** 2 * 0.62 + (fine < 900 ? fold(1900, 7) ** 2 * 0.28 : 0.12) + (fine < 260 ? fold(640, 1) * 0.1 : 0.05); its += much * tall * Math.max(0, ridge - 0.16) * (0.75 + 0.9 * (ripple(X / 13000, Y / 13000, Z / 13000 + 5) + 0.25)); }
    if (shore < 420) its = its * smooth(-10, 420, shore) + (shore > 0 ? 0.35 + shore * 0.012 : shore * 0.05) * (1 - smooth(-10, 420, shore)); return Math.max(-30, its);
  };
  const at = (x, y, z, fine = 0, colour = false) => {
    const front = here(x, y, z), X = x * radius, Y = y * radius, Z = z * radius; let h = high(X, Y, Z, front, fine); const { even, low } = flat(x, y, z, fine); if (even > 0) h += (HIGH - 0.45 - low - h) * even; else if (fine < 24) h += (ripple(X / 37, Y / 37, Z / 37) * 0.8 + ripple(X / 15, Y / 15, Z / 15) * 0.3) * smooth(0.4, 5, h); if (even > 0 && fine < 24) h += ripple(X / 15, Y / 15, Z / 15) * 0.12 * (1 - even);
    own.high = h; own.water = sea && even < 0.98 ? 0 : NONE; own.patch[0] = 0;
    if (colour) {
      const n1 = ripple(X / 2600, Y / 2600, Z / 2600), n2 = ripple(X / 700 + 7, Y / 700, Z / 700), n3 = ripple(X / 190, Y / 190 + 5, Z / 190), much = 1 + n1 * 0.3 + n2 * 0.34 + n3 * 0.26, { hue: c } = own; for (let k = 0; k < 3; k += 1) c[k] = hue[k] * much;
      // (Steep land is bare rock, the heights of a cold place have snow, and by the sea it is sand or stones.)
      if (h > 40) { const d = 60 / radius, a = on[0], b = on[1]; on[0] = a + 60; const e = high(X + east[0] * d * radius, Y + east[1] * d * radius, Z + east[2] * d * radius, front, fine); on[0] = a; on[1] = b + 60; const s = high(X + south[0] * d * radius, Y + south[1] * d * radius, Z + south[2] * d * radius, front, fine), steep = Math.hypot(e - h, s - h) / 60, bare = smooth(0.3, 0.75, steep + n3 * 0.3) * 0.85, rock = ROCK[kind === "dry" ? 1 : 0], white = kind === "cold" ? smooth(130, 420, h + n2 * 260) * (1 - 0.8 * smooth(0.55, 1, steep)) : 0; for (let k = 0; k < 3; k += 1) { c[k] += (rock[k] * (1 + n3 * 0.5) - c[k]) * bare; c[k] += (SNOW[k] - c[k]) * white; } }
      if (kind === "cold") { const lies = smooth(-0.62, -0.24, n2 + n3 * 0.7) * 0.92; for (let k = 0; k < 3; k += 1) c[k] += (SNOW[k] * 0.86 - c[k]) * lies; }
      // (Sand from the open steppe lies in it, the same that has blown onto the field.)
      if (kind === "dry") { const drifts = smooth(-0.12, 0.34, n2 + n3 * 0.7), lies = 0.25 + 0.55 * drifts; own.patch[0] = 0.35 + 0.55 * drifts; for (let k = 0; k < 3; k += 1) c[k] += (BLOWN[k] * 0.8 - c[k]) * lies; }
      // (Under a rainforest lies what fell from it, and from further off than its trees are drawn a wood is a dark patch.)
      if (grows > 0.5) {
        const its = woodsAt(at_.lat, Math.max(0, h), grows), dry_ = even < 1 ? 1 - even : 0; if (fine < 12) { const lies = its.wet * smooth(-0.6, 0.2, n3 + 0.3) * 0.75 * dry_; for (let k = 0; k < 3; k += 1) c[k] += (LITTER[k] - c[k]) * lies; }
        if (fine > 14 && fine < 1500) { const much = dry_ * (its.trees + its.firs) * smooth(14, 30, fine) * smooth(1500, 300, fine) * (sea ? smooth(1, 6, h) : 1), wood = Math.max(woodedAt(X, Y, Z, 0), its.wet); for (let k = 0; k < 3; k += 1) c[k] = c[k] * (1 + 0.25 * much * (1 - wood)) + (CROWNS[k] * (1 + n3) - c[k]) * 0.72 * much * wood; }
      }
      if (sea && h < 5) { const shore = smooth(3.4, 1.4, h + n3 * 1.6), its = warm > 9 ? SAND : SHINGLE; for (let k = 0; k < 3; k += 1) c[k] += (its[k] * (1 + n3 * 0.3) - c[k]) * shore; }
    } return own;
  };
  return {
    at, radius, sea: look.sea, lush: false, grows: growsBy, dry: 0.4, version: 1, ports: [port], begin: async () => true, hasStreets: () => false, known: () => true, level: (x, y, z) => { const { high: h, water } = at(x, y, z, 1500); return Math.max(h, water); }, warm: () => warm, lushAt: () => grows,
    wooded: (x, y, z) => woodedAt(x * radius, y * radius, z * radius, 0), woods: (x, y, z) => { here(x, y, z); return woodsAt(at_.lat, Math.max(0, high(x * radius, y * radius, z * radius, true, 700)), grows); },
  };
};
