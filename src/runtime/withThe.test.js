/*! Open Historia — tests of a country's name in the middle of a sentence © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/withThe.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { storySoFar } from "./storySoFar.js";
import { warCards, warsChanged, warsForAdvisor } from "./warsTold.js";
import { warSaid } from "./withThe.js";

const US = "United States", UK = "United Kingdom", TITLE = `The war between ${US} and ${UK}`, SAID = "The war between the United States and the United Kingdom";
const war = { id: "w", title: TITLE, status: "active", sideA: [US], sideB: [UK], startedDate: "2016-03-01", lastUpdatedDate: "2016-03-01", his: true, fight: { on: "2016-03-02", aims: [{ do: "attack", size: "medium" }, { do: "hold", size: "medium" }], help: [] } };

test("a war's name has its \"the\" on his pages, and the AI and the record keep the name it was given (B-587)", () => {
  const world = { person: { home: UK }, regionOwnershipOverrides: { a: US, b: UK }, wars: [war] }, when = { date: "2016-03-02", from: "2016-02-20", to: "2016-03-02", home: UK, player: "Zed" };
  const [card] = warCards(world, when);
  assert.deepEqual([card.said, card.title, world.wars[0].title], [SAID, TITLE, TITLE]);
  assert.match(warsChanged({ ...world, wars: [] }, world)[0], new RegExp(`^${SAID} has begun\\.`));
  assert.ok(JSON.stringify(storySoFar({ world, game: { country: "Zed", gameDate: "2016-03-02", startDate: "2016-01-01" } })).includes(`${SAID} began`));
  const told = warsForAdvisor(world, when);
  assert.ok(told.includes(TITLE) && !told.includes(SAID), told);
});

test("only the name the game gives is touched, whatever the two are called", () => {
  assert.equal(warSaid({ ...war, title: "The Channel War" }), "The Channel War");
  assert.equal(warSaid({ title: "The war between France and Bosnia and Herzegovina", sideA: ["France"], sideB: ["Bosnia and Herzegovina"] }), "The war between France and Bosnia and Herzegovina");
  assert.equal(warSaid({ title: TITLE }), TITLE);
});
