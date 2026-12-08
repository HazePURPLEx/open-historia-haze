import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { markUnplacedBuilds, buildStructureDirectorInput, sanitizeStructureOrders } from "./nativeStructureDirector.js";
import { GAMEPLAY_TOOLS } from "./gameplaySchemas.js";

// HazePURPLEx's game 14 (2026-12-08): two events launched six Sky Array satellites, neither carried a markerOps build,
// and with no check after a skip nothing was in orbit. An event now says it built something (`builds`); one that did
// and placed nothing gets the structure director after the skip.
const launch = { date: "2016-01-12", title: "New Republica puts two satellites up", description: "From the Antelope Valley launch site.", builds: true, impacts: { markerOps: [] } };
const placed = { date: "2016-01-13", title: "A port opens", description: "", builds: true, impacts: { markerOps: [{ op: "build", marker: { name: "Port Lex", kind: "port" } }] } };
const talk = { date: "2016-01-14", title: "A summit", description: "", builds: false, impacts: {} };

test("an event that built something and placed nothing is the director's; the others are left alone, and builds comes off every one", () => {
  const { events, unplaced } = markUnplacedBuilds([launch, placed, talk, { title: "older event, no field" }]);
  assert.equal(unplaced, 1);
  assert.deepEqual(events[0].ordered, { build: true });
  assert.equal(events[1].ordered, undefined, "it placed its own build");
  assert.equal(events[2].ordered, undefined);
  for (const event of events) assert.equal("builds" in event, false);
  assert.deepEqual(events[3], { title: "older event, no field" });
  const input = buildStructureDirectorInput({ events, world: { markers: [] }, playerCountry: "New Republica" });
  assert.deepEqual(input.candidates.map((candidate) => candidate.eventIndex), [0]);
});

test("the director's satellite for that event is kept, and drawn in space", () => {
  const { events } = markUnplacedBuilds([launch]);
  const { acceptedByEvent } = sanitizeStructureOrders({
    events,
    world: { markers: [] },
    playerCountry: "New Republica",
    makeId: () => "structure-1",
    orders: [{ eventIndex: 0, structures: [{ name: "Sky Array Orbital Layer I", kind: "satellite", ownerCode: "New Republica", lng: -118.1, lat: 34.7 }] }],
  });
  const [build] = acceptedByEvent.get(0);
  assert.equal(build.marker.kind, "satellite");
  assert.equal(build.marker.family, "space");
});

test("the skip may say an event built something, is told to, and asks the director only for one that placed nothing", () => {
  const event = GAMEPLAY_TOOLS.jumpForward.schema.properties.events.items.properties;
  assert.equal(event.builds.type, "boolean");
  const gameplay = readFileSync(new URL("./gameplay.js", import.meta.url), "utf8");
  assert.match(gameplay, /Every event that built, launched or set up something lasting also has builds: true\./);
  assert.match(gameplay, /const \{ events: toPlace, unplaced \} = markUnplacedBuilds\(markOrderedEvents\(merged\.events, [^\n]+\n {2}if \(unplaced > 0 && !review\.parts\?\.structures && [^\n]+\n {4}await askSkipStructures\(/);
  assert.match(gameplay, /events: toPlace,\n/);
});
