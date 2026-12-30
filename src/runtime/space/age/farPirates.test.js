/*! Open Historia — pirates in the far regions of the galaxy: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { spaceHolds } from "./credits.js";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { settleSpace } from "../program.js";
import { PIRATE_DIALS as DIALS } from "./dials.js";
import { farPiratesOn } from "./farPirates.js";
import { starsIn } from "./farStars.js";
import { withOrder } from "./fleets.js";
import { GREAT_PLACES, regionAt, REGIONS } from "./galaxyShape.js";
import { nextUp } from "./nextUp.js";
import { haulOf } from "./pirates.js";
import { ageOf } from "./record.js";
import { spaceLine } from "./spaceLine.js";
import { regionOfStar, worldsRound } from "./stars.js";

const DAY = "2060-01-01", HIM = "Zed Smith", HOME = regionOfStar("sun"), SUN = GREAT_PLACES.find(({ key }) => key === "sun") || { x: 0, y: 0 };
// The two regions nearest to the Sun's own: one opened by a door, one his people came on to by themselves.
const [ONE, TWO] = [...REGIONS].sort((a, b) => a.fromSun - b.fromSun).map(({ n }) => n).filter((n) => n !== HOME && n !== regionAt(SUN.x, SUN.y)?.n), MONTH = 31, YEAR = 365;
const begun = (n, by) => [n, { begun: "2040-01-01", at: 0, ...(by ? { by } : {}) }];
// (Somebody of his lives somewhere: with nobody up there he is told nothing.)
const HOUSE = { id: "colony-1", name: "Home", place: "moon", site: "", spot: { lng: 0, lat: 0 }, since: "2030-01-01", base: "", run: "", calling: "", own: true, people: 900, plots: ["homes", "farm", "power"].map((what, at) => ({ at, what, since: "2029-01-01", on: "2029-06-01" })), next: [] };
const world = ({ money = 1e13, regions = [begun(HOME, "ark"), begun(ONE, "door"), begun(TWO)], fleets = [] } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: money } }, character: { settings: { fortuneStat: "fortune" } },
  science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Nuclear Engine", "Fusion Engine"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { credits: money / 1000, on: DAY, colonies: [HOUSE], fleets, regions: Object.fromEntries(regions), galaxy: { grown: 9e6 }, tree: { found: ["Orbital Dock", "Cruisers", "Antimatter Engine", "Warp One", "First Wormhole", "The Far Door"].map((name) => ({ name, on: "2050-01-01" })) } } },
});
const run = (from, start, days, step = days) => { let next = from, at = start; for (let done = 0; done < days; done += step) { const to = addGameDays(at, Math.min(step, days - done)); next = JSON.parse(JSON.stringify(settleSpace(next, HIM, at, to).world)); at = to; } return next; };
const said = (now) => ageOf(now).told.filter(({ what }) => what === "pirates"), robbed = (now) => said(now).filter(({ says }) => says.startsWith("Pirates took a load"));
const cruiser = (at) => ({ id: "fleet-1", name: "Red Sails", ships: { cruiser: 3 }, at });
const send = (now, star) => { const sent = withOrder(now, HIM, "fleet-1", { do: "go", to: worldsRound(star)[0].key }, { date: ageOf(now).on, round: 1 }); assert.ok(!sent.problem, sent.problem); return sent.world; };

test("they come once he holds three regions, never to the Sun's own, and are seen half a year before they take anything", () => {
  assert.equal(ageOf(run(world({ regions: [begun(HOME, "ark"), begun(ONE, "door")] }), DAY, 5 * YEAR)).farPirates, null);
  const now = run(world(), DAY, 2 * YEAR), rows = said(now), { farPirates } = ageOf(now); assert.ok([ONE, TWO].includes(farPirates.region));
  assert.match(rows[0].says, /^Ships that answer nobody were seen in .+\. A Cruiser in port at any star there keeps it safe$/); assert.ok(diffGameDays(rows[0].on, robbed(now)[0].on) >= 28 * DIALS.warned);
});

test("a raid every three to five years, one band of them at a time, and a load is a month of what the region brings", () => {
  const now = run(world(), DAY, 30 * YEAR), on = robbed(now).map((one) => one.on), { taken, took } = ageOf(now).farPirates; assert.equal(taken, on.length); assert.ok(on.length >= 6 && on.length <= 10, on.length); assert.ok(took.money > 0);
  for (const [n, day] of on.slice(1).entries()) { const days = diffGameDays(on[n], day); assert.ok(days >= DIALS.far.every * 30 && days <= (DIALS.far.every + DIALS.far.more) * MONTH, days); }
});

test("they live in the region, or beside it where he opened it by a door; and it is known where after one load", () => {
  for (const [other, by] of [["door", "door"], ["", ""]]) {
    const now = run(world({ regions: [begun(HOME, "ark"), begun(ONE, by), begun(TWO, other)] }), DAY, 2 * YEAR), { base, region } = ageOf(now).farPirates, lives = regionOfStar(base);
    if (by) { assert.notEqual(lives, region); assert.equal(ageOf(now).regions[lives], undefined); } else assert.equal(lives, region);
    assert.equal(farPiratesOn(now, ageOf(now).on).base, base); assert.ok(nextUp(now, HIM, ageOf(now).on).some(({ key }) => key === `pirates:${base}`));
  }
});

test("a Cruiser at any star of the region keeps it safe, and enough of them at their star end it for years", () => {
  let now = run(world({ fleets: [cruiser("earth")] }), DAY, 260); const { region, base } = ageOf(now).farPirates, other = starsIn(region).find(({ key }) => key !== base).key;
  const safe = run(send(now, other), ageOf(now).on, 10 * YEAR); assert.equal(robbed(safe).length, 0); assert.equal(said(safe).filter(({ says }) => says.includes("turned back")).length, 1); assert.ok(farPiratesOn(safe, ageOf(safe).on).guard && farPiratesOn(safe, ageOf(safe).on).base);
  now = run(now, ageOf(now).on, 2 * YEAR); const haul = haulOf(ageOf(now).farPirates.took), left = run(now, ageOf(now).on, 3), done = run(send(now, base), ageOf(now).on, 3);
  assert.match(said(done).at(-1).says, /^Red Sails took the pirates' base at /); assert.ok(Math.abs(spaceHolds(done, HIM) - spaceHolds(left, HIM) - haul - ageOf(done).battles[0].money - (ageOf(done).battles[0].share?.credits || 0) * 1000) < 1e6); assert.equal(farPiratesOn(done, ageOf(done).on), null);
  const quiet = run(done, ageOf(done).on, (DIALS.quiet - 1) * 30); assert.equal(said(quiet).length, said(done).length); assert.ok(said(run(quiet, ageOf(quiet).on, 2 * YEAR)).length > said(done).length);
});

test("a long skip and a day at a time come to the same; he never pays more than he has; the AI is told nothing", () => {
  const at = world({ fleets: [cruiser("earth")] }), whole = run(at, DAY, 800); const daily = run(at, DAY, 800, 1); assert.deepEqual(daily.hisSpace, whole.hisSpace); assert.equal(spaceHolds(daily, HIM), spaceHolds(whole, HIM)); assert.ok(robbed(whole).length);
  const sent = send(whole, ageOf(whole).farPirates.base); assert.deepEqual(run(sent, ageOf(whole).on, 90, 1).hisSpace, run(sent, ageOf(whole).on, 90).hisSpace);
  assert.ok(spaceHolds(run(world({ money: 0 }), DAY, 2 * YEAR), HIM) >= 0); assert.doesNotMatch(spaceLine(whole, HIM, { from: DAY, date: ageOf(whole).on }), /irate/);
});
