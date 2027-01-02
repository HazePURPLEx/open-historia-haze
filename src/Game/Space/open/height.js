/*! Open Historia — how high the ground of a whole world is, anywhere on it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The large shapes come from the world's own maps (world/worldMaps.js): its coasts, basins and mountains. A map has a point for every ten kilometres; everything smaller is made up
// here, out of the place on the globe alone, so that it is the same each time he comes back and wherever he landed. The noise is the one the picture from space is drawn with
// (fly/planet.js), worked out as a graphics card does it, so that the coasts and hills he saw from up there are the ones he comes down to. Pure.
import { heightAt } from "../world/worldMaps.js";
import { createBrine } from "./brine.js";
import { skerried } from "./skerries.js";
import { canyoned, layered } from "./canyons.js";
import { duned, landRound } from "./dunes.js";
import { formed, offMarks } from "./landforms.js";
import { isleRound } from "./isle.js";
import { mereRound } from "./mere.js";
import { builtAt, ontoEdge, shelled } from "./shell.js";
import { bogged, cracked, evens, HUMPS, lies, PATCHES, sinks } from "./bog.js";
import { broken } from "./plates.js";
import { heaped, sprung } from "./springs.js";
import { hill, landings, stepped, stepWood, swell } from "./steps.js";
import { landings as beside, wound } from "./whorls.js";
import { createSulphur } from "./sulphur.js";
import { createColumns, standsAt, topOf, walkedOver, WIDE } from "./columns.js";
import { faceAt, spotOn } from "./tiles.js";

const f = Math.fround, PI = Math.PI, clamp = (v, low, high) => (v < low ? low : v > high ? high : v), mix = (a, b, t) => a + (b - a) * t;
export const smooth = (from, to, v) => { const t = clamp((v - from) / (to - from), 0, 1); return t * t * (3 - 2 * t); };
const K = f(0.1031), Q = f(31.32), part = (v) => f(v - Math.floor(v));
const dice = (x, y, z) => { x = part(f(f(x) * K)); y = part(f(f(y) * K)); z = part(f(f(z) * K)); const d = f(f(f(x * f(z + Q)) + f(y * f(y + Q))) + f(z * f(x + Q))); return part(f(f(f(x + d) + f(y + d)) * f(z + d))); };
const wave = (x, y, z) => {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  return mix(mix(mix(dice(i, j, k), dice(i + 1, j, k), u), mix(dice(i, j + 1, k), dice(i + 1, j + 1, k), u), v), mix(mix(dice(i, j, k + 1), dice(i + 1, j, k + 1), u), mix(dice(i, j + 1, k + 1), dice(i + 1, j + 1, k + 1), u), v), w);
};
const cloudy = (x, y, z, turns) => { let sum = 0, by = 0.5, all = 0; for (let n = 0; n < turns; n += 1) { sum += wave(x, y, z) * by; all += by; by *= 0.5; x = f(x * 2.03 + 17.3); y = f(y * 2.03 + 17.3); z = f(z * 2.03 + 17.3); } return sum / all; };
// Finer than the picture from space goes: counted in whole numbers, so that it is exact however far out the place is.
const whole = (x, y, z) => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2246822519)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) & 0xffffff) / 16777216; };
export const ripple = (x, y, z) => {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * u * (u * (u * 6 - 15) + 10); v = v * v * v * (v * (v * 6 - 15) + 10); w = w * w * w * (w * (w * 6 - 15) + 10);
  return mix(mix(mix(whole(i, j, k), whole(i + 1, j, k), u), mix(whole(i, j + 1, k), whole(i + 1, j + 1, k), u), v), mix(mix(whole(i, j, k + 1), whole(i + 1, j, k + 1), u), mix(whole(i, j + 1, k + 1), whole(i + 1, j + 1, k + 1), u), v), w) - 0.5;
};
// Craters of about one size, as the picture from space has them: how high the ground is by them, in the size of their cells. A flat floor, a wall that is steepest half way up, a round rim and a slow slope outside; no edge is quite a circle, and many are worn nearly flat. (The same sums as in fly/planet.js.)
// (Each has its middle close to the ground, and how far off that is goes along the ground: one that the ground only grazes would come out as a round lump.)
// (What stands in a cell is kept for a while: the points of a piece ask for the same few again and again.)
const KEPT = 8192, held = new Float64Array(KEPT * 3).fill(NaN), pit_ = new Float32Array(KEPT * 5), NEAR = 0.5, COMES = 0.13, BOTTOM = -0.44;
const cellAt = (a, b, c) => {
  const o = (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791)) & (KEPT - 1), k = o * 3, n = o * 5; if (held[k] === a && held[k + 1] === b && held[k + 2] === c) return n; held[k] = a; held[k + 1] = b; held[k + 2] = c;
  const size = dice(a + 7.7, b + 7.7, c + 7.7); pit_[n] = 0.12 + 0.46 * size * size * size; pit_[n + 1] = 0.08 + 0.84 * dice(a, b, c); pit_[n + 2] = 0.08 + 0.84 * dice(a + 1.3, b + 1.3, c + 1.3); pit_[n + 3] = 0.08 + 0.84 * dice(a + 2.9, b + 2.9, c + 2.9); pit_[n + 4] = 0.2 + 0.95 * dice(a + 5, b + 5, c + 5) ** 2; return n;
};
const dents = (x, y, z) => {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), far = 2 * Math.sqrt(x * x + y * y + z * z); let sum = 0;
  for (let c = k - 1; c <= k + 1; c += 1) for (let b = j - 1; b <= j + 1; b += 1) for (let a = i - 1; a <= i + 1; a += 1) {
    const n = cellAt(a, b, c), r = pit_[n], dx = x - a - pit_[n + 1], dy = y - b - pit_[n + 2], dz = z - c - pit_[n + 3], all = dx * dx + dy * dy + dz * dz, up = (all - 2 * (x * dx + y * dy + z * dz)) / far; if (up > NEAR * r || up < -NEAR * r) continue; const off = Math.max(0, all - up * up); if (off >= 3.61 * r * r) continue;
    const k_ = (2 * up) / far, X = (dx + x * k_) / r + a, Y = (dy + y * k_) / r + b, Z = (dz + z * k_) / r + c, d = (Math.sqrt(off) / r) * (1 + 0.34 * (wave(f(X * 1.7), f(Y * 1.7), f(Z * 1.7)) - 0.5) + 0.14 * (wave(f(X * 4.3), f(Y * 4.3), f(Z * 4.3)) - 0.5)); if (d >= 1.7) continue;
    const deep = d < 1 ? BOTTOM + (COMES - BOTTOM) * smooth(0.3, 1, d) : COMES * (1 - smooth(1, 1.7, d)); sum += deep * pit_[n + 4] * r * (1 - smooth(0.3, NEAR, Math.abs(up) / r));
  } return sum;
};
const DENTS = [[26, 0.3, 1], [118, 0.36, 1], [640, 0.42, 0.7], [4100, 0.5, 0.6], [26000, 0.55, 0.6]]; // [cells across, how deep, how much of it its colour shows: a floor is darker, a rim lighter]
const lin = Float32Array.from({ length: 256 }, (_, n) => (n / 255) ** 2.2), hex = (h) => [lin[(h >> 16) & 255], lin[(h >> 8) & 255], lin[h & 255]];
// (Under a haze that never clears, Titan's, its dust has long covered the ice.)
const VEILED = [0.42, 0.42, 0.42];
const DRY = hex(0x85703f), GRASS = [hex(0x8c8a4c), hex(0x6f8443)], WOOD = [hex(0x37562f), hex(0x28482a)], BEACH = hex(0xc9b083), blend = (a, b, t) => { for (let n = 0; n < 3; n += 1) a[n] = mix(a[n], b[n], t); return a; };

/** Table mountains and pillars of rock with steep sides, in two steps, on land and standing in shallow water: how much higher the ground is there, in metres. `apart`, `high`: worldThemes.js. */
export const tables = (ripple, X, Y, Z, fine, { apart, high }) => {
  let q = ripple(X / apart + 3, Y / apart, Z / apart + 11) + 0.42 * ripple(X / (apart * 0.31) + 8, Y / (apart * 0.31), Z / (apart * 0.31)); if (q < 0.1) return 0;
  if (fine < 60) q += 0.07 * ripple(X / 61, Y / 61 + 4, Z / 61); if (fine < 12) q += 0.02 * ripple(X / 13, Y / 13 + 4, Z / 13); const wide = Math.max(0.018, (fine * 1.2) / apart), tall = 0.55 + 0.9 * (ripple(X / (apart * 2.3), Y / (apart * 2.3) + 6, Z / (apart * 2.3)) + 0.5);
  return high * tall * (0.12 * smooth(0.1, 0.19, q) + 0.5 * smooth(0.19, 0.19 + wide, q) + 0.38 * smooth(0.245, 0.245 + wide, q));
};
const KEPT_CLEAR = [250, 760], EVEN = [170, 460];
/** `maps`: { heights, rivers, base } of worldMaps.js; `look`: worldLook.js ({ bars, sea }); `radius`: half across the world, in metres; `seaTint`: the colour of its water; `airless`: craters all over it (lava has filled those of a molten world, here and in fly/planet.js); `towns`: [{ here(n), at(x, z), sea, high }] of cityGround, whose land it runs into. */
export const createHeights = ({ maps, look, radius, airless = false, towns = [], seaTint = [1, 1, 1] }) => {
  const { heights, rivers, base } = maps, { bars, sea, iced = 1 } = look, hidden = look.veil || 0, white = (r, g, b) => blend([r, g, b], VEILED.map((one, n) => one * (look.veilColour?.[n] ?? 1)), hidden), own_ = look.grows && Object.fromEntries(Object.entries(look.grows).map(([name, text]) => [name, hex(parseInt(text.slice(1), 16))])), dry_ = own_?.dry || DRY, grass_ = own_ ? [own_.open, own_.open] : GRASS, wood_ = own_ ? [own_.thick, own_.thick] : WOOD, beach_ = own_?.shore || (look.shore ? hex(parseInt(look.shore.slice(1), 16)) : BEACH), SNOWS = [white(0.84, 0.89, 0.94), white(0.8, 0.85, 0.9), white(0.88, 0.91, 0.94)], { w, h } = heights, plates = Boolean(look.bog?.lava || look.bog?.ice), pits = plates || look.sulphur || look.brine || look.columns || look.glass || look.canyons || look.shell || look.dunes || look.streets || look.isle || look.steps || look.whorls || look.forms?.smooth ? 0 : airless ? 1 : 0.55 * (1 - Math.min(1, bars.water * bars.air * 6)), lakes = look.forms?.bays ? 0 /* (Its low land has the sea, and no lakes as high as the hills were.) */ : smooth(0.3, 0.65, bars.water), lakeFrom = lakes > 0.02 && !look.steps ? mix(1700, 430, lakes) : 1e9, calmer = look.glass || look.sulphur || look.brine ? 0.3 : look.columns ? 0.7 : look.dunes ? 0.08 : look.canyons ? 0.22 : look.forms ? look.forms.calm : airless ? 0.55 : 1, wet = bars.water > 0.15;
  const high = new Float32Array(w * h), deep = new Float32Array(w * h); for (let n = 0; n < high.length; n += 1) { high[n] = heightAt(heights.data[n * 4], heights.data[n * 4 + 1]); deep[n] = heights.data[n * 4 + 2] * 10; }
  // (Between four points of a map it goes softly, as in the picture from space.)
  const soft = (map, u, v) => { const x = u * w - 0.5, y = clamp(v * h - 0.5, 0, h - 1.001), i = Math.floor(x), j = Math.floor(y), s_ = x - i, t_ = y - j, s = mix(s_ * s_ * s_ * (s_ * (s_ * 6 - 15) + 10), s_, 0.35), t = mix(t_ * t_ * t_ * (t_ * (t_ * 6 - 15) + 10), t_, 0.35), a = ((i % w) + w) % w, b = (a + 1) % w, r = j * w, q = Math.min(h - 1, j + 1) * w; return mix(mix(map[r + a], map[r + b], s), mix(map[q + a], map[q + b], s), t); };
  const point = (map, u, v, out) => { const x = u * map.w - 0.5, y = clamp(v * map.h - 0.5, 0, map.h - 1.001), i = Math.floor(x), j = Math.floor(y), s = x - i, t = y - j, a = ((i % map.w) + map.w) % map.w, b = (a + 1) % map.w, r = j * map.w, q = Math.min(map.h - 1, j + 1) * map.w; for (let n = 0; n < 3; n += 1) out[n] = mix(mix(map.data[(r + a) * 4 + n], map.data[(r + b) * 4 + n], s), mix(map.data[(q + a) * 4 + n], map.data[(q + b) * 4 + n], s), t) / 255; return out; };
  // (How much of the map itself glows: madeMaps.js has it in the fourth of its colours.)
  const heatAt = (u, v) => { const x = u * base.w - 0.5, y = clamp(v * base.h - 0.5, 0, base.h - 1.001), i = Math.floor(x), j = Math.floor(y), a = ((i % base.w) + base.w) % base.w, b = (a + 1) % base.w, r = j * base.w, q = r + base.w, of = (n) => 1 - base.data[n * 4 + 3] / 255; return Math.min(1, mix(mix(of(r + a), of(r + b), x - i), mix(of(q + a), of(q + b), x - i), y - j) * 1.9); };
  // (Round a town the hard floor lies bare and level: how far off it is.)
  const town_ = look.dunes?.town ? landRound(look.dunes.town, radius) : null; let paved = null;
  // (A lake of its own, where its theme says so: how high it stands is how high the land lay in its middle.)
  const mere_ = look.mere ? mereRound(ripple, look.mere, radius) : null; let stood = null;
  let sulphur = null, brine = null, columns = null;
  const isle_ = look.isle ? isleRound(ripple, look.isle, radius) : null; // (An island of its own, and the floor beside it.)
  const steps_ = look.steps ? landings(look.steps.places, radius, (x, y, z) => soft(high, Math.atan2(x, z) / (2 * PI) + 0.5, 0.5 - Math.asin(clamp(y, -1, 1)) / PI) - sea, (up, land) => Math.max(look.steps.rise * 1.5, hill(land, swell(ripple, ...up.map((v) => v * radius)), look.steps.high))) : null; // (Hills in steps, and where ships come down among them.)
  const whorls_ = look.whorls ? beside(look.whorls.places, radius) : null; // (Ice wound like a shell.)
  const it = { high: 0, water: -1e9, hue: [0, 0, 0], patch: [1, 0], dent: 0 }, old_ = airless && Boolean(look.forms?.ice && look.forms.smooth), own = [0, 0, 0], damp = [0, 0, 0];
  /** `x`, `y`, `z`: a place on the globe as fly/ has it, one long; `fine`: how far apart the points are that are asked for, in metres; `hue`: its colour from far off as well.
      Gives { high: metres over the world's own zero, water: how high the water stands there, far below it where there is none, hue, patch: how a drowned land looks from far off: how wet it is (bog.js PATCHES) and 0, or how much its map glows there and how much of a molten land it is (lines.js), or how many hot springs there are and how much of their land it is (springs.js), or how far off a lake of lava is and how much black rock lies there (sulphur.js), or how deep the brine is and how much it is a hill (brine.js), or how much of a cliff stands over it and how near it is to the edge of one (columns.js) }, the same object each time. */
  const at = (x, y, z, fine = 0, hue = false, plain = false) => {
    const la = Math.asin(clamp(y, -1, 1)), lo = Math.atan2(x, z), u = lo / (2 * PI) + 0.5, v = 0.5 - la / PI, a = f(x * 60), b = f(y * 60), c = f(z * 60), n1 = cloudy(a, b, c, 5), n2 = cloudy(f(x * 14) + 9, f(y * 14), f(z * 14) + 2, 4), bu = u + ((n1 - 0.5) * 3) / w, bv = v + ((cloudy(a + 9, b + 9, c + 9, 3) - 0.5) * 2) / h;
    const map = soft(high, bu, bv), lake = lakeFrom < 1e8 ? soft(deep, bu, bv) - lakeFrom : -1e9, over = map - sea, slope = Math.hypot(soft(high, bu + 1.2 / w, bv) - soft(high, bu - 1.2 / w, bv), soft(high, bu, bv + 1.2 / h) - soft(high, bu, bv - 1.2 / h));
    // How wild it is: where the map itself is steep, and here and there by itself. Beside water it is quiet, so that coasts lie where they lay from above.
    const wild = clamp(smooth(150, 1900, slope) + 0.4 * smooth(0.52, 0.7, n2), 0, 1) * calmer, quiet = smooth(0, 190, Math.abs(over)) * smooth(0, 260, Math.abs(lake)), k = radius / 420, n3 = cloudy(f(x * 420), f(y * 420), f(z * 420), 5);
    let more = (n3 - 0.5) * (70 + 760 * wild) * Math.min(1, k / 6000);
    // Ridges, by their own noise: [how far apart, how high]; each finer one lies on the flanks of the last.
    const X = x * radius, Y = y * radius, Z = z * radius; let ridge = 0, first = 0, size = 1, stands = 1, apart = 2600; for (let n = 0; n < 7 && apart > fine * 1.5; n += 1) { const s = 1 - Math.abs(2 * ripple(X / apart + n * 7.3, Y / apart, Z / apart - n * 3.1)) * 1.9, q = Math.max(0, s) ** 2; ridge += q * size * stands; if (!n) first = ridge; stands = clamp(q * 1.6, 0, 1); size *= 0.47; apart *= 0.49; }
    // (Round wide rivers of lava the land has only its longest swells, seen from anywhere: so they lie smooth, and nothing rises out of them as he comes nearer.)
    const lava_ = look.bog?.lava ? cracked(ripple, X, Y, Z, fine, heatAt(bu, bv) * (look.bog.wide ?? 1)) : null, dale = lava_ ? lava_.dale : 0, humps_ = lava_ ? lava_.up : 0, swells = dale > 0 ? (n3 - 0.5) * 70 * Math.min(1, k / 6000) + (first - 0.55) * 24 : 0;
    more += (ridge - 0.55) * (24 + 420 * wild); if (dale > 0) more = mix(more, swells, dale); if (look.glass) more *= 0.45; /* (Glass was poured, and lies in long even swells.) */ if (look.springs) more += heaped(X, Y, Z);
    let little = 0; for (const [far, much] of [[170, 7 + 16 * wild], [61, 2.2 + 4 * wild], [19, 0.7], [6.3, 0.2]]) if (far > fine * 1.5) little += ripple(X / far, Y / far, Z / far) * much; if (look.glass) little *= 0.22;
    let pit = 0, dented = 0; if (pits > 0.01) for (const [cells, much, shows] of DENTS) { if ((radius / cells) * 0.5 < fine) break; const dent = dents(x * cells, y * cells, z * cells); pit += dent * (radius / cells) * much * pits; dented += dent * shows; }
    // (An ordinary world of ice has the craters it shows from space only from high up, in the light on it and its colour. Its ground stays level: `dent`, for tiles.js. They go as he comes down and its own land takes their place.)
    it.dent = 0; const old = old_ && !plain ? smooth(25, 110, fine) : 0; if (old > 0.01) for (const [cells, much, shows] of DENTS) { if ((radius / cells) * 0.5 < fine) break; const dent = dents(x * cells, y * cells, z * cells); it.dent += dent * (radius / cells) * much * old; dented += dent * shows * old * 0.28; }
    let ground = more * quiet + little * (0.25 + 0.75 * quiet) + pit * (airless ? 1 : quiet), water = -1e9; if (over > 0) { ground = Math.max(ground, -over * 0.75); ground += map; } else ground = map + Math.min(ground, -over * 0.6);
    if (over < 420) water = sea; if (lake > -260) { const level = map - 1.5 - Math.max(0, -lake) * 8; if (level > water) water = level; if (lake > 0) ground = map - 1.5 - Math.min(45, lake * 0.12) + little * 0.2; }
    const lake_ = mere_ && stood !== undefined ? mere_.at(x, y, z, fine) : null; let shore_ = 0; if (lake_) { const { q, high, far } = lake_; if (stood === null) { stood = undefined; const middle = at(...mere_.up, 1).high; stood = middle; } ground = mix(stood + high, ground, far); shore_ = 1 - smooth(5, 34, q); if (q < 120) water = Math.max(water, stood); }
    let lain = 0, rocky = 0; if (look.dunes) ground = map + (ground - map) * 0.3; const by_ = town_?.at(x, y, z), off_ = by_ ? by_.off : 1e9, keep_ = by_ ? by_.keep : 1, bank_ = by_ ? by_.bank : 0; if (off_ < EVEN[1]) { if (off_ < 0.5 && fine === 1) paved = ground; else if (paved === null) { paved = 0; at(...town_.up, 1); } ground = mix(paved, ground, smooth(EVEN[0], EVEN[1], off_)); }
    const open_ = look.marks && (look.tables || look.canyons) ? smooth(26, 240, offMarks(look.marks, X, Y, Z, radius)) : 1, under = ground; if (look.tables) ground += open_ * tables(ripple, X, Y, Z, fine, look.tables) * smooth(-70, -15, over) * smooth(520, 1100, off_) * (by_ ? by_.pass : 1);
    // (Sand: it lies against the foot of a table mountain and never on it. The rock is cut in layers like that of a canyon.)
    if (look.dunes) { const rock = smooth(2, 16, ground - under), its = duned(ripple, X, Y, Z, under, fine, look.dunes, (1 - smooth(8, 26, ground - under)) * smooth(KEPT_CLEAR[0], KEPT_CLEAR[1], off_) * keep_); lain = Math.max(its.sand * (1 - rock), smooth(0, 0.8, bank_)); its.high = Math.max(its.high, under + bank_); rocky = rock; ground = Math.max(its.high, mix(ground, layered(ground, fine), rock)); }
    if (look.skerries) ground = sea + skerried(ripple, X, Y, Z, fine, over, ground - sea);
    const own_isle = isle_?.at(x, y, z, fine); if (isle_) { ground = Math.min(ground, sea - 320 + (ground - map) * 0.2); water = sea; if (own_isle) ground = mix(sea + own_isle.high, ground, own_isle.far); } // (No other land anywhere.)
    let stairs_ = null; if (steps_) { stairs_ = stepped(ripple, X, Y, Z, map - sea, fine, look.steps, steps_.at(x, y, z)); ground = stairs_.s > 0 ? sea + stairs_.high : Math.min(sea + stairs_.high, sea - 0.2); water = ground < sea + 420 ? sea : -1e9; }
    let coil_ = null; if (whorls_) { coil_ = wound(ripple, x, y, z, radius, map, fine, look.whorls, whorls_.at(x, y, z)); ground = coil_.high; water = -1e9; }
    const form_ = look.forms ? formed(ripple, X, Y, Z, { ground, map, sea, fine, air: bars.air, radius }, look.forms) : null; if (form_) { ground = form_.high; if (form_.water > water) water = form_.water; }
    if (look.low) { if (over > 0) ground = sea + look.low.high * smooth(0, 200, over) + over * look.low.rise; water = over > -400 ? sea : -1e9; }
    let cut = 0; if (look.canyons) { const its = canyoned(ripple, X, Y, Z, ground, map, fine, look.canyons); ground = mix(ground, its.high, open_); cut = its.floor * open_; }
    let shell_ = null, built = 0; if (look.shell) { built = builtAt(cloudy, x, y, z); shell_ = shelled(x, y, z, radius, built, fine, look.shell); ground = shell_.high; water = -1e9; }
    if (look.streets) { ground = 0; water = -1e9; } // (Paved all over, and level: streets.js.)
    // (A drowned land, where it isn't too steep for water to lie. Beside its sea and its lakes it goes over into their shores.)
    let flat = look.bog ? (1 - smooth(0.25, 0.55, wild * (1 - dale))) * smooth(6, 26, over) * smooth(-40, -140, lake) : look.springs ? (1 - smooth(0.6, 0.9, wild)) * smooth(18, 40, over) : look.sulphur || look.brine || look.columns ? 1 : 0, less = little * 0.8;
    if (hue) {
      point(base, bu, base.merc ? clamp(0.5 - Math.log(Math.tan(PI / 4 + clamp(la, -1.4748, 1.4748) / 2)) / (2 * PI), 0.0003, 0.9997) : bv, own); point(rivers, bu, bv, damp); const col = it.hue, grey = 0.35 * own[0] ** 2.2 + 0.5 * own[1] ** 2.2 + 0.15 * own[2] ** 2.2, bright = mix(1.01, 0.62 + 0.5 * n1 + 0.28 * n3, airless ? 0.4 : 1) * (airless ? clamp(1 + dented * (old_ ? 1 : pits) * 4, 0.6, 1.4) : 1); for (let n = 0; n < 3; n += 1) col[n] = mix(grey, own[n] ** 2.2, 0.84) * bright * mix(1.08, 0.5, airless && bars.air < 0.004 ? pits : 0);
      // (Where its rivers are narrower than its map paints them, what lies between them is dark rock.)
      if (look.bog?.wide) { const less_ = 1 - 0.85 * heatAt(bu, bv); for (let n = 0; n < 3; n += 1) col[n] *= less_; }
      const lad = Math.abs((la * 180) / PI), cla = Math.max(0.08, Math.cos(la)), here = map + more * 0.5, temp = mix(-52, 15, bars.warmth) + 30 * (cla * cla - 0.45) - Math.max(0, (here + 2000) / 1000) * 3.4 * smooth(0.1, 0.8, bars.air) + (n2 - 0.5) * 9, moist = clamp(damp[1] * 1.5 + 0.44 * (n2 - 0.5) + 0.1 * bars.water + 0.62 * (look.mud || 0), 0, 1), dull = mix(1, 0.66, smooth(0.25, 0.8, moist) * smooth(0.2, 0.6, bars.water)); for (let n = 0; n < 3; n += 1) col[n] *= dull;
      const grow = smooth(0, 1, bars.life * 1.45 + (n2 - 0.5) * 0.55 - (1 - moist) * 0.95) * smooth(-7, 6, temp) * smooth(0.05, 0.42, moist + bars.life * 0.33 + (n1 - 0.5) * 0.35) * (1 - smooth(3500, 9000, here));
      if (grow > 0) { const g = blend([...dry_], blend([...grass_[0]], grass_[1], n2), smooth(0.12, 0.45, grow + (n1 - 0.5) * 0.3)); blend(g, blend([...wood_[0]], wood_[1], smooth(14, 26, temp)), smooth(0.42, 0.8, grow * mix(0.7, 1.15, moist) + (n1 - 0.5) * 0.55)); const much = 0.6 + 0.5 * n1 + 0.3 * n3; for (let n = 0; n < 3; n += 1) g[n] *= much; blend(col, g, smooth(0, 0.42, grow)); }
      const snow = (1 - smooth(-20, -9, temp + (n1 - 0.5) * 14 + (n2 - 0.5) * 10)) * smooth(0.1, 0.32, bars.air) * smooth(0.08, 0.3, bars.water) * mix(0.65, 1, 1 - smooth(-26, -14, temp)); blend(col, SNOWS[0], snow * 0.94 * iced);
      const edge = 84 - 44 * clamp((bars.air - 0.01) / 0.15, 0, 1) ** 0.6; blend(col, SNOWS[1], smooth(edge, edge + 11, lad + (n2 - 0.5) * 16 + (n1 - 0.5) * 9) * 0.78 * (1 - smooth(-14, 2, temp)) * smooth(0.008, 0.02, bars.air) * iced);
      const cap = mix(80.5, 84.5, bars.warmth) + (n2 - 0.5) * 7; blend(col, SNOWS[2], smooth(cap, cap + 1.6, lad) * smooth(0.004, 0.012, bars.air) * (1 - 0.9 * smooth(0.55, 0.95, bars.warmth) - (bars.warmth > 0.995 ? 0.1 : 0)) * iced); if (wet && over > 0 && over < 110) blend(col, beach_, 0.55 * (1 - over / 110));
    }
    if (hue && look.green && over > 0) blend(it.hue, blend([...look.green[1]], look.green[2], n1), look.green[0] * smooth(0.36, 0.5, n3 * 0.65 + n2 * 0.35 + (cloudy(f(X / 900), f(Y / 900), f(Z / 900), 3) - 0.5) * 0.3 + (look.marks ? 0.12 * (1 - smooth(500, 3600, offMarks(look.marks, X, Y, Z, radius))) : 0))); // (What grows there, with sand between; most of it where he lands.)
    if (hue && form_?.beach > 0) blend(it.hue, beach_, 0.8 * form_.beach);
    if (hue && (shell_ || look.streets)) it.hue.fill(look.streets ? 0.05 : 0.08);
    if (hue && stairs_) for (let n = 0; n < 3; n += 1) it.hue[n] = mix([0.165, 0.158, 0.066][n], [0.026, 0.056, 0.02][n], stairs_.wood) * (0.72 + 0.56 * n1); // (Fields, and the woods over them.)
    if (hue && coil_) { it.hue[0] = 0.7 * (0.85 + 0.3 * n1); it.hue[1] = 0.77 * (0.85 + 0.3 * n1); it.hue[2] = 0.81 * (0.85 + 0.3 * n1); }
    if (hue && cut > 0) for (let n = 0; n < 3; n += 1) it.hue[n] *= 1 - 0.34 * cut; // (The floor of a canyon is darker than the land over it.)
    // (On a shore the sea has cut flat, a place where he has built nothing yet keeps the shore's own rock and pools; and a home world with canyons, a shell, dunes or a lake of its own keeps those.)
    for (const town of towns) { if (town.empty && (look.skerries || look.canyons || look.shell || look.dunes || look.mere || look.streets || look.isle || look.steps || look.whorls || look.own)) continue; const p = town.here(x, y, z); if (!p) continue; const off = Math.hypot(p.x, p.z); if (off > OUT) continue; const level = town.high + town.sea; const its = town.high + town.at(p.x, p.z), far = smooth(IN, OUT, off), rise = look.bog ? Math.ceil((level + 4.5) / look.bog.step) * look.bog.step - level + 0.5 : 5; // (In a drowned land just as high as one of its steps, where pools can lie.)
      // (His city's own land is drowned as well, from a little way off its paving on, and so is what lies between the two.)
      ground = mix(its, ground, far); const shore = level + rise * smooth(SHORE, SHORE + 500, off) - 0.5, raised = off > SHORE && Math.abs(level - water) > 1, filled = raised ? smooth(0, 3, shore - ground) : 0; if (raised) ground = Math.max(ground, shore); water = level;
      if (look.springs) { flat = mix(smooth(20, 60, town.beside(p.x, p.z)) * smooth(2, 6, ground - level), flat, smooth(OUT - 600, OUT, off)); less *= far; }
      if (look.columns) { flat = mix(smooth(14, 260, town.beside(p.x, p.z)), flat, smooth(OUT - 600, OUT, off)); less *= far; }
      if (look.sulphur || look.brine) { flat = mix(smooth(110, 420, town.beside(p.x, p.z)), flat, smooth(OUT - 600, OUT, off)); less *= far; }
      if (look.brine) ground = mix(ground, Math.max(ground, level + 0.3), smooth(0, 60, town.beside(p.x, p.z))); // (No deep water beside his city: this sea has dried up to the salt.)
      if (look.bog) { const steep = mix(lies(town.at, p.x, p.z, its - town.high), 1 - smooth(0.25, 0.55, wild), Math.max(far, filled)); flat = mix(smooth(25, 90, town.beside(p.x, p.z)) * smooth(0.6, 4, ground - level) * steep, flat, smooth(OUT - 600, OUT, off)); less *= far; } }
    if (plain) { it.high = ground - less; return it; }
    if (look.sulphur) { sulphur ||= createSulphur({ ripple, radius, levelOf }); const its = sulphur.at(X, Y, Z, ground - less, less, flat, fine); it.high = its.high; it.water = water; it.patch[0] = its.off; it.patch[1] = its.flow; return it; }
    if (look.brine) { brine ||= createBrine({ ripple, radius }); const level = water > -1e8 ? water : sea, its = brine.at(X, Y, Z, over, ground - less - level, less, flat, fine); it.high = level + its.high; it.water = water; it.patch[0] = clamp(-its.high, -4, 12); it.patch[1] = its.hills; it.free = its.free; return it; }
    if (look.columns) { columns ||= createColumns({ ripple }); const level = water > -1e8 ? water : sea, its = columns.at(X, Y, Z, over, ground - less - level + less, flat, fine); it.high = level + its.high; it.water = over < 420 || its.high < 0 ? level : water; it.patch[0] = its.wall; it.patch[1] = its.rim; it.wall = its.wall; it.rim = its.rim; it.free = its.free; it.level = level; return it; }
    if (look.springs) { const its = sprung(X, Y, Z, fine, ground - less, less, flat, levelOf); it.high = its.high; it.water = Math.max(water, its.water); it.patch[0] = its.many; it.patch[1] = its.much; return it; }
    it.patch[0] = plates ? 0 : 1; it.patch[1] = 0; if (form_) { it.patch[0] = form_.a; it.patch[1] = form_.b; } if (shell_) it.patch[0] = built; if (look.dunes) { it.patch[0] = lain; it.patch[1] = rocky; } if (look.moss) { it.patch[0] = shore_; it.patch[1] = lake_ ? 1 - lake_.far : 0; } if (stairs_) { it.patch[0] = stairs_.s; it.patch[1] = Math.min(60, stairs_.path); } if (coil_) { it.patch[0] = coil_.behind; it.patch[1] = coil_.crest; } if (isle_) { it.patch[0] = own_isle ? clamp(1 + own_isle.out / 14, 0, 1) : 0; it.patch[1] = own_isle ? 1 - own_isle.far : 0; } if (flat > 0) { let hump = 0, patch = 0.42; const even = evens(fine); if (plates) { it.patch[0] = heatAt(bu, bv) * (look.bog.wide ?? 1); it.patch[1] = flat; if (!look.bog.ice) hump = humps_; } else for (const [far, much] of HUMPS) if (far > fine * 1.5) hump += ripple(X / far + 31, Y / far, Z / far + 7) * much; if (!plates) for (const [far, much] of PATCHES) patch += ripple(X / far + 5, Y / far + 13, Z / far) * much * smooth(fine, fine * 3, far); if (!plates) it.patch[0] = mix(1, patch, flat);
      if (look.bog.ice) { const base_ = ground - less; water = Math.max(water, base_ - 0.3 - (1 - flat) * 6); ground = mix(ground, base_ + broken(X, Y, Z, fine, it.patch[0]).up, flat * (1 - even)); }
      else { const its = bogged(ground - less, hump, look.bog); if (even < 1) water = Math.max(water, its.water - sinks(flat, look.bog.step) - even * look.bog.step); ground = mix(ground, its.high, flat * (1 - even)); } }
    it.high = ground; it.water = water; return it;
  };
  // (The land without its smallest hills, for a basin of a spring to lie as high as.)
  const levelOf = (X, Y, Z) => { const l = Math.hypot(X, Y, Z); return at(X / l, Y / l, Z / l, 12, false, true).high; };
  const kinds_ = steps_ ? { trees: 1, firs: 0, hot: 1, wet: 0 } : null;
  // (One column: how high it stands over the world's own zero. Its cell is counted on its face of the globe, as tiles.js counts a piece's `spot`.)
  const spot_ = [0, 0], place_ = [0, 0, 0], face_ = [0, 0, 0], land_ = { high: 0, wall: 0, rim: 0, free: 1 };
  const column = (face, i, j, by = 1) => { standsAt(i, j, spot_, by); spotOn(face, spot_[0], spot_[1], radius, place_); const its = at(place_[0], place_[1], place_[2], 1.25 * by); land_.high = its.high - its.level; land_.wall = its.wall; land_.rim = its.rim; land_.free = its.free; return its.level + (its.free > 0 ? topOf(i, j, land_) : land_.high); };
  const treads = walkedOver(column), walked = (x, y, z) => { faceAt(x, y, z, radius, face_, true); return treads(face_[0], face_[1], face_[2]); };
  return { at, sea, radius, /** What colour the ground has deep under water (tiles.js), on ordinary worlds. */ under: look.forms ? [0.008, 0.075, 0.15].map((v, n) => v * seaTint[n]) : null, ...(look.shell ? { /** How far a point of the ground's net is moved so that it lies on an edge (shell.js), into `out`; `fine`: how far apart they lie. */ onto: (x, y, z, fine, out, hold) => { faceAt(x, y, z, radius, face_); return ontoEdge(face_[1], face_[2], builtAt(cloudy, x, y, z), fine, out, hold); } } : {}), ...(steps_ ? { /** Woods only on the tops of its hills. */ woods: () => kinds_, wooded: (x, y, z) => { at(x, y, z, 12, false, false); return stepWood(); }, grows: () => 1 } : {}), /** The columns its land is made of (columns.js): how high one stands, by its cell on a face of the globe (or a bundle of them, `by` times as wide); and how high he stands who walks over them. Or null. */ columns: look.columns ? { of: column, under: walked, wide: WIDE } : null, /** Its towers of salt (brine.js), or null. */ towers: look.brine ? (n, x, y, z, far) => (brine ||= createBrine({ ripple, radius })).round(n, x * radius, y * radius, z * radius, far) : null, /** Its islands, where it has any of its own (isle.js). */ isles: isle_, /** Its lakes of lava (sulphur.js), or null. */ lakes: look.sulphur ? (x, y, z, far) => (sulphur ||= createSulphur({ ripple, radius, levelOf })).round(x * radius, y * radius, z * radius, far) : null, /** How much of its shell was finished there (shell.js), or null. */ built: look.shell ? (x, y, z) => builtAt(cloudy, x, y, z) : null, plates: plates || Boolean(look.springs), /** Whether its sea is so clear that the ground shows through (skerries.js). */ clear: Boolean(look.skerries || look.brine || look.columns || look.isle), /** Whether what grows here has colours of its own, and grows wherever it isn't white. */ lush: Boolean(own_), /** How far over the water ground must lie for a ship to stand on it, in metres: in a drowned land its legs may stand in it. */ dry: look.brine ? -0.45 : look.springs ? -0.6 : look.bog?.ice ? 0.1 : look.bog && !look.bog.lava ? -0.3 : 0.4, /** How high the land lies there on the whole, its hills left out. */ level: (x, y, z) => { if (look.shell || look.streets) return 0; if (look.isle) return sea; /* (There is no land but its islands, whatever its map says.) */ const la = Math.asin(clamp(y, -1, 1)); return soft(high, Math.atan2(x, z) / (2 * PI) + 0.5, 0.5 - la / PI); } };
};
/** How high a city's paving lies. `its`: how high the land lies there on the whole; `sea`: the world's; `own`: the city's sea, counted from its paving. Where the world's sea would be over it, the city stands so high that both are one water. */
export const pavedAt = (its, sea, own) => Math.max(its, sea, own > DRY_TOWN ? sea - own : sea);
const DRY_TOWN = -700; // (a city's own sea lies this deep only where it has none: ground/land.js)
// How far from its middle a city's own land goes on by itself, where the world's has taken over from it, and from where on no water of its own is left.
export const IN = 1900, OUT = 4000, SHORE = 2900;
