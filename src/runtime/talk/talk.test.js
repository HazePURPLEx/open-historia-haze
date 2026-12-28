import assert from "node:assert/strict";
import { test } from "node:test";
import { fileCircleReply, fileCircleSkipLines } from "../circle.js";
import { withRecordChange, undoRecordChange } from "../recordChanges.js";
import { syncPeople } from "../people.js";
import { withFoughtOn } from "../space/age/onFoot.js";
import { withHisDays } from "../space/age/him.js";
import { colonyBy } from "../space/age/standing.js";
import { comesDown } from "../turf/sellers.js";
import { everybodyNow, spokenTo } from "./about.js";
import { buyHere, cameDown, dealerBlock, dealerIn, mayComeDown, offHere, wares, withoutDeals } from "./dealer.js";
import { linesNow, metHere, saysNow, streetFolk } from "./passing.js";
import { cityTold, faceToFace } from "./told.js";
import { setActiveFeatures } from "../gameFeatures.js";
import { aboutNow, partOfDay, whereAt } from "./where.js";

const DAY = "2066-04-02", plots = "homes works homes farm water homes park lab".split(" ").map((what, at) => ({ at, what, on: what === "park" ? "2066-02-01" : "2030-01-01" }));
const world = withHisDays({ circle: { people: [
  { id: "mia", name: "Mia Reed", group: "people", stage: "girlfriend", status: "active", born: "2032-04-05" }, { id: "tom", name: "Tom Hale", group: "friend", stage: "friend", status: "active", born: "2029-06-01" }, { id: "ann", name: "Ann Lowe", group: "friend", stage: "friend", status: "active", born: "2030-01-01" }] },
  character: { cash: 100 }, person: { name: "Rowan Marsh" }, hisSpace: { on: DAY, age: { on: DAY, tree: { found: [] }, fleets: [], colonies: [{ id: "col-1", name: "Mars Base", place: "mars", spot: 0, since: "2022-06-01", people: 60000, plots }], worlds: { mars: { bars: [100, 100, 100, 100] } }, him: { at: "col-1", with: ["mia", "tom"], since: "2066-03-01", left: "2066-03-01", due: "2066-03-05", there: true } } } }, "2066-03-05");
const colony = colonyBy(world, "col-1"), LOWER = ["[DEAL] price: lower"];

