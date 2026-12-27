import assert from "node:assert/strict"; import { test } from "node:test";
import { cardSaid, fillSaid, fillShort, fillWhy, moveSaid, nightChanged, partOf, pastHer, voicesOf, wholeNight } from "./nightView.js";
import { asYou } from "./nightView.js";
import { nightEnds, nightOf } from "../../../runtime/sceneNight.js"; import { pictureFor, wearIn, wideView } from "../../../runtime/smallScenes.js"; import { SMALL } from "../../../SceneMaker/js/small/index.js";
const bedroom = { voices: [{ name: "Dick", when: "always" }, { name: "Hers", when: "sex" }] };
const world = { household: { bedroom: { practices: [{ name: "Missionary", label: "Sex" }, { name: "Inside her", finish: true, label: "Cum inside (vaginal)" }] }, profiles: [{ name: "Nadia Karim", age: "27" }] } };
const beat = (asked, more = {}) => ({ asked, text: "x", women: [{ name: "Nadia Karim", pct: 0 }], ...more });
const scene = (...beats) => ({ id: "s", with: ["Nadia Karim"], started: "2016-03-04", beats: [beat("Begin the scene"), ...beats] });
test("a night with nothing in it, or none at all, still has every part to draw", () => {
  for (const night of [wholeNight(null, ["Nadia Karim"]), wholeNight(nightOf(world, scene()))]) { assert.equal(night.women[0].name, "Nadia Karim"); assert.equal(partOf(night), "mood"); assert.ok(Array.isArray(night.tags) && Array.isArray(night.tension.why)); }
});
test("the choices follow the night: to bed they are together, at the top he is on the edge, after his finish it is afterwards", () => {
  const night = (more) => ({ ...wholeNight(null, ["N"]), ...more });
  assert.equal(partOf(night({ step: "close" })), "close"); assert.equal(partOf(night({ step: "close" }), ["Take her to bed (pace: hard)"]), "together"); assert.equal(partOf(night({ step: "close" }), ["I take her to bed and talk"]), "close");
  assert.equal(partOf(night({ step: "peak", him: { at: 100 } })), "edge"); assert.equal(partOf(night({ step: "peak", him: { at: 40 } })), "together");
  assert.equal(partOf(nightOf(world, scene(beat("Missionary", { how: { position: "Missionary" } }), beat("Finish: Inside her", { came: ["Him"], how: { position: "Missionary", where: "inside" } })))), "after");
});
test("the two voices, whichever way round the answer has them", () => {
  const two = [{ by: "Hers", text: "“Closer.”" }, { by: "Dick", text: "Finally." }], said = voicesOf({ voices: two }, bedroom);
  assert.deepEqual(said, { his: { name: "Dick", by: "Dick", says: "Finally." }, hers: { name: "Her voice", by: "Hers", says: "Closer." } });
  assert.deepEqual(voicesOf({}, bedroom), { his: null, hers: null }); assert.equal(voicesOf({ voices: [two[0]] }, bedroom).his, null);
});
test("the fill bar says its number and why there is no risk", () => {
  assert.equal(fillSaid({ at: 25, risk: 17, why: "" }), "25%, pregnancy risk 17%"); assert.equal(fillSaid({ at: 0 }), "Empty"); assert.match(fillSaid({ at: 25, risk: 0, why: "pill" }), /on the pill/); assert.match(fillWhy({ at: 0, why: "condom" }), /condom/);
  assert.equal(fillShort({ at: 25, risk: 17, why: "" }), "25%, risk 17%"); assert.equal(fillShort({ at: 1, risk: 0, why: "never" }), "1%, no risk"); assert.equal(fillShort({ at: 0, why: "never" }), "Empty");
});
test("with several there a move is called by the name of the one it is for, and with one as it always was", () => {
  assert.equal(moveSaid("Kiss her", "Mara"), "Kiss Mara"); assert.equal(moveSaid("Kiss her"), "Kiss her"); assert.equal(moveSaid("Take her to bed", "Mara"), "Take them to bed");
  assert.equal(moveSaid("Stop", "Mara", "Stop here"), "Stop here"); assert.equal(moveSaid("I kiss her", "Mara"), "I kiss her");
});
test("what tonight changed: the same numbers as the screen showed, and nothing made up where nothing happened", () => {
  const played = scene(beat("Missionary", { how: { position: "Missionary" } }), beat("Finish: Inside her", { came: ["Him"], how: { position: "Missionary", where: "inside" } })), night = nightOf(world, played), rows = Object.fromEntries(nightChanged(night, nightEnds(world, played), { before: world }));
  assert.equal(rows["You finished"], "Once"); assert.equal(rows["Her fill bar"], `${night.fill["Nadia Karim"].at}%`); assert.equal(rows["Pregnancy risk"], `${night.fill["Nadia Karim"].risk}%`);
  assert.deepEqual(nightChanged(nightOf(world, scene()), nightEnds(world, scene())), [["Tonight", "Nothing happened between them"]]);
});
test("closeness is past her comfort only where it is", () => { assert.equal(pastHer("tease", { at: 46 }), false); assert.equal(pastHer("all", { at: 46 }), true); });
test("the picture follows the position, and the edge and afterwards have their own", () => {
  const practices = [{ name: "Spooning" }, { name: "Missionary" }];
  assert.equal(pictureFor({ step: "together", position: "Spooning", practices, beats: 4 }), "behind"); assert.equal(pictureFor({ step: "together", position: "Spooning", asked: ["Missionary (pace: hard)"], practices, beats: 4 }), "above-him");
  assert.notEqual(pictureFor({ step: "peak", position: "Spooning", practices, beats: 4 }), "behind");
});
test("across the top each picture is seen from nearer, and nobody is less covered than the covers allow", () => {
  for (const one of SMALL) { assert.deepEqual(wideView(one.key, one.view, 0.8), one.view); assert.ok(wideView(one.key, one.view, 2.5)[1] < one.view[1]); }
  assert.equal(wearIn("edge", "him", {}).look.wear.bottom, undefined); assert.equal(wearIn("edge", "her", {}).look.wear.under, "bra"); assert.deepEqual(wearIn("sofa", "her", { look: { hair: "bob" } }), { look: { hair: "bob" } });
});
test("the ending has the words and the counts of the card, and none of the lines it is filed by", () => {
  assert.equal(cardSaid("One.\n\nTwo.\n\nSex: 1 · Nadia: 2\n\n[NIGHT REPORT] 2017-07-15 | Her flat\nActs: Sex 1"), "One.\n\nTwo.\n\nSex: 1 · Nadia: 2"); assert.equal(cardSaid("Only this."), "Only this."); assert.equal(cardSaid(undefined), "");
});

test("the game's own lines on her side say you for him", () => {
  assert.equal(asYou("Mara asks him to slow down, and he does, because he's shown her what he can do."), "Mara asks you to slow down, and you do, because you've shown her what you can do.");
  assert.equal(asYou("Mara washes his back, and shows the others there."), "Mara washes your back, and shows the others there.");
  assert.equal(asYou("Mara makes the first move, before he can, because they know each other now."), "Mara makes the first move, before you can, because you know each other now.");
});
