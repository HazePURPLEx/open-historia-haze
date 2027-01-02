/*! Open Historia — made worlds in the game: the globe seen from space in the colours of the ground he comes down to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The globe is drawn from the world's own map (fly/planet.js, world/globeGl.js), its ground from a description. Where the land is all the description's (`whole`), the globe takes its colours from it as well: its bare land as
// bright and as red as the ground is on the middle, its shores, what grows there, and the air round it. Where things lie stays the map's. scripts/space-age/made-worlds/agree.mjs shows whether the two agree. Pure.
import { heightAt, SEA_DRY } from "../../world/worldMaps.js";
import { createLand } from "../land.js";
import { rgb } from "../noise.js";

const ICY = new Set(["ice", "snow", "frost"]), SPOTS = 400, LEAST = 0.12, MOST = 2.4, AIR = [0.3, 0.45, 0.35], known = new WeakMap(), byte = (v) => Math.round(255 * Math.min(1, Math.max(0, v)) ** (1 / 2.2)).toString(16).padStart(2, "0"), hex = (c) => `#${c.map(byte).join("")}`;
/** The middle of a description's ground as light, { tone: [red, green, blue], laid: how much of it each of its four skins covers, and its `own` }. Of a world with a sea: its level ground so high over it, `highs` in metres, one after the other; of a dry one: its land as it is, with its slopes and its mountains. `rows`: which rows of `ground`. */
export const groundMean = (say, { highs = [14, 45, 90, 170, 300], wet = Boolean(say.sea), rows = say.ground } = {}) => {
  const land = createLand({ ...say, base: 0, ground: rows, finds: [], towns: undefined, sea: undefined }), high = wet ? null : createLand({ ...say, finds: [], towns: undefined }).height, least = say.sea?.at ?? -1e9, zero = say.sea?.at ?? 0, tone = [0, 0, 0], laid = [0, 0, 0, 0, 0], one = [0, 0, 0], its = [0, 0, 0, 0, 0];
  for (let n = 0; n < SPOTS; n += 1) { const x = n * 137.3, z = n * 211.9; let h = highs[n % highs.length], up = 1; if (high) { const y = Math.max(least, high(x, z)); h = y - zero; up = 3 / Math.hypot(3, Math.max(least, high(x + 3, z)) - y, Math.max(least, high(x, z + 3)) - y); } land.paint(x, z, h, up, one, 0, its); for (let k = 0; k < 3; k += 1) tone[k] += one[k] / SPOTS; for (let k = 0; k < 5; k += 1) laid[k] += its[k] / SPOTS; }
  return { tone, laid };
};
// (The film of the ground makes strong colours stronger and all of it a little darker than that of the globe does; and where the air is thin, `space`, no sky lights up what the sun leaves in the shade.)
const filmed = (tone, space = 0) => { const light = 0.3 * tone[0] + 0.59 * tone[1] + 0.11 * tone[2]; return tone.map((v) => (0.8 - 1.3 * space) * light * (v / light) ** (1.55 + space)); };
// How much of its own map's play of colours a globe gives up for the one colour of its ground: a desert is the same land everywhere, one with a sea has more than one kind of it.
const EVEN = 0.75;
/** The middle colour of the land on a world's own map. `sea`: how high its water stands. */
const mapTone = ({ base, heights }, sea) => { const sum = [0, 0, 0]; let many = 0; for (let j = 8; j < 56; j += 1) for (let i = 0; i < 128; i += 1) { const u = (i + 0.5) / 128, v = (j + 0.5) / 64, h = 4 * (Math.floor(v * heights.h) * heights.w + Math.floor(u * heights.w)); if (heightAt(heights.data[h], heights.data[h + 1]) < sea) continue; const b = 4 * (Math.floor(v * base.h) * base.w + Math.floor(u * base.w)); for (let k = 0; k < 3; k += 1) sum[k] += (base.data[b + k] / 255) ** 2.2; many += 1; } return many ? sum.map((v) => v / many) : null; };
/** What the look of a globe (world/worldLook.js) takes from a description: { paint: how much of each colour of the map's land is left, grows, tinge, even, iced: no white poles where its ground knows no ice }; {} where the world keeps its own. `sea`: as worldLook has it. */
export const seenFrom = (say, maps, sea) => {
  if (!say?.whole || say.special || !maps?.base?.data || !maps.heights?.data) return {}; if (known.has(maps.base)) return known.get(maps.base); const own = mapTone(maps, sea); if (!own) return {};
  const rim = rgb(say.sky.rim), top = rgb(say.sky.top), bare = say.sky.airless || !rim.some((v) => v > 0), wet = Boolean(say.sea) && sea > SEA_DRY + 100, at = (...highs) => filmed(groundMean(say, { wet, ...(wet && highs.length ? { highs } : {}) }).tone, bare ? 0 : Math.min(0.4, say.sky.space || 0)), tone = at(), air = rim.map((v, n) => 0.65 * v + 0.35 * top[n]), light = air.reduce((sum, v, n) => sum + v * AIR[n], 0), seen = { paint: tone.map((v, n) => Math.min(MOST, Math.max(LEAST, v / Math.max(0.004, own[n])))), grows: { dry: hex(tone), open: hex(at(40)), thick: hex(at(220)), shore: hex(at(2)) }, ...(bare ? {} : { tinge: air.map((v) => (v / light) ** 0.25) }), ...(sea > SEA_DRY + 100 ? {} : { even: EVEN }), ...(say.ground.some(({ skin }) => ICY.has(skin)) ? {} : { iced: 0 }) };
  known.set(maps.base, seen); return seen;
};
