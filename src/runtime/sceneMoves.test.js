/*! Open Historia — his own moves on the scene screen: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/sceneMoves.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { agesIn, hereNow, looksOf, madeFor, moveFor, movesFrom, othersFor, ownPicture, playedBy, saidFor, shownWith, showsThem } from "./sceneMoves.js";

const pose = { time: 1, hold: 0, him: {}, her: {}, links: [] };
const kept = [{ id: "s1", name: "Evening", what: JSON.stringify({ v: 1, name: "Evening", place: "living", people: { him: { shape: { height: 1.9 } }, her: {} }, moves: [
  { name: "Slow dance", words: ["dance", "dance with her"], what: "They dance close by the window, hardly moving.", poses: [pose] }, { name: "Stop", words: ["stop", "slow down", "wait"], what: "", poses: [pose] }] }) }, { id: "bad", what: "{" }, null];
const moves = movesFrom(kept);

test("every move he has kept is there, and a broken one is passed over", () => {
  assert.deepEqual(moves.map((move) => [move.id, move.name]), [["s1:0", "Slow dance"], ["s1:1", "Stop"]]); assert.deepEqual(movesFrom(null), []);
});
test("one answers to its words typed exactly, never to part of a sentence", () => {
  for (const typed of ["dance", "  Dance ", "DANCE WITH HER."]) assert.equal(moveFor(typed, moves)?.name, "Slow dance");
  for (const typed of ["I ask her to dance", "dancing", "", null]) assert.equal(moveFor(typed, moves), null);
});
test("the screen's own words come first, whatever he has made", () => {
  for (const typed of ["Stop", "slow down", "Pause"]) assert.equal(moveFor(typed, moves), null);
  assert.equal(moveFor("wait", moves)?.name, "Stop");
});
test("the story is told its name and his line, and no more than that", () => {
  assert.equal(saidFor(moves[0]), "Slow dance: They dance close by the window, hardly moving."); assert.equal(saidFor(moves[1]), "Stop"); assert.ok(saidFor({ name: "x", what: "y".repeat(900) }).length <= 240);
});
test("the two of them are shown while the night is talked, danced and held, and afterwards", () => {
  assert.deepEqual(["mood", "close", "together", "peak", "after"].map(showsThem), [true, true, false, false, true]);
});
test("somebody he made for one of his people is who is shown, by the exact name", () => {
  const people = [{ what: JSON.stringify({ who: "her", npc: "Maya Osei", shape: { height: 1.6 }, look: { hair: "bob" } }) }];
  assert.equal(madeFor(people, "maya  osei", "her").look.hair, "bob"); assert.equal(madeFor(people, "Maya", "her"), null); assert.equal(madeFor(people, "Maya Osei", "him"), null); assert.equal(madeFor(people, "", "her"), null);
  const shown = shownWith(moves[0], { her: madeFor(people, "Maya Osei", "her") }); assert.equal(shown.people.her.look.hair, "bob"); assert.equal(shown.people.him.shape.height, 1.9); assert.equal(shown.place, "living");
});
test("every other woman of the scene is shown too, each with a look of her own", () => {
  const people = [{ what: JSON.stringify({ who: "her", npc: "Maya Osei", look: { hair: "bob" } }) }], others = othersFor(people, ["Ana", "Maya Osei", "Li"]); assert.equal(others.length, 3); assert.equal(others[1].look.hair, "bob"); assert.notDeepEqual(others[0].look, others[2].look);
  assert.equal(shownWith(moves[0], { others }).others.length, 3); assert.deepEqual(shownWith(moves[0]).others, []); assert.deepEqual(othersFor(null, null), []);
});

test("a small picture he has made his own stands in for the ready one, the newest of them, with their own looks and the scene's clothes in bed", () => {
  const scene = (extra = {}) => ({ v: 1, name: "Close, him above", small: "above-him", place: "bedroom", covers: { up: 0.6 }, people: { him: { look: { wear: { top: "none" } } }, her: { look: { wear: { top: "none" } } } }, moves: [{ name: "Close, him above", words: [], what: "", poses: [pose] }], ...extra });
  const all = [{ id: "a", at: 1, what: scene() }, { id: "b", at: 5, what: JSON.stringify(scene({ name: "Mine" })) }, { id: "c", at: 9, what: "{" }, ...kept];
  const own = ownPicture(all, "above-him", { him: { shape: { height: 1.9 }, look: { hair: "short", wear: { top: "shirt" } } } });
  assert.equal(own.name, "Mine"); assert.equal(own.id, "own-b-5"); assert.equal(own.shown.place, "bedroom"); assert.ok(own.shown.covers);
  assert.equal(own.shown.people.him.look.hair, "short"); assert.equal(own.shown.people.him.look.wear.top, "none"); assert.equal(own.shown.people.him.shape.height, 1.9);
  assert.equal(ownPicture(all, "behind"), null); assert.equal(ownPicture(null, "above-him"), null);
  assert.deepEqual(movesFrom(all).map((move) => move.name), ["Slow dance", "Stop"]);
  assert.deepEqual(movesFrom([{ id: "w", what: scene({ moves: [{ name: "Stay", words: ["stay"], what: "", poses: [pose] }] }) }]).map((move) => move.name), ["Stay"]);
});

test("a move made with one of them is played by whoever is there, never by somebody else", () => {
  const [made] = movesFrom([{ id: "s2", what: JSON.stringify({ place: "living", people: { him: {}, her: { name: "Sophie", npc: "Sophie Sterling", look: { hair: "mohawk" } } }, moves: [{ name: "Hug", poses: [pose] }] }) }]), people = [{ id: "p1", name: "Priya", what: JSON.stringify({ who: "her", npc: "Priya Nair", look: { hair: "bob" } }) }];
  const as = (names) => playedBy(made, { made: people, you: "Rowan Marsh", names }).people.her.look; assert.equal(as(["Priya Nair"]).hair, "bob"); assert.equal(as(["Sophie Sterling"]).hair, "mohawk");
  const plain = as(["Ana Lopez"]); assert.notEqual(plain.hair, "mohawk"); assert.deepEqual(plain, as(["Ana Lopez"]));
  const looks = looksOf([], ["Ana Lopez", "Li Wei", "Mia Cole", "Ada Reed", "Zoe Hart"]).map((one) => JSON.stringify(one.look)); assert.equal(new Set(looks).size, 5); assert.ok(looksOf([], ["Sophie Sterling"])[0].look.hairColour);
  const [her] = looksOf([], ["Priya Nair"]); assert.deepEqual(looksOf([], ["Ana Lopez", "Priya Nair"])[1], her); assert.ok(her.shape.age >= 21); assert.equal(looksOf(people, ["Priya Nair"])[0].look.hair, "bob");
  const ageOf = agesIn({ circle: { people: [{ name: "Priya Nair", born: "1970" }, { name: "Mia Cole", born: "2005-01-01" }] } }, "2016-06-01"); assert.equal(looksOf([], ["priya nair"], null, ageOf)[0].shape.age, 46); assert.ok(looksOf([], ["Mia Cole"], null, ageOf)[0].shape.age >= 21); assert.equal(hereNow({ names: ["Priya Nair"], ageOf }).her[0].shape.age, 46);
});
test("the maker begins with who is in the scene, as they look, with their names", () => {
  const people = [{ id: "p1", name: "Priya", what: JSON.stringify({ who: "her", npc: "Priya Nair", look: { hair: "bob" } }) }], here = hereNow({ made: people, you: "Rowan Marsh", names: ["Priya Nair", "Ana Lopez"] });
  assert.deepEqual([here.him.name, here.him.npc], ["Rowan Marsh", "Rowan Marsh"]); assert.deepEqual(here.her.map((one) => [one.name, one.npc, one.id]), [["Priya", "Priya Nair", "p1"], ["Ana Lopez", "Ana Lopez", undefined]]); assert.equal(here.her[0].look.hair, "bob"); assert.equal(hereNow().him, null);
});

test("the women of Rise to Power whose card says how they look have that look, in a game that runs already too, and one he has saved comes first", () => {
  const eight = { "Imogen Thursfield": ["espresso", 178], "Saskia Lowther-Hale": ["blonde", 171], "Clemency Ashworth": ["#83401f", 157], "Harriet Penrose": ["brown", 180], "Delphine Marchbank": ["#96713f", 173], "Katya Voronova": ["#735a3a", 183], "Ingrid Lindqvist": ["#6e3420", 180], "Livia Marchetti": ["raven", 178] };
  for (const [name, [hairColour, height]] of Object.entries(eight)) { const [her] = looksOf([], [name], null, agesIn({ circle: { people: [{ name, born: "1990" }] } }, "2023-07-17")); assert.equal(her.look.hairColour, hairColour, name); assert.equal(her.shape.height, height, name); }
  const own = [{ id: "p1", name: "Delphine Marchbank", what: JSON.stringify({ who: "her", name: "Delphine Marchbank", npc: "Delphine Marchbank", shape: {}, look: { hair: "bob", hairColour: "black" } }) }]; assert.equal(looksOf(own, ["Delphine Marchbank"])[0].look.hair, "bob");
});
