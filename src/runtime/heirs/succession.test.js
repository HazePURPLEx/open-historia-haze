import test from "node:test";
import assert from "node:assert/strict";
import { kinOf } from "../circle.js";
import { fortuneOf } from "../character.js";
import { settleFamily } from "../family/livingOn.js";
import { YOU, childrenIn, familyOf, isToYou, parentsIn } from "../family/tree.js";
import { normalizeWorldState } from "../gameState.js";
import { natureOf } from "../nature/index.js";
import { skipHouseholdBlock } from "../household.js";
import { ageSaid, sceneGate } from "../sceneGate.js";
import { carriedOn, heirsFor } from "./succession.js";

const DATE = "2054-01-01", ME = "Rowan Marsh", card = (id, name, more) => ({ id, name, group: "friend", stage: "family", status: "active", ...more });
const world = normalizeWorldState({
  nature: { seed: "s", you: ME, people: {} }, groups: { [ME]: { name: ME, kind: "person", color: "#aabbcc" } }, polityOverrides: { [ME]: { name: ME }, France: { name: "France" } }, ownerCodes: ["France", ME],
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", minimum: 0 }, { key: "charm", label: "Charm", kind: "index", minimum: 0, maximum: 100 }], values: { fortune: 5000000, charm: 80 }, yours: { began: { charm: 25 }, last: {}, log: [] } },
  character: { born: "1997-03-19", cash: 100, powers: [{ name: "Teleportation" }], looks: 9, identities: [{ name: "The Emperor", fortune: 2000, cash: 50 }], settings: { fortuneStat: "fortune" },
    businesses: [{ name: "Marsh Ltd", stake: 100, value: 900000, income: 1000, directors: [{ name: "him", role: "CEO" }, { name: "Elin Marsh", role: "CFO" }] }], possessions: [{ name: "House in Bath", category: "Properties", value: 400000 }, { name: "Mask", heldBy: "The Emperor" }] },
  circle: { people: [
    card("a", "Martin Marsh", { title: "His father", born: "1963-06-11", status: "dead", died: "2015-10-02" }), card("b", "Lorraine Marsh", { title: "His mother", status: "dead" }), card("c", "Sian Marsh", { title: "His younger sister, a nurse", born: "2001-01-01" }),
    card("d", "Grace Adeyemi", { stage: "wife", group: "people", born: "1999-02-02", notes: "Private words.", stages: [{ stage: "wife", date: "2027-06-01" }] }), card("e", "Hana Sato", { stage: "ex", group: "people", born: "1998-01-01" }), card("g", "Bea Marsh", { title: "His aunt" }),
    card("s", "Jo Park", { group: "circle", stage: "", title: "Head of security", role: "Runs his guards" }), card("x", "Elin Marsh", { title: "His daughter", born: "2019-05-02" }), card("l", "Mia Torres", { stage: "dating", group: "people", born: "2020-02-02" }),
  ] },
  household: {
    brides: [{ name: "Grace Adeyemi", since: "2027-06-01" }], lovers: [{ name: "Mia Torres" }],
    children: [{ id: "1", name: "Elin Marsh", born: "2019-05-02", mother: "Hana Sato", life: { sex: "girl" }, job: "architect", together: [{ name: "Tomas Berg", sex: "boy", born: "2016-01-01", since: "2042-03-03", own: true }] }, { id: "2", name: "Daniel Marsh", born: "2028-08-08", mother: "Grace Adeyemi", life: { sex: "boy" } }, { id: "3", name: "Poppy Marsh", born: "2040-01-02", mother: "Grace Adeyemi", life: { sex: "girl" } }],
    family: [{ id: "k", name: "Ada Berg", born: "2045-01-01", sex: "girl", parents: ["Elin Marsh", "Tomas Berg"] }, { id: "m", name: "Leo Marsh", born: "2052-01-01", sex: "boy", parents: ["Daniel Marsh", "Ivy Reed"] }],
    pregnancies: [{ id: "p", mother: "Grace Adeyemi", conceived: "2053-12-01", due: "2054-09-01" }],
  },
});
const docs = { world, game: { country: ME, gameDate: DATE, round: 9 }, actions: [], chats: [{ id: "c1" }], colors: { [ME]: "#aabbcc" } }, frozen = JSON.stringify(docs);
const by = (name, how) => { const { key } = heirsFor(world, DATE, ME).find((one) => one.name === name); const done = carriedOn(docs, { heir: key, how }); return { ...done, world: normalizeWorldState(done.world) }; };

