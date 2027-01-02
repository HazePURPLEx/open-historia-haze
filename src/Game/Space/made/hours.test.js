/*! Open Historia — tests: the light of a made world goes with the clock, without a jump, and at day, dusk and night it is what the description says © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { between, createTimes, DUSK, lateOf, moonAt, NIGHT, PLAIN, TIMES, toneBetween, toneCopy, toneInto, toneOf } from "./hours.js";
import { sharedOf } from "./look.js";

// (As scene.js has it; it can't be fetched here, for it needs a page.)
const atHour = new Function(`${/export const atHour = [^\n]+/.exec(readFileSync(new URL("./scene.js", import.meta.url), "utf8"))[0].replace("export const", "const")} return atHour;`)();
const says = await Promise.all(readdirSync(new URL("./worlds/", import.meta.url)).filter((name) => /^[^.]+\.js$/.test(name)).map(async (name) => (await import(`./worlds/${name}`)).default)), worlds = says.filter((say) => say?.sky?.light && (say.night || say.dusk));
// (What an hour may differ in: numbers, colours, ways. Pictures and pieces of shader are none of its business.)
const FILM = { bright: 1, shine: 1 };
const numbers = (all) => Object.fromEntries(Object.entries(all).flatMap(([key, one]) => (key === "seconds" ? [] : key === "mfOn" ? /* (how many burn, and how brightly: without any it is all one) */ [[key, [one.value.x * one.value.y]]] : typeof one?.value === "number" ? [[key, [one.value]]] : one?.value?.isVector3 || one?.value?.isColor || one?.value?.isVector2 ? [[key, one.value.toArray()]] : [])));

test("from any hour to any other, everything the shaders share ends as in a world opened at that hour", () => {
  assert.ok(worlds.length > 0);
  for (const say of worlds) { const hours = ["day", "dusk", "night"].filter((hour) => hour === "day" || say[hour]); for (const from of hours) for (const to of hours) {
    const all = sharedOf(atHour(say, from), null), own = sharedOf(atHour(say, to), null), a = toneOf(atHour(say, from), all), b = toneOf(atHour(say, to), own), out = toneCopy(a); toneInto(toneBetween(a, b, 1, out), all);
    const is = numbers(all), should = numbers(own); for (const key of Object.keys(should)) should[key].forEach((v, n) => assert.ok(Math.abs(is[key][n] - v) < 1e-6, `${say.name}, ${from} to ${to}: ${key} is ${is[key]}, should be ${should[key]}`));
  } }
});
test("on the way every number lies between the two hours, and nothing of the first is changed", () => {
  for (const say of worlds.filter((one) => one.night)) { const a = toneOf(atHour(say, "day"), sharedOf(atHour(say, "day"), null), FILM), b = toneOf(atHour(say, "night"), sharedOf(atHour(say, "night"), null), FILM), was = JSON.stringify(a), half = toneBetween(a, b, 0.5, toneCopy(a)); for (const key of Object.keys(b.one)) assert.ok(half.one[key] >= Math.min(a.one[key], b.one[key]) && half.one[key] <= Math.max(a.one[key], b.one[key]), key); assert.equal(JSON.stringify(a), was); for (const key of Object.keys(half.ways)) assert.ok(Math.abs(half.ways[key].length() - 1) < 1e-6, key); }
});