test("whoever came with him is there, each where they would be at that hour, and nobody else", () => {
  const at = (hour) => Object.fromEntries(aboutNow(world, colony, { date: DAY, hour }).map((one) => [one.name, one.spot.at]));
  assert.deepEqual(at(20), { "Mia Reed": "home", "Tom Hale": "bar" }); assert.deepEqual(at(20), at(20)); assert.deepEqual([6, 7, 17, 18, 22, 23].map(partOfDay), ["night", "day", "day", "evening", "evening", "night"]);
  assert.equal(whereAt({ name: "X", kind: "dealer" }, { hour: 12, date: DAY }), null); assert.equal(whereAt({ name: "X", kind: "dealer" }, { hour: 23, date: DAY }).at, "alley");
  assert.deepEqual(whereAt({ name: "X", kind: "known", good: "people", lives: true }, { hour: 10, date: "2066-04-01", plots }), { at: "work", what: "farm" });
});
test("the dealer sells at the black market's price, for cash, and what he buys is his", () => {
  const [weed] = wares(world, colony, DAY), done = buyHere(world, "Rowan Marsh", { colony, id: weed.id, date: DAY });
  assert.equal(done.world.character.cash, 100 - weed.price); assert.equal(done.world.character.possessions[0].name, weed.name); assert.equal(done.world.character.possessions[0].carried, true); assert.ok(buyHere(world, "Rowan Marsh", { colony, id: "bread", date: DAY }).problem);
  assert.equal(dealerIn(world, colony, DAY).name, dealerIn(world, colony, "2070-01-01").name);
});
test("only the dealer's one line brings the price down: once a day, and no further than its most", () => {
  assert.equal(cameDown(world, colony, ["I'll let you have it cheaper", "[HOUSEHOLD] money | amount: 5000"], DAY), null); assert.deepEqual(withoutDeals([...LOWER, "[OTHER] x"]), ["[OTHER] x"]);
  let next = cameDown(world, colony, LOWER, DAY); assert.equal(offHere(next, colony, DAY), comesDown(world).each); assert.equal(cameDown(next, colony, LOWER, DAY), null); assert.match(dealerBlock(next, colony, DAY), /won't come down any further today/);
  const [weed] = wares(next, colony, DAY); assert.equal(weed.price, Math.round(weed.was * 95) / 100); assert.equal(buyHere(next, "Rowan Marsh", { colony, id: weed.id, date: DAY }).paid, weed.price);
  for (const day of ["2066-04-03", "2066-04-04"]) next = cameDown(next, colony, LOWER, day); assert.equal(offHere(next, colony, DAY), comesDown(world).most); assert.equal(mayComeDown(next, colony, "2066-05-01"), false);
});
test("a better price is undone like everything else", () => {
  const kept = withRecordChange(world, cameDown(world, colony, LOWER, DAY), { source: "Talk", date: DAY, round: 1, player: "Rowan Marsh" }), back = undoRecordChange(kept, kept.recordChanges.at(-1).id); assert.equal(offHere(kept, colony, DAY), 5); assert.equal(offHere(back.world || back, colony, DAY), 0);
});
test("strangers say what is true there, without the AI; one he stops is on his cards from then on", () => {
  const lines = linesNow(world, colony, { date: DAY, hour: 11 }); assert.match(lines[0], /new park/); assert.ok(!lines.some((line) => /dome|dreamt/.test(line)));
  const [one, two] = streetFolk(colony, DAY, 4); assert.ok(["her", "him"].includes(one.drawn)); assert.notEqual(one.name, two.name); assert.ok(lines.includes(saysNow(world, colony, one.name, { date: DAY, hour: 11 }))); assert.notEqual(saysNow(world, colony, one.name, { date: DAY, hour: 11 }), saysNow(world, colony, one.name, { date: DAY, hour: 11, times: 1 }));
  const met = metHere(world, colony, { ...one, role: "somebody who lives in Mars Base" }, DAY); assert.equal(met.circle.people.at(-1).name, one.name); assert.equal(metHere(met, colony, one, DAY), met);
});
test("the AI is told where they stand and that they talk aloud, and never his name", () => {
  const told = `${faceToFace({ place: "Mars Base, on Mars", spot: { at: "bar" }, hour: 20 })}\n${cityTold(world, colony, DAY)}\n${dealerBlock(world, colony, DAY)}`; assert.match(told, /in the bar in Mars Base, on Mars\. It is evening/); assert.doesNotMatch(told, /Rowan/);
});
test("nobody stands in two places, a stranger he spoke to is known from then on, and a word in a bar is not being in touch", () => {
  const names = (now, hour) => everybodyNow(now, colony, { date: DAY, hour }).map((one) => one.name); for (const hour of [11, 20, 23]) assert.equal(new Set(names(world, hour)).size, names(world, hour).length);
  const keeper = everybodyNow(world, colony, { date: DAY, hour: 20 }).find((one) => one.spot.keeps), met = spokenTo(world, colony, keeper, DAY), tom = everybodyNow(world, colony, { date: DAY, hour: 20 }).find((one) => one.kind === "friend"); assert.equal(spokenTo(world, colony, tom, DAY), world);
  assert.equal(everybodyNow(met, colony, { date: DAY, hour: 20 }).filter((one) => one.name === keeper.name).length, 1); assert.equal(everybodyNow(met, colony, { date: DAY, hour: 20 }).find((one) => one.spot.keeps).name, keeper.name); 
  const said = (more) => ({ ...met, phone: { threads: [{ author: keeper.name, messages: [{ from: "player", text: "A beer.", date: DAY, ...more }, { from: "them", text: "Coming up.", date: DAY, ...more }] }] } }), stage = (now) => syncPeople(now, { date: DAY }).circle.people.find((one) => one.name === keeper.name).stage; assert.equal(stage(said({ here: "in the bar" })), "met"); assert.equal(stage(said({})), "talking");
});
test("whoever has died is not standing there, somebody else keeps the bar, and a city with nobody left has nobody of its own", () => {
  const at = (now, where = colony) => everybodyNow(now, where, { date: DAY, hour: 20 }), dies = (one) => { const met = spokenTo(world, colony, one, DAY); return { ...met, circle: { ...met.circle, people: met.circle.people.map((card) => (card.name === one.name ? { ...card, status: "dead" } : card)) } }; };
  const dealer = at(world).find((one) => one.kind === "dealer"), keeper = at(world).find((one) => one.spot.keeps); assert.ok(!at(dies(dealer)).some((one) => one.name === dealer.name));
  const after = at(dies(keeper)); assert.ok(!after.some((one) => one.name === keeper.name)); assert.ok(after.find((one) => one.spot.keeps)); assert.ok(at(world, { ...colony, people: 0 }).every((one) => !["dealer", "stranger"].includes(one.kind)));
});
test("whoever isn't grown up, or whose age nobody has said, is set down nowhere at any hour", () => {
  const card = (name, more) => ({ id: name, name, group: "friend", stage: "friend", status: "active", where: "Mars Base, on Mars", ...more }), young = [card("Poppy Hale", { born: "2059-01-01" }), card("Sam Hale", { born: "2050-05-05", stage: "known", group: "people" }), card("Lily Marsh", { born: "2053-09-09", stage: "family" }), card("Kit Doe", { grown: "child" }), card("Noa Doe", { notes: "15-year-old neighbour" }), card("Uma Doe", {})];
  const now = { ...world, circle: { people: [...world.circle.people, ...young, card("Jo Grown", { grown: "adult" })] }, hisSpace: { ...world.hisSpace, age: { ...world.hisSpace.age, him: { ...world.hisSpace.age.him, with: ["mia", "tom", ...young.map((one) => one.id), "Jo Grown"] } } } }, seen = new Set();
  for (const date of [DAY, "2066-04-03", "2066-04-04"]) for (let hour = 0; hour < 24; hour += 1) for (const one of everybodyNow(now, colony, { date, hour })) { seen.add(one.name); assert.ok(!young.some(({ name }) => name === one.name), `${one.name} at ${hour}`); assert.ok(one.age >= 18 || one.name === "Jo Grown"); }
  assert.ok(seen.has("Jo Grown") && seen.has("Mia Reed") && seen.has("Tom Hale"));
});
test("a new dealer comes the months after one has died that stand on the rules page, and none where a game has no such life", () => {
  const first = dealerIn(world, colony, DAY), dead = (now) => ({ ...now, circle: { people: [...now.circle.people, { id: "d", name: first.name, group: "people", status: "dead", died: DAY, born: "2020-01-01" }] } }), gone = dead(world);
  assert.equal(dealerIn(gone, colony, "2066-06-01"), null); const next = dealerIn(gone, colony, "2066-07-10"); assert.ok(next && next.name !== first.name); assert.equal(offHere(cameDown(world, colony, LOWER, DAY), colony, DAY), 5);
  assert.equal(dealerIn({ ...gone, builtInRules: { "t-dealer-new": "" } }, colony, "2069-01-01"), null); assert.equal(dealerIn({ ...gone, builtInRules: { "t-dealer-new": "0" } }, colony, DAY).name, next.name); assert.deepEqual(comesDown({ builtInRules: { "t-down": "10", "t-down-most": "30" } }), { each: 10, most: 30 });
  setActiveFeatures({ personalScreens: { enabled: false } }, null); try { const bare = { hisSpace: world.hisSpace }; assert.equal(dealerIn(bare, colony, DAY), null); const kinds = everybodyNow(bare, colony, { date: DAY, hour: 20 }).map((one) => one.kind); assert.ok(kinds.length && kinds.every((kind) => kind === "stranger")); assert.ok(buyHere(bare, "X", { colony, id: "drug-weed", date: DAY }).problem); } finally { setActiveFeatures(null, null); }
});
test("they talk of a lost dome, a death, visitors and a holiday where it is true, and never where it isn't", () => {
  const says = (now, where = colony, date = DAY) => linesNow(now, where, { date, hour: 11 }).join(" "), lost = (on) => ({ ...colony, plots: colony.plots.map((one) => (one.at === 0 ? { ...one, lost: "2066-03-01", on } : one)) }), age = (more) => ({ ...world, hisSpace: { ...world.hisSpace, age: { ...world.hisSpace.age, ...more } } });
  assert.doesNotMatch(says(world), /lost dome|died here|holiday|Liss|not alone/i); assert.match(says(world, lost("2066-09-01")), /heard the dome go/); assert.match(says(world, lost("2066-03-20")), /air in the lost dome again/); assert.doesNotMatch(says(world, lost("2066-03-20")), /new flats/); assert.doesNotMatch(cityTold(world, lost("2066-03-20"), DAY), /homes/);
  const died = (where, on) => ({ ...world, circle: { people: [{ id: "x", name: "Al Low", group: "people", status: "dead", died: on, where }] } }), place = metHere(world, colony, { name: "Zed Low", born: "2030-01-01" }, DAY).circle.people.at(-1).where; assert.match(says(died(place, "2066-03-20")), /died here/); assert.doesNotMatch(says(died(place, "2065-03-20")), /died here/); assert.doesNotMatch(says(died("London", "2066-03-20")), /died here/);
  const shot = (id, on = "2066-03-20") => age({ told: [{ on, what: "shot", id, dead: 2, says: "x" }] }); assert.match(says(shot("col-1")), /was shooting here/); assert.doesNotMatch(says(shot("col-2")), /shooting/); assert.doesNotMatch(says(shot("col-1", "2065-03-20")), /shooting/);
  assert.match(says(age({ others: { liss: { kind: "power", knows: "met", seen: "2066-01-01", met: "2066-01-01", traded: "2066-02-01" } } })), /not alone out here.*The Liss are trading/); const day = (at) => age({ legend: [{ id: "first:mars", on: "2022-04-02", what: "first", name: "Landing Day", yearly: { at, since: "2030-01-01" } }] });
  assert.match(says(day("")), /Happy holiday/); assert.match(says(day("col-1"), colony, "2066-03-28"), /for the holiday/); assert.doesNotMatch(says(day("col-9")), /holiday/);
});
test("however a card turns dead, the day is on it: by the Advisor's line, by a skip, by hand; undone, it is gone", () => {
  const card = (now) => now.circle.people.find((one) => one.name === "Tom Hale"), change = (after, date = DAY) => withRecordChange(world, after, { source: "x", date, round: 1, player: "Rowan Marsh" });
  const told = change(fileCircleReply(world, "[CIRCLE] update | name: Tom Hale | status: killed", { date: DAY }).world), skipped = change(fileCircleSkipLines(world, ["circle update | name: Tom Hale | status: dead"], { date: "2066-05-01" }).world, "2066-05-01");
  assert.equal(card(told).status, "dead"); assert.equal(card(told).died, DAY); assert.equal(card(skipped).died, "2066-05-01"); assert.equal(card(syncPeople(skipped)).died, "2066-05-01");
  const kept = change({ ...world, circle: { people: world.circle.people.map((one) => (one.name === "Tom Hale" ? { ...one, status: "dead", died: "2066-03-30" } : one)) } }); assert.equal(card(kept).died, "2066-03-30");
  assert.equal(card(withRecordChange(told, { ...told, circle: { ...told.circle, people: told.circle.people.map((one) => ({ ...one, notes: "Buried." })) } }, { source: "x", date: "2066-06-01" })).died, DAY); const back = undoRecordChange(told, told.recordChanges.at(-1).id), undone = back.world || back; assert.equal(card(undone).status, "active"); assert.equal(card(undone).died, undefined);
});
test("a dealer killed on foot leaves the alley empty for the three months, and the street talks of it", () => {
  const at = (now, date) => everybodyNow(now, colonyBy(now, "col-1"), { date, hour: 22 }).find((one) => one.kind === "dealer"), one = at(world, DAY), fought = (now) => withFoughtOn(now, { colony: "col-1", killed: [{ name: one.name, lives: true }] }, { date: DAY }).world;
  const kept = withRecordChange(world, fought(spokenTo(world, colony, one, DAY)), { source: "On foot", date: DAY, round: 1, player: "Rowan Marsh" }), card = kept.circle.people.find(({ name }) => name === one.name); assert.deepEqual([card.status, card.died], ["dead", DAY]);
  for (const date of [DAY, "2066-05-15", "2066-07-01"]) assert.equal(at(kept, date), undefined, date); const next = at(kept, "2066-07-03"); assert.ok(next && next.name !== one.name); assert.equal(buyHere(kept, "Rowan Marsh", { colony, id: "drug-weed", date: "2066-05-15" }).paid, 0);
  assert.match(linesNow(kept, colonyBy(kept, "col-1"), { date: "2066-04-10", hour: 11 }).join(" "), /was shooting here/); const back = undoRecordChange(kept, kept.recordChanges.at(-1).id); assert.equal(at(back.world || back, DAY).name, one.name);
});
test("more people are out where more live", () => {
  const out = (people, hour) => everybodyNow({}, { ...colony, people }, { date: DAY, hour }).filter((one) => one.kind === "stranger" && !one.spot.keeps).length; assert.deepEqual([50, 2000, 20000, 500000].map((people) => out(people, 11)), [3, 5, 6, 7]); assert.deepEqual([50, 2000, 20000, 500000].map((people) => out(people, 20)), [2, 3, 4, 5]); assert.equal(out(500000, 2), 0);
});