test("who can go on: grown children first, and nobody under 18", () => {
  const all = heirsFor(world, DATE, ME);
  assert.deepEqual(all.filter((one) => one.ready).map((one) => [one.name, one.kin]), [["Elin Marsh", "Your daughter"], ["Daniel Marsh", "Your son"], ["Sian Marsh", "Your sister"]]);
  assert.ok(["Poppy Marsh", "Ada Berg", "Leo Marsh"].every((name) => all.some((one) => one.name === name && !one.ready)));
  assert.ok(!all.some((one) => ["Grace Adeyemi", "Tomas Berg", "Martin Marsh"].includes(one.name)));
  assert.throws(() => carriedOn(docs, { heir: all.find((one) => one.name === "Poppy Marsh").key }), /18/);
  assert.throws(() => carriedOn(docs, { heir: "nobody" }));
});

test("what he owned and led goes on, what was his alone does not", () => {
  const { world: now, game, colors, chats } = by("Elin Marsh", "handed");
  assert.equal(game.country, "Elin Marsh"); assert.equal(game.gameDate, DATE); assert.ok(colors["Elin Marsh"]); assert.equal(chats.length, 0);
  assert.equal(fortuneOf(now, "Elin Marsh"), 5002000); assert.equal(now.character.cash, 150);
  assert.deepEqual(now.character.possessions.map((one) => one.name), ["House in Bath", "Mask"]); assert.ok(!now.character.possessions.some((one) => one.heldBy));
  assert.deepEqual(now.character.businesses[0].directors.map((one) => [one.name, one.role]), [["him", "CEO"]]);
  assert.equal(now.character.powers.length + now.character.identities.length, 0); assert.equal(now.character.born, "2019-05-02"); assert.equal(now.character.jobs[0].role, "architect");
  assert.equal(now.person.values.charm, 25); assert.equal(now.groups["Elin Marsh"].kind, "person"); assert.ok(!now.groups[ME]); assert.ok(now.ownerCodes.includes("Elin Marsh") && !now.ownerCodes.includes(ME));
  const jo = now.circle.people.find((one) => one.name === "Jo Park"); assert.equal(jo.group, "circle"); assert.equal(jo.title, "Head of security");
  const { kept } = now.succession.before[0]; assert.equal(kept.character.powers[0].name, "Teleportation"); assert.equal(kept.household.brides[0].name, "Grace Adeyemi"); assert.equal(kept.chats.length, 1);
  assert.equal(now.household.lovers.length + now.household.brides.length, 0);
  assert.equal(JSON.stringify(docs), frozen, "what it was given is left as it was, for Undo");
});

test("the tree stands around the heir, with the old one on it", () => {
  for (const how of ["handed", "died"]) {
    const { world: now } = by("Elin Marsh", how), tree = familyOf(now, DATE, "Elin Marsh"), is = (name) => isToYou(tree, tree.key(name)), rowan = tree.people.get(tree.key(ME));
    assert.deepEqual([ME, "Hana Sato", "Daniel Marsh", "Poppy Marsh", "Ada Berg", "Tomas Berg"].map(is), ["Your father", "Your mother", "Your brother", "Your sister", "Your daughter", "Your boyfriend"]);
    assert.equal(rowan.dead, how === "died"); assert.deepEqual(parentsIn(tree, rowan.key).map((key) => tree.people.get(key).name).sort(), ["Lorraine Marsh", "Martin Marsh"]);
    assert.equal(childrenIn(tree, YOU).length, 1); assert.equal([...tree.people.values()].filter((one) => one.coming).length, 1);
  }
});

