// What his figure wears in his picture (the inventory's fifth job).
import test from "node:test";
import assert from "node:assert/strict";
import { normalizeCharacter } from "./character.js";
import { figureDressed, hasColour, looksShown, pictureKey, piecesFor, wornInScenes } from "./figureClothes.js";
import { withLooks } from "./bodyScreen.js";

const T = (id, slot, more) => ({ id, name: id, category: "Wardrobe", slot, wearing: true, ...more });
const him = (...possessions) => normalizeCharacter({ possessions, appearance: { height: 185, build: "athletic", hair: "crop" } });
const wear = (character, how) => figureDressed(character, how).look.wear;

test("he wears what he has on and nothing else; a thing that says nothing is a plain one of its place, whatever its name", () => {
  const w = wear(him(T("Red silk shirt", "top"), T("shoes", "feet", { looks: { piece: "boots", colour: "brown" } }), T("coat", "coat", { wearing: false }), T("ring", "fingers"), T("bag", "back"), T("shades", "eyes", { looks: { piece: "shades" } })));
  assert.deepEqual([w.top, w.bottom, w.shoes, w.over, w.gloves, w.glasses, w.under, w.belt], ["tee", "none", "boots", "none", "none", "shades", "trunks", "none"]);
  assert.equal(figureDressed(him(T("shoes", "feet", { looks: { piece: "boots", colour: "brown" } }))).look.colours.shoes, "brown");
  assert.equal(wear(him(T("top", "top", { looks: { piece: "no such thing" } }))).top, "tee");
});
test("a suit is a jacket and trousers of one colour with a shirt, his own top stays under it, and a coat goes over it", () => {
  const suit = T("suit", "suit", { looks: { colour: "navy" } }), one = figureDressed(him(suit)).look; assert.deepEqual([one.wear.over, one.wear.bottom, one.wear.top, one.colours.over, one.colours.bottom], ["jacket", "trousers", "dressshirt", "navy", "navy"]);
  const two = wear(him(T("jumper", "top", { looks: { piece: "jumper" } }), T("coat", "coat"), suit)); assert.deepEqual([two.over, two.top, two.bottom], ["coat", "jumper", "trousers"]);
});
test("his own figure from the scene maker is kept, but for its clothes; without one, Body and looks", () => {
  const kept = { shape: { height: 190 }, look: { hair: "buzz", wear: { top: "hoodie", hat: "beanie" }, colours: { top: "red" } } }, one = figureDressed(him(T("tee", "top")), { kept }); assert.deepEqual([one.shape.height, one.look.hair, one.look.wear.top, one.look.wear.hat, one.look.colours.top], [190, "buzz", "tee", "none", "grey"]);
  const own = figureDressed(him()); assert.equal(own.shape.height, 185); assert.equal(own.look.hair, "crop");
});
test("what it looks like is said by him, kept in the save, and changes the picture's key; nothing else of a thing does", () => {
  const before = him(T("top", "top")), after = normalizeCharacter(withLooks(withLooks(before, "top", { piece: "hoodie" }), "top", { colour: "wine" })); assert.deepEqual(after.possessions[0].looks, { piece: "hoodie", colour: "wine" }); assert.equal(wear(after).top, "hoodie");
  assert.notEqual(pictureKey(figureDressed(before)), pictureKey(figureDressed(after))); assert.equal(pictureKey(figureDressed(before)), pictureKey(figureDressed(him(T("top", "top", { notes: "from Mum", secret: true })))));
  assert.equal(normalizeCharacter(withLooks(after, "top", { piece: "", colour: "" })).possessions[0].looks, undefined);
  assert.ok(piecesFor("neck").some((one) => one.at === "scarf")); assert.deepEqual(piecesFor("back"), []); assert.equal(looksShown("holster"), false); assert.ok(hasColour("suit")); assert.equal(hasColour("eyes"), false);
});

test("a new scene has him in what he has on; what his sheet doesn't speak of stays as he was made, and he is never undressed", () => {
  const on = wornInScenes(him(T("jumper", "top", { looks: { piece: "jumper", colour: "navy" } }), T("cap", "head"), T("coat", "coat", { wearing: false })));
  assert.deepEqual([on.wear.top, on.colours.top, on.wear.hat, on.wear.over], ["jumper", "navy", "cap", "none"]); for (const at of ["under", "bottom", "shoes"]) assert.equal(at in on.wear, false, at);
  const suit = wornInScenes(him(T("suit", "suit", { looks: { colour: "grey" } }))); assert.deepEqual([suit.wear.over, suit.wear.bottom, suit.wear.top], ["jacket", "trousers", "dressshirt"]);
  assert.equal(wornInScenes(him()), null); assert.equal(wornInScenes(him(T("coat", "coat", { wearing: false }))), null); assert.equal(wornInScenes(null), null);
});
