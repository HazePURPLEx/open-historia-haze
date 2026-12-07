/*! Open Historia — the air war over a battlefield, shown: dogfights and bombs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run the tests: node --test src/Game/Map/airAction.test.js
//
// "is it impossible to have the units flying actually doing something if its cosmetic like dogfighting or dropping
// bombs?" (a player, 2026-12-07). Over each battlefield where aircraft fly (its record's brief.air: runtime/fronts/air.js
// skyHeld), the map shows what the sky is doing, worked out from the time like the aircraft circling there
// (airFeatures.js), and from what the air war really was:
//
//   DOGFIGHTS   where both sides fly, pairs of aircraft chase each other in tight turns over the line between them,
//               the chaser firing bursts of tracer at the one ahead and now and then striking sparks off it. The side
//               that holds the sky (air.holds) is the chaser in most of them: the more it holds it by (superiority),
//               the more of them.
//   BOMBS       a side's aircraft drop bombs on the other side's troops: a flash and a ring of smoke and fire where each
//               falls, a few at a time along the enemy's troops. Sent to strike (mission "strike") they bomb often;
//               flying in support, now and then; and the side that holds the sky bombs the more.
//
// It decides nothing and changes nothing: the fighting is the engine's. Pure, and loads in plain Node.

import { battlefieldSideOf } from "../../runtime/fronts/record.js";
import { projectorOf } from "../../runtime/fronts/frame.js";

const EMPTY = Object.freeze({ type: "FeatureCollection", features: [] });
export const DOGFIGHTS_MOST = 3;
export const BOMBERS_MOST = 4;
// How wide a dogfight turns, in km; how long a turn takes, and how often the chaser fires and for how long, in s.
const TURN_KM = 9;
const TURN_SECONDS = 7;
const FIRE_EVERY = 2.6;
const FIRE_FOR = 0.55;
const SPARK_EVERY = 7.5;
const SPARK_FOR = 0.45;
// How often a bomber's bomb falls, sent to strike and flying in support, and how long its burst lasts, in s.
const BOMB_EVERY_STRIKE = 3.2;
const BOMB_EVERY_SUPPORT = 6.5;
const BURST_FOR = 1.1;

const live = (troop) => Number(troop?.strength) > 0 && Number.isFinite(troop?.x) && Number.isFinite(troop?.y);
const round5 = (value) => Math.round(value * 1e5) / 1e5;
const point = (toLngLat, x, y) => {
  const [lng, lat] = toLngLat(x, y);
  return [round5(lng), round5(lat)];
};
const spread = (troops, count) => {
  const sorted = troops.slice().sort((a, b) => a.x - b.x || a.y - b.y);
  if (sorted.length <= count) return sorted;
  return Array.from({ length: count }, (_, at) => sorted[Math.floor(((at + 0.5) * sorted.length) / count)]);
};
const nearest = (troops, troop) => {
  let best = null;
  let far = Infinity;
  for (const other of troops) {
    const dx = other.x - troop.x;
    const dy = other.y - troop.y;
    if (dx * dx + dy * dy < far) {
      far = dx * dx + dy * dy;
      best = other;
    }
  }
  return best;
};
const headingOf = (east, north) => Math.round(((Math.atan2(east, north) * 180) / Math.PI + 360) % 360);
// How far into a repeating moment it is (0 to 1), or -1 outside it: every `every` seconds, for `lasting`.
const momentOf = (seconds, every, lasting, offset) => {
  const into = (((seconds + offset) % every) + every) % every;
  return into < lasting ? into / lasting : -1;
};

// The air war over the battlefields drawn (frontsController.js getFrontTargets: { record, view }), at `seconds`:
// features with `kind` "plane" (a dogfighter: tone, heading), "tracer" (a line of fire), "spark" (a hit on a
// dogfighter) and "burst" (a bomb: `p`, how far through its burst, 0 to 1). Nothing at all while the map stands still
// (`still`, Reduce motion), where it would be a frozen flash.
export const airActionOf = (targets, { mine = "", seconds = 0, still = false } = {}) => {
  if (still) return EMPTY;
  const features = [];
  for (const target of Array.isArray(targets) ? targets : []) {
    const record = target?.record;
    const air = record?.brief?.air;
    const troops = target?.view?.troops;
    if (!air || !record?.frame || !Array.isArray(troops)) continue;
    const { toLngLat } = projectorOf(record.frame);
    const km = Number(record.frame.km) > 0 ? Number(record.frame.km) : 10;
    const played = battlefieldSideOf(record, mine);
    const toneOf = (side) => (played < 0 ? "other" : side === played ? "own" : "enemy");
    const flying = [0, 1].map((side) => (air.missions?.[side] === "grounded" ? 0 : Math.max(0, Math.floor(Number(air.wings?.[side]) || 0))));
    const lists = [0, 1].map((side) => (Array.isArray(troops[side]) ? troops[side].filter(live) : []));
    const holds = air.holds === 0 || air.holds === 1 ? air.holds : -1;
    const superiority = Math.max(0, Math.min(1, Number(air.superiority) || 0));

    // Dogfights, where both sides fly and both have troops to fight over.
    const pairs = Math.min(DOGFIGHTS_MOST, flying[0], flying[1]);
    if (pairs > 0 && lists[0].length > 0 && lists[1].length > 0) {
      const radius = TURN_KM / km;
      spread(lists[0], pairs).forEach((own, at) => {
        const theirs = nearest(lists[1], own);
        if (!theirs) return;
        const cx = (own.x + theirs.x) / 2;
        const cy = (own.y + theirs.y) / 2;
        // Who chases: the side that holds the sky, in as many of them as it holds it by; the other in the rest.
        const chaser = holds < 0 ? at % 2 : at < Math.round(pairs * (0.5 + superiority / 2)) ? holds : 1 - holds;
        const turn = at % 2 === 0 ? 1 : -1;
        const angle = at * 2.1 + turn * ((2 * Math.PI * seconds) / TURN_SECONDS);
        const behind = 0.75 * turn;
        const place = (lead) => {
          const a = angle - (lead ? 0 : behind);
          const x = cx + radius * Math.cos(a);
          const y = cy + radius * Math.sin(a);
          return { x, y, heading: headingOf(-Math.sin(a) * turn, Math.cos(a) * turn) };
        };
        const ahead = place(true);
        const after = place(false);
        features.push({ type: "Feature", properties: { kind: "plane", tone: toneOf(1 - chaser), heading: ahead.heading }, geometry: { type: "Point", coordinates: point(toLngLat, ahead.x, ahead.y) } });
        features.push({ type: "Feature", properties: { kind: "plane", tone: toneOf(chaser), heading: after.heading }, geometry: { type: "Point", coordinates: point(toLngLat, after.x, after.y) } });
        // A burst of fire from the chaser at the one ahead, falling short of it.
        const fire = momentOf(seconds, FIRE_EVERY, FIRE_FOR, at * 0.9);
        if (fire >= 0) {
          const reach = 0.55 + 0.35 * fire;
          features.push({ type: "Feature", properties: { kind: "tracer", tone: toneOf(chaser) }, geometry: { type: "LineString", coordinates: [point(toLngLat, after.x, after.y), point(toLngLat, after.x + (ahead.x - after.x) * reach, after.y + (ahead.y - after.y) * reach)] } });
        }
        const spark = momentOf(seconds, SPARK_EVERY, SPARK_FOR, at * 2.3);
        if (spark >= 0) features.push({ type: "Feature", properties: { kind: "spark", p: Math.round(spark * 100) / 100 }, geometry: { type: "Point", coordinates: point(toLngLat, ahead.x, ahead.y) } });
      });
    }

    // Bombs on the other side's troops.
    for (const side of [0, 1]) {
      if (flying[side] <= 0 || lists[1 - side].length === 0) continue;
      const strike = air.missions?.[side] === "strike";
      // The side that holds the sky bombs the more, the other the less.
      const edge = holds === side ? 1 + superiority : holds === 1 - side ? 1 - 0.6 * superiority : 1;
      const every = (strike ? BOMB_EVERY_STRIKE : BOMB_EVERY_SUPPORT) / Math.max(0.3, edge);
      const bombers = Math.min(BOMBERS_MOST, flying[side]);
      spread(lists[1 - side], bombers).forEach((under, at) => {
        const burst = momentOf(seconds, every, BURST_FOR, at * 1.7 + side * 0.8);
        if (burst < 0) return;
        // A little off the troop it was meant for, and somewhere else along its line each time.
        const round = Math.floor((seconds + at * 1.7 + side * 0.8) / every);
        const jitter = (((round * 7919 + at * 104729 + side * 31) % 1000) / 1000 - 0.5) * (6 / km);
        features.push({ type: "Feature", properties: { kind: "burst", tone: toneOf(side), p: Math.round(burst * 100) / 100 }, geometry: { type: "Point", coordinates: point(toLngLat, under.x + jitter, under.y - jitter * 0.6) } });
      });
    }
  }
  return features.length > 0 ? { type: "FeatureCollection", features } : EMPTY;
};
