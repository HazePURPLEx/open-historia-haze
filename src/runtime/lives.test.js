/*! Open Historia — his three lives and the years he remembers: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/lives.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LIVES, changedSoFar, deedsOf, lifeOf, wordsFor, yearsAhead } from "./lives.js";
import { VOTES } from "./votes.js";

const date = "2016-06-07", player = "Rowan Marsh";
const world = () => ({
  person: { name: player, home: "United Kingdom" }, character: {
    born: "1990-01-01",
    rivals: [{ id: "r-1", name: "Ray Doyle", status: "at war", stages: [{ date: "2016-06-05", status: "at war", why: "the yard" }] }, { id: "r-2", name: "Old Foe", status: "broken", stages: [{ date: "2016-05-02", status: "broken" }] }],
    gifts: [{ id: "g-1", name: "Water filter", status: "spreading", adoptedBy: ["Kenya", "India"], stages: [{ date: "2016-06-04", status: "spreading" }] }, { id: "g-2", name: "Battery paper", status: "made", adoptedBy: ["Nowhere"], stages: [] }],
    movements: [{ id: "m-1", name: "Second Sunrise", status: "growing", countries: [{ name: "kenya", strength: "rising" }, { name: "United Kingdom", strength: "seeded" }], stages: [] }],
  },
  circle: { people: [{ id: "c-1", name: "Harriet Penrose", born: "1988-01-01" }, { id: "c-2", name: "Priya Nair", born: "1990-01-01" }, { id: "c-3", name: "Young One", born: "2001-01-01" }, { id: "c-4", name: "Theresa May", born: "1956-10-01" }] },
  household: {
    lovers: [{ id: "l-1", name: "Harriet Penrose", status: "ongoing", voice: "architect", cheatingOn: "Edmund Penrose", partnerKnows: "nothing", reach: ["money", "media"], stages: [{ date: "2015-06-01", status: "ongoing", why: "the gala" }] }, { id: "l-2", name: "Young One", status: "ongoing" }, { id: "l-3", name: "Theresa May", status: "ongoing" }],
    children: [{ id: "ch-1", name: "Edwin", mother: "Harriet Penrose", born: "2016-05-20", secret: true, raisedBy: "Edmund Penrose", affair: "l-1" }],
    cults: [{ id: "k-1", name: "The Quiet Table", secret: true, members: [] }], profiles: [{ name: "Priya Nair", age: "26" }],
    forms: [{ kind: "says", name: "Priya Nair", what: "Only you", date: "2016-06-01" }],
    log: { nights: [{ id: "n-1", name: "Harriet Penrose", date: "2016-06-03" }, { id: "n-2", name: "Priya Nair", date: "2016-02-03" }], rows: [{ name: "Harriet Penrose", times: 1 }, { name: "Priya Nair", times: 1 }] },
    mirrors: [{ name: "Seraphina Gaskell", form: "warlord", knows: "yes", back: true }, { name: "Valeria Thorne", form: "architect", knows: "no" }],
  },
  politicalActors: { byPolity: { "United Kingdom": {}, France: {}, Kenya: {}, Atlantis: {} } }, regionOwnershipOverrides: { a: "United Kingdom", b: "France", c: "Kenya" },
});
const life = (one, w = world()) => lifeOf(w, one, { date, player });
const deed = (one, key, w = world()) => deedsOf(w, one, { date, player }).find((row) => row.key === key);

test("each life has one plain count, from the records, and says what is next", () => {
  assert.deepEqual([life("warlord").count, life("warlord").word, life("warlord").next.at], [0, "A soldier", 1]);
  assert.deepEqual([life("architect").count, life("architect").reach, life("architect").missing], [2, ["money", "media"], ["politics", "police", "business", "crime"]]);
  // (One thing made and not given counts for nothing; one country by two ways counts once.)
  assert.deepEqual([life("paragon").count, life("paragon").countries], [3, ["Kenya", "India", "United Kingdom"]].map((x, at) => (at ? ["kenya", "India", "United Kingdom"] : x)));
  for (const one of LIVES) { const row = lifeOf({}, one, { date }); assert.deepEqual([row.count, row.lately, row.her, row.share], [0, [], null, 0], one); }
});

test("nights and women are counted from the log, a month back from today", () => {
  assert.deepEqual(Object.fromEntries(life("warlord").also), { nights: 2, women: 2, month: 1 });
});

test("what the Paragon hides is what the records keep secret, and only that", () => {
  assert.deepEqual(life("paragon").hidden.map((one) => `${one.kind}:${one.name}`), ["word:Priya Nair", "affair:Harriet Penrose", "child:Edwin", "cult:The Quiet Table"]);
  const known = world(); known.household.lovers[0].partnerKnows = "knows"; known.household.cults[0].secret = false;
  assert.deepEqual(life("paragon", known).hidden.map((one) => one.kind), ["word", "child"]);
});

test("a deed is words of his own for an Action, with its Mirror in it once she is his again", () => {
  assert.equal(deed("warlord", "enemy").words("Ray Doyle"), "I go to war with Ray Doyle. Seraphina Gaskell plans it with me, and we don't stop until they kneel.");
  assert.deepEqual(deed("warlord", "enemy").pick, [["Ray Doyle", "Ray Doyle"]], "one already broken isn't broken again");
  assert.match(deed("architect", "door").words("Harriet Penrose", "police"), /^I ask Harriet Penrose to bring me somebody in the police .* Nobody is to know/);
  assert.deepEqual(deed("paragon", "give").pick, [["Battery paper", "Battery paper"]]);
  assert.match(deed("paragon", "bury").words("2"), /Edwin, whom Edmund Penrose is bringing up\.$/);
  const alone = world(); alone.household.mirrors[0].back = false;
  assert.doesNotMatch(deed("warlord", "enemy", alone).words("Ray Doyle"), /Seraphina/);
});

test("nations with land only, his own country first, and each opens where one is taken", () => {
  assert.deepEqual(deed("warlord", "nation").pick.map(([name]) => name), ["United Kingdom", "France", "Kenya"]);
  assert.deepEqual(deed("warlord", "nation").to("France"), { screen: "power", place: "France", tab: "standing", way: "take" });
});

test("he can only choose a grown woman whose age is on record, and nobody who truly lives", () => {
  for (const [one, key] of [["warlord", "night"], ["architect", "door"]]) assert.deepEqual(deed(one, key).pick.map(([name]) => name), ["Harriet Penrose", "Priya Nair"], key);
});

test("the years to come: only for a man who has lived them, without what the calendar tells the AI", () => {
  const vote = VOTES.find((one) => one.country === "United States"), [id] = Object.keys(vote.beats);
  const beats = [{ id: "b-2", date: "2016-07-01", title: "Later", text: "It happens. [Unless events in play have changed it.]" }, { id: "b-1", date: "2016-06-10", title: "Sooner", text: "x" }, { id: "b-0", date: "2016-06-07", title: "Today", text: "x" }, { id: "b-3", date: "2019-01-01", title: "Far", text: "x" }, { id, date: "2016-11-08", title: "The vote", text: "x" }];
  assert.deepEqual(yearsAhead(world(), beats, { date }), []);
  const knows = { ...world(), chatRules: "His mind comes back from 2115." }, rows = yearsAhead(knows, beats, { date });
  assert.deepEqual(rows.map((row) => [row.title, row.days]), [["Sooner", 3], ["Later", 24], ["The vote", 154]]);
  assert.deepEqual([rows[1].text, rows[2].vote, rows[0].vote], ["It happens.", vote.id, undefined]);
  assert.deepEqual(changedSoFar(knows, { date }), []);
  assert.equal(wordsFor(rows[0], "10 Jun 2016"), "I know what's coming: Sooner, on 10 Jun 2016. Before it does, I ");
});

test("nothing of it is saved, and nothing of it is told to the AI", () => {
  const w = world(), before = JSON.stringify(w);
  for (const one of LIVES) { life(one, w); deedsOf(w, one, { date, player }); }
  assert.equal(JSON.stringify(w), before);
  for (const file of ["../Game/AI/gameplay.js", "../Game/AI/main.jsx"]) assert.doesNotMatch(readFileSync(new URL(file, import.meta.url), "utf8"), /runtime\/lives\.js/, file);
  assert.doesNotMatch(readFileSync(new URL("../Game/GameUI/lives/lives.css", import.meta.url), "utf8"), /gradient|purple|violet/);
});

test("no deed is with, or about an affair with, anybody under 18, of no age on record, who truly lives, or of his family", () => {
  const w = world(), lover = (id, name, more = {}) => ({ id, name, status: "ongoing", voice: "architect", cheatingOn: `${name}'s husband`, partnerKnows: "nothing", reach: ["money"], stages: [], ...more });
  w.household.lovers.push(lover("l-4", "Young One"), lover("l-5", "Theresa May"), lover("l-6", "No Age"), lover("l-7", "Said Sixteen", { age: "16" }));
  w.circle.people.push({ id: "c-9", name: "His Mother", born: "1960-01-01", stage: "family" }); w.household.contacts = [{ name: "His Mother", age: "56" }];
  const barred = /Young One|Theresa May|No Age|Said Sixteen|His Mother/;
  for (const life of LIVES) for (const { key, pick } of deedsOf(w, life, { date, player })) assert.ok(!pick.some(([, name]) => barred.test(name)), `${life} ${key}: ${pick.map(([, name]) => name)}`);
  assert.ok(deed("architect", "seat", w).pick.some(([name]) => name === "Harriet Penrose") && deed("paragon", "bury", w).pick.some(([, name]) => name === "Harriet Penrose"));
  for (const life of LIVES) for (const none of [null, undefined]) assert.equal(lifeOf(none, life).count, 0);
});
