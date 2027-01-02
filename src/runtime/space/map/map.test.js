// The lanes, what is dark, and whose a star is.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { starsIn } from "../age/farStars.js";
import { REGIONS } from "../age/galaxyShape.js";
import { landsOn } from "../age/lands.js";
import { NOVA_STAR } from "../age/novaWorld.js";
import { beginsWith, homeRegion } from "../age/powerRows.js";
import { lightYears, regionOfStar, STARS, starNamed } from "../age/stars.js";
import { FIRST_MAP, gatesOf, lanesFrom, lanesOn, wayBetween, waysOut } from "./lanes.js";
import { sightOf, sightOfRegion, starsKnown } from "./sight.js";
import { whoseLand, whoseRegion, whoseStar } from "./whose.js";

const every = [...FIRST_MAP, ...REGIONS.flatMap(({ n }) => starsIn(n).map(({ key }) => key))], SUN_REGION = regionOfStar("sun");

test("every star can be reached from the Sun, and a lane goes both ways", () => {
  const met = new Set(["sun"]), next = ["sun"]; while (next.length) for (const { to } of lanesFrom(next.pop())) if (!met.has(to)) { met.add(to); next.push(to); }
  assert.equal(met.size, every.length + 1); for (const star of every) for (const { to, ly } of lanesFrom(star)) { assert.ok(lanesFrom(to).some((one) => one.to === star)); assert.ok(ly > 0); }
});
test("two to five ways into each people's space, but where it has fewer borders than that", () => {
  for (const [id, parts] of Object.entries(beginsWith())) { const its = new Set(Object.values(parts).flat()), ways = [...its].flatMap((n) => lanesOn(n)).filter(([a, b]) => its.has(regionOfStar(a)) !== its.has(regionOfStar(b))).length; assert.ok(ways >= 1 && ways <= 5, `${id}: ${ways}`); assert.ok(gatesOf(its).length >= 1 && gatesOf(its).length <= ways); }
});
test("the first map has 266 stars, always the same, and hangs on the rest by three long lanes", () => {
  const near = new Set(FIRST_MAP); assert.equal(near.size, 266); assert.equal(createHash("sha256").update(FIRST_MAP.map((key) => `${key} ${key === "sun" ? "" : starNamed(key).name}`).join("\n")).digest("hex").slice(0, 12), "862178b279fd");
  assert.equal([...near].flatMap((star) => lanesFrom(star).filter(({ to }) => !near.has(to) && to !== NOVA_STAR.key)).length, 3); });
