// A save from before a country had its real regions (moved.js, oldRegions.js).
import assert from "node:assert/strict";
import test from "node:test";
import { movementsOf } from "../movements.js";
import { normalizeRegions, regionsOf } from "./kept.js";
import { countsNow, regionNow } from "./moved.js";
import { OLD_REGIONS } from "./oldRegions.js";
import { provinceTable, tableProvince } from "./provinces.js";

const sum = (by) => Object.values(by).reduce((all, n) => all + n, 0), near = (a, b, by = 1e-6) => assert.ok(Math.abs(a - b) <= by, `${a} and ${b}`);
const ROWS = OLD_REGIONS.split(";").map((row) => row.split("~"));

test("every old region is in regions there are, and none has the name of one: nobody could tell which a save means", () => {
  for (const [old, ...parts] of ROWS) {
    const country = old.split("|")[0];
    assert.equal(tableProvince(old), null, old);
    assert.ok(parts.length > 0, old);
    for (const part of parts) assert.ok(tableProvince(`${country}|${part.slice(0, part.lastIndexOf(":"))}`), `${old}: ${part}`);
  }
  // Nobody is lost: the old ones had as many people as the country has now.
  for (const country of new Set(ROWS.map(([old]) => old.split("|")[0]))) {
    const then = ROWS.filter(([old]) => old.startsWith(`${country}|`)).reduce((all, [, ...parts]) => all + parts.reduce((n, part) => n + Number(part.slice(part.lastIndexOf(":") + 1)), 0), 0);
    const same = provinceTable().filter((one) => one.from === country && !ROWS.some(([, ...parts]) => parts.some((part) => `${country}|${part.slice(0, part.lastIndexOf(":"))}` === one.id))).reduce((all, one) => all + one.people / 1000, 0);
    near(then + same, provinceTable().filter((one) => one.from === country).reduce((all, one) => all + one.people / 1000, 0), 5);
  }
});

test("how many there are of anything stays as many, shared out by where they live", () => {
  const by = { "Italy|Milan": 1000, "Italy|Rome": 500, "France|Brittany": 7 }, now = countsNow(by);
  near(sum(now), 1507);
  assert.equal(now["France|Brittany"], 7);
  assert.ok(now["Italy|Lombardy"] > 850 && now["Italy|Piedmont"] > 50 && now["Italy|Piedmont"] < 150);
  assert.ok(Object.keys(now).every(tableProvince));
  const none = { "Italy|Lombardy": 3 };
  assert.equal(countsNow(none), none);
  assert.deepEqual([regionNow("Italy|Milan"), regionNow("Italy|Lombardy"), regionNow("Nowhere|Else")], ["Italy|Lombardy", "Italy|Lombardy", "Nowhere|Else"]);
});

test("what happened to a region is kept, where that land is now, and is saved so", () => {
  const raw = {
    on: "2016-05-01", countries: { Italy: { made: 1.01 } }, held: [["2016-02-01", "766", "Italy"]],
    kept: {
      "Italy|Milan": { people: -900, damage: 40, happy: -10, fade: { happy: -4 }, away: { "Italy|Turin": 600, "Italy|Rome": 300 }, log: [{ date: "2016-04-02", stat: "damage", by: 40, what: "A bomb in Milan" }], line: { on: "2016-02-01", people: [1, 2] } },
      "Italy|Rome": { people: 900, staff: 50, cities: [{ id: "c1", name: "New Ostia", people: 1200, on: "2016-03-01", lng: 12.3, lat: 41.7, took: { "Italy|Milan": 1200 } }] },
      "France|Brittany": { people: 12, away: { "Italy|Milan": 12 } },
    },
    was: { "Italy|Milan": { people: 9.6e6, damage: 10, holder: "Italy" } }, votes: { v: { "Italy|Milan": { Yes: 60, No: 40 }, "Italy|Turin": { Yes: 20, No: 80 } } },
  };
  const { kept, was, votes, held, countries } = regionsOf({ regions: raw });
  assert.ok([...Object.keys(kept), ...Object.keys(was), ...Object.keys(votes.v)].every(tableProvince));
  near(sum(Object.fromEntries(Object.entries(kept).map(([id, one]) => [id, one.people]))), 12);
  near(kept["Italy|Lazio"].staff + (kept["Italy|Umbria"]?.staff || 0) + (kept["Italy|Abruzzo"]?.staff || 0), 50);
  assert.ok(kept["Italy|Lombardy"].damage > 30 && kept["Italy|Lombardy"].damage <= 40 && kept["Italy|Piedmont"].damage < 15);
  assert.ok(kept["Italy|Lombardy"].fade.happy < -3);
  assert.equal(kept["Italy|Lombardy"].log[0].what, "A bomb in Milan");
  assert.deepEqual(kept["Italy|Lazio"].cities.map((city) => city.name), ["New Ostia"]);
  near(sum(kept["Italy|Lazio"].cities[0].took), 1200);
  near(sum(kept["France|Brittany"].away), 12);
  assert.equal(was["Italy|Lombardy"].holder, "Italy");
  for (const shares of Object.values(votes.v)) near(shares.Yes + shares.No, 100);
  assert.deepEqual([held, countries], [raw.held, raw.countries]);
  // Saved and read again, it is the same, and an old save is not touched by being read.
  const saved = normalizeRegions(raw);
  assert.deepEqual(normalizeRegions(JSON.parse(JSON.stringify(saved))), saved);
  assert.ok(Object.keys(raw.kept).includes("Italy|Milan"));
});

test("a movement's people are as many, where they live now", () => {
  const world = { character: { movements: [{ name: "The Dawn", backers: { began: "2016-01-01", by: { "Italy|Milan": 4000, "United Kingdom|London": 100 } } }] } };
  const [one] = movementsOf(world);
  assert.equal(sum(one.backers.by), 4100);
  assert.ok(one.backers.by["Italy|Lombardy"] > 3000 && one.backers.by["United Kingdom|London"] === 100);
  assert.equal(movementsOf(world)[0], one);
});
