import test from "node:test";
import assert from "node:assert/strict";
import { GENES, WEIGHTS, fittedTo, geneWord, genesOfChild, halfAt, rolledGenes, shownOf } from "./genes.js";
import { hasNatures, looksOf, natureOf, withNatureSet, withNatures } from "./index.js";
import { rollOf } from "../expectingRecords.js";
import { fileReply } from "../household.js";
import { undoRecordChange, withRecordChange } from "../recordChanges.js";
import { normalizeWorldState } from "../gameState.js";

const DAY = "2040-06-01", ME = "Sam Reed";
const child = (name, born, more = {}) => ({ id: `child-${name}`, name, born, mother: "Mia Torres", ...more });
const game = (more = {}) => ({ nature: { seed: "g1" }, character: { born: "1997-03-19" }, circle: { people: [{ id: "p1", name: "Mia Torres", born: "1998-04-01", stage: "wife" }, { id: "p2", name: "Orlo Finch", born: "1980-01-01" }] }, household: { children: [child("Elin", "2018-05-02"), child("Kit", "2030-11-20")] }, ...more });
const kept = (world) => withNatures(world, { player: ME });
const numbers = (one) => Object.fromEntries(Object.entries(one.genes).map(([gene, { n }]) => [gene, n]));

test("how common each number is, and it stays so over twenty generations", () => {
  let n = 0; const share = (all, is) => all.filter((halves) => is(shownOf(halves))).length / all.length, size = 20000;
  let people = Array.from({ length: size }, (_, at) => rolledGenes(`x${at}`).mind);
  const first = share(people, (v) => v === 7), low = share(people, (v) => v >= 4 && v <= 6);
  assert.ok(Math.abs(low - 0.82) < 0.02, String(low)); assert.ok(Math.abs(first - 0.07) < 0.01, String(first));
  const mean = (all) => all.reduce((sum, [a, b]) => sum + a + b, 0) / 2 / all.length, began = mean(people);
  const as = (halves) => Object.fromEntries(GENES.map((gene) => [gene, halves])), any = () => people[Math.floor(rollOf("pick", String(n++)) * size)];
  for (let turn = 0; turn < 20; turn += 1) people = Array.from({ length: size }, (_, at) => genesOfChild(`g${turn} ${at}`, [as(any()), as(any())]).mind);
  assert.ok(Math.abs(mean(people) - began) < 0.12, `${began} → ${mean(people)}`); assert.ok(Math.abs(share(people, (v) => v === 7) - first) < 0.015);
});
test("two of the best have one of the best, seven times in ten, and nobody falls far", () => {
  const all = Array.from({ length: 5000 }, (_, at) => shownOf(genesOfChild(`k${at}`, [1, 2].map((w) => Object.fromEntries(GENES.map((gene) => [gene, fittedTo(`p${at} ${w}`, gene, 9)])))).mind));
  assert.ok(Math.abs(all.filter((n) => n >= 9).length / all.length - 0.72) < 0.05); assert.ok(all.every((n) => n >= 6));
});
test("halves fitted to a number come to it", () => { for (let n = 1; n <= 10; n += 1) for (let at = 0; at < 50; at += 1) assert.equal(shownOf(fittedTo(`f${at}`, "looks", n)), n); assert.equal(halfAt(0), 1); assert.equal(halfAt(0.9999999), 10); assert.equal(WEIGHTS.length, 10); });
test("a word from 7 up, and none under it", () => { assert.equal(geneWord("mind", 6), ""); assert.equal(geneWord("looks", 7, "girl"), "Pretty"); assert.equal(geneWord("looks", 7, "boy"), "Handsome"); assert.equal(geneWord("reflexes", 10), "Born pilot"); });

