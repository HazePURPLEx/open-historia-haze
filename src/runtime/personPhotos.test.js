// Run: node --test src/runtime/personPhotos.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { faceIn, photoId, photosFrom } from "./personPhotos.js";

const A = "data:image/webp;base64,a", B = "data:image/webp;base64,b";
test("a photo is under the person's name, however it is spaced or written", () => {
  assert.equal(photoId("Valeria  Thorne "), photoId("valeria thorne")); assert.notEqual(photoId("Valeria Thorne"), photoId("Valerie Thorne")); assert.match(photoId("Žofie 李 O'Neill"), /^[a-z0-9_-]{1,64}$/);
  const { all } = photosFrom([{ name: "Valeria Thorne", picture: A }], []); assert.equal(all.get("valeria thorne"), A); assert.equal(all.get("sophie sterling"), undefined);
});
test("a picture on somebody's card in the scene maker is theirs too, till there is a photo or he takes it off", () => {
  const card = { id: "p1", name: "Val", at: 1, picture: B, what: JSON.stringify({ who: "her", npc: "Valeria Thorne", own: B }) }, drawn = { id: "p2", name: "Sophie Sterling", picture: B, what: JSON.stringify({ who: "her" }) };
  const only = photosFrom([], [card, drawn, { what: "{" }, null]); assert.equal(only.all.get("valeria thorne"), B); assert.equal(only.all.has("sophie sterling"), false); assert.ok(only.cards.has("valeria thorne"));
  assert.equal(photosFrom([{ name: "Valeria Thorne", picture: A }], [card]).all.get("valeria thorne"), A); assert.equal(photosFrom([{ name: "Valeria Thorne", picture: "" }], [card]).all.get("valeria thorne"), "");
  assert.equal(photosFrom([{ name: "Valeria Thorne", picture: "https://x/y.png" }], []).all.get("valeria thorne"), "");
});

test("somebody's face, as he saved them in the scene maker, stands in for their letters: the newest, and only till there is a photo or he takes it off", () => {
  const one = (name, at, what) => ({ name, at, picture: B, what: JSON.stringify({ npc: name, ...what }) });
  const people = [one("Nat Bryce", 2, { who: "him", face: B }), one("Nat Bryce", 1, { who: "him", face: A }), one("Mia Stone", 3, { who: "her", face: A }), one("Rowan Marsh", 4, { who: "him" }), one("Ewan Holt", 5, { who: "him", face: "javascript:1" })];
  const none = photosFrom([], people); assert.deepEqual([...none.faces], [["nat bryce", B], ["mia stone", A]]); assert.equal(faceIn(none, " mia  Stone"), A); assert.equal(faceIn(none, "Rowan Marsh"), "", "the whole figure of an older save is never shown"); assert.equal(faceIn(none, "Ewan Holt"), "");
  assert.equal(none.all.has("mia stone"), false, "the scene maker's own cards go on showing the figure");
  assert.equal(faceIn(photosFrom([{ name: "Mia Stone", picture: B }], people), "Mia Stone"), B); assert.equal(faceIn(photosFrom([{ name: "Mia Stone", picture: "" }], people), "Mia Stone"), "", "taken off stays off");
  assert.equal(faceIn(photosFrom([], [...people, one("Mia Stone", 6, { who: "her", face: A, own: B })]), "Mia Stone"), B, "a picture of his own on her card wins");
});
