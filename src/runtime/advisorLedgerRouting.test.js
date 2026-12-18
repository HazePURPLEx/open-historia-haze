/*! Open Historia — Advisor record routing © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileMirrorsReply } from "./mirrors.js";
import { fileFormsReply } from "./threeForms.js";
import { fileBookReply } from "./dicksBook.js";

const date = "2016-03-01";
const world = {
  character: { born: "1990-01-01" },
  circle: { people: [{ name: "Alex Doe", born: "1989-02-01" }] },
  household: { bedroom: { voices: [{ name: "Narrator", when: "always" }] },
    mirrors: [{ name: "Alex Doe", form: "paragon", craves: "company" }] },
};

test("standalone aliases pass the Advisor's initial record check", () => {
  const source = readFileSync(new URL("../Game/AI/householdFiling.js", import.meta.url), "utf8");
  const gate = new RegExp(source.match(/const HAS_SOMETHING = \/(.+)\/i;/)[1], "i");
  for (const tag of ["MIRROR", "WAR", "WARLORD'S LEDGER", "PARAGON LEDGER", "SHADOW LEDGER"]) assert.ok(gate.test("[" + tag + "] update"));
});

test("a date-only Mirror record survives by itself and a replay stays quiet", () => {
  const line = "[LEDGER] mirror | name: Alex Doe | fed: today";
  const first = fileMirrorsReply(world, line, { date });
  assert.equal(first.world.household.mirrors[0].fed, date);
  const again = fileMirrorsReply(first.world, "Done.\n" + line, { date });
  assert.equal(again.changed, false);
  assert.equal(again.reply, "Done.");
  const direct = fileMirrorsReply(world, "**[MIRROR]** name: Alex Doe | knows: yes", { date });
  assert.equal(direct.world.household.mirrors[0].knows, "yes");
});

test("a rejected record alone never creates an edit or a history entry", () => {
  for (const [reader, kind] of [[fileFormsReply, "order"], [fileBookReply, "pact"]]) {
    const result = reader(world, "[LEDGER] " + kind + " | name: Unknown | what: Test", { date });
    assert.ok(result.notes.length);
    assert.equal(result.changed, false);
    assert.equal(result.world, world);
  }
});
