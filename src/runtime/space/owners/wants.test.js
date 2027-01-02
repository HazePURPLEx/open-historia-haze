import assert from "node:assert/strict";
import test from "node:test";
import { SPACE_LISS } from "../../rules/numbers.js";
import { fortuneOf } from "../purse.js";
import { settleSpace } from "../program.js";
import { ageOf } from "../age/record.js";
import { lissOn, withLissTrade, withLissTreaty } from "../age/liss.js";
import { lissPrompt } from "../age/lissTold.js";
import { moodOf, monthsOn, withKnown, withMark } from "../age/others.js";
import { peoples, youngId } from "../age/peoples.js";
import { partShips, withPartShips } from "../age/powers.js";
import { withDeal, youngOn } from "../age/young.js";
import { withOwners } from "./books.js";
import { quarrelOpen, quarrelsOf, sidesOf, withQuarrelAnswer } from "./quarrels.js";
import { hasSeat, lissShut, wantsOf } from "./seat.js";
import { rivalEnded, rivalsWaiting } from "./waits.js";
import { tableOn, withLissMonth, withWishAnswer } from "./wants.js";

const HIM = "Rowan Vale", DAY = "2061-01-10", FIRST = "2061-02-01", people = peoples().find(({ from }) => from > 0) || peoples()[0];
const techs = ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Domes", "Orbital Dock"].map((name) => ({ name, on: "2030-01-02" }));
// (He knows the Liss for years, and a young people that has cities.)
const game = ({ mood = 0, rivals = true, his = 2 } = {}) => {
  const him = { person: { home: "Ireland", name: HIM, stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 5e9 } }, character: { settings: { fortuneStat: "fortune" } }, relations: [], hisSpace: { on: DAY, site: { name: "Kourou", lng: -52.77, lat: 5.24, own: true }, craft: [], bases: [], age: { on: DAY, tree: { found: techs }, colonies: [{ id: "colony-1", name: "Halley", place: "moon", land: "shackleton", good: "ice", site: "Kourou", spot: { lng: 69.9, lat: -80.6 }, since: "2032-01-01", people: 900, plots: [], next: [], calling: "" }], fleets: [{ id: "fleet-1", name: "First Fleet", ships: { cruiser: his }, at: "earth", since: DAY }] } } };
  let world = withKnown(withKnown(withOwners(him, { refs: ["country:China"], date: DAY, seed: "liss", rivals }), "liss", "met", "2058-01-10"), youngId(people), "met", "2059-01-10", "young");
  if (mood) world = withMark(world, "liss", "gift", mood, "2060-01-01"); return withPartShips(world, "liss", "liss", 200 - partShips(world, "liss", "liss", DAY), DAY);
};
const helped = (more) => { const done = withDeal(game(more), youngId(people), "help", { date: DAY }); assert.ok(!done.problem, done.problem); return done.world; };
const month = (world, date) => withLissMonth(world, date, HIM, true).world, answer = (world, what, date = "2061-02-03") => { const done = withWishAnswer(world, HIM, wantsOf(world).ask.id, what, { date }); assert.ok(!done.problem, done.problem); return done.world; }, moodNow = (world, date) => moodOf(world, "liss", date).mood;
const quarrel = (world, change = {}) => ({ ...world, spaceShared: { ...world.spaceShared, quarrels: [{ id: "quarrel-1", by: "country:China", how: "comes", place: "moon", land: "shackleton", price: 1e6, due: "2061-08-01", leaves: "2061-07-29", ships: { cruiser: 4 }, since: DAY, why: "kind", ...change }] } });

