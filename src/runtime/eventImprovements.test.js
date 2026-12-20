// Events, from the owner's Fate game (2026-12-20): his own scenes told again at full length, half his events with no
// place, and the United States off Morocco (that last in Game/AI/eventPlaces.test.js).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { withHappenedWords } from "./happenedWords.js";

test("a record of what already happened keeps its own words; the skip's event keeps its date, places and changes", () => {
  const actions = [
    { id: "a1", happened: true, title: "The Emperor proclaims the Empire of Zandaria", text: "The Emperor proclaims the Empire of Zandaria\nFrom the road in Whitehall he names himself Emperor." },
    { id: "a2", text: "Seize Downing Street" },
  ];
  const events = [
    { id: "e1", date: "2016-01-02", title: "A proclamation", description: "One sentence.", places: [{ kind: "city", name: "London" }], impacts: { actionIds: ["a1"], officeChanges: "x" } },
    { id: "e2", date: "2016-01-02", title: "Downing Street falls", description: "The skip's telling of his order.", impacts: { actionIds: ["a2"] } },
    { id: "e3", date: "2016-01-03", title: "The world reacts", description: "Markets fall.", impacts: {} },
  ];
  const { events: out, kept } = withHappenedWords(events, actions);
  assert.deepEqual(kept, ["a1"]);
  assert.equal(out[0].title, "The Emperor proclaims the Empire of Zandaria");
  assert.equal(out[0].description, "From the road in Whitehall he names himself Emperor.");
  assert.deepEqual([out[0].date, out[0].places, out[0].impacts], [events[0].date, events[0].places, events[0].impacts]);
  assert.equal(out[1], events[1], "an order is the skip's to tell");
  assert.equal(out[2], events[2]);
});

test("the skip is told to write a happened record short and spend its events on what followed; places for his events", () => {
  const prompt = readFileSync(new URL("../Game/AI/promptContext.js", import.meta.url), "utf8");
  assert.match(prompt, /a description of one sentence: the game puts the record's own words in as the event's text\. [^"]*Spend the period's other events on what followed from it and what he did not see/);
  const places = readFileSync(new URL("../Game/AI/eventPlaces.js", import.meta.url), "utf8");
  assert.match(places, /An event that carries out one of the player's orders, or tells what he did, always happened somewhere: list it, the city at least\./);
  const gameplay = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /result\.events = withHappenedWords\(result\.events, activeBaseActions\)\.events;/);
  assert.match(gameplay, /await resolveEventPlaces\(containers, world, \{ lookupContext, player: playerCountry \}\);/);
});

test("an event of his that names no place is where he is: his home city as one person, else his own country", async () => {
  const { ownPlaceFor } = await import("./ownPlace.js");
  const person = { groups: { "Zandar Zandarian": { name: "Zandar Zandarian", kind: "person", regionIds: [] } }, person: { home: "United Kingdom", at: "London" }, schedule: { settings: { home: "London" } }, politicalActors: { byPolity: { "United Kingdom": {} } } };
  assert.equal(ownPlaceFor(person, "Zandar Zandarian"), "city: London");
  assert.equal(ownPlaceFor({}, "New Republica"), "country: New Republica");
  assert.equal(ownPlaceFor({}, ""), "");
});
