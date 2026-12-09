/*! Open Historia — a structure built in space goes up on a rocket © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Fork: a live skip put a satellite in orbit with markerOps alone and wrote no rocket launch line, so no launch was
// drawn (2026-12-09). The turn now draws one for each structure an event builds in space, from where it went up,
// unless the event wrote a launch of its own.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { spaceBodyOf } from "../../runtime/markerFamily.js";
import { normalizeStrike, isLaunch } from "../../runtime/strikes.js";

const source = fs.readFileSync(new URL("./gameplay.js", import.meta.url), "utf8");

test("the turn draws a launch for each structure an event builds in space, unless the event wrote one", () => {
  const start = source.indexOf("const launchedByEvents = freshEvents.flatMap(");
  assert.ok(start > 0);
  const block = source.slice(start, source.indexOf("eventStrikes.push(...launchedByEvents);", start));
  assert.match(block, /decodeEventStrikes\(event\?\.impacts\?\.strikes, event\?\.id\)\.some\(\(strike\) => isLaunch\(strike\.weapon\)\)\) return \[\];/);
  assert.match(block, /op\?\.op\)\.toLowerCase\(\) === "build" && spaceBodyOf\(op\?\.marker\)/);
  assert.match(block, /weapon: "rocket launch"/);
  assert.match(block, /STRIKES_PER_TURN_MOST - eventStrikes\.length/);
});

test("the satellite of that skip is a space structure, and the launch drawn for it is a strike the game keeps", () => {
  const marker = { name: "Terminator Ion Cannon Satellite", kind: "orbital weapon", family: "space", ownerCode: "New Republica", lng: -117.96409, lat: 34.44675 };
  assert.ok(spaceBodyOf(marker));
  const pad = { name: marker.name, lng: marker.lng, lat: marker.lat };
  const kept = normalizeStrike({ id: "event-launch:2016-01-09:0", eventId: "e1", date: "2016-01-02", owner: "New Republica", weapon: "rocket launch", count: 1, down: 0, from: pad, to: pad });
  assert.ok(kept && isLaunch(kept.weapon));
  assert.deepEqual([kept.from.lng, kept.to.lat], [-117.9641, 34.4468]);
});
