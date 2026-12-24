/*! Open Historia — a launch is played once, when he can see it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { LET_GO_MS, createStrikeQueue, inSight } from "./strikeQueue.js";

const stage = () => {
  let clock = 0, timers = [];
  const played = [], went = [], map = { seen: () => "yes", quiet: false };
  const queue = createStrikeQueue({ now: () => clock, later: (then, ms) => { timers.push({ at: clock + ms, then }); return timers.length; }, cancel: () => { timers = []; } });
  const pass = (ms) => { const end = clock + ms; for (;;) { const next = timers.filter((one) => one.at <= end).sort((a, b) => a.at - b.at)[0]; if (!next) break; clock = Math.max(clock, next.at); timers.splice(timers.indexOf(next), 1); next.then(); } clock = end; };
  const attach = () => queue.attach({ play: (strikes) => played.push(strikes.map(({ id }) => id).join("+")), sees: (strike) => map.seen(strike), goTo: (strike) => went.push(strike.id), still: () => map.quiet });
  return { queue, played, went, map, pass, attach };
};
const told = (id, eventId) => ({ id, eventId }), his = (id) => ({ id, eventId: "" });

test("a skip's launches are each played once, as he comes to its event", () => {
  const { queue, played, pass, attach } = stage(); attach(); queue.has([told("old", "e0")]);
  queue.unread(["e1", "e2"]); queue.has([told("old", "e0"), told("a", "e1"), told("b", "e2"), told("c", "e2")]); pass(60000);
  assert.deepEqual(played, [], "nothing plays behind the first card, nor what the game already held");
  queue.unread(["e2"]); pass(1000); assert.deepEqual(played, [], "the map is still on its way there"); pass(1000); assert.deepEqual(played, ["a"]); queue.unread([]); pass(60000); assert.deepEqual(played, ["a", "b+c"]);
  queue.unread(["e1"]); queue.unread([]); queue.has([told("a", "e1"), told("b", "e2")]); pass(60000); assert.deepEqual(played, ["a", "b+c"], "and never again by itself");
});
test("what covers the map holds it, however long", () => {
  const { queue, played, map, pass, attach } = stage(); attach(); queue.has([]); map.seen = () => "covered";
  queue.has([told("a", "e1"), his("b")]); pass(600000); assert.deepEqual(played, []); map.seen = () => "yes"; pass(2500); assert.deepEqual(played.sort(), ["a", "b"]);
});
test("one he ordered takes the map to it first; an event's he never looks at is let go", () => {
  const { queue, played, went, map, pass, attach } = stage(); attach(); queue.has([]); let there = false; map.seen = () => (there ? "yes" : "off");
  queue.has([his("mine"), told("theirs", "e1")]); pass(500); assert.deepEqual(went, ["mine"]); there = true; pass(300); assert.deepEqual(played, [], "his waits for the map to stop"); pass(2500); assert.deepEqual([played.sort(), went], [["mine", "theirs"], ["mine"]]);
  there = false; queue.has([told("late", "e9")]); pass(LET_GO_MS + 2000); assert.deepEqual(queue.waits(), []); there = true; pass(5000); assert.equal(played.length, 2);
});
test("one whose pad is under a button of the map's is gone to, and played", () => {
  const { queue, played, went, map, pass, attach } = stage(); attach(); queue.has([]); map.seen = () => "under"; queue.has([his("mine")]); pass(3000); assert.deepEqual([went, played], [["mine"], ["mine"]]);
  queue.has([his("mine"), told("theirs", "e1")]); pass(5000); assert.deepEqual(played, ["mine", "theirs"]);
});
test("it lives through the map being made again, plays nothing under Reduce motion, and starts afresh with another game", () => {
  const { queue, played, map, pass, attach } = stage(), off = attach(); queue.has([]); off(); queue.has([his("a")]); pass(5000); assert.deepEqual(played, []); attach(); pass(2500); assert.deepEqual(played, ["a"]);
  map.quiet = true; queue.has([his("a"), his("b")]); pass(1000); map.quiet = false; pass(5000); assert.deepEqual(played, ["a"]);
  queue.forget(); queue.has([his("c")]); pass(5000); assert.deepEqual(played, ["a"], "another game's own are not news"); queue.forget(); queue.unread(["e5"]); queue.has([told("d", "e5")]); queue.unread([]); pass(2000); assert.deepEqual(played, ["a", "d"], "but those of a skip he had not finished reading are");
});
test("what he launched before is not launched again when his game is opened", () => {
  const { queue, played, went, pass, attach } = stage(); attach(); queue.has(null); pass(1000); queue.has([his("old"), his("older")]); pass(60000); assert.deepEqual([played, went], [[], []]);
  queue.has([his("old"), his("older"), his("new")]); pass(5000); assert.deepEqual(played, ["new"]); queue.forget(); queue.has(null); queue.has([his("old"), his("new")]); pass(60000); assert.deepEqual(played, ["new"]);
});
test("the next event's waits until the one that is flying is down", () => {
  let clock = 0; const timers = [], played = [], queue = createStrikeQueue({ now: () => clock, later: (then, ms) => timers.push({ at: clock + ms, then }), cancel: () => {} });
  queue.attach({ play: (strikes) => { played.push([strikes[0].id, clock]); return [{ lasts: 6 }]; }, sees: () => "yes", goTo: () => {}, still: () => false }); queue.has([]); queue.has([told("a", "e1"), told("b", "e2")]);
  while (clock < 20000 && timers.length) { const next = timers.shift(); clock = Math.max(clock, next.at); next.then(); }
  assert.deepEqual(played.map(([id]) => id), ["a", "b"]); assert.ok(played[1][1] - played[0][1] >= 6000);
});
test("a place is in sight where the map is on top there, and most of the way round", () => {
  const all = { width: 1000, height: 800, at: () => true };
  assert.equal(inSight({ x: 500, y: 400 }, all), "yes"); assert.equal(inSight({ x: -20, y: 400 }, all), "off"); assert.equal(inSight(null, all), "off");
  assert.equal(inSight({ x: 500, y: 400 }, { ...all, at: () => false }), "covered"); assert.equal(inSight({ x: 900, y: 400 }, { ...all, at: (x) => x < 700 }), "under", "a button or a card over that one place");  assert.equal(inSight({ x: 2000, y: 400 }, { ...all, at: () => false }), "covered");
});
