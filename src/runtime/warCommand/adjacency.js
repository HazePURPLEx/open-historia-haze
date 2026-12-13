/*! Open Historia — War Command: which regions border which © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// War Command fights region by region ("redesign the whole thing", HazePURPLEx, 2026-12-13), so it needs to know
// which regions touch. The map's regions come as polygons that share their borders point for point (the same
// coordinates on both sides of a border), so two regions border each other where they share at least
// SHARED_POINTS_MOST of their outline's points, rounded to PRECISION decimal places so that a border drawn with a
// hair's difference on each side still meets.
//
// Pure, and loads in plain Node: the regions are handed in ({ id, geometry } each, as Game/AI/frontTurn.js
// engineRegionsOf gives them).

export const PRECISION = 4;
export const SHARED_POINTS_MOST = 2;

const ringsOf = (geometry) => {
  if (!geometry || typeof geometry !== "object") return [];
  if (geometry.type === "Polygon") return Array.isArray(geometry.coordinates) ? geometry.coordinates : [];
  if (geometry.type === "MultiPolygon") return (Array.isArray(geometry.coordinates) ? geometry.coordinates : []).flat();
  return [];
};
const keyOf = (point, scale) => `${Math.round(Number(point[0]) * scale)},${Math.round(Number(point[1]) * scale)}`;

// A region's middle: the average of its outline's points (enough to say where an army stands and which way an arrow
// points). [lng, lat], or null.
export const centreOf = (geometry) => {
  let x = 0;
  let y = 0;
  let n = 0;
  for (const ring of ringsOf(geometry)) for (const [at, point] of (Array.isArray(ring) ? ring : []).entries()) {
    if (!Array.isArray(point) || !Number.isFinite(Number(point[0])) || !Number.isFinite(Number(point[1]))) continue;
    // A ring ends on its first point again: counted once.
    if (at > 0 && at === ring.length - 1 && Number(point[0]) === Number(ring[0][0]) && Number(point[1]) === Number(ring[0][1])) continue;
    x += Number(point[0]);
    y += Number(point[1]);
    n += 1;
  }
  return n ? [x / n, y / n] : null;
};

// { neighbours: Map id -> Set of ids, centres: Map id -> [lng, lat] }.
export const buildAdjacency = (regions, { precision = PRECISION, shared = SHARED_POINTS_MOST } = {}) => {
  const scale = 10 ** precision;
  const owners = new Map();
  const centres = new Map();
  for (const region of Array.isArray(regions) ? regions : []) {
    const id = String(region?.id ?? "").trim();
    if (!id) continue;
    const centre = centreOf(region.geometry);
    if (centre) centres.set(id, centre);
    const seen = new Set();
    for (const ring of ringsOf(region.geometry)) for (const point of Array.isArray(ring) ? ring : []) {
      if (!Array.isArray(point)) continue;
      const key = keyOf(point, scale);
      if (seen.has(key)) continue;
      seen.add(key);
      const list = owners.get(key);
      if (list) list.push(id);
      else owners.set(key, [id]);
    }
  }
  // Points shared by each pair of regions, counted.
  const pairs = new Map();
  for (const ids of owners.values()) {
    if (ids.length < 2) continue;
    for (let i = 0; i < ids.length; i += 1) for (let j = i + 1; j < ids.length; j += 1) {
      if (ids[i] === ids[j]) continue;
      const pair = ids[i] < ids[j] ? `${ids[i]}\u0000${ids[j]}` : `${ids[j]}\u0000${ids[i]}`;
      pairs.set(pair, (pairs.get(pair) ?? 0) + 1);
    }
  }
  const neighbours = new Map();
  const link = (a, b) => {
    if (!neighbours.has(a)) neighbours.set(a, new Set());
    neighbours.get(a).add(b);
  };
  for (const [pair, count] of pairs) {
    if (count < shared) continue;
    const [a, b] = pair.split("\u0000");
    link(a, b);
    link(b, a);
  }
  return { neighbours, centres };
};

// The adjacency as plain data to keep or send to a worker, and back.
export const adjacencyToJson = ({ neighbours, centres }) => ({
  neighbours: Object.fromEntries([...neighbours].map(([id, set]) => [id, [...set].sort()])),
  centres: Object.fromEntries(centres),
});
export const adjacencyFromJson = (json) => ({
  neighbours: new Map(Object.entries(json?.neighbours ?? {}).map(([id, list]) => [id, new Set(Array.isArray(list) ? list : [])])),
  centres: new Map(Object.entries(json?.centres ?? {}).filter(([, centre]) => Array.isArray(centre) && centre.length === 2)),
});
