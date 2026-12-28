import test from "node:test";
import assert from "node:assert/strict";
import { ageOn } from "../ages.js";
import { normalizeCircle } from "../circle.js";
import { fileReply, normalizeHousehold, withPersonRenamed, withRecord } from "../household.js";
import { normalizeWorldState } from "../gameState.js";
import { takeLimits } from "../rules/numbers.js";
import { settleFamily as settled } from "./livingOn.js";
import { partnerNow } from "./records.js";

const child = (name, born, more = {}) => ({ id: `child-${name}`, name, born, mother: "Mia Torres", ...more });
const settleFamily = (now, from, to, more) => settled(now, from, to, { player: "Sam Reed", ...more });
const world = (children, more = {}) => ({ character: { born: "1997-03-19" }, household: { children }, circle: { people: [] }, ...more });
const said = (world, rules) => ({ ...world, builtInRules: rules });
const kids = [child("Elin Reed", "2018-05-02", { life: { sex: "girl", lives: "you" } }), child("Kit Reed", "2020-11-20", { life: { sex: "boy", lives: "you" } }), child("Leo", "2024-02-29")];
const lean = (one) => normalizeHousehold(one.household);

test("one long skip and the same years in short ones come to the same", () => {
  const long = settleFamily(world(kids), "2030-01-01", "2110-01-01");
  let short = world(kids);
  for (let year = 2030; year < 2110; year += 1) for (const [from, to] of [["01-01", "01-20"], ["01-20", "07-03"], ["07-03", "01-01"]]) short = settleFamily(short, `${year}-${from}`, `${to === "01-01" ? year + 1 : year}-${to}`);
  assert.deepEqual(lean(short), lean(long));
  const h = lean(long);
  assert.ok(h.family.length > 3 && h.children.some((one) => one.died) && h.children.every((one) => one.job));
  assert.equal(h.children.length, 3, "nobody else's child is ever one of his own");
});
test("nobody is with anybody, or a parent, before they are grown, and names are nobody else's", () => {
  const h = lean(settleFamily(world(kids), "2030-01-01", "2170-01-01")), all = [...h.children, ...h.family];
  for (const one of all) for (const two of one.together || []) if (two.own) { assert.ok(ageOn(one.born, two.since) >= 18); assert.ok(ageOn(two.born, two.since) >= 18); }
  const names = [...all.map((one) => one.name), ...all.flatMap((one) => (one.together || []).map((two) => two.name))];
  assert.equal(new Set(names).size, names.length);
  for (const one of h.family) { const parent = all.find((other) => other.name === one.parents[0]); assert.ok(ageOn(parent.born, one.born) >= 18); assert.ok(!parent.died || parent.died >= one.born); }
});
test("a hundred and fifty years stay a size a game can keep", () => {
  const many = Array.from({ length: 40 }, (_, at) => child(`Child${"abcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrst"[at]}${at > 25 ? "x" : ""} Reed`, `20${20 + (at % 20)}-0${1 + (at % 9)}-11`));
  const began = Date.now(), h = lean(settleFamily(world(many), "2040-01-01", "2190-01-01"));
  assert.ok(h.family.length <= 1000);
  assert.ok(JSON.stringify(h).length < 700000, String(JSON.stringify(h).length));
  assert.ok(Date.now() - began < 5000, `${Date.now() - began} ms`);
});
test("every number is his, and the whole of it can be switched off", () => {
  const run = (rules) => settleFamily(said(world(kids), rules), "2030-01-01", "2120-01-01"), start = world(kids);
  assert.equal(settleFamily(said(start, { "f-on": "" }), "2030-01-01", "2120-01-01").household, start.household);
  assert.ok(lean(run({ "f-old": "" })).children.every((one) => !one.died), "nobody dies of old age");
  assert.ok(lean(run({ "f-partner": "" })).children.every((one) => !one.together), "nobody is found");
  assert.equal(lean(run({ "f-child": "" })).family, undefined);
  assert.ok(lean(run({ "f-work": "" })).children.every((one) => !one.job));
  takeLimits(said(start, { "m-family": "2" })); try { assert.equal(lean(run({ "m-family": "2" })).family.length, 2); } finally { takeLimits(start); }
  assert.ok(lean(run({ "f-old": "150" })).children.every((one) => !one.died));
});
test("whoever has stopped ageing doesn't die of it", () => {
  const h = lean(settleFamily(world([child("Elin Reed", "2018-05-02", { stopped: "2045-01-01" })]), "2045-01-01", "2200-01-01"));
  assert.equal(h.children[0].died, undefined);
  assert.ok(h.children[0].together.length > 1, "and outlives whoever they are with");
});
test("what the story says comes first", () => {
  const card = (more) => ({ id: "p", name: "Elin Reed", group: "friend", stage: "family", status: "active", ...more });
  const run = (more, to = "2060-01-01", kidsNow = [kids[0]]) => settleFamily(world(kidsNow, { circle: normalizeCircle({ people: [card(more)] }) }), "2036-06-01", to);
  const wed = run({ partner: "Hugo Carrington, her husband", role: "Pilot" });
  assert.deepEqual(lean(wed).children[0].together.map((one) => one.name), ["Hugo Carrington"]);
  assert.equal(lean(wed).children[0].job, undefined, "their work is on their card");
  assert.equal(wed.circle.people[0].partner, "Hugo Carrington, her husband");
  assert.equal(lean(run({ partner: "Divorced, two kids" })).children[0].together, undefined);
  const dead = run({ status: "dead", died: "2036-05-01" });
  assert.equal(lean(dead).children[0].died, "2036-05-01");
  assert.equal(lean(dead).family, undefined);
  // What the game finds goes on a card that says nothing, and comes off when the story takes it off.
  const found = run({}), who = partnerNow(lean(found).children[0]);
  assert.equal(found.circle.people[0].partner, who.name);
  const parted = settleFamily({ ...found, circle: { people: [{ ...found.circle.people[0], partner: "" }] } }, "2060-01-01", "2060-01-05");
  assert.equal(lean(parted).children[0].together[0].until, "2060-01-01");
  // Somebody who dies of old age is dead on their card, on the day.
  const old = run({}, "2150-01-01");
  assert.equal(old.circle.people[0].status, "dead");
  assert.equal(normalizeCircle(old.circle).people[0].died, lean(old).children[0].died);
});
test("grown is by the day they were really born, and never where a card marks a child", () => {
  const card = (name, more) => ({ id: name, name, group: "friend", stage: "family", status: "active", ...more }), all = { "f-from": "5", "f-partner": "100", "f-child": "100" };
  const run = (people, kid = kids[0], from = "2024-01-01", to = "2050-01-01") => lean(settleFamily(said(world([kid], { circle: normalizeCircle({ people }) }), all), from, to));
  const firsts = (h) => [h.children[0].together?.[0].since || "", h.family?.[0].born || ""];
  // From five, by the number on the page: still not before they are eighteen, and nor is one who has looked twelve since.
  for (const kid of [kids[0], { ...kids[0], stopped: "2030-05-02" }]) for (const day of firsts(run([], kid))) assert.ok(day >= "2036-05-02", day);
  assert.ok(ageOn("2018-05-02", firsts(run([card("Elin Reed", { born: "2021-05-02" })]))[0]) >= 21, "nor by one of their two records alone");
  // A card that marks a child, theirs or whoever they are with, whatever birth date stands beside it. The story's own births too.
  const marked = run([card("Elin Reed", { grown: "child" })]); assert.deepEqual(firsts(marked), ["", ""]);
  const due = { ...kids[0], due: "2040-03-01" }, after = ["2040-01-01", "2040-12-31"];
  assert.equal(run([card("Elin Reed", { grown: "child" })], due, ...after).family, undefined);
  const withHim = [card("Elin Reed", { partner: "Hugo Carrington" })];
  assert.ok(run(withHim, kids[0], "2040-01-01", "2046-01-01").family.length, "one nobody says that of");
  for (const more of [{ grown: "child" }, { born: "2030-01-01" }]) assert.equal(run([...withHim, card("Hugo Carrington", more)], due, "2040-01-01", "2046-01-01").family, undefined, JSON.stringify(more));
});
test("only those it is asked for live the days", () => {
  const near = (name) => name === "Elin Reed", h = lean(settleFamily(world(kids), "2040-01-01", "2060-01-01", { of: near }));
  assert.ok(h.children[0].job); assert.ok(!h.children[1].job);
});

