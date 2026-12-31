/*! Open Historia — tests: an hour that comes while he is there ends as a world opened at that hour © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { toneBetween, toneCopy, toneInto, toneOf } from "./hours.js";
import { sharedOf } from "./look.js";

// (As scene.js has it; it can't be fetched here, for it needs a page.)
const atHour = new Function(`${/export const atHour = [^\n]+/.exec(readFileSync(new URL("./scene.js", import.meta.url), "utf8"))[0].replace("export const", "const")} return atHour;`)();
const says = await Promise.all(readdirSync(new URL("./worlds/", import.meta.url)).filter((name) => /^[^.]+\.js$/.test(name)).map(async (name) => (await import(`./worlds/${name}`)).default)), worlds = says.filter((say) => say?.sky?.light && (say.night || say.dusk));
// (What an hour may differ in: numbers, colours, ways. Pictures and pieces of shader are none of its business.)
const FILM = { bright: 1, shine: 1 };
const numbers = (all) => Object.fromEntries(Object.entries(all).flatMap(([key, one]) => (key === "seconds" ? [] : typeof one?.value === "number" ? [[key, [one.value]]] : one?.value?.isVector3 || one?.value?.isColor || one?.value?.isVector2 ? [[key, one.value.toArray()]] : [])));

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
