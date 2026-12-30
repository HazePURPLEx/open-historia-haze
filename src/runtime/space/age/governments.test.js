/*! Open Historia — asking any people's government: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays } from "../../gameDates.js";
import { settleSpace } from "../program.js";
import { answerFor, ASKS, governmentOf, governOn, rulerOf, stateOf, withAsked, withDeed, withTreatyEnded } from "./governments.js";
import { moodOf, withKnown, withMark } from "./others.js";
import { ageOf } from "./record.js";
import { relicsPart } from "./relics.js";
import { reportsOf } from "./reports.js";
import { RULED } from "./ruled.js";

const DAY = "2060-03-05", HIM = "Zed Smith", when = (date) => ({ date, round: 1 }), PEOPLES = Object.keys(RULED);
const world = (rules = {}, age = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e15 } }, character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { credits: 1e15 / 1000, on: DAY, colonies: [], ...age } }, builtInRules: JSON.stringify(rules),
});
const met = (id, rules, age, on = DAY) => withKnown(world(rules, age), id, "met", on), on = (now, id, date = DAY) => governOn(now, id, date), does = (now, id, what, more = {}, date = DAY) => { const done = withDeed(now, HIM, id, what, more, when(date)); assert.ok(!done.problem, `${id} ${what}: ${done.problem}`); return done.world; };
const run = (from, start, days, step = days) => { let next = from, at = start; for (let done = 0; done < days; done += step) { const to = addGameDays(at, Math.min(step, days - done)); next = JSON.parse(JSON.stringify(settleSpace(next, HIM, at, to).world)); at = to; } return next; };
const saved = (now, id) => ageOf(now).others[id];

test("every people can be asked, met or not, and nothing of the player's is needed for it", () => {
  for (const id of ["liss", "hurn", ...PEOPLES]) { assert.ok(governmentOf(id).way); assert.ok(rulerOf(world(), id, DAY).name); for (const what of ASKS) for (const mood of [0, 100]) { const said = answerFor(id, { what, mood, toward: "ennu" }, DAY, { seed: "a" }); assert.equal(typeof said.yes, "boolean", `${id} ${what}`); assert.ok(said.days >= 0); } }
  assert.equal(answerFor("liss", { what: "treaty", mood: 100 }, DAY).yes, true); assert.equal(answerFor("liss", { what: "treaty", mood: 0 }, DAY).yes, false); assert.equal(answerFor("liss", { what: "treaty", mood: 100 }, DAY).voices.length, 7); assert.equal(answerFor("liss", { what: "war", mood: 0 }, DAY).takes, 6);
  assert.equal(answerFor("hurn", { what: "war", mood: 0 }, DAY).yes, true); assert.equal(answerFor("hurn", { what: "war", mood: 90 }, DAY).yes, false); assert.equal(answerFor("thrum", { what: "treaty", mood: 100 }, DAY).yes, false); assert.equal(answerFor("thrum", { what: "war", mood: 100 }, DAY).yes, true); assert.equal(answerFor("ennu", { what: "war", mood: 0 }, DAY).yes, false); assert.equal(answerFor("orrukai", { what: "treaty", mood: 0 }, DAY).yes, true);
  assert.equal(answerFor("nobody", { what: "war", mood: 0 }, DAY), null); assert.ok(answerFor("ordin", { what: "treaty", mood: 55, short: true }, DAY).yes); assert.ok(!answerFor("ordin", { what: "treaty", mood: 55 }, DAY).yes);
});

test("nothing can be done before they have met; then every one of them has a ruler, sentences and voices", () => {
  for (const id of PEOPLES) { assert.equal(on(world(), id), null); assert.ok(withAsked(world(), HIM, id, when(DAY)).problem); assert.ok(withDeed(world(), HIM, id, "clans", {}, when(DAY)).problem); const now = on(met(id), id); assert.ok(now.who.name && now.says.length); for (const voice of now.voices) assert.equal(voice.lean, Math.max(0, Math.min(100, voice.reasons.reduce((sum, { worth }) => sum + worth, 0)))); for (const deed of now.does) assert.ok(deed.label); }
});

test("the Kessari: with the most shares the chair is his, each share costs more than the last, and the clans can close the roads", () => {
  let now = met("kessari", { "o-kessari-swing": "" }); const deed = on(now, "kessari").does.find(({ voice }) => voice === "small"); assert.equal(deed.price(1), 1e9); assert.equal(deed.price(3), 3.75e9); assert.equal(deed.most, 35); assert.ok(withDeed(now, HIM, "kessari", "share", { voice: "small", some: 36 }, when(DAY)).problem);
  const held = Math.round(ageOf(now).credits * 1000); now = does(now, "kessari", "share", { voice: "small", some: 35 }); assert.equal(held - Math.round(ageOf(now).credits * 1000), deed.price(35)); assert.equal(on(now, "kessari").who.id, "you"); assert.equal(on(now, "kessari").price, 0); assert.equal(on(now, "kessari").voices.reduce((sum, { weight }) => sum + weight, 0), 100);
  let other = does(met("kessari", { "o-kessari-swing": "" }), "kessari", "clans"); assert.ok(withDeed(other, HIM, "kessari", "roads", {}, when("2065-03-04")).problem); other = does(other, "kessari", "roads", {}, "2065-03-05"); assert.equal(rulerOf(other, "kessari", "2065-03-05").id, "gorzhun"); assert.deepEqual(stateOf(other, "kessari", "2065-03-05").shares, { ozhara: 17, gorzhun: 22, ruzhan: 9, small: 52, you: 0 });
  const signed = withAsked(met("kessari"), HIM, "kessari", when(DAY)).world; assert.equal(saved(signed, "kessari").treaty, DAY); assert.equal(moodOf(signed, "kessari", DAY).mood, 55);
});

test("the Velune: news makes a lamp brighter, a treaty holds a year, and a lie may shut him out", () => {
  const quiet = { "o-velune-swing": "" }, some = [{ on: "2060-02-01", what: "founded", id: "a", says: "A" }]; assert.ok(withDeed(met("velune", quiet), HIM, "velune", "news", { voice: "harbour" }, when(DAY)).problem);
  let now = met("velune", { ...quiet, "o-velune-news": "30" }, { told: some }); now = does(now, "velune", "news", { voice: "harbour" }); assert.equal(on(now, "velune").who.id, "harbour"); assert.ok(withDeed(now, HIM, "velune", "news", { voice: "towers" }, when("2061-03-04")).problem, "once a year, at any lamp");
  const lied = does(met("velune", { ...quiet, "o-velune-lie-found": "100" }), "velune", "story", { voice: "seraphel" }), out = on(lied, "velune", "2061-01-02"); assert.ok(out.does.every(({ no }) => /comes near/.test(no))); assert.notEqual(out.who.id, "seraphel"); assert.equal(on(does(met("velune", { ...quiet, "o-velune-lie-found": "0" }), "velune", "story", { voice: "seraphel" }), "velune", "2061-01-02").who.id, "seraphel"); assert.ok(withAsked(lied, HIM, "velune", when("2061-01-02")).problem);
  const liked = withMark(met("velune", quiet), "velune", "gift", 20, DAY), signed = run(withAsked(liked, HIM, "velune", when(DAY)).world, DAY, 2); assert.equal(saved(signed, "velune").treaty, "2060-03-06"); assert.equal(saved(run(signed, "2060-03-07", 370), "velune").treaty, "");
});

test("the Naiun: both have to say yes; one alone costs the bond, and three talks mend the sea", () => {
  const quiet = { "o-naiun-swing": "" }; let now = met("naiun", quiet); assert.equal(on(now, "naiun").today, false); now = does(now, "naiun", "both"); assert.equal(on(now, "naiun").today, true);
  const only = does(met("naiun", quiet), "naiun", "dive", { voice: "othraun" }); assert.deepEqual(on(only, "naiun").voices.map(({ yes }) => yes), [false, true]); assert.equal(on(only, "naiun").today, false); const alone = run(does(only, "naiun", "alone", { voice: "othraun" }), DAY, 10); assert.equal(saved(alone, "naiun").treaty, "2060-03-15"); assert.equal(stateOf(alone, "naiun", DAY).bond, 55);
  let split = does(met("naiun", { ...quiet, "o-naiun-alone": "70" }), "naiun", "alone", { voice: "oressa" }); assert.equal(stateOf(split, "naiun", DAY).split, 2060); for (const day of ["2060-04-01", "2061-04-01", "2062-04-01"]) split = does(split, "naiun", "mend", {}, day); assert.equal(stateOf(split, "naiun", "2062-04-01").split, 0);
});

test("the green Liss: whoever he helps with a blight is queen a year later", () => {
  const ill = met("green", { "o-green-blight": "100", "o-young-year": "2059" }); const other = on(ill, "green").voices[1]; const helped = does(ill, "green", "heal", { voice: other.id }); assert.equal(rulerOf(helped, "green", "2060-12-31").id, on(ill, "green").who.id); assert.equal(rulerOf(helped, "green", "2061-01-01").id, other.id);
  assert.ok(withDeed(ill, HIM, "green", "seeds", { voice: on(ill, "green").who.id }, when(DAY)).problem); const seeds = met("green", {}, { wares: { seeds: 2 } }), given = does(seeds, "green", "seeds", { voice: on(seeds, "green").who.id }); assert.equal(ageOf(given).wares.seeds, 1); assert.equal(moodOf(given, "green", DAY).mood, 60);
});

test("the Ordin count relics, the Ennu what they have seen, the Ouranth gifts; the violet Liss their failed raids", () => {
  const relics = Object.fromEntries(Array.from({ length: 6 }, (_, i) => [`p:r1-1:1#20${50 + i}-01-01`, { on: `20${50 + i}-01-01` }])); let sum = met("ordin", {}, { relics }); assert.equal(on(sum, "ordin").today, false); for (let i = 0; i < 5; i += 1) sum = does(sum, "ordin", "relic"); assert.equal(Object.keys(ageOf(sum).relics).length, 1); assert.equal(on(sum, "ordin").today, true); sum = does(sum, "ordin", "meant-living"); assert.ok(!on(sum, "ordin").does.some(({ id }) => id.startsWith("meant"))); assert.equal(on(sum, "ordin").mood, 100);
  let seen = met("ennu"); for (const year of [2060, 2061, 2062]) { assert.equal(on(seen, "ennu", `${year}-04-01`).today, false); seen = does(seen, "ennu", "show", {}, `${year}-04-01`); } assert.equal(on(seen, "ennu", "2062-04-01").today, true);
  let gifts = met("ouranth"); for (const year of [2060, 2061, 2062]) gifts = does(gifts, "ouranth", "gift", {}, `${year}-04-01`); gifts = withAsked(gifts, HIM, "ouranth", when("2062-04-01")).world; assert.equal(saved(run(gifts, "2062-04-01", 366), "ouranth").treaty, "2063-04-01");
  let raids = met("violet", { "o-violet-fails": "0" }); for (const year of [2060, 2061, 2062]) raids = does(raids, "violet", "tip", {}, `${year}-04-01`); assert.equal(stateOf(raids, "violet", "2063-01-01").chose, 2063);
});

test("a no can be asked again a year later, and an ended treaty is remembered", () => {
  const no = run(withAsked(met("naiun"), HIM, "naiun", when(DAY)).world, DAY, 11); assert.ok(!saved(no, "naiun").treaty); assert.ok(withAsked(no, HIM, "naiun", when("2061-01-01")).problem); assert.ok(!withAsked(no, HIM, "naiun", when("2061-03-15")).problem);
  const signed = withAsked(met("orrukai"), HIM, "orrukai", when(DAY)).world, ended = withTreatyEnded(signed, "orrukai", when(DAY)).world; assert.equal(moodOf(ended, "orrukai", DAY).mood, 25); assert.ok(withTreatyEnded(ended, "orrukai", when(DAY)).problem);
});

test("a skip is the same however it is cut, with all of them met", () => {
  let now = PEOPLES.reduce((next, id) => withKnown(next, id, "met", DAY), world({ "o-green-blight": "40", "o-violet-fails": "60" }, { told: [{ on: DAY, what: "founded", id: "a", says: "A" }] })); now = does(does(does(now, "kessari", "share", { voice: "gorzhun", some: 4 }), "velune", "story", { voice: "towers" }), "naiun", "alone", { voice: "oressa" }); now = withAsked(now, HIM, "ordin", when(DAY)).world;
  const once = run(now, DAY, 2500), often = run(now, DAY, 2500, 41); assert.deepEqual(often.hisSpace.age.others, once.hisSpace.age.others); assert.deepEqual(often.hisSpace.age.told, once.hisSpace.age.told); assert.ok(ageOf(once).told.some(({ what }) => what === "rule"));
});

test("by themselves rulers change about as often as they were planned to, and never all in one year", () => {
  const first = (id, key, seed) => { let was = null; for (let year = 2017; year < 2167; year += 1) { const now = key(stateOf(world(), id, `${year}-06-01`, seed)); if (was !== null && now !== was) return year - 2016; was = now; } return Infinity; };
  const middle = (id, key) => Array.from({ length: 41 }, (_, i) => first(id, key, `game ${i}`)).sort((a, b) => a - b)[20], all = { kessari: middle("kessari", (s) => s.top), velune: middle("velune", (s) => s.top), green: middle("green", (s) => s.who), violet: middle("violet", (s) => s.chose), naiun: middle("naiun", (s) => s.split) };
  if (process.env.SHOW) console.log(all); assert.ok(all.kessari > 15 && all.kessari < 120, `${all.kessari}`); assert.ok(all.velune >= 3 && all.velune < 40, `${all.velune}`); assert.ok(all.green > 50); assert.ok(all.violet > 10 && all.violet < 150); assert.equal(all.naiun, Infinity);
});

test("a relic brought back isn't told as sold, and a skip's own page tells of a people's news", () => {
  const relics = { "p:r1-1:1#2050-01-01": { on: "2050-01-01" } }, before = met("ordin", {}, { relics }), given = does(before, "ordin", "relic"), lines = relicsPart.moved(ageOf(before), ageOf(given));
  assert.equal(lines.length, 1); assert.match(lines[0], /, brought back to the Ordin$/);
  const ill = met("green", { "o-green-blight": "100", "o-young-year": "2059" }), helped = does(ill, "green", "heal", { voice: on(ill, "green").voices[1].id }), { world: after, ofAge } = settleSpace(helped, HIM, DAY, "2061-01-02"), said = reportsOf(helped, after, { from: DAY, to: "2061-01-02", ofAge });
  const queen = said.find(({ go }) => go.people === "green"); assert.match(`${queen?.says} ${queen?.more}`, /is its queen now/);
});
