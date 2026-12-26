// Run: node --test src/runtime/personPhotos.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { photoId, photosFrom } from "./personPhotos.js";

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

test("his own face, as he saved himself in the scene maker: the newest, only his, and never anybody else's", () => {
  const one = (name, at, what) => ({ name, at, what: JSON.stringify({ npc: name, ...what }) });
  const { faces, all } = photosFrom([], [one("Nat Bryce", 2, { who: "him", face: B }), one("Nat Bryce", 1, { who: "him", face: A }), one("Mia Stone", 3, { who: "her", face: A }), one("Rowan Marsh", 4, { who: "him" }), one("Ewan Holt", 5, { who: "him", face: "javascript:1" })]);
  assert.deepEqual([...faces], [["nat bryce", B]]); assert.equal(all.has("nat bryce"), false, "nowhere but on his own page");
});
