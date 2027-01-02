import assert from "node:assert/strict";
import test from "node:test";
import { answerWhatHeDid, faceToFace, spotTold } from "./told.js";
import { askedFor, beginsAt, closeness, goesHome, hourOf, mayMeet, spotOf, stepsFor, withDateDone } from "./evening.js";
import { doHere } from "./doHere.js";
import { TALK_FACES } from "./faces.js";
import { readTextAnswer, withTextAnswer } from "../phoneReplies.js";
import { textThreadWith, textThreadLines } from "../phoneTexts.js";
import { roundCosts, drinkCosts, withDrink } from "../townPlaces.js";
import { faceToFaceTool, PHONE_TEXT_TOOL, validateGameplayPayload } from "../../Game/AI/gameplaySchemas.js";
import { eveningMove, throughHisEyes } from "../../Game/GameUI/evening/eveningMoves.js";

const DATE = "2026-01-05", card = (name, more) => ({ id: name.toLowerCase(), name, group: "people", status: "active", born: "1995-03-01", ...more });
const world = (...people) => ({ character: { name: "Rowan", born: "1990-01-01" }, circle: { people }, household: {} });

test("the six places of an evening are told in the words that were agreed, and no others", () => {
  assert.deepEqual([["bar", "sit"], ["home", "sit"], ["bar", "dance"], ["home", "dance"], ["park", ""], ["mess", "dance"]].map(([at, doing]) => spotTold({ at: spotOf(at, doing) })),
    ["at a table with him in the bar", "on the sofa with him at his home", "dancing with him in the bar", "dancing with him at his home", "on a walk with him in the park", "at a table with him in the mess"]);
  assert.match(faceToFace({ spot: { at: "table" }, place: "Mars Base", hour: hourOf(11) }, { him: "Rowan" }), /^HOW YOU SPEAK: you are face to face with Rowan, at a table with him in the bar in Mars Base\. It is evening\./);
});
test("being with somebody elsewhere is told in the words the owner approved, by the hour it is", () => {
  assert.deepEqual(["pub", "gym", "shop", "work", "street"].map((at) => spotTold({ at: spotOf(at, "sit") })), ["at a table with him in the pub", "in the gym with him", "in a shop with him", "at work with him", "in the street with him"]);
  assert.equal(spotTold({ at: spotOf("pub", "dance") }), "dancing with him in the bar"); assert.equal(hourOf(11, "work"), 11); assert.equal(hourOf(11, "pub"), 19);
  const here = { does: true, spot: { at: "pub" }, place: "London", hour: 20 }, said = faceToFace(here, { him: "Alex Reed" });
  assert.equal(said, 'HOW YOU SPEAK: you are face to face with Alex Reed, at a table with him in the pub in London. It is evening. You are talking, not texting. Say what you say aloud, one to three short sentences, as people really talk. No emojis. "text" is only what you say. "does" is what you do while you say it, as somebody watching would see it, in one short sentence, or empty. "face" is how you look: smile, laugh, serious, surprised, cross, worried or sad. "more" and "photo" stay empty. "endsCall" is true only when you say goodbye or walk away with this. You can\'t give him money, things or anything else by saying so.');
  assert.match(faceToFace({ ...here, does: false }), /No emojis and nothing you do, only what you say\. "more"/);
  assert.equal(answerWhatHeDid("Marcus Bell"), 'He is in front of you. His last line above is what he has just done, not said. It has happened, exactly as it is written. Answer it as Marcus Bell would, in what you do, what you say, or both. "from" is your own name.');
});
test("only somebody in front of him is asked what they do and how they look, and an answer without words counts", () => {
  const asked = faceToFaceTool(PHONE_TEXT_TOOL).schema; assert.deepEqual(asked.properties.face.enum, [...TALK_FACES]); assert.ok(["does", "face"].every((key) => asked.required.includes(key) && !(key in PHONE_TEXT_TOOL.schema.properties)));
  const answer = { from: "Ada", text: "", does: "She shrugs.", face: "Cross" }; assert.equal(validateGameplayPayload("phoneText", answer).valid, true); assert.equal(readTextAnswer(answer).face, "cross"); assert.equal(readTextAnswer({ ...answer, face: "winking" }).face, "");
  const its = world(card("Ada", { standing: "warm" })), who = { author: "Ada", role: "" }, when = { date: DATE, round: 1, call: "talk-1", here: "in the pub in London" };
  const { world: after } = withTextAnswer(its, who, { ...answer, text: "Fine." }, when), lines = textThreadWith(after.phone, "Ada").messages; assert.deepEqual(lines.map((one) => [one.text, one.done === true]), [["She shrugs.", true], ["Fine.", false]]);
  const told = textThreadLines(textThreadWith(after.phone, "Ada")); assert.match(told, /\[face to face, in the pub in London\]: She shrugs\./); assert.match(told, /\[said face to face, in the pub in London\]: Fine\./);
  assert.equal(withTextAnswer(its, who, { ...answer, text: "" }, { date: DATE, round: 1 }).texts.length, 0, "a text is only what it says");
});
test("what there is to do goes with the place, and a round is two drinks", () => {
  for (const at of ["pub", "bar", "home", "mess", "work", "gym", "shop", "street", "park"]) assert.ok(doHere(at).length && doHere(at).every((one) => one.text)); assert.deepEqual(doHere("moon"), []);
  for (const at of ["work", "gym", "shop", "street"]) assert.deepEqual(stepsFor(world(card("Ada", { stage: "girlfriend" })), "Ada", { date: DATE, at, drawn: "her" }), []);
  const its = { character: { cash: 40 }, person: {} }, paid = withDrink(its, "Rowan", "The Crown", { date: DATE, round: true }); assert.equal(roundCosts(its), 2 * drinkCosts(its)); assert.equal(paid.paid, roundCosts(its)); assert.equal(paid.world.character.cash, 40 - roundCosts(its));
  assert.ok(withDrink({ character: { cash: 7 }, person: {} }, "Rowan", "The Crown", { date: DATE, round: true }).problem);
});
test("through his own eyes there is only whoever he is with, looking at him", () => {
  const look = (height) => ({ shape: { height }, look: {} }); for (const drawn of ["her", "him"]) for (const doing of ["sit", "stand"]) { const { shown } = throughHisEyes({ doing, room: { place: "cafe" }, him: look(180), other: look(190), drawn, face: "laugh", talks: true }), [pose] = shown.poses, away = drawn === "her" ? "him" : "her"; assert.equal(shown.people[away].away, true); assert.equal(shown.people[drawn].shape.height, 190); assert.equal(pose[drawn].face.key, "laugh"); assert.equal(pose.act.who, drawn); assert.ok(pose.links.every((link) => link.who === drawn)); assert.equal(shown.view.length, 4); assert.equal(shown.more, undefined); }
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
