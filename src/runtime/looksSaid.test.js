/*! Open Historia — tests for how somebody looks, as their page says © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/looksSaid.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { EYE_COLOURS, HAIR_COLOURS, SHAPES, SKINS, WARDROBE } from "../SceneMaker/js/people/names.js";
import { looksSaid, withSaid } from "./looksSaid.js";

const read = (text, who = "her") => { const { shape, look } = looksSaid(text, who); return [shape.height ?? null, look.hairColour ?? "", look.hair ?? "", look.eyes ?? "", look.skin ?? ""]; };
test("the women of the story, as their pages say", () => {
  assert.deepEqual(read("His enforcer. 6'0\" and athletic, with pale grey eyes and long dark blonde hair usually tied back."), [183, "darkblonde", "ponytail", "grey", ""]);
  assert.deepEqual(read("5'11\", lean and athletic, with copper-red hair and green eyes."), [180, "ginger", "", "green", ""]);
  assert.deepEqual(read("5'10\", with glossy black hair, dark brown eyes, olive skin and strong features."), [178, "black", "", "darkbrown", "olive"]);
  assert.deepEqual(read("Tall, super-fit and athletic, with platinum blonde hair, piercing green eyes and long slender legs."), [178, "platinum", "", "green", ""]);
  assert.deepEqual(read("Snow-pale skin, high cheekbones, a sharp jaw, straight raven-black hair and deep crimson eyes."), [null, "raven", "straight", "crimson", "snow"]);
  assert.deepEqual(read("Lithe and graceful, with sun-kissed skin, wild honey-blonde waves and warm hazel eyes."), [null, "honey", "softwaves", "hazel", "tan"]);
  assert.deepEqual(read("5'8\", with a dancer's long legs and poise, honey-blonde hair, grey-green eyes, a full mouth."), [173, "honey", "", "green", ""]);
  assert.deepEqual(read("Tall and striking, dark-haired and elegant."), [178, "espresso", "", "", ""]);
  assert.deepEqual(read("Petite, red-haired and beautiful. Notices everything."), [156, "ginger", "", "", ""]);
});
test("a man's, in other words, and in centimetres", () => {
  assert.deepEqual(read("1.91 m, broad, with a shaved head, blue eyes and dark skin.", "him"), [191, "", "none", "blue", "dark"]);
  assert.deepEqual(read("Six foot two, short grey hair and brown eyes, always clean-shaven.", "him"), [188, "grey", "", "brown", ""]); assert.equal(looksSaid("clean-shaven", "him").look.beard, 0); assert.equal(looksSaid("a full beard", "him").look.beard, 0.9);
  assert.equal(looksSaid("172 cm", "her").shape.height, 172); assert.ok(looksSaid("athletic", "her").shape.muscle > 0); assert.ok(looksSaid("slim", "her").shape.weight < 0);
});
test("what isn't said is not guessed, and what is said of somebody else is not theirs", () => {
  for (const text of ["", null, "Runs a law firm in Milan and knows everybody.", "Black Rock's lawyer in London; a woman of few words.", "Lives in the Green Belt. Her brown dog follows her. Eyes everything."]) { const { shape, look } = looksSaid(text, "her"); assert.deepEqual([shape, look], [{}, {}], String(text)); }
  assert.deepEqual(read("Blue eyes. Her husband, tall and grey-haired, is a judge."), [null, "", "", "blue", ""]);
});
test("everything it can say is there in the maker, and lies within its sliders", () => {
  const texts = ["platinum", "dark blonde", "honey", "strawberry", "blonde", "raven", "black", "auburn", "red", "chestnut", "dark", "brown", "grey"].map((one) => `${one} hair, ${one} eyes, ${one} skin`), has = (rows, key) => !key || rows.some((one) => one.key === key);
  for (const who of ["her", "him"]) for (const text of [...texts, "7'4\", fat, bald", "4'2\" and skinny, with a bob", "curvy, with curls", "a ponytail", "an undercut"]) { const { shape, look } = looksSaid(text, who); assert.ok(has(HAIR_COLOURS, look.hairColour) && has(EYE_COLOURS, look.eyes) && has(SKINS, look.skin) && has(WARDROBE[who].hair, look.hair), text); for (const [key, value] of Object.entries(shape)) { const s = SHAPES.find((one) => one.key === key && (!one.who || one.who === who)); assert.ok(value >= s.min && value <= s.max, `${text}: ${key}`); } }
});
test("the rest is still as their name gives it", () => {
  const made = { shape: { height: 160, jaw: 0.3 }, look: { eyes: "brown", hair: "bob", marks: { beauty: "lip" } } }, now = withSaid(made, looksSaid("6'0\", grey eyes, freckled", "her"));
  assert.deepEqual(now, { shape: { height: 183, jaw: 0.3 }, look: { eyes: "grey", hair: "bob", marks: { beauty: "lip", freckles: 0.5 } } }); assert.equal(withSaid(made, null), made);
});
