import test from "node:test";
import assert from "node:assert/strict";
import {
  advisorCircleBlock, applyCircleOps, fileCircleReply, fileCircleSkipLines, findPerson, keepsCircle, normalizeCircle,
  readCircleLines, skipCircleBlock, speakerCircleBlock, withPerson, withoutPerson,
} from "./circle.js";
import { describeRecordChanges } from "./recordChanges.js";

const roster = () => normalizeCircle({ people: [
  { name: "Ronin", title: "The Mind Melter", role: "psionic commander", species: "Psion", powers: "mind melting", loyalty: "Unshakable" },
  { name: "Storm", title: "The Weather", role: "psionic commander", powers: "weather" },
  { name: "Mia", group: "friend", role: "old friend" },
] });

test("a card is kept by its name, once, in its group, with a known status", () => {
  const c = normalizeCircle({ people: [{ name: "Ronin", status: "nonsense" }, { name: "ronin" }, { name: "Mia", group: "friend" }, { name: "" }] });
  assert.equal(c.people.length, 2);
  assert.equal(c.people[0].status, "active");
  assert.equal(c.people[0].group, "circle");
  assert.equal(c.people[1].group, "friend");
  assert.ok(c.people.every((p) => p.id));
  assert.equal(keepsCircle({ circle: c }), true);
  assert.equal(keepsCircle({}), false);
  assert.equal(findPerson(c, "RONIN").name, "Ronin");
  assert.equal(findPerson(c, "Ron"), null);
});

test("the Advisor's lines add, update with a deed, and remove, and leave the reply clean", () => {
  const world = { circle: roster() };
  const reply = [
    "Caster rides out at dawn.",
    "[CIRCLE] add | name: Caster | title: The Blade of Conquest | role: psionic commander",
    "[CIRCLE] update | name: Storm | where: over the Siberian front | status: wounded | deed: broke the siege at Omsk",
    "- [CIRCLE] remove | name: Mia",
  ].join("\n");
  const filed = fileCircleReply(world, reply, { date: "2016-03-01" });
  assert.equal(filed.reply, "Caster rides out at dawn.");
  assert.equal(filed.changed, true);
  const c = filed.world.circle;
  assert.equal(findPerson(c, "Caster").title, "The Blade of Conquest");
  const storm = findPerson(c, "Storm");
  assert.equal(storm.where, "over the Siberian front");
  assert.equal(storm.status, "wounded");
  assert.deepEqual(storm.deeds, [{ date: "2016-03-01", text: "broke the siege at Omsk" }]);
  assert.equal(findPerson(c, "Mia"), null);
});

test("a time skip only moves those on the cards: their place, status and deeds", () => {
  const world = { circle: roster() };
  const filed = fileCircleSkipLines(world, [
    "item add | name: Rolex",
    "circle update | name: Ronin | where: Beijing | deed: turned a Politburo member | title: Lord of Lies",
    "circle update | name: Nobody | deed: appeared",
    "circle remove | name: Storm",
    "circle update | name: Storm | status: badly hurt",
  ], { date: "2016-04-01" });
  const c = filed.world.circle;
  const ronin = findPerson(c, "Ronin");
  assert.equal(ronin.where, "Beijing");
  assert.equal(ronin.title, "The Mind Melter");
  assert.equal(ronin.deeds.at(-1).text, "turned a Politburo member");
  assert.equal(findPerson(c, "Nobody"), null);
  assert.equal(findPerson(c, "Storm").status, "active");
  assert.equal(c.people.length, 3);
});

test("a time skip adds those its events name with an add line, three at most, and never twice", () => {
  const world = { circle: roster() };
  const filed = fileCircleSkipLines(world, [
    "circle add | name: Vex | group: circle | title: The Shadow | role: assassin | species: Elf | where: Moscow | loyalty: none",
    "circle add | name: Ronin | title: Someone Else",
    "circle add | name: Ana | group: friend | role: sculptor",
    "circle add | name: B",
    "circle add | name: C",
  ], { date: "2016-06-01" });
  const c = filed.world.circle;
  const vex = findPerson(c, "Vex");
  assert.equal(vex.title, "The Shadow");
  assert.equal(vex.where, "Moscow");
  assert.equal(vex.species, "Elf");
  assert.equal(vex.loyalty, "");
  assert.equal(findPerson(c, "Ronin").title, "The Mind Melter");
  assert.equal(findPerson(c, "Ana").group, "friend");
  assert.ok(findPerson(c, "B"));
  assert.equal(findPerson(c, "C"), null);
});

