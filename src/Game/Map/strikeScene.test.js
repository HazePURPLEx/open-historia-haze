/*! Open Historia — strikes on the map: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Map/strikeScene.test.js
//
// What the map shows of a strike (strikeScene.js), the vertices the layer
// draws it with (strikeCustomLayer.js), where its places are found
// (strikePlaces.js), who asks for it to be played (strikeStore.js), and that
// all of it is wired to the map and to the Events panel.

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { MAP_LAYER_ORDER } from "./mapLayerOrder.js";
import { STRIKE_LAYER_ID, WORLD_COPIES_MOST, buildStrikeVertices, worldCopies } from "./strikeCustomLayer.js";
import { findPlaceEntry, strikeEnds } from "./strikePlaces.js";
import { AIRCRAFT_HEIGHT_KM, AIRCRAFT_SHOWN_MOST, APOGEE_SHARE, BEAM, BEAMS_SHOWN_MOST, INTERCEPTOR_HEAD_PX, MISSILES_SHOWN_MOST, TESLA, CHUTES, LASER, TITAN, CLOUD, CLOUD_LASTS, FIREWORKS, LAUNCH, PRANK, DRONE_PX, DRONE_SHAPE, DRONE_WAVE, GRAVITY, GRAVITY_LASTS, GRAVITY_SNAP, PULSE, SWARM, PULSES_SHOWN_MOST, TEAR, TEAR_LASTS, TEAR_OPENS, TEAR_SEALS, TEAR_STOPPED_LASTS, placeFrom, planStrike, planTurnStrikes, DOME, domeKm, rangeKm, ringOf, strikeItemsAt, strikeLasts } from "./strikeScene.js";
import { forgetStrikeRequests, getStrikeRequest, replayStrikes, showStrikesOfEvent, subscribeStrikeRequests } from "./strikeStore.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (relative) => fs.readFileSync(path.join(here, relative), "utf8").replace(/\r\n/g, "\n");

const MOSCOW = [37.6, 55.75];
const LONDON = [-0.12, 51.5];
const KYIV = [30.5, 50.45];
const WASHINGTON = [-77.04, 38.9];
const strike = (extra = {}) => ({ id: "strike:2024-03-11:0", owner: "Aland", weapon: "silo missile", count: 1, down: 0, ...extra });
const plan = (extra = {}, ends = { from: MOSCOW, to: LONDON }) => planStrike(strike(extra), ends);
// What is drawn at a moment, sorted into kinds.
const seen = (laid, seconds, options) => {
  const items = strikeItemsAt(laid, seconds, options);
  return {
    items,
    aircraft: items.points.filter((point) => point.shape === 1 && point.at[2] > 0),
    shadows: items.points.filter((point) => point.shape === 1 && point.at[2] === 0),
    flashes: items.points.filter((point) => point.shape === 2),
    rings: items.points.filter((point) => point.shape === 3),
    glows: items.points.filter((point) => point.shape === 0),
  };
};

test("a strike is laid out between its two places, and one without both is not played", () => {
  assert.equal(planStrike(strike(), { from: MOSCOW, to: null }), null);
  assert.equal(planStrike(strike(), { from: [Number.NaN, 5], to: LONDON }), null);
  assert.equal(planStrike(null, { from: MOSCOW, to: LONDON }), null);
  const laid = plan();
  assert.equal(laid.weapon, "silo missile");
  assert.deepEqual([laid.nuclear, laid.aircraft, laid.flat, laid.shown, laid.down, laid.hits], [true, false, false, 1, 0, true]);
  assert.ok(Math.abs(laid.km - rangeKm(MOSCOW, LONDON)) < 1e-9 && laid.km > 2400 && laid.km < 2600);
  assert.equal(strikeLasts(laid), laid.lasts);
  // A salvo of hundreds is a dozen arcs, a raid of hundreds a score of aircraft.
  assert.equal(plan({ count: 400 }).shown, MISSILES_SHOWN_MOST);
  assert.equal(plan({ weapon: "bombing run", count: 400 }).shown, AIRCRAFT_SHOWN_MOST);
  // As many of those shown are lost as their share of the whole: none, some, all.
  assert.equal(plan({ count: 400, down: 0 }).down, 0);
  assert.equal(plan({ count: 400, down: 200 }).down, 7);
  assert.equal(plan({ count: 400, down: 1 }).down, 1);
  assert.equal(plan({ count: 400, down: 399 }).down, MISSILES_SHOWN_MOST - 1);
  assert.equal(plan({ count: 400, down: 400 }).down, MISSILES_SHOWN_MOST);
  assert.equal(plan({ count: 400, down: 400 }).hits, false);
  assert.equal(plan({ count: 6, down: 2 }).units.filter((unit) => unit.down !== null).length, 2);
  // The same strike is the same spectacle every time.
  const again = plan({ count: 9, down: 3 });
  const once = plan({ count: 9, down: 3 });
  assert.deepEqual(again.units.map((unit) => [unit.start, unit.flight, unit.down, unit.lands]), once.units.map((unit) => [unit.start, unit.flight, unit.down, unit.lands]));
  assert.deepEqual(strikeItemsAt(again, 2.5), strikeItemsAt(once, 2.5));
  // Nothing before it begins, and nothing after it is over.
  assert.deepEqual(strikeItemsAt(laid, -1), { ribbons: [], points: [], discs: [] });
  assert.deepEqual(strikeItemsAt(laid, laid.lasts + 0.01), { ribbons: [], points: [], discs: [] });
  assert.deepEqual(strikeItemsAt(null, 1), { ribbons: [], points: [], discs: [] });
});

test("a missile flies an arc: off the ground from its launch, highest half way, down at its target", () => {
  const laid = plan();
  const [missile] = laid.units;
  assert.equal(missile.height(0), 0);
  assert.equal(missile.height(1), 0);
  const top = missile.height(0.5);
  // About a quarter of its range, as a ballistic arc is.
  assert.ok(top > laid.km * APOGEE_SHARE["silo missile"] * 0.8 && top < laid.km * APOGEE_SHARE["silo missile"] * 1.2, `${Math.round(top)} km up over ${Math.round(laid.km)} km`);
  assert.ok(missile.height(0.25) < top && missile.height(0.75) < top && missile.height(0.25) > 0);
  // A conventional missile flies far lower than a ballistic one.
  assert.ok(plan({ weapon: "missile strike" }).units[0].height(0.5) < top * 0.5);
  // It starts where it is launched and ends on what it hits.
  assert.ok(rangeKm(missile.way(0), MOSCOW) < 1 && rangeKm(missile.way(1), LONDON) < 1);
  // In flight: a head, a trail behind it that climbs with it, and the fire of its launch at first.
  const early = seen(laid, missile.flight * 0.03);
  assert.equal(early.glows.length, 1);
  assert.equal(early.flashes.length, 1, "the fire of its launch");
  const mid = seen(laid, missile.flight * 0.5);
  assert.equal(mid.glows.length, 1);
  assert.ok(Math.abs(mid.glows[0].at[2] - top) < 1e-6, "the head is at the top of its arc half way");
  assert.equal(mid.flashes.length, 0);
  const trail = mid.items.ribbons.at(-1);
  assert.equal(trail.points.length, 15);
  assert.ok(trail.points.every((point) => point[2] > 0), "its trail is in the air");
  assert.ok(trail.from === 0 && trail.to > 0.9, "and fades behind it");
  assert.equal(mid.items.discs.length, 0, "nothing has been hit yet");
});

test("on a globe the arc is in the air with its shadow under it; on a flat map it is bowed across the map instead", () => {
  const globe = plan();
  const flat = planStrike(strike(), { from: MOSCOW, to: LONDON, flat: true });
  assert.equal(flat.flat, true);
  // The globe's way is the shortest one; the flat map's bows to the north of it.
  const straight = globe.units[0].way(0.5);
  const bowed = flat.units[0].way(0.5);
  assert.ok(bowed[1] > straight[1] + 1.5, `bowed to ${bowed[1].toFixed(2)} N from ${straight[1].toFixed(2)} N`);
  assert.ok(rangeKm(flat.units[0].way(0), MOSCOW) < 1 && rangeKm(flat.units[0].way(1), LONDON) < 1, "between the same two places");
  // The other way round it still bows north, as an arc is drawn.
  const back = planStrike(strike(), { from: LONDON, to: MOSCOW, flat: true });
  assert.ok(back.units[0].way(0.5)[1] > straight[1] + 1.5);
  // The globe shows the shadow of the arc on the ground under it; the flat map has none to show.
  // (A missile in flight is its trail and the glow round it.)
  const shadowed = strikeItemsAt(globe, globe.units[0].flight * 0.5).ribbons;
  assert.equal(shadowed.length, 3);
  assert.ok(shadowed[0].points.every((point) => point[2] === 0), "the shadow lies on the ground");
  assert.deepEqual(shadowed[0].points.map(([lng, lat]) => [lng, lat]), shadowed[2].points.map(([lng, lat]) => [lng, lat]), "under the arc itself");
  assert.ok(shadowed[1].width > shadowed[2].width && shadowed[1].to < shadowed[2].to, "the glow is wider and fainter than the trail");
  assert.equal(strikeItemsAt(flat, flat.units[0].flight * 0.5).ribbons.length, 2);
  // Over the top of the world the bow goes the other way: a flat map ends before the pole.
  const polar = planStrike(strike(), { from: [60, 55], to: [-100, 40], flat: true });
  let highest = 0;
  for (let step = 0; step <= 40; step += 1) highest = Math.max(highest, polar.units[0].way(step / 40)[1]);
  assert.ok(highest < 84, `it reaches ${highest.toFixed(1)} N`);
  // A salvo on a flat map is a fan of arcs, all bowed the same way.
  const salvo = planStrike(strike({ count: 8 }), { from: MOSCOW, to: LONDON, flat: true });
  assert.ok(salvo.units.every((unit) => unit.way(0.5)[1] > straight[1] + 1));
  assert.ok(new Set(salvo.units.map((unit) => unit.way(0.5)[1].toFixed(3))).size > 4, "each on a way of its own");
});

test("a way over the date line is one way: its longitudes run on, they do not jump a world", () => {
  for (const flat of [false, true]) {
    const laid = planStrike(strike({ count: 5 }), { from: [140, 36], to: [-122, 38], flat });
    for (const unit of laid.units) {
      let before = unit.way(0)[0];
      assert.ok(Math.abs(before - 140) < 1e-6);
      for (let step = 1; step <= 200; step += 1) {
        const [lng] = unit.way(step / 200);
        assert.ok(Math.abs(lng - before) < 5, `a jump from ${before} to ${lng}`);
        before = lng;
      }
      assert.ok(before > 180, `it ends at ${before}, past the date line`);
    }
  }
});

test("where a nuclear missile comes down: a flash, a fireball, a shock wave that spreads, and a glow that lingers", () => {
  const laid = plan();
  const [missile] = laid.units;
  const at = (after, options) => seen(laid, missile.start + missile.flight + after, options);
  const hit = at(0.1);
  assert.equal(hit.flashes.length, 1, "the flash");
  assert.equal(hit.glows.length, 0, "the missile is no more");
  assert.equal(hit.items.discs.length, 2, "the fireball and the glow under it");
  // (A ring is drawn pale over a wider ring of fire's colour: the pale one is the one counted.)
  const wave = (items) => items.ribbons.filter((ribbon) => ribbon.points.length === 49 && ribbon.colour[2] > 0.5);
  assert.equal(wave(hit.items).length, 1, "the shock wave");
  assert.equal(hit.items.ribbons.filter((ribbon) => ribbon.points.length === 49).length, 2, "with its ring of fire under it");
  // The wave spreads and fades; a second follows it.
  const reach = (ribbon) => rangeKm([ribbon.points[0][0], ribbon.points[0][1]], LONDON);
  const later = at(1.5);
  assert.equal(wave(later.items).length, 2);
  assert.ok(reach(wave(later.items)[0]) > reach(wave(hit.items)[0]) * 2);
  assert.ok(wave(later.items)[0].to < wave(hit.items)[0].to);
  // Everything is centred on what was hit.
  assert.ok(rangeKm(hit.items.discs[0].centre, LONDON) < 1);
  // The glow outlasts the rest, and then it is over.
  const last = at(6.5);
  assert.deepEqual([last.flashes.length, wave(last.items).length, last.items.discs.length], [0, 0, 1]);
  assert.ok(laid.lasts >= missile.start + missile.flight + 7.4);
  // Far out, a blast is drawn no smaller than can be seen: 80 km to a pixel makes the fireball 720 km on the map.
  const near = at(2).items.discs[0].km;
  const far = at(2, { kmPerPixel: 80 }).items.discs[0].km;
  assert.ok(near < 70 && far > 600, `${near} km, and ${far} km from far out`);
  // A conventional missile bursts and is done.
  const small = plan({ weapon: "missile strike" });
  const burst = seen(small, small.units[0].flight + 0.1);
  assert.equal(burst.flashes.length, 1);
  assert.ok(burst.items.discs[0].km < 20);
  assert.ok(small.lasts < small.units[0].flight + 2.5);
});

test("what is shot down bursts in the air where it was, and never reaches the ground", () => {
  const laid = plan({ count: 4, down: 4 });
  assert.equal(laid.hits, false);
  for (const unit of laid.units) {
    assert.ok(unit.down > 0.4 && unit.down < 0.9, `shot down ${unit.down} of the way along`);
    const moment = unit.start + unit.down * unit.flight + 0.1;
    const then = seen(laid, moment);
    const where = unit.way(unit.down);
    const high = unit.height(unit.down);
    assert.ok(high > 50, "well off the ground");
    const flash = then.flashes.find((point) => Math.abs(point.at[0] - where[0]) < 1e-9 && Math.abs(point.at[2] - high) < 1e-9);
    assert.ok(flash, "a flash where it was, at its height");
    assert.ok(then.rings.some((point) => Math.abs(point.at[2] - high) < 1e-9), "and a ring opening round it");
  }
  // None of them is ever a blast on the ground.
  for (let seconds = 0; seconds <= laid.lasts; seconds += 0.2) assert.equal(strikeItemsAt(laid, seconds).discs.length, 0);
  // Some shot down: those burst in the air, the rest arrive.
  const some = plan({ count: 4, down: 2 });
  assert.equal(some.hits, true);
  let blasts = 0;
  for (let seconds = 0; seconds <= some.lasts; seconds += 0.1) blasts = Math.max(blasts, strikeItemsAt(some, seconds).discs.length);
  assert.ok(blasts >= 2 && blasts <= 4, `${blasts} discs at the most, for the two that arrive`);
  // Aircraft too: one shot down bursts at the height it flew, and drops nothing.
  const raid = plan({ weapon: "bombing run", count: 3, down: 3 });
  const lostOne = raid.units[0];
  const fell = seen(raid, lostOne.start + lostOne.down * lostOne.flight + 0.05);
  assert.ok(fell.flashes.some((point) => point.at[2] === AIRCRAFT_HEIGHT_KM));
  for (let seconds = 0; seconds <= raid.lasts; seconds += 0.2) assert.equal(strikeItemsAt(raid, seconds).discs.length, 0);
});

// "There should also be missile and bomber interception (the missile or plane
// blows up in the air during the animation if it's meant to be intercepted)."
test("one that is intercepted is met in the air by what was sent up at it, blows up there, and falls in pieces", () => {
  const laid = plan({ count: 3, down: 3 });
  const tagged = (items, what) => [...items.points, ...items.ribbons].filter((item) => item.what === what);
  for (const unit of laid.units) {
    const met = [...unit.way(unit.down), unit.height(unit.down)];
    const when = unit.start + unit.down * unit.flight;
    // What brings it down leaves the ground on the defenders' side of it: nearer the target than the place they meet.
    assert.ok(unit.interceptor.seconds >= 0.8 && unit.interceptor.seconds <= 1.5);
    assert.ok(rangeKm(unit.interceptor.from, LONDON) < rangeKm(met, LONDON), "from the target's side");
    assert.ok(rangeKm(unit.interceptor.from, met) <= 1400 + 40, `${Math.round(rangeKm(unit.interceptor.from, met))} km to climb`);
    // It climbs, and it is where the missile is as they meet.
    const [fromLng, fromLat] = unit.interceptor.from;
    const heights = [0.9, 0.6, 0.3, 0.02].map((left) => {
      const gone = 1 - left;
      const heads = strikeItemsAt(laid, when - unit.interceptor.seconds * left).points.filter((point) => point.what === "interceptor" && point.size === INTERCEPTOR_HEAD_PX);
      // (Others of the salvo are in the air too: this one's is on the straight way from where it left to where they meet.)
      const own = heads.find((point) => Math.abs(point.at[0] - (fromLng + (met[0] - fromLng) * gone)) < 1e-6 && Math.abs(point.at[1] - (fromLat + (met[1] - fromLat) * gone)) < 1e-6);
      assert.ok(own, `its head, ${Math.round(gone * 100)}% of the way up`);
      return own.at[2];
    });
    assert.ok(heights[0] > 0 && heights[0] < heights[1] && heights[1] < heights[2] && heights[2] < heights[3], `it climbs: ${heights.map(Math.round)}`);
    assert.ok(Math.abs(heights[3] - met[2]) < met[2] * 0.03, "to the height the missile is at");
    // The missile is still flying a moment before they meet, and gone a moment after: nothing of it goes on.
    const head = (seconds) => strikeItemsAt(laid, seconds).points.filter((point) => point.shape === 0 && point.size === 9 && !point.what);
    assert.ok(head(when - 0.05).some((point) => Math.abs(point.at[2] - unit.height(unit.down - 0.05 / unit.flight)) < 1));
    // It blows up where they met: a flash and a ring there, larger than a bomb's, and the smoke of it afterwards.
    const blast = seen(laid, when + 0.3);
    const flash = blast.flashes.find((point) => Math.abs(point.at[0] - met[0]) < 1e-9 && Math.abs(point.at[2] - met[2]) < 1e-9);
    assert.ok(flash && flash.size >= 60, `a flash of ${flash?.size} px`);
    assert.ok(blast.rings.some((point) => Math.abs(point.at[2] - met[2]) < 1e-9 && point.size > 30));
    assert.ok(tagged(strikeItemsAt(laid, when + 1.6), "smoke").some((point) => Math.abs(point.at[2] - met[2]) < 1e-9));
    // And what is left of it falls: five pieces, each lower than the last time it was looked at, down to the ground.
    const pieces = (seconds) => strikeItemsAt(laid, seconds).points.filter((point) => point.what === "debris").map((point) => ({ point, far: Math.hypot(point.at[0] - met[0], point.at[1] - met[1]) })).sort((a, b) => a.far - b.far).slice(0, 5).map((entry) => entry.point);
    const early = pieces(when + 0.4);
    const late = pieces(when + 1.7);
    assert.equal(early.length, 5);
    assert.ok(early.every((point) => point.at[2] < met[2] && point.at[2] > met[2] * 0.9), "they have only begun to fall");
    assert.ok(late.every((point) => point.at[2] < met[2] * 0.25), "and are nearly down");
    assert.ok(strikeItemsAt(laid, when + 0.8).ribbons.some((ribbon) => ribbon.what === "debris"), "each trailing smoke");
  }
  // Before what is sent up has left the ground nothing of it is seen, and once it has, it is.
  const solo = plan({ count: 1, down: 1 });
  const [only] = solo.units;
  const meets = only.start + only.down * only.flight;
  assert.equal(tagged(strikeItemsAt(solo, meets - only.interceptor.seconds - 0.2), "interceptor").length, 0);
  assert.ok(tagged(strikeItemsAt(solo, meets - only.interceptor.seconds * 0.5), "interceptor").length >= 2, "its head and its trail");
  // Nothing of a strike that was all shot down reaches the ground, and it is played until the last piece is down.
  for (let seconds = 0; seconds <= laid.lasts; seconds += 0.1) assert.equal(strikeItemsAt(laid, seconds).discs.length, 0);
  const lastMet = Math.max(...laid.units.map((unit) => unit.start + unit.down * unit.flight));
  assert.ok(strikeLasts(laid) >= lastMet + 1.9, `played ${strikeLasts(laid)} s, the last met at ${lastMet}`);
  // A strike nothing of which was shot down has no interceptor in it at all.
  const clean = plan({ count: 3 });
  assert.ok(clean.units.every((unit) => unit.interceptor === null && unit.down === null));
  for (let seconds = 0; seconds <= clean.lasts; seconds += 0.25) assert.equal(strikeItemsAt(clean, seconds).points.filter((point) => point.what).length, 0);
  // Some shot down: an interceptor for each of those, and the others arrive and burst as ever.
  const some = plan({ weapon: "missile strike", count: 6, down: 2 }, { from: MOSCOW, to: KYIV });
  assert.equal(some.units.filter((unit) => unit.interceptor).length, 2);
  assert.equal(some.hits, true);
  // The same strike is the same interception every time it is played.
  assert.deepEqual(strikeItemsAt(plan({ count: 3, down: 3 }), 2.4), strikeItemsAt(laid, 2.4));

  // An aircraft too: it is met, blows up, and its wreck goes down turning with the pieces, dropping no bomb.
  const raid = plan({ weapon: "bombing run", count: 4, down: 4 }, { from: MOSCOW, to: KYIV });
  const lost = raid.units[0];
  const fell = lost.start + lost.down * lost.flight;
  assert.ok(lost.interceptor && rangeKm(lost.interceptor.from, KYIV) < 40, "sent up from round what it came to bomb");
  assert.ok(strikeItemsAt(raid, fell - lost.interceptor.seconds * 0.5).points.some((point) => point.what === "interceptor"));
  const wreck = (seconds) => strikeItemsAt(raid, seconds).points.filter((point) => point.what === "wreck").sort((a, b) => Math.hypot(a.at[0] - lost.way(lost.down)[0], a.at[1] - lost.way(lost.down)[1]) - Math.hypot(b.at[0] - lost.way(lost.down)[0], b.at[1] - lost.way(lost.down)[1]))[0];
  const [first, second] = [wreck(fell + 0.3), wreck(fell + 1.5)];
  assert.ok(first && second && first.shape === 1 && second.at[2] < first.at[2] && first.at[2] < AIRCRAFT_HEIGHT_KM, "the wreck falls");
  assert.notDeepEqual([first.toward[0] - first.at[0], first.toward[1] - first.at[1]].map((value) => Math.sign(value)), [second.toward[0] - second.at[0], second.toward[1] - second.at[1]].map((value) => Math.sign(value)), "turning as it goes");
  for (let seconds = 0; seconds <= raid.lasts; seconds += 0.2) assert.equal(strikeItemsAt(raid, seconds).discs.length, 0);
  // The layer draws it all as it draws anything else of a strike.
  const { ribbons, points } = buildStrikeVertices(strikeItemsAt(raid, fell + 0.4));
  assert.ok(ribbons.length % 12 === 0 && points.length % 12 === 0 && points.length > 0 && ![...ribbons, ...points].some((value) => !Number.isFinite(value)));
});

test("aircraft fly above the ground in formation, cast their shadows, drop their bombs and fly on", () => {
  const raid = plan({ weapon: "bombing run", count: 12 }, { from: MOSCOW, to: KYIV });
  assert.deepEqual([raid.aircraft, raid.nuclear, raid.shown], [true, false, 12]);
  // Rows of five abreast, each row behind the one before: no two are ever in the same place.
  assert.equal(new Set(raid.units.map((unit) => unit.way(0.5).map((value) => value.toFixed(4)).join())).size, 7, "five ways abreast, and the last row's two between them");
  assert.equal(new Set(raid.units.map((unit) => `${unit.start.toFixed(3)}|${unit.way(0.5).map((value) => value.toFixed(4)).join()}`)).size, 12);
  // On the ground where they take off, then up, and up they stay.
  const [lead] = raid.units;
  assert.equal(lead.height(0), 0);
  assert.equal(lead.height(0.5), AIRCRAFT_HEIGHT_KM);
  assert.equal(lead.height(1.1), AIRCRAFT_HEIGHT_KM);
  const mid = seen(raid, 4);
  assert.equal(mid.aircraft.length, 12);
  assert.equal(new Set(mid.aircraft.map((point) => point.at.map((value) => value.toFixed(4)).join())).size, 12);
  assert.ok(mid.aircraft.every((point) => point.at[2] === AIRCRAFT_HEIGHT_KM && point.toward), "each above the ground, turned the way it flies");
  // A shadow for each, on the ground, a little way off to one side.
  assert.equal(mid.shadows.length, 12);
  const off = rangeKm(mid.shadows[0].at, mid.aircraft[0].at);
  assert.ok(off > 40 && off < 60, `its shadow lies ${off.toFixed(1)} km off`);
  // (Never farther than looks right where the map is close in: 14 pixels of it.)
  const close = seen(raid, 4, { kmPerPixel: 0.5 });
  assert.ok(Math.abs(rangeKm(close.shadows[0].at, close.aircraft[0].at) - 7) < 0.1);
  // Seen from far out they keep far enough apart to be told from one another: 21 pixels of the map.
  const far = planStrike(strike({ weapon: "bombing run", count: 12 }), { from: MOSCOW, to: KYIV, kmPerPixel: 4 });
  const abreast = seen(far, 4, { kmPerPixel: 4 }).aircraft;
  const apart = rangeKm(abreast[0].at, abreast[1].at);
  assert.ok(Math.abs(apart - 84) < 6, `${apart.toFixed(1)} km apart, 21 pixels at 4 km a pixel`);
  assert.equal(abreast[0].size, 17);
  // But a formation is never wider than half its own flight: farther out still, they are drawn smaller instead.
  const tiny = planStrike(strike({ weapon: "bombing run", count: 12 }), { from: MOSCOW, to: KYIV, kmPerPixel: 12 });
  assert.ok(Math.abs(tiny.gapKm - rangeKm(MOSCOW, KYIV) / 8) < 1e-6);
  const small = seen(tiny, 4, { kmPerPixel: 12 }).aircraft[0].size;
  assert.ok(small >= 8 && small < 17, `drawn ${small} pixels across`);
  // Their contrails are in the air.
  assert.ok(mid.items.ribbons.every((ribbon) => ribbon.points.at(-1)[2] === AIRCRAFT_HEIGHT_KM));
  // As they come over: bombs fall from where the aircraft are to the ground, then burst there.
  const last = raid.units.reduce((latest, unit) => Math.max(latest, unit.start), 0);
  let falling = 0;
  let bursts = 0;
  let firstBurst = Infinity;
  for (let seconds = 0; seconds <= raid.lasts; seconds += 0.05) {
    const now = seen(raid, seconds);
    falling = Math.max(falling, now.glows.length);
    bursts = Math.max(bursts, now.items.discs.length);
    if (now.items.discs.length > 0) firstBurst = Math.min(firstBurst, seconds);
  }
  assert.ok(falling >= 6, `${falling} bombs seen falling at once`);
  assert.ok(bursts >= 12, `${bursts} bursts at once`);
  assert.ok(firstBurst > lead.flight * 0.9, "nothing bursts before they are there");
  // A bomb in the air is between its aircraft's height and the ground.
  const dropping = seen(raid, lead.start + lead.flight * 0.94);
  assert.ok(dropping.glows.some((point) => point.at[2] > 0 && point.at[2] < AIRCRAFT_HEIGHT_KM));
  // Every burst is round what was bombed.
  const struck = seen(raid, last + lead.flight * 1.02).items.discs;
  assert.ok(struck.length > 0 && struck.every((disc) => rangeKm(disc.centre, KYIV) < 60));
  // And they fly on past it, fading from sight.
  const gone = seen(raid, lead.start + lead.flight * 1.12);
  assert.ok(gone.aircraft.some((point) => point.alpha < 1 && point.alpha > 0));
  assert.ok(rangeKm(lead.way(1.15), MOSCOW) > rangeKm(KYIV, MOSCOW));
});

test("a bomber with a nuclear bomb lets one go, and it is one blast", () => {
  const laid = plan({ weapon: "nuclear bomber", count: 3 }, { from: LONDON, to: MOSCOW });
  assert.deepEqual([laid.aircraft, laid.nuclear], [true, true]);
  // The first of them to get there carries it.
  const first = laid.units.reduce((best, unit) => (unit.start < best.start ? unit : best));
  assert.equal(laid.bomber, first.index);
  // It falls from the aircraft, and where it lands there is one fireball (with its glow), not three.
  const fallingAt = first.start + first.flight * 0.9 + 0.4;
  const dropping = seen(laid, fallingAt);
  assert.equal(dropping.glows.length, 1);
  assert.ok(dropping.glows[0].at[2] > 0 && dropping.glows[0].at[2] < AIRCRAFT_HEIGHT_KM);
  assert.equal(dropping.items.discs.length, 0);
  let most = 0;
  for (let seconds = 0; seconds <= laid.lasts; seconds += 0.1) most = Math.max(most, strikeItemsAt(laid, seconds).discs.length);
  assert.equal(most, 2);
  const blast = seen(laid, first.start + first.flight * 0.9 + 0.9 + 0.2);
  assert.ok(rangeKm(blast.items.discs[0].centre, MOSCOW) < 1);
  // Shot down, the one that carried it lets nothing go: the next to arrive does.
  const one = plan({ weapon: "nuclear bomber", count: 1, down: 1 });
  assert.deepEqual([one.bomber, one.hits], [-1, false]);
  for (let seconds = 0; seconds <= one.lasts; seconds += 0.2) assert.equal(strikeItemsAt(one, seconds).discs.length, 0);
});

test("a submarine's missile breaks the water it leaves", () => {
  const laid = plan({ weapon: "submarine missile" }, { from: [-40, 45], to: WASHINGTON });
  const start = seen(laid, laid.units[0].flight * 0.05);
  assert.equal(start.rings.length, 1);
  assert.ok(rangeKm(start.rings[0].at, [-40, 45]) < 1);
  assert.equal(seen(plan(), plan().units[0].flight * 0.05).rings.length, 0, "a silo's does not");
});

test("the layer's vertices: twelve numbers each, heights in metres, a ribbon two triangles a stretch", () => {
  const ring = ringOf(LONDON, 100, 3);
  assert.equal(ring.length, 49);
  assert.ok(ring.every((point) => Math.abs(rangeKm([point[0], point[1]], LONDON) - 100) < 0.5 && point[2] === 3));
  assert.deepEqual(ring[0].slice(0, 2).map((value) => value.toFixed(6)), ring[48].slice(0, 2).map((value) => value.toFixed(6)), "it closes");
  const items = {
    ribbons: [{ points: [[0, 0, 10], [10, 0, 20], [20, 0, 30]], width: 2.5, colour: [1, 0.5, 0.25], from: 0, to: 1 }],
    points: [{ at: [10, 20, 5], toward: [11, 20, 5], size: 17, shape: 1, colour: [0.9, 0.9, 0.9], alpha: 0.5 }, { at: [0, 0, 0], size: 9, shape: 0, colour: [1, 1, 1], alpha: 1 }],
    discs: [{ centre: [0, 0], km: 50, colour: [1, 0.7, 0.2], alpha: 0.8, rim: ringOf([0, 0], 50, 1) }],
  };
  const { ribbons, points } = buildStrikeVertices(items);
  // Two stretches of six vertices, then the disc: three for each of its 48 slices.
  assert.equal(ribbons.length, (2 * 6 + 48 * 3) * 12);
  assert.equal(points.length, 2 * 12);
  // The first vertex: the map's own flat coordinates (0 to 1), its height in metres, its neighbour, its side and width, its colour.
  assert.deepEqual(Array.from(ribbons.slice(0, 12)).map((value) => Number(value.toFixed(4))), [0.5, 0.5, 10000, 0.5278, 0.5, 20000, 1, 2.5, 1, 0.5, 0.25, 0]);
  // A ribbon fades along its length: the last vertex of its last stretch is at its end.
  assert.equal(ribbons[(2 * 6 - 1) * 12 + 11], 1);
  // A point: where it is, what it faces, its shape and size.
  assert.deepEqual(Array.from(points.slice(0, 12)).map((value) => Number(value.toFixed(4))), [0.5278, 0.4433, 5000, 0.5306, 0.4433, 5000, 1, 17, 0.9, 0.9, 0.9, 0.5]);
  // One with nowhere to face faces itself.
  assert.deepEqual(Array.from(points.slice(12, 18)), [0.5, 0.5, 0, 0.5, 0.5, 0]);
  // A longitude past the date line stays past it: the way is one way.
  assert.ok(buildStrikeVertices({ points: [{ at: [200, 0, 0], size: 1, shape: 0, colour: [1, 1, 1], alpha: 1 }] }).points[0] > 1);
  assert.deepEqual([buildStrikeVertices(null).ribbons.length, buildStrikeVertices({}).points.length], [0, 0]);
});

test("a flat map that repeats is drawn the strike on every copy of the world in view", () => {
  // Looking at one world: it, and one to each side for a way that runs over its edge.
  assert.deepEqual(worldCopies({ west: -120, east: 60 }), [-1, 0, 1]);
  // Far out, three worlds in view.
  assert.deepEqual(worldCopies({ west: -400, east: 400 }), [-2, -1, 0, 1, 2]);
  // The camera has gone round to the next world.
  assert.deepEqual(worldCopies({ west: 300, east: 420 }), [0, 1, 2]);
  // A globe is one world, as is a map that does not repeat, and a view that cannot be read.
  assert.deepEqual(worldCopies({ west: -120, east: 60, globe: true }), [0]);
  assert.deepEqual(worldCopies({ west: -120, east: 60, repeats: false }), [0]);
  assert.deepEqual(worldCopies({}), [0]);
  assert.equal(worldCopies({ west: -5000, east: 5000 }).length, WORLD_COPIES_MOST);
  const layer = read("./strikeCustomLayer.js");
  assert.match(layer, /projectTileWithElevation\(a_pos \+ copy, a_height \* u_lift\)/);
  assert.match(layer, /renderingMode: "2d"/);
  // Lifted on the globe only.
  assert.match(layer, /const lift = globeness > 0\.999 \? 1 : 0;/);
});

test("a place the turn could not find is looked for among the places the map knows by name", () => {
  const entries = [
    { source: "city", aliases: ["brod"], lng: 51, lat: 45, weight: 60 },
    { source: "polity", aliases: ["brod", "republic of brod"], lng: 55, lat: 40, weight: 100 },
    { source: "polity", aliases: ["aland"], lng: 3, lat: 46, weight: 100 },
    { source: "marker", aliases: ["silo north"], lng: 5, lat: 47, weight: 30 },
    { source: "city", aliases: ["ghost"], lng: Number.NaN, lat: 4, weight: 9 },
  ];
  // Of the kind it was written with; with no kind, the weightier of that name.
  assert.deepEqual(findPlaceEntry(entries, "city: Brod"), [51, 45]);
  assert.deepEqual(findPlaceEntry(entries, "country: Brod"), [55, 40]);
  assert.deepEqual(findPlaceEntry(entries, "Brod"), [55, 40]);
  assert.deepEqual(findPlaceEntry(entries, "structure: Silo  NORTH"), [5, 47]);
  assert.equal(findPlaceEntry(entries, "city: Atlantis"), null);
  assert.equal(findPlaceEntry(entries, "Ghost"), null);
  assert.equal(findPlaceEntry(null, "Brod"), null);
  // What the strike already carries is taken as it is.
  assert.deepEqual(strikeEnds({ owner: "Aland", from: { name: "x", lng: 1, lat: 2 }, to: { name: "y", lng: 3, lat: 4 } }, entries), { from: [1, 2], to: [3, 4] });
  // A named place is found; one launched from nowhere known sets off from its owner's country.
  assert.deepEqual(strikeEnds({ owner: "Aland", from: { name: "structure: Silo North", lng: null, lat: null }, to: { name: "city: Brod", lng: null, lat: null } }, entries), { from: [5, 47], to: [51, 45] });
  assert.deepEqual(strikeEnds({ owner: "Aland", from: null, to: { name: "city: Brod", lng: null, lat: null } }, entries), { from: [3, 46], to: [51, 45] });
  assert.deepEqual(strikeEnds({ owner: "Carpathia", from: null, to: { name: "city: Atlantis" } }, entries), { from: null, to: null });
});

test("who asks the map to play a strike: an event coming into view, or a card that wants it again", () => {
  forgetStrikeRequests();
  assert.equal(getStrikeRequest(), null);
  let heard = 0;
  const stop = subscribeStrikeRequests(() => {
    heard += 1;
  });
  showStrikesOfEvent("e1");
  assert.deepEqual([getStrikeRequest().eventId, getStrikeRequest().ids, getStrikeRequest().again], ["e1", null, false]);
  const first = getStrikeRequest().serial;
  // The same event again is asked again: the map decides whether it has only just played it.
  showStrikesOfEvent("e1");
  assert.ok(getStrikeRequest().serial > first);
  replayStrikes({ eventId: "e2" });
  assert.deepEqual([getStrikeRequest().eventId, getStrikeRequest().again], ["e2", true]);
  replayStrikes({ ids: ["s1", " ", "s2"] });
  assert.deepEqual(getStrikeRequest().ids, ["s1", "s2"]);
  assert.equal(heard, 4);
  // Nothing asked is nothing heard.
  showStrikesOfEvent("");
  replayStrikes({});
  replayStrikes({ ids: [] });
  assert.equal(heard, 4);
  stop();
  showStrikesOfEvent("e3");
  assert.equal(heard, 4);
  forgetStrikeRequests();
});

test("the strikes are wired to the map and to the Events panel", () => {
  // Above everything else the map draws, under only the interface's glass, which blurs them too.
  assert.equal(STRIKE_LAYER_ID, "strikes-flight");
  assert.equal(MAP_LAYER_ORDER.at(-2), STRIKE_LAYER_ID);
  assert.ok(MAP_LAYER_ORDER.indexOf(STRIKE_LAYER_ID) > MAP_LAYER_ORDER.indexOf("units-name"));
  assert.match(read("./MapScene.jsx"), /<TransportLayers \/>\s*<StrikeLayers \/>/);
  const layers = read("./StrikeLayers.jsx");
  // The world's strikes, played when a turn lands (not what a game already held), and when asked.
  assert.match(layers, /useRuntimeState\("world", selectStrikes\)/);
  assert.match(layers, /const fresh = strikes\.filter\(\(strike\) => !before\.has\(strike\.id\)\);/);
  assert.match(layers, /subscribeStrikeRequests\(/);
  // Laid out for the map it is on, and never played for someone who asked for no motion.
  assert.match(layers, /planTurnStrikes\(list, endsOf, \{ flat, kmPerPixel, between: BETWEEN \}\)/);
  assert.match(layers, /reduceMotionEnabled\(\)/);
  // Its layer is put back after a change of style, in its place in the order.
  assert.match(layers, /map\.on\("styledata", put\)/);
  assert.match(layers, /enforceMapLayerOrder\(map\)/);
  assert.match(layers, /window\.__OH_STRIKES__ = probe/);
  // The Events panel: an event coming into view plays what it tells of, and its card can play it again.
  const panel = read("../GameUI/time.jsx");
  assert.match(panel, /if \(activeVisibleEventId\) showStrikesOfEvent\(activeVisibleEventId\);/);
  assert.match(panel, /eventStrikes: \(event\) => strikesOfEvent\(worldStrikes, event\?\.id\)/);
  assert.match(panel, /replayStrikes\(\{ eventId: event\?\.id \}\)/);
  assert.match(panel, /\{struck && <StrikePill onWatch=\{\(\) => lookups\?\.watchStrikes\?\.\(event\)\} \/>\}/);
  assert.match(panel, /Watch it on the map/);
  // A place a distance from another is that far from it.
  assert.ok(Math.abs(rangeKm(placeFrom(LONDON, 77, 500), LONDON) - 500) < 0.5);
});

test("an orbital beam gathers high over the side it was fired from, comes down onto the place, burns it and leaves a scorch", () => {
  const laid = plan({ weapon: "orbital beam" }, { from: MOSCOW, to: KYIV });
  assert.deepEqual([laid.beam, laid.nuclear, laid.aircraft, laid.shown, laid.down, laid.hits], [true, false, false, 1, 0, true]);
  const [one] = laid.units;
  // It comes down straight onto the place, from high up and from the side it was fired from.
  assert.ok(rangeKm(one.way(1), KYIV) < 0.5);
  assert.equal(one.height(0), BEAM.orbitKm);
  assert.equal(one.height(1), 0);
  assert.ok(rangeKm(one.way(0), MOSCOW) < rangeKm(KYIV, MOSCOW), "from Moscow's side");
  assert.ok(Math.abs(rangeKm(one.way(0), KYIV) - BEAM.slantKm) < 2);
  const beams = (seconds) => strikeItemsAt(laid, seconds).ribbons.filter((ribbon) => ribbon.what === "beam");
  // While it gathers: only a faint line where it will come down, and nothing burns.
  const gathering = strikeItemsAt(laid, BEAM.gathers * 0.5);
  assert.equal(gathering.discs.length, 0);
  assert.ok(beams(BEAM.gathers * 0.5).every((ribbon) => ribbon.width <= 1 && ribbon.to < 0.4));
  // Held: a wide glow and a white core reach the ground, and a fire burns under it.
  const heldAt = BEAM.gathers + BEAM.drops + BEAM.holds * 0.5;
  const held = beams(heldAt);
  assert.ok(held.some((ribbon) => ribbon.width >= BEAM.glowPx * 0.85) && held.some((ribbon) => ribbon.width === BEAM.corePx));
  const core = held.find((ribbon) => ribbon.width === BEAM.corePx);
  assert.equal(core.points.at(-1)[2], 0);
  assert.ok(strikeItemsAt(laid, heldAt).discs.length >= 2);
  // Gone: no beam, but the scorch still glows; and then nothing at all.
  const after = BEAM.gathers + BEAM.drops + BEAM.holds + BEAM.fades + 1;
  assert.equal(beams(after).filter((ribbon) => ribbon.width === BEAM.corePx).length, 0);
  assert.ok(strikeItemsAt(laid, after).discs.length >= 1);
  assert.equal(laid.lasts, BEAM.gathers + BEAM.drops + BEAM.holds + BEAM.fades + BEAM.scorchFor);
  assert.deepEqual(strikeItemsAt(laid, laid.lasts + 0.1), { ribbons: [], points: [], discs: [] });
  // On a globe it comes from orbit; on a flat map from the side, at the height of the ground.
  const flat = planStrike(strike({ weapon: "orbital beam" }), { from: MOSCOW, to: KYIV, flat: true });
  assert.equal(flat.units[0].height(0), 0);
  // Seen from far out, it still comes from far enough to the side to be seen as a beam.
  const far = planStrike(strike({ weapon: "orbital beam" }), { from: MOSCOW, to: KYIV, kmPerPixel: 8 });
  assert.ok(rangeKm(far.units[0].way(0), KYIV) > BEAM.slantKm * 2);
  // Fired at where it is fired from (a test range), it still comes down.
  const home = planStrike(strike({ weapon: "orbital beam" }), { from: KYIV, to: KYIV });
  assert.ok(rangeKm(home.units[0].way(1), KYIV) < 0.5 && home.hits);
});

test("a strike of many beams is a few, one after another, and one deflected stops on a shield above the place", () => {
  const many = plan({ weapon: "orbital beam", count: 40 }, { from: MOSCOW, to: KYIV });
  assert.equal(many.shown, BEAMS_SHOWN_MOST);
  assert.ok(many.units.every((unit, index) => unit.start === index * BEAM.gap));
  assert.ok(many.units.every((unit) => rangeKm(unit.way(1), KYIV) <= BEAM.spreadKm + 0.5));
  const stopped = plan({ weapon: "orbital beam", count: 2, down: 2 }, { from: MOSCOW, to: KYIV });
  assert.equal(stopped.hits, false);
  for (let seconds = 0; seconds <= stopped.lasts; seconds += 0.1) {
    const items = strikeItemsAt(stopped, seconds);
    // Nothing under it burns, and the beam never reaches the ground.
    assert.equal(items.discs.length, 0);
    for (const ribbon of items.ribbons.filter((entry) => entry.what === "beam" && entry.colour !== undefined && entry.points[0][2] > 0)) assert.ok(ribbon.points.at(-1)[2] > 0);
  }
  const unit = stopped.units[0];
  const met = BEAM.gathers + BEAM.drops + 0.3;
  assert.ok(strikeItemsAt(stopped, unit.start + met).points.some((point) => point.what === "shield" && point.shape === 3));
});

test("an emp burst gathers high over the place, flashes, sends rings of charge over the ground and puts its lights out until its power comes back", () => {
  const laid = plan({ weapon: "emp burst" }, { from: MOSCOW, to: KYIV });
  assert.deepEqual([laid.pulse, laid.beam, laid.nuclear, laid.aircraft, laid.shown, laid.down, laid.hits], [true, false, false, false, 1, 0, true]);
  const [one] = laid.units;
  // It bursts over the place itself, high on a globe, and travels nowhere.
  assert.ok(rangeKm(one.way(0), KYIV) < 0.5 && rangeKm(one.way(1), KYIV) < 0.5);
  assert.equal(one.height(0), PULSE.burstKm);
  const lights = (seconds) => strikeItemsAt(laid, seconds).points.filter((point) => point.what === "lights").length;
  // While it gathers: a cold point over the place, every light still on, nothing dark.
  const gathering = strikeItemsAt(laid, PULSE.gathers * 0.5);
  assert.ok(gathering.points.some((point) => point.what === "pulse"));
  assert.equal(gathering.discs.length, 0);
  assert.equal(lights(PULSE.gathers * 0.5), PULSE.lights);
  // Burst: rings of charge on the ground and arcs inside them, and a shadow spreading.
  const burst = strikeItemsAt(laid, PULSE.gathers + PULSE.flash + 0.3);
  assert.ok(burst.ribbons.some((ribbon) => ribbon.what === "pulse"));
  assert.ok(burst.ribbons.some((ribbon) => ribbon.what === "arc"));
  assert.ok(burst.discs.some((disc) => disc.colour[0] < 0.1 && disc.colour[2] < 0.1));
  // Dark: every light is out, the shadow lies over the place, and the rings are gone.
  const darkAt = PULSE.gathers + PULSE.flash + PULSE.darkFor * 0.6;
  assert.equal(lights(darkAt), 0);
  assert.equal(strikeItemsAt(laid, darkAt).discs.length, 2);
  assert.equal(strikeItemsAt(laid, darkAt).ribbons.length, 0);
  // Its power comes back: every light is on again before it is over, and then nothing at all.
  assert.equal(lights(laid.lasts - 0.05), PULSE.lights);
  assert.equal(strikeItemsAt(laid, laid.lasts - 0.05).discs.length, 0);
  assert.deepEqual(strikeItemsAt(laid, laid.lasts + 0.1), { ribbons: [], points: [], discs: [] });
  // The same pulse is the same spectacle every time it is played.
  assert.deepEqual(strikeItemsAt(laid, 1.1), strikeItemsAt(plan({ weapon: "emp burst" }, { from: MOSCOW, to: KYIV }), 1.1));
  // On a flat map it bursts at the height of the ground; fired from where it lands, it still bursts.
  assert.equal(planStrike(strike({ weapon: "emp burst" }), { from: MOSCOW, to: KYIV, flat: true }).units[0].height(0), 0);
  assert.ok(planStrike(strike({ weapon: "emp burst" }), { from: KYIV, to: KYIV }).hits);
});

test("a strike of many pulses is a few, one after another, and one that is stopped breaks on a shield and leaves the lights on", () => {
  const many = plan({ weapon: "emp burst", count: 20 }, { from: MOSCOW, to: KYIV });
  assert.equal(many.shown, PULSES_SHOWN_MOST);
  assert.ok(many.units.every((unit, index) => unit.start === index * PULSE.gap));
  assert.ok(many.units.every((unit) => rangeKm(unit.way(0), KYIV) <= PULSE.spreadKm + 0.5));
  const stopped = plan({ weapon: "emp burst", count: 1, down: 1 }, { from: MOSCOW, to: KYIV });
  assert.equal(stopped.hits, false);
  for (let seconds = 0; seconds <= stopped.lasts; seconds += 0.1) {
    const items = strikeItemsAt(stopped, seconds);
    // Nothing goes dark, no arcs, and every light stays on.
    assert.equal(items.discs.length, 0);
    assert.equal(items.ribbons.filter((ribbon) => ribbon.what === "arc").length, 0);
    assert.equal(items.points.filter((point) => point.what === "lights").length, PULSE.lights);
  }
  assert.ok(strikeItemsAt(stopped, PULSE.gathers + 0.3).points.some((point) => point.what === "shield" && point.shape === 3));
});

test("a chemical, smoke or incendiary missile flies as a missile, pops where it lands and leaves a cloud of its own colour that drifts and thins away", () => {
  const plain = plan({ weapon: "missile strike" }, { from: MOSCOW, to: KYIV });
  const colours = new Set();
  for (const [weapon, kind] of [["chemical missile", "chemical"], ["smoke missile", "smoke"], ["incendiary missile", "incendiary"], ["white phosphorus", "phosphorus"]]) {
    const laid = plan({ weapon }, { from: MOSCOW, to: KYIV });
    assert.deepEqual([laid.cloud, laid.nuclear, laid.aircraft, laid.hits], [kind, false, false, true]);
    // It flies the very way a missile does.
    assert.deepEqual([laid.units[0].start, laid.units[0].flight], [plain.units[0].start, plain.units[0].flight]);
    assert.ok(rangeKm(laid.units[0].way(1), KYIV) < 0.5);
    const lands = laid.units[0].start + laid.units[0].flight;
    // Before it lands: no cloud.
    assert.equal(strikeItemsAt(laid, lands - 0.5).discs.length, 0);
    // Hanging: a cloud of puffs and a heart, of its own colour, drifted downwind of where it landed.
    const hanging = strikeItemsAt(laid, lands + CLOUD.grows + 1.5);
    const cloud = hanging.discs;
    assert.ok(cloud.length >= CLOUD.puffs + 1);
    colours.add(JSON.stringify(cloud[0].colour));
    const later = strikeItemsAt(laid, lands + CLOUD.grows + CLOUD.hangs).discs.at(-1).centre;
    assert.ok(rangeKm(later, KYIV) > rangeKm(cloud.at(-1).centre, KYIV), "it drifts");
    // Only a red one has embers under it.
    assert.equal(hanging.points.some((point) => point.what === "ember"), kind === "incendiary" || kind === "phosphorus");
    // It thins away, and the strike is over when it has.
    assert.equal(laid.lasts, lands + CLOUD_LASTS + (kind === "phosphorus" ? CLOUD.smokeAfter : 0));
    assert.deepEqual(strikeItemsAt(laid, laid.lasts + 0.1), { ribbons: [], points: [], discs: [] });
    // One shot down leaves no cloud.
    const stopped = plan({ weapon, count: 1, down: 1 }, { from: MOSCOW, to: KYIV });
    for (let seconds = 0; seconds <= stopped.lasts; seconds += 0.25) assert.ok(strikeItemsAt(stopped, seconds).points.every((point) => point.what !== "ember"));
    assert.equal(stopped.hits, false);
  }
  // Green, grey, red and white: four different colours.
  assert.equal(colours.size, 4);
  // A plain missile still blasts and leaves no cloud.
  assert.equal(plain.cloud, "");
});

test("white phosphorus bursts in the air over its target and rains burning streamers down onto it", () => {
  const laid = plan({ weapon: "white phosphorus" }, { from: MOSCOW, to: KYIV });
  const lands = laid.units[0].start + laid.units[0].flight;
  const raining = strikeItemsAt(laid, lands + CLOUD.falls * 0.5);
  const streamers = raining.ribbons.filter((ribbon) => ribbon.what === "phosphorus");
  assert.equal(streamers.length, CLOUD.streamers);
  // They start high over it and come down.
  assert.ok(streamers.every((ribbon) => ribbon.points[0][2] === CLOUD.burstKm && ribbon.points.at(-1)[2] < CLOUD.burstKm));
  assert.ok(raining.points.filter((point) => point.what === "phosphorus").length >= CLOUD.streamers);
  // Long after, only its cloud is left.
  assert.equal(strikeItemsAt(laid, lands + CLOUD.grows + CLOUD.hangs).ribbons.length, 0);
});

test("a drone swarm weaves in, circles its target under a turning red mark, then dives on it one by one; those shot down are met by tracer", () => {
  const swarm = plan({ weapon: "drone swarm", count: 1 }, { from: MOSCOW, to: KYIV });
  assert.equal(swarm.swarm, true);
  assert.equal(swarm.shown, SWARM.one);
  assert.equal(swarm.hits, true);
  // Each sets off in a trickle and has a way of its own.
  assert.ok(new Set(swarm.units.map((entry) => entry.start)).size > SWARM.one / 2);
  const arrived = Math.max(...swarm.units.map((entry) => entry.start + entry.flight));
  const circling = strikeItemsAt(swarm, arrived + 0.1);
  assert.ok(circling.ribbons.some((ribbon) => ribbon.what === "lock"), "the target mark turns over it");
  const drones = circling.points.filter((point) => point.what === "drone");
  assert.ok(drones.length > SWARM.one / 2);
  // While they circle they keep about their ring round the target.
  assert.ok(drones.every((point) => rangeKm(point.at, KYIV) < SWARM.ringKm * 2));
  // Then they dive: by the end every one has hit, and the hits come one after another, not all at once.
  const hits = swarm.units.map((entry) => entry.start + entry.flight + entry.circle + SWARM.dives).sort((a, b) => a - b);
  assert.ok(hits.at(-1) - hits[0] > 1);
  assert.equal(strikeItemsAt(swarm, swarm.lasts - 0.1).points.filter((point) => point.what === "drone").length, 0);
  assert.deepEqual(strikeItemsAt(swarm, swarm.lasts + 0.1), { ribbons: [], points: [], discs: [] });
  // Many told: as many drawn, up to the most. Some shot down: tracer and a pop in the air, and they never arrive.
  const many = plan({ weapon: "drone swarm", count: 200, down: 50 }, { from: MOSCOW, to: KYIV });
  assert.equal(many.shown, SWARM.most);
  const lost = many.units.filter((entry) => entry.down !== null);
  assert.equal(lost.length, 10);
  const one = lost[0];
  const met = strikeItemsAt(many, one.start + one.flight * one.down + 0.1);
  assert.ok(met.ribbons.some((ribbon) => ribbon.what === "tracer"));
  assert.ok(met.points.some((point) => point.what === "popped"));
  // All shot down: nothing gets through.
  assert.equal(plan({ weapon: "drone swarm", count: 20, down: 20 }, { from: MOSCOW, to: KYIV }).hits, false);
});

// (The black of its core and its scar.)
const VOID = "[0.01,0.01,0.025]";
test("a gravity bomb flies in high, caves its target in, holds it as a black core, then snaps back in a vast shock wave and leaves a black scar", () => {
  const bomb = plan({ weapon: "gravity bomb" }, { from: MOSCOW, to: KYIV });
  const silo = plan({ weapon: "silo missile" }, { from: MOSCOW, to: KYIV });
  assert.deepEqual([bomb.gravity, bomb.nuclear, bomb.hits], [true, false, true]);
  // It flies the high arc a silo missile does.
  assert.deepEqual([bomb.units[0].flight, bomb.units[0].height(0.5)], [silo.units[0].flight, silo.units[0].height(0.5)]);
  const lands = bomb.units[0].start + bomb.units[0].flight;
  assert.equal(bomb.lasts, lands + GRAVITY_LASTS);
  // Collapsing: rings crush inward, the lights round it are torn in, and its black core grows.
  const early = strikeItemsAt(bomb, lands + 0.6);
  const later = strikeItemsAt(bomb, lands + 1.2);
  assert.ok(early.points.some((point) => point.what === "torn") && early.ribbons.some((ribbon) => ribbon.what === "torn"));
  const nearest = (items) => Math.min(...items.points.filter((point) => point.what === "torn").map((point) => rangeKm(point.at, KYIV)));
  assert.ok(nearest(later) < nearest(early), "the lights are drawn in");
  const darkest = (items) => Math.max(...items.discs.filter((disc) => JSON.stringify(disc.colour) === VOID && disc.alpha > 0.9).map((disc) => disc.km), 0);
  assert.ok(darkest(later) > darkest(early));
  // The snap: a flash, a shock wave that goes far past where it pulled from, and debris flung out.
  const snapped = strikeItemsAt(bomb, lands + GRAVITY_SNAP + 0.5);
  const spread = strikeItemsAt(bomb, lands + GRAVITY_SNAP + 1.5);
  assert.ok(snapped.points.some((point) => point.what === "debris"));
  const widest = Math.max(...spread.ribbons.filter((ribbon) => ribbon.what === "gravity").map((ribbon) => rangeKm(ribbon.points[0], KYIV)));
  assert.ok(widest > GRAVITY.pullKm * 1.5);
  // Its scar stays black after the wave has gone.
  assert.ok(strikeItemsAt(bomb, lands + GRAVITY_SNAP + GRAVITY.waveFor + 0.5).discs.some((disc) => JSON.stringify(disc.colour) === VOID));
  assert.deepEqual(strikeItemsAt(bomb, bomb.lasts + 0.1), { ribbons: [], points: [], discs: [] });
  // One shot down never caves anything in.
  const stopped = plan({ weapon: "gravity bomb", count: 1, down: 1 }, { from: MOSCOW, to: KYIV });
  assert.equal(stopped.hits, false);
  for (let seconds = 0; seconds <= stopped.lasts; seconds += 0.25) assert.ok(strikeItemsAt(stopped, seconds).points.every((point) => point.what !== "torn"));
});

test("a drone strike is one delta-winged drone diving onto its target, or a wave of them hitting one after another; a swarm is of quadcopters", () => {
  const drones = (items) => items.points.filter((point) => point.what === "drone");
  const one = plan({ weapon: "drone strike", count: 1 }, { from: MOSCOW, to: KYIV });
  assert.deepEqual([one.form, one.shown, one.hits], ["single", 1, true]);
  const flying = drones(strikeItemsAt(one, one.units[0].flight * 0.5));
  assert.deepEqual(flying.map((point) => [point.shape, point.size]), [[DRONE_SHAPE.delta, DRONE_PX.single]]);
  // Turned the way it flies, toward its target.
  assert.ok(rangeKm(flying[0].toward, KYIV) < rangeKm(flying[0].at, KYIV));
  // It flies in high and is diving at the last, onto the target itself.
  assert.ok(one.units[0].height(0.5) > 0 || one.flat);
  const end = one.units[0].start + one.units[0].flight;
  assert.equal(drones(strikeItemsAt(one, end + 0.05)).length, 0);
  assert.ok(strikeItemsAt(one, end + 0.2).points.length > 0, "it blasts where it hits");
  // A wave: as many as told up to the most, setting off one after another, hitting one after another.
  const wave = plan({ weapon: "drone strike", count: 6 }, { from: MOSCOW, to: KYIV });
  assert.deepEqual([wave.form, wave.shown], ["wave", 6]);
  const hits = wave.units.map((entry) => entry.start + entry.flight);
  assert.ok(hits.every((hit, index) => index === 0 || hit - hits[index - 1] > DRONE_WAVE.gap * 0.75), "in turn");
  assert.ok(drones(strikeItemsAt(wave, hits[0] - 1.5)).every((point) => point.shape === DRONE_SHAPE.delta && point.size === DRONE_PX.wave));
  assert.equal(plan({ weapon: "drone strike", count: 500 }, { from: MOSCOW, to: KYIV }).shown, DRONE_WAVE.most);
  // One shot down in a wave is met by tracer and never hits.
  const defended = plan({ weapon: "drone strike", count: 6, down: 2 }, { from: MOSCOW, to: KYIV });
  assert.equal(defended.units.filter((entry) => entry.down !== null).length, 2);
  // A swarm is drawn as quadcopters.
  const swarm = plan({ weapon: "drone swarm" }, { from: MOSCOW, to: KYIV });
  assert.equal(swarm.form, "swarm");
  assert.ok(drones(strikeItemsAt(swarm, 2)).every((point) => point.shape === DRONE_SHAPE.quad && point.size === DRONE_PX.swarm));
});

test("a prank bomb flies as a missile and bursts into confetti and streamers where it lands; one shot down does not", () => {
  const prank = plan({ weapon: "prank bomb" }, { from: MOSCOW, to: KYIV });
  const plain = plan({ weapon: "missile strike" }, { from: MOSCOW, to: KYIV });
  assert.deepEqual([prank.prank, prank.nuclear, prank.hits], [true, false, true]);
  assert.deepEqual([prank.units[0].start, prank.units[0].flight], [plain.units[0].start, plain.units[0].flight]);
  const lands = prank.units[0].start + prank.units[0].flight;
  assert.equal(prank.lasts, lands + PRANK.lasts);
  const burst = strikeItemsAt(prank, lands + 1);
  const confetti = burst.points.filter((point) => point.what === "confetti");
  assert.equal(confetti.length, PRANK.pieces);
  assert.ok(new Set(confetti.map((point) => JSON.stringify(point.colour))).size >= 5, "of many colours");
  assert.equal(burst.ribbons.filter((ribbon) => ribbon.what === "streamer").length, PRANK.streamers);
  // It spreads, and it is gone at the end.
  const spread = (seconds) => Math.max(...strikeItemsAt(prank, seconds).points.filter((point) => point.what === "confetti").map((point) => rangeKm(point.at, KYIV)));
  assert.ok(spread(lands + 1.5) > spread(lands + 0.2));
  assert.deepEqual(strikeItemsAt(prank, prank.lasts + 0.1), { ribbons: [], points: [], discs: [] });
  const stopped = plan({ weapon: "prank bomb", count: 1, down: 1 }, { from: MOSCOW, to: KYIV });
  for (let seconds = 0; seconds <= stopped.lasts; seconds += 0.25) assert.ok(strikeItemsAt(stopped, seconds).points.every((point) => point.what !== "confetti"));
});

test("a firework display sends shells up over its place one after another; they burst into falling stars, and a finale bursts together", () => {
  const show = plan({ weapon: "firework display" }, { from: KYIV, to: KYIV });
  assert.equal(show.fireworks, true);
  assert.equal(show.shown, FIREWORKS.one);
  assert.equal(plan({ weapon: "firework display", count: 100 }, { from: KYIV, to: KYIV }).shown, FIREWORKS.most);
  const starts = show.shells.map((shell) => shell.start);
  // The finale: the last few go up close together, after a pause.
  const together = Math.min(FIREWORKS.finale, Math.floor(show.shown / 3));
  const finale = show.shells.slice(-together).map((shell) => shell.start);
  assert.ok(finale.at(-1) - finale[0] < 1);
  assert.ok(starts.slice(0, -together).every((start) => start < finale[0]));
  // A shell going up, then bursting into stars, over the place.
  const first = show.shells[0];
  const rising = strikeItemsAt(show, first.start + FIREWORKS.rises / 2);
  assert.ok(rising.points.some((point) => point.what === "shell"));
  const burst = strikeItemsAt(show, first.start + FIREWORKS.rises + 0.6);
  const stars = burst.points.filter((point) => point.what === "star");
  assert.ok(stars.length >= FIREWORKS.stars);
  assert.ok(stars.every((point) => rangeKm(point.at, KYIV) < 200));
  // Kinds: round, ring and willow all appear in a show of the most.
  const big = plan({ weapon: "firework display", count: 30 }, { from: KYIV, to: KYIV });
  assert.deepEqual(new Set(big.shells.map((shell) => shell.kind)), new Set(["round", "ring", "willow"]));
  assert.deepEqual(strikeItemsAt(show, show.lasts + 0.1), { ribbons: [], points: [], discs: [] });
});

test("a rocket launch lights at its pad in smoke, climbs on its flame leaning east, drops its first stage and is gone", () => {
  const launch = plan({ weapon: "rocket launch" }, { from: KYIV, to: KYIV });
  assert.equal(launch.launch, true);
  assert.equal(launch.shown, 1);
  assert.equal(plan({ weapon: "rocket launch", count: 9 }, { from: KYIV, to: KYIV }).shown, LAUNCH.most);
  const two = plan({ weapon: "rocket launch", count: 2 }, { from: KYIV, to: KYIV });
  assert.ok(two.units[1].start >= LAUNCH.gap, "the next goes up a while after the last");
  // Lighting: a flash at the pad and smoke round it; no rocket off the ground yet.
  const lighting = strikeItemsAt(launch, LAUNCH.lights / 2);
  assert.ok(lighting.points.some((point) => point.what === "launch"));
  assert.ok(lighting.discs.length > 0);
  assert.equal(lighting.points.some((point) => point.what === "rocket"), false);
  // Climbing: the rocket and its flame, higher later, with its trail of exhaust; on a globe, up.
  const early = strikeItemsAt(launch, LAUNCH.lights + 1);
  const later = strikeItemsAt(launch, LAUNCH.lights + 4);
  const heightOf = (items) => items.points.find((point) => point.what === "rocket").at[2];
  assert.ok(heightOf(later) > heightOf(early) && heightOf(early) > 0);
  assert.ok(later.points.some((point) => point.what === "flame"));
  assert.ok(later.ribbons.some((ribbon) => ribbon.what === "exhaust"));
  // Leaning east as it climbs.
  const rocket = later.points.find((point) => point.what === "rocket").at;
  assert.ok(rocket[0] > KYIV[0]);
  // Its first stage falls away high up.
  const staged = strikeItemsAt(launch, LAUNCH.lights + LAUNCH.climbs * LAUNCH.staging + 0.1);
  assert.ok(staged.points.some((point) => point.what === "staging"));
  // On a flat map, up leans north.
  const flat = plan({ weapon: "rocket launch" }, { from: KYIV, to: KYIV, flat: true });
  const flatRocket = strikeItemsAt(flat, LAUNCH.lights + 4).points.find((point) => point.what === "rocket").at;
  assert.ok(flatRocket[1] > KYIV[1]);
  assert.deepEqual(strikeItemsAt(launch, launch.lasts + 0.1), { ribbons: [], points: [], discs: [] });
});

test("paratroopers fly in transport aircraft and drop soldiers by parachute who drift down and land round the target; an aircraft shot down drops nobody", () => {
  const drop = plan({ weapon: "paratroopers", count: 3 }, { from: MOSCOW, to: KYIV });
  assert.deepEqual([drop.paratroopers, drop.aircraft, drop.shown, drop.hits], [true, true, 3, true]);
  const arrives = Math.max(...drop.units.map((entry) => entry.start + entry.flight));
  const of = (seconds, what) => strikeItemsAt(drop, seconds).points.filter((point) => point.what === what);
  // No one jumps before the drop zone; then canopies open, each with a soldier under it.
  assert.equal(of(drop.units[0].start + drop.units[0].flight * (1 - (CHUTES.zoneKm * 1.5) / drop.km), "canopy").length, 0);
  const coming = arrives + 1;
  assert.ok(of(coming, "canopy").length >= 3 * CHUTES.each);
  assert.equal(of(coming, "soldier").length, 3 * CHUTES.each);
  // They land near the target and stay a while, then are gone.
  const landed = arrives + CHUTES.falls * 1.4;
  const soldiers = of(landed, "soldier");
  assert.equal(soldiers.length, 3 * CHUTES.each);
  assert.ok(soldiers.every((point) => rangeKm(point.at, KYIV) < 120));
  assert.deepEqual(strikeItemsAt(drop, drop.lasts + 0.1), { ribbons: [], points: [], discs: [] });
  // Two of three shot down: only one stick jumps.
  const defended = plan({ weapon: "paratroopers", count: 3, down: 2 }, { from: MOSCOW, to: KYIV });
  const late = Math.max(...defended.units.map((entry) => entry.start + entry.flight)) + CHUTES.falls * 1.2;
  assert.equal(strikeItemsAt(defended, late).points.filter((point) => point.what === "soldier").length, CHUTES.each);
});

test("a laser strike locks on, charges, then burns a red beam from its launch site across the target, cutting a line that cools; one stopped scatters short", () => {
  const laser = plan({ weapon: "laser strike", count: 2 }, { from: MOSCOW, to: KYIV });
  assert.deepEqual([laser.laser, laser.shown, laser.hits], [true, 2, true]);
  const fires = LASER.locks + LASER.charges;
  const lines = (seconds, what) => strikeItemsAt(laser, seconds).ribbons.filter((ribbon) => ribbon.what === what);
  // Locking on: the aiming line only; then the beam, from the launch site.
  assert.ok(lines(0.4, "aim").length === 1 && lines(0.4, "laser").length === 0);
  const beams = lines(fires + 0.5, "laser");
  assert.equal(beams.length, 3, "haze, beam and core");
  assert.ok(rangeKm(beams[0].points[0], MOSCOW) < 1);
  // It is drawn across the target, cutting: the cut grows, and is about the target.
  const cut = (seconds) => lines(seconds, "cut").at(-1);
  const early = cut(fires + 0.4), late = cut(fires + LASER.burns - 0.1);
  assert.ok(rangeKm(late.points[0], late.points.at(-1)) > rangeKm(early.points[0], early.points.at(-1)));
  assert.ok(rangeKm(late.points[12], KYIV) < LASER.cutKm * 2);
  // Burnt out: no beam, the cut still there, cooling; then gone.
  assert.equal(lines(fires + LASER.burns + 0.3 + LASER.gap, "laser").length, 0);
  assert.ok(lines(fires + LASER.burns + 1, "cut").length > 0);
  assert.deepEqual(strikeItemsAt(laser, laser.lasts + 0.1), { ribbons: [], points: [], discs: [] });
  // All stopped: they scatter short of the target and cut nothing.
  const stopped = plan({ weapon: "laser strike", count: 1, down: 1 }, { from: MOSCOW, to: KYIV });
  assert.equal(stopped.hits, false);
  const met = strikeItemsAt(stopped, fires + 1);
  assert.ok(met.points.some((point) => point.what === "scatter"));
  assert.equal(met.ribbons.filter((ribbon) => ribbon.what === "cut").length, 0);
});

test("a titan strike: the war robot looms up where it stands, powers up, fires twin lasers from its eyes in volleys, then fades", () => {
  const titan = plan({ weapon: "titan strike", count: 2 }, { from: MOSCOW, to: KYIV });
  assert.deepEqual([titan.titan, titan.shown, titan.units.length, titan.hits], [true, 2, 4, true]);
  const robot = (seconds) => strikeItemsAt(titan, seconds).points.find((point) => point.what === "titan");
  const standing = robot(TITAN.looms + 0.2);
  assert.equal(standing.shape, TITAN.shape);
  // It stands at its own place, upright, and grows as it looms up.
  assert.ok(rangeKm(standing.at, MOSCOW) < 200);
  assert.ok(robot(0.3).size < standing.size);
  // Twin beams from its eyes once it has powered up, each pair cutting side by side across the target.
  const burning = titan.units[0].start + LASER.locks + LASER.charges + 0.5;
  const beams = strikeItemsAt(titan, burning).ribbons.filter((ribbon) => ribbon.what === "laser");
  assert.equal(beams.length, 6, "two beams, each of haze, beam and core");
  assert.ok(burning > TITAN.looms + TITAN.powers - 0.01);
  const eyes = strikeItemsAt(titan, burning).points.filter((point) => point.what === "eye");
  assert.equal(eyes.length, 4);
  // Gone at the end: no robot, no beams.
  assert.equal(robot(titan.leaves + 0.1), undefined);
  assert.deepEqual(strikeItemsAt(titan, titan.lasts + 0.1), { ribbons: [], points: [], discs: [] });
  // At most this many volleys; all stopped: its beams scatter and cut nothing.
  assert.equal(plan({ weapon: "titan strike", count: 9 }, { from: MOSCOW, to: KYIV }).shown, TITAN.most);
  assert.equal(plan({ weapon: "titan strike", count: 1, down: 1 }, { from: MOSCOW, to: KYIV }).hits, false);
});

test("a reality tear glitches, rips the map open onto a void with stars in it, tears pieces of the map in, breaks out onto the screen, then seals and leaves a scar", () => {
  const tear = plan({ weapon: "reality tear" }, { from: MOSCOW, to: KYIV });
  assert.deepEqual([tear.tear, tear.nuclear, tear.aircraft, tear.hits, tear.shown], [true, false, false, true, 1]);
  assert.equal(tear.lasts, TEAR_LASTS);
  // It flies no way: it opens where it strikes.
  assert.deepEqual(tear.units[0].lands, KYIV);
  const at = (seconds) => strikeItemsAt(tear, seconds, { kmPerPixel: 2 });
  const black = (items) => items.discs.filter((disc) => JSON.stringify(disc.colour) === VOID && disc.alpha > 0.9);
  // Glitching: a flickering crack and static, but no rift yet, and the screen only glitches.
  const glitching = at(TEAR.flickers * 0.5);
  assert.equal(black(glitching).length, 0);
  assert.ok(glitching.ribbons.some((ribbon) => ribbon.what === "tear") && glitching.ribbons.some((ribbon) => ribbon.what === "glitch"));
  assert.equal(glitching.screen.length, 1);
  assert.deepEqual([glitching.screen[0].crack, glitching.screen[0].gape], [0, 0]);
  // Open: the void, its stars, its white-hot lips, pieces of the map dragged in; and the screen cracked and gaping.
  const open = at(TEAR_OPENS + 1);
  assert.ok(black(open).length > 0);
  assert.ok(open.points.some((point) => point.what === "star"));
  assert.ok(open.ribbons.some((ribbon) => ribbon.what === "rift"));
  assert.ok(open.points.some((point) => point.what === "shard"));
  assert.equal(open.screen[0].crack, 1);
  assert.ok(open.screen[0].gape > 0.8);
  // It shakes the screen as it rips, and not while it holds.
  assert.ok(at(TEAR.flickers + 0.1).screen[0].shake > 0.5);
  assert.equal(open.screen[0].shake, 0);
  // Pieces of the map are drawn in toward it.
  const shardKm = (items) => items.points.filter((point) => point.what === "shard").map((point) => rangeKm(point.at, KYIV));
  assert.ok(Math.min(...shardKm(open)) < Math.max(TEAR.lengthKm, TEAR.lengthPx * 2));
  // Sealed: no void left, a scar instead, and the screen's cracks healed a moment later.
  const sealed = at(TEAR_SEALS + TEAR.seals + TEAR.heals + 0.2);
  assert.equal(black(sealed).length, 0);
  assert.ok(sealed.ribbons.some((ribbon) => ribbon.what === "scar"));
  assert.equal(sealed.screen.length, 0);
  assert.deepEqual(strikeItemsAt(tear, tear.lasts + 0.1), { ribbons: [], points: [], discs: [] });
  // The same tear is the same every time.
  assert.deepEqual(at(TEAR_OPENS + 1), open);
});

test("a strike of many reality tears is a few, one after another; one that is stopped only gapes a little and never breaks the screen", () => {
  const many = plan({ weapon: "reality tear", count: 40 }, { from: MOSCOW, to: KYIV });
  assert.equal(many.shown, TEAR.most);
  assert.ok(many.units.every((entry, index) => index === 0 || entry.start > many.units[index - 1].start));
  const stopped = plan({ weapon: "reality tear", count: 1, down: 1 }, { from: MOSCOW, to: KYIV });
  assert.equal(stopped.hits, false);
  assert.equal(stopped.lasts, TEAR_STOPPED_LASTS);
  let gaped = false;
  for (let seconds = 0; seconds <= stopped.lasts; seconds += 0.05) {
    const items = strikeItemsAt(stopped, seconds, { kmPerPixel: 2 });
    assert.ok(!items.screen || items.screen.length === 0, "the screen is left alone");
    assert.ok(items.points.every((point) => point.what !== "shard"));
    if (items.ribbons.some((ribbon) => ribbon.what === "rift")) gaped = true;
  }
  assert.ok(gaped, "it gapes a little before it is stitched shut");
  assert.ok(strikeItemsAt(stopped, TEAR_OPENS + 0.3, { kmPerPixel: 2 }).ribbons.some((ribbon) => ribbon.what === "shield"));
});

test("the screen's break is drawn by the strike player, over the whole page", () => {
  const layers = read("./StrikeLayers.jsx");
  assert.match(layers, /import \{ createScreenTear \} from "\.\/screenTear\.js";/);
  assert.match(layers, /if \(seen\.screen\) breaking\.push\(\.\.\.seen\.screen\);/);
  assert.match(layers, /screen\.draw\(breaking, project\);/);
  assert.match(layers, /screen\.clear\(\);/);
  assert.match(layers, /screen\.destroy\(\);/);
});

test("a rocket launch whose site the map does not know goes up from where it was launched from", () => {
  const launch = { id: "l", owner: "New Republica", weapon: "rocket launch", count: 1, down: 0, from: { name: "Republic Defence Citadel", lng: -118.19, lat: 34.57 }, to: { name: "structure: Republica Space HQ", lng: null, lat: null } };
  assert.deepEqual(strikeEnds(launch, []), { from: [-118.19, 34.57], to: [-118.19, 34.57] });
  // Any other strike at a place nobody knows is not played.
  assert.equal(strikeEnds({ ...launch, weapon: "missile strike" }, []).to, null);
});

test("a shield dome rises first and stands while a turn's strikes play; what it stops of another side's strikes breaks on it, and its own side's pass", () => {
  const ends = (strike) => ({ from: strike.from, to: strike.to });
  const list = [
    { id: "salvo", owner: "Russia", weapon: "missile strike", count: 3, down: 2, from: MOSCOW, to: KYIV },
    { id: "dome", owner: "Ukraine", weapon: "shield dome", count: 1, down: 0, from: KYIV, to: KYIV },
    { id: "drones", owner: "Russia", weapon: "drone strike", count: 4, down: 4, from: MOSCOW, to: KYIV },
    { id: "own", owner: "Ukraine", weapon: "missile strike", count: 1, down: 1, from: KYIV, to: placeFrom(KYIV, 90, 5) },
  ];
  const laid = planTurnStrikes(list, ends, { between: 0.7 });
  // The dome first, and standing until the last of the rest has played out.
  assert.equal(laid[0].plan.weapon, "shield dome");
  assert.equal(laid[0].after, 0);
  const lastOut = Math.max(...laid.slice(1).map((entry) => entry.after + entry.plan.lasts));
  assert.ok(laid[0].plan.lasts >= lastOut, "it stands while they play");
  // Another side's strikes: those shot down break on the dome at its edge; the one that is not, gets through.
  const salvo = laid.find((entry) => entry.plan.id === "salvo").plan;
  const stopped = salvo.units.filter((entry) => entry.dome);
  assert.equal(stopped.length, 2);
  for (const entry of stopped) assert.ok(Math.abs(rangeKm(entry.way(entry.down), KYIV) - domeKm()) < domeKm() * 0.1);
  assert.equal(salvo.units.filter((entry) => entry.down === null).length, 1);
  const met = stopped[0];
  const hit = strikeItemsAt(salvo, met.start + met.flight * met.down + 0.3);
  assert.ok(hit.ribbons.some((ribbon) => ribbon.what === "domeHit"), "ripples run over the dome");
  assert.ok(hit.ribbons.every((ribbon) => ribbon.what !== "interceptor"), "nothing is sent up at it");
  const drones = laid.find((entry) => entry.plan.id === "drones").plan;
  assert.equal(drones.units.filter((entry) => entry.dome).length, 4);
  assert.equal(drones.hits, false);
  // Its own side's strike is not stopped by it: shot down the usual way.
  const own = laid.find((entry) => entry.plan.id === "own").plan;
  assert.ok(own.units.every((entry) => !entry.dome));
  // The dome itself: risen, it stands drawn as a dome; then it sinks and is gone.
  const dome = laid[0].plan;
  const standing = strikeItemsAt(dome, DOME.rises + 1);
  assert.ok(standing.ribbons.filter((ribbon) => ribbon.what === "dome").length >= DOME.rings + DOME.ribs);
  assert.ok(standing.discs.length > 0);
  assert.deepEqual(strikeItemsAt(dome, dome.lasts + 0.1), { ribbons: [], points: [], discs: [] });
  // On its own, it stands a while.
  assert.equal(planTurnStrikes([list[1]], ends)[0].plan.lasts, DOME.rises + DOME.stands + DOME.sinks);
});

test("a strike a Tesla coil shoots down is let come close, then lightning leaps from a coil near the place and it bursts", () => {
  const laid = plan({ weapon: "missile strike", count: 3, down: 3, by: "tesla coil" }, { from: MOSCOW, to: KYIV });
  assert.equal(laid.hits, false);
  for (const unit of laid.units) {
    // The coil stands near what it guards, and the strike is met close to it.
    assert.equal(unit.interceptor.kind, "tesla");
    const coil = unit.interceptor.from;
    assert.ok(rangeKm(coil, unit.lands) <= TESLA.coilKm[1] + 0.5 && rangeKm(coil, unit.lands) >= TESLA.coilKm[0] - 0.5);
    assert.ok(rangeKm(unit.way(unit.down), unit.way(1)) <= TESLA.reachKm + 1);
  }
  const one = plan({ weapon: "missile strike", count: 1, down: 1, by: "tesla coil" }, { from: MOSCOW, to: KYIV });
  const unit = one.units[0];
  const meets = unit.start + unit.down * unit.flight;
  const bolts = (seconds) => strikeItemsAt(one, seconds).ribbons.filter((ribbon) => ribbon.what === "interceptor");
  // While it charges: the coil glows, and no bolt yet.
  const charging = strikeItemsAt(one, meets - TESLA.charges / 2);
  assert.ok(charging.points.some((point) => point.what === "interceptor"));
  assert.equal(bolts(meets - TESLA.charges / 2).length, 0);
  // When they meet: a bolt (glow and core) and a fork, from the coil's ground to the strike in the air, jagged.
  const struck = bolts(meets + 0.05);
  assert.ok(struck.length >= 4);
  const core = struck.find((ribbon) => ribbon.width === TESLA.corePx);
  assert.equal(core.points[0][2], 0);
  assert.ok(core.points.at(-1)[2] > 0);
  assert.ok(core.points.length === TESLA.bends + 1);
  // It changes its shape as it flickers, and is the same every time it is played.
  assert.notDeepEqual(bolts(meets + 0.02)[1].points, bolts(meets + 0.02 + 2 / TESLA.flickers)[1].points);
  assert.deepEqual(bolts(meets + 0.05), bolts(meets + 0.05));
  // And then it is gone.
  assert.equal(bolts(meets + TESLA.lingers + 0.1).length, 0);
  // Aircraft are shot down by it as missiles are; a strike nothing stopped keeps no coil.
  assert.equal(plan({ weapon: "bombing run", count: 2, down: 2, by: "tesla coil" }, { from: MOSCOW, to: KYIV }).units[0].interceptor.kind, "tesla");
  assert.equal(plan({ weapon: "missile strike", count: 2, down: 2 }, { from: MOSCOW, to: KYIV }).units[0].interceptor.kind, undefined);
});

test("a rocket reaching orbit flashes at the top of its climb, and says so once for the space layer", () => {
  const launch = plan({ weapon: "rocket launch" }, { from: KYIV, to: KYIV });
  const top = strikeItemsAt(launch, LAUNCH.lights + LAUNCH.climbs + 0.2);
  assert.ok(top.points.some((point) => point.what === "orbit"));
  assert.deepEqual(top.reached?.map((entry) => entry.asat), [false]);
  assert.deepEqual(top.reached[0].from, KYIV);
  assert.equal(strikeItemsAt(launch, LAUNCH.lights + 2).reached, undefined, "not before it is up");
  const layers = fs.readFileSync(path.join(here, "StrikeLayers.jsx"), "utf8");
  assert.match(layers, /entry\.reached\.has\(top\.key\)/);
  assert.match(layers, /LAUNCH_REACHED_ORBIT_EVENT/);
});

test("an anti-satellite strike climbs from where it is fired, toward its satellite, and bursts into debris", () => {
  const shot = plan({ weapon: "anti-satellite strike" }, { from: KYIV, to: LONDON });
  assert.equal(shot.launch, true);
  assert.equal(shot.asat, true);
  assert.deepEqual(shot.to, KYIV, "it goes up from where it is fired");
  const climbing = strikeItemsAt(shot, LAUNCH.lights + 4).points.find((point) => point.what === "rocket").at;
  assert.ok(climbing[0] < KYIV[0], "leaning west, toward London");
  const burst = strikeItemsAt(shot, LAUNCH.lights + LAUNCH.climbs + 0.3);
  assert.ok(burst.points.some((point) => point.what === "intercept"));
  assert.ok(burst.points.filter((point) => point.what === "debris").length >= LAUNCH.debris);
  assert.equal(burst.points.some((point) => point.what === "orbit"), false);
  // With no target the map knows, it still goes up from where it is fired.
  assert.deepEqual(strikeEnds({ weapon: "anti-satellite strike", from: { name: "x", lng: 30, lat: 50 }, to: { name: "structure: Nowhere", lng: null, lat: null } }, []), { from: [30, 50], to: [30, 50] });
});
