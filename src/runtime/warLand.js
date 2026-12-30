/*! Open Historia — the land a war is fought over © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What a war (wars.js) knows of the ground: which regions touch, how far across each one is, which are on the sea, and where each
// country's capital stands. Worked out once from the map's own borders: two regions touch where they share a stretch of one
// (THE-PLAN.md, piece 4; HazePURPLEx, 2026-12-22). Who holds what is never here: that is the world's own.
//
//   landOf(geojson, cities)   { at(id) → { name, km, near: [id], coast, town, x, y }, capitals: Map(place name → …), regionAt }     town: a big one
//
// Pure, but for the one map it keeps, as it takes most of a second to work out.
const KM = 111.32; // a degree of latitude
const BIG_TOWN = 500000;
const list = (value) => (Array.isArray(value) ? value : []);
const polygonsOf = (geometry) => (geometry?.type === "Polygon" ? [geometry.coordinates] : geometry?.type === "MultiPolygon" ? geometry.coordinates : []);
const cos = (lat) => Math.max(0.05, Math.cos((lat * Math.PI) / 180));
const pointKey = ([lng, lat]) => `${lng.toFixed(4)},${lat.toFixed(4)}`;

// Whether a point is inside a region's shape.
const inside = ([lng, lat], polygons) => polygons.some(([outer, ...holes]) => {
  const within = (ring) => {
    let hit = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
      const [ax, ay] = ring[i], [bx, by] = ring[j];
      if ((ay > lat) !== (by > lat) && lng < ((bx - ax) * (lat - ay)) / (by - ay) + ax) hit = !hit;
    }
    return hit;
  };
  return within(outer) && !holes.some(within);
});

export const kmApart = (a, b) => {
  const dx = ((((a.x - b.x) % 360) + 540) % 360) - 180;
  return Math.hypot(dx * cos((a.y + b.y) / 2), a.y - b.y) * KM;
};

// (In steps, a region at a time, as some have a border forty times as long as others: landMade below lets the page go on between them.)
const build = function* (features, cities) {
  const facts = new Map();
  const edges = new Map();
  for (const [n, feature] of features.entries()) {
    if (n) yield;
    const id = String(feature?.properties?.id ?? "");
    const polygons = polygonsOf(feature?.geometry);
    if (!id || !polygons.length) continue;
    let area = 0, x = 0, y = 0, box = [Infinity, Infinity, -Infinity, -Infinity];
    for (const polygon of polygons) polygon.forEach((ring, hole) => {
      let part = 0, px = 0, py = 0;
      let kb = ring.length ? pointKey(ring[0]) : "";
      for (let i = 0; i + 1 < ring.length; i += 1) {
        const a = ring[i], b = ring[i + 1], cross = a[0] * b[1] - b[0] * a[1];
        part += cross; px += (a[0] + b[0]) * cross; py += (a[1] + b[1]) * cross;
        if (a[0] < box[0]) box[0] = a[0]; if (a[1] < box[1]) box[1] = a[1]; if (a[0] > box[2]) box[2] = a[0]; if (a[1] > box[3]) box[3] = a[1];
        const ka = kb; kb = pointKey(b);
        if (ka === kb) continue;
        const key = ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`, km = Math.hypot((a[0] - b[0]) * cos(a[1]), a[1] - b[1]) * KM;
        const edge = edges.get(key);
        if (!edge) edges.set(key, { km, ids: [id] }); else if (!edge.ids.includes(id)) edge.ids.push(id);
      }
      const size = Math.abs(part) / 2;
      if (!size) return;
      area += hole ? -size : size;
      if (!hole) { x += Math.sign(part) * px / 6; y += Math.sign(part) * py / 6; }
    });
    const middle = area > 0 ? [x / polygons.reduce((sum, [outer]) => sum + ringArea(outer), 0), y / polygons.reduce((sum, [outer]) => sum + ringArea(outer), 0)] : [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2];
    facts.set(id, { id, name: String(feature.properties.name ?? id), x: middle[0], y: middle[1], km: Math.max(20, Math.sqrt(Math.max(0, area) * cos(middle[1])) * KM), near: [], coast: false, box, polygons, shared: new Map(), open: 0 });
  }
  yield;
  let many = 0;
  for (const { km, ids } of edges.values()) {
    if ((many += 1) % 40000 === 0) yield;
    if (ids.length === 1) facts.get(ids[0]).open += km;
    else for (const a of ids) for (const b of ids) if (a !== b) facts.get(a).shared.set(b, (facts.get(a).shared.get(b) || 0) + km);
  }
  yield;
  // (A corner that only touches is no border, nor is a sliver left by the drawing of it.)
  for (const one of facts.values()) { one.near = [...one.shared].filter(([, km]) => km >= 1).map(([id]) => id).sort(); one.coast = one.open >= 5; }
  const regionAt = (point) => {
    for (const one of facts.values()) if (point[0] >= one.box[0] && point[0] <= one.box[2] && point[1] >= one.box[1] && point[1] <= one.box[3] && inside(point, one.polygons)) return one.id;
    return "";
  };
  // The regions a capital city stands in, the largest city first.
  const seats = list(cities).filter((city) => city?.capital).sort((a, b) => (b.population || 0) - (a.population || 0) || String(a.name).localeCompare(String(b.name)))
    .map((city) => ({ name: String(city.name), id: regionAt([city.lng, city.lat]) })).filter((seat) => seat.id);
  yield;
  const towns = new Set(list(cities).filter((city) => city?.population >= BIG_TOWN).map((city) => regionAt([city.lng, city.lat])));
  const lean = new Map([...facts].map(([id, { name, x: lng, y: lat, km, near, coast }]) => [id, { id, name, x: lng, y: lat, km, near, coast, ...(towns.has(id) ? { town: true } : {}) }]));
  return landWith(lean, seats);
};
// (Made out here: in there it would hold on to every stretch of border it was worked out from as well, 40 MB for as long as the game is open.)
const landWith = (lean, seats) => ({ at: (id) => lean.get(String(id)), ids: [...lean.keys()], seats });
// The same land for a worker, which can't be sent what looks it up: { rows, seats }, and that made whole again there.
export const landSent = (land) => (land ? { rows: land.ids.map((id) => land.at(id)), seats: land.seats } : null);
export const landRead = (sent) => (sent ? landWith(new Map(sent.rows.map((row) => [row.id, row])), sent.seats) : null);
const ringArea = (ring) => Math.abs(ring.reduce((sum, a, i) => (i + 1 < ring.length ? sum + a[0] * ring[i + 1][1] - ring[i + 1][0] * a[1] : sum), 0)) / 2;

// The same map read again is the same land: told by its regions' ids and where each one's border begins, and by its capitals.
const signOf = (features, cities) => {
  let sum = features.length;
  const add = (text) => { for (let at = 0; at < text.length; at += 1) sum = (Math.imul(sum, 31) + text.charCodeAt(at)) | 0; };
  for (const feature of features) add(`${feature?.properties?.id}:${polygonsOf(feature?.geometry)[0]?.[0]?.[0]};`);
  for (const city of list(cities)) if (city?.capital) add(`${city.name}:${city.lng},${city.lat};`);
  return sum;
};
let kept = { sign: null, land: null };
export const landOf = (geojson, cities = []) => {
  const features = list(geojson?.features);
  if (!features.length) return null;
  const sign = signOf(features, cities);
  if (kept.sign !== sign) { const work = build(features, cities); let step; do step = work.next(); while (!step.done); kept = { sign, land: step.value }; }
  return kept.land;
};
/** The same land, made beside the page: `rest()` lets it go on whenever some thousandths of a second have gone by. */
export const landMade = async (geojson, cities, rest) => {
  const features = list(geojson?.features);
  if (!features.length) return null;
  const sign = signOf(features, cities);
  if (kept.sign === sign) return kept.land;
  const work = build(features, cities);
  for (let last = performance.now(); ;) {
    const step = work.next();
    if (step.done) { kept = { sign, land: step.value }; return step.value; }
    if (performance.now() - last > 12) { await rest(); last = performance.now(); }
  }
};
