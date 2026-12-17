import test from "node:test";
import assert from "node:assert/strict";
import { conquestsOf, doubleLifeOf, fileFormsReply, fileFormsSkipLines, FORMS_GRAMMAR, formsBlock, herFormsBlock, rosterOf, settleCults } from "./threeForms.js";
import { normalizeHousehold, readHouseholdLines, applyOps } from "./household.js";
import { skillWord } from "./threeFormsRecords.js";
import { devotionWord } from "./devotion.js";

const date = "2016-03-01";
const world = (household = {}) => ({
  character: { born: "1997-03-19" },
  circle: { people: [{ name: "Daisy Holt", born: "1993" }, { name: "Ida Lane", born: "1990-02-02" }, { name: "Kim Young", born: "2000-01-01" }, { name: "Nobody Known" }] },
  household: normalizeHousehold(household),
});
const him = { ...world(), character: { born: "1997-03-19" } };

test("the Advisor's lines of all three forms are filed and taken out of the reply; her answer is the status", () => {
  const said = fileFormsReply(him, [
    "She laughs, and does it.",
    "[LEDGER] order add | name: Daisy Holt | what: \"Wear the red dress tonight\" | status: done | said: You owe me dinner",
    "**[LEDGER] photo | name: Daisy Holt | shot: The Claim | status: done | place: His room**",
    "[LEDGER] photo | name: Ida Lane | shot: nude | status: refused | said: Not a chance",
    "[LEDGER] training | name: Daisy Holt | skill: deep",
    "[LEDGER] training | name: Daisy Holt | skill: deep throat | times: +2",
    "[LEDGER] trying | name: Ida Lane | status: yes",
    "[LEDGER] says | name: Ida Lane | what: You're the only one",
    "[LEDGER] piercing | name: Daisy Holt | what: nipples | status: asked",
    "[LEDGER] tattoo | name: Daisy Holt | what: a small crown | where: left hip | status: agreed",
    "[LEDGER] order | name: Kim Young | what: Anything | status: done",
    "[LEDGER] order | name: Nobody Known | what: Anything | status: done",
    "[LEDGER] rival add | name: Ray | status: at war",
  ].join("\n"), { date });
  assert.equal(said.reply, "She laughs, and does it.\n[LEDGER] rival add | name: Ray | status: at war", "the Blood Roll's are its own ledger's");
  const forms = said.world.household.forms;
  const of = (name, kind) => forms.filter((entry) => entry.name === name && entry.kind === kind);
  assert.deepEqual(of("Daisy Holt", "order").map(({ what, status, said: words }) => [what, status, words]), [["Wear the red dress tonight", "done", "You owe me dinner"]]);
  assert.deepEqual(of("Daisy Holt", "photo").map(({ what, status, place }) => [what, status, place]), [["claim", "taken", "His room"]]);
  assert.equal(of("Ida Lane", "photo")[0].status, "refused");
  assert.equal(of("Daisy Holt", "training")[0].skills.deep, 3);
  assert.equal(skillWord(3), "good");
  assert.equal(of("Ida Lane", "trying")[0].status, "trying");
  assert.equal(of("Daisy Holt", "tattoo")[0].what, "a small crown, left hip");
  assert.equal(of("Kim Young", "order").length + of("Nobody Known", "order").length, 0, "under 18, or of no known age: never kept");
  assert.ok(said.notes.some((note) => /Kim Young: not kept \(kim young is under 18\)/i.test(note)));
  // The same photo again is that photo; a skip moves what is there and adds nothing.
  const again = fileFormsReply(said.world, "[LEDGER] photo | name: Daisy Holt | shot: claim | status: refused", { date });
  assert.equal(again.world.household.forms.filter((entry) => entry.kind === "photo" && entry.name === "Daisy Holt").length, 1);
  const skipped = fileFormsSkipLines(said.world, ["piercing update | name: Daisy Holt | what: nipples | status: done | said: Ow", "order add | name: Ida Lane | what: new | status: done", "tattoo update | name: Daisy Holt | status: done"], { date: "2016-03-08" });
  const after = skipped.world.household.forms;
  assert.deepEqual(after.filter((entry) => entry.kind === "piercing").map(({ status, date: day }) => [status, day]), [["done", "2016-03-08"]]);
  assert.equal(after.filter((entry) => entry.kind === "order" && entry.name === "Ida Lane").length, 0);
  assert.equal(after.find((entry) => entry.kind === "tattoo").status, "done");
});

