import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ageOn } from "../ages.js";
import { markOf, sceneGate } from "../sceneGate.js";
import { circleText, normalizeCircle, withPerson } from "../circle.js";
import { placed } from "./layout.js";
import { bornUnder, relativesIn } from "./relatives.js";
import { YOU, childrenIn, familyOf, otherFamilies, parentsIn, partnersIn, wholeFamily } from "./tree.js";

const { world } = JSON.parse(readFileSync(new URL("../../../server/seed/bundled/rise-to-power/scenario.json", import.meta.url), "utf8")).data;
const START = "2016-01-01", treeOn = (date, now = world) => familyOf(now, date, "Alex Carter"), tree = treeOn(START);
const names = (keys, of = tree) => keys.map((one) => of.people.get(one).name).sort();
const siblings = (of, who) => [...new Set(parentsIn(of, who).flatMap((parent) => childrenIn(of, parent)))].filter((one) => one !== who);
const card = (now, name) => now.circle.people.find((one) => one.name === name);
const withCard = (name, more) => ({ ...world, circle: { ...world.circle, people: world.circle.people.map((one) => (one.name === name ? { ...one, ...more } : one)) } });
const MIRRORS = ["Seraphina Gaskell", "Valeria Thorne", "Sophie Sterling"];

test("everybody human has parents and a brother or a sister, and the Mirrors have only whom they are with", () => {
  for (const one of world.circle.people) {
    if (one.human === false) { assert.equal(one.relatives, undefined); continue; }
    const who = tree.key(one.name), over = parentsIn(tree, who), beside = siblings(tree, who);
    assert.deepEqual([over.length, beside.length > 0], MIRRORS.includes(one.name) ? [0, false] : [2, true], one.name);
    assert.ok(MIRRORS.includes(one.name) ? partnersIn(tree, who).length === 1 : true, one.name);
  }
  assert.deepEqual(names(partnersIn(tree, tree.key("Seraphina Gaskell")).map((two) => two.with)), ["Astrid Kane"]);
  assert.match(card(world, "Seraphina Gaskell").notes, /Bisexual\.$/);
  assert.deepEqual(names(siblings(tree, tree.key("Katya Voronova"))), ["Anya Voronova"]);
});
test("the ages fit: parents grown when a child was born, no two alike in name or id, and nobody under 18 but the two small children", () => {
  const seen = new Map();
  for (const one of world.circle.people) for (const row of relativesIn(one)) {
    if (["mother", "father"].includes(row.is)) { const years = ageOn(row.born, one.born); assert.ok(years >= 20 && years <= 46, `${row.name}: ${years}`); }
    if (["sister", "brother"].includes(row.is)) for (const parent of relativesIn(one).filter((each) => ["mother", "father"].includes(each.is))) assert.ok(ageOn(parent.born, row.born) >= 20, row.name);
    assert.ok(!seen.has(row.id) || seen.get(row.id) === `${row.name} ${row.born}`, row.id); seen.set(row.id, `${row.name} ${row.born}`);
    assert.equal(card(world, row.name), undefined, `${row.name} has no card`);
    assert.equal(!row.died && ageOn(row.born, START) < 18, ["Beatrix Marchbank", "Rufus Marchbank"].includes(row.name), row.name);
  }
});
test("the Marchbanks' children are of the two of them, once each, and grow up", () => {
  for (const name of ["Delphine Marchbank", "Sir Julian Marchbank"]) assert.deepEqual(names(childrenIn(tree, tree.key(name))), ["Beatrix Marchbank", "Rufus Marchbank"]);
  const age = (date, name) => { const then = treeOn(date); return then.people.get(then.key(name)).age; };
  assert.deepEqual([age(START, "Beatrix Marchbank"), age(START, "Rufus Marchbank"), age("2031-08-24", "Beatrix Marchbank")], [2, 1, 18]);
  assert.deepEqual(["Delphine Marchbank", "Sir Julian Marchbank", "Sophie Sterling"].map((name) => tree.people.get(tree.key(name)).sex), ["girl", "boy", "girl"]);
  const later = treeOn("2030-01-01"), before = treeOn("2013-01-01");
  assert.equal(later.people.get(later.key("Beatrix Marchbank")).does, "", "nobody is at nursery for good");
  assert.equal(before.key("Beatrix Marchbank"), "", "nobody is there before they are born");
});
test("a stepdaughter is her father's, and Sophie's for as long as the two of them are together", () => {
  const edmund = tree.key("Edmund Harcastle"), sophie = tree.key("Sophie Sterling"), her = tree.key("Rosalind Harcastle");
  assert.deepEqual([tree.people.get(her).age, tree.people.get(her).step, names(parentsIn(tree, her))], [18, sophie, ["Edmund Harcastle", "Sophie Sterling"]]);
  assert.ok(placed(tree, sophie, { room: 1200 }).lines.some((line) => line.kind === "step") && !placed(tree, edmund, { room: 1200 }).lines.some((line) => line.kind === "step"));
  const apart = treeOn(START, withCard("Sophie Sterling", { partner: "" }));
  assert.deepEqual(names(parentsIn(apart, apart.key("Rosalind Harcastle")), apart), ["Edmund Harcastle"]);
  assert.deepEqual(childrenIn(apart, apart.key("Sophie Sterling")), []);
});
test("nobody of theirs is one of his, and the list of other families has no more than the people he could look up", () => {
  assert.equal(wholeFamily(tree, YOU).size, 1);
  const listed = otherFamilies(tree).map((one) => one.name);
  assert.ok(listed.includes("Clemency Ashworth") && !listed.includes("Philippa Ashworth") && listed.length < 20, listed.join());
});
test("a card keeps its family through an edit, and one without any is as it was", () => {
  const kept = withPerson(world.circle, { ...card(normalizeCircle(world.circle) && { circle: normalizeCircle(world.circle) }, "Katya Voronova"), relatives: undefined, notes: "Changed" });
  assert.deepEqual([kept.people.find((one) => one.name === "Katya Voronova").relatives.length, kept.people.find((one) => one.name === "Katya Voronova").notes], [3, "Changed"]);
  assert.equal("relatives" in normalizeCircle({ people: [{ name: "Ann Pine" }] }).people[0], false);
});
test("what the AI is told of them is their names, ages and work, on the card of whoever's they are", () => {
  const said = circleText(world.circle, { date: START }), line = (name) => said.split("\n").find((one) => one.startsWith(`- ${name}`));
  assert.match(line("Clemency Ashworth"), /; their family: mother Philippa Ashworth \(51, Edits a national Sunday paper\), father Duncan Ashworth \(55, Teaches history at a London school\), brother Toby Ashworth \(22, Sound engineer\); /);
  assert.match(line("Livia Marchetti"), /father Carlo Marchetti \(died 2011-06-14\)/);
  assert.doesNotMatch(line("Valeria Thorne"), /their family/);
});
test("a name he types is known for one of theirs who is under 18: whole, by the first name, or as somebody's child", () => {
  for (const name of ["Beatrix Marchbank", "beatrix  marchbank", "Beatrix", "Rufus", "Miss Beatrix Marchbank", "her daughter", "their son", "Delphine's daughter", "Julian Marchbank's little boy", "the Marchbank children", "her daughter Beatrix"]) assert.equal(bornUnder(world, name, START), true, name);
  for (const name of ["", "Delphine Marchbank", "Marchbank", "Toby Ashworth", "Toby", "Clemency's son", "Banker's daughter", "Rosalind Harcastle", "Rosalind"]) assert.equal(bornUnder(world, name, START), false, name);
  for (const name of ["Rosalind Harcastle", "Rosalind", "Sophie's stepdaughter", "Edmund's daughter"]) assert.equal(bornUnder(world, name, "2015-06-13"), true, name);
  for (const name of ["Beatrix Marchbank", "Beatrix", "her daughter"]) assert.equal(bornUnder(world, name, "2035-01-01"), false, name);
  // Somebody else of that first name: a grown-up relative, and somebody he has a card of.
  const aunt = withCard("Delphine Marchbank", { relatives: [...card(world, "Delphine Marchbank").relatives, { id: "a", name: "Beatrix Vasseur", is: "sister", born: "1980-01-01" }] });
  assert.deepEqual(["Beatrix Vasseur", "Beatrix Marchbank", "Beatrix"].map((name) => bornUnder(aunt, name, START)), [false, true, true]);
  const carded = { ...world, circle: { ...world.circle, people: [...world.circle.people, { name: "Beatrix", group: "people", born: "1990-01-01" }] } };
  assert.deepEqual(["Beatrix", "Beatrix Marchbank"].map((name) => bornUnder(carded, name, START)), [false, true]);
});
test("no scene is with one of them who is under 18, and nobody else is judged by it", () => {
  const him = { ...world, character: { ...world.character, born: "1997-03-19" } }, asked = (name, date = START, now = him) => sceneGate(now, [name], { date });
  for (const name of ["Beatrix Marchbank", "Beatrix", "Rufus Marchbank", "Rufus", "her daughter", "their son", "Delphine's daughter"]) {
    assert.deepEqual(asked(name), { ok: false, problem: `${name} is under 18.`, needsAge: [] }, name);
    assert.equal(sceneGate(him, [name], { date: START, ageOnly: true }).ok, false, name);
  }
  // Whatever age somebody writes down for the child afterwards.
  const written = { ...him, circle: { ...him.circle, people: [...him.circle.people, { name: "Beatrix Marchbank", group: "people", born: "1990-01-01" }] } };
  assert.equal(markOf(written, "Beatrix Marchbank", { date: START }), "child");
  // A grown relative is asked about as before, one of the same first name too; and years later the check has nothing to add.
  assert.deepEqual(asked("Toby Ashworth").needsAge, ["Toby Ashworth"]);
  const card = him.circle.people.find((one) => one.name === "Delphine Marchbank"), aunt = { ...him, circle: { ...him.circle, people: him.circle.people.map((one) => (one === card ? { ...card, relatives: [...card.relatives, { id: "a", name: "Beatrix Vasseur", is: "sister", born: "1980-01-01" }] } : one)) } };
  assert.deepEqual([asked("Beatrix Vasseur", START, aunt).needsAge, asked("Beatrix", START, aunt).ok], [["Beatrix Vasseur"], false]);
  assert.deepEqual(asked("Beatrix Marchbank", "2035-01-01").needsAge, ["Beatrix Marchbank"]);
  assert.equal(asked("Rosalind Harcastle", "2015-06-13").problem, "Rosalind Harcastle is under 18.");
  assert.equal(markOf(him, "Delphine Marchbank", { date: START }), "adult");
});
