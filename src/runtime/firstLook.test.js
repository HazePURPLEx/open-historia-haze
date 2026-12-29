// How somebody is described, as choices on their card, and the first look it gives them (B-441; firstLook.js).
import test from "node:test";
import assert from "node:assert/strict";
import { circleText, normalizeCircle, normalizePerson } from "./circle.js";
import { firstLook, normalizeFigure } from "./firstLook.js";
import { describedOnCard, hasOwnLook } from "./lookAlone.js";
import { agesIn, hereNow, looksOf } from "./sceneMoves.js";

const FIGURE = { height: 175, build: "athletic", eyes: "green", hair: "bob", hairColour: "ginger" }, DAY = "2017-06-08";
const world = (card = {}) => ({ circle: { people: [{ id: "person-1", name: "Ada Quill", group: "people", stage: "dating", born: "1990", ...card }] } });
const seen = (card, made = []) => looksOf(made, ["Ada Quill"], null, agesIn(world(card), DAY))[0];

test("a card keeps only what is on the lists, and one without it stays as it was", () => {
  assert.deepEqual(normalizeFigure({ ...FIGURE, height: "175", nose: "long" }), FIGURE);
  assert.equal(normalizeFigure({ height: "", build: "", eyes: "sparkling", hair: "a bob", hairColour: "" }), null);
  assert.deepEqual(normalizePerson({ name: "Ada Quill", figure: FIGURE }).figure, FIGURE);
  assert.equal("figure" in normalizePerson({ name: "Ada Quill" }), false);
  assert.deepEqual(normalizeCircle(JSON.parse(JSON.stringify(normalizeCircle(world({ figure: FIGURE }).circle)))).people[0].figure, FIGURE);
});

test("nothing chosen changes nobody", () => {
  assert.deepEqual(seen({ figure: undefined }), seen({ figure: {} }));
  const made = { shape: { height: 170 }, look: { eyes: "blue" } };
  assert.equal(firstLook(made, null, "her"), made);
});

test("what is chosen is on the first look, and the rest of it stays", () => {
  const plain = seen({}), { shape, look } = seen({ figure: FIGURE });
  assert.deepEqual([shape.height, shape.muscle, shape.weight, look.eyes, look.hair, look.hairColour], [175, .3, -.05, "green", "bob", "ginger"]);
  assert.deepEqual([look.head, look.skin, look.wear], [plain.look.head, plain.look.skin, plain.look.wear]);
  assert.equal(look.heads[look.head].eyes, "green", "on the head she has on, where they are seen");
  const here = hereNow({ lives: () => null, names: ["Ada Quill"], ageOf: agesIn(world({ figure: FIGURE }), DAY) }).her[0];
  assert.equal(JSON.stringify([here.shape, here.look]), JSON.stringify([shape, look]));
});

test("a height past the maker's own is as near as it goes, and a hair only men have is passed over on her", () => {
  const plain = seen({}), { shape, look } = seen({ figure: { height: 225, hair: "slicked" } });
  assert.equal(shape.height, 188); assert.equal(look.hair, plain.look.hair);
  assert.equal(firstLook({ shape: {}, look: {} }, { hair: "slicked" }, "him").look.hair, "slicked");
});

test("a saved look is never touched", () => {
  const what = { who: "her", name: "Ada", npc: "Ada Quill", shape: { height: 160 }, look: { head: "hazel", heads: { hazel: { eyes: "brown" } }, hair: "wavy" } }, made = [{ id: "p1", name: "Ada", what: JSON.stringify(what) }];
  assert.deepEqual(seen({ figure: FIGURE }, made), { shape: what.shape, look: what.look });
  assert.equal(hasOwnLook(made, "ada quill"), true); assert.equal(hasOwnLook(made, "Someone Else"), false);
});

test("nobody under 18 is drawn from it", () => assert.equal(agesIn(world({ born: "2005", figure: FIGURE }), DAY).figure("Ada Quill"), null));

test("the AI is told nothing of it, and no line of the AI's sets it", async () => {
  assert.equal(circleText(world({ figure: FIGURE }).circle, { deeds: 2, date: DAY }), circleText(world().circle, { deeds: 2, date: DAY }));
  const { fileCircleReply } = await import("./circle.js"), said = fileCircleReply(world({ figure: FIGURE }), "[CIRCLE] update | name: Ada Quill | figure: tall | where: Leeds", { date: DAY });
  assert.deepEqual(said.world.circle.people[0].figure, FIGURE); assert.equal(said.world.circle.people[0].where, "Leeds");
});

test("\"Describe her\" opens with what the records say of them", () => {
  const home = { household: { profiles: [{ name: "Ada Quill", looks: "Short red  hair" }], girlfriends: [{ name: "Bea", looks: "Tall" }] } };
  assert.deepEqual(["ada quill", "Bea", "Nobody"].map((name) => describedOnCard(home, name)), ["Short red hair", "Tall", ""]);
});
