/*! Open Historia — people with plans of their own: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/schemes/schemes.test.js
import assert from "node:assert/strict";
import { test } from "node:test";
import { ageOn } from "../ages.js";
import { fortuneOf } from "../character.js";
import { normalizeCircle } from "../circle.js";
import { addGameDays } from "../gameDates.js";
import { withNatureSet } from "../nature/index.js";
import { undoRecordChange } from "../recordChanges.js";
import { SCHEMES } from "../rules/numbers.js";
import { hisCrew } from "../space/age/crewed.js";
import { withYourStatsBegun, yourStatRows } from "../yourStats.js";
import { wouldCome } from "./aboard.js";
import { COMES, SCHEME_CARDS } from "./cards.js";
import { beginScheme, chanceOf, chooseScheme, dropScheme, friendAboard, landSchemes, schemeCardsShown, targetsFor, withFamily } from "./deal.js";
import { feelOf, holdOn, schemesOf } from "./minds.js";
import { readFileSync } from "node:fs";
import { SCHEME_CARD_TEXTS, SCHEME_MEMORY_TEXTS } from "./texts.js";

const YOU = "Sam Reed", START = "2016-01-04";
const person = (name, more = {}) => ({ id: `p-${name.split(" ")[0].toLowerCase()}`, name, group: "friend", stage: "friend", standing: "warm", status: "active", born: "1988-04-02", since: "2015-06-01", met: "At work", ...more });
const PEOPLE = [person("Maya Cole"), person("Tom Hale"), person("Ines Park", { standing: "close" }), person("Rolf Baum", { group: "people", stage: "known", standing: "hostile" })];
const game = ({ people = PEOPLE, money = 20000, rules } = {}) => withYourStatsBegun({
  groups: { [YOU]: { name: YOU, kind: "person" } }, circle: { people }, nature: { seed: "t", you: YOU }, ...(rules ? { builtInRules: rules } : {}),
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "number", min: 0, max: 1e12, prefix: "£" }, ...yourStatRows()], values: { fortune: money } }, character: { born: "1990-03-19", possessions: [], jobs: [] } });
const withShip = (world) => ({ ...world, hisSpace: { on: START, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { credits: 1000, on: START, pilot: { ships: [{ id: "own-1", kind: "bastion", on: START }], flies: "own-1" } } } });
const on = (world, days, from = START, seed = "g") => landSchemes(world, { player: YOU, from, to: addGameDays(from, days), seed });
const at = (date) => ({ player: YOU, date, round: 1 });
// A card put in front of the player by hand, with everything any card's words ask for.
const withCard = (world, card, facts = {}) => ({ ...world, schemes: { ...schemesOf(world), open: [{ id: "scheme-900", card, on: START, seen: START, facts: { whoId: "p-rolf", name: "Rolf", otherId: "p-tom", other: "Tom", helperId: "p-ines", helper: "Ines", teller: "You hear in the street that", family: "Baum", trade: "a building firm", shop: "a café", about: "a car", scheme: "plan-900", sum: 500, half: 250, share: 650, ...facts } }],
  running: [{ id: "plan-900", by: "p-rolf", to: "you", kind: "name", other: "p-tom", since: START, next: "2016-02-01", step: 1, known: true, help: 0 }] } });

test("every card has its words, and every option does something without breaking the world", () => {
  assert.deepEqual(Object.keys(SCHEME_CARDS).sort(), Object.keys(SCHEME_CARD_TEXTS).sort());
  for (const key of Object.keys(COMES)) assert.ok(SCHEME_CARDS[key]);
  for (const [card, options] of Object.entries(SCHEME_CARDS)) {
    assert.deepEqual(options.map(([key]) => key), Object.keys(SCHEME_CARD_TEXTS[card].options), card);
    for (const [key, more] of options) {
      assert.equal(Boolean(more.lost), Boolean(SCHEME_CARD_TEXTS[card].options[key].lost), `${card} ${key}`); assert.equal(Boolean(more.odds), Boolean(more.lost), `${card} ${key}`);
      const world = withCard(withFamily(game(), START, YOU), card); world.schemes.memory = [{ id: "m-1", who: "p-rolf", what: "hold", by: 0, on: START }];
      const [shown] = schemeCardsShown(world, at(START)); assert.doesNotMatch([shown.title, shown.body, ...shown.options.map((one) => one.label)].map((one) => one.english).join(" "), /\{\{|undefined| {2}/, card);
      if (!shown.options.find((one) => one.id === key).enabled) { assert.equal(key, "yes"); continue; }
      const done = chooseScheme(world, { id: "scheme-900", option: key }, at(START)); assert.equal(done.problem, undefined, `${card} ${key}`); assert.equal(schemesOf(done.world).open.length, 0);
      const [answered] = schemeCardsShown(done.world, at(START)); assert.ok(answered.chosen.outcome.english);
      const back = undoRecordChange(done.world, done.world.recordChanges.at(-1).id).world; assert.deepEqual(schemesOf(back).open, schemesOf(world).open, `${card} ${key} undone`); assert.deepEqual(schemesOf(back).running, schemesOf(world).running); assert.equal(fortuneOf(back, YOU), fortuneOf(world, YOU));
      assert.deepEqual(normalizeCircle(back.circle).people.map((one) => one.standing), normalizeCircle(world.circle).people.map((one) => one.standing));
    }
  }
});
test("a year skipped at once and day by day bring the same plans", () => {
  const whole = on(game(), 200); let days = game(), date = START;
  for (let n = 0; n < 200; n += 1) { days = landSchemes(days, { player: YOU, from: date, to: addGameDays(date, 1), seed: "g" }); date = addGameDays(date, 1); }
  const lean = (world) => schemesOf(world).families.map(({ name, trade, want, force, since }) => ({ name, trade, want, force, since }));
  assert.deepEqual(lean(days), lean(whole)); assert.ok(schemesOf(whole).families.length === 2);
  assert.deepEqual(schemesOf(days).running.map(({ kind, by, since }) => [kind, by, since]), schemesOf(whole).running.map(({ kind, by, since }) => [kind, by, since]));
});
test("everybody in a family is grown up, and has a name nobody else has", () => {
  for (let n = 0; n < 60; n += 1) { const world = withFamily({ ...game(), schemes: { seed: String(n) } }, START, YOU), [family] = schemesOf(world).families; assert.equal(new Set(family.members.map((one) => one.name)).size, 4); for (const one of family.members) assert.ok(ageOn(one.born, START) >= 25, one.born); }
});
test("nobody under 18, unknown in age, dead, unmet or in real politics has a plan", () => {
  const people = [person("Kid Cole", { born: "2003-01-01" }), person("Old Hale", { born: "" }), person("Gone Park", { status: "dead" }), person("Far Baum", { met: "", since: "", stage: "", group: "people" }), person("Boris Johnson")];
  const world = game({ people }); assert.deepEqual(targetsFor(world, "win", START), []);
  assert.ok(schemesOf(on(world, 700)).running.every((one) => one.by.startsWith("family")));
});
test("somebody hostile plans against the player, and it has an end", () => {
  const seen = new Set(); let lost = false;
  for (let n = 0; n < 12; n += 1) { const world = on(game({ rules: { "sc-families": "0" } }), 365, START, `s${n}`); for (const one of schemesOf(world).open) seen.add(one.card); if (fortuneOf(world, YOU) < 20000) lost = true; assert.ok(fortuneOf(world, YOU) >= 0); }
  for (let n = 0; n < 12; n += 1) { let world = game({ rules: { "sc-families": "0" } }), date = START; for (let m = 0; m < 26; m += 1) { world = on(world, 14, date, `s${n}`); date = addGameDays(date, 14); for (const one of schemesOf(world).open) seen.add(one.card); } }
  assert.ok([...seen].some((card) => card.startsWith("heard")), [...seen].join()); assert.ok([...seen].some((card) => card.startsWith("end"))); assert.ok(lost);
  for (let n = 0; n < 6; n += 1) assert.ok(schemesOf(on(game({ rules: { "sc-families": "0", "sc-against": "" } }), 365, START, `s${n}`)).running.every((one) => one.to !== "you"));
});
test("a plan of the player's: friends help, it can be dropped, it comes off or doesn't", () => {
  const world = withFamily(game(), START, YOU), family = schemesOf(world).families[0], alone = chanceOf(world, { kind: "dig", who: family.id }, START), helped = chanceOf(world, { kind: "dig", who: family.id, with: ["p-maya", "p-ines"] }, START);
  assert.ok(helped.n > alone.n); assert.equal(beginScheme(world, { kind: "dig", who: family.id, with: ["p-rolf"] }, at(START)).problem !== undefined, true);
  const begun = beginScheme(world, { kind: "dig", who: family.id, with: ["p-maya"] }, at(START)).world; assert.equal(schemesOf(begun).yours.length, 1); assert.ok(beginScheme(begun, { kind: "dig", who: family.id }, at(START)).problem);
  const dropped = dropScheme(begun, schemesOf(begun).yours[0].id, at(START)).world; assert.equal(schemesOf(dropped).yours.length, 0); assert.equal(schemesOf(undoRecordChange(dropped, dropped.recordChanges.at(-1).id).world).yours.length, 1);
  const cards = new Set(); for (let n = 0; n < 20; n += 1) { const later = on({ ...begun, schemes: { ...begun.schemes, seed: `d${n}` } }, 42); for (const one of schemesOf(later).open) cards.add(one.card); } assert.ok(cards.has("digDone") && cards.has("digLost"));
  const kept = chooseScheme(withCard(world, "digDone", { whoId: family.id }), { id: "scheme-900", option: "keep" }, at(START)).world; assert.ok(holdOn(kept, family.id)); assert.ok(holdOn(kept, family.members[2].id));
});
test("what somebody remembers fades, and a family's card says how they get on", () => {
  let world = withFamily(game(), START, YOU); const family = schemesOf(world).families[0]; world = chooseScheme(withCard(world, "arrives", { whoId: family.id }), { id: "scheme-900", option: "cold" }, at(START)).world;
  const then = feelOf(world, family.id, START); assert.equal(then, family.feel - 35); assert.ok(feelOf(world, family.id, "2018-07-04") > then); assert.equal(feelOf(world, family.id, "2022-01-04"), family.feel);
  assert.ok(["cold", "hostile"].includes(normalizeCircle(world.circle).people.find((one) => one.id === family.members[0].card).standing));
});
test("a friend comes aboard as one of the crew, keeps their card, and can't be asked twice", () => {
  const world = withShip(withNatureSet(game(), "p-maya", { gene: "reflexes", n: 9 }, { date: START, player: YOU })); assert.ok(wouldCome(world, START).some((one) => one.id === "p-maya")); assert.ok(!wouldCome(world, START).some((one) => one.id === "p-rolf"));
  const done = friendAboard(world, "p-maya", { ...at(START) }); assert.equal(done.problem, undefined); const [one] = hisCrew(done.world); assert.equal(one.name, "Maya Cole"); assert.equal(one.circle, "p-maya"); assert.equal(one.skill, 56); assert.ok(one.loyal > 60 && one.pay > 0); assert.ok(one.likes.length === 2 && !one.likes.includes(one.hates));
  assert.ok(friendAboard(done.world, "p-maya", at(START)).problem); assert.equal(hisCrew(undoRecordChange(done.world, done.world.recordChanges.at(-1).id).world).length, 0);
});
test("every number at 0 or deleted does nothing worse than nothing", () => {
  for (const value of ["0", ""]) { const rules = Object.fromEntries(SCHEMES.filter((one) => !one.only || !value).map((one) => [one.id, value])); const world = on(game({ rules }), 400); assert.equal(schemesOf(world).families.length, 0); assert.equal(schemesOf(world).running.length, 0); }
});
test("a shared game, or one where the player is a country, is left alone", () => { const world = { ...game(), groups: {} }; assert.equal(landSchemes(world, { player: "France", from: START, to: "2016-03-01" }), world); });
test("whatever somebody can remember has its words", () => { for (const [, key] of readFileSync(new URL("./cards.js", import.meta.url), "utf8").matchAll(/remembers\((?:"\w+"|who), "([^"]+)"/g)) assert.ok(SCHEME_MEMORY_TEXTS[key], key); });
