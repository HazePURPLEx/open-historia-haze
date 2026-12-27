/*! Open Historia — a country's card on the Net: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Net/countrySaid.test.js
// (docs/integration/the-net/jobs.md, N3.) What the card says is what the press then does.
import test from "node:test";
import assert from "node:assert/strict";
import { addGameDays } from "../../runtime/gameDates.js";
import { SYSTEMS, USES } from "../../runtime/net/numbers.js";
import { daySaid } from "../../runtime/net/kept.js";
import { settleNet, withAisOnNet, withBreakIn, withSite, withUse } from "../../runtime/net/program.js";
import { undoRecordChange, withRecordChange } from "../../runtime/recordChanges.js";
import { countrySaid } from "./countrySaid.js";

const DAY = "2017-07-01", when = { date: DAY };
const did = ({ world, problem }) => { assert.equal(problem, undefined); return world; };
const START = { character: { ais: [{ id: "c", name: "JAX", tier: "core", count: 1 }] }, intelligence: { France: 60, Poland: 20, China: 90 } };
const ready = did(withSite(did(withAisOnNet(START, ["c"], when)), { name: "Dock", town: "Leeds", country: "United Kingdom", lng: -1.5, lat: 53.8 }, when));
const said = (world, country = "Spain", date = DAY, neighbours = []) => countrySaid(world, date, { country, neighbours });

test("a country nobody has touched: how well it is guarded in words, no Notice, and all six to take", () => {
  const spain = said(ready);
  assert.deepEqual([spain.defences, spain.notice, spain.allHis, spain.days], ["Ordinary defences", 0, false, 3]);
  assert.deepEqual(spain.rows.map(({ system, his, coming }) => [system, his, coming]), SYSTEMS.map((system) => [system, false, null]));
  assert.deepEqual(spain.rest, { systems: [...SYSTEMS], servers: 6, notice: 30, missing: 0 });
  assert.deepEqual(["Poland", "France", "China"].map((name) => said(ready, name).defences), ["Weak defences", "Strong defences", "Formidable defences"]);
});

test("what a button says is what its press does: the days, the servers and the Notice", () => {
  for (const country of ["Spain", "France", "China"]) for (const all of [false, true]) {
    const was = said(ready, country), { systems, notice } = all ? was.rest : was.one, done = withBreakIn(ready, { country, systems }, when), now = said(did(done), country);
    assert.equal(done.days, was.days, country);
    assert.ok(Math.abs(now.notice - notice) <= 1, `${country}: ${now.notice} for ${notice}`);
    assert.deepEqual(now.rows.filter((row) => row.coming).map((row) => row.system), systems);
    assert.ok(now.rows.filter((row) => row.coming).every((row) => row.coming.done === done.done && row.coming.share === 0));
    assert.equal(now.rest.systems.length, 6 - systems.length);
  }
});

test("half the days beside a country that is all his, by the neighbours the map gives", () => {
  const near = did(settleNet(did(withBreakIn(ready, { country: "Portugal", systems: SYSTEMS }, when)), "", DAY, addGameDays(DAY, 3)));
  assert.deepEqual([said(near, "Spain", addGameDays(DAY, 3), ["Portugal"]).days, said(near, "Spain", addGameDays(DAY, 3)).days], [2, 3]);
});

test("too few servers: how many are missing; and with none of his AIs on the Net, no days", () => {
  let world = ready;
  for (const country of ["Italy", "Greece", "Egypt", "Brazil", "India", "Japan", "Norway"]) world = did(withBreakIn(world, { country, systems: SYSTEMS }, when));
  world = did(withBreakIn(world, { country: "Peru", systems: SYSTEMS }, when)); world = did(withBreakIn(world, { country: "Chile", systems: SYSTEMS.slice(0, 1) }, when));
  assert.deepEqual([said(world).rest.missing, said(world).one.missing], [2, 0]);
  assert.ok(withBreakIn(world, { country: "Spain", systems: SYSTEMS }, when).problem);
  assert.equal(said(START).days, null);
});

test("on its way, then his: a skip turns it, and Undo takes a press back", () => {
  const before = did(withBreakIn(ready, { country: "Spain", systems: ["banks"] }, when)), press = withRecordChange(before, did(withBreakIn(before, { country: "Spain", systems: ["news"] }, when)), { source: "You (The Net)", date: DAY });
  assert.deepEqual(said(press).rest.systems.length, 4);
  const back = undoRecordChange(press, press.recordChanges.at(-1).id);
  assert.equal(back.blocked, "");
  assert.deepEqual(said(back.world), said(before));
  const one = addGameDays(DAY, 1), three = addGameDays(DAY, 3), all = did(withBreakIn(ready, { country: "Spain", systems: SYSTEMS }, when));
  assert.ok(Math.abs(said(did(settleNet(all, "", DAY, one)), "Spain", one).rows[0].coming.share - 1 / 3) < 1e-9);
  const his = said(did(settleNet(all, "", DAY, three)), "Spain", three);
  assert.deepEqual([his.allHis, his.rest.systems, his.rows.every((row) => row.his && !row.coming)], [true, [], true]);
});

test("what he puts one of his to: each button's Notice is what its press adds, all six in one press once they are all his, and back to nothing", () => {
  const three = addGameDays(DAY, 120), later = { date: three };
  for (const country of ["Spain", "China"]) {
    const his = did(settleNet(did(withBreakIn(ready, { country, systems: SYSTEMS }, when)), "", DAY, three)), before = said(his, country, three);
    assert.deepEqual([before.notice, before.rows[0].use], [0, ""]);
    for (const use of USES) for (const all of [false, true]) {
      const systems = all ? SYSTEMS : ["phones"], press = did(withUse(his, { country, systems, use }, later)), now = said(press, country, three), adds = all ? before.whole : before.rows[1].adds;
      if (use === "siphon") assert.ok(adds.siphon > 0 && now.notice === 0, "a siphon's comes by the day"); else assert.ok(Math.abs(Math.min(100, adds[use]) - now.notice) <= 1, `${country}, ${use}: ${now.notice} for ${adds[use]}`);
      assert.deepEqual(now.rows.map((row) => row.use), SYSTEMS.map((system) => (systems.includes(system) ? use : "")));
      assert.equal((all ? now.whole : now.rows[1].adds)[use], null, "it is put to that already");
      assert.ok(said(did(withUse(press, { country, systems, use: "" }, later)), country, three).rows.every((row) => row.his && !row.use));
    }
  }
  assert.equal(said(ready).whole, null); assert.equal(said(ready).rows[0].adds, undefined);
});

test("a day is said with its year only where that is another one", () => assert.deepEqual([daySaid("2017-07-04", DAY), daySaid("2018-01-02", DAY)], ["4 July", "2 January 2018"]));
