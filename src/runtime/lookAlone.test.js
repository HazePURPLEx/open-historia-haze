import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { OWN_AGE_FIRST, aloneIn, canEditLook, canEditOwnLook, drawnAs, drawnOnCard, isAlone, notInScenes, withDrawn } from "./lookAlone.js";
import { circleText, fileCircleReply } from "./circle.js";
import { isLocalName } from "./space/age/locals.js";
import { hereNow } from "./sceneMoves.js";
import { bornInPower } from "./inPower/born.js";
import { castOf, COUNTRIES_WITH_A_CAST } from "./inPower/index.js";

const date = "2016-03-04";
const world = { person: { home: "London" }, character: { born: "1990-01-01" }, foundPeople: [], circle: { people: [
  { name: "Mara Finch", group: "friends", born: "1991-02-03" }, { name: "Teddy Finch", group: "friends", born: "2003-02-03" }, { name: "Olu Bright", group: "friends" },
  { name: "Joan Vale", title: "Mother", group: "family", stage: "family", born: "1962-02-03" },
] } };

test("whose look can be changed from their page: a grown-up by their records, his family too", () => {
  assert.deepEqual(canEditLook(world, "Mara Finch", date), { shown: true, ready: true, why: "" });
  assert.deepEqual([canEditLook(world, "Olu Bright", date).shown, canEditLook(world, "Olu Bright", date).ready], [true, false], "asked for an age first");
  assert.equal(canEditLook(world, "Teddy Finch", date).shown, false, "a child");
  assert.equal(canEditLook(world, "Joan Vale", date).ready, true, "his mother");
  assert.equal(canEditOwnLook("1990-01-01", date).ready, true);
  assert.equal(canEditOwnLook("2000-01-01", date).shown, false);
  // His own date of birth is on no record yet (Rise to Power begins so): the press is there and says what it waits for.
  assert.deepEqual([canEditOwnLook("", date).shown, canEditOwnLook("", date).ready, canEditOwnLook("", date).why], [true, false, OWN_AGE_FIRST]);
  const unknown = { ...world, character: {} };
  assert.deepEqual(canEditLook(unknown, "Mara Finch", date), { shown: true, ready: false, why: OWN_AGE_FIRST });
  assert.equal(canEditLook(unknown, "Teddy Finch", date).shown, false);
  assert.equal(canEditLook({ ...world, character: { born: "2003-01-01" } }, "Mara Finch", date).shown, false, "he is a child himself");
});
test("whom the scene maker lets nobody save: a child, somebody whose age isn't known, and his family but for how they look", () => {
  assert.ok(notInScenes(world, "Teddy Finch", date)); assert.ok(notInScenes(world, "Teddy Finch", date, { ageOnly: true }), "a child, whatever it is for");
  assert.ok(notInScenes(world, "Joan Vale", date)); assert.equal(notInScenes(world, "Joan Vale", date, { ageOnly: true }), "");
  for (const name of ["Mara Finch", "Somebody Made Up", ""]) assert.equal(notInScenes(world, name, date), "", name);
  assert.equal(notInScenes(world, "Olu Bright", date), "Their card has to say Adult or Ageless first.", "nobody whose age isn't known"); assert.equal(notInScenes(world, "Olu Bright", date, { checked: ["Olu Bright"] }), "", "it was asked as the scene was set up");
  assert.ok(notInScenes(world, "Teddy Finch", date, { checked: ["Teddy Finch"] })); assert.ok(notInScenes({ ...world, character: {} }, "Teddy Finch", date), "his own age missing lets no child in");
  assert.ok(notInScenes({ ...world, household: { contacts: [{ name: "Priya Shah" }] } }, "Priya Shah", date), "met, and with no card yet");
});
test("an invented politician he hasn't met: by the year kept of them, and by their card once they have one", () => {
  const born = bornInPower("gb-okafor");
  assert.deepEqual(canEditLook(world, "Denise Okafor", date, { born }), { shown: true, ready: true, why: "" });
  assert.equal(canEditLook(world, "Denise Okafor", date).ready, false, "nothing is known of her without it");
  assert.equal(canEditLook({ ...world, character: {} }, "Denise Okafor", date, { born }).why, OWN_AGE_FIRST);
  assert.equal(canEditLook(world, "Teddy Finch", date, { born }).shown, false, "his own card says he is a child");
  assert.equal(canEditLook(world, "Somebody", date, { born: "2010" }).shown, false);
  assert.equal(canEditLook(world, "Somebody", date, { born: "1998" }).ready, false, "18 this year, and perhaps not yet");
});
test("every invented politician has a year, grown up for long, and no real one has", () => {
  for (const one of COUNTRIES_WITH_A_CAST.flatMap((country) => castOf(country))) {
    const born = bornInPower(one.id);
    if (one.real) assert.equal(born, "", one.name); else assert.ok(Number(born) >= 1940 && Number(born) <= 1990, `${one.name}: ${born}`);
  }
  assert.equal(bornInPower("record:somebody"), ""); assert.equal(bornInPower("toString"), "");
});
test("a woman or a man: as he made them, or as his records have her; else he is asked", () => {
  const made = [{ id: "a", what: JSON.stringify({ who: "him", npc: "Olu Bright" }) }, { id: "b", what: "{broken" }];
  assert.equal(drawnAs(made, "olu bright"), "him");
  assert.equal(drawnAs(made, "Olu Bright", { hers: true }), "him", "what he made stands");
  assert.equal(drawnAs(made, "Mara Finch", { hers: true }), "her");
  assert.equal(drawnAs(made, "Mara Finch"), "");
  assert.equal(drawnAs(null, "Mara Finch"), "");
});
test("only them: the other seat is empty", () => {
  const her = aloneIn(hereNow({ names: ["Mara Finch"] }), "her"), him = aloneIn(hereNow({ you: "Rory Vale" }), "him");
  assert.equal(her.him.away, true); assert.equal(her.her.length, 1); assert.equal(her.her[0].npc, "Mara Finch"); assert.ok(isAlone(her));
  assert.equal(him.him.npc, "Rory Vale"); assert.equal(him.her[0].away, true); assert.ok(isAlone(him));
  assert.equal(isAlone(hereNow({ you: "Rory Vale", names: ["Mara Finch"] })), false);
});
// ("the males cloths dont seem to change in the editor", HazePURPLEx, 2026-12-25: it opened on the woman who wasn't there, and dressed her.)
test("opened for a man alone, the page begins with him", () => {
  const page = readFileSync(new URL("../SceneMaker/js/page/page.js", import.meta.url), "utf8"), begins = page.match(/if \(only\) \{ const who = (.+?); app\.who = who; .*?begin_\(\); app\.openTool\("people", \{ who \}\);/)[1], who = (here) => new Function("here", `return ${begins};`)(here);
  assert.deepEqual([who(aloneIn(hereNow({ you: "Rory Vale" }), "him")), who(aloneIn(hereNow({ names: ["Mara Finch"] }), "her")), who(hereNow({ you: "Rory Vale", names: ["Mara Finch"] })), who(null)], ["him", "her", "her", "him"]);
});
test("the player's answer is kept on their card, told to no AI, and stays through a change", () => {
  const next = withDrawn(world, "Olu Bright", "her");
  assert.equal(drawnOnCard(world, "Olu Bright"), ""); assert.equal(drawnOnCard(next, "olu bright"), "her");
  assert.equal(withDrawn(world, "Nobody Here", "her"), world); assert.equal(withDrawn(world, "Olu Bright", "x"), world);
  assert.equal(circleText(next.circle, { deeds: 2, date }), circleText(withDrawn(world, "Olu Bright", "him").circle, { deeds: 2, date }));
  assert.ok(!circleText(next.circle, { deeds: 2, date }).includes("drawn"));
  const said = fileCircleReply(next, "[CIRCLE] update | name: Olu Bright | drawn: him | where: Leeds", { date });
  assert.equal(drawnOnCard(said.world, "Olu Bright"), "her"); assert.equal(said.world.circle.people.find((one) => one.name === "Olu Bright").where, "Leeds");
});
test("only a whole name of the people of the far worlds says how they are drawn", () => {
  assert.equal(isLocalName("Priya Okoye"), true); assert.equal(isLocalName("Priya Thursfield"), false); assert.equal(isLocalName("Priya"), false); assert.equal(isLocalName("Imogen Thursfield"), false);
});
