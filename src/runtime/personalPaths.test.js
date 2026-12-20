/*! Open Historia — personal paths © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { normalizePerson, advisorPersonBlock, skipPersonBlock } from "./person.js";
import { businessTrade, fileVentureReply } from "./ventures.js";
import { aiTakings, fileAiReply } from "./ais.js";

test("both narrators see only eligible opportunities after a save and reload", () => {
  const stats = Array.from({ length: 25 }, (_, i) => ({ key: "skill" + i, label: "Skill " + i, kind: "index" }));
  const leads = [{ text: "Local trial", stat: "skill24", min: 10 }, { text: "Music demo", discovery: "Production" }, { text: "Supplier visit", venture: true }];
  const person = normalizePerson(JSON.parse(JSON.stringify({ stats, values: { skill24: 9 }, leads })));
  assert.equal(person.stats.length, 25);
  for (const block of [advisorPersonBlock, skipPersonBlock]) {
    assert.doesNotMatch(block({ person, ventures: { ventures: [{ stage: "closed" }] } }), /Local trial|Music demo|Supplier visit/);
    const prompt = block({ person: { ...person, values: { skill24: 10 } }, science: { discoveries: [{ name: "Production" }] }, ventures: { ventures: [{ stage: "big" }] } });
    for (const lead of leads) assert.ok(prompt.includes(lead.text));
    assert.doesNotMatch(block({ person: { ...person, leads: [] } }), /Possible opportunities/);
  }
});

test("one-time sales pay for new customers only", () => {
  const row = fileVentureReply({}, "[VENTURE] add | name: Test | kind: game | stage: launched | price to buy: 25 | cut: 70 | orders: 0", { date: "2016-01-01" }).world.ventures.ventures[0];
  assert.equal(businessTrade(row, 7, 10, { gained: 10 }).sold, 175);
  assert.equal(businessTrade(row, 7, 10).sold, 0);
});

test("trading is settled once even when there is no venture", () => {
  const { world } = fileAiReply({}, "[AI] add | name: Desk | tier: advanced | count: 2 | job: trading");
  assert.equal(aiTakings(world.character, 14)[0].amount, 8000);
  const source = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(source, /if \(hasVentures \|\| tradingIncome.length\)/);
  assert.equal(source.split("...settled.payments, ...(to === stop ? tradingIncome : [])").length, 2);
});
