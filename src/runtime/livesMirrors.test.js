/*! Open Historia — each life and its Mirror: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/livesMirrors.test.js
// Each of the three at level 1 and at level 5 of her life, his and not his (docs/integration/your-stats/plan.md, "Each life and its Mirror").
import assert from "node:assert/strict";
import { test } from "node:test";
import { runDays } from "./countryDays.js";
import { grown } from "./growing.js";
import { offersComing } from "./investors.js";
import { fileMirrorsReply, herMirrorText, mirrorsBlock, settleMirrors } from "./mirrors.js";
import { backersOf, movementsOf, withMovementIn } from "./movements.js";
import { provinceTable } from "./regions/provinces.js";
import { hisMen } from "./turf/ground.js";
import { BARS, barValue, counted, LIVES, POWER_CONTROL, statsAtWork, withYourStatsBegun, yourStatRows } from "./yourStats.js";

const DAY = "2016-01-10", TO = "2016-01-20", player = "United Kingdom", TOP = { warlord: 100, architect: 100, paragon: 100 };
const NAMES = { warlord: "Seraphina Gaskell", architect: "Valeria Thorne", paragon: "Sophie Sterling" };
const mirrors = (more = {}) => Object.entries(NAMES).map(([form, name]) => ({ name, form, job: "Work", key: "trust", offers: "her people", ...(form === "paragon" ? { husband: { name: "James Sterling" }, monthly: 30000, hidden: 0 } : {}), ...more[form] }));
const HIS = { knows: "yes", back: true, since: "2015-01-01", knownSince: "2015-01-01" }, KNOWS = { knows: "yes", knownSince: "2015-01-01" };
const all = (state) => ({ warlord: state, architect: state, paragon: state });
const world = (values = {}, hers = {}, more = {}) => withYourStatsBegun({
  person: { home: player, stats: yourStatRows(), values: { ...Object.fromEntries([...BARS, ...LIVES, POWER_CONTROL].map((one) => [one.key, 0])), ...values } },
  character: { cash: 0, turf: [], rivals: [] }, household: { mirrors: mirrors(hers) }, ...more,
});

test("the Warlord's: her men stand in his street fights once she is his, 5 for each level", () => {
  const men = (value, hers) => hisMen(world({ warlord: value }, { warlord: hers }));
  const none = men(0, {});
  assert.equal(men(100, {}), none); assert.equal(men(100, KNOWS), none, "she has to be his");
  assert.equal(men(0, HIS), none + 5); assert.equal(men(100, HIS), none + 25);
});

test("the Architect's: better terms once she is his, 5% to 25%", () => {
  const firm = { character: { settings: { fortuneStat: "fortune" }, businesses: [{ name: "Pocket Ltd", value: 2000000, stake: 100, account: true, bank: 50000 }] }, deals: { seeking: ["Pocket Ltd"] } };
  const terms = (value, hers) => statsAtWork(world({ architect: value }, { architect: hers })).herTerms;
  assert.deepEqual([terms(0, {}), terms(100, {}), terms(100, KNOWS), terms(0, HIS), terms(100, HIS)], [1, 1, 1, 1.05, 1.25]);
  const from = Array.from({ length: 24 }, (_, n) => `${2016 + Math.floor(n / 12)}-${String((n % 12) + 1).padStart(2, "0")}-01`).find((day) => offersComing(world({}, {}, firm), day, "2019-01-01").length);
  const money = (hers) => offersComing(world({ architect: 100 }, { architect: hers }, firm), from, "2019-01-01")[0].money;
  assert.ok(Math.abs(money(HIS) / money({}) - 1.25) < 0.06, `${money(HIS)} for ${money({})}`);
});

test("the Paragon's: his movements grow faster and she puts more away, once she is his", () => {
  const ground = { regionOwnershipOverrides: Object.fromEntries(provinceTable().flatMap((one) => one.areas.map((area) => [area, one.from]))), politicalActors: { byPolity: { "United Kingdom": { politicalSystem: { type: "parliamentary_republic" }, parties: [], government: { approval: 38, stability: 79 } } } } };
  const month = (value, hers) => {
    const start = withMovementIn(world({ paragon: value }, { paragon: hers }, ground), { name: "New Dawn", creed: "Work for everyone", place: "Leeds" }, { date: DAY }).world;
    return backersOf(movementsOf(runDays(start, { from: DAY, to: "2016-02-02", beats: [] }).world)[0]) - backersOf(movementsOf(start)[0]);
  };
  const near = (a, b) => assert.ok(Math.abs(a - b) < 0.02, `${a} for ${b}`);
  assert.ok(month(0, {}) > 0); near(month(0, HIS) / month(0, {}), 1.05); near(month(100, HIS) / month(100, {}), 1.25);
  assert.deepEqual([0, 100].map((value) => statsAtWork(world({ paragon: value }, { paragon: HIS })).herFollowers), [1.05, 1.25]);
  assert.equal(statsAtWork(world({ paragon: 100 }, { paragon: KNOWS })).herFollowers, 1);
  const hidden = (value, hers) => settleMirrors(world({ paragon: value }, { paragon: hers }), "2016-03-01", "2016-03-31").world.household.mirrors.find((one) => one.form === "paragon").hidden;
  assert.deepEqual([hidden(100, {}), hidden(100, KNOWS), hidden(0, HIS), hidden(100, HIS)], [0, 30000, 31500, 37500]);
});

test("the Emperor in full: all three his and all three lives at the top double each life's own bonus; short of it, nothing doubles", () => {
  const full = statsAtWork(world(TOP, all(HIS)));
  assert.ok(full.inFull); assert.deepEqual([full.ownForces, full.costs, full.followers], [1.3, 0.8, 1.5]);
  for (const one of [world(TOP, { ...all(HIS), paragon: KNOWS }), world({ ...TOP, paragon: 79 }, all(HIS))]) { const at = statsAtWork(one); assert.ok(!at.inFull); assert.equal(at.ownForces, 1.15); }
});

test("she builds her life: 5 when she knows him, 15 when she is his, each once", () => {
  const start = world(), step = (before, hers) => grown(before, { ...before, household: { mirrors: mirrors(hers) } }, { to: TO, player }).world;
  const knows = step(start, { warlord: { knows: "yes" } }), his = step(knows, { warlord: { knows: "yes", back: true } });
  assert.equal(barValue(knows, "warlord"), 5); assert.ok(barValue(his, "warlord") >= 20, "15 more, and faster now she is his");
  const lost = step(his, { warlord: { knows: "yes" } });
  assert.equal(barValue(lost, "warlord"), barValue(his, "warlord"), "nothing about her takes a point off");
  assert.equal(barValue(step(lost, { warlord: { knows: "yes", back: true } }), "warlord"), barValue(his, "warlord"), "and only once");
});

test("what builds her life counts a quarter more once she is his, and nobody else's", () => {
  const by = (hers, stat) => { const start = world({}, { warlord: hers }); return barValue(counted(start, { stat, by: 4, date: TO, why: "x" }).world, stat); };
  assert.equal(by({}, "warlord"), 4); assert.equal(by(KNOWS, "warlord"), 4); assert.equal(by(HIS, "warlord"), 5); assert.equal(by(HIS, "paragon"), 4);
});

test("a plan kept with her, and something of hers used, build her life once she knows him", () => {
  const plan = (status) => ({ schedule: { plans: [{ id: "p", date: DAY, what: "Dinner", with: "Valeria Thorne", status }] } });
  const kept = (hers) => { const start = world({}, { architect: hers }, plan("planned")); return barValue(grown(start, { ...start, ...plan("done") }, { to: TO, player }).world, "architect"); };
  assert.equal(kept({}), 0); assert.equal(kept(KNOWS), 2);
  const used = (hers) => { const start = world({}, { architect: hers }), line = "[LEDGER] mirror | name: Valeria | helped: found out who runs the port"; const once = fileMirrorsReply(start, line, { date: TO }).world, twice = fileMirrorsReply(once, line, { date: TO }).world; assert.equal((twice.household.mirrors[1].helped || []).length, hers.knows ? 1 : 0); return barValue(grown(start, twice, { to: TO, player }).world, "architect"); };
  assert.equal(used({}), 0); assert.equal(used(KNOWS), 3);
});

test("before she knows: from level 3 one short line in her own chat, and nowhere else", () => {
  const said = (value) => herMirrorText(world({ warlord: value }), "Seraphina Gaskell").match(/ He is (?:so|very) like the man she lost[^.]*\./)?.[0] || "";
  assert.deepEqual([0, 39].map(said), ["", ""]);
  assert.equal(new Set([40, 60, 80].map(said)).size, 3); for (const value of [40, 60, 80]) assert.ok(said(value) && said(value).length < 80);
  assert.doesNotMatch(mirrorsBlock(world(TOP), { date: TO, skip: true }), /like the man she lost/, "a skip is not told, so she never turns up for it");
  const before = world(TOP), after = settleMirrors(before, DAY, TO).world;
  assert.equal((after.phone?.texts || after.phone?.threads || []).length, 0, "and she never writes first");
});

test("a game without the new bars is as it was", () => {
  const old = { character: { cash: 0, turf: [], rivals: [] }, household: { mirrors: mirrors(all(HIS)) } };
  assert.equal(statsAtWork(old).herMen, 0); assert.equal(settleMirrors(old, "2016-03-01", "2016-03-31").world.household.mirrors.find((one) => one.form === "paragon").hidden, 30000);
  assert.doesNotMatch(mirrorsBlock(old, { date: TO }), /helped:/);
});
