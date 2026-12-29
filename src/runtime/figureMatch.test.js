// "Make my figure match" (R-1, step 3; figureMatch.js).
import test from "node:test";
import assert from "node:assert/strict";
import { figureDressed } from "./figureClothes.js";
import { figureOf, himAsSaid, looksHere, matchedFigure } from "./figureMatch.js";
import { hereNow, playedBy } from "./sceneMoves.js";

const him = { appearance: { height: 210, build: "muscular", defined: "very", eyes: "green", hair: "none", hairColour: "raven", beard: "stubble", skin: "olive" } };

test("what he has set goes on the figure, and nothing else of it moves", () => {
  const was = { shape: { height: 180, jaw: 0.4, arms: 0.2 }, look: { face: "square", hair: "short", wear: { top: "tee" }, colours: { top: "navy" } } }, { shape, look } = figureOf(him, was);
  assert.deepEqual(shape, { height: 205, jaw: 0.4, arms: 0.2, muscle: 0.6, weight: 0.05, abs: 1 });
  assert.deepEqual([look.hair, look.eyes, look.hairColour, look.skin], ["none", "green", "raven", "olive"]);
  const on = figureOf(him, { ...was, look: { ...was.look, head: "man-28-latino-1" } }).look.heads["man-28-latino-1"]; assert.equal(on.eyes, "green"); assert.ok(on.skin, "on his head too, as one of its own shades");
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
  assert.deepEqual(as(hereNow({ lives: () => null, you: "Nat Bryce", ageOf }).him), JSON.parse(JSON.stringify(said))); assert.deepEqual(as(playedBy({ play: () => ({ people: {} }) }, { you: "Nat Bryce", ageOf }).people.him), said);
  const made = [{ id: "p", name: "Nat", what: JSON.stringify({ who: "him", npc: "Nat Bryce", shape: { height: 170 }, look: { hair: "curly" } }) }];
  assert.equal(hereNow({ lives: () => null, made, you: "Nat Bryce", ageOf }).him.shape.height, 170); assert.deepEqual(hereNow({ lives: () => null, you: "Nat Bryce" }).him.look, {}, "nobody asked: as it was");
  assert.equal(looksHere({}, "Nat Bryce", "2016-01-01").him(), null);
});

test("he begins with one of the heads, never an old face, of a family that has the skin he chose", async () => {
  const { WHOLE_HEADS } = await import("../SceneMaker/js/people/heads-list.js"), { SKINS, FAMILIES } = await import("../SceneMaker/js/people/names.js");
  for (const { key } of SKINS) for (const name of ["Nat Bryce", "Lee Marlow", "Sam Hart"]) { const { look } = himAsSaid({ appearance: { skin: key, face: "square", beard: "full", eyes: "blue" } }, name), head = WHOLE_HEADS.find((h) => h.key === look.head); assert.equal(head?.who, "him"); assert.equal(look.face, undefined); assert.ok(FAMILIES.some((f) => (f.key === head.family || head.also?.[f.key]) && f.skins.includes(key)), `${key} ${head.name}`); assert.equal(look.heads[head.key].eyes, "blue"); assert.ok([...head.skins, ...Object.values(head.also ?? {}).flat()].includes(look.heads[head.key].skin)); }
});
test("Make my figure match, pressed before he has made himself, keeps him as he was seen till then", () => {
  const { id, value } = matchedFigure({ ...him, born: "1990-01-01" }, { made: [], you: "Nat Bryce", at: 5, date: "2016-01-01" }), { shape, look } = JSON.parse(value.what);
  assert.equal(id, "p5"); assert.deepEqual({ shape, look }, JSON.parse(JSON.stringify(himAsSaid({ ...him, born: "1990-01-01" }, "Nat Bryce", "2016-01-01"))));
});
test("nobody else is read from the words of a page", () => {
  const world = { character: him, circle: { people: [{ id: "k", name: "Katya Orlova", born: "1990-01-01", notes: "Six foot, pale grey eyes and long dark blonde hair." }] } }, bare = { ...world, circle: { people: [{ id: "k", name: "Katya Orlova", born: "1990-01-01" }] } }, her = (w) => hereNow({ lives: () => null, you: "Nat Bryce", names: ["Katya Orlova"], ageOf: looksHere(w, "Nat Bryce", "2016-01-01") }).her;
  assert.deepEqual(her(world), her(bare));
});
test("the beard he chose stands on the head he has, and goes when he is clean-shaven", async () => {
  const { WHOLE_HEADS } = await import("../SceneMaker/js/people/heads-list.js"), of = (beard, look) => figureOf({ appearance: { beard } }, { look }), key = WHOLE_HEADS.find((h) => h.who === "him" && !h.beard).key, much = (one) => one.look.heads?.[key]?.beard;
  const [stubble, short, full] = ["stubble", "short", "full"].map((b) => much(of(b, { head: key }))); assert.ok(0 < stubble && stubble < .55 && .55 < short && short < full && full === 1);
  const bearded = { head: key, heads: { [key]: { beard: 1, eyes: "blue" } } }; assert.deepEqual(of("none", bearded).look.heads, { [key]: { eyes: "blue" } }); assert.equal(much(of("", bearded)), 1); assert.equal(much(of("a goatee", bearded)), 1);
});

test("he is seen in what he has on, everywhere; clothes he picked in the maker stay till he changes in his game", () => {
  const on = (piece, colour) => ({ ...him, possessions: [{ id: "a", name: "a", category: "Wardrobe", slot: "top", wearing: true, looks: { piece, colour } }] }), date = "2016-01-01", you = "Rowan Vale";
  const seen = (character, made = []) => hereNow({ lives: () => null, made, you, ageOf: looksHere({ character }, you, date) }).him.look;
  assert.deepEqual([seen(on("jumper", "navy")).wear.top, seen(on("jumper", "navy")).colours.top], ["jumper", "navy"]);
  const saved = (worn) => [{ id: "a", what: JSON.stringify({ who: "him", npc: you, shape: {}, look: { wear: { top: "tee" } }, ...(worn ? { worn } : {}) }) }], { mark } = looksHere({ character: on("jumper", "navy") }, you, date).on;
  assert.equal(seen(on("jumper", "navy"), saved()).wear.top, "jumper", "saved before there was a mark");
  assert.equal(seen(on("jumper", "navy"), saved(mark)).wear.top, "tee", "picked with these things on");
  assert.equal(seen(on("dressshirt", "white"), saved(mark)).wear.top, "dressshirt", "and changed since");
  assert.equal(seen(him, saved()).wear.top, "tee", "nothing on his page says otherwise");
  // (The picture on his Things page is of the same man.)
  const same = figureDressed(on("jumper", "navy"), { kept: himAsSaid(on("jumper", "navy"), you, date) }).look; assert.deepEqual([same.head, same.hair, same.wear.top], [seen(on("jumper", "navy")).head, seen(on("jumper", "navy")).hair, "jumper"]);
});
