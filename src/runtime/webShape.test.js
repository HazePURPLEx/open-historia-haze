/*! Open Historia — tests for how the Architect's web stands on its page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run the tests: node --test src/runtime/webShape.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { withRecord } from "./household.js";
import { lifeOf } from "./lives.js";
import { hisSide } from "./regions/his/layers.js";
import { putOnWeb, withClass, withJob, womanOf } from "./theWeb.js";
import { couldJoin, countriesOf, doorsIn, listOf, shapeOf, standingOf } from "./webShape.js";

const d = { date: "2016-05-01" }, UK = "United Kingdom", must = (done) => { assert.equal(done.problem, ""); return done.world; };
const card = (name, more = {}) => ({ id: name.toLowerCase().replace(/ /g, "-"), name, group: "people", born: "1984-05-02", ...more });
const lover = (w, name) => ({ ...w, household: withRecord(w.household, "lovers", { name, status: "ongoing", firstNight: d.date }) });
const empty = () => ({ person: { name: "Nat Bryce", home: UK, stats: [], values: {} }, character: { born: "1990-01-01" }, household: {}, circle: { people: ["Claire Ashdown", "Tessa Reeve", "Dana Holt", "Molly Byrne", "Fleur Aubry"].map((name) => card(name)) } });
const game = () => {
  let w = empty(); const sport = withClass(w, { name: "Sport", helps: "fame" }); w = sport.world;
  w = must(withJob(lover(must(putOnWeb(w, "Claire Ashdown", { class: "money", level: 3, place: UK }, d)), "Claire Ashdown"), "Claire Ashdown", "open", d));
  w = must(putOnWeb(lover(w, "Tessa Reeve"), "Tessa Reeve", { class: "media", level: 1, place: "Hackney", by: "Claire Ashdown" }, d)); w = must(withJob(w, "Tessa Reeve", "open", d));
  w = must(putOnWeb(w, "Dana Holt", { class: sport.id, level: 3, place: UK, by: "Tessa Reeve" }, d)); w = must(putOnWeb(w, "Molly Byrne", {}, d));
  return must(putOnWeb(w, "Fleur Aubry", { class: "media", level: 2, place: "Provence, France" }, d));
};
test("nobody on it: nothing is drawn, and the map has no button for it", () => {
  assert.deepEqual([countriesOf(empty()), listOf(empty())], [[], []]); assert.equal(hisSide(empty(), { provinces: [] }, d).layers.some((one) => one.key === "web"), false);
});
test("a country at a time: only the classes and levels he uses, his own class last, and a line from whoever introduced her", () => {
  const w = game(); assert.deepEqual(countriesOf(w), [{ country: UK, count: 3 }, { country: "France", count: 1 }, { country: "", count: 1 }]);
  const home = shapeOf(w, UK); assert.deepEqual(home.classes.map((one) => [one.name, one.own]), [["Media", false], ["Money", false], ["Sport", true]]); assert.deepEqual(home.rows.map((row) => row.level), [3, 1]);
  assert.deepEqual(home.rows[0].cells.money.map((her) => her.name), ["Claire Ashdown"]); assert.deepEqual(home.rows[0].cells.media, []);
  assert.deepEqual(home.lines, [{ from: "claire-ashdown", to: "tessa-reeve", on: true }, { from: "tessa-reeve", to: "dana-holt", on: false }]);
  assert.deepEqual(shapeOf(w, "").rows.map((row) => [row.level, row.cells, row.all.length]), [[0, null, 1]]);
  assert.deepEqual(["Claire Ashdown", "Dana Holt"].map((name) => standingOf(womanOf(w, name))), ["works", "after"]);
});
test("as a list, by how far, class, place or name", () => {
  const w = game(), names = (by) => listOf(w, by).map((her) => her.name.split(" ")[0]);
  assert.deepEqual(names("step"), ["Claire", "Tessa", "Dana", "Fleur", "Molly"]); assert.deepEqual(names("name"), ["Claire", "Dana", "Fleur", "Molly", "Tessa"]); assert.equal(names("place")[0], "Fleur"); assert.equal(names("door").at(-1), "Molly");
});
test("whoever is his already and not on it can join, if the gate lets her", () => {
  let w = lover(game(), "Molly Byrne"); assert.deepEqual(couldJoin(w, d), []); w = lover(w, "Ada Young"); assert.deepEqual(couldJoin(w, d), [], "no age on record");
  w = { ...w, circle: { people: [...w.circle.people, card("Ada Young")] } }; assert.deepEqual(couldJoin(w, d), ["Ada Young"]);
  assert.equal(must(putOnWeb(w, "Ada Young", {}, d)).household.lovers.find((one) => one.name === "Ada Young").voice, "architect");
});
test("the map: how many doors are open to him in a province, a town's counted in the province it is in", () => {
  const w = game(); assert.deepEqual([doorsIn(w, `${UK}|London`), doorsIn(w, `${UK}|Yorkshire`), doorsIn(w, "France|Provence")], [2, 1, 0]);
  const layer = hisSide(w, { provinces: [] }, d).layers.find((one) => one.key === "web"); assert.deepEqual([layer.only, layer.value(`${UK}|London`), layer.say(2), layer.value("France|Provence")], ["him", 2, "2 doors open to you", null]);
});
test("the Architect's count is the doors open to him", () => { const now = lifeOf(game(), "architect", { ...d, player: "Nat Bryce" }); assert.deepEqual([now.count, now.reach, Object.fromEntries(now.also).web], [2, ["media", "money"], 5]); });
