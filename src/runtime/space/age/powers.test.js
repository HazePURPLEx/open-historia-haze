/*! Open Historia — the great peoples live by themselves: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays } from "../../gameDates.js";
import { battlesPart } from "./battles.js";
import { settleSpace } from "../program.js";
import { monthsOn, othersOf, withKnown, withMark } from "./others.js";
import { mindOf, answerOf } from "./powerMinds.js";
import { beginsWith, closedRegions, homeRegion, homesOf, POWER_IDS, POWER_ROWS } from "./powerRows.js";
import { regionsOfPower, shipsOfPower } from "./powerGoods.js";
import { fightsOpen, fleetsSeen, heldSeen, holderOf, partShips, powerDials, powerSeen, powersOn, powersPart, withoutTreaties, withPartShips } from "./powers.js";
import { ageOf, withAge } from "./record.js";
import { joinsHere, withJoined } from "./powerJoin.js";
import { helpOf, withHelp, withWord, wordOf } from "./powerWord.js";
import { worldsRound } from "./stars.js";
import { throneOn } from "./throneHurn.js";

const DAY = "2044-03-05", HIM = "Zed Smith";
const world = (rules = {}, age = {}) => ({ person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e12 } }, character: { settings: { fortuneStat: "fortune" } }, hisSpace: { on: DAY, bases: [], age: { credits: 1e12 / 1000, on: DAY, colonies: [], ...age } }, builtInRules: JSON.stringify(rules) });
const met = (rules, age) => withKnown(withKnown(world(rules, age), "liss", "met", DAY), "hurn", "met", DAY);
// (Whoever looks for a war of the Hurn and the Liss lets more happen between them: then there is one in this game.)
const NEAR = { "o-far-affair": "40" };
// (All wars but the front of the Thrum and the Ordin, which has no end.)
const quarrels = (state) => (state?.wars || []).filter(({ front }) => !front), hisWar = (state) => quarrels(state).filter(({ by, on }) => [by, on].sort().join() === "hurn,liss");
const all = (state) => Object.values(state.who).flatMap(({ parts }) => Object.values(parts).flatMap(({ regions }) => regions));
// (Only their own days.)
const alone = (from, years, each = () => {}) => { let next = from, at = DAY; const end = monthsOn(DAY, years * 12), rows = []; for (;;) { const on = powersPart.nextDay(ageOf(next), at); if (on > end) return { world: next, rows }; const done = powersPart.onDay(next, on); next = done.world; rows.push(...(done.happened || [])); each(ageOf(next).powers, on); at = on; } };

test("as it begins everybody has their home, and no region has two", () => {
  const start = beginsWith(), every = Object.values(start).flatMap((one) => Object.values(one).flat()); assert.equal(new Set(every).size, every.length);
  for (const id of POWER_IDS) { assert.equal(Object.values(start[id])[0][0], homeRegion(id)); for (const { id: part, regions } of POWER_ROWS[id].parts) assert.equal(start[id][part].length, regions); }
});

test("before he has met them nothing is kept and nothing told, and still their years go by", () => {
  const before = world(), at = JSON.stringify(before); assert.equal(powersPart.nextDay(ageOf(before), DAY), ""); assert.equal(powersPart.onDay(before, DAY).world, before);
  assert.equal(powerSeen(before, "liss", DAY), null); assert.deepEqual(heldSeen(before, DAY), []); assert.deepEqual(fleetsSeen(before, DAY), []); assert.equal(holderOf(before, homeRegion("liss"), DAY), null); assert.equal(JSON.stringify(before), at);
  assert.notDeepEqual(powersOn(before, "2017-01-01").who.hurn.store, powersOn(before, "2040-01-01").who.hurn.store); assert.equal(JSON.stringify(powersOn(before, "2033-07-08")), JSON.stringify(powersOn(before, "2033-07-20")), "between two of their days nothing moves");
});

test("met, they are in the save as they stood that day", () => {
  const one = met(), was = powersOn(one, DAY), kept = ageOf(powersPart.onDay(one, DAY).world).powers; assert.deepEqual(kept.who, was.who); assert.equal(kept.seed, DAY); assert.equal(powersPart.onDay(one, DAY).world.hisSpace.age.others, one.hisSpace.age.others);
  const only = withKnown(world(), "liss", "met", DAY), seen = powerSeen(only, "liss", DAY); assert.deepEqual(seen.others, [], "the Hurn aren't named to whoever hasn't met them"); assert.equal(powerSeen(only, "hurn", DAY), null); assert.equal(heldSeen(only, DAY).length, 1);
  assert.ok(!alone(only, 60).rows.some(({ says }) => /Hurn/.test(says)));
});

test("ten years in one skip, in months and through the save come to the same", () => {
  const go = (step, save) => { let next = met(), at = DAY; const end = "2054-03-05"; while (at < end) { const to = [addGameDays(at, step), end].sort()[0]; next = settleSpace(next, HIM, at, to).world; if (save) next = JSON.parse(JSON.stringify(next)); at = to; } return ageOf(next); };
  const long = go(5000, false), short = go(29, true); assert.deepEqual(short.powers, long.powers); assert.deepEqual(short.told, long.told); assert.deepEqual(short.others, long.others);
});

test("150 years: nobody is gone, nobody has it all, and no number runs away", () => {
  let wars = 0, months = 0; const { world: end, rows } = alone(met(), 150, (state, on) => {
    const every = all(state); assert.equal(new Set(every).size, every.length, "one region, one holder"); for (const n of every) assert.ok(!closedRegions().has(n) || POWER_IDS.some((id) => homesOf(id).includes(n)));
    for (const id of POWER_IDS) { assert.ok(Object.values(state.who[id].parts)[0].regions.includes(homeRegion(id)), "never a home"); for (const { ships } of Object.values(state.who[id].parts)) assert.ok(Number.isInteger(ships) && ships >= 0); for (const much of Object.values(state.who[id].store)) assert.ok(much >= 0 && much < 1e5); for (const [part, { ships }] of Object.entries(state.who[id].parts)) assert.ok(state.fleets.reduce((sum, one) => sum + (one.of === id ? one.by[part] || 0 : 0), 0) <= ships, "no fleet has more than there are"); }
    if (on.endsWith("-01")) { months += 1; wars += quarrels(state).length ? 1 : 0; }
  });
  assert.ok(rows.some(({ says }) => /are at war over/.test(says))); assert.ok(rows.some(({ says }) => /won the battle at/.test(says))); assert.ok(rows.some(({ says }) => /sign a trade treaty/.test(says))); assert.ok(rows.every(({ says }) => !/undefined|NaN|null/.test(says)), rows.find(({ says }) => /undefined|NaN|null/.test(says))?.says); assert.ok(wars < months / 2);
  assert.ok(JSON.stringify(ageOf(end).powers).length < 11000);
});

test("no region of his is ever taken by somebody who goes on to it", () => {
  const his = powersOn(world({ "o-far-spreads": "1" }), DAY), theirs = new Set(all(his)), regions = Object.fromEntries(Array.from({ length: 200 }, (_, n) => n + 1).filter((n) => !theirs.has(n)).map((n) => [n, { begun: DAY, at: 0 }]));
  const { world: end } = alone(met({ "o-far-spreads": "1" }, { regions }), 30); for (const n of all(ageOf(end).powers)) assert.ok(!regions[n]);
  const [shared] = Object.values(powersOn(world(), DAY).who.liss.parts)[0].regions.slice(1), there = powersPart.onDay(met({}, { regions: { [shared]: { begun: DAY, at: 0 } } }), DAY).world; assert.ok(!all(ageOf(there).powers).includes(shared), "one he was in before they met is his");
});

test("what they think of each other is the sum of its reasons, and each decides in its own way", () => {
  const state = structuredClone(powersOn(world(), DAY)), dials = powerDials({}); state.seed = "a"; const mind = mindOf(state, "hurn", "liss", DAY, dials); assert.equal(mind.mood, mind.reasons.reduce((sum, { worth }) => sum + worth, 0));
  state.who.hurn.short = { people: 12 }; state.who.liss.short = {}; assert.ok(mindOf(state, "hurn", "liss", DAY, dials).reasons.some(({ kind, good }) => kind === "short" && good === "people"));
  const vote = answerOf(state, "liss", "treaty", { mood: 90 }, "2044", dials); assert.equal(vote.voices.length, 7); assert.ok(vote.yes); assert.ok(!answerOf(state, "liss", "war", { mood: 90 }, "2044", dials).yes); assert.ok(answerOf(state, "liss", "war", { mood: 0 }, "2044", dials).yes); assert.ok(answerOf(state, "hurn", "war", { mood: 10 }, "2044", dials).yes); assert.ok(!answerOf(state, "hurn", "war", { mood: 60 }, "2044", dials).yes);
});

test("a house's warships are the ones the throne counts, and a lost war costs it", () => {
  const one = met(); assert.equal(throneOn(one, DAY).voices.find(({ id }) => id === "keld").weight, partShips(one, "hurn", "keld", DAY)); const more = withPartShips(one, "hurn", "keld", 7, DAY); assert.equal(partShips(more, "hurn", "keld", DAY), partShips(one, "hurn", "keld", DAY) + 7);
  let marked = null; alone(met({ "o-far-dares": "0", "o-far-treaty-road": "0", "o-far-lasts": "" }), 150, () => {}); let next = met(), at = DAY; while (!marked && at < "2190-01-01") { const on = powersPart.nextDay(ageOf(next), at); next = powersPart.onDay(next, on).world; marked = ageOf(next).others.hurn.rule?.marks?.find(({ kind }) => kind.startsWith("war-")) || null; at = on; } assert.ok(marked); assert.equal(marked.kind === "war-lost", marked.worth < 0);
  const dealt = withAge(powersPart.onDay(one, DAY).world, ({ powers }) => ({ powers: { ...powers, deals: [{ between: "hurn|liss", kind: "treaty", since: DAY, till: "2060-01-01" }] } })), over = withoutTreaties(dealt, "hurn", DAY); assert.deepEqual(ageOf(over.world).powers.deals, []); assert.equal(over.says.length, 1);
});

test("a battle waits for its day where fleets have met, and he can see it", () => {
  let next = met(NEAR), at = DAY, open = []; while (!open.length && at < "2190-01-01") { at = addGameDays(powersPart.nextDay(ageOf(next), at), 0); next = powersPart.onDay(next, at).world; const came = ageOf(next).powers.fleets.find(({ meets, war }) => meets && hisWar(ageOf(next).powers).some(({ id }) => id === war)); if (came) { open = fightsOpen(next, came.due); assert.deepEqual(fightsOpen(next, addGameDays(came.due, -1)), []); assert.ok(fleetsSeen(next, at).length); } }
  assert.equal(open.length, 1); assert.equal(open[0].sides.length, 2); assert.ok(open[0].sides[0].ships.cruiser > 0);
  // In a ship of his own at that star he can fight beside either, once, and it goes on from what came of it.
  const [{ war, by }] = open, fleet = ageOf(next).powers.fleets.find(({ meets, war: its }) => meets && its === war.id), day = fleet.due, on = worldsRound(war.star)[0].key, there = withAge(next, () => ({ pilot: { ships: [{ id: "own-1", kind: "kestrel", on: DAY }], flies: "own-1" }, him: { at: on, since: day, left: day, due: day, there: true } }));
  const joins = joinsHere(there, day); assert.deepEqual(joins.map(({ beside }) => beside).sort(), ["hurn", "liss"]); assert.deepEqual(joinsHere(next, day), []); assert.deepEqual(joinsHere(there, addGameDays(by, 1)), []);
  // (With a power of his that leads, whoever he takes the side of does more harm, and the others don't.)
  const led = joinsHere({ ...there, character: { ...there.character, powers: [{ id: "a", name: "Old Soldier", space: "lead" }] } }, day); joins.forEach(({ sides }, n) => { assert.ok(Math.abs(led[n].sides[0].guns - (sides[0].guns || 1) * 1.15) < 1e-9); assert.equal(led[n].sides[1].guns, sides[1].guns); });
  for (const fight of joins) for (const wins of [true, false]) {
    const [us, them] = fight.sides, half = Math.ceil(them.ships.cruiser / 2), result = { won: wins ? us.party : them.party, how: wins ? "won" : "beaten", seconds: 60, his: 2, hit: { hard: 10, where: [] }, sides: [{ party: us.party, name: us.name, ships: us.ships, downed: { cruiser: 1 }, fled: 0 }, { party: them.party, name: them.name, ships: them.ships, downed: { cruiser: half }, fled: 0 }] };
    const before = Object.fromEntries(POWER_IDS.map((id) => [id, shipsOfPower(ageOf(there).powers.who[id])])), done = withJoined(there, HIM, { fight, result, ship: "own-1" }, day), now = ageOf(done.world).powers; assert.equal(done.won, wins); assert.equal(done.battle.beside, us.party); assert.equal(done.battle.won, wins ? "you" : them.party); assert.deepEqual(battlesPart.moved(ageOf(there), ageOf(done.world)), [`A battle in space, ${wins ? "won" : "lost"}`]);
    assert.equal(shipsOfPower(now.who[fight.beside]), before[fight.beside] - 1); assert.equal(shipsOfPower(now.who[fight.against]), before[fight.against] - half); assert.equal(now.wars.find(({ id }) => id === fight.id).fights.at(-1).won, wins ? fight.beside : fight.against); assert.equal(now.wars.find(({ id }) => id === fight.id).held, wins ? fight.beside : fight.against);
    const thinks = (id) => othersOf(done.world).find((one) => one.id === id).marks.at(-1); assert.equal(thinks(fight.beside).kind, "beside"); assert.ok(thinks(fight.against).worth < 0); assert.deepEqual(joinsHere(done.world, day), []); assert.equal(ageOf(there).powers.wars.find(({ id }) => id === fight.id).fights.length, war.fights.length);
    const later = settleSpace(done.world, HIM, day, addGameDays(day, 400)).world, steps = [130, 130, 140].reduce(([was, at_], many) => { const to = addGameDays(at_, many); return [JSON.parse(JSON.stringify(settleSpace(was, HIM, at_, to).world)), to]; }, [done.world, day])[0]; assert.deepEqual(JSON.parse(JSON.stringify(ageOf(later).powers)), ageOf(steps).powers);
  }
});

test("with every number deleted it still goes on", () => {
  const rules = Object.fromEntries(["road", "treaty-road", "holds", "turns", "bad", "burns", "ship-metal", "builds", "spreads", "affair", "affair-years", "lasts", "notice", "calms", "dares", "reach", "remembers", "sends", "way", "waits", "rests", "front", "at-home", "gives", "longest", "truce", "votes", "war-votes", "from", "counts", "year"].map((id) => [`o-far-${id}`, ""]));
  for (const each of [rules, ...Object.keys(rules).map((id) => ({ [id]: "" }))]) { const { world: end } = alone(met(each), each === rules ? 40 : 6); for (const id of POWER_IDS) for (const much of Object.values(ageOf(end).powers.who[id].store)) assert.ok(Number.isFinite(much)); }
});

test("he speaks between them and sends what they lack, and both count", () => {
  const like = (of, rules = {}) => ["liss", "hurn"].reduce((next, id) => withMark(next, id, "gift", of, DAY, 120), powersPart.onDay(met(rules), DAY).world), calm = (one) => withAge(one, ({ powers }) => ({ powers: { ...powers, deals: [], wars: [], fleets: [], warned: [], truces: {} } }));
  const liked = calm(like(100)), hated = calm(like(-100)), asks = wordOf(liked, "liss", "hurn", DAY); assert.equal(asks.what, "treaty"); for (const side of asks.sides) assert.equal(side.yes, side.sum >= asks.from);
  const yes = withWord(liked, "liss", "hurn", { date: DAY }); assert.ok(yes.yes); assert.equal(ageOf(yes.world).powers.deals.length, 1); assert.ok(othersOf(yes.world).every(({ marks }) => marks.at(-1).kind === "word")); assert.equal(wordOf(yes.world, "liss", "hurn", DAY).no, "treaty"); assert.ok(withWord(yes.world, "liss", "hurn", { date: DAY }).problem);
  const no = withWord(hated, "hurn", "liss", { date: DAY }); assert.equal(no.yes, false); assert.equal(ageOf(no.world).powers.deals.length, 0); assert.match(withWord(no.world, "liss", "hurn", { date: DAY }).problem, /not long ago/);
  // Peace: the region stays with whoever holds the star, their fleets are gone, and they leave each other alone.
  let war = met(NEAR), at = DAY; while (!hisWar(ageOf(war).powers).length && at < "2190-01-01") { at = powersPart.nextDay(ageOf(war), at); war = powersPart.onDay(war, at).world; } const kind = withMark(withMark(war, "liss", "gift", 100, at, 120), "hurn", "gift", 100, at, 120), peace = withWord(withAge(kind, ({ powers }) => ({ powers: { ...powers, marks: [] } })), "liss", "hurn", { date: at }), now = ageOf(peace.world).powers;
  assert.ok(peace.yes); assert.deepEqual(hisWar(now), []); assert.ok(now.fleets.every(({ war: its }) => now.wars.some(({ id }) => id === its))); assert.ok(now.truces["hurn|liss"] > at); assert.equal(now.past.at(-1).id, hisWar(ageOf(war).powers)[0].id); const after = settleSpace(peace.world, HIM, at, addGameDays(at, 800)).world; assert.deepEqual(hisWar(ageOf(after).powers), []);
  // What one lacks: it is there the same day, paid for, and no longer missing.
  const poor = withAge(liked, ({ powers }) => ({ powers: { ...powers, who: { ...powers.who, liss: { ...powers.who.liss, store: { ...powers.who.liss.store, ships: 0 }, short: { ships: 7 } } } } })), help = helpOf(poor, "liss", DAY); assert.equal(help.good, "ships"); assert.ok(help.price > 0 && help.loads > 0);
  const sent = withHelp(poor, HIM, "liss", { date: DAY }), store = ageOf(sent.world).powers.who.liss; assert.equal(store.store.ships, help.loads); assert.deepEqual(store.short, {}); assert.ok(ageOf(sent.world).credits < ageOf(poor).credits); assert.equal(othersOf(sent.world).find(({ id }) => id === "liss").marks.at(-1).worth, 14); assert.ok(withHelp(sent.world, HIM, "liss", { date: DAY }).problem);
  assert.equal(helpOf(like(0, { "o-far-help": "" }), "liss", DAY), null); assert.equal(wordOf(world(), "liss", "hurn", DAY), null); assert.ok([yes, no, peace, sent].every((one) => !/undefined|NaN/.test(JSON.stringify(ageOf(one.world).told || []))));
});

test("all of them at once: whom he meets has a page, each decides by its own government, and the front never moves", () => {
  const every = POWER_IDS.reduce((next, id) => withKnown(next, id, "met", DAY), world()), first = powersPart.onDay(every, DAY).world, at = ageOf(first).powers.wars.find(({ front }) => front), theirs = (state) => regionsOfPower(state.who.ordin).slice().sort();
  assert.deepEqual([at.by, at.on, at.held], ["thrum", "ordin", "ordin"]); let fought = 0; const { world: end, rows } = alone(first, 60, (state) => { const front = state.wars.find(({ id }) => id === at.id); fought = Math.max(fought, front.fights.length); assert.equal(front.held, "ordin"); assert.equal(front.aim, at.aim); assert.deepEqual(theirs(state), theirs(ageOf(first).powers)); assert.ok(state.deals.every(({ between }) => !between.includes("thrum"))); });
  assert.equal(fought, 7 - 1); assert.ok(rows.every(({ says }) => !/undefined|NaN|null/.test(says))); assert.ok(rows.some(({ says }) => /Kessari/.test(says)));
  for (const id of POWER_IDS) { const page = powerSeen(end, id, "2104-03-05"); assert.equal(page.others.length, POWER_IDS.length - 1); assert.ok(page.regions > 0); } assert.deepEqual(powerSeen(end, "ordin", "2104-03-05").goods.map(({ key }) => key), ["building", "ships"], "machines eat nothing");
  assert.equal(wordOf(end, "thrum", "ordin", "2104-03-05"), null); assert.equal(helpOf(end, "thrum", "2104-03-05"), null);
  // (What the player has done for any of them counts when they are asked, not only with the first two.)
  for (const id of ["kessari", "green", "ordin"]) { const you = (state) => wordOf(state, id, "liss", DAY).sides[0].rows.find(({ kind }) => kind === "you")?.worth || 0; assert.ok(you(withMark(first, id, "help", 40, DAY, 120)) > you(first), id); }
});
