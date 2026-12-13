/*! Open Historia — War Command: its shapes on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What War Command draws on the map (stage 2c of docs/war-command.md), as GeoJSON for the map's layers
// (Game/Map/WarCommandLayers.jsx):
//
//   frontLines   the front itself: the stretches of border where a region of one side meets a region of the other,
//                exactly as the map draws those borders (the points the two outlines share)
//   armyPoints   a counter for each army on its side of its front, spread along it, with its name and strength
//   attackArrows an arrow from a region of the attacker into each region it is going for, with the odds
//
// Pure, and loads in plain Node. The regions are { id, geometry } as the map has them.

import { PRECISION } from "./adjacency.js";

const list = (value) => (Array.isArray(value) ? value : []);
const ringsOf = (geometry) => {
  if (!geometry) return [];
  if (geometry.type === "Polygon") return list(geometry.coordinates);
  if (geometry.type === "MultiPolygon") return list(geometry.coordinates).flat();
  return [];
};
const keyOf = (point, scale) => `${Math.round(Number(point[0]) * scale)},${Math.round(Number(point[1]) * scale)}`;

// The front's border as lines: for each region of side A on it, the runs of its outline whose points are shared with
// a region of side B that it faces. { type: "FeatureCollection", features: [LineString { front, war }] }
export const frontLines = ({ fronts, geometryOf, precision = PRECISION }) => {
  const scale = 10 ** precision;
  const pointsOf = new Map();
  const setOf = (id) => {
    if (!pointsOf.has(id)) pointsOf.set(id, new Set(ringsOf(geometryOf(id)).flatMap((ring) => list(ring).map((p) => keyOf(p, scale)))));
    return pointsOf.get(id);
  };
  const features = [];
  for (const front of list(fronts)) {
    const facing = new Set();
    for (const id of front.borderB) for (const key of setOf(id)) facing.add(key);
    for (const id of front.borderA) {
      for (const ring of ringsOf(geometryOf(id))) {
        let run = [];
        const flush = () => {
          if (run.length >= 2) features.push({ type: "Feature", properties: { front: front.id, war: front.war }, geometry: { type: "LineString", coordinates: run } });
          run = [];
        };
        for (const point of list(ring)) {
          if (facing.has(keyOf(point, scale))) run.push([Number(point[0]), Number(point[1])]);
          else flush();
        }
        flush();
      }
    }
  }
  return { type: "FeatureCollection", features };
};

// A counter for each army, spread over its side's regions along the front. `armies`: [{ id, name, men, org, country,
// front }]; `side(front, country)` gives the regions of that country on that front.
export const armyPoints = ({ armies, fronts, centres, player = "" }) => {
  const features = [];
  for (const front of list(fronts)) {
    for (const country of [front.a, front.b]) {
      const regions = country === front.a ? front.borderA : front.borderB;
      const here = list(armies).filter((army) => army.front === front.id && army.country === country);
      here.forEach((army, at) => {
        const region = regions[Math.min(regions.length - 1, Math.floor(((at + 0.5) * regions.length) / here.length))];
        const centre = centres.get(region);
        if (!centre) return;
        features.push({ type: "Feature", properties: { id: army.id, name: army.name, country, mine: country === player, men: army.men, label: `${army.name}\n${Math.round(army.men / 1000).toLocaleString("en-GB")}k`, org: army.org }, geometry: { type: "Point", coordinates: centre } });
      });
    }
  }
  return { type: "FeatureCollection", features };
};

// An arrow, as a polygon, from `from` to `to` ([lng, lat] each): a shaft and a head, `width` degrees wide, stopping a
// little short of the target's middle.
export const arrowPolygon = (from, to, width = 0.3) => {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const length = Math.hypot(dx, dy);
  if (!(length > 0)) return null;
  const ux = dx / length;
  const uy = dy / length;
  const nx = -uy;
  const ny = ux;
  // From behind the attacker's middle to just past the target's, so that even between small regions it reads.
  const tip = [from[0] + dx * 1.05, from[1] + dy * 1.05];
  const head = Math.min(length * 0.45, width * 2.5);
  const neck = [tip[0] - ux * head, tip[1] - uy * head];
  const w = Math.min(width, length * 0.22);
  const p = (base, side, amount) => [base[0] + nx * side * amount, base[1] + ny * side * amount];
  const start = [from[0] - dx * 0.2, from[1] - dy * 0.2];
  return [[p(start, 1, w / 2), p(neck, 1, w / 2), p(neck, 1, w * 1.4), tip, p(neck, -1, w * 1.4), p(neck, -1, w / 2), p(start, -1, w / 2), p(start, 1, w / 2)]];
};

// The attacks as arrows: from the attacker's region beside the target (the nearest of them) into it. `attacks`:
// [{ region, name, odds, goes, attacker, mine }]; `neighbours`, `owners` and `centres` as the engine has them.
export const attackArrows = ({ attacks, neighbours, owners, centres }) => {
  const features = [];
  for (const attack of list(attacks)) {
    const to = centres.get(attack.region);
    if (!to) continue;
    const from = [...(neighbours.get(attack.region) ?? [])]
      .filter((id) => owners.get(id) === attack.attacker && centres.get(id))
      .map((id) => centres.get(id))
      .sort((a, b) => Math.hypot(a[0] - to[0], a[1] - to[1]) - Math.hypot(b[0] - to[0], b[1] - to[1]))[0];
    const polygon = from ? arrowPolygon(from, to) : null;
    if (!polygon) continue;
    features.push({ type: "Feature", properties: { region: attack.region, name: attack.name, odds: attack.odds, goes: attack.goes !== false, mine: Boolean(attack.mine), label: `${attack.odds >= 1 ? attack.odds.toFixed(1) : (1 / attack.odds).toFixed(1)}:1` }, geometry: { type: "Polygon", coordinates: polygon } });
  }
  return { type: "FeatureCollection", features };
};
