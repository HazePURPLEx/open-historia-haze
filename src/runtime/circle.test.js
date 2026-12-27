import test from "node:test";
import assert from "node:assert/strict";
import {
  advisorCircleBlock, applyCircleOps, fileCircleReply, fileCircleSkipLines, findPerson, keepsCircle, neverMet, normalizeCircle,
  readCircleLines, skipCircleBlock, speakerCircleBlock, withMetByPlans, withPerson, withoutPerson,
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

test("a time skip adds those its events name with an add line, as many as there are, and never twice", () => {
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
  assert.ok(findPerson(c, "C"));
});

// Four people his month had him meet were under "Haven't met" and couldn't be texted (BUGS.md B-479): the line has no word for it.
test("somebody a time skip adds to the People has been met; one who works for him keeps no such word", () => {
  const filed = fileCircleSkipLines({ circle: roster() }, [
    "circle add | name: Dana Okoro | group: people | role: runs the fair | where: Hackney | standing: warm",
    "circle add | name: Ruth Imber | group: friend | role: owns a workshop",
    "circle add | name: Vex | group: circle | role: assassin",
  ], { player: "Aldric", date: "2014-06-10" });
  const c = normalizeCircle(filed.world.circle);
  assert.equal(findPerson(c, "Dana Okoro").stage, "met");
  assert.equal(findPerson(c, "Ruth Imber").stage, "friend");
  assert.equal(findPerson(c, "Vex").stage || "", "");
});

// A skip that tags its line as the Advisor does is read too (review, 2026-12-10: it was dropped).
test("untagged lines are not the Advisor's, and the skip's are read tagged or not", () => {
  assert.equal(readCircleLines("circle update | name: Ronin | deed: x", { tagged: true }).length, 0);
  assert.equal(readCircleLines("[CIRCLE] update | name: Ronin | deed: x", { tagged: false }).length, 1);
  assert.equal(readCircleLines("- **[CIRCLE]** update | name: Ronin | deed: x", { tagged: false })[0].fields.deed, "x");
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

// "do the people who work as agents actually impact events?" (HazePURPLEx, 2026-12-10).
import { atWork, peopleAtWork, settleCircleWork } from "./circle.js";
import { buildPlayerFocusDirective, collectPlayerMaterial } from "../Game/AI/playerFocus.js";
import { withRecordChange } from "./recordChanges.js";
import { readFileSync } from "node:fs";

const CREW = { people: [
  { name: "Storm", where: "Siberian front", orders: "hold the line" },
  { name: "Whisper", group: "secret", where: "in the Kremlin", deal: "gold for secrets" },
  { name: "Ana", group: "friend", where: "Paris" },
  { name: "Kade", group: "friend", orders: "keep an ear out in the Senate" },
  { name: "Old Tom", where: "Rome", status: "dead" },
  { name: "Idle" },
] };

test("those at work: given an assignment or orders, able to act; a friend only with orders", () => {
  assert.deepEqual(peopleAtWork(CREW).map((p) => p.name), ["Storm", "Whisper", "Kade"]);
  assert.equal(atWork(null), false);
});

test("a time skip is told each one at work owes an outcome, the quiet ones first", () => {
  const block = skipCircleBlock({ people: [...CREW.people, { name: "Raven", where: "Tokyo", quiet: "2016-01-01" }] }, { player: "Zandar" });
  assert.match(block, /AT WORK THIS PERIOD/);
  const work = block.split("AT WORK THIS PERIOD")[1];
  assert.ok(work.indexOf("- Raven") < work.indexOf("- Storm"), work);
  assert.match(work, /- Raven: usual work: Tokyo \(NOTHING CAME OF THEM LAST PERIOD/);
  assert.match(work, /- Whisper \(secret: their circle update line is the only way the game knows what they did\): usual work: in the Kremlin/);
  assert.doesNotMatch(work, /- Old Tom|- Ana|- Idle/);
});

test("after a skip, one left without a word is marked quiet; a line or (not secret) an event naming them is a word", () => {
  const done = settleCircleWork(CREW, {
    lines: ["item add | name: Rolex"],
    events: [{ title: "Whisper of war in Moscow", description: "Kade's ally in the Senate stalls the bill" }],
    date: "2016-02-01",
  });
  // Kade is named by an event; Whisper is a secret agent, whose work never names them, so only a line counts.
  assert.deepEqual(done.heard, ["Kade"]);
  assert.deepEqual(done.quiet, ["Storm", "Whisper"]);
  const card = (c, name) => c.people.find((p) => p.name === name);
  assert.equal(card(done.circle, "Storm").quiet, "2016-02-01");
  // The next period hears from them: unmarked.
  const next = settleCircleWork(done.circle, { lines: ["circle update | name: storm | deed: broke the siege", "circle update | name: Whisper | deed: leaked the files"], date: "2016-03-01" });
  assert.deepEqual(next.quiet, ["Kade"]);
  assert.equal(card(next.circle, "Storm").quiet, "");
  // The Advisor sending one somewhere new unmarks them too.
  const sent = applyCircleOps(done.circle, readCircleLines("[CIRCLE] update | name: Storm | where: Omsk")).circle;
  assert.equal(card(sent, "Storm").quiet, "");
  // A word "storm" in an event is not Storm.
  assert.deepEqual(settleCircleWork({ people: [CREW.people[0]] }, { events: [{ title: "A storm hits Omsk" }], date: "2016-02-01" }).quiet, ["Storm"]);
});

test("the quiet show in the history of changes, the Advisor's view and the player focus", () => {
  const world = { circle: CREW };
  const done = settleCircleWork(CREW, { date: "2016-02-01" });
  const changed = withRecordChange(world, { ...world, circle: done.circle }, { id: "x", source: "Time skip", undoable: false });
  assert.ok(changed.recordChanges.at(-1).notes.includes("No word from Storm this period"), changed.recordChanges.at(-1).notes.join("; "));
  assert.ok(!changed.recordChanges.at(-1).notes.some((note) => /Storm updated/.test(note)));
  assert.match(advisorCircleBlock(done.circle), /Storm[^\n]*no word from them in the time skip to 2016-02-01/);
  assert.match(advisorCircleBlock(done.circle), /carried out in the next time skip's events/);
  const material = collectPlayerMaterial({ people: peopleAtWork(CREW) });
  assert.deepEqual(material.map((item) => item.label), ["Storm: Siberian front; hold the line", "Kade: keep an ear out in the Senate"]);
  assert.match(buildPlayerFocusDirective({ material }), /His people at work: Storm/);
});

test("wired in: a skip's material and its settling", () => {
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /people: peopleAtWork\(bundle\?\.world\?\.circle\)/);
  assert.match(gameplay, /settleCircleWork\(worldWithImpacts\.circle, \{ before: circleBefore/);
});

// "General Storm" is Storm: his title aside, he is found, and no second card made (review, 2026-12-10).
test("an update for a name the cards do not have makes no second card", () => {
  const done = applyCircleOps(CREW, readCircleLines("[CIRCLE] update | name: General Storm | where: Omsk\n[CIRCLE] add | name: Raven | group: agent | deal: x\n[CIRCLE] update | name: Gen. Nobody | where: x"));
  assert.deepEqual(done.circle.people.map((p) => p.name), ["Storm", "Whisper", "Ana", "Kade", "Old Tom", "Idle", "Raven"]);
  assert.equal(done.circle.people[0].where, "Omsk");
  assert.ok(done.notes.some((note) => /Gen\. Nobody: not on the cards/.test(note)));
  assert.equal(applyCircleOps(CREW, readCircleLines("[CIRCLE] update | name: Nobody | where: x")).changed, false);
});

// "This doesn't seem to work with gov or secret agents" (HazePURPLEx, 2026-12-10).
test("heard by the surname the news uses, or by sitting in a named institution; a secret agent by its line alone", async () => {
  const { settleCircleWork } = await import("./circle.js");
  const { institutionsNamedIn } = await import("./government.js");
  const circle = { people: [
    { name: "Elon Musk", group: "circle", where: "Antelope Valley", orders: "the space programme" },
    { name: "Warren Buffett", group: "circle", where: "the Treasury", orders: "the budget" },
    { name: "Bill Gates", group: "circle", where: "Pasadena", orders: "the clinics" },
    { name: "Nadia Rhee", group: "secret", where: "New Moscow", orders: "turn the Duma's budget chair" },
  ] };
  const government = { institutions: [{ name: "The Treasury of New Republica", kind: "treasury", head: "Warren Buffett" }] };
  const events = [
    { title: "First Plasma", description: "Musk's energy directorate struck first plasma. The Treasury reported a surplus. The Barrier's gates stayed shut.", playerRelated: true },
    { title: "The Duma's budget chair resigns", description: "No one knows why." },
  ];
  const settled = settleCircleWork(circle, { events, date: "2016-02-25", polity: "New Republica", institutions: institutionsNamedIn(government, events, { polity: "New Republica" }) });
  assert.deepEqual(settled.heard, ["Elon Musk", "Warren Buffett"]);
  assert.deepEqual(settled.quiet, ["Bill Gates", "Nadia Rhee"]);
  const lined = settleCircleWork(circle, { events, date: "2016-02-25", lines: ["circle update | name: Nadia Rhee | deed: turned the budget chair"] });
  assert.ok(lined.heard.includes("Nadia Rhee"));
  const { skipCircleBlock } = await import("./circle.js");
  assert.match(skipCircleBlock(circle, { player: "Zandar" }), /Nadia Rhee \(secret: their circle update line is the only way the game knows what they did\)[\s\S]*Write a circle update line with a deed for every one listed here, in characterUpdates/);
});

// Review, 2026-12-10: names with titles or emphasis, the words for a status or a group, BC dates, and the panel's rename.
test("a person is found without their title or emphasis, or by their words when only one has them", async () => {
  const { settleCircleWork } = await import("./circle.js");
  const c = normalizeCircle({ people: [{ name: "Storm" }, { name: "Ronin" }, { name: "Elon Musk" }, { name: "John Smith" }, { name: "John Doe" }] });
  assert.equal(findPerson(c, "General Storm").name, "Storm");
  assert.equal(findPerson(c, "Agent Ronin").name, "Ronin");
  assert.equal(findPerson(c, "**Ronin**").name, "Ronin");
  assert.equal(findPerson(c, "Musk").name, "Elon Musk");
  assert.equal(findPerson(c, "John"), null);
  const done = applyCircleOps(c, readCircleLines("[CIRCLE] update | name: **Ronin** | status: dead (executed)\n[CIRCLE] add: Caster | group: spy\n[CIRCLE] update | name: Storm | status: KIA | deed: fell", {}), { date: "-0218-03-01" });
  assert.equal(findPerson(done.circle, "Ronin").status, "dead");
  assert.equal(findPerson(done.circle, "Caster").group, "secret");
  assert.deepEqual(findPerson(done.circle, "Storm").deeds, [{ date: "-0218-03-01", text: "fell" }]);
  // An add of a new name close to one there makes its own card.
  assert.equal(applyCircleOps(c, readCircleLines("[CIRCLE] add | name: Storm Junior")).circle.people.length, 6);
  // The skip's line with a title is heard; a short one-word name in lower case is not.
  const work = { people: [{ name: "Storm", where: "the front" }, { name: "Sable Grey", where: "Rome" }] };
  const settled = settleCircleWork(work, { lines: ["circle update | name: General Storm | deed: held"], events: [{ title: "a storm hits", description: "SABLE GREY seen in Rome" }], date: "-0218-03-01" });
  assert.deepEqual([settled.heard, settled.quiet], [["Storm", "Sable Grey"], []]);
  const quiet = settleCircleWork(work, { lines: [], events: [{ title: "a storm hits" }], date: "-0218-03-01" });
  assert.deepEqual(quiet.quiet, ["Storm", "Sable Grey"]);
  assert.equal(findPerson(quiet.circle, "Storm").quiet, "-0218-03-01");
});

test("the panel cannot rename a card onto another's name", async () => {
  const { nameTaken } = await import("./circle.js");
  const c = roster();
  const ronin = findPerson(c, "Ronin");
  assert.equal(nameTaken(c, { ...ronin, name: "storm" }), true);
  assert.deepEqual(withPerson(c, { ...ronin, name: "Storm" }), c);
  assert.equal(findPerson(withPerson(c, { ...ronin, title: "Grey" }), "Ronin").title, "Grey");
});

test("orders come first in a skip, fall due after a period with no result, and a skip may end them", async () => {
  const { normalizeCircle, settleCircleWork, skipCircleBlock, fileCircleSkipLines, withPerson } = await import("./circle.js");
  const before = normalizeCircle({ people: [{ name: "Marta Ruiz", group: "secret", where: "Buenos Aires", orders: "Find the leak in the ministry", status: "active" }] });
  const first = skipCircleBlock(before, { player: "Zed" });
  assert.match(first, /Their ORDERS come first/);
  assert.match(first, /Marta Ruiz \(secret[^\n]*\): ORDERS: Find the leak in the ministry; usual work: Buenos Aires/);
  assert.doesNotMatch(first, /ORDERS \(DUE/);
  // A period that wrote only her usual work: the orders stood a period with no result.
  const settled = settleCircleWork(before, { before, lines: ["circle update | name: Marta Ruiz | deed: monitored the opposition"], date: "2026-01-08" });
  assert.equal(settled.circle.people[0].ordersPeriods, 1);
  assert.match(skipCircleBlock(settled.circle, { player: "Zed" }), /ORDERS \(DUE: standing 1 period with no result\)/);
  // The skip ends them.
  const ended = fileCircleSkipLines({ circle: settled.circle }, ["circle update | name: Marta Ruiz | deed: found the leak | orders: done"], { date: "2026-01-15" });
  assert.equal(normalizeCircle(ended.world.circle).people[0].orders, "");
  assert.equal(normalizeCircle(ended.world.circle).people[0].ordersPeriods, 0);
  // But never gives new ones.
  const given = fileCircleSkipLines({ circle: settled.circle }, ["circle update | name: Marta Ruiz | orders: kill everyone"], { date: "2026-01-15" });
  assert.equal(normalizeCircle(given.world.circle).people[0].orders, "Find the leak in the ministry");
  // New orders from him start the count again.
  assert.equal(withPerson(settled.circle, { ...settled.circle.people[0], orders: "Watch the embassy" }).people[0].ordersPeriods, 0);
});

test("a skip is told that what his people and institutions achieve moves his stats, the scenario's own included", async () => {
  const { skipCircleBlock, normalizeCircle } = await import("./circle.js");
  const { skipGovernmentBlock } = await import("./government.js");
  const circle = normalizeCircle({ people: [{ name: "Marta Ruiz", group: "secret", orders: "Find the leak", status: "active" }] });
  assert.match(skipCircleBlock(circle, { player: "Zed" }), /WHAT IT MOVES: a real result of their work[^\n]*the scenario's own included/);
  const government = skipGovernmentBlock({ institutions: [{ name: "Central Bank", kind: "agency", status: "active", powers: "sets interest rates" }] }, { player: "Argentina" });
  if (government) assert.match(government, /WHAT IT MOVES: a real result of an institution's work/);
});

test("his family are not on a job: where they live is not an assignment, unless he gives them orders", () => {
  const mum = { name: "Alice", group: "circle", title: "Mother", status: "active", where: "the family flat in Walthamstow" };
  const general = { name: "Storm", group: "circle", title: "General", status: "active", where: "the northern front" };
  assert.equal(atWork(mum), false);
  assert.equal(atWork({ ...mum, title: "", role: "his dad" }), false);
  assert.equal(atWork({ ...mum, orders: "keep an eye on the neighbours" }), true);
  assert.equal(atWork(general), true);
  assert.equal(atWork({ ...general, title: "Grandmaster" }), true);
  const { quiet } = settleCircleWork({ people: [mum, general] }, { lines: [], events: [], date: "2016-01-08" });
  assert.deepEqual(quiet, ["Storm"]);
});

test("People: everyone else in his life, with how they get on with him, never at work", async () => {
  const { atWork, peopleAtWork, STANDINGS } = await import("./circle.js");
  const filed = fileCircleReply({ circle: roster() }, "[CIRCLE] add | name: Mr Hale | group: people | role: maths teacher at Westbrook Academy | where: Westbrook Academy | standing: cold | feels: thinks he is lazy since the missed coursework", { date: "2016-09-05" });
  const c = filed.world.circle;
  const hale = findPerson(c, "Mr Hale");
  assert.equal(hale.group, "people");
  assert.equal(hale.standing, "cold");
  assert.ok(STANDINGS.includes(hale.standing));
  assert.equal(hale.lastSeen, "2016-09-05");
  assert.equal(atWork(hale), false);
  assert.equal(peopleAtWork(c).some((p) => p.name === "Mr Hale"), false);
  // A skip moves the standing with events, and the card says when they were last seen.
  const after = fileCircleSkipLines({ circle: c }, ["circle update | name: Mr Hale | standing: warm | feels: impressed by his exam | deed: kept him back to praise the exam"], { date: "2016-10-01" });
  const warm = findPerson(after.world.circle, "Mr Hale");
  assert.equal(warm.standing, "warm");
  assert.equal(warm.feels, "impressed by his exam");
  assert.equal(warm.lastSeen, "2016-10-01");
  const skip = skipCircleBlock(after.world.circle, { player: "Sam" });
  assert.match(skip, /People in his life \(not his to command/);
  assert.match(skip, /- Mr Hale; maths teacher at Westbrook Academy; he knows them from: Westbrook Academy; gets on with him: WARM \(impressed by his exam\); last seen 2016-10-01/);
  assert.match(skip, /standing: <hostile, cold, neutral, warm or close>/);
  assert.doesNotMatch(skip, /AT WORK THIS PERIOD:[\s\S]*Mr Hale/);
  assert.match(speakerCircleBlock(after.world.circle, "Mr Hale"), /You are someone in his life: maths teacher at Westbrook Academy, not his to command/);
  assert.match(advisorCircleBlock(after.world.circle), /PERSON > <name>, <who they are>/);
  const { notes } = describeRecordChanges({ circle: roster() }, filed.world);
  assert.ok(notes.includes("People: + Mr Hale"));
});

test("a standing said in the AI's own words is read as the nearest one", () => {
  const c = fileCircleReply({ circle: roster() }, "[CIRCLE] add | name: Dana | group: person | standing: friendly\n[CIRCLE] add | name: Rex | group: people | standing: hates him", { date: "2016-01-02" }).world.circle;
  assert.equal(findPerson(c, "Dana").standing, "warm");
  assert.equal(findPerson(c, "Rex").standing, "hostile");
});

test("a card's role too long to fit is cut at a clause or a word, never mid-word", () => {
  const circle = normalizeCircle({ people: [{ name: "Ines Duarte", group: "people", role: `Third-year Medical Sciences at Pembroke; high hurdles for Oxford University Athletic Club, ${"and the relay ".repeat(12)}` }] });
  assert.equal(circle.people[0].role, "Third-year Medical Sciences at Pembroke; high hurdles for Oxford University Athletic Club");
  assert.equal(normalizeCircle(circle).people[0].role, circle.people[0].role);
});

test("a skip's line about somebody dead isn't filed on them, unless it brings them back", () => {
  const dead = { people: [{ id: "tom", name: "Tom Ashby", group: "people", status: "dead", feels: "proud of you", deeds: [] }] };
  for (const line of ["circle update | name: Tom Ashby | feels: happy", "circle update | name: Tom Ashby | where: at his desk | deed: finished the loader", "circle update | name: Tom Ashby | status: dead | feels: at peace"]) {
    const filed = fileCircleSkipLines({ circle: dead }, [line], { date: "2016-05-01" });
    assert.equal(filed.changed, false, line);
    assert.match(filed.notes[0], /Tom Ashby is dead/);
  }
  assert.equal(fileCircleSkipLines({ circle: dead }, ["circle update | name: Tom Ashby | status: active | feels: grateful"], { date: "2016-05-01" }).world.circle.people[0].status, "active");
  // The skip that has him die may still say how.
  const alive = { people: [{ ...dead.people[0], status: "active" }] };
  const died = fileCircleSkipLines({ circle: alive }, ["circle update | name: Tom Ashby | status: dead", "circle deed | name: Tom Ashby | deed: died getting the others out"], { date: "2016-05-01" }).world.circle.people[0];
  assert.deepEqual([died.status, died.deeds.at(-1).text], ["dead", "died getting the others out"]);
});

// Ages that go down with a person (the owner's yes, 2026-12-27), and B-518.
test("an age is filed with somebody new, and no line changes one that is there", () => {
  const date = "2026-03-01", file = (world, line, how = fileCircleReply) => how(world, how === fileCircleReply ? line : [line.replace("[CIRCLE] ", "circle ")], { date });
  const born = (result, name) => result.world.circle.people.find((person) => person.name === name).born;
  const card = (person) => ({ circle: { people: [{ id: "a", name: "Ada Cole", group: "people", ...person }] } });
  for (const how of [fileCircleReply, fileCircleSkipLines]) {
    assert.equal(born(file({}, "[CIRCLE] add | name: Ada Cole | group: people | age: 34", how), "Ada Cole"), "1992");
    assert.equal(born(file({}, "[CIRCLE] add | name: Ada Cole | group: people | age: 15", how), "Ada Cole"), "2011", "a true age, whatever it is");
    assert.equal(born(file({}, "[CIRCLE] add | name: Ada Cole | group: people", how), "Ada Cole"), "", "not known: the game asks");
    assert.equal(born(file(card({}), "[CIRCLE] update | name: Ada Cole | feels: glad | age: 34", how), "Ada Cole"), "1992", "a gap is filled");
    for (const line of ["age: 24", "born: 1999", "born: 1999-04-01"]) assert.equal(born(file(card({ born: "2011" }), `[CIRCLE] update | name: Ada Cole | feels: glad | ${line}`, how), "Ada Cole"), "2011", line);
    // His own records had her under 18, on no card yet: the line doesn't make her older.
    assert.equal(born(file({ ...card({}), household: { lovers: [{ name: "Ada Cole", age: "16" }] } }, "[CIRCLE] update | name: Ada Cole | feels: glad | age: 24", how), "Ada Cole"), "2010");
  }
  assert.match(file(card({ born: "2011" }), "[CIRCLE] update | name: Ada Cole | age: 24").notes.join(), /changed there/);
  assert.doesNotMatch(file(card({ born: "2011" }), "[CIRCLE] update | name: Ada Cole | age: 15").notes.join(), /changed there/, "said again: nothing to say of it");
  assert.match(advisorCircleBlock({}, {}), /Their age goes on the add line, always/);
  assert.match(skipCircleBlock({}, {}), /age: <their true age in years, whatever it is; where only that is plain, grown: <adult or child> instead; neither where it isn't clear>/);
});

// Seen by a plan of his own, played out in a skip that wrote no word of her card (BUGS.md B-543).
test("whoever he saw by a plan of his own has been met; one missed, or whose card already says, stays as it is", () => {
  const world = (status) => ({ circle: { people: [{ id: "a", name: "Hana Vey", group: "people" }, { id: "b", name: "Tom Rusk", group: "people", stage: "talking" }, { id: "c", name: "Ida Moss", group: "people", met: "at school" }] },
    schedule: { plans: [{ id: "p", what: "See Hana Vey", with: "Hana Vey", date: "2016-01-05", status }, { id: "q", what: "Dinner", where: "Lokal", with: "Tom Rusk and Ida Moss", date: "2016-01-06", status }] } });
  const [hana, tom, ida] = withMetByPlans(world("planned"), world("done")).circle.people;
  assert.deepEqual([hana.stage, hana.lastSeen, neverMet(hana)], ["met", "2016-01-05", false]);
  assert.deepEqual([tom.stage, tom.met, neverMet(tom)], ["talking", "Dinner, Lokal", false]);
  assert.equal(ida.met, "at school");
  for (const status of ["planned", "missed"]) { const after = world(status); assert.equal(withMetByPlans(world("planned"), after), after); }
});
