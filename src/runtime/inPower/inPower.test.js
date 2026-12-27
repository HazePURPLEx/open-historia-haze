import test from "node:test";
import assert from "node:assert/strict";
import { COUNTRIES_WITH_A_CAST, castOf, inPowerNamed, latelyOf } from "./index.js";
import { placeNamed } from "../regions/index.js";
import { diffGameDays, isGameDate } from "../gameDates.js";
import { VOTES } from "../votes.js";
import { DOINGS, TRADED } from "./doings.js";
import { LATER } from "./later.js";

// (Not on the map by name yet: a request to regions/, 2026-12-23.)
const NOT_YET = ["Washington"];
test("everyone in power has what a page needs, the same for all, and nothing is made up against a real one", () => {
  const ids = new Set(), names = new Set();
  for (const country of COUNTRIES_WITH_A_CAST) {
    const cast = castOf(country);
    assert.ok(cast.length >= 18, `${country}: ${cast.length}`);
    for (const one of cast) {
      const at = `${country}, ${one.name}`;
      assert.ok(!ids.has(one.id) && !names.has(one.name.toLowerCase()), `${at}: twice`);
      ids.add(one.id); names.add(one.name.toLowerCase());
      for (const field of ["role", "province", "wants", "stuck", "opening"]) assert.ok(one[field]?.trim() && one[field].length <= 110, `${at}: ${field}`);
      assert.ok(one.weight >= 1 && one.weight <= 5 && one.asks.length >= 2 && one.asks.every((ask) => ask.say && ["", "owes", "his"].includes(ask.needs)), at);
      assert.ok(placeNamed(one.province, country) || NOT_YET.includes(one.province), `${at}: ${one.province} is not on the map`);
      for (const [id, side] of Object.entries(one.leans)) assert.ok(VOTES.find((vote) => vote.id === id)?.sides.some((entry) => entry.name === side), `${at}: ${id} ${side}`);
      assert.ok(["owes", "his"].some((needs) => one.asks.some((ask) => ask.needs === needs)), `${at}: something to ask of one who owes him`);
      if (one.real) assert.deepEqual([one.doings, one.secret], [[], undefined], `${at}: no private life is made up for a real person`);
      else assert.ok(one.doings.length >= 6 && new Set(one.doings).size === one.doings.length && one.secret, at);
    }
    assert.ok(cast.filter((one) => !one.real).length >= cast.length / 2, `${country}: mostly invented`);
    // (Nobody reads like anybody else: no line is used twice.)
    const lines = cast.filter((one) => !one.real).flatMap((one) => [...one.doings, one.secret, one.opening, one.wants, one.stuck]);
    assert.equal(new Set(lines).size, lines.length, country);
    assert.ok(new Set(cast.map((one) => one.province)).size >= 6, `${country}: from all over`);
  }
  assert.equal(castOf("Atlantis").length, 0);
  assert.equal(inPowerNamed(" denise okafor ").role, "Councillor, Hackney");
});

test("what they have been doing is the same however often it is read, newest first, and nothing comes round again for months", () => {
  const denise = inPowerNamed("Denise Okafor"), then = latelyOf(denise, "2016-02-21");
  assert.equal(then.length, 3);
  assert.deepEqual(latelyOf(denise, "2016-02-21"), then);
  assert.ok(then[0].date > then[1].date && then[0].date <= "2016-02-21");
  const may = latelyOf(inPowerNamed("Theresa May"), "2016-02-21"); assert.equal(may.length, 3); assert.ok(may.every(({ text }) => DOINGS.office.includes(text)), "a real one: days at work, and no other line");
  assert.deepEqual(latelyOf(denise, "2015-01-01"), []);
  // (To the end of 2020 there is always something lately, for everybody invented; and all of their own is seen.)
  for (const country of COUNTRIES_WITH_A_CAST) for (const one of castOf(country).filter((each) => !each.real)) {
    const all = latelyOf(one, "2020-12-31", 999), last = new Map();
    assert.ok(all.length > 120 && one.doings.every((line) => all.some(({ text }) => text === line)), one.name);
    for (const { date, text } of [...all].reverse()) { if (last.has(text)) assert.ok(diffGameDays(last.get(text), date) > 230, `${one.name}: ${text}`); last.set(text, date); }
    for (const line of one.doings) assert.equal(all.filter(({ text }) => text === line).length, 1, `${one.name}: a line of their own comes once`);
  }
  // How they voted is there for a while after it, by what the game has.
  const voted = [{ date: "2016-06-23", text: "Backed Remain, and lost" }];
  assert.ok(latelyOf(denise, "2016-06-30", 3, { voted }).some(({ text }) => text === "Backed Remain, and lost"));
  assert.ok(!latelyOf(denise, "2016-09-30", 3, { voted }).some(({ text }) => text === "Backed Remain, and lost"));
});

test("every trade has lines enough, and none is one of somebody's own", () => {
  const own = new Set(COUNTRIES_WITH_A_CAST.flatMap((country) => castOf(country)).flatMap((one) => one.doings)), all = Object.values(DOINGS).flat();
  assert.equal(new Set(all).size, all.length);
  for (const [trade, lines] of Object.entries(DOINGS)) assert.ok(lines.length >= 18 && lines.every((line) => line.length <= 90 && !own.has(line)), trade);
  assert.equal(new Set(TRADED).size, TRADED.length);
});

test("people move on: by the day, and by how a vote went in this game", () => {
  const ids = new Set(COUNTRIES_WITH_A_CAST.flatMap((country) => castOf(country)).map((one) => one.id));
  for (const [id, { from = [], after = {} }] of Object.entries(LATER)) {
    assert.ok(ids.has(id), id);
    for (const { on, ...change } of from) assert.ok(isGameDate(on) && on > "2016-01-01" && Object.keys(change).every((key) => ["role", "wants", "stuck", "weight", "leadsParty"].includes(key)), id);
    for (const [vote, sides] of Object.entries(after)) for (const side of Object.keys(sides)) assert.ok(side === "*" || VOTES.find((one) => one.id === vote).sides.some((each) => each.name === side), `${id}: ${vote} ${side}`);
  }
  const at = (name, date, votes) => castOf("United Kingdom", date, votes).find((one) => one.name === name);
  assert.match(at("Boris Johnson", "2016-05-04", {}).role, /^Mayor of London/);
  assert.equal(at("Boris Johnson", "2016-05-06", { "london-mayor-2016": "Sadiq Khan" }).role, "MP, and once Mayor of London");
  assert.equal(at("Sadiq Khan", "2016-05-06", { "london-mayor-2016": "Sadiq Khan" }).role, "Mayor of London");
  assert.equal(at("Sadiq Khan", "2016-05-06", { "london-mayor-2016": "Zac Goldsmith" }).role, "MP");
  assert.equal(at("Zac Goldsmith", "2016-05-06", { "london-mayor-2016": "Zac Goldsmith" }).role, "Mayor of London");
  assert.equal(castOf("United States", "2016-11-09").find((one) => one.id === "us-trump").role, "Businessman");
  assert.equal(castOf("United Kingdom")[0], castOf("United Kingdom")[0]);
});