const file = (household, text, date = "2046-03-01") => fileReply(household, text, { date });
test("a daughter's baby is a grandchild, by the records and no word", () => {
  const h = { children: kids };
  const out = (text, was = h, date) => { const done = file(was, text, date); return normalizeHousehold(done.household); };
  const one = out("[HOUSEHOLD] child add | mother: Elin Reed | father: Tom Hale | name: Ada Hale | born: 2046-02-27");
  assert.equal(one.children.length, 3);
  assert.deepEqual(one.family.map(({ name, parents, born }) => ({ name, parents, born })), [{ name: "Ada Hale", parents: ["Elin Reed", "Tom Hale"], born: "2046-02-27" }]);
  // A son's, by the father; and a great-grandchild, by a grandchild.
  assert.deepEqual(out("[HOUSEHOLD] child add | mother: Jo Park | father: Kit Reed | name: Max Reed", one).family[1].parents, ["Kit Reed", "Jo Park"]);
  assert.deepEqual(out("[HOUSEHOLD] child add | mother: Ada Hale | name: Bea Hale", one, "2076-03-01").family[1].parents, ["Ada Hale"]);
  // His own is his own, whoever the mother; one he adopts too.
  assert.equal(out("[HOUSEHOLD] child add | mother: Mia Torres | name: Nia Reed", one).children.length, 4);
  assert.equal(out("[HOUSEHOLD] child add | name: Kofi | adopted: yes", one).children.at(-1).adopted, true);
  // Expecting, born on the day, named by a line or by them.
  const due = out("[HOUSEHOLD] pregnancy add | mother: Elin Reed | due: 2046-09-01");
  assert.equal(due.pregnancies.length, 0);
  const born = settleFamily({ ...said(world([]), { "f-on": "" }), household: due }, "2046-03-01", "2046-09-10");
  assert.equal(lean(born).family[0].born, "2046-09-01"); assert.equal(lean(born).family[0].name, "");
  assert.equal(out("[HOUSEHOLD] child update | mother: Elin Reed | name: Ivy Reed", lean(born)).family[0].name, "Ivy Reed");
  assert.match(lean(settleFamily(born, "2046-09-10", "2046-12-01")).family[0].name, / Reed$/);
});
test("a small child of the family is nobody's mother, his least of all", () => {
  const h = { children: [child("Anna", "2030-02-03")], family: [{ id: "k", name: "Ida Hale", born: "2031-01-01", parents: ["Elin Reed"] }] }, out = (text, date) => normalizeHousehold(file(h, text, date).household);
  for (const name of ["Anna", "Ida Hale"]) {
    const due = out(`[HOUSEHOLD] pregnancy add | mother: ${name}`, "2035-03-01"), born = out(`[HOUSEHOLD] child add | mother: ${name} | name: Max`, "2035-03-01");
    assert.equal(due.pregnancies.length, 0); assert.ok([...due.children, ...due.family].every((one) => !one.due));
    assert.equal(born.children.length, 1); assert.equal(born.family.length, 1);
    assert.match(file(h, `[HOUSEHOLD] pregnancy add | mother: ${name}`, "2035-03-01").refused.join(), /child in your family/);
    // Grown, it is hers.
    assert.equal(out(`[HOUSEHOLD] pregnancy add | mother: ${name}`, "2055-03-01").pregnancies.length, 0);
    assert.deepEqual(out(`[HOUSEHOLD] child add | mother: ${name} | name: Max`, "2055-03-01").family.at(-1).parents, [name]);
  }
  // A new woman who has no more than her first name is somebody else.
  for (const name of ["Anna Bell", "Ida"]) assert.deepEqual(out(`[HOUSEHOLD] pregnancy add | mother: ${name}`, "2035-03-01").pregnancies.map((one) => one.mother), [name]);
});
test("a new name is theirs wherever a parent is written", () => {
  const h = normalizeHousehold({ children: [kids[0]], family: [{ id: "k", name: "Ada Hale", born: "2046-02-27", parents: ["Elin Reed", "Tom Hale"] }] });
  for (const next of [withPersonRenamed(h, "Elin Reed", "Elin Hale", { born: "2018-05-02" }), withRecord(h, "children", { ...h.children[0], name: "Elin Hale" })]) { assert.equal(next.children[0].name, "Elin Hale"); assert.deepEqual(next.family[0].parents, ["Elin Hale", "Tom Hale"]); }
});
test("a game keeps it", () => {
  const lived = settleFamily(world(kids), "2030-01-01", "2090-01-01"), kept = normalizeWorldState(JSON.parse(JSON.stringify(lived)));
  assert.deepEqual(lean(kept), lean(lived));
});
