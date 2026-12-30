/*! Open Historia — somebody of his up there who wants his job © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { undoRecordChange, withRecordChange } from "../../recordChanges.js";
import { settleSpace } from "../program.js";
import { fleetNamed } from "./fleets.js";
import { choicesOf, withChoice } from "./choices.js";
import { withColony } from "./colony.js";
import { factionName, factionsOf, winBack, withWonBack } from "./factions.js";
import { postOf } from "./governed.js";
import { whoCanRun } from "./people.js";
import { greatDay, hisRenown } from "./legendKept.js";
import { everNamed, jobOf, nameBy, namesNow } from "./named.js";
import { jobSaid, withLetGo, withOfficer } from "./names.js";
import { officersFor } from "./officers.js";
import { ageOf, withAge } from "./record.js";
import { seenOn } from "./starMap.js";
import { standAnswers, standsNow, whoStands, withStandAnswer } from "./stands.js";
import { leftWith } from "./theirs.js";

const HIM = "Zed Smith", DAY = "2040-01-02", SAID = "2040-02-01", when = (date) => ({ date, round: 1 }), json = (value) => JSON.parse(JSON.stringify(value));
const found = ["Orbital Dock", "Cruisers", "Lift Engine", "Fusion Torch", "Ark Ships", "Warp One"].map((name) => ({ name, on: "2030-01-01" }));
const run = (from, start, end, step = 9999) => { let next = from, at = start; while (at < end) { const day = addGameDays(at, Math.min(step, diffGameDays(at, end))); next = settleSpace(next, HIM, at, day).world; at = day; } return next; };
// An admiral better known than he is, and three colonies: near, far, and far with nothing for him.
const game = (more = {}, rules = {}) => {
  let world = {
    person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 4e11 } },
    character: { settings: { fortuneStat: "fortune" }, born: "1990-01-01" }, science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land"].map((name) => ({ name, date: "2020-01-01" })) },
    builtInRules: { "p-asks": "", ...rules }, circle: { people: [] },
    hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { credits: 4e11 / 1000, on: DAY, tree: { found, going: [] }, stars: { "tau-ceti": { seen: "2035-01-01" } }, fleets: [{ id: "fleet-1", name: "Home Guard", colour: "gold", ships: { cruiser: 4, freighter: 2 }, at: "earth" }] } },
  };
  for (const [name, place] of [["Ares", "mars"], ["Selene", "moon"], ["Farpoint", "p:tau-ceti:3"]]) world = withColony(world, { name, place, people: 900 }, "2038-01-01").world;
  const [one] = officersFor(world, "fleet-1", DAY), led = withOfficer(world, HIM, "fleet-1", one.id, when(DAY)).world;
  return withAge(led, (age) => ({ names: age.names.map((row) => ({ ...row, wants: "job", renown: 80, ...more })) }));
};
const colony = (world, name) => ageOf(world).colonies.find((one) => one.name === name), sides = (world, date = SAID) => Object.fromEntries(whoStands(world, standsNow(world), date).all.map(({ name, side }) => [name, side])), ID = (world) => everNamed(world)[0].id;
const warned = (more, rules) => run(game(more, rules), DAY, SAID);

test("whoever wants his job and is better known than he is says so a year ahead, and it waits for him", () => {
  const world = warned(), now = standsNow(world), [ask] = choicesOf(world).open.filter(({ kind }) => kind === "stands"); assert.equal(now.day, "2041-01-31"); assert.ok(ask.stops); assert.match(ask.says, /wants your job$/);
  assert.equal(standsNow(warned({ renown: 5 })), null); assert.equal(standsNow(warned({ wants: "money", loyal: 70 })), null); const low = warned({ wants: "money", loyal: 30 }); assert.ok(standsNow(low)); assert.equal(nameBy(low, ID(low)).wants, "job"); assert.equal(standsNow(warned({}, { "j-year": "" })), null);
  assert.equal(hisRenown(world).value < 80, true);
});
test("each colony stands with whom it stands, and every reason comes to its sum", () => {
  const world = warned(), all = whoStands(world, standsNow(world), SAID); assert.deepEqual(sides(world), { Ares: "none", Selene: "none", Farpoint: "them" }); for (const one of all.all) assert.equal(one.why.reduce((sum, { worth }) => sum + worth, 0), one.sum);
  const been = withAge(world, (age) => ({ stands: { ...age.stands, saw: ["mars", "p:tau-ceti:3"] } })); assert.deepEqual(sides(been), { Ares: "you", Selene: "none", Farpoint: "you" });
  assert.deepEqual([all.you, all.none, all.them], [0, 2, 1]);
});
test("no: they leave at once with those who stand with them, his fleet stays his, and all of it can be taken back", () => {
  const world = warned(), id = ID(world), [ask] = choicesOf(world).open.filter(({ kind }) => kind === "stands"), done = withRecordChange(world, withChoice(world, HIM, ask.id, "no", when(SAID)).world, { source: "You (Space)", date: SAID, round: 1, player: HIM });
  const [one] = factionsOf(done); assert.equal(one.kind, "person"); assert.ok(one.left); assert.deepEqual(one.of, [colony(done, "Farpoint").id]); assert.ok(leftWith(done, colony(done, "Farpoint").id)); assert.equal(leftWith(done, colony(done, "Ares").id), null);
  assert.equal(nameBy(done, id), null); assert.equal(everNamed(done)[0].left.how, "own"); assert.ok(fleetNamed(done, "fleet-1")); assert.ok(!fleetNamed(done, "fleet-1").lead); assert.equal(standsNow(done), null); assert.equal(choicesOf(done).open.filter(({ kind }) => kind === "stands").length, 0);
  assert.ok(factionName(done, one).startsWith("The followers of ")); assert.deepEqual(json(ageOf(undoRecordChange(done, done.recordChanges.at(-1).id).world)), json(ageOf(world)));
  const later = run(done, SAID, "2040-04-01"); assert.ok(greatDay(later, `lost:${one.id}:${SAID}`));
});
test("won back: the colonies are his again and so are they, and it isn't said again for ten years", () => {
  let world = warned(); const id = ID(world); world = withStandAnswer(world, HIM, "no", when(SAID)).world; const [one] = factionsOf(world); assert.ok(winBack(world, one, SAID).from); assert.ok(withWonBack(world, HIM, one.id, when(SAID)).problem);
  world = run(world, SAID, "2041-06-01"); const back = withWonBack(world, HIM, one.id, when("2041-06-01")); assert.ok(!back.problem); assert.equal(factionsOf(back.world).filter(({ kind }) => kind === "person").length, 0); assert.ok(nameBy(back.world, id)); assert.ok(nameBy(back.world, id).loyal >= 50);
  const led = withAge(back.world, (age) => ({ fleets: age.fleets.map((each) => ({ ...each, lead: id })) })); assert.equal(standsNow(run(led, "2041-06-01", "2051-05-01")), null); assert.ok(standsNow(run(led, "2041-06-01", "2051-07-01")));
});
test("let them choose: on the day, those who stand with them go, never in the skip it was said in, and the same however it is cut", () => {
  const long = run(game(), DAY, "2044-01-01"); assert.ok(standsNow(long)); assert.equal(factionsOf(long).length, 0);
  const world = withStandAnswer(warned(), HIM, "wait", when(SAID)).world; assert.equal(choicesOf(world).open.filter(({ kind }) => kind === "stands").length, 0); assert.ok(!standAnswers(world, standsNow(world), SAID).some(({ key }) => key === "wait"));
  const once = run(world, SAID, "2041-03-01"), parts = run(world, SAID, "2041-03-01", 13); assert.equal(factionsOf(once)[0].of.length, 1); for (const key of ["factions", "names", "stands", "told", "legend", "fleets"]) assert.deepEqual(json(ageOf(once))[key], json(ageOf(parts))[key], key);
  const seen = withAge(world, (age) => ({ stands: { ...age.stands, saw: ["p:tau-ceti:3"] } })), stays = run(seen, SAID, "2041-03-01"); assert.equal(factionsOf(stays).length, 0); assert.equal(standsNow(stays), null); assert.ok(nameBy(stays, ID(stays)).stood); assert.ok(ageOf(stays).told.some(({ says }) => /Every colony chose you/.test(says)));
});
test("made his second: a post over a star, and never again", () => {
  const world = warned(), id = ID(world), was = nameBy(world, id).loyal, { world: done, problem } = withStandAnswer(world, HIM, "second", when(SAID)); assert.ok(!problem); const { post } = jobOf(done, id); assert.ok(post); assert.equal(postOf(done, post).loyal, Math.min(100, was + 15)); assert.match(jobSaid(done, nameBy(done, id)), /^Your second\. Governs/);
  assert.ok(!fleetNamed(done, "fleet-1").lead); assert.equal(standsNow(run(done, SAID, "2052-01-01")), null); assert.notEqual(nameBy(done, id).wants, "job");
});
test("sent to a far star with one ship: they can lead nothing meanwhile, and are back in ten years, the first to have seen it", () => {
  const world = warned(), id = ID(world), done = withStandAnswer(world, HIM, "send", when(SAID)).world, { ships } = fleetNamed(done, "fleet-1"); assert.equal(ships.cruiser + ships.freighter, 5); const { away } = nameBy(done, id); assert.ok(away.star); assert.match(jobSaid(done, nameBy(done, id)), /back in 2050/); assert.ok(!whoCanRun(done, SAID).some((one) => one.id === id));
  const back = run(done, SAID, "2050-06-01"), parts = run(done, SAID, "2050-06-01", 97); assert.ok(seenOn(back, away.star)); assert.ok(!nameBy(back, id).away); assert.equal(nameBy(back, id).renown, 90); assert.deepEqual(json(ageOf(back)).names, json(ageOf(parts)).names); assert.deepEqual(greatDay(back, `star:${away.star}`).who, [id]);
  const bare = withAge(world, (age) => ({ fleets: age.fleets.map((one) => ({ ...one, ships: { cruiser: 1 } })) })); assert.ok(withStandAnswer(bare, HIM, "send", when(SAID)).problem);
});
test("nobody stands where nobody lives, or once they are gone", () => {
  assert.equal(standsNow(run(withAge(game(), () => ({ colonies: [] })), DAY, SAID)), null);
  const world = warned(), dead = withAge(world, (age) => ({ names: age.names.map((one) => ({ ...one, born: "1960-01-01" })) })), next = run(dead, SAID, "2040-03-05"); assert.equal(namesNow(next).length, 0); assert.equal(ageOf(next).stands, null); assert.equal(choicesOf(next).open.filter(({ kind }) => kind === "stands").length, 0);
});
test("the history of changes says in a line what each answer did", () => {
  const world = warned(), says = (was, now, date) => withRecordChange(was, now, { source: "You (Space)", date, round: 1, player: HIM }).recordChanges.at(-1).notes, how = (answer) => withStandAnswer(world, HIM, answer, when(SAID)).world, { name } = everNamed(world)[0];
  assert.deepEqual(says(world, how("no"), SAID), [`${name} has left you, and 1 colony with them`]); assert.deepEqual(says(world, how("send"), SAID), [`${name} goes to a far star`]); assert.deepEqual(says(world, how("wait"), SAID), [`${name} wants your job: the colonies choose`]);
  assert.ok(says(world, how("second"), SAID).includes(`${name}: you made them your second`)); assert.deepEqual(json(ageOf(withLetGo(world, everNamed(world)[0].id, when(SAID)).world)), json(ageOf(how("no"))));
  const later = run(how("no"), SAID, "2041-06-01"), back = withWonBack(later, HIM, factionsOf(later)[0].id, when("2041-06-01")).world; assert.ok(says(later, back, "2041-06-01").includes(`${name} and their followers are with you again`));
});
