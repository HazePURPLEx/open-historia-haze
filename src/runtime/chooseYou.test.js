/*! Open Historia — who he is at the start of a new life © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/chooseYou.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { WHOLE_HEADS } from "../SceneMaker/js/people/heads-list.js";
import { WARDROBE } from "../SceneMaker/js/people/names.js";
import { COLOURS, dressedAs, FACES, figureChosen, FIRST, HAIRS, hisCards, keptFor, lifeOf, withFace } from "./chooseYou.js";
import { hereNow, madeFor } from "./sceneMoves.js";

const rise = JSON.parse(readFileSync(new URL("../../server/seed/bundled/rise-to-power/scenario.json", import.meta.url), "utf8")).data;
const card = (id, what, more = {}) => ({ id, name: what.name, at: 1, picture: "", what: JSON.stringify(what), ...more });
const applied = (made, asked) => [...made.filter((one) => !asked.some(({ id }) => id === one.id)), ...asked.map(({ id, value }) => ({ id, ...value }))];

test("every face, haircut and colour on offer is one of the Editor's, once, and has its pictures", () => {
  assert.equal(FACES.length, 16); assert.equal(new Set(FACES.map((one) => one.head)).size, 16);
  for (const one of FACES) {
    const head = WHOLE_HEADS.find((each) => each.key === one.head); assert.ok(head, one.head); assert.notEqual(head.who, "her");
    assert.ok(WARDROBE.him.hair.some((each) => each.key === one.hair), one.hair); assert.ok(COLOURS.some((each) => each.key === one.hairColour), one.hairColour);
  }
  assert.ok(HAIRS.every(Boolean) && HAIRS.length === 12); assert.ok(COLOURS.every(Boolean) && COLOURS.length === 11);
  for (const name of ["faces", "street", ...FACES.map((_, n) => `hair-${n}`)]) assert.ok(existsSync(new URL(`../../public/choose-you/${name}.webp`, import.meta.url)), name);
});

test("another face brings its own hair, until he has chosen hair himself", () => {
  assert.deepEqual(withFace(FIRST, FACES[4]), FACES[4]);
  assert.deepEqual(withFace({ ...FIRST, hair: "buzz" }, FACES[4], true), { head: FACES[4].head, hair: "buzz", hairColour: FIRST.hairColour });
});

test("Rise to Power asks who he is: his height and build are the scenario's, his head and hair the player's, and he wears what the scenario has him wear", () => {
  const life = lifeOf(rise); assert.equal(life.date, "2016-01-01");
  const figure = figureChosen(FACES[3], life); assert.equal(figure.shape.height, 185);
  assert.deepEqual([figure.look.head, figure.look.hair, figure.look.hairColour], [FACES[3].head, FACES[3].hair, FACES[3].hairColour]);
  assert.notDeepEqual(dressedAs(figure, life.sheet).look.wear, figure.look.wear, "dressed for the picture only");
});

test("he is asked only where his own page would let him: his age has to be known, and 18 or over", () => {
  const born = (latest, more = {}) => ({ ...rise, world: { ...rise.world, startForm: { ...rise.world.startForm, fields: [{ id: "born", label: "Born", kind: "date", latest, ...more }] } } });
  assert.ok(lifeOf(born("1998-01-01"))); assert.equal(lifeOf(born("1998-01-02")), null); assert.equal(lifeOf(born("")), null); assert.equal(lifeOf(born("1990-01-01", { required: false })), null);
  assert.ok(lifeOf({ ...rise, world: { character: { ...rise.world.character, born: "1990-05-01" } } })); assert.equal(lifeOf({ world: { character: { born: "2001-01-01" } }, game: { startDate: "2016-01-01" } }), null);
  assert.equal(lifeOf({}), null); assert.equal(lifeOf(null), null);
});

test("what he chose is what the whole game then finds by his name", () => {
  const figure = figureChosen(FACES[6], lifeOf(rise)), asked = keptFor({ made: [], name: "  Sam   Reed ", figure, at: 5 }), made = applied([], asked);
  assert.equal(asked.length, 1); assert.equal(asked[0].value.name, "Sam Reed");
  assert.equal(madeFor(made, "sam reed", "him").look.head, FACES[6].head); assert.equal(hereNow({ made, you: "Sam Reed" }).him.look.hair, FACES[6].hair);
});

test("a man of an earlier game with the same name stays among the Editor's people, under another one", () => {
  const old = card("a", { who: "him", name: "Sam Reed", npc: "Sam Reed", shape: { height: 170 }, look: { head: "x" } }, { picture: "p" }), her = card("b", { who: "her", name: "Sam Reed", npc: "Sam Reed", shape: {}, look: {} });
  const made = applied([old, her], keptFor({ made: [old, her], name: "Sam Reed", figure: figureChosen(FIRST), at: 9 }));
  assert.equal(made.length, 3); assert.equal(madeFor(made, "Sam Reed", "him").look.head, FIRST.head); assert.deepEqual(made.find((one) => one.id === "b"), her);
  const was = made.find((one) => one.id === "a"); assert.equal(was.name, "Sam Reed, before"); assert.equal(was.picture, "p"); assert.equal(JSON.parse(was.what).npc, ""); assert.deepEqual(JSON.parse(was.what).look, { head: "x" });
});

test("himself out of the full Editor keeps all he was given there, on the same card", () => {
  const his = card("e", { who: "him", name: "Sam", npc: "Sam", shape: { height: 190 }, look: { head: FACES[0].head, hair: "crop", hairColour: "grey", heads: { [FACES[0].head]: { beard: 1 } } } }, { picture: "p" }), { shape, look } = hisCards([his], "Sam")[0].what;
  const figure = figureChosen({ head: look.head, hair: "buzz", hairColour: look.hairColour }, { sheet: lifeOf(rise).sheet, made: { shape, look } }), asked = keptFor({ made: [his], name: "Sam", figure, ids: ["e"], at: 9 });
  assert.equal(asked.length, 1); assert.equal(asked[0].id, "e"); const kept = JSON.parse(asked[0].value.what);
  assert.equal(kept.shape.height, 190); assert.equal(kept.look.hair, "buzz"); assert.equal(kept.look.heads[FACES[0].head].beard, 1); assert.equal(asked[0].value.picture, "", "its picture was of him before");
  const unchanged = figureChosen({ head: look.head, hair: look.hair, hairColour: look.hairColour }, { made: { shape, look } }); assert.equal(keptFor({ made: [his], name: "Sam", figure: unchanged, ids: ["e"], at: 9 })[0].value.picture, "p");
});