test("the ledgers work out his conquests, the roster and what the Paragon does after what he says", () => {
  const w = world({
    lovers: [{ name: "Daisy Holt", firstNight: "2016-01-04" }, { name: "Ida Lane", firstNight: "2016-02-01" }],
    log: { columns: ["oral"], rows: [{ name: "Daisy Holt", times: 4, counts: { oral: 2 }, lastNight: "2016-02-20" }, { name: "Ida Lane", times: 1, counts: {}, lastNight: "2016-02-01" }],
      nights: [{ name: "Daisy Holt", date: "2016-01-04", report: "a" }, { name: "Ida Lane", date: "2016-02-01", report: "b" }, { name: "Daisy Holt", date: "2016-02-10", report: "c" }, { name: "Daisy Holt", date: "2016-02-20", report: "d" }] },
    pregnancies: [{ mother: "Ida Lane", kind: "lover", due: "2016-11-01" }], children: [{ name: "Leo", mother: "Mia Roe", born: "2016-01-01" }],
    forms: [{ kind: "says", name: "Ida Lane", what: "You're the only one", date: "2016-02-01" }, { kind: "trying", name: "Daisy Holt", status: "trying", date: "2016-02-01" }, { kind: "photo", what: "nude", name: "Daisy Holt", status: "taken" }],
  });
  assert.deepEqual(conquestsOf(w).map(({ name, nights, photos }) => [name, nights, photos]), [["Daisy Holt", 3, ["nude"]], ["Ida Lane", 1, []]]);
  assert.deepEqual(doubleLifeOf(w)[0].since, [{ name: "Daisy Holt", nights: 2 }]);
  assert.deepEqual(rosterOf(w).map(({ name, trying, pregnancy, children }) => [name, Boolean(trying), Boolean(pregnancy), children.length]), [["Daisy Holt", true, false, 0], ["Ida Lane", false, true, 0], ["Mia Roe", false, false, 1]]);
  const told = formsBlock(w);
  assert.match(told, /Ida Lane: he told her "You're the only one" \(2016-02-01\); since then with Daisy Holt \(2\), which she does not know/);
  assert.doesNotMatch(herFormsBlock(w, "Ida Lane"), /Daisy/, "her own side never tells on him");
  assert.match(FORMS_GRAMMAR, /none ever leaks/);
});

test("his cults' members go by how he treats them, and one with nothing left walks out", () => {
  const cult = { name: "The Ninth House", head: "Zandar Zandarian", secret: true, members: [{ name: "Daisy Holt", joined: "2015-10-01", devotion: 50 }, { name: "Ida Lane", joined: "2015-10-01", devotion: 2 }, { name: "Mia Roe", joined: "2016-02-25" }] };
  const w = world({ cults: [cult], log: { columns: [], rows: [{ name: "Daisy Holt", times: 1, lastNight: "2016-02-20" }], nights: [{ name: "Daisy Holt", date: "2016-02-20", report: "a" }] } });
  const done = settleCults(w, "2016-02-01", date);
  const members = done.world.household.cults[0].members;
  assert.deepEqual(members.map(({ name, devotion }) => [name, devotion]), [["Daisy Holt", 54], ["Mia Roe", 50]]);
  assert.match(done.notes[0], /Ida Lane walked out of The Ninth House \(nothing from him in 152 days\)/);
  assert.match(done.world.household.chronicle.at(-1).text, /walked out/);
  assert.equal(done.world.household.cults[0].voice, "architect");
  assert.match(formsBlock(done.world), /Daisy Holt, The Ninth House: unsure \(54\/100\)/);
  assert.equal(formsBlock(done.world, { skip: true }), "", "a secret cult is never told to a time skip");
  // The Advisor's line moves it, and she may turn on it.
  const moved = applyOps(done.world.household, readHouseholdLines("[HOUSEHOLD] member update | cult: The Ninth House | name: Daisy Holt | devotion: +25\n[HOUSEHOLD] member update | name: Mia Roe | betrayed: yes"), { date });
  assert.deepEqual(moved.household.cults[0].members.map((member) => [member.devotion, Boolean(member.betrayed)]), [[79, false], [50, true]]);
  assert.equal(devotionWord(79), "devoted");
  assert.ok(moved.notes.includes("Mia Roe has turned on The Ninth House"));
  const skipped = fileFormsSkipLines({ ...w, household: moved.household }, ["member update | cult: The Ninth House | name: Daisy Holt | devotion: -10 | why: he forgot her"], { date });
  assert.equal(skipped.world.household.cults[0].members[0].devotion, 69);
});

test("what she has been wanting: let slip in bed, told, and done", async () => {
  const { withSceneLeft } = await import("./sceneHer.js");
  const { asksTonight, keptTonight } = await import("./sceneLedger.js");
  const scene = { with: ["Daisy Holt"], started: date, beats: [] };
  const left = withSceneLeft(world(), scene, [{ name: "Daisy Holt", fantasy: "the roof, in the rain" }], { happened: true });
  const twice = withSceneLeft(left, scene, [{ name: "Daisy Holt", fantasy: "The roof, in the rain" }], { happened: true });
  assert.deepEqual(twice.household.forms.map(({ kind, what, status }) => [kind, what, status]), [["fantasy", "the roof, in the rain", "wanted"]]);
  assert.match(herFormsBlock(left, "Daisy Holt"), /she has been wanting to try with him: the roof, in the rain/);
  assert.match(asksTonight(left.household.forms, "Daisy Holt")[0].move, /Give Daisy Holt what she has been wanting: the roof/);
  const lines = keptTonight({ beats: [{ kept: ["fantasy | name: Daisy Holt | what: the roof, in the rain | status: done"] }] });
  assert.equal(fileFormsReply(left, lines.join("\n"), { date }).world.household.forms[0].status, "done");
});
