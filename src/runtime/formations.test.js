/*! Open Historia — formations: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/formations.test.js
// (docs/integration/units/plan.md, step 2.) On units.test.js's small made-up map: Small lies between Big and Friend, he lives in Far.
import test from "node:test";
import assert from "node:assert/strict";
import { runDays } from "./countryDays.js";
import { formationNamed, ledBy, normalizeFormations, SHAPES, SPOTS, withoutFormation } from "./formations.js";
import { addGameDays } from "./gameDates.js";
import { armyGrammar, fileArmyReply, forcesOf, marchOdds, whoGoes, withWarOrder } from "./hisPart.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { warFilm } from "./regions/film.js";
import { normalizeUnits } from "./units.js";
import { settleUnits } from "./unitsMade.js";
import { landOf } from "./warLand.js";
import { normalizeWarOrders } from "./warOrders.js";
import { normalizeWarRecords } from "./warRecord.js";
import { skipWarsBlock, splitArmyLines, warCards, warsForAdvisor } from "./warsTold.js";

const square = (id, x, y, owner) => ({ properties: { id, name: `${owner} ${id}`, owner }, geometry: { type: "Polygon", coordinates: [[[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1], [x, y]]] } });
const rows = [];
for (let x = 0; x < 14; x += 1) for (let y = 0; y < 7; y += 1) rows.push(square(`${x}-${y}`, x, y, x < 4 ? "Big" : x < 11 ? "Small" : "Friend"));
rows.push(square("far", 40, 0, "Far"));
const cities = [["Bigton", 1.5, 1.5], ["Smallton", 8.5, 3.5], ["Friendton", 12.5, 1.5], ["Farton", 40.5, 0.5]].map(([name, lng, lat]) => ({ name, lng, lat, population: 1000, capital: true }));
const land = landOf({ features: rows }, cities);
const START = "2016-01-15", ME = "Zed Smith", AFTER = (days) => addGameDays(START, days);
const army = (size, quality = 50, reach = 10) => ({ size, quality, reach, condition: 100, called: 0 });
const actor = (name) => ({ polityKey: name, politicalSystem: { type: "republic" }, government: { headOfState: `${name}'s leader`, approval: 50, stability: 60 }, leader: { name: `${name}'s leader` } });
const PLAIN = { attack: 2, defence: 2, speed: 2, tough: 2, cities: 2, hidden: 2 };
const unit = (name, count, good = {}) => ({ id: `unit-${name.toLowerCase().replace(/ /g, "-")}`, name, kind: "clone", good: { ...PLAIN, ...good }, can: [], made: [{ count, ready: "2016-01-01" }] });
const kane = { name: "Kane", group: "circle", status: "active", deeds: Array.from({ length: 3 }, (_, at) => ({ date: "2016-01-0" + (at + 1), text: `Won a fight ${at}` })) };
const world = (more = {}) => ({
  person: { name: ME, home: "Far", stats: [], values: {} }, regionOwnershipOverrides: Object.fromEntries(rows.map(({ properties }) => [properties.id, properties.owner])), regionSovereigntyOverrides: {},
  politicalActors: { schemaVersion: 6, byPolity: Object.fromEntries(["Big", "Small", "Friend", "Far"].map((name) => [name, actor(name)])) },
  forces: { Big: army(100), Small: army(40), Friend: army(300, 70, 50), Far: army(500, 80, 90) }, character: { builds: [], identities: [], businesses: [] }, ventures: { ventures: [] }, circle: { people: [kane, { name: "Hugo", group: "people" }] }, wars: [],
  hisUnits: [unit("Titans", 20000), unit("Echo Legion", 20000), unit("Ghosts", 20000)], ...more,
});
const saved = (w) => { const next = JSON.parse(JSON.stringify(w)); next.wars = normalizeWarRecords(next.wars); next.warOrders = normalizeWarOrders(next.warOrders); if (!next.warOrders.length) delete next.warOrders; next.hisUnits = normalizeUnits(next.hisUnits); if (next.hisFormations) next.hisFormations = normalizeFormations(next.hisFormations); return next; };
const play = (from, cuts, date = START) => cuts.reduce(({ now, at }, days) => { const to = addGameDays(at, days); return { now: saved(runDays(now, { from: at, to, land, given: {} }).world), at: to }; }, { now: from, at: date }).now;
const say = (w, row, date = START) => { const done = withWarOrder(w, row, { date, player: ME }); assert.equal(done.problem, undefined); return done.world; };
const WHO = "Titans front, Echo Legion sides, Ghosts behind";
const formed = (as, who = WHO, by = undefined, w = world()) => say(w, { do: "form", name: "The Hammer", as, who, ...(by ? { by } : {}) });
const sent = (as, who, by, w) => say(formed(as, who, by, w), { do: "march", country: "Small", name: "The Hammer", as: "The Vanguard" });
const own = (w) => w.wars.find((war) => war.own), took = (w) => own(w).fight.news.filter((one) => one.did === "took"), rowOf = (w, name) => own(w).fight.help.find((one) => one.force.name === name);

test("a formation is made in a line, led by whoever is his, changed by what is said of it, and undone", () => {
  const before = world(), done = withWarOrder(before, { do: "form", name: "The Hammer", as: "Spearhead", who: WHO, by: "Kane" }, { date: START, player: ME }), made = formationNamed(done.world, "the hammer");
  assert.equal(done.note, "The Hammer: spearhead, led by Kane");
  assert.deepEqual(made.parts.map((part) => [part.id, part.spot]), [["unit-titans", "front"], ["unit-echo-legion", "side"], ["unit-ghosts", "back"]]);
  assert.deepEqual([ledBy(before, ""), ledBy(before, "Kane"), ledBy(before, "Hugo")], [0.1, 0.08, 0]);
  const wall = formationNamed(say(done.world, { do: "form", name: "The Hammer", as: "wall" }), "The Hammer");
  assert.deepEqual([wall.shape, wall.leader, wall.parts.length], ["wall", "Kane", 3]);
  for (const [row, why] of [[{ name: "X", as: "line" }, /Say who is in X/], [{ name: "X", as: "circle", who: "Titans" }, /not "circle"/], [{ name: "X", who: "Titans", by: "Hugo" }, /Hugo doesn't work for you/], [{ name: "X", who: "Nobody front" }, /Say who is in X/]]) assert.match(withWarOrder(before, { do: "form", ...row }, { date: START, player: ME }).problem, why);
  const kept = withRecordChange(before, done.world, { id: "m1", source: "You (Wars)", date: START, player: ME });
  assert.deepEqual(normalizeFormations(undoRecordChange(kept, "m1", { player: ME }).world.hisFormations), []);
  assert.equal(withoutFormation(done.world, "The Hammer").world.hisFormations, undefined);
});

test("it goes together by its name, each with its place in it, and comes home by it", () => {
  const w = formed("line"), going = whoGoes(w, { name: "The Hammer" }, START);
  assert.deepEqual(going.map((one) => [one.name, one.goes, one.form.spot]), [["Titans", 20000, "front"], ["Echo Legion", 20000, "side"], ["Ghosts", 20000, "back"]]);
  assert.equal(marchOdds(w, "Small", going.map((one) => ({ ...one, count: one.goes }))).yours, 66000, "a tenth more, as he leads it");
  const day = play(say(w, { do: "march", country: "Small", name: "The Hammer", as: "The Vanguard" }), [5]);
  assert.deepEqual(own(day).fight.help.map((one) => one.force.form.name), ["The Hammer", "The Hammer", "The Hammer"]);
  const home = play(say(day, { do: "home", name: "The Hammer" }, AFTER(5)), [2], AFTER(5));
  assert.ok(own(home).fight.help.every((one) => one.to));
});

test("each way of fighting is a real difference, and none is weaker than none", () => {
  const plain = play(say(world(), { do: "march", country: "Small", name: "all", as: "The Vanguard" }), [100]), [line, spear, pincer, wall, reserve] = Object.keys(SHAPES).map((as) => play(sent(as), [100]));
  assert.ok(took(line).length > took(plain).length && took(line).length > took(spear).length, "a line takes the most ground");
  assert.ok(took(spear)[0].date < took(plain)[0].date && took(spear)[0].date < took(line)[0].date, "a spearhead is through first");
  assert.ok(took(pincer).length > took(plain).length, "and what a pincer has gone round falls sooner");
  for (const one of [line, spear, pincer, wall, reserve]) assert.ok(took(one).length >= took(plain).length && took(one)[0].date <= took(plain)[0].date);
});

test("a wall is hard to push back, and wears slowly", async () => {
  const { strengthOf } = await import("./wars.js"), stays = (as) => { const w = play(sent(as), [2]); return strengthOf(w, land, own(w), AFTER(2))[0].stay; };
  assert.ok(Math.abs(stays("wall") / stays("line") - 1.6) < 0.02);
  // Beside a country that is attacked and holds.
  const war = { id: "w", title: "The War", status: "active", sideA: ["Big"], sideB: ["Small"], startedDate: START }, beside = (as) => { let w = play(formed(as, WHO, undefined, world({ wars: [war], forces: { ...world().forces, Big: army(400) } })), [2]); w = say(w, { do: "send", war: "w", country: "Small", name: "The Hammer" }, AFTER(2)); return play(w, [40], AFTER(2)).wars[0].fight; };
  const [wall, line] = ["wall", "line"].map(beside), worn = (fight) => fight.help.reduce((sum, one) => sum + one.condition, 0);
  assert.ok(worn(wall) > worn(line));
  assert.ok(wall.held[1].lost <= line.held[1].lost);
});

test("those in front wear first, and those in reserve wait till they are needed", () => {
  const w = play(sent("line"), [30]);
  assert.ok(rowOf(w, "Titans").condition < rowOf(w, "Echo Legion").condition && rowOf(w, "Echo Legion").condition < rowOf(w, "Ghosts").condition);
  // Strong enough without them, they stay back, fresh; and the day they aren't, they go in.
  const strong = world({ hisUnits: [unit("Titans", 60000), unit("Ghosts", 20000)] }), waiting = play(sent("line", "Titans front, Ghosts reserve", undefined, strong), [6]);
  assert.deepEqual([rowOf(waiting, "Ghosts").called, rowOf(waiting, "Ghosts").condition], [undefined, 100]);
  assert.equal(warCards(waiting, { date: AFTER(6) })[0].yours.find((one) => /Ghosts/.test(one.text)).word, "in reserve");
  const weak = world({ hisUnits: [unit("Titans", 25000), unit("Ghosts", 40000)] }), needed = play(sent("line", "Titans front, Ghosts reserve", undefined, weak), [6]);
  assert.equal(rowOf(needed, "Ghosts").called, AFTER(1), "needed from the first day of it");
  assert.ok(took(play(sent("reserve", WHO), [60])).length > 0, "a whole army in reserve still fights when there is nobody else");
});

test("changed at war, by a press or by an Action, it counts from the next day; and any way he skips it is the same war", () => {
  const w = play(sent("line"), [10]), changed = say(w, { do: "form", name: "The Hammer", as: "spearhead" }, AFTER(10));
  assert.deepEqual(changed.warOrders.map((one) => [one.do, one.force.form.shape]), [["shape", "spearhead"]]);
  assert.equal(rowOf(play(changed, [1], AFTER(10)), "Titans").force.form.shape, "spearhead");
  // On its way, it goes as it is now.
  assert.ok(say(sent("line"), { do: "form", name: "The Hammer", as: "wall" }).warOrders.every((one) => one.do === "march" && one.force.form.shape === "wall"));
  const events = [{ date: AFTER(12), impacts: { actionIds: ["a-1"] } }], skip = splitArmyLines(w, ["army | do: form | name: The Hammer | as: wall | action: a-1", "army | do: form | name: The Hammer | as: line"], { events, orders: ["a-1"], from: AFTER(10), to: AFTER(20), land });
  assert.deepEqual([skip.refused.length, skip.units.map((one) => one.formation.shape), skip.ops.map((op) => [op.do, op.date, op.force.form.shape])], [1, ["wall"], [["shape", AFTER(12), "wall"]]]);
  assert.equal(formationNamed(settleUnits(w, ME, skip.units).world, "The Hammer").shape, "wall");
  for (const as of Object.keys(SHAPES)) { const whole = play(sent(as, "Titans front, Echo Legion sides, Ghosts reserve"), [60]); for (const cuts of [[7, 23, 30], Array(12).fill(5), Array(60).fill(1)]) assert.deepEqual(play(sent(as, "Titans front, Echo Legion sides, Ghosts reserve"), cuts), whole, as); }
});

test("the map is told where each stands in it", () => {
  const strong = world({ hisUnits: [unit("Titans", 60000), unit("Ghosts", 20000)] }), w = play(sent("pincer", "Titans front, Ghosts reserve", undefined, strong), [6]), [titans, ghosts] = warFilm(w, own(w).id).at(-1).armies.find((one) => one.side === 0).units;
  assert.deepEqual([titans.spot, titans.back, titans.formation], ["front", undefined, { id: "form-the-hammer", name: "The Hammer", shape: "pincer" }]);
  assert.deepEqual([ghosts.spot, ghosts.back, ghosts.does], ["reserve", true, "in reserve"]);
  assert.deepEqual(Object.keys(SPOTS), ["front", "side", "back", "reserve"]);
});

test("his Advisor makes and sends one, and the AI is told of them only once he has one", () => {
  const said = fileArmyReply(world(), "[ARMY] do: form | name: The Hammer | as: pincer | who: Titans front, Ghosts behind | by: Kane\n[ARMY] do: march | country: Small | name: The Hammer | as: The Vanguard", { date: START, player: ME });
  assert.deepEqual([said.reply, said.world.warOrders.map((one) => one.force.form.led)], ["", [0.08, 0.08]]);
  const when = { date: START, player: ME, home: "Far" }, none = armyGrammar(world(), when), has = armyGrammar(formed("line"), when);
  assert.ok(!/formation/i.test(none) && has.length - none.length <= 290, `${has.length - none.length}`);
  const skip = { from: START, to: AFTER(30), home: "Far", orders: true }, more = skipWarsBlock(formed("line"), formed("line"), skip).length - skipWarsBlock(world(), world(), skip).length;
  assert.ok(more > 0 && more <= 160, `${more}`);
  assert.equal(skipWarsBlock(formed("line"), formed("line"), { ...skip, orders: false }).length, skipWarsBlock(world(), world(), { ...skip, orders: false }).length);
  // At war with everything he has, no more than he agreed the wars may take of an Advisor message, and the 400 for his units.
  const long = { hisUnits: ["The First Enhanced Volunteers", "The Echo Legion of Hackney", "The Iron Guard of Nova Robotics"].map((name) => ({ ...unit(name, 20000), what: "Volunteers changed in my lab, twice as strong as anyone alive. ".repeat(4) })) };
  const at = play(say(say(world(long), { do: "form", name: "The Hammer of the North", as: "pincer", who: "The First Enhanced Volunteers front, The Echo Legion of Hackney sides, The Iron Guard of Nova Robotics reserve", by: "Kane" }), { do: "march", country: "Small", name: "The Hammer of the North", as: "The Vanguard of the People" }), [40]);
  const told = warsForAdvisor(at, { ...when, date: AFTER(40) });
  assert.ok(told.length <= 1770 + 400, `${told.length}`);
  assert.match(told, /The Hammer of the North.*\[ARMY\] do: form \| name/, "how it is changed is never what is left out");
  for (const orders of [true, false]) { const block = skipWarsBlock(at, at, { from: AFTER(40), to: AFTER(70), home: "Far", orders }); assert.ok(block.length <= 1990 + 150, `${block.length}`); }
  assert.ok(forcesOf(world(), { date: START }).length === 3);
});
