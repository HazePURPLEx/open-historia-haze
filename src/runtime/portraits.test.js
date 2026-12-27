// Run: node --test src/runtime/portraits.test.js
// A real politician of Power has a portrait and is in no scene of the scene maker (HazePURPLEx, 2026-12-26 00:02: "build this now").
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COUNTRIES_WITH_A_CAST, REAL_POLITICIANS, castOf, realPolitician } from "./inPower/index.js";
import { WOMEN } from "./inPower/people.js";
import { canEditLook } from "./lookAlone.js";
import { photosFrom, portraitIn } from "./personPhotos.js";
import { drawable, hereNow } from "./sceneMoves.js";
import { REAL_ONES } from "./sceneRules.js";
import { PORTRAIT_SHAPES, PORTRAIT_WARDROBE, freshPortrait, portraitPerson } from "../SceneMaker/js/page/portrait.js";
import { WARDROBE } from "../SceneMaker/js/people/names.js";

const all = COUNTRIES_WITH_A_CAST.flatMap((country) => castOf(country)), read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
test("who is one: the game's own list of the real ones, by name, and nobody else", () => {
  assert.equal(REAL_POLITICIANS, all.filter((one) => one.real).length); assert.ok(REAL_ONES.includes(`The ${REAL_POLITICIANS} real politicians`), "the rules page says how many");
  for (const one of all) assert.equal(realPolitician(one.name)?.id, one.real ? one.id : undefined, one.name);
  assert.equal(realPolitician(" david  CAMERON ").who, "him"); assert.equal(realPolitician("Theresa May").who, "her"); assert.equal(realPolitician("Mr David Cameron").id, "gb-cameron");
  for (const name of ["", null, "David", "Cameron Diaz", "Valeria Thorne"]) assert.equal(realPolitician(name), null);
  for (const id of WOMEN) assert.ok(all.some((one) => one.id === id && one.real), id);
});
test("a portrait is a face and everyday clothes, always dressed", () => {
  assert.ok(PORTRAIT_SHAPES.every((s) => s.group === "Face" || ["height", "weight"].includes(s.key)));
  for (const who of ["him", "her"]) { assert.equal(PORTRAIT_WARDROBE[who].under, undefined); for (const kind of ["top", "bottom"]) assert.ok(!PORTRAIT_WARDROBE[who][kind].some((r) => r.key === "none")); }
  const bare = portraitPerson({ who: "her", shape: { bust: 1, hips: 1, age: 50, noseLength: 9 }, look: { head: "hazel", hair: "bob", skin: "fair", beard: 1, marks: {}, face: "sharp", extras: [{}], strips: {}, sculpt: {}, pieces: {}, hide: {}, show: { top: 0 }, wear: { under: "laceset", top: "none", bottom: "none", onepiece: "chemise", over: "robe" } } });
  assert.deepEqual(bare.shape, { age: 50 }); assert.deepEqual(Object.keys(bare.look).sort(), ["hair", "head", "skin", "wear"]);
  assert.deepEqual([bare.look.wear.under, bare.look.wear.top, bare.look.wear.bottom, bare.look.wear.onepiece, bare.look.wear.over], ["bra", "blouse", "trousers", "none", "blazer"]);
  for (const who of ["him", "her"]) for (const kind of Object.keys(WARDROBE[who])) for (const { key } of WARDROBE[who][kind]) { const { wear } = portraitPerson({ who, look: { wear: { [kind]: key } } }).look; assert.ok(wear.top !== "none" && wear.bottom !== "none"); }
  const fresh = freshPortrait("him", { shape: { age: 52 }, look: { head: "man-35-white-1", hair: "short", wear: { top: "vest" } } }); assert.deepEqual([fresh.look.head, fresh.look.wear.top, fresh.look.wear.over], ["man-35-white-1", "shirttie", "jacket"]);
  assert.deepEqual(portraitPerson(JSON.parse(JSON.stringify(fresh))), fresh); for (const raw of [null, [], {}, { who: "it" }]) assert.equal(portraitPerson(raw), null);
});
test("pressed for them met or not, with no age asked; everybody else as before", () => {
  const world = { character: {}, circle: { people: [{ name: "Olu Bright" }] } };
  assert.deepEqual(canEditLook(world, "David Cameron", "2016-03-04"), { shown: true, ready: true, why: "" }); assert.equal(canEditLook(world, "Olu Bright", "2016-03-04").ready, false);
});
test("in no scene: not drawn, not who the scene maker begins with, not one of his people", () => {
  assert.deepEqual(drawable(["Mara Finch", "Theresa May"]), ["Mara Finch"]);
  const made = [{ id: "a", name: "Theresa", what: JSON.stringify({ who: "her", npc: "Theresa May", look: { hair: "bob" } }) }];
  assert.deepEqual(hereNow({ made, you: "Rory Vale", names: ["Theresa May"] }).her, [{ away: true }]);
  assert.deepEqual(hereNow({ made, you: "Rory Vale", names: ["Theresa May", "Mara Finch"] }).her.map((one) => one.npc), ["Mara Finch"]); assert.equal(hereNow({ you: "David Cameron", names: ["Mara Finch"] }).him, null);
  const folk = read("../SceneMaker/js/page/folk.js"), page = read("../SceneMaker/js/page/page.js"); assert.match(folk, /app\.real\(npc\) \|\| app\.real\(name\)/); assert.match(folk, /app\.real\(o\.npc\) \|\| app\.real\(o\.name\)\) return null/); assert.match(page, /app\.nobodyReal\(scene\)/);
});
test("the portrait is their face; the newest of it and a photo is shown, and taken off is off", () => {
  const A = "data:image/webp;base64,a", B = "data:image/webp;base64,b", drawn = { name: "David Cameron", at: 5, picture: A, what: JSON.stringify({ who: "him", shape: {}, look: { hair: "short" } }) };
  const now = (photos) => photosFrom(photos, [], [drawn]).all.get("david cameron");
  assert.equal(now([]), A); assert.equal(now([{ name: "David Cameron", at: 9, picture: B }]), B); assert.equal(now([{ name: "David Cameron", at: 2, picture: B }]), A); assert.equal(now([{ name: "David Cameron", at: 9, picture: "" }]), "");
  assert.ok(photosFrom([], [], [drawn]).cards.has("david cameron")); assert.equal(portraitIn([drawn], "david cameron").look.hair, "short"); assert.equal(portraitIn(null, "x"), null); assert.equal(portraitIn([{ name: "x", what: "{" }], "x"), null);
});
test("in Power: a portrait for the listed ones, the editor for the invented ones, and nothing to press for whoever only the record names", () => {
  const tab = read("../Game/GameUI/power/PoliticiansTab.jsx"); assert.match(tab, /look = \(born && world\) \|\| realPolitician\(person\.name\) \?/); assert.match(tab, /\{look\?\.shown && <EditLook/); assert.doesNotMatch(tab, /person\.real && <EditLook/);
  assert.equal(realPolitician("Queen Elizabeth II"), null);
});
