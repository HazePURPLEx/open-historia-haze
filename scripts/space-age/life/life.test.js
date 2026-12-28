// The trial of life on other worlds and of the young peoples (docs/integration/space-age/next/life.md). Not part of the game.
import assert from "node:assert/strict";
import test from "node:test";
import { REGION_COUNT } from "../../../src/runtime/space/age/galaxyShape.js";
import { starsIn } from "../../../src/runtime/space/age/farStars.js";
import { STARS, worldsRound } from "../../../src/runtime/space/age/stars.js";
import { lifeOf } from "./life.js";
import { ruinOn } from "./ruins.js";
import { beginsAs, CLIMB, dealtWith, peoplesOf, pointsAt, settled, stepOf } from "./peoples.js";

const some = [...STARS]; for (let n = 1; n <= REGION_COUNT; n += 4) some.push(...starsIn(n).slice(0, 3));
const worlds = some.flatMap(({ key }) => worldsRound(key)), living = worlds.map((world) => lifeOf(world)).filter(({ level }) => level);

test("the same world has the same life every time", () => { for (const world of worlds.slice(0, 400)) assert.deepEqual(lifeOf(world), lifeOf({ ...world })); });
test("everything has a name of its own on its world, and eats something that is there", () => {
  for (const { kinds } of living) {
    assert.equal(new Set(kinds.map(({ name }) => name)).size, kinds.length);
    for (const one of kinds) if (!one.rooted) { const food = kinds.find(({ id }) => id === one.food); assert.ok(food && food.id < one.id, one.name); assert.equal(food.rooted, ["grazer", "sifter"].includes(one.role)); }
  }
});
test("no two worlds with animals are alike, and nothing is told with a gap in it", () => {
  const all = living.filter(({ level }) => level > 1).map(({ kinds }) => kinds.map(({ says }) => says).join("\n")); assert.equal(new Set(all).size, all.length);
  for (const text of living.flatMap(({ kinds }) => kinds.map(({ says }) => says))) assert.doesNotMatch(text, /undefined|NaN|\{|null/);
});
test("how often a trip finds something", () => {
  const share = (level) => some.filter(({ key }) => worldsRound(key).some((world) => lifeOf(world).level >= level)).length / some.length;
  assert.ok(share(1) > 0.7 && share(1) < 0.9, String(share(1))); assert.ok(share(2) > 0.4 && share(2) < 0.7, String(share(2)));
});
test("thirty peoples in every game, each on a world of its own, and never two alike", () => {
  for (let game = 0; game < 20; game += 1) {
    const all = peoplesOf(game); assert.equal(all.length, 30); assert.equal(new Set(all.map(({ world }) => world)).size, 30); assert.equal(new Set(all.map(({ name }) => name)).size, 30);
    assert.equal(all[0].fromSun, 4500); assert.deepEqual(all, peoplesOf(game));
    for (const one of all) for (const other of all) if (one !== other) assert.ok(["body", "way", "prizes", "fears", "gift"].filter((key) => one[key] === other[key]).length <= 3, `${one.name} ${other.name}`);
  }
});
test("a hundred years in one skip and day by day come to the same", () => {
  for (const people of peoplesOf().slice(0, 12)) for (const deal of ["alone", "help"]) {
    const from = dealtWith(beginsAs(people), { deal }), told = [], step = []; const once = settled(people, from, 36500, (row) => told.push(row));
    let cut = from; for (let day = 1; day <= 36500; day += 1) cut = settled(people, cut, day, (row) => step.push(row)); assert.deepEqual(cut, once);
    assert.deepEqual(step.filter(({ what }) => what !== "step"), told.filter(({ what }) => what !== "step")); assert.equal(step.filter(({ what }) => what === "step").length, told.filter(({ what }) => what === "step").length);
  }
});
test("nobody ever falls back a step, and help without a rest ends in a war", () => {
  for (const people of peoplesOf()) { let step = 0, wars = 0, state = dealtWith(beginsAs(people), { deal: "help" }); for (let year = 1; year <= 150; year += 1) { state = settled(people, state, year * 365, ({ what }) => { if (what === "war") wars += 1; }); assert.ok(stepOf(state.points) >= step); step = stepOf(state.points); } if (step < 4) assert.ok(wars > 0, people.name); }
  assert.equal(stepOf(pointsAt(4)), 4); assert.equal(CLIMB.begin.reduce((a, b) => a + b), 30);
});
test("no two peoples share a way of being born, growing and ending, and none is told in years", () => {
  for (let game = 0; game < 20; game += 1) { const all = peoplesOf(game).map(({ life }) => life.join("|")); assert.equal(new Set(all).size, all.length); for (const text of all) assert.doesNotMatch(text, /\byears? old\b|\d/); }
});
test("ruins lie thick towards the middle and thin near the Sun, and never on a green world", () => {
  const share = (all) => all.filter((world) => ruinOn(world)).length / all.length, of = (from, to) => { const all = []; for (let n = from; n <= to; n += 1) all.push(...starsIn(n).flatMap(({ key }) => worldsRound(key))); return all; };
  const middle = of(1, 40), out = of(200, 300); assert.ok(share(middle) > 3 * share(out)); assert.ok(share(out) > 0); for (const world of middle) if (["green", "sea", "giant"].includes(world.kind)) assert.equal(ruinOn(world), "");
});