test("everybody of the family stays family: no scene with any of them", () => {
  for (const name of ["Elin Marsh", "Daniel Marsh", "Sian Marsh"]) for (const how of ["handed", "died"]) {
    const { world: now } = by(name, how);
    for (const other of [ME, "Grace Adeyemi", "Hana Sato", "Sian Marsh", "Daniel Marsh", "Elin Marsh", "Poppy Marsh", "Ada Berg", "Leo Marsh", "Lorraine Marsh", "Martin Marsh", "Bea Marsh"]) {
      if (other === name || (name === "Sian Marsh" && ["Hana Sato"].includes(other))) continue;
      if (other === "Hana Sato" && name === "Daniel Marsh") continue;
      const gate = sceneGate(now, [other], { date: DATE }); assert.ok(!gate.ok && !gate.needsAge.length, `${name} with ${other}: ${JSON.stringify(gate)}`);
    }
    assert.equal(ageSaid(now, "Poppy Marsh", { date: DATE }), "under"); assert.equal(ageSaid(now, "Ada Berg", { date: DATE }), "under");
  }
});

test("nothing between the old one and the women he was with is on their cards", () => {
  const { world: now } = by("Daniel Marsh", "handed"), grace = now.circle.people.find((one) => one.name === "Grace Adeyemi"), mia = now.circle.people.find((one) => one.name === "Mia Torres");
  assert.equal(grace.notes, ""); assert.equal(grace.relationship, "His mother"); assert.equal(kinOf(grace), "blood"); assert.equal(grace.stage, "family"); assert.equal(mia.stage, "known"); assert.equal(now.household.profiles.length, 0);
});

test("what people are like goes with them", () => {
  const was = natureOf(world, "r:1", DATE), him = natureOf(world, YOU, DATE), { world: now } = by("Elin Marsh", "handed"), is = natureOf(now, YOU, DATE), old = natureOf(now, ME, DATE), n = (one) => Object.fromEntries(Object.entries(one.genes).map(([key, gene]) => [key, gene.n]));
  assert.deepEqual(n(is), n(was)); assert.deepEqual(is.life, was.life); assert.deepEqual(n(old), n(him)); assert.deepEqual(old.life, him.life);
});

test("the family lives on, and somebody can go on for the heir too", () => {
  const first = by("Elin Marsh", "died"), later = settleFamily(first.world, DATE, "2074-01-01", { player: "Elin Marsh" });
  const baby = later.household.family.find((one) => one.born === "2054-09-01"); assert.ok(baby?.name, "the child on the way is born and named");
  assert.ok(!later.household.chronicle.some((one) => /grand(?:son|daughter).*born to Daniel/.test(one.text)));
  const heir = heirsFor(later, "2074-01-01", "Elin Marsh").find((one) => one.name === "Ada Berg"); assert.ok(heir.ready);
  const second = carriedOn({ world: later, game: { country: "Elin Marsh", gameDate: "2074-01-01" }, colors: {} }, { heir: heir.key, how: "died" }).world, tree = familyOf(second, "2074-01-01", "Ada Berg");
  assert.equal(isToYou(tree, tree.key("Elin Marsh")), "Your mother"); assert.equal(second.succession.before.length, 2); assert.equal(fortuneOf(second, "Ada Berg"), 5002000);
  assert.equal(second.circle.people.find((one) => one.name === ME).relationship, "His grandfather");
});

test("nobody goes on while he is in space or the Earth is stopped", () => {
  assert.throws(() => carriedOn({ ...docs, world: { ...world, hisSpace: { age: { him: { at: "moon", left: "2053-12-01", due: "2053-12-04" } } } } }, { heir: "r:1" }), /space/);
});

test("the AI isn't told that the heir's brothers and sisters are grandchildren", () => {
  const said = (one) => skipHouseholdBlock(one.household, { leader: "x", date: DATE }), before = said(world), now = said(by("Elin Marsh", "handed").world);
  assert.match(before, /His grandchildren and those after them \(2\): Ada Berg/); assert.doesNotMatch(before, /Others of his family/);
  assert.match(now, /Others of his family \(3\): Daniel Marsh \(.*Poppy Marsh \(.*Leo Marsh \(/); assert.doesNotMatch(now, /grandchildren/);
});

test("what is owed goes on with the money", () => {
  const owing = { ...world, character: { ...world.character, debts: [{ id: "debt-1", of: "rent", to: "The landlord", sum: 500, since: "2053-12-01" }], taxOwed: 70 } };
  const { world: now } = carriedOn({ ...docs, world: owing }, { heir: heirsFor(world, DATE, ME)[0].key });
  assert.deepEqual(now.character.debts.map((row) => [row.of, row.sum]), [["rent", 500]]); assert.equal(now.character.taxOwed, 70);
});
