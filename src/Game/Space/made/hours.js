/*! Open Historia — made worlds: how the light of a world goes with the clock © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A description says what its day is, and what its night and its dusk have otherwise (scene.js `atHour`). All of that is numbers of light, sky and film. Here they become one light for every moment: the sun goes its way over the sky, the numbers go
// slowly from those of one hour to those of the next, lamps and windows come on one after another, and once the sun is down the moon lights what there is. Nothing is laid, loaded or built anew for it. `sharedOf` (look.js) says what each number is. Pure.
import { Color, Vector3 } from "three";
import { rgb } from "./noise.js";

/** From when to when it is what. Between two of them one goes over into the other. ("dawn" is the dusk with the sun on the other side.) */
export const TIMES = Object.freeze([[0, "night"], [4.2, "night"], [6.1, "dawn"], [6.4, "dawn"], [8.6, "day"], [16.2, "day"], [19, "dusk"], [19.3, "dusk"], [21.3, "night"], [24, "night"]]);
/** The same where a world has no dusk of its own. */
export const PLAIN = Object.freeze([[0, "night"], [4.8, "night"], [7.6, "day"], [16.8, "day"], [20, "night"], [24, "night"]]);
/** When the light is just as the description has it, and when the sun comes up as high as it stands at dusk. */
export const DUSK = 19.15, DAWN = 6.25, NIGHT = 23;
const DEG = Math.PI / 180, round = (hour) => ((hour % 24) + 24) % 24, clamp = (v) => Math.min(1, Math.max(0, v)), smooth = (k) => k * k * (3 - 2 * k);
/** How late it is, 0 in the evening to 1 in the dead of night: then most have put out the light behind their windows and gone to bed. (Lamps in the streets, signs and what stays open burn on.) */
export const lateOf = (hour) => { const h = round(hour), t = h < 12 ? h + 24 : h; return smooth(clamp((t - 23.1) / 2)) * (1 - smooth(clamp((t - 27.8) / 1.6))); };
/** Which two hours a moment lies between, and how far on it is from the first to the second, 0 to 1. */
export const between = (hour, times = TIMES) => { const h = round(hour); for (let n = 1; n < times.length; n += 1) if (h <= times[n][0]) return { from: times[n - 1][1], to: times[n][1], part: (h - times[n - 1][0]) / (times[n][0] - times[n - 1][0]) }; return { from: "night", to: "night", part: 0 }; };

const WAYS = ["toSun", "sunA", "sunB"], EACH = ["glowA", "glowB", "wideOf", "top", "rim", "warm", "thick", "milk", "foam", "sunlit", "mfWarm", "mfTeal", "drink"], ONE = ["fall", "lamps", "mfDay", "cloudy"];
const tint = (hex) => { const c = new Color(...rgb(hex)); return new Vector3(c.r, c.g, c.b); };
/** All that an hour is, as numbers and as rows of three. `all`: look.js's `sharedOf` of that hour. `film`: as film.js has it left out. `on`: how many of its lamps burn, 0 to 1, and how brightly each. */
export const toneOf = (say, all, film = {}) => ({
  ways: Object.fromEntries(WAYS.map((key) => [key, all[key].value.clone()])), each: { ...Object.fromEntries(EACH.map((key) => [key, all[key].value.clone()])), light: tint(say.sky.light.colour), high: tint(say.sky.shade[0]), low: tint(say.sky.shade[1]) }, on: all.mfOn.value.clone(),
  one: { ...Object.fromEntries(ONE.map((key) => [key, all[key].value])), strong: say.sky.light.strong, dim: say.sky.light.dim ?? 1, much: say.sky.shade[2], bright: say.sky.film?.bright ?? film.bright, shine: say.sky.film?.shine ?? film.shine },
});
export const toneCopy = (one) => ({ ways: Object.fromEntries(Object.entries(one.ways).map(([key, v]) => [key, v.clone()])), each: Object.fromEntries(Object.entries(one.each).map(([key, v]) => [key, v.clone()])), on: one.on.clone(), one: { ...one.one } });
// (While lamps come on or go out, those that burn do so as brightly as they ever will: what grows is how many. They begin when it has become dim enough, and the last goes out well before the day is there.)
const WAITS = 0.25, RUNS = 0.70;
/** Between two of them, `part` 0 to 1, written into `out`. */
export const toneBetween = (a, b, part, out) => {
  const k = smooth(clamp(part)); for (const key of WAYS) out.ways[key].copy(a.ways[key]).lerp(b.ways[key], k).normalize(); for (const key of Object.keys(b.each)) out.each[key].copy(a.each[key]).lerp(b.each[key], k); for (const key of Object.keys(b.one)) out.one[key] = a.one[key] + (b.one[key] - a.one[key]) * k;
  const dark = a.on.y <= 0, darker = b.on.y <= 0; if (dark === darker) { out.on.copy(a.on).lerp(b.on, k); return out; }
  const lit = dark ? b : a, many = clamp(((dark ? part : 1 - part) - WAITS) / RUNS); out.on.set(many, many ? lit.on.y : 0); if (many) out.each.mfWarm.copy(lit.each.mfWarm); return out;
};
/** Puts it into what every shader shares. (Into the same rows of three: others hold on to them.) `turned`: without the ways of sun and moon. */
export const toneInto = (tone, all, turned = false) => { if (!turned) for (const key of WAYS) all[key].value.copy(tone.ways[key]); for (const key of EACH) all[key].value.copy(tone.each[key]); for (const key of ONE) all[key].value = tone.one[key]; all.mfOn.value.copy(tone.on); };

