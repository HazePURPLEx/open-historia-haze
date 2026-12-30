/*! Open Historia — his admirals and governors who matter © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { ageOn } from "../../ages.js";
import { normalizeCircle } from "../../circle.js";
import { spaceHolds } from "./credits.js";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { undoRecordChange, withRecordChange } from "../../recordChanges.js";
import { settleSpace, spaceMoved } from "../program.js";
import { fleetsOver, freightersHelping } from "./aloft.js";
import { choicesOf, withChoice, withChoiceAlways } from "./choices.js";
import { withColony } from "./colony.js";
import { fleetNamed, withFleet, withOrder } from "./fleets.js";
import { postOf } from "./governed.js";
import { whoCanGovern, withGovernor } from "./governors.js";
import { drawnAs, localsAt } from "./locals.js";
import { monthOfAge } from "./money.js";
import { jobOf, nameBy, namesNow, OFFICER_SKILLS } from "./named.js";
import { answersTo, cardOf, loyalWhy, renownWhy, withGone, withLetGo, withMet, withOfficer } from "./names.js";
import { NAMES_MOST, namesPiece } from "./namesTold.js";
import { officersFor } from "./officers.js";
import { whoCanRun, whoHeKnows } from "./people.js";
import { ageOf, withAge } from "./record.js";
import { spaceLine } from "./spaceLine.js";

const HIM = "Zed Smith", DAY = "2036-01-02", when = (date) => ({ date, round: 1 }), json = (value) => JSON.parse(JSON.stringify(value));
const found = ["Orbital Dock", "Cruisers", "Lift Engine", "Fusion Torch", "Ark Ships", "Warp One"].map((name) => ({ name, on: "2030-01-01" }));
const game = (rules = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 4e11 } },
  character: { settings: { fortuneStat: "fortune" }, born: "1990-01-01" }, science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land"].map((name) => ({ name, date: "2020-01-01" })) },
  builtInRules: rules, circle: { people: [] },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { credits: 4e11 / 1000, on: DAY, tree: { found, going: [] }, fleets: [{ id: "fleet-1", name: "Home Guard", colour: "gold", ships: { cruiser: 4, freighter: 2 }, at: "earth" }] } },
});
const run = (from, start, end, step = 9999) => { let next = from, at = start; while (at < end) { const day = addGameDays(at, Math.min(step, diffGameDays(at, end))); next = settleSpace(next, HIM, at, day).world; at = day; } return next; };
const trio = (world, date = DAY) => officersFor(world, "fleet-1", date);
const led = (more = {}, world = game()) => { const [one] = trio(world), next = withOfficer(world, HIM, "fleet-1", one.id, when(DAY)).world; return { id: one.id, world: withAge(next, (age) => ({ names: age.names.map((row) => ({ ...row, ...more })) })) }; };
const asks = (world, kind) => choicesOf(world).open.filter((one) => one.kind === kind);

test("three offer to lead a fleet: grown up, each good at something else and after something else, and the same whenever he looks", () => {
  const all = trio(game()); assert.equal(all.length, 3); assert.deepEqual(trio(game(), "2036-11-30").map(({ id }) => id), all.map(({ id }) => id));
  for (const key of ["good", "wants", "name"]) assert.equal(new Set(all.map((one) => one[key])).size, 3);
  for (let n = 1; n < 400; n += 1) for (const one of officersFor(game(), `fleet-${n}`, "2036-01-02")) { const age = ageOn(one.born, DAY); assert.ok(age >= 30 && age <= 56, String(age)); assert.ok(["her", "him"].includes(one.who)); assert.notEqual(one.from, "the Earth"); }
  assert.equal(drawnAs("Mei Tanaka"), "her"); assert.equal(drawnAs("Jun Torres"), "him"); assert.equal(localsAt("mars", DAY).length, 3);
});
test("nobody who has a name he knows already offers", () => { const [one] = trio(game()), known = { ...game(), circle: { people: [{ id: "a", name: one.name, group: "circle" }] } }; assert.ok(trio(known).every(({ name }) => name !== one.name)); });

test("he is asked once who leads a fleet, on the day of the month's news, and again only when whoever led it has gone", () => {
  const later = run(game(), DAY, "2036-02-20"), [ask] = asks(later, "leader"); assert.equal(ask.about, "fleet-1"); assert.equal(asks(later, "leader").length, 1);
  const refused = withChoice(later, HIM, ask.id, "", when("2036-02-20")).world; assert.equal(asks(run(refused, "2036-02-20", "2037-06-01"), "leader").length, 0);
  const [one] = trio(later, "2036-02-20"), chosen = withChoice(later, HIM, ask.id, one.id, when("2036-02-20")).world; assert.equal(fleetNamed(chosen, "fleet-1").lead, one.id); assert.equal(asks(chosen, "leader").length, 0); assert.deepEqual(jobOf(chosen, one.id), { fleet: "fleet-1" });
  const gone = withLetGo(chosen, one.id, when("2036-03-01")).world; assert.equal(fleetNamed(gone, "fleet-1").lead || "", ""); assert.equal(asks(run(gone, "2036-03-01", "2036-12-31"), "leader").length, 0); assert.equal(asks(run(gone, "2036-03-01", "2037-04-01"), "leader").length, 1);
  const never = withChoiceAlways(later, HIM, ask.id, "no", when("2036-02-20")).world; assert.equal(asks(run(never, "2036-02-20", "2038-01-01"), "leader").length, 0);
});
test("never more than there is room for, and one a year: both his to change", () => {
  const { world } = led(), two = withAge(world, (age) => ({ fleets: [...age.fleets, { id: "fleet-2", name: "Long Haul", ships: { freighter: 3 }, at: "earth" }] })), who = (at, date) => officersFor(at, "fleet-2", date)[0].id;
  assert.ok(withOfficer(two, HIM, "fleet-2", who(two, "2036-06-01"), when("2036-06-01")).problem); assert.ok(!withOfficer(two, HIM, "fleet-2", who(two, "2037-02-01"), when("2037-02-01")).problem);
  const few = { ...two, builtInRules: { "p-most": "1" } }; assert.ok(withOfficer(few, HIM, "fleet-2", who(few, "2037-02-01"), when("2037-02-01")).problem);
  const soon = { ...two, builtInRules: { "p-apart": "" } }; assert.ok(!withOfficer(soon, HIM, "fleet-2", who(soon, "2036-06-01"), when("2036-06-01")).problem);
});

test("what an admiral is good at is that much better, and nothing else is", () => {
  const over = { fleets: [{ id: "fleet-1", name: "Home Guard", ships: { cruiser: 4, freighter: 2 }, at: "earth", order: { do: "guard", to: "France" } }] }, with_ = (good) => { const { world, id } = led({ good }); return withAge(world, () => ({ fleets: [{ ...over.fleets[0], lead: id }] })); };
  const soldiers = (world) => fleetsOver(world, "France", DAY)[0].soldiers; assert.equal(soldiers(with_("war")), Math.round(soldiers(with_("trade")) * 1.15));
  const helps = (good) => freightersHelping(withAge(with_(good), (age) => ({ fleets: age.fleets.map((one) => ({ ...one, order: { do: "help", to: "France" } })) })), "France", DAY); assert.equal(helps("rescue"), 2 * 1.15); assert.equal(helps("war"), 2);
  const keep = (good) => monthOfAge(with_(good), DAY).find((row) => row.key === "fleet-1").amount; assert.ok(Math.abs(keep("war") / keep("thrift") - 1.15) < 0.001);
  const due = (good) => { const { world } = led({ good }); return fleetNamed(withOrder(world, HIM, "fleet-1", { do: "go", to: "neptune" }, when(DAY)).world, "fleet-1").leg; }, slow = due("war"), quick = due("speed"); assert.equal(slow.left, quick.left); assert.equal(diffGameDays(quick.left, quick.due), Math.ceil(diffGameDays(slow.left, slow.due) / 1.15));
});
test("an admiral leads one thing at a time, and can govern a world instead", () => {
  const { world, id } = led(), made = withColony(world, { name: "Ares", place: "mars", people: 5000 }, DAY).world, two = withAge(made, (age) => ({ fleets: [...age.fleets, { id: "fleet-2", name: "Long Haul", ships: { freighter: 3 }, at: "earth" }] }));
  const moved = withFleet(two, HIM, { id: "fleet-2", lead: id }, when(DAY)).world; assert.ok(!fleetNamed(moved, "fleet-1").lead); assert.equal(fleetNamed(moved, "fleet-2").lead, id);
  assert.ok(whoCanGovern(moved, "mars", DAY).some((one) => one.id === id)); const rules = withGovernor(moved, "mars", id, when(DAY)).world; assert.equal(postOf(rules, "mars").run, id); assert.ok(!fleetNamed(rules, "fleet-2").lead); assert.equal(postOf(rules, "mars").loyal, nameBy(rules, id).loyal);
  const back = withFleet(rules, HIM, { id: "fleet-1", lead: id }, when(DAY)).world; assert.ok(!postOf(back, "mars").run); assert.deepEqual(jobOf(back, id), { fleet: "fleet-1" });
});
test("a governor who lives there becomes one of them once there is room", () => {
  const made = withColony(withAge(game(), () => ({ fleets: [] })), { name: "Ares", place: "mars", people: 5000 }, DAY).world, local = whoCanGovern(made, "mars", DAY).find(({ from }) => from === "local"), ruled = withGovernor(made, "mars", local.id, when(DAY)).world, later = run(ruled, DAY, "2036-03-05");
  const [one] = namesNow(later); assert.equal(one.id, local.id); assert.equal(one.from, "Ares"); assert.equal(one.loyal, postOf(later, "mars").loyal);
  // With a fleet that waits he is asked about that first, and two months later the governor may come.
  const both = withGovernor(withColony(game(), { name: "Ares", place: "mars", people: 5000 }, DAY).world, "mars", local.id, when(DAY)).world, soon = run(both, DAY, "2036-03-05"), then = run(both, DAY, "2036-04-05");
  assert.equal(asks(soon, "leader").length, 1); assert.equal(namesNow(soon).length, 0); assert.deepEqual(namesNow(then).map((row) => row.id), [local.id]); assert.deepEqual(run(both, DAY, "2036-04-05", 1).hisSpace.age.names, then.hisSpace.age.names);
});

test("they ask for what they want every few years: given, traded and refused each do what they say", () => {
  const { world, id } = led({ wants: "money", loyal: 60, came: 60 }), before = run(world, DAY, "2038-12-20"); assert.equal(asks(before, "person").length, 0);
  const later = run(world, DAY, "2039-02-01"), [ask] = asks(later, "person"), at = when("2039-02-01"), one = nameBy(later, id), had = spaceHolds(later, HIM); assert.ok(ask);
  const give = withChoice(later, HIM, ask.id, "give", at).world; assert.equal(nameBy(give, id).loyal, Math.min(100, one.loyal + 12)); assert.equal(had - spaceHolds(give, HIM), 5e6); assert.equal(asks(give, "person").length, 0);
  const no = withChoice(later, HIM, ask.id, "no", at).world; assert.equal(nameBy(no, id).loyal, one.loyal - 8); assert.equal(spaceHolds(no, HIM), had);
  assert.equal(answersTo(later, HIM, one, at.date).trade, null); const learning = withAge(later, (age) => ({ tree: { ...age.tree, going: [{ name: "Shields", since: DAY, done: 10 }] } })), trade = withChoice(learning, HIM, ask.id, "trade", at).world; assert.equal(ageOf(trade).tree.going[0].done, 13); assert.equal(nameBy(trade, id).loyal, one.loyal + 5);
  for (const next of [give, no]) { const row = nameBy(next, id); assert.equal(Math.round(loyalWhy(row).reduce((sum, { by }) => sum + by, 0) * 10) / 10, row.loyal); }
  assert.equal(asks(run(no, at.date, "2041-12-20"), "person").length, 0); assert.equal(asks(run(no, at.date, "2042-03-01"), "person").length, 1);
});
test("each wish is really carried out", () => {
  const yes = (wants) => { const { world, id } = led({ wants }), later = run(world, DAY, "2039-02-01"), [ask] = asks(later, "person"); assert.ok(ask, wants); return { id, was: later, now: withChoice(later, HIM, ask.id, "give", when("2039-02-01")).world }; };
  assert.equal(ageOf(yes("glory").now).yards[0].fleet, "fleet-1"); const { now, id } = yes("name"); assert.equal(fleetNamed(now, "fleet-1").name, `${nameBy(now, id).name.split(" ").at(-1)}'s Fleet`); assert.equal(asks(run(now, "2039-02-01", "2044-01-01"), "person").length, 0);
  const star = yes("star").now; assert.equal(fleetNamed(star, "fleet-1").order.do, "go"); const home = yes("quiet"); assert.equal(nameBy(home.now, home.id), null); assert.ok(!fleetNamed(home.now, "fleet-1").lead);
  const { world } = led({ wants: "job" }); assert.equal(asks(run(world, DAY, "2045-01-01"), "person").length, 0);
});

test("renown comes from what their ships really did, once each, and every point of it is on their card", () => {
  const { world, id } = led({ good: "war" }), sent = withOrder(world, HIM, "fleet-1", { do: "go", to: "p:proxima-centauri:1" }, when(DAY)).world, far = fleetNamed(sent, "fleet-1").leg, there = run(sent, DAY, addGameDays(far.due, 40)), one = nameBy(there, id);
  assert.equal(one.renown, one.first + 10); assert.equal(one.deeds.length, 1); assert.equal(renownWhy(one).reduce((sum, { by }) => sum + by, 0), one.renown); const again = run(there, addGameDays(far.due, 40), addGameDays(far.due, 400)); assert.equal(nameBy(again, id).renown, one.renown);
});
test("one long skip and many short ones come to the same", () => { const { world } = led({ wants: "quiet", good: "speed" }), sent = withOrder(world, HIM, "fleet-1", { do: "go", to: "p:proxima-centauri:1" }, when(DAY)).world, once = run(sent, DAY, "2039-12-31"); for (const step of [1, 29, 200]) assert.deepEqual(json(ageOf(run(sent, DAY, "2039-12-31", step))), json(ageOf(once))); });
test("they retire at the age he sets, and the fleet waits for somebody", () => { const { world, id } = led({ born: "1962-05-05" }), later = run(world, DAY, "2037-06-10"); assert.equal(nameBy(later, id), null); assert.ok(!fleetNamed(later, "fleet-1").lead); assert.ok(ageOf(later).told.some((row) => row.what === "leader" && /retired/.test(row.says))); assert.ok(nameBy(run({ ...world, builtInRules: { "p-stops": "90" } }, DAY, "2037-06-10"), id)); });

test("met, they are one of his People; before that the People page and the AI's cards know nothing of them", () => {
  const { world, id } = led(); assert.equal(normalizeCircle(world.circle).people.length, 0); assert.deepEqual(whoHeKnows(world, DAY), []);
  const met = withMet(world, id, when(DAY)).world, [card] = normalizeCircle(met.circle).people; assert.equal(card.name, nameBy(met, id).name); assert.equal(card.stage, "met"); assert.equal(card.born, nameBy(met, id).born); assert.ok(card.notes.length <= 200); assert.equal(whoCanRun(met, DAY).length, 1); assert.equal(withMet(met, id, when(DAY)).world, met);
  const renamed = withFleet(met, HIM, { id: "fleet-1", name: "Long Watch" }, when(DAY)).world, later = run(renamed, DAY, "2036-02-02"); assert.match(normalizeCircle(later.circle).people[0].notes, /Admiral of his Long Watch since 2036/);
  const dead = { ...later, circle: { ...later.circle, people: later.circle.people.map((one) => ({ ...one, status: "dead" })) } }, after = run(dead, "2036-02-02", "2036-03-03"); assert.equal(nameBy(after, id), null);
});
test("each press has its Undo, and it is all as it was", () => {
  const start = game(), [one] = trio(start), done = withRecordChange(start, withOfficer(start, HIM, "fleet-1", one.id, when(DAY)).world, { source: "You (Space)", date: DAY, round: 1, player: HIM }), entry = done.recordChanges?.at?.(-1) || done.recordChanges?.entries?.at(-1), back = undoRecordChange(done, entry.id).world; assert.deepEqual(json(ageOf(back)), json(ageOf(start)));
  assert.ok(spaceMoved(start.hisSpace, done.hisSpace).some((line) => line.includes(one.name)));
});

test("the AI is told of two of them at the most, in the words he said yes to, and of nobody where there is nobody", () => {
  assert.equal(namesPiece(game()), ""); const { world, id } = led({ name: "Mei Tanaka", from: "Osaka", good: "rescue", wants: "job", renown: 58, loyal: 60 });
  assert.equal(namesPiece(world), "Known people up there: Mei Tanaka, admiral of his Home Guard, renown 58, loyal, wants his job. Only the game says who rises, turns or leaves. ");
  assert.equal(cardOf(world, nameBy(world, id)), "Admiral of his Home Guard since 2036, from Osaka. Good at rescues. Wants his job and says so.");
  const line = spaceLine(world, HIM, { date: DAY }), without = spaceLine(world, HIM, { date: DAY, names: false }); assert.equal(line.length - without.length, namesPiece(world).length); assert.ok(line.includes("Mei Tanaka")); assert.ok(!without.includes("Mei Tanaka"));
  const long = withAge(world, (age) => ({ names: [1, 2, 3].map((n) => ({ ...age.names[0], id: `local:x:${n}`, name: `Wanjakaterina Banerjeevirtanen${n}` })), fleets: [1, 2, 3].map((n) => ({ id: `fleet-${n}`, name: "The Very Long Watch Over The Outer Worlds", ships: { cruiser: 1 }, at: "earth", lead: `local:x:${n}` })) })); assert.ok(namesPiece(long).length <= NAMES_MOST && namesPiece(long).length > 0);
});
test("those who have gone are kept, and lead nothing", () => { const { world, id } = led(), gone = withGone(world, id, "home", DAY).world; assert.equal(ageOf(gone).names.length, 1); assert.equal(namesNow(gone).length, 0); assert.equal(OFFICER_SKILLS.length, 6); });
test("where each of the three comes from stays for their five years, whatever becomes of his towns meanwhile", () => {
  const colonies = (many) => Array.from({ length: many }, (_, n) => ({ id: `colony-${n + 1}`, name: `Town ${n + 1}`, place: "mars", since: "2025-01-01", town: "2030-01-01", people: 5000, plots: [], next: [] })), at = (all) => withAge(game(), () => ({ colonies: all })), homes = (world, date = DAY) => Array.from({ length: 60 }, (_, n) => officersFor(world, `fleet-${n + 1}`, date).map(({ id, from }) => `${id} ${from}`)).flat();
  const now = homes(at(colonies(4))); assert.ok(new Set(now.map((one) => one.split(" ").slice(1).join(" "))).size > 5);
  // More towns, larger ones, and one that has become a town since those five years began: the same.
  const later = [...colonies(4).map((one) => ({ ...one, people: 9e6 })), { ...colonies(5)[4], town: "2037-02-01" }, { ...colonies(6)[5], town: undefined }]; assert.deepEqual(homes(at(later), "2038-06-01"), now);
  // One town gone touches only those who were from it.
  const less = homes(at(colonies(4).slice(1))); now.forEach((one, n) => { if (!one.endsWith("Town 1")) assert.equal(less[n], one); });
  const from = (name) => now.filter((one) => one.endsWith(name)).length; for (const name of ["Town 1", "Town 2", "Town 3", "Town 4"]) assert.ok(from(name) > 18 && from(name) < 60, `${name}: ${from(name)}`);
});
test("a colony keeps the first of the month since when it has been a town, the same in one skip and in many", () => {
  const start = withColony(withAge(game(), () => ({ fleets: [] })), { name: "Ares", place: "mars", people: 5000 }, DAY).world, end = "2036-05-10", town = (world) => ageOf(world).colonies[0].town;
  assert.equal(town(start), undefined); assert.equal(town(run(start, DAY, end)), "2036-02-01"); assert.deepEqual(json(run(start, DAY, end, 1).hisSpace), json(run(start, DAY, end).hisSpace));
});
test("an admiral who is to govern is shown to lead a fleet, and both are said in one: that they govern, and what they left", () => {
  const { world, id } = led(), made = withColony(world, { name: "Ares", place: "mars", people: 5000 }, DAY).world, row = whoCanGovern(made, "mars", DAY).find((one) => one.id === id), { name } = nameBy(made, id); assert.equal(row.leads, "fleet-1");
  const rules = withGovernor(made, "mars", id, when(DAY)).world, first = spaceMoved(made.hisSpace, rules.hisSpace); assert.deepEqual(first, [`${name} governs Mars, and no longer leads Home Guard`]); assert.ok(!whoCanGovern(rules, "mars", DAY).find((one) => one.id === id).leads);
  const back = withFleet(rules, HIM, { id: "fleet-1", lead: id }, when(DAY)).world; assert.deepEqual(spaceMoved(rules.hisSpace, back.hisSpace), [`${name} leads Home Guard, and no longer governs Mars`]);
});
