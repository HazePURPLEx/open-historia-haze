import test from "node:test";
import assert from "node:assert/strict";
import { companyBoost, venturesOwners } from "../ventures.js";
import { spaceAtWork } from "../space/atWork.js";
import { governorAt, ledBy } from "../space/age/governed.js";
import { settleFamily } from "../family/livingOn.js";
import { governs, growsFaster, lifeDoes, runsCompany, wantsToRise } from "./atWork.js";
import { natureOf, withNatureSet, withNatures } from "./index.js";
import { ageOn } from "../ages.js";

const DAY = "2040-06-01", base = { nature: { seed: "g1" }, character: { born: "1997-03-19" }, circle: { people: ["Mira", "Orlo", "Nell", "Tom"].map((name, at) => ({ id: `p${at + 1}`, name: `${name} Hale`, born: "1980-01-01" })) }, household: { children: [] } };
const as = (world, who, mind, life) => withNatureSet(withNatureSet(world, who, { gene: "mind", n: mind }, { date: DAY }), who, { life }, { date: DAY });
// One a Genius, one Greedy, one both, one neither.
const world = [["p1", 9, []], ["p2", 5, ["greedy"]], ["p3", 9, ["greedy"]], ["p4", 5, []]].reduce((next, [who, mind, life]) => as(next, who, mind, life), base);

test("a company goes by who runs it, whoever that is, and only by them", () => {
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ${b}`);
  const rows = ["Mira", "Orlo", "Nell", "Tom"].map((name) => runsCompany(world, `${name} Hale`));
  near(rows[0].growth, 1.15); near(rows[0].sells, 1); near(rows[1].growth, 1); near(rows[1].sells, 1.15 * 0.95); near(rows[2].growth, 1.15); near(rows[2].sells, 1.0925); near(rows[3].sells, 1);
  const boost = (name) => companyBoost([{ name, role: "CEO", salary: 50000, rating: 5 }, { name: "Mira Hale", role: "CFO", salary: 50000, rating: 5 }], { runs: (who) => runsCompany(world, who) });
  near(boost("Nell Hale").growth / boost("Tom Hale").growth, 1.15); near(boost("Nell Hale").sells, 1.0925); assert.ok(!("sells" in boost("Tom Hale")));
  const owns = (name) => venturesOwners({ ...world, character: { ...world.character, businesses: [{ name: "Acme", kind: "company", stake: 100, account: true, bank: 1000, directors: [{ name, role: "CEO", salary: 50000, rating: 5 }] }] } }, "Sam").boosts.Acme;
  near(owns("Mira Hale").growth / owns("Tom Hale").growth, 1.15);
});
const space = (run, more = {}) => ({ ...world, ...more, hisSpace: { on: DAY, age: { began: "2035-01-01", colonies: [{ id: "c1", place: "mars", name: "Ares", people: 5000, since: "2036-01-01", plots: [{ what: "lab", on: "2037-01-01" }] }], posts: { mars: { run, since: DAY, loyal: 60 } } } } });
test("a colony goes by who governs it: its money and its research, at once when something is set by hand", () => {
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ${b}`);
  for (const [who, money, mind] of [["p1", 1, 1.3], ["p2", 1.0925, 1], ["p3", 1.0925, 1.3], ["p4", 1, 1]]) { const at = space(who), good = governorAt(at, "mars").good === "money" ? 1.15 : 1; near(ledBy(at, "mars", "money") / good, money); near(ledBy(at, "mars", "mind"), mind); }
  const before = space("p4"); near(ledBy(before, "mars", "mind"), 1); const after = withNatureSet(before, "p4", { gene: "mind", n: 10 }, { date: DAY }); near(ledBy(after, "mars", "mind"), 1.3); near(ledBy(before, "mars", "mind"), 1);
  near(ledBy(space("robots"), "mars", "mind"), 1); assert.ok(spaceAtWork(space("p1"), DAY).learning > spaceAtWork(space("p4"), DAY).learning);
  near(governs({ ...world, builtInRules: { "n-9": "0" } }, "p1", "mind"), 1);
});
test("whoever is Ambitious wants to rise, and in a game without traits it is as it was", () => { assert.equal(wantsToRise(as(world, "p4", 5, ["ambitious"]), "p4"), true); assert.equal(wantsToRise(world, "p4", true), false); assert.equal(wantsToRise({}, "p4", true), true); assert.deepEqual(runsCompany({}, "Mira Hale"), { growth: 1, sells: 1 }); });
test("never more than the most there is, and nobody is worth less for a trait", () => { const all = as(base, "p1", 10, ["greedy", "ruthless", "ambitious"]); assert.ok(Math.abs(runsCompany(all, "Mira Hale").sells - 1.4 * 0.95) < 1e-9); assert.ok(runsCompany({ ...all, builtInRules: { "n-most": "20" } }, "Mira Hale").sells <= 1.2); for (let n = 1; n <= 6; n += 1) assert.equal(runsCompany(as(base, "p1", n, ["hotheaded", "suspicious"]), "Mira Hale").growth, 1); });
test("his own bars grow faster from 7 up", () => { assert.equal(growsFaster(withNatureSet(base, "you", { gene: "mind", n: 8 }, { date: DAY }), "intellect"), 1.2); assert.equal(growsFaster(withNatureSet(base, "you", { gene: "mind", n: 5 }, { date: DAY }), "intellect"), 1); assert.equal(growsFaster(base, "business"), 1); });
test("what each does is said for all eight", () => { for (const key of ["ambitious", "loyal", "brave", "ruthless", "greedy", "kind", "suspicious", "hotheaded"]) assert.ok(lifeDoes(base, key)[0]); });

