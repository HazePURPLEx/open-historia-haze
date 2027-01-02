// Run: node --test src/SceneMaker/js/people/joined.test.js
import test from "node:test"; import assert from "node:assert/strict"; import { WHOLE_HEADS } from "./heads-list.js"; import { newcomer, newcomers, headed } from "./newcomer.js"; import { BEFORE, NOW, openGame, openWorld, facesFor } from "./joined.js"; import { applyCircleOps, circleText, normalizeCircle, withPerson } from "../../../runtime/circle.js";
const names = Array.from({ length: 200 }, (_, i) => `Somebody ${i}`), faces = (list = names) => ["her", "him"].flatMap((w) => list.map((n) => JSON.stringify(newcomer(w, n)))), apart = (a, b) => a.filter((v, i) => v !== b[i]).length;
const close = () => { openGame(null); openWorld(null); };
/** With so many more heads in the list, as another version of the game would have. */
const withMore = (many, then) => { const had = WHOLE_HEADS.length, like = WHOLE_HEADS.filter((h) => h.family && h.bald); for (let i = 0; i < many; i += 1) WHOLE_HEADS.push({ ...like[i % like.length], key: `later-${i}`, name: `Later ${i}` }); try { return then(); } finally { WHOLE_HEADS.length = had; } };
const add = (circle, name) => applyCircleOps(circle, [{ op: "add", fields: { name, group: "people" } }], { date: "2031-05-02" }).circle;

test("in a game from before this was kept everybody keeps the face they have, however many heads are added", () => {
  const was = faces(), looks = names.map((n) => headed("her", { shape: { age: 30 }, look: { skin: "fair", hair: "bob" } }, n)), together = newcomers("her", names.slice(0, 5)); assert.equal(WHOLE_HEADS.length >= BEFORE, true);
  const old = WHOLE_HEADS.length === BEFORE ? was : (() => { openGame({ round: 3 }); try { return faces(); } finally { close(); } })();
  withMore(72, () => { assert.ok(apart(old, faces()) > 100, "without a game open they would change"); openGame({ round: 3 }); try { assert.deepEqual(faces(), old); if (WHOLE_HEADS.length === BEFORE + 54) assert.deepEqual(newcomers("her", names.slice(0, 5)), together); } finally { close(); } assert.deepEqual(names.map((n) => headed("her", { shape: { age: 30 }, look: { skin: "fair", hair: "bob" } }, n)), looks); });
});
test("a new game has them all from its first day, and keeps those when more are added later", () => {
  withMore(20, () => { const all = faces(), many = WHOLE_HEADS.length; openGame({ faces: many }); try { assert.deepEqual(faces(), all); withMore(30, () => assert.deepEqual(faces(), all)); } finally { close(); } });
});
test("whoever joins a running game later may have any there are by then, and keeps it; those who were there keep theirs", () => {
  const old = names.slice(0, 60), later = names.slice(60, 160); openGame({ round: 3 }); let circle = { people: old.map((name) => ({ name, group: "people" })) }; openWorld({ circle }); const was = faces(old), theirs = later.map((n) => facesFor(n)); assert.ok(theirs.every((n) => n === BEFORE)); close(); openGame({ round: 3 });
  withMore(72, () => {
    circle = normalizeCircle({ people: [...circle.people, ...later.map((name) => ({ name, group: "people", faces: WHOLE_HEADS.length }))] }); openWorld({ circle }); assert.deepEqual(faces(old), was); const now = faces(later); assert.ok(now.filter((p) => p.includes("later-")).length > 40, "some of them have one of the new ones");
    withMore(40, () => { assert.deepEqual(faces(later), now); assert.deepEqual(faces(old), was); });
  }); close();
});
test("the card of somebody new says how many there were, a card that was there says nothing, and it stays through every change", () => {
  const had = add({ people: [{ name: "Ana Reyes", group: "people" }] }, "Mira Holt"), card = (c, n) => normalizeCircle(c).people.find((p) => p.name === n); assert.equal(card(had, "Mira Holt").faces, NOW); assert.ok(!("faces" in card(had, "Ana Reyes"))); assert.ok(!("faces" in card(add(had, "Ana Reyes"), "Ana Reyes")));
  assert.equal(card(withPerson(had, { ...card(had, "Mira Holt"), faces: undefined, role: "pilot" }), "Mira Holt").faces, NOW); assert.equal(normalizeCircle({ people: [{ name: "X", faces: "many" }] }).people[0].faces, undefined);
});
test("somebody whose face was shown before they had a card keeps it when they get one", () => {
  openGame({ round: 3 }); openWorld({ circle: { people: [] } }); const was = newcomer("her", "Captain Vance"), circle = add({ people: [] }, "Captain Vance"); openWorld({ circle }); assert.equal(circle.people[0].faces, BEFORE); assert.deepEqual(newcomer("her", "Captain Vance"), was); close();
});
test("nothing of it is in what is written about them for the AI", () => {
  const card = { name: "Mira Holt", group: "people", role: "pilot", drawn: "her" }; assert.equal(circleText({ people: [{ ...card, faces: NOW }] }), circleText({ people: [card] })); assert.match(circleText({ people: [card] }), /Mira Holt/);
});
