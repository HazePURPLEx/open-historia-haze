/*! Open Historia — made worlds in the game: the small shapes of a description on the ground of a real world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What is wide comes from the world itself (open/height.js), by the same sums the picture from space is drawn with: so the land he saw from up there is the one he comes down to, and ships, colonies and
// landing places of old games lie as high as before. What is narrower than about a hundred metres comes from the description. In place of heights.at of open/height.js, for all who ask it: the pieces that
// are drawn, his feet, his ship, the rocks he mines. Pure.
import { netUnder } from "../../open/tiles.js";
import { createLand, SHAPES } from "../land.js";
import { clamp, step } from "../noise.js";
import { glowOf } from "../onGlobe.js";
import { wildIn } from "../spread.js";
import { chartsOf } from "./charts.js";
import { groundMean } from "./fromSpace.js";

// The world's own land is asked for as if its points lay so far apart, in metres, which leaves out all it has of its own that is smaller; a shape of a description counts if it is no wider than WIDEST; and round what is paved none of it lies.
const COARSE = 100, WIDEST = 120, PAINTED = 90;
/** From how far off what is paved to how far its small shapes rise, in metres. */
export const CLEAR = [30, 260];
const across = (one) => one.wide, largest = (one) => one.wide[1];
const NARROW = { rolling: across, mesas: across, ridges: across, dunes: across, craters: largest, stacks: largest, cones: largest, blisters: largest, flows: across, pieces: across, downs: across, blades: across, yardangs: across, crevasses: across, veins: (one) => one.half * 5, canyons: across, gorge: across, furrows: across, coast: across, ripples: (one) => one.every, rifts: (one) => one.half * 2, pancakes: largest, islands: largest, pools: () => 1e4 };
// (`whole` in a description: all land narrower than its map can show is its own, hills, table mountains and volcanoes too. So it is on every planet of another star, whose map has a point for every twenty kilometres and says nothing in between. Of a world somebody has measured, or that he knows from its craters, only the small shapes are.)
const WHOLE = 1800, HILLS = [2300, 4300], TOWERS = [700, 1200], TALL = new Set(["stacks", "cones", "blades"]), most = (say) => (say.whole ? 1e5 : WIDEST);
/** Which shapes of a description lie on a real world: [shape, what is said of it, its own seed, how wide it is, whether it is a tower]. */
export const shapesOn = (say) => say.land.flatMap((one, n) => { const wide = NARROW[one.shape]?.(one) ?? Infinity; return wide <= most(say) ? [[SHAPES[one.shape], one, say.seed + 101 * (n + 1), wide, TALL.has(one.shape)]] : []; });