test("untagged lines are not the Advisor's, and tagged lines not the skip's", () => {
  assert.equal(readCircleLines("circle update | name: Ronin | deed: x", { tagged: true }).length, 0);
  assert.equal(readCircleLines("[CIRCLE] update | name: Ronin | deed: x", { tagged: false }).length, 0);
  assert.equal(readCircleLines("[CIRCLE] add Ronin | role: spy")[0].fields.name, "Ronin");
});

test("the panel's own edits keep the card's id", () => {
  const c = roster();
  const ronin = findPerson(c, "Ronin");
  const renamed = withPerson(c, { ...ronin, name: "Ronin the Grey" });
  assert.equal(renamed.people.find((p) => p.id === ronin.id).name, "Ronin the Grey");
  assert.equal(withoutPerson(renamed, ronin.id).people.length, 2);
});

test("what the AI is told: the cards, grouped, and how to change them", () => {
  const c = applyCircleOps(roster(), [{ op: "deed", fields: { name: "Ronin", deed: "read the envoy" } }], { date: "2016-01-02" }).circle;
  const advisor = advisorCircleBlock(c, { player: "New Republica" });
  assert.match(advisor, /Inner circle:\n- Ronin, The Mind Melter; psionic commander; species: Psion; powers: mind melting; loyalty: Unshakable \(lately: 2016-01-02 read the envoy\)/);
  assert.match(advisor, /Friends:\n- Mia; old friend/);
  assert.match(advisor, /\[CIRCLE\] <add\|update\|remove>/);
  const skip = skipCircleBlock(c, { player: "Zandar" });
  assert.match(skip, /circle update \| name: <name>/);
  assert.match(skipCircleBlock(normalizeCircle({})), /Nobody yet\./);
  assert.match(advisor, /RECRUIT > <name>/);
  assert.match(advisor, /without being asked/);
  assert.match(speakerCircleBlock(c, "mia"), /You are his friend/);
  assert.equal(speakerCircleBlock(c, "Velvet"), "");
});

test("the history of changes tells what changed on the cards", () => {
  const before = { circle: roster() };
  const after = fileCircleReply(before, "[CIRCLE] update | name: Storm | status: dead | deed: fell at Omsk\n[CIRCLE] add | name: Caster | group: friends", { date: "2016-05-01" }).world;
  const { notes, sections } = describeRecordChanges(before, after);
  assert.deepEqual(sections, ["circle"]);
  assert.ok(notes.includes("Friends: + Caster"));
  assert.ok(notes.includes("Storm: fell at Omsk"));
  assert.ok(notes.includes("Storm now dead"));
});

test("secret agents: their own column and deal, kept hidden in what the world is told", () => {
  const filed = fileCircleReply({ circle: roster() }, "[CIRCLE] add | name: The Senator's Aide | group: secret agent | role: aide to a senator | deal: leaks the votes, paid in favours", { date: "2016-07-01" });
  const c = filed.world.circle;
  const agent = findPerson(c, "The Senator's Aide");
  assert.equal(agent.group, "secret");
  assert.equal(agent.deal, "leaks the votes, paid in favours");
  const skip = skipCircleBlock(c, { player: "Zandar" });
  assert.match(skip, /Secret agents \(nobody else knows they work for him\):\n- The Senator's Aide; aide to a senator; the deal: leaks the votes/);
  assert.match(skip, /never credited to him or named as his, unless an event of this period exposes one/);
  assert.match(speakerCircleBlock(c, "The Senator's Aide"), /his secret agent: nobody else knows/);
  assert.match(advisorCircleBlock(c), /AGENT > <name>/);
  const exposed = fileCircleSkipLines({ circle: c }, ["circle update | name: The Senator's Aide | status: exposed | deed: caught copying the ledger"], { date: "2016-08-01" });
  assert.equal(findPerson(exposed.world.circle, "The Senator's Aide").status, "exposed");
  assert.equal(skipCircleBlock(roster()).includes("Secret agents:"), false);
  const { notes } = describeRecordChanges({ circle: roster() }, filed.world);
  assert.ok(notes.includes("Secret agents: + The Senator's Aide"));
});