/** The way of a sun over the sky: through where it stands by day and where it stands at dusk, and in the morning up on the other side. Gives { at(hour, out), goes(way, hour, out): the same turn for something that stands near it by day }. */
export const wayOf = (day, dusk) => {
  const axis = new Vector3().crossVectors(dusk, day); if (axis.lengthSq() < 1e-6) axis.set(dusk.z, 0, -dusk.x); axis.normalize(); const on = new Vector3().crossVectors(axis, dusk), top = Math.atan2(on.y, dusk.y), whole = 2 * top, stands = Math.atan2(day.dot(on), day.dot(dusk));
  // (Not evenly: near the ground it goes slowly, so that low light lasts, and faster over noon. From dusk to dawn it is out of sight and goes on as it sank.)
  const HALF = (DUSK - DAWN) / 2, NOON = (DUSK + DAWN) / 2, C = 0.88 * Math.PI / 2, T = Math.sin(C), turn = (hour) => { const h = round(hour) < DAWN - 5 ? round(hour) + 24 : round(hour), x = (NOON - h) / HALF, far = Math.abs(x) > 1 ? Math.abs(x) - 1 : 0; return (whole / 2) * (1 + Math.sign(x) * (far ? 1 + far * 0.9 : Math.sin(Math.abs(x) * C) / T)); };
  return { at: (hour, out) => out.copy(dusk).applyAxisAngle(axis, turn(hour)), goes: (way, hour, out) => out.copy(way).applyAxisAngle(axis, turn(hour) - stands), /** At which hour it stands where the day has it. */ noon: NOON - (HALF * Math.asin(Math.max(-1, Math.min(1, ((2 * stands) / whole - 1) * T)))) / C };
};
/** Where the moon stands: slowly up and on, and at NIGHT just where the night has it. (More slowly than a real one: a place is made for its moon, over the end of a canal or a bay, and it stays there all night.) */
export const moonAt = (night, hour, out) => { const h = round(hour), t = (h < 12 ? h + 24 : h) - NIGHT, up = Math.max(4 * DEG, Math.min(80 * DEG, Math.asin(night.y) + t * 3 * DEG)), way = Math.atan2(night.x, -night.z) + t * 1.5 * DEG; return out.set(Math.sin(way) * Math.cos(up), Math.sin(up), -Math.cos(way) * Math.cos(up)); };