const kids = ["Elin", "Kit", "Leo", "Ada"].map((name, at) => ({ id: `child-${name}`, name: `${name} Reed`, born: `20${18 + at}-05-02`, mother: "Mira Hale", life: { sex: at % 2 ? "boy" : "girl", lives: "you" } }));
test("born in the game: one long skip and the same years in short ones come to the same children with the same numbers, each half from a parent", () => {
  const start = { ...world, builtInRules: { "n-changes": "0" }, household: { children: kids } }, run = (years) => { let now = start; for (let year = 2030; year < 2090; year += years) now = settleFamily(now, `${year}-01-01`, `${year + years}-01-01`, { player: "Sam Reed" }); return now; };
  const long = run(60), short = run(1); assert.deepEqual(short.nature, long.nature); assert.deepEqual(short.household.family, long.household.family); assert.ok(long.household.family.length > 2);
  for (const row of long.household.family) { const kept = long.nature.people[`r:${row.id}`]; assert.ok(kept, row.name); for (const name of row.parents) assert.ok(natureOf(long, name, "2090-01-01"), name); }
  assert.equal(withNatures(long, { player: "Sam Reed" }), long);
});
test("Health is years, and nobody finds anybody before they are grown however they look", () => {
  const lived = (health) => { let now = withNatures({ ...world, household: { children: kids } }); for (const one of kids) now = withNatureSet(now, `r:${one.id}`, { gene: "health", n: health }, { date: "2030-01-01" }); now = settleFamily(now, "2030-01-01", "2160-01-01", { player: "Sam Reed" }); return now.household.children.map((one) => ageOn(one.born, one.died)); };
  const ten = lived(10), five = lived(5); ten.forEach((age, at) => assert.ok(age >= five[at] + 24 && age <= five[at] + 26, `${age} ${five[at]}`));
  const all = settleFamily({ ...world, household: { children: kids } }, "2030-01-01", "2120-01-01", { player: "Sam Reed" }).household; for (const one of [...all.children, ...all.family]) for (const two of one.together || []) if (two.own) assert.ok(ageOn(one.born, two.since) >= 18 && ageOn(two.born, two.since) >= 18);
});
test("nothing about scenes, evenings, dates, marks or what the AI is told reads what somebody is like", async () => {
  const { readdirSync, readFileSync } = await import("node:fs"), root = new URL("../../", import.meta.url), all = readdirSync(root, { recursive: true }).filter((name) => /\.jsx?$/.test(name) && !/\.test\./.test(name)).map((name) => name.replaceAll("\\", "/"));
  const reads = all.filter((name) => /nature\/(index|atWork|genes|life)\.js"/.test(readFileSync(new URL(name, root), "utf8")) && !name.startsWith("runtime/nature/"));
  assert.ok(reads.length >= 2); assert.deepEqual(reads.filter((name) => /scene|evening|dating|strikingPeople|lust|bedroom|circle\.js|household\.js|Game\/AI\//i.test(name)), []);
});
