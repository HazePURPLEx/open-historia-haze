/*! Open Historia © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// His own Action to hire or to change marketing happens as he wrote it, whoever manages the company (BUGS.md B-2,
// 2026-12-21): the skip's line names the Action by its id. A line of the story's own still moves neither.
import test from "node:test";
import assert from "node:assert/strict";
import { aiRoutines } from "./ais.js";
import { settleCompanyPolicies, withPolicy } from "./companyDesk.js";
import { addGameDays } from "./gameDates.js";
import { normalizeVentures, settleVentures, skipVenturesReminder, venturesOwners } from "./ventures.js";

const FROM = "2016-01-02";
const TO = "2016-01-09";
const orders = ["a-1", "a-2"];
const HIRE = "venture update | name: Zed | action: a-1 | staff: +20 | marketing: heavy | audience: +25000";
const STORY = "venture update | name: Zed | staff: +20 | marketing: heavy | audience: +25000";
const world = (over = {}, manager = null) => {
  const w = { countryStats: {}, character: { businesses: [{ id: "b", name: "Arc", status: "running", stake: 100, account: true, bank: 5e6 }] },
    ventures: normalizeVentures({ settings: { manager: "JAX" }, ventures: [{ id: "z", name: "Zed", kind: "app", stage: "growing", owner: "Arc", crowd: true, audience: 205000, quality: 80, subscription: 5, paying: 100, staff: 40, wage: 36500, ...over }] }) };
  return manager ? withPolicy(w, "P", "Arc", { mode: "delegate", manager }) : w;
};
const skip = (w, lines, { from = FROM, to = TO, ...options } = {}) => {
  const managed = settleCompanyPolicies(w, "P", from, to);
  const settled = settleVentures(managed.world.ventures, from, to, { owners: venturesOwners(w, "P"), controls: managed.controls, unmanaged: w.ventures, lines, orders, ...options });
  return { world: { ...managed.world, ventures: settled.ventures }, one: settled.ventures.ventures[0], notes: settled.notes };
};
const CEO = { kind: "ceo", name: "Lou", style: "ambitious" };

test("his Action hires and sets the marketing with a CEO, with JAX managing, and with nobody", () => {
  for (const [label, w] of [["a CEO", world({ auto: true }, CEO)], ["JAX", world({ auto: true })], ["nobody", world({ marketing: "light" })]]) {
    const { one } = skip(w, [HIRE]);
    assert.equal(one.staff, 60, label);
    assert.equal(one.marketing, "heavy", label);
    assert.ok(one.audience >= 230000, label);
    assert.ok(one.last.wages > 40000, `${label}: all 60 are paid`);
  }
});

test("a line of the story's own never overrules a manager, nor one that names an Action he did not give", () => {
  const w = world({ auto: true }, CEO);
  const theirs = skip(w, []).one;
  for (const line of [STORY, HIRE.replace("a-1", "a-9"), HIRE.replace("a-1", "yes")]) {
    const { one } = skip(w, [line.replace("heavy", "none")]);
    assert.deepEqual([one.staff, one.marketing], [41, theirs.marketing]);
  }
  assert.equal(skip(w, [HIRE.replace("heavy", "none")]).one.marketing, "none");
  assert.equal(skip(world({ marketing: "light" }), [STORY]).one.marketing, "light");
});

test("those he hired are still there weeks later, and the marketing too", () => {
  for (const [label, w] of [["a CEO", world({ auto: true }, CEO)], ["JAX", world({ auto: true })]]) {
    let run = skip(w, [HIRE]);
    let day = TO;
    for (let week = 0; week < 4; week++) {
      const to = addGameDays(day, 7);
      run = skip({ ...run.world, ventures: normalizeVentures(JSON.parse(JSON.stringify(run.world.ventures))) }, [], { from: day, to, orders: [] });
      day = to;
    }
    assert.ok(run.one.staff >= 60, `${label}: ${run.one.staff}`);
    assert.equal(run.one.marketing, "heavy", label);
  }
});

test("staff he orders onto one an AI runs stay; those there before the AI came are let go", () => {
  const routines = aiRoutines({ ais: [{ id: "ai-1", name: "Core", tier: "core", count: 1, job: { kind: "venture", venture: "Zed" } }] }, ["Zed"]);
  const alone = skip(world(), [], { routines });
  assert.equal(alone.one.staff, 0);
  const hired = skip(alone.world, [HIRE], { from: TO, to: "2016-01-16", routines });
  assert.equal(hired.one.staff, 20);
  const later = skip(hired.world, [], { from: "2016-01-16", to: "2016-01-23", routines });
  assert.equal(later.one.staff, 20);
});

test("two Actions add up, a total is a total, and letting people go happens too", () => {
  const w = world({ auto: true }, CEO);
  assert.equal(skip(w, ["venture update | name: Zed | action: a-1 | staff: +20", "venture update | name: Zed | action id: [a-2] | staff: +5"]).one.staff, 65);
  assert.equal(skip(w, ["venture update | name: Zed | action: a-1 | staff: 75"]).one.staff, 75);
  assert.equal(skip(w, ["venture update | name: Zed | action: a-1 | staff: -15"]).one.staff, 25);
});

test("the story is told to name the Action, in no more words than before", () => {
  const told = skipVenturesReminder(world().ventures, { days: 7, to: TO }).split("\n").at(-1);
  assert.match(told, /adds its id \(action: <id>/);
  assert.ok(told.length <= 249, `${told.length}`);
});
