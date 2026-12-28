import assert from "node:assert/strict";
import { test } from "node:test";
import { withRecordChange, undoRecordChange } from "../recordChanges.js";
import { syncPeople } from "../people.js";
import { withHisDays } from "../space/age/him.js";
import { colonyBy } from "../space/age/standing.js";
import { COMES_DOWN } from "../turf/sellers.js";
import { everybodyNow, spokenTo } from "./about.js";
import { buyHere, cameDown, dealerBlock, dealerIn, mayComeDown, offHere, wares, withoutDeals } from "./dealer.js";
import { linesNow, metHere, saysNow, streetFolk } from "./passing.js";
import { cityTold, faceToFace } from "./told.js";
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
  assert.equal(done.world.character.cash, 100 - weed.price); assert.equal(done.world.character.possessions[0].name, weed.name); assert.ok(buyHere(world, "Rowan Marsh", { colony, id: "bread", date: DAY }).problem);
  assert.equal(dealerIn(colony, DAY).name, dealerIn(colony, "2070-01-01").name);
});
test("only the dealer's one line brings the price down: once a day, and no further than its most", () => {
  assert.equal(cameDown(world, colony, ["I'll let you have it cheaper", "[HOUSEHOLD] money | amount: 5000"], DAY), null); assert.deepEqual(withoutDeals([...LOWER, "[OTHER] x"]), ["[OTHER] x"]);
  let next = cameDown(world, colony, LOWER, DAY); assert.equal(offHere(next, colony, DAY), COMES_DOWN.each); assert.equal(cameDown(next, colony, LOWER, DAY), null); assert.match(dealerBlock(next, colony, DAY), /won't come down any further today/);
  const [weed] = wares(next, colony, DAY); assert.equal(weed.price, Math.round(weed.was * 95) / 100); assert.equal(buyHere(next, "Rowan Marsh", { colony, id: weed.id, date: DAY }).paid, weed.price);
  for (const day of ["2066-04-03", "2066-04-04"]) next = cameDown(next, colony, LOWER, day); assert.equal(offHere(next, colony, DAY), COMES_DOWN.most); assert.equal(mayComeDown(next, colony, "2066-05-01"), false);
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
