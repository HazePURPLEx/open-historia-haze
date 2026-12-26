// "Make my figure match" (R-1, step 3; figureMatch.js).
import test from "node:test";
import assert from "node:assert/strict";
import { figureOf, himAsSaid, looksHere, matchedFigure } from "./figureMatch.js";
import { hereNow, playedBy } from "./sceneMoves.js";

const him = { appearance: { height: 210, build: "muscular", defined: "very", face: "classic", eyes: "green", hair: "none", hairColour: "raven", beard: "stubble", skin: "olive" } };

test("what he has set goes on the figure, and nothing else of it moves", () => {
  const was = { shape: { height: 180, jaw: 0.4, arms: 0.2 }, look: { face: "square", hair: "short", wear: { top: "tee" }, colours: { top: "navy" } } }, { shape, look } = figureOf(him, was);
  assert.deepEqual(shape, { height: 205, jaw: 0.4, arms: 0.2, muscle: 0.6, weight: 0.05, abs: 1 });
  assert.deepEqual([look.face, look.hair, look.eyes, look.hairColour, look.skin, look.beard], ["", "none", "green", "raven", "olive", 0.45]);
  assert.deepEqual([look.wear, look.colours], [was.look.wear, was.look.colours]);
  assert.deepEqual(figureOf({ appearance: { hair: "dyed silver" } }, was), figureOf({}, was));
});
test("his own card is the one that changes; a woman's never", () => {
  const card = (id, who, npc, more = {}) => ({ id, name: npc, at: 1, picture: "data:image/a", what: JSON.stringify({ who, npc, name: npc, shape: {}, look: {}, ...more }) });
  const made = [card("a", "her", "Rowan Vale"), card("b", "him", "Rowan Vale"), card("c", "him", "Somebody Else")];
  const { id, value } = matchedFigure(him, { made, you: "Rowan Vale", at: 5 });
  assert.equal(id, "b"); assert.equal(value.picture, ""); assert.equal(JSON.parse(value.what).shape.height, 205);
  const own = matchedFigure(him, { made: [card("b", "him", "Rowan Vale", { own: "data:image/b" })], you: "Rowan Vale", at: 5 });
  assert.equal(own.value.picture, "data:image/a"); assert.equal(JSON.parse(own.value.what).own, "data:image/b");
  assert.equal(matchedFigure(him, { made: made.slice(0, 1), you: "Rowan Vale", at: 5 }).id, "p5");
});

test("where he has made nobody of himself he stands in a scene as he begins in the editor, and what he has made comes first", () => {
  const world = { character: { ...him, born: "1990-01-01" } }, ageOf = looksHere(world, "Nat Bryce", "2016-01-01"), said = himAsSaid(world.character, "Nat Bryce", "2016-01-01"), as = ({ shape, look }) => ({ shape, look });
  assert.equal(said.look.hair, "none"); assert.equal(said.look.skin, "olive"); assert.equal(said.shape.height, 205, "as tall as the maker goes");
  assert.deepEqual(as(hereNow({ you: "Nat Bryce", ageOf }).him), JSON.parse(JSON.stringify(said))); assert.deepEqual(as(playedBy({ play: () => ({ people: {} }) }, { you: "Nat Bryce", ageOf }).people.him), said);
  const made = [{ id: "p", name: "Nat", what: JSON.stringify({ who: "him", npc: "Nat Bryce", shape: { height: 170 }, look: { hair: "curly" } }) }];
  assert.equal(hereNow({ made, you: "Nat Bryce", ageOf }).him.shape.height, 170); assert.deepEqual(hereNow({ you: "Nat Bryce" }).him.look, {}, "nobody asked: as it was");
  assert.equal(looksHere({}, "Nat Bryce", "2016-01-01").him(), null);
});

test("Make my figure match, pressed before he has made himself, keeps him as he was seen till then", () => {
  const { id, value } = matchedFigure({ ...him, born: "1990-01-01" }, { made: [], you: "Nat Bryce", at: 5, date: "2016-01-01" }), { shape, look } = JSON.parse(value.what);
  assert.equal(id, "p5"); assert.deepEqual({ shape, look }, JSON.parse(JSON.stringify(himAsSaid({ ...him, born: "1990-01-01" }, "Nat Bryce", "2016-01-01"))));
});
test("nobody else is read from the words of a page", () => {
  const world = { character: him, circle: { people: [{ id: "k", name: "Katya Orlova", born: "1990-01-01", notes: "Six foot, pale grey eyes and long dark blonde hair." }] } }, bare = { ...world, circle: { people: [{ id: "k", name: "Katya Orlova", born: "1990-01-01" }] } }, her = (w) => hereNow({ you: "Nat Bryce", names: ["Katya Orlova"], ageOf: looksHere(w, "Nat Bryce", "2016-01-01") }).her;
  assert.deepEqual(her(world), her(bare));
});
