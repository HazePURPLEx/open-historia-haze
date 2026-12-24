/*! Open Historia — what his own records set flying over the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { normalizeStrikes } from "../../runtime/strikes.js";
import { showsBetween } from "./ownShows.js";

const home = { name: "London", lng: -0.12, lat: 51.5 }, HIM = "Zed Smith", options = { player: HIM, home, eventId: "e9" };
const world = (more) => ({ person: { home: "United Kingdom" }, votes: [], wars: [], ...more });
const vote = (more) => ({ id: "eu", pushes: [{ side: "Remain", points: 2 }], ...more });
const result = (side) => ({ date: "2016-06-23", side });

test("a vote that goes his way has fireworks over it, once; one that doesn't, or that he left alone, has none", () => {
  const shows = (before, after) => showsBetween(world({ votes: [before] }), world({ votes: [after] }), options);
  const [won] = shows(vote(), vote({ result: result("Remain") })); assert.deepEqual([won.weapon, won.to, won.eventId], ["firework display", home, "e9"]); assert.equal(normalizeStrikes([won]).length, 1, "a strike the map can play");
  assert.deepEqual(shows(vote(), vote({ result: result("Leave") })), []); assert.deepEqual(shows(vote({ pushes: [] }), vote({ pushes: [], result: result("Leave") })), []); assert.deepEqual(shows(vote({ result: result("Remain") }), vote({ result: result("Remain") })), []);
  const race = { race: { kind: "council", country: "France", who: HIM, party: "" }, pushes: [] }; assert.equal(shows(vote(race), vote({ ...race, result: result(HIM) }))[0].to.name, "country: France"); assert.deepEqual(shows(vote(race), vote({ ...race, result: result("Somebody") })), []);
});
test("his own soldiers are set down where they were sent, the day they are there; and a war of theirs won is kept with fireworks", () => {
  const sent = { side: 0, his: true, what: "600 Titans", from: "2017-07-20", force: { count: 600 } }, war = (help, more = {}) => ({ id: "w", status: "active", sideA: ["Egypt"], sideB: ["Libya"], fight: { help }, ...more });
  const shows = (before, after) => showsBetween(world({ wars: before }), world({ wars: after }), options);
  const [drop] = shows([war([])], [war([sent])]); assert.deepEqual([drop.weapon, drop.from, drop.to.name], ["paratroopers", home, "country: Libya"]); assert.deepEqual(shows([war([sent])], [war([sent])]), []);
  assert.deepEqual(shows([war([])], [war([{ side: 0, what: "Money", from: "2017-07-20" }])]), [], "nobody went");
  const over = (lost) => shows([war([sent])], [war([sent], { status: "ended", outcome: { lost } })]).map((one) => one.weapon); assert.deepEqual(over(["Libya"]), ["firework display"]); assert.deepEqual(over(["Egypt"]), []); assert.deepEqual(over([]), []);
});
test("nothing plays as a game opens, or where nothing has changed", () => { const one = world({ votes: [vote({ result: result("Remain") })] }); assert.deepEqual(showsBetween(null, one, options), []); assert.deepEqual(showsBetween(one, one, options), []); assert.deepEqual(showsBetween(one, { ...one }, options), []); });