// (Between the day and the dusk the sun stands low and its light is gold: neither of the two has that by itself.)
const GOLD = tint("#ffac58"), GLOW = tint("#ff9440"), HAZE = tint("#f4b47e"), LOWER = tint("#ffa860"), ABOVE = tint("#fbb068"), UNDER = tint("#cc8848"), HIGH = tint("#c09a78"), so_ = new Vector3();
const gilded = (tone, k) => {
  const { each, one } = tone; each.light.lerp(GOLD, 0.9 * k); const lum = Math.max(each.sunlit.x, each.sunlit.y, each.sunlit.z) * (1 + 0.35 * k); each.sunlit.lerp(so_.copy(GOLD).multiplyScalar(lum), 0.9 * k); one.strong *= 1 + 0.35 * k; each.warm.lerp(GLOW, 0.85 * k); each.rim.lerp(HAZE, 0.8 * k); each.top.lerp(HIGH, 0.55 * k);
  // (What the sky throws into the shade is warm too: a street the low sun doesn't reach is still lit by a golden evening.)
  each.high.lerp(ABOVE, 0.85 * k); each.low.lerp(UNDER, 0.8 * k); one.much *= 1 + 0.25 * k; each.glowA.lerp(LOWER, 0.8 * k); each.glowB.lerp(LOWER, 0.6 * k * (each.glowB.lengthSq() > 1e-4 ? 1 : 0));
};

/** The light of a world at any moment. `tones`: { day, dusk (or nothing), night }, each toneOf's. `at(hour)` gives { tone, sun, moon (their ways, always the same rows of three), light: from where things are lit, skies: { day, dusk, night }: how much of each sky is there, in turn over one another, from, to }. */
export const createTimes = ({ day, dusk = null, night }) => {
  const low = dusk || { ways: Object.fromEntries(["toSun", "sunA"].map((key) => { const { x, z } = day.ways[key], l = Math.hypot(x, z) || 1; return [key, new Vector3((-x / l) * 0.985, 0.17, (-z / l) * 0.985).applyAxisAngle(new Vector3(0, 1, 0), 0.5)]; })) }, times = dusk ? TIMES : PLAIN;
  const way = wayOf(day.ways.toSun, low.ways.toSun), disc = wayOf(day.ways.sunA, low.ways.sunA), tone = toneCopy(day), out = { tone, sun: new Vector3(), moon: new Vector3(), light: new Vector3(), from: "day", to: "day", part: 0, late: 0, noon: way.noon }, all = { day, dusk, dawn: dusk, night }, LOW = Math.sin(5 * DEG);
  out.at = (hour) => {
    const { from, to, part } = between(hour, times), a = all[from], b = all[to]; toneBetween(a, b, part, tone); out.late = lateOf(hour); if (from !== to && from !== "night" && to !== "night") gilded(tone, Math.sin(Math.PI * clamp(to === "day" ? 1 - part : part) ** 0.72) ** 1.2); way.at(hour, out.sun); disc.at(hour, tone.ways.sunA); disc.goes(day.ways.sunB, hour, tone.ways.sunB); moonAt(night.ways.toSun, hour, out.moon); out.from = from === "dawn" ? "dusk" : from; out.to = to === "dawn" ? "dusk" : to; out.part = smooth(clamp(part));
    // (One light throws the shadows: the sun's until it is down, then the moon's. Where one takes over from the other there is none for a moment.)
    let much = 1, moon = from === "night" && to === "night"; if (!moon && (from === "night" || to === "night")) { const gone = to === "night" ? part : 1 - part; moon = gone > 0.5; much = clamp(Math.abs(gone - 0.5) / 0.32); much = smooth(much); }
    out.light.copy(moon ? out.moon : out.sun); if (out.light.y < LOW) { const l = Math.hypot(out.light.x, out.light.z) || 1, c = Math.sqrt(1 - LOW * LOW) / l; out.light.set(out.light.x * c, LOW, out.light.z * c); } tone.ways.toSun.copy(out.light); tone.one.dim *= much; tone.each.sunlit.multiplyScalar(much); return out;
  };
  return out;
};