test("the way is the shortest along lanes, and goes round a star that is shut", () => {
  const liss = starsIn(homeRegion("liss"))[0].key, way = wayBetween("sun", liss); assert.equal(way.stars[0], "sun"); assert.equal(way.stars.at(-1), liss);
  let sum = 0; for (let n = 1; n < way.stars.length; n += 1) sum += lanesFrom(way.stars[n - 1]).find(({ to }) => to === way.stars[n]).ly; assert.ok(Math.abs(sum - way.ly) < 1e-6); assert.ok(way.ly >= lightYears("sun", liss) - 1e-6);
  const shut = way.stars[Math.floor(way.stars.length / 2)], round = wayBetween("sun", liss, { shut: (star) => star === shut }); if (round) { assert.ok(!round.stars.includes(shut)); assert.ok(round.ly >= way.ly); }
  assert.deepEqual(wayBetween("sun", "sun").stars, ["sun"]); assert.equal(wayBetween("sun", "nowhere"), null);
});
test("a new game knows the near stars, and everything else is dark", () => {
  const world = { hisSpace: { on: "2016-01-01" } }, dark = every.filter((star) => sightOf(world, star, "2016-01-01") === "dark"); assert.equal(sightOf(world, "sun"), "been"); assert.equal(sightOf(world, "proxima-centauri"), "known"); assert.equal(dark.length, 5985);
  assert.equal(REGIONS.filter(({ n }) => sightOfRegion(world, n) === "dark").length, 479); assert.equal(starsKnown(world, SUN_REGION).length, STARS.length); assert.equal(whoseRegion(world, homeRegion("liss"), "2016-01-01"), null);
});
test("whom he has met shows where they live and how far their space goes, and nobody else does", () => {
  const world = { hisSpace: { on: "2060-01-01", age: { others: { liss: { knows: "met", met: "2059-05-01" } } } } }, home = homeRegion("liss");
  assert.notEqual(sightOfRegion(world, home, "2060-01-01"), "dark"); assert.equal(whoseRegion(world, home, "2060-01-01")?.party, "other:liss"); assert.equal(sightOfRegion(world, homeRegion("hurn"), "2060-01-01"), "dark");
});
test("where a ship has been is seen, the next stars along its lanes are known, and nothing past them", () => {
  const star = starsIn(homeRegion("liss"))[0].key, world = { hisSpace: { on: "2060-01-01", age: { stars: { [star]: { seen: "2059-05-01" } } } } }; assert.equal(sightOf(world, star, "2060-01-01"), "been"); assert.equal(sightOf(world, star, "2059-01-01"), "dark");
  const beside = new Set(lanesFrom(star).map(({ to }) => to)); for (const to of beside) assert.notEqual(sightOf(world, to, "2060-01-01"), "dark");
  const past = [...beside].flatMap((to) => lanesFrom(to)).map(({ to }) => to).find((to) => to !== star && !beside.has(to)); assert.equal(sightOf(world, past, "2060-01-01"), "dark"); assert.equal(whoseStar(world, past, "2060-01-01"), null);
  assert.deepEqual(whoseStar(world, star, "2060-01-01"), { party: "other:liss", name: "Somebody you haven't met", kind: "people", yours: false });
});
test("his own are his", () => { const world = { hisSpace: { on: "2030-01-01", age: { colonies: [{ id: "colony-1", name: "Ares", place: "mars", since: "2025-01-01", people: 50, plots: [], next: 1 }] } } }; assert.equal(whoseStar(world, "sun", "2030-01-01")?.yours, true); assert.equal(whoseStar(world, "sirius", "2030-01-01"), null); });
test("the three ways out can be closed, and then nobody leaves the first map", () => {
  const shut = new Set(waysOut().flatMap(([a, b]) => [`${a} ${b}`, `${b} ${a}`])), liss = starsIn(homeRegion("liss"))[0].key; assert.equal(waysOut().length, 3);
  assert.equal(wayBetween("sun", liss, { closed: (a, b) => shut.has(`${a} ${b}`) }), null); assert.ok(wayBetween("sun", FIRST_MAP.at(-1), { closed: (a, b) => shut.has(`${a} ${b}`) }));
});
test("a fleet at a hidden star has a way home, and the star stays dark", () => { const { key } = NOVA_STAR; assert.ok(wayBetween(key, "sun")); const beside = lanesFrom(key)[0].to, world = { hisSpace: { on: "2060-01-01", age: { stars: { [beside]: { seen: "2059-05-01" } } } } }; assert.equal(sightOf(world, key, "2060-01-01"), "dark"); assert.ok(!lanesOn(regionOfStar(beside)).flat().includes(key)); });
test("a colony that rules itself is its own, and a region is his only from the day he came", () => {
  const colony = { id: "colony-1", name: "Ares", place: "p:sirius:1", since: "2050-01-01", people: 50, plots: [], next: 1 }, left = { id: "faction-1", kind: "city", name: "Ares", of: ["colony-1"], since: "2060-01-01", mood: 10, left: "2062-01-01" }, age = { colonies: [colony], factions: [left] };
  assert.equal(whoseStar({ hisSpace: { on: "2063-01-01", age } }, "sirius", "2063-01-01").party, "faction:faction-1"); assert.equal(whoseStar({ hisSpace: { on: "2063-01-01", age: { colonies: [colony] } } }, "sirius", "2063-01-01").yours, true);
  const world = { hisSpace: { on: "2063-01-01", age: { colonies: [colony], regions: { [SUN_REGION]: { begun: "2050-01-01", at: 0 } } } } }; assert.notEqual(whoseRegion(world, SUN_REGION, "2030-01-01")?.yours, true); assert.equal(whoseRegion(world, SUN_REGION, "2063-01-01")?.yours, true);
});
test("a country's base is its country's, a company's is a company's", () => {
  const base = (ownerCode, n) => ({ id: `m${n}`, name: `Base ${n}`, ownerCode, kind: "moon base", status: "active", foundedAt: "2020-01-01", surface: { lng: n * 120 - 60, lat: 10 } }), world = { markers: [base("Japan", 0), base("SpaceX", 1)], hisSpace: { on: "2030-01-01" } };
  const all = landsOn("moon").map(({ id }) => whoseLand(world, "moon", id, "2030-01-01")).filter(Boolean); assert.ok(all.some(({ party }) => party === "country:Japan")); const firm = all.find(({ name }) => name === "SpaceX"); assert.deepEqual([firm?.kind, firm?.party], ["company", ""]);
});
test("nobody has to go round more than two and a half times to a star of the first map", () => { for (const star of FIRST_MAP.slice(1)) assert.ok(wayBetween("sun", star).ly <= lightYears("sun", star) * 2.5, star); });