const timesOf = (say) => createTimes(Object.fromEntries(["day", "dusk", "night"].filter((hour) => hour === "day" || say[hour]).map((hour) => { const one = atHour(say, hour), all = sharedOf(one, null); if (say.lights && !one.lights) { all.mfOn.value.set(0, 0); all.mfWarm.value.setScalar(0); } return [hour, toneOf(one, all, FILM)]; }))), nights = worlds.filter((one) => one.night && !one.sky.heavens), DEG = 180 / Math.PI;
test("the hours follow one another without a gap, and the day begins and ends in the night", () => {
  for (const times of [TIMES, PLAIN]) { assert.equal(times[0][0], 0); assert.equal(times.at(-1)[0], 24); assert.equal(times[0][1], times.at(-1)[1]); for (let n = 1; n < times.length; n += 1) assert.ok(times[n][0] > times[n - 1][0]); } assert.deepEqual(between(12), { from: "day", to: "day", part: (12 - 8.6) / (16.2 - 8.6) }); assert.equal(between(24.5).from, "night"); assert.equal(between(-1).from, "night");
});
test("all round the clock nothing jumps: from one second to the next every number changes only a little", () => {
  assert.ok(nights.length > 5);
  for (const say of nights) {
    const times = timesOf(say), all = sharedOf(say, null), flat = () => { toneInto(times.tone, all, true); const { one, each } = times.tone; return { numbers: numbers(all), light: each.light.toArray(), strong: [one.strong * one.dim, one.much, one.bright, one.shine] }; }; let was = null, sun = null, low = 9, high = -9;
    for (let n = 0; n <= 1440; n += 1) {
      const at = times.at(n / 60), now = flat(); assert.ok(at.light.y > 0.08 && Math.abs(at.light.length() - 1) < 1e-6, `${say.name} ${n / 60}: the light comes from above`); low = Math.min(low, at.sun.y); high = Math.max(high, at.sun.y);
      if (was) { for (const [key, row] of Object.entries(now.numbers)) if (!["toSun", "sunA", "sunB", "eye", "thick"].includes(key)) row.forEach((v, k) => assert.ok(Number.isFinite(v) && Math.abs(v - was.numbers[key][k]) < 0.12 || key === "mfWarm" && times.tone.on.x < 0.1, `${say.name} ${(n / 60).toFixed(2)}: ${key} from ${was.numbers[key][k]} to ${v}`)); now.strong.forEach((v, k) => assert.ok(Math.abs(v - was.strong[k]) < 0.3, `${say.name} ${(n / 60).toFixed(2)}: the light from ${was.strong[k]} to ${v}`)); /* (Where the light passes from the sun to the moon there is none.) */ if (at.light.angleTo(sun) * DEG > 1) assert.ok(now.strong[0] < 0.02, `${say.name} ${(n / 60).toFixed(2)}: the shadows turn while they are seen`); }
      was = now; sun = at.light.clone();
    }
    assert.ok(high > 0.4 && low < -0.2, `${say.name}: the sun goes over the sky and under it (${low.toFixed(2)} to ${high.toFixed(2)})`);
  }
});
test("in the middle of its dusk and of its night a world is lit as if it had been opened then", () => {
  for (const say of nights.filter((one) => one.dusk)) for (const [hour, time] of [["dusk", DUSK], ["night", NIGHT]]) {
    const times = timesOf(say), one = atHour(say, hour), all = sharedOf(say, null), own = sharedOf(one, null); times.at(time); toneInto(times.tone, all, false); const is = numbers(all), should = numbers(own); for (const key of Object.keys(should)) if (key !== "sunB") should[key].forEach((v, n) => assert.ok(Math.abs(is[key][n] - v) < 1e-5 || (hour === "night" && key === "sunA"), `${say.name}, ${hour}: ${key} is ${is[key]}, should be ${should[key]}`));
  }
});
test("lamps come on one after another, each as bright as it will be, and the moon climbs slowly", () => {
  const say = nights.find((one) => one.lights && one.dusk && !one.lights.byDay), times = timesOf(say); let was = 0; for (let h = 12; h <= 19.15; h += 0.05) { const { x, y } = times.at(h).tone.on; assert.ok(x >= was - 1e-9); if (x > 0) assert.ok(Math.abs(y - say.dusk.lamps) < 1e-9, `${say.name} ${h}: ${x}, ${y}, ${say.dusk.lamps}`); was = x; } assert.equal(was, 1); assert.equal(times.at(12).tone.on.x, 0);
  const out = times.moon.clone(), high = (h) => moonAt(times.moon.clone().set(0, 0.37, -0.929), h, out).y; assert.ok(high(20) < high(22) && high(22) < high(2));
});
test("around half past five the sun stands low and golden, and in the dead of night most windows are dark", () => {
  for (const say of nights.filter((one) => one.dusk)) { const times = timesOf(say), high = (h) => (Math.asin(times.at(h).sun.y) * DEG); const low = high(17.5), dusk = high(DUSK); assert.ok(low > dusk && low < 26 && high(16.3) > low, `${say.name}: ${low.toFixed(1)}, at dusk ${dusk.toFixed(1)}`); const { x, z } = times.at(17.5).tone.each.sunlit; assert.ok(x > z * 1.5, say.name); }
  assert.equal(lateOf(21), 0); assert.equal(lateOf(NIGHT), 0); assert.equal(lateOf(2), 1); assert.equal(lateOf(12), 0); assert.ok(lateOf(0) > 0 && lateOf(0) < 1);
});
