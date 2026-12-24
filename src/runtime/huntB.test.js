/*! Open Historia — what a new game was found to get wrong when every button was pressed © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The finds of 24 December 2026 (B-90 on, BUGS.md), each kept right here.
import assert from "node:assert/strict";
import test from "node:test";
import { isContactNotCountry } from "./contacts.js";
import { gripOf } from "./grip.js";
import { boastsOf } from "./dicksBook.js";
import { lifeOf } from "./lives.js";
import { buildScenarioCountryOptions } from "./newGameWorld.js";
import { normalizeStartForm, startFormFiledNote, startFormMessage, withoutFiledNote } from "./startForm.js";

test("B-90: his ring's AI is not a country; a government with no land still is", () => {
  const world = { ownerCodes: ["Japan"], polityOverrides: { Japan: { name: "Japan" }, JAX: { name: "JAX" }, "Free France": { name: "Free France" } }, circle: { people: [{ name: "JAX", title: "Quantum intelligence" }] } };
  assert.deepEqual(buildScenarioCountryOptions(world, []).map((one) => one.name), ["Free France", "Japan"]);
  assert.equal(isContactNotCountry(world, "JAX"), true);
  assert.equal(isContactNotCountry(world, "Free France"), false);
});

test("B-92: a long choice on the start form is given whole", () => {
  const label = `${"The start as it is written. ".repeat(17).trim()}`;
  const form = normalizeStartForm({ heading: "Your start", fields: [{ id: "s", label: "Your past", kind: "choice", options: [{ value: "a", label }] }] });
  assert.equal(form.fields[0].options[0].label, label);
  assert.ok(startFormMessage(form, { s: "a" }).endsWith(label));
});

test("B-93: the record lines under his answers go to the Advisor and aren't shown to him", () => {
  const sent = `Your start\nBorn: 5 March 1994${startFormFiledNote(["[CIRCLE] add | name: Martin", "[CASH] set | 60"])}`;
  assert.match(sent, /\n\nAlready filed|\nAlready filed/);
  assert.equal(withoutFiledNote(sent), "Your start\nBorn: 5 March 1994");
  assert.equal(withoutFiledNote("How is everyone?"), "How is everyone?");
  assert.equal(startFormFiledNote([]), "");
});

test("B-95: a country where a few know him doesn't say that nobody has heard of him", () => {
  const at = { date: "2016-01-01" }, world = (value) => ({ person: { home: "United Kingdom", stats: [{ key: "publicProfile", label: "Public profile" }], values: { publicProfile: value } } });
  const some = gripOf(world(20), "United Kingdom", at), none = gripOf(world(0), "United Kingdom", at);
  assert.ok(some.rows.reduce((total, row) => total + row.got, 0) > 0);
  assert.equal(some.says, "Hardly anybody there has heard of you.");
  assert.equal(none.says, "Nobody there has heard of you.");
});

test("B-97: a night with two is one on the Warlord's page, as in Dick's book", () => {
  const night = (name, other) => ({ name, date: "2016-02-07", sceneId: "s1", with: [other] });
  const household = { log: { rows: ["Ada Example", "Bea Example"].map((name) => ({ name, times: 1, counts: {}, lastNight: "2016-02-07" })), nights: [night("Ada Example", "Bea Example"), night("Bea Example", "Ada Example")] } };
  const also = Object.fromEntries(lifeOf({ household }, "warlord", { date: "2016-02-10" }).also);
  assert.deepEqual([also.nights, also.month, also.women], [1, 1, 2]);
  assert.equal(boastsOf(household).nights, 1);
});
