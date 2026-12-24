/*! Open Historia — where a rocket goes up from © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The skip of the owner's own words, played: a launch site opened and three satellites put up from it (docs/integration/space/README.md).
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { strikeEnds } from "../Map/strikePlaces.js";
import { placeStrikes } from "./frontTurn.js";
import { ownPadSpot, padOfEvent, structureSpot, wentUpFrom, wentUpFromElse } from "./launchPad.js";
import { decodeEventStrikes } from "./nativeFrontLedger.js";

const HIM = "Zed Smith", pad = { name: "Sutherland Spaceport", kind: "launch site", family: "industry-science", ownerCode: HIM, lng: -4.51, lat: 58.51 }, sat = { name: "Red Kite 1", kind: "satellite", family: "space", ownerCode: HIM };

test("a satellite went up from the pad it names, one built in the same answer included", () => {
  assert.deepEqual(wentUpFrom(sat, "structure: Sutherland Spaceport", { built: [pad], markers: [] }), { lng: -4.51, lat: 58.51 });
  assert.deepEqual(structureSpot("sutherland  spaceport", { markers: [pad] }), { lng: -4.51, lat: 58.51 });
  assert.equal(wentUpFrom({ ...pad, name: "A lab", kind: "research facility" }, "structure: Sutherland Spaceport", { built: [pad] }), null, "what is on the ground is placed as ever");
  assert.equal(structureSpot("city: Sutherland Spaceport", { built: [pad] }), null); assert.equal(structureSpot("near Sutherland Spaceport", { built: [pad] }), null, "by its exact name alone");
});
test("one that names nothing the map has went up from his own launch site, or where it was told, and is never lost", () => {
  assert.deepEqual(wentUpFromElse(sat, { markers: [{ ...pad, status: "destroyed" }, { ...pad, name: "New pad", lng: -0.05, lat: 51.55 }], built: [] }), { lng: -0.05, lat: 51.55 });
  assert.deepEqual(wentUpFromElse(sat, { markers: [], built: [] }, [{ name: "Kourou", point: [-52.77, 5.24] }]), { lng: -52.77, lat: 5.24 });
  assert.equal(wentUpFromElse(pad, { markers: [pad] }), null); assert.equal(ownPadSpot("Another", { markers: [pad] }), null);
  const code = fs.readFileSync(new URL("./gameplay.js", import.meta.url), "utf8");
  assert.match(code, /!hasCoordinates && entry\.build && spaceBodyOf\(target\)\) \{/); assert.match(code, /entry\.build && spaceBodyOf\(target\)\) continue;/);
});
test("a rocket goes up from the pad it leaves from, whatever it says it is bound for", async () => {
  const event = (lines) => ({ id: "e1", date: "2017-07-19", places: [{ kind: "city", name: "London", lng: -0.12, lat: 51.52 }], impacts: { strikes: lines, markerOps: [{ op: "build", marker: { ...sat, lng: -4.51, lat: 58.51 } }] } });
  const flown = async (line, markers = [pad]) => { const one = event([line]); return (await placeStrikes(decodeEventStrikes(one.impacts.strikes, "e1"), { events: [one], world: { markers }, toDate: "2017-07-22" }))[0]; };
  for (const line of [`${HIM}~rocket launch~structure: Sutherland Spaceport~orbit~1~0`, `${HIM}~rocket launch~structure: Sutherland Spaceport~city: London~1~0`, `${HIM}~rocket launch~~orbit~1~0`]) {
    const strike = await flown(line); assert.deepEqual([strike.from.lng, strike.from.lat], [-4.51, 58.51], line);
    assert.deepEqual(strikeEnds(strike, []), { from: [-4.51, 58.51], to: [-4.51, 58.51] });
  }
  assert.deepEqual(padOfEvent(event([]), HIM, {}), { lng: -4.51, lat: 58.51 });
  // A launch kept before this, placed at London with its pad beside it, goes up from its pad too.
  assert.deepEqual(strikeEnds({ weapon: "rocket launch", owner: HIM, from: { name: "x", lng: -4.51, lat: 58.51 }, to: { name: "orbit", lng: -0.12, lat: 51.52 } }, []).to, [-4.51, 58.51]);
});