test("everybody has them: him, whoever has a card, a real leader, somebody known by name alone; and no two games are alike", () => {
  for (const who of ["you", "p1", "Orlo Finch", "Theresa May", "Somebody Else"]) { const one = natureOf(game(), who, DAY); assert.equal(one.life.length, 1, who); assert.ok(one.genes.mind.n >= 1 && one.genes.mind.n <= 10); }
  assert.ok(looksOf(game(), "Theresa May", DAY), "in office or a politician of the game: a grown-up");
  const other = game({ nature: { seed: "g2" } }); assert.ok(["you", "p1", "p2", "Theresa May"].some((who) => JSON.stringify(numbers(natureOf(game(), who, DAY))) !== JSON.stringify(numbers(natureOf(other, who, DAY)))));
  assert.deepEqual(natureOf(game(), "p2", DAY), natureOf(game(), { id: "p2", name: "Orlo Finch" }, DAY));
});
test("a game without its number has none, and is left alone", () => { const old = game({ nature: undefined }); assert.equal(natureOf(old, "you", DAY), null); assert.equal(withNatures(old), old); assert.equal(hasNatures(old), false); });
test("they are kept through a save, and nothing that changes later rolls anybody anew", () => {
  const world = kept(game()), saved = normalizeWorldState(JSON.parse(JSON.stringify(world))); assert.deepEqual(saved.nature, world.nature); assert.equal(kept(world), world);
  const before = numbers(natureOf(world, "p2", DAY)), seen = withNatures(world, { keep: "p2" }), renamed = { ...seen, circle: { people: world.circle.people.map((one) => (one.id === "p2" ? { ...one, name: "Orlo Vane" } : one)) } };
  assert.deepEqual(numbers(natureOf(renamed, "p2", DAY)), before);
});
test("a card given later takes what was already known of them", () => { const world = kept(game({ circle: { people: [game().circle.people[1]] } })), had = world.nature.people["n:mia torres"].genes; assert.ok(had); assert.deepEqual(kept({ ...world, circle: game().circle }).nature.people["c:p1"].genes, had); });

const near = (child, parent) => child.every(Boolean) && parent;
test("a child has a half of each number from each parent", () => {
  const { people } = kept(game({ builtInRules: { "n-changes": "0" } })).nature;
  for (const gene of GENES) { const [hers, his] = people["r:child-Elin"].genes[gene]; assert.ok(near(people["c:p1"].genes[gene], true) && people["c:p1"].genes[gene].includes(hers)); assert.ok(people.you.genes[gene].includes(his)); }
  const secret = kept(game({ builtInRules: { "n-changes": "0" }, household: { children: [child("Ann", "2018-05-02", { secret: true, raisedBy: "Tom Hale" })] } })).nature.people; assert.ok(secret.you.genes.mind.includes(secret["r:child-Ann"].genes.mind[1]), "a secret one is his");
});
test("adopted: their own; the father put right: worked out again from the same dice", () => {
  const one = game({ builtInRules: { "n-changes": "0" } }), world = kept(one), as = (more) => ({ ...world, household: { children: [child("Elin", "2018-05-02", more)] } });
  const other = kept(as({ father: "Orlo Finch" })).nature.people; assert.ok(other["c:p2"].genes.mind.includes(other["r:child-Elin"].genes.mind[1]));
  assert.deepEqual(kept({ ...as({}), nature: { ...world.nature, people: other } }).nature.people["r:child-Elin"].genes, world.nature.people["r:child-Elin"].genes);
  const adopted = kept(as({ adopted: true })); assert.ok(!natureOf(adopted, "Elin", DAY).genes.mind.from);
});
test("a baby born the way babies are born in the game has its parents' numbers, twins each their own", () => {
  const rows = ["|0", "|1"].map((n, at) => child(`Twin${at}`, "2031-01-01", { life: { seed: `s${n}`, sex: "girl", twin: true } })), { people } = kept(game({ builtInRules: { "n-changes": "0" }, household: { children: rows } })).nature;
  const both = ["r:child-Twin0", "r:child-Twin1"].map((key) => people[key].genes); assert.notDeepEqual(both[0], both[1]);
  for (const genes of both) for (const gene of GENES) { assert.ok(people["c:p1"].genes[gene].includes(genes[gene][0])); assert.ok(people.you.genes[gene].includes(genes[gene][1])); }
});

