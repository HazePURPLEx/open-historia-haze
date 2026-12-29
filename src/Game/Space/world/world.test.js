/*! Open Historia — a world turning green, from its four numbers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { landsOn } from "../../../runtime/space/age/lands.js";
import { RED_SEA } from "../../../runtime/space/age/redSea.js";
import { ripple, tables } from "../open/height.js";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { barsBetween, barsNow, onBall, playMs, rimOf, townOf, worldLook } from "./worldLook.js";
import { DYES, FILES, heightAt, loadMaps, loadSkin, roughMaps, seaLevel, silvered } from "./worldMaps.js";
import { worldSkin } from "./worldSkin.js";
import { typeOf, VIOLET } from "./worldTypes.js";

const grey = { w: 2, h: 1, data: new Uint8ClampedArray([128, 128, 128, 255, 128, 128, 128, 255]) }, maps = { ...roughMaps("moon"), clouds: grey };
const count = ({ data }, is) => { let n = 0; for (let at = 0; at < data.length; at += 3) if (is(data[at], data[at + 1], data[at + 2])) n += 1; return n; };
const skin = (...bars) => worldSkin(maps, "moon", barsNow(bars), 192, 96), blue = (r, g, b) => b > r + 25 && b > g, green = (r, g, b) => g > r + 8 && g > b + 8;

test("no sea without water, then the lowest ground first, and never less for more", () => {
  assert.ok(seaLevel(0.05) < -9000); let last = -1e9; for (let n = 12; n <= 100; n += 1) { const now = seaLevel(n / 100); assert.ok(now >= last); last = now; }
  const { heights } = maps, under = (water) => { let n = 0; for (let at = 0; at < heights.data.length; at += 4) if (heightAt(heights.data[at], heights.data[at + 1]) < seaLevel(water)) n += 1; return n / (heights.w * heights.h); };
  assert.equal(under(0.05), 0); assert.ok(under(0.4) > 0.02 && under(0.4) < under(0.9)); assert.ok(under(0.9) > 0.2 && under(0.9) < 0.5, String(under(0.9)));
});
test("what is drawn follows the numbers: sea with water, green with life, and neither on a dead world", () => {
  const dead = skin(0, 45, 5, 0), wet = skin(60, 85, 70, 0), alive = skin(75, 90, 75, 70), all = 192 * 96;
  assert.equal(count(dead, blue), 0); assert.equal(count(dead, green), 0); assert.ok(count(wet, blue) > all * 0.08); assert.ok(count(alive, green) > all * 0.03 && count(alive, green) > count(wet, green) * 3);
});
test("a year of the slowest work there is shows, whatever it starts from", () => {
  for (const at of [1, 10, 25, 45, 65, 85]) { const a = skin(at, 30 + at * 0.65, at + 4, at * 0.8), b = skin(at + 1.6, 31.6 + at * 0.65, at + 5.6, at * 0.8 + 1.6); let n = 0; for (let k = 0; k < a.data.length; k += 3) if (Math.abs(a.data[k] - b.data[k]) + Math.abs(a.data[k + 1] - b.data[k + 1]) + Math.abs(a.data[k + 2] - b.data[k + 2]) > 12) n += 1; assert.ok(n > 120, `${at}: ${n}`); }
});
test("the way from one to the other, and what goes over it", () => {
  const a = barsNow([10, 20, 30, 0]), b = barsNow([20, 40, 30, 10]); assert.deepEqual(barsBetween(a, b, 1), b); assert.equal(playMs(b, b), 0); assert.ok(playMs(a, b) > 2500 && playMs(a, b) < 14000);
  assert.equal(rimOf(barsNow([0, 45, 5, 0])), null); assert.equal(worldLook("mars", b).roof, 0); assert.ok(worldLook("moon", barsNow([50, 50, 50, 50])).roof > 0.9); assert.ok(worldLook("venus", barsNow([100, 0, 2, 0])).veil > 0.9);
  const { x, y, z } = onBall(0, 0, 0, 0); assert.deepEqual([x, y, z], [0, 0, 1]); assert.ok(onBall(180, 0, 0, 0).z < 0); assert.ok(townOf({ lng: 0, lat: 0 }, 1e6)[3] > townOf({ lng: 0, lat: 0 }, 1000)[3]);
});
test("every world fetches maps that are there", async (t) => {
  const asked = [], real = { Image: globalThis.Image, document: globalThis.document, fetch: globalThis.fetch }; t.after(() => Object.assign(globalThis, real));
  globalThis.fetch = async (url) => { asked.push(url); return { blob: async () => new Blob() }; };
  globalThis.Image = class { naturalWidth = 1; naturalHeight = 1; async decode() {} };
  globalThis.document = { createElement: () => ({ getContext: () => ({ drawImage() {}, getImageData: () => ({ data: new Uint8ClampedArray(4) }) }) }) };
  for (const [place, files] of Object.entries(FILES)) { asked.length = 0; const maps = await loadMaps(place); assert.deepEqual(asked.sort(), files.map((path) => `/${path}`).sort(), place); for (const key of ["heights", "rivers", "clouds", "base"]) assert.ok(maps[key].data, `${place}: ${key}`); }
  asked.length = 0; const { clouds } = await loadMaps("ceres"); assert.ok(clouds.data);
  // (A world round another star that wears the Moon's skin is not a copy of our Moon.)
  asked.length = 0; await loadSkin("moon"); assert.ok(!asked.some((url) => url.includes("moon/")));
  for (const path of Object.values(FILES).flat()) assert.ok(existsSync(new URL(`../../../../public/${path}`, import.meta.url)), path);
});
test("Venus is burnt gold under a torn cloud, with rivers of lava, until it has cooled", () => {
  const hot = barsNow([100, 0, 2, 0]), cool = barsNow([100, 60, 60, 40]); assert.equal(themeOf("venus", hot).key, "golden"); assert.equal(themeOf("venus", cool), null); assert.ok(worldLook("venus", hot).bog.lava); assert.equal(worldLook("venus", cool).bog, null);
  assert.equal(worldLook("venus", hot).torn, 1); assert.equal(worldLook("saturn", barsNow([90, 5, 25, 0])).torn, 0);
  const ground = { w: 2, h: 1, data: new Uint8ClampedArray([110, 66, 16, 255, 110, 66, 16, 255]) }, { data } = worldSkin({ ...maps, base: { ...ground, merc: false } }, "venus", hot, 192, 96); for (let at = 0; at < data.length; at += 3) assert.ok(data[at] >= data[at + 1] && data[at + 1] >= data[at + 2], `no frost, nothing blue: ${data.slice(at, at + 3)}`);
});
test("the red world has land where one lands, and table mountains, and hardly any ice", async () => {
  const [near] = landsOn(RED_SEA); assert.equal(near.name, "The red shore"); assert.equal(near.near, "shore"); const look = worldLook(RED_SEA, barsNow([42, 60, 92, 0])); assert.ok(look.tables.high > 100 && look.iced < 0.3); assert.equal(worldLook("mars", barsNow([42, 60, 92, 0])).iced, 1); assert.equal(worldLook("mars", barsNow([1, 30, 5, 0])).tables, null);
  let most = 0, none = 0; for (let n = 0; n < 4000; n += 1) { const up = tables(ripple, n * 37, n * 11, 6e6 - n * 23, 5, look.tables); assert.ok(up >= 0 && up < look.tables.high * 1.5); most = Math.max(most, up); if (!up) none += 1; } assert.ok(most > look.tables.high * 0.6); assert.ok(none > 1200, "room between them");
  for (const name of ["base", "heights", "rivers"]) assert.ok(existsSync(new URL(`../../../../public/space/worlds/redsea/${name}.webp`, import.meta.url)));
});
test("the violet giant's moon has our Moon's craters, turned round and dyed silver", () => {
  assert.equal(typeOf({ key: VIOLET, kind: "giant" }).moon, "silver"); assert.equal(typeOf({ key: "p:gliese-876:3", kind: "giant" }).moon, undefined);
  const own = { w: 2, h: 2, data: new Uint8ClampedArray([10, 1, 2, 255, 90, 90, 90, 255, 160, 160, 160, 255, 230, 230, 230, 255]) }, turned = silvered(own).data; assert.deepEqual([...turned.slice(0, 4)], [230, 230, 230, 255]); assert.deepEqual([...turned.slice(12)], [10, 1, 2, 255]);
  const { data } = silvered(own, DYES.silver); for (let at = 0; at < 16; at += 4) assert.ok(data[at] <= data[at + 1] && data[at + 1] <= data[at + 2], "blue silver"); assert.ok(data[0] > data[12]);
});