/** `under`: createHeights'; `say`: which.js; `towns`: as createHeights takes them; `cuts`: how often the finest pieces of its ground are cut. */
export const madeOver = (under, say, { towns = [], cuts }) => {
  const { radius } = under, charts = chartsOf(radius), shapes = shapesOn(say), widest = Math.max(0, ...shapes.map(([, , , wide]) => wide)) * 0.6, coarse = say.whole ? WHOLE : COARSE, has = new Set(say.land.flatMap((one, n) => ((NARROW[one.shape]?.(one) ?? Infinity) <= most(say) ? [n] : []))), ground = say.ground.filter((one) => one.within === undefined && (!one.rays || has.has(one.rays[0])) && (!one.where || has.has(one.where[0]))), told = say.whole && ground.some((one) => one.above || one.below), land = createLand({ ...say, base: 0, ground, finds: [], towns: undefined, sea: undefined }), zero = under.sea > -8000 ? under.sea : null, low = Boolean(say.whole && say.sea && zero !== null), DEG = Math.PI / 180;
  // (What a description has in its hollows, lava, acid or brine, on a world whose map has no sea: it stands still and level there, so far under the land, and has the colours the description gives such ground.)
  const still = say.whole && say.sea && zero === null ? -say.base : null, tell = { sea: still ?? (low ? -say.base : -1e4) }, glow = say.glows ? glowOf(say.glows) : null, heat = (x, y, z) => glow(Math.atan2(x, z) / DEG, Math.asin(clamp(y, -1, 1)) / DEG);
  // (Its lakes lie where the map has them, and each chart is somewhere else on that map.)
  const pooled = say.land.some((one) => one.shape === "pools"), lakes = new Map(), lakeIn = (id, one) => { if (!lakes.has(id)) { const { m } = charts.chart(id); lakes.set(id, { ...one, at: [Math.atan2(m[0], m[2]) / DEG, Math.asin(clamp(m[1], -1, 1)) / DEG] }); } return lakes.get(id); };
  const rises = (x, y, z, fine, hills = 1, towers = 1) => {
    if (fine > widest) return 0; const at = charts.at(x, y, z); let sum = 0;
    for (let n = 0; n < at.many; n += 1) { let h = 0; for (const [shape, one, seed, wide, tall] of shapes) { const much = step(wide * 0.6, wide * 0.25, fine) * (wide > WIDEST ? hills : tall ? towers : 1); if (much > 0) { const own = one.shape === "pools" ? charts.chart(at.id[n]) : null, up = own ? shape(at.x[n] - own.x, at.z[n] - own.z, h, lakeIn(own.id, one), seed, tell) : shape(at.x[n], at.z[n], h, one, seed, tell); h += (up - h) * much; } } sum += h * at.much[n]; } return still === null ? sum : Math.max(still, sum);
  };
  // (What is wide or tall keeps further from a town than small shapes do.)
  let hills = 1, towers = 1; const calm = (x, y, z) => { let much = 1; hills = towers = 1; for (const town of towns) { const p = town.empty ? null : town.here(x, y, z), off = p ? Math.hypot(p.x, p.z) : 1e9; if (off < 6000) { much = Math.min(much, step(CLEAR[0], CLEAR[1], town.beside(p.x, p.z))); hills = Math.min(hills, step(HILLS[0], HILLS[1], off)); towers = Math.min(towers, step(TOWERS[0], TOWERS[1], off)); } } return much; };
  // (`drowned: [60, 0.25]` in a description: its land lies about at its water. What the map has as land up to 60 metres high lies 0.25 over the water on the whole, and what is higher rises out of it from there; its sea stays as deep as it is. Where a town is paved it is dry.)
  const DRIED = 1.4, [flood, lies_] = (low && say.drowned) || [], sunk = flood === undefined ? null : (over) => { const up = Math.max(0, over - flood); return over <= 0 ? over + Math.min(0, lies_) * step(-30, 0, over) : lies_ + (up * up) / (up + 60); };
  const at = (x, y, z, fine = 0, hue = false, plain = false) => { const it = under.at(x, y, z, Math.max(fine, coarse), hue, plain), over = low ? it.high - zero : 0; /* (Its sea is as deep as the map has it, and there is water in all of it.) */ if (low) it.water = zero; if (sunk) it.high = zero + sunk(over); if (!plain) { const much = calm(x, y, z) * (low ? step(-160, -20, over) : 1); if (sunk && over > 0) it.high += (DRIED - lies_) * (1 - calm(x, y, z)); if (much > 0) it.high += rises(x, y, z, fine, hills, towers) * much; } return it; };
  const dye = [0, 0, 0], laid = [0, 0, 0, 0, 0], all = [0, 0, 0], skins = [0, 0, 0, 0], byte = (v) => Math.round(clamp(v) * 255);
  // (What colour its level ground has on the whole.)
  const { tone, laid: lies } = groundMean(say, { wet: low || !say.whole, highs: low ? undefined : [0], rows: ground }), lain = say.whole ? lies : [1, 0, 0, 0, lies[4]];
  // The ground's colour and what it is laid with, into `dyes` and `skin` from `to`, four numbers each; the fourth of `dyes` is how much of it is what its description's `own` says: ice one sees into, or molten (made/ownLook.js). `up`: how level it lies there, 1 flat. (From where its points lie far apart it is one colour, that of the picture from space.)
  const paint = (x, y, z, fine, high, up, dyes, skin, to) => {
    const afar = say.whole ? step(PAINTED * 0.2, PAINTED * 2, fine) : 0; if (fine > (say.whole ? PAINTED * 4 : PAINTED)) { for (let n = 0; n < 3; n += 1) dyes[to + n] = byte(Math.sqrt(tone[n])); dyes[to + 3] = byte(glow ? heat(x, y, z) : say.whole ? 0 : lain[4]); for (let k = 0; k < 4; k += 1) skin[to + k] = byte(lain[k]); return; }
    let tall = 0, own = 0; if (told && zero === null) { const much = calm(x, y, z); tall = say.base + (much > 0 ? rises(x, y, z, fine, hills, towers) * much : 0); } const it = charts.at(x, y, z); all.fill(0); skins.fill(0); for (let n = 0; n < it.many; n += 1) { land.paint(it.x[n], it.z[n], zero !== null ? high - zero : told ? tall : say.whole ? high : 0, up, dye, 0, laid); for (let k = 0; k < 3; k += 1) all[k] += dye[k] * it.much[n]; for (let k = 0; k < 4; k += 1) skins[k] += laid[k] * it.much[n]; own += laid[4] * it.much[n]; }
    if (glow && !pooled) own = Math.max(own, 0.85 * heat(x, y, z));
    /* (Further off its patches go over into that one colour, so that no edge of finer ground is seen from above.) */ for (let n = 0; n < 3; n += 1) dyes[to + n] = byte(Math.sqrt(all[n] + (tone[n] - all[n]) * afar)); dyes[to + 3] = byte(glow ? own : own * (1 - afar)); /* (Ice one sees into would be one blue sheet up there.) */ for (let k = 0; k < 4; k += 1) skin[to + k] = byte(skins[k] + (lain[k] - skins[k]) * afar);
  };
  // What lies in one square of the flat land: its things as spread.js puts them, but counted along the globe's axes from the square's own middle, on the very triangles that are drawn.
  const nets = {}; say.grows.forEach((one, id) => { (nets[one.net] ||= []).push({ ...one, id }); }); let net = null; const p = [0, 0, 0], m = [0, 0, 0];
  const things = (kind, id, i, j, size) => {
    net ||= netUnder((x, y, z, far) => at(x, y, z, far, false), radius, cuts); charts.back(id, (i + 0.5) * size, (j + 0.5) * size, m); const rest = zero ?? net.high(m[0], m[1], m[2]), far = radius + rest; for (let n = 0; n < 3; n += 1) m[n] *= far;
    const on = { seed: say.seed, sea: -1e4, besides: () => 1e9, taken: () => false, tread: () => -Infinity, trodden: () => 1e9, height: (x, z) => { charts.back(id, x, z, p); return charts.at(p[0], p[1], p[2]).id[0] === id ? net.high(p[0], p[1], p[2]) - rest : 1e9; } }, found = wildIn(on, nets[kind] || [], i, j, size, Float64Array), rows = {}; let high = 0, low = 0;
    for (const [name, list] of Object.entries(found)) { for (let n = 0; n < list.length; n += 10) { charts.back(id, list[n], list[n + 2], p); const up = list[n + 1], l = radius + rest + up; if (up > high) high = up; if (up < low) low = up; for (let k = 0; k < 3; k += 1) list[n + k] = p[k] * l - m[k]; } rows[name] = new Float32Array(list); }
    const { east, south } = charts.chart(id); return { middle: [...m], east: [...east], south: [...south], rows, high, low };
  };
  // (How high it lies on the whole, which is where a town of his is paved and what his height is counted from: on land that is all the description's, that one's own.)
  const level = (x, y, z) => { const { high, water } = under.at(x, y, z, coarse, false, true); return Math.max(sunk && high > zero ? zero + Math.max(DRIED, sunk(high - zero)) : high, water); };
  return Object.assign(Object.create(under), { at, ...(say.whole ? { level } : {}), paint, things, charts, tone, made: say });
};
