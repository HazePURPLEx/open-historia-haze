// Run: node --test src/runtime/family/bornLook.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { agesIn, looksOf } from "../sceneMoves.js";
import { familyLike, human, skinOf, takesAfter } from "../../SceneMaker/js/people/takesAfter.js";
import { newcomer } from "../../SceneMaker/js/people/newcomer.js";
import { EYE_COLOURS, HAIR_COLOURS } from "../../SceneMaker/js/people/names.js";
import { bornLook, mixedSaid, otherSaid, racesOf, traitsOf, treeOf } from "./bornLook.js";

const date = "2026-01-01", card = (id, name, more) => ({ id, name, group: "people", stage: "met", status: "active", ...more });
const child = (id, name, mother, sex = "girl", more = {}) => ({ id, name, mother, born: "2000-05-02", life: { sex }, ...more });
const made = (who, npc, head, look = {}) => ({ id: npc, name: npc, what: JSON.stringify({ who, npc, shape: {}, look: { head, hair: "short", hairColour: "brown", ...look } }) });
const HIM = made("him", "Rowan Marsh", "man-35-white-1", { heads: { "man-35-white-1": { eyes: "blue" } } }), WHITE = made("her", "Grace Hill", "woman-28-white-2", { heads: { "woman-28-white-2": { eyes: "blue" } } }), BLACK = made("her", "Ama Boateng", "woman-30-black-1", { hairColour: "raven" });
const LISS = made("her", "Lissa Vey", "woman-27-white-1", { hairColour: "#3a8fd0", extras: [{ id: "x", kind: "horn", both: true, size: 1 }], heads: { "woman-27-white-1": { skin: "#4f9fb8" } } });
const names = Array.from({ length: 30 }, (_, i) => `Kid ${i}`), game = (mother, more = {}) => ({ character: { name: "Rowan Marsh", born: "1975-03-19" }, circle: { people: [card("l", "Lissa Vey", { species: "Liss" }), ...(more.people || [])] }, household: { brides: [{ name: mother }], children: names.map((name, i) => child(`k${i}`, name, mother, i % 2 ? "boy" : "girl", more.child)) } });
const light = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return r * .3 + g * .59 + b * .11; }, parsed = (one) => JSON.parse(one.what), all = (world, kept) => names.map((name, i) => bornLook(world, date, kept, i % 2 ? "him" : "her", name));

test("two white parents have white children, whatever their names, with eyes and hair of the family", () => {
  for (const one of all(game("Grace Hill"), [HIM, WHITE])) { assert.equal(familyLike(one), "white"); assert.equal(one.look.eyes, "blue"); assert.equal(one.look.hairColour, "brown"); }
});
test("a white and a black parent have children in between, no two alike", () => {
  const [a, b] = [BLACK, HIM].map((one) => light(skinOf(parsed(one)))), kids = all(game("Ama Boateng"), [HIM, BLACK]); for (const one of kids) { const l = light(skinOf(one)); assert.ok(l > a && l < b, `${a} ${l} ${b}`); }
  assert.ok(new Set(kids.map((one) => JSON.stringify(one.look.heads))).size > 25);
});
test("of any two humans the child's skin is between theirs, and hair and eyes are in the family", () => {
  const F = ["white", "mideast", "eastasian", "african"]; for (const a of F) for (const b of F) for (let i = 0; i < 12; i += 1) {
    const mother = { who: "her", name: `m${i}`, human: true, ...newcomer("her", `m${i}`, { family: a, age: 35 }) }, father = { who: "him", name: `f${i}`, human: true, ...newcomer("him", `f${i}`, { family: b, age: 36 }) }, one = takesAfter(i % 2 ? "her" : "him", `${a}${b}${i}`, { mother, father });
    const [low, high] = [mother, father].map((each) => light(skinOf(each))).sort((x, y) => x - y), l = light(skinOf(one)); assert.ok(l >= low - 3 && l <= high + 3); assert.ok(EYE_COLOURS.some((e) => e.key === one.look.eyes)); assert.ok(HAIR_COLOURS.some((h) => h.key === one.look.hairColour));
  }
});
test("a human and somebody of another race: horns whole, smaller or not at all; skin of the one or the other", () => {
  const world = game("Lissa Vey"), kids = all(world, [HIM, LISS]), horns = kids.map(({ look }) => look.extras?.[0]?.size || 0), skins = kids.map((one) => human(skinOf(one)));
  assert.ok(horns.some((v) => !v) && horns.some((v) => v > .8) && horns.some((v) => v && v < .7)); assert.ok(skins.includes(true) && skins.includes(false));
  const tree = treeOf(world, date), races = racesOf(tree, tree.key("Kid 0")); assert.equal(mixedSaid(races), "Half Liss, half Human"); assert.equal(otherSaid(races), "Half Liss"); assert.match(traitsOf(world, date, [HIM, LISS], tree.key("Kid 0")), /skin, .* hair, .* eyes/);
  const next = { ...world, household: { ...world.household, family: [{ id: "g", name: "Ada", born: "2024-01-01", sex: "girl", parents: ["Kid 0"] }] } }, after = treeOf(next, date); assert.equal(otherSaid(racesOf(after, after.key("Ada"))), "A quarter Liss");
});
test("who keeps the face they have: he himself, whoever he made, whom he is with, the adopted, a child not grown, and whose parents nobody knows", () => {
  const world = game("Grace Hill", { people: [card("n", "Una Pike", {})] }), of = (name, kept = [HIM, WHITE], now = world) => bornLook(now, date, kept, "her", name);
  assert.equal(of("Rowan Marsh"), null); assert.equal(of("Grace Hill"), null); assert.equal(of("Una Pike"), null); assert.equal(of("Kid 0", [HIM, WHITE, made("her", "Kid 0", "woman-30-black-1")]), null); assert.ok(of("Kid 0"));
  assert.equal(of("Kid 0", undefined, game("Grace Hill", { child: { adopted: true } })), null); assert.equal(of("Kid 0", undefined, game("Grace Hill", { people: [card("k", "Kid 0", { title: "His daughter", born: "2015-05-02" })], child: { born: "2015-05-02" } })), null);
});
test("his own parents and sister are of his family of faces", () => {
  const world = { ...game("Grace Hill"), circle: { people: [card("m", "Lorraine Marsh", { title: "His mother", born: "1950-10-02" }), card("d", "Martin Marsh", { title: "His father", born: "1948-10-02" }), card("s", "Sian Marsh", { title: "His sister", born: "1978-10-02" })] } };
  for (const [who, name] of [["her", "Lorraine Marsh"], ["him", "Martin Marsh"], ["her", "Sian Marsh"]]) assert.equal(familyLike(bornLook(world, date, [HIM, WHITE], who, name)), "white");
});
test("everywhere somebody is seen it is the same child, the same every time", () => {
  const world = game("Ama Boateng"), kept = [HIM, BLACK], seen = looksOf(kept, ["Kid 0"], null, agesIn(world, date))[0]; assert.deepEqual(seen.look.heads, bornLook(world, date, kept, "her", "Kid 0").look.heads); assert.deepEqual(seen, looksOf(kept, ["Kid 0"], null, agesIn(structuredClone(world), date))[0]);
  for (const file of ["../../Game/GameUI/evening/Evening.jsx", "../../Game/GameUI/LookWindow.jsx", "../../Game/Space/walk/company.js"]) assert.match(readFileSync(new URL(file, import.meta.url), "utf8"), /\.born\(made, /);
});
