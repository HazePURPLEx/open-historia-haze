// Run: node --test src/runtime/portraits.test.js
// A real politician of Power has a portrait and is in no scene of the scene maker (HazePURPLEx, 2026-12-26 00:02: "build this now").
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COUNTRIES_WITH_A_CAST, castOf } from "./inPower/index.js";
import { WOMEN } from "./inPower/people.js";
import { keptOut, livesHere, notThatLeader, settleLeaders, trulyLives } from "./inPower/leaders.js";
import { withPerson } from "./circle.js";
import { canEditLook, lookFor } from "./lookAlone.js";
import { BRITISH_DAYS } from "./laterBritain.js";
import { LATER_VOTES } from "./votesLater.js";
import { syncPeople } from "./people.js";
import { webGate } from "./theWeb.js";
import { photosFrom, portraitIn } from "./personPhotos.js";
import { drawable, hereNow } from "./sceneMoves.js";
import { FIXED_RULES } from "./sceneRules.js";
import { PORTRAIT_SHAPES, PORTRAIT_WARDROBE, freshPortrait, portraitPerson } from "../SceneMaker/js/page/portrait.js";
import { WARDROBE } from "../SceneMaker/js/people/names.js";

// (Whoever stands in a vote to come is named in leaders.js by hand, as votesLater.js can't be read from there.)
test("everybody of the later votes is known to live", () => {
  const names = [...LATER_VOTES.flatMap((row) => [row.from, ...(row.acting || []), ...row.sides.map((side) => side.who)]), ...BRITISH_DAYS.flatMap((day) => [day.leader, day.to])].filter(Boolean);
  for (const name of names) assert.ok(trulyLives({ politicalActors: { byPolity: { Somewhere: { leader: { name } } } } }, name), name);
});
const all = COUNTRIES_WITH_A_CAST.flatMap((country) => castOf(country)), read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
test("who is one, with no card: whoever the game's own records say", () => {
  assert.equal(FIXED_RULES.length, 4); assert.ok(FIXED_RULES.some((rule) => rule.startsWith("No real people")));
  for (const one of all) assert.equal(trulyLives(null, one.name)?.id, one.real ? one.id : undefined, one.name);
  assert.equal(trulyLives(null, " david  CAMERON ").who, "him"); assert.equal(trulyLives(null, "Theresa May").who, "her"); assert.equal(trulyLives(null, "Mr David Cameron").id, "gb-cameron");
  for (const name of ["", null, "David", "Cameron Diaz", "Valeria Thorne"]) assert.equal(trulyLives(null, name), null);
  for (const id of WOMEN) assert.ok(all.some((one) => one.id === id && one.real), id);
});
test("who is one, with a card: only the card's mark says, never the name", () => {
  const politicalActors = { byPolity: { Canada: { leader: { name: "Justin Trudeau" } } } }, cards = (...people) => ({ politicalActors, circle: { people } }), leaderOf = (world, id) => world.circle.people.find((one) => one.id === id).leader;
  const seen = settleLeaders(cards({ id: "a", name: "David Cameron" }, { id: "b", name: "Justin Trudeau" }, { id: "c", name: "Keir Starmer" }, { id: "d", name: "Mara Finch" }));
  assert.deepEqual(["a", "b", "c", "d"].map((id) => leaderOf(seen, id)), ["gb-cameron", "record:justin trudeau", "", undefined], "one abroad who isn't in office is somebody else");
  assert.equal(settleLeaders(seen), seen, "once each"); assert.equal(trulyLives(seen, "Keir Starmer"), null);
  // Renamed, they are still who they are; and somebody else may have the name.
  const renamed = cards({ id: "a", name: "Dave Smith", leader: "gb-cameron" }, { id: "b", name: "Jay", leader: "record:justin trudeau" }, { id: "e", name: "Theresa May", leader: "" });
  assert.deepEqual([trulyLives(renamed, "Dave Smith").id, trulyLives(renamed, "Jay").country, trulyLives(renamed, "Theresa May")], ["gb-cameron", "Canada", null]);
  // Added by hand: somebody else, for good. One who is the leader stays the leader.
  const own = { politicalActors, circle: notThatLeader({ people: [{ id: "f", name: "Theresa May" }, { id: "a", name: "David Cameron", leader: "gb-cameron" }] }, "Theresa May") };
  assert.equal(trulyLives(settleLeaders(own), "Theresa May"), null); assert.equal(trulyLives({ circle: notThatLeader(own.circle, "David Cameron") }, "David Cameron").id, "gb-cameron");
  // It is kept by the card, and no line or form can put it on or take it off.
  const kept = withPerson({ people: [{ id: "a", name: "David Cameron", leader: "gb-cameron" }] }, { id: "a", name: "Dave Smith", leader: "" }); assert.deepEqual([kept.people[0].name, kept.people[0].leader], ["Dave Smith", "gb-cameron"]);
  assert.equal(withPerson({ people: [] }, { name: "Mara Finch", leader: "gb-cameron" }).people[0].leader, undefined);
  assert.equal(syncPeople({ politicalActors, circle: { people: [{ id: "a", name: "Theresa May" }] } }).circle.people[0].leader, "gb-may", "as a game is read and written, so a card from before has it too");
});
test("a leader's name keeps anybody out of what is intimate: added by hand, marked, renamed or played", () => {
  const politicalActors = { byPolity: { Canada: { leader: { name: "Justin Trudeau" } } } }, born = "1980-01-01", add = (name) => ({ politicalActors, character: { born }, circle: notThatLeader({ people: [{ id: "f", name, born, grown: "adult" }] }, name) });
  for (const name of ["Theresa May", "David Cameron", "Mr David Cameron", "Justin Trudeau"]) {
    const world = settleLeaders(add(name)), lives = livesHere(world);
    assert.equal(trulyLives(world, name), null, "somebody else, for everything ordinary"); assert.ok(keptOut(world, name), name);
    assert.deepEqual(drawable([name, "Mara Finch"], lives), ["Mara Finch"]); assert.deepEqual(hereNow({ you: "Rory Vale", names: [name], lives }).her, [{ away: true }]);
    assert.equal(hereNow({ you: name, names: ["Mara Finch"], lives }).him, null, "nor whoever is played");
    assert.match(webGate(world, name, { date: "2016-03-04" }).problem, /can't be on your web/);
  }
  const renamed = { politicalActors, circle: { people: [{ id: "a", name: "Dave Smith", leader: "gb-cameron" }] } }; assert.ok(keptOut(renamed, "Dave Smith"));
  assert.equal(keptOut(add("Mark Phillips"), "Mark Phillips"), null, "a name of somebody who holds no office here"); assert.equal(keptOut(add("Mara Finch"), "Mara Finch"), null);
  for (const [path, what] of [["../Game/GameUI/scene.jsx", /busy === "end" \|\| lives\(player\)/], ["../Game/GameUI/night/Ending.jsx", /\[player, \.\.\.names\]\.some\(livesHere\(before\)\)/], ["./lust.js", /keptOut\(world, card\?\.name \|\| name\)/]]) assert.match(read(path), what, path);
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
test("in ordinary scenes, and not on the scene screen: not drawn there, nor who the maker begins with when it is opened from it", () => {
  assert.deepEqual(drawable(["Mara Finch", "Theresa May"], livesHere(null)), ["Mara Finch"]);
  const made = [{ id: "a", name: "Theresa", what: JSON.stringify({ who: "her", npc: "Theresa May", look: { hair: "bob" } }) }];
  assert.deepEqual(hereNow({ made, you: "Rory Vale", names: ["Theresa May"], lives: livesHere(null) }).her, [{ away: true }]);
  assert.deepEqual(hereNow({ made, you: "Rory Vale", names: ["Theresa May", "Mara Finch"], lives: livesHere(null) }).her.map((one) => one.npc), ["Mara Finch"]);
  const folk = read("../SceneMaker/js/page/folk.js"), page = read("../SceneMaker/js/page/page.js"); assert.match(folk, /if \(known && !known\.his\) Object\.assign\(p, portraitPerson/); assert.equal((page.match(/asOrdinary\(app\.scene, real\)/g) || []).length, 2, "as a scene is opened, and at each change");
});
test("the portrait is their face; the newest of it and a photo is shown, and taken off is off", () => {
  const A = "data:image/webp;base64,a", B = "data:image/webp;base64,b", drawn = { name: "David Cameron", at: 5, picture: A, what: JSON.stringify({ who: "him", shape: {}, look: { hair: "short" } }) };
  const now = (photos) => photosFrom(photos, [], [drawn]).all.get("david cameron");
  assert.equal(now([]), A); assert.equal(now([{ name: "David Cameron", at: 9, picture: B }]), B); assert.equal(now([{ name: "David Cameron", at: 2, picture: B }]), A); assert.equal(now([{ name: "David Cameron", at: 9, picture: "" }]), "");
  assert.ok(photosFrom([], [], [drawn]).cards.has("david cameron")); assert.equal(portraitIn([drawn], "david cameron").look.hair, "short"); assert.equal(portraitIn(null, "x"), null); assert.equal(portraitIn([{ name: "x", what: "{" }], "x"), null);
});
test("wherever anybody in power is met: the same press, a portrait for whoever truly lives or only the record names, the whole editor for the invented ones", () => {
  const tab = read("../Game/GameUI/power/PoliticiansTab.jsx"); assert.match(tab, /lookFor\(world, person\.name, date\)/); assert.match(tab, /\{look\?\.shown && <EditLook/); assert.doesNotMatch(tab, /person\.real && <EditLook/);
  assert.equal(trulyLives(null, "Queen Elizabeth II"), null);
  const office = (leader, state) => ({ politicalSystem: "Parliamentary", leader: { name: leader }, government: { headOfGovernment: { name: leader, title: "Prime Minister" }, headOfState: { name: state } } });
  const world = { character: { born: "1997-03-19" }, circle: { people: [{ id: "p1", name: "Mark Phillips", born: "1990-01-01" }, { id: "p2", name: "Denise Okafor" }] }, politicalActors: { byPolity: { Canada: office("Justin Trudeau", "Queen Elizabeth II"), Ruritania: office("Ada Holm", "Ada Holm") } } }, day = "2016-03-04";
  for (const [name, country] of [["Justin Trudeau", "Canada"], ["Queen Elizabeth II", "Canada"], ["Ada Holm", "Ruritania"]]) { const look = lookFor(world, name, day); assert.deepEqual([look.shown, look.ready, look.portrait?.country], [true, true, country], name); }
  assert.ok(trulyLives(world, "Justin Trudeau")); assert.equal(trulyLives(world, "Ada Holm"), null, "one the story made up"); assert.equal(trulyLives(world, "Mark Phillips"), null, "a friend with a leader's name, who holds no office");
  assert.equal(lookFor(world, "Mark Phillips", day).portrait, null);
  assert.deepEqual([lookFor(world, "Denise Okafor", day).ready, lookFor(world, "Denise Okafor", day).origin], [true, "United Kingdom"], "met, and nobody has written her age on her card");
  assert.equal(lookFor({ ...world, circle: { people: [{ name: "Denise Okafor", grown: "child" }] } }, "Denise Okafor", day).ready, false, "his card comes first");
  assert.doesNotMatch(read("./sceneGate.js"), /inPower/, "a scene is asked for as it always was: no new check of names (his word, 2026-12-27)");
  const press = read("../Game/GameUI/editLook.jsx"); assert.doesNotMatch(press, /portrait"\}|their portrait"/);
});
