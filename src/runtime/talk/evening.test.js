import assert from "node:assert/strict";
import test from "node:test";
import { faceToFace, spotTold } from "./told.js";
import { askedFor, beginsAt, closeness, goesHome, hourOf, mayMeet, spotOf, stepsFor, withDateDone } from "./evening.js";
import { eveningMove } from "../../Game/GameUI/evening/eveningMoves.js";

const DATE = "2026-01-05", card = (name, more) => ({ id: name.toLowerCase(), name, group: "people", status: "active", born: "1995-03-01", ...more });
const world = (...people) => ({ character: { name: "Rowan", born: "1990-01-01" }, circle: { people }, household: {} });

test("the six places of an evening are told in the words that were agreed, and no others", () => {
  assert.deepEqual([["bar", "sit"], ["home", "sit"], ["bar", "dance"], ["home", "dance"], ["park", ""], ["mess", "dance"]].map(([at, doing]) => spotTold({ at: spotOf(at, doing) })),
    ["at a table with him in the bar", "on the sofa with him at his home", "dancing with him in the bar", "dancing with him at his home", "on a walk with him in the park", "at a table with him in the mess"]);
  assert.match(faceToFace({ spot: { at: "table" }, place: "Mars Base", hour: hourOf(11) }, { him: "Rowan" }), /^HOW YOU SPEAK: you are face to face with Rowan, at a table with him in the bar in Mars Base\. It is evening\./);
});
test("they say yes by how close they are", () => {
  const its = world(card("Ada", { stage: "girlfriend" }), card("Bea", { stage: "friend", group: "friend" }), card("Cyn", { stage: "met" }), card("Dee", { stage: "wife", standing: "cold" }), card("Eve", { standing: "hostile" }), card("Fay", { stage: "talking", standing: "warm" }));
  assert.deepEqual(["Ada", "Bea", "Cyn", "Dee", "Eve", "Fay"].map((name) => closeness(its, name)), [3, 2, 1, 1, 0, 3]);
  assert.deepEqual(["sit", "dance", "hug", "kiss"].map((step) => askedFor(step, its, "Bea").yes), [true, true, true, false]);
  assert.equal(askedFor("sit", its, "Eve").yes, false); assert.match(askedFor("dance", its, "Dee").says, /don't get on/);
});
test("who it can be with is the check that stands, and family gets no kiss", () => {
  const its = world(card("Ada", { stage: "girlfriend" }), card("Kit", { born: "2012-01-01" }), card("Nan", { title: "his sister", stage: "family" }), card("Una", { born: "" }), card("Gone", { status: "dead" }));
  assert.equal(mayMeet(its, "Ada", DATE).ok, true); assert.equal(mayMeet(its, "Kit", DATE).ok, false); assert.equal(mayMeet(its, "Gone", DATE).ok, false); assert.deepEqual(mayMeet(its, "Una", DATE).needsAge, ["Una"]);
  assert.deepEqual(stepsFor(its, "Ada", { date: DATE, at: "bar", drawn: "her" }), ["sit", "dance", "hug", "kiss"]); assert.deepEqual(stepsFor(its, "Nan", { date: DATE, at: "bar", drawn: "her" }), ["sit", "dance", "hug"]);
  assert.deepEqual(stepsFor(its, "Ada", { date: DATE, at: "park", drawn: "her" }), ["sit"]);
  assert.equal(goesHome(its, "Nan"), false); assert.equal(beginsAt(world(card("Dee", { stage: "wife" })), "Dee"), "home"); assert.equal(beginsAt(its, "Ada"), "bar");
});
test("a date is over once the evening is, and any other plan stays", () => {
  const its = { schedule: { plans: [{ id: "p1", kind: "date", what: "Dinner", with: "Ada", date: DATE, status: "planned" }, { id: "p2", kind: "date", what: "Lunch", with: "Ada", date: DATE, status: "planned" }] } }, done = withDateDone(its, "p1");
  assert.deepEqual(done.schedule.plans.map((one) => [one.id, one.status]).sort(), [["p1", "done"], ["p2", "planned"]]); assert.equal(withDateDone(its, "nobody"), its);
});
test("sitting in a bar is on its bench, and two men sit side by side", () => {
  const look = { shape: {}, look: {} }, home = eveningMove({ doing: "sit", room: { place: "living" }, him: look, other: look, drawn: "her" }), bar = eveningMove({ doing: "sit", room: { place: "cafe" }, him: look, other: look, drawn: "her" }), men = eveningMove({ doing: "sit", room: { place: "cafe" }, him: look, other: look, drawn: "him" });
  assert.ok(bar.shown.poses[0].both.z < home.shown.poses[0].both.z - 0.5); assert.equal(men.shown.people.her.away, true); assert.equal(men.shown.poses.length, 1); assert.ok(men.shown.poses[0].more[2].him.hips.x > men.shown.poses[0].him.hips.x + 0.5);
});
test("whoever stands talks and shifts their weight; whoever sits has their hands on themselves; a hug has them on the back", () => {
  const look = { shape: {}, look: {} }, of = (doing, more = {}) => eveningMove({ doing, room: { place: "living" }, him: look, other: look, drawn: "her", ...more }).shown;
  const stand = of("stand"); assert.equal(stand.poses.length, 3); assert.ok(stand.poses.every((p) => p.act.key === "talk" && p.links.every((l) => l.key.startsWith("own")))); assert.notEqual(stand.poses[0].him.hips.tilt, stand.poses[1].him.hips.tilt);
  const [first, ...rest] = of("sit").poses; assert.deepEqual(first.links.map((l) => `${l.who} ${l.key}`), ["him ownknee", "him ownknee", "her ownhands", "her ownhands"]); assert.ok(rest.every((p) => p.links.some((l) => l.key === "ownknee" && l.who === "him")));
  const hug = of("hug").poses.flatMap((p) => p.links.filter((l) => l.key === "back")); assert.equal(hug.length, 4); assert.ok(hug.every((l) => !l.put));
});
test("in a dress or a skirt she has both feet on the floor", () => {
  const sits = (wear) => eveningMove({ doing: "sit", room: { place: "living" }, him: null, other: { shape: {}, look: { wear } }, drawn: "her" }).shown.poses; for (const p of [...sits({ bottom: "skirt" }), ...sits({ onepiece: "maxi" })]) assert.ok(p.her.footL.up === 0 && p.her.footR.up === 0);
});