test("they ask only where they are open, in a game with rivals, and when there is something to ask", () => {
  assert.equal(wantsOf(withLissMonth(helped(), FIRST, HIM).world).ask, null); assert.equal(wantsOf(month(helped({ rivals: false }), FIRST)).ask, null); assert.equal(wantsOf(month(game(), FIRST)).ask, null);
  const world = month(helped(), FIRST), { ask } = wantsOf(world); assert.equal(ask.what, "young"); assert.equal(ask.about, youngId(people)); assert.equal(ask.due, "2061-05-01"); const [waits] = rivalsWaiting(world); assert.equal(waits.kind, "liss"); assert.equal(waits.stops, false); assert.match(waits.says, /^The Liss ask you to leave the .+ alone for 10 years$/);
});
test("yes ends the help that day, pleases them, and with four votes there is a seat", () => {
  const before = month(helped({ mood: 30 }), FIRST), was = moodNow(before, "2061-02-03"), then = answer(before, "yes"); assert.equal(youngOn(then, youngId(people), "2061-02-03").deal, "alone"); assert.equal(moodNow(then, "2061-02-03"), Math.min(100, was + 10)); assert.ok(hasSeat(then)); assert.match(rivalEnded(then, "2061-02-03"), /you have a seat at their Long Table/);
  const few = answer(month(helped(), FIRST), "yes"); assert.equal(hasSeat(few), tableOn(few, "2061-02-03").yes >= 4);
});
test("no costs what it says; too few who stand by him shut the door for three years, and no longer", () => {
  const liked = answer(month(helped({ mood: 30 }), FIRST), "no"); assert.equal(lissShut(liked, "2061-02-03"), "");
  const cold = answer(month(helped({ mood: -25 }), FIRST), "no"), now = lissOn(cold, "2061-02-03"); assert.equal(now.shut, "2064-02-01"); assert.equal(now.tradeFrom, now.shut); assert.match(withLissTreaty(cold, { date: "2061-02-03" }).problem, /shut their door/); assert.equal(youngOn(cold, youngId(people), "2061-02-03").deal, "help"); assert.equal(lissShut(cold, "2064-02-01"), "");
  const quiet = month(month(helped(), FIRST), "2061-05-01"); assert.match(ageOf(quiet).told.at(-1).says, /^You gave the Liss no answer/); assert.equal(wantsOf(quiet).ask, null);
});
test("a broken word loses the seat, and nobody is kept from breaking it", () => {
  const seat = answer(month(helped({ mood: 30 }), FIRST), "yes"), again = withDeal(seat, youngId(people), "help", { date: "2061-02-10" }); assert.ok(!again.problem); const broke = month(again.world, "2061-03-01"); assert.ok(!hasSeat(broke)); assert.equal(wantsOf(broke).word, null); assert.equal(moodNow(broke, "2061-03-01"), moodNow(seat, "2061-03-01") - 25);
  const kept = month(seat, "2071-02-01"); assert.equal(wantsOf(kept).word, null); assert.ok(hasSeat(kept));
});
test("they ask him to pay; paid, half comes back; fought, his word is broken", () => {
  const asked = month(quarrel(game({ mood: 30 })), FIRST); assert.equal(wantsOf(asked).ask.what, "peace"); const word = answer(asked, "yes"), paid = withQuarrelAnswer(word, HIM, "quarrel-1", "pay", { date: "2061-02-05" }).world, had = fortuneOf(paid, HIM), then = month(paid, "2061-03-01");
  assert.equal(fortuneOf(then, HIM) - had, 5e5); assert.ok(hasSeat(then)); const fought = month(quarrel(word, { over: "2061-08-01", end: "held" }), "2061-08-01"); assert.match(ageOf(fought).told.at(-1).says, /^You gave the Liss your word not to fight, and broke it/);
});
test("with a seat a tenth of their warships stand beside his, and lose their own", () => {
  const plain = quarrel(game({ mood: 30 })), seat = quarrel(answer(month(helped({ mood: 30 }), FIRST), "yes")), one = quarrelOpen(seat), sides = sidesOf(seat, one, "2061-02-05"), had = partShips(seat, "liss", "liss", "2061-02-05");
  assert.equal(sides.yours.beside, Math.floor(had / 10)); assert.equal(sides.yours.ships.cruiser, sidesOf(plain, quarrelOpen(plain), "2061-02-05").yours.ships.cruiser + sides.yours.beside); assert.ok(sides.yours.worth > sidesOf(plain, one, "2061-02-05").yours.worth);
  const then = settleSpace(quarrel(seat, { answer: "fight", ships: { cruiser: 12 } }), HIM, "2061-02-05", "2061-08-01").world, [over] = quarrelsOf(then); assert.equal(over.end, "held"); assert.ok((over.lost.you.cruiser || 0) <= 2);
});
test("they wait between two things, and each can be taken out of the rules", () => {
  const world = month(helped(), FIRST), over = answer(world, "no"), at = monthsOn("2061-02-03", 35); assert.equal(wantsOf(month(over, at)).ask, null); assert.ok(wantsOf(month(over, "2064-03-01")).ask);
  const without = (id) => ({ ...helped(), builtInRules: { [id]: "" } }); assert.equal(wantsOf(month(without("w-first"), FIRST)).ask, null); assert.equal(wantsOf(month(without("w-alone"), FIRST)).ask, null);
});
test("a skip of a year and its months end the same, and the AI gets none of their reasons", () => {
  const once = (to) => to.reduce(([world, from], date) => [settleSpace(world, HIM, from, date).world, date], [answer(month(helped(), FIRST), "no"), "2061-02-03"])[0], year = once(["2062-02-01"]), months = once(Array.from({ length: 12 }, (_, i) => monthsOn("2061-02-01", i + 1))); assert.deepEqual(wantsOf(year), wantsOf(months));
  assert.doesNotMatch(lissPrompt(answer(month(helped(), FIRST), "no"), HIM, "2061-02-03", { on: true }), /wish|said no/); assert.equal(SPACE_LISS.length, 13); assert.ok(withLissTrade);
});