test("by hand: any number and any words, at once, and put back; children born later have it, those already there don't", () => {
  let world = kept(game()); const was = numbers(natureOf(world, "p2", DAY)).mind, elin = world.nature.people["r:child-Elin"].genes;
  world = withNatureSet(world, "p2", { gene: "mind", n: 10 }, { date: DAY }); assert.equal(natureOf(world, "p2", DAY).genes.mind.n, 10); assert.equal(natureOf(world, "p2", DAY).genes.mind.word, "Genius"); assert.equal(natureOf(world, "p2", DAY).genes.mind.byHand, DAY); assert.equal(natureOf(world, "p2", DAY).genes.mind.own, was);
  world = withNatureSet(world, "p2", { life: ["greedy", "kind", "ruthless"] }, { date: DAY }); assert.deepEqual(natureOf(world, "p2", DAY).life, ["ruthless", "greedy", "kind"]);
  world = withNatureSet(world, "p2", { gene: "mind", n: 0 }, { date: DAY }); assert.equal(natureOf(world, "p2", DAY).genes.mind.n, was); world = withNatureSet(world, "p2", { life: null }, { date: DAY }); assert.equal(natureOf(world, "p2", DAY).life.length, 1);
  for (const who of ["you", "p1"]) world = withNatureSet(world, who, { gene: "mind", n: 10 }, { date: DAY });
  world = kept({ ...world, household: { children: [...world.household.children, child("New", "2040-06-02")] } });
  assert.deepEqual(world.nature.people["r:child-Elin"].genes, elin); assert.ok(natureOf(world, "New", DAY).genes.mind.n >= 9);
  const leader = withNatureSet(game(), "Theresa May", { life: ["brave"] }, { date: DAY }); assert.deepEqual(natureOf(leader, "Theresa May", DAY).life, ["brave"]);
});
test("Looks of somebody under 18 is passed on, and neither shown nor set; nor is it where no age is known", () => {
  const world = kept(game()), kit = natureOf(world, "Kit", DAY); assert.equal(kit.grown, "child"); assert.ok(!("looks" in kit.genes)); assert.ok(kit.genes.mind.n); assert.deepEqual(kit.life, []); assert.ok(!JSON.stringify(kit).includes("ooks"));
  assert.equal(withNatureSet(world, "Kit", { gene: "looks", n: 9 }, { date: DAY }), world); assert.equal(withNatureSet(world, "Kit", { life: ["kind"] }, { date: DAY }), world); assert.equal(natureOf(withNatureSet(world, "Kit", { gene: "body", n: 9 }, { date: DAY }), "Kit", DAY).genes.body.n, 9);
  assert.ok(natureOf(world, "Elin", DAY).genes.looks.n, "twenty-two"); assert.equal(looksOf(world, "Elin", "2036-05-01"), null); assert.ok(looksOf(world, "Elin", "2036-05-02"));
  const dead = kept(game({ household: { children: [child("Elin", "2018-05-02", { died: "2025-01-01" })] } })); assert.equal(looksOf(dead, "Elin", DAY), null);
  assert.equal(looksOf(world, "Somebody Else", DAY), null);
});
test("somebody's Looks begins at their mark out of ten, and after that neither moves the other", () => {
  const world = kept(game({ household: { profiles: [{ name: "Mia Torres", attraction: 9 }], children: [] } })); assert.equal(looksOf(world, "p1", DAY).n, 9);
  assert.equal(looksOf({ ...world, household: { profiles: [{ name: "Mia Torres", attraction: 3 }] } }, "p1", DAY).n, 9);
  const set = withNatureSet(world, "p1", { gene: "looks", n: 2 }, { date: DAY }); assert.equal(set.household, world.household); assert.equal(set.circle, world.circle); assert.equal(set.character, world.character);
});
test("his own Looks and the one on his sheet are one number, wherever it is set", () => {
  const he = (looks) => kept(game({ character: { born: "1997-03-19", ...(looks ? { looks } : {}) } })), set = (world, n) => withNatureSet(world, "you", { gene: "looks", n }, { date: DAY, player: ME }), shown = (world) => looksOf(world, "you", DAY);
  const world = he(8); assert.equal(shown(world).n, 8); assert.equal(shown(world).byHand, undefined);
  const up = set(world, 10); assert.equal(up.character.looks, 10); assert.equal(up.character.born, "1997-03-19"); assert.equal(shown(up).n, 10); assert.equal(shown(up).byHand, DAY); assert.equal(shown(up).own, 8);
  assert.equal(shown(kept(JSON.parse(JSON.stringify(up)))).byHand, DAY, "through a save"); const back = set(up, 0); assert.equal(back.character.looks, 8); assert.equal(shown(back).n, 8); assert.equal(shown(back).byHand, undefined);
  // Changed on the sheet: the same number here, and his next child takes it.
  const sheet = kept({ ...world, character: { ...world.character, looks: 2 } }); assert.equal(shown(sheet).n, 2); assert.equal(set(sheet, 0).character.looks, 8);
  // None on his sheet: nothing is put there until he sets one, and putting it back takes it off again.
  const none = he(0), his = shown(none).n, n = his === 9 ? 3 : 9; assert.ok(!("looks" in none.character)); assert.ok(!("looks" in withNatureSet(none, "you", { gene: "mind", n: 9 }, { date: DAY, player: ME }).character));
  const first = set(none, n); assert.equal(first.character.looks, n); const again = set(set(first, n - 1), 0); assert.ok(!("looks" in again.character)); assert.equal(shown(again).n, his);
});
test("what he set by hand is in the history of changes, and Undo takes it back", () => {
  const world = kept(game()), set = withNatureSet(world, "p2", { gene: "mind", n: 10 }, { date: DAY, player: ME }), filed = withRecordChange(world, set, { source: "You (People)", date: DAY, round: 1, player: ME }), [change] = filed.recordChanges.slice(-1);
  assert.deepEqual(change.notes, ["What Orlo Finch is like was set by you"]); const back = undoRecordChange(filed, change.id, { player: ME }); assert.equal(natureOf(back.world ?? back, "p2", DAY).genes.mind.byHand, undefined);
});
test("what a scenario says somebody is like stands in place of the dice, and what it leaves out is rolled", () => {
  const start = { "Mia Torres": { mind: 9, looks: 8, life: ["brave", "loyal"] }, "Dr Ivo Lund": { mind: 10, body: 2, life: ["greedy"] }, you: { mind: 1 }, "Sam Reed": { mind: 1 } }, world = game({ nature: { seed: "g1", start } });
  const mia = natureOf(world, "p1", DAY), plain = natureOf(game(), "p1", DAY); assert.deepEqual([mia.genes.mind.n, mia.genes.looks.n, mia.life], [9, 8, ["loyal", "brave"]]);
  for (const gene of ["body", "health", "reflexes"]) assert.equal(mia.genes[gene].n, plain.genes[gene].n, gene);
  for (const name of ["Dr Ivo Lund", "Ivo Lund"]) { const one = natureOf(world, name, DAY); assert.deepEqual([one.genes.mind.n, one.genes.body.n, one.life], [10, 2, ["greedy"]], name); assert.equal(one.genes.looks, undefined, "no age known"); }
  assert.deepEqual(numbers(natureOf(world, "you", DAY)), numbers(natureOf(game(), "you", DAY)), "not the player"); assert.deepEqual(natureOf(world, "p2", DAY), natureOf(game(), "p2", DAY));
  const set = withNatureSet(world, "p1", { gene: "mind", n: 3 }, { date: DAY }); assert.equal(natureOf(set, "p1", DAY).genes.mind.n, 3); assert.equal(natureOf(withNatureSet(set, "p1", { gene: "mind", n: 0 }, { date: DAY }), "p1", DAY).genes.mind.n, 9);
  const saved = normalizeWorldState(JSON.parse(JSON.stringify(kept(world)))); assert.deepEqual(saved.nature.start, start); assert.equal(natureOf(saved, "p1", DAY).genes.mind.n, 9);
  const family = kept(game({ builtInRules: { "n-changes": "0" }, nature: { seed: "g1", start } })).nature.people; assert.ok(family["c:p1"].genes.mind.includes(family["r:child-Elin"].genes.mind[0]), "her children have half of it");
});
test("halves fitted to a number are the nearest to what the parents have", () => { for (let at = 0; at < 30; at += 1) { const [a, b] = fittedTo(`o${at}`, "mind", 8, [[9, 7], [4, 8]]); assert.ok([9, 7].includes(a) && b === 8, `${a} ${b}`); } });
