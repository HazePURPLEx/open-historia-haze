/*! Open Historia — where the Net's lights, lines and rings stand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Worked out from the flat map's own countries (model.js) and the game's own list of towns (towns.js), so that a country that is new, or has taken
// land, has its place on the Net at once. The same map always gives the same Net. Pure: no canvas, no page. Kilometres on the flat map.
import { SYSTEMS } from "../../runtime/net/numbers.js";
import { areaShape, provinceAt } from "./model.js";
import { areaOf, inside, latOf, lngOf } from "./geometry.js";

// A town on an island or a quay can stand just off the land as it is drawn: looked for this far out, and only the towns that matter.
const REACH_KM = 14, MATTER = 6000;
const CELL_KM = 400, SITES = SYSTEMS.length, FEWEST = SITES + 1, MOST = 20;
// The long lines: how many places they run between, chosen among the countries with the most towns, and how many each begins.
const FAR_ENDS = 13, AMONG = 45, LINES_EACH = 2;

const gridOf = (provinces) => {
  const grid = new Map();
  for (const one of provinces) {
    const [x0, y0, x1, y1] = one.shape.box.map((value) => Math.floor(value / CELL_KM));
    for (let x = x0; x <= x1; x += 1) for (let y = y0; y <= y1; y += 1) { const key = `${x},${y}`; if (grid.has(key)) grid.get(key).push(one); else grid.set(key, [one]); }
  }
  return (x, y) => (grid.get(`${Math.floor(x / CELL_KM)},${Math.floor(y / CELL_KM)}`) || []).find(({ shape: { box, near } }) => x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3] && inside(near, x, y)) || null;
};
// (A province that two countries hold parts of: whoever has the ground the town is on.)
const holderAt = (model, province, x, y) => {
  if (!province.parts?.length) return province.holder;
  const area = province.areas.find((id) => { const shape = areaShape(model.shapes, id); return shape && inside(shape.near, x, y); });
  return model.holderOf.get(area) || province.holder;
};
// Country → its towns, the more important first: [{ x, y, off: it stands a little out to sea }].
const townsBy = (model, towns) => {
  const at = gridOf(model.provinces), by = new Map();
  for (let n = 0; n < towns.names.length; n += 1) {
    const x = towns.x[n], y = towns.y[n];
    let province = at(x, y);
    const off = !province;
    for (let turn = 0; turn < 8 && !province && n < MATTER; turn += 1) province = at(x + Math.cos((turn * Math.PI) / 4) * REACH_KM, y + Math.sin((turn * Math.PI) / 4) * REACH_KM);
    const holder = province && holderAt(model, province, x, y);
    if (!holder) continue;
    if (by.has(holder)) by.get(holder).push({ x, y, off }); else by.set(holder, [{ x, y, off }]);
  }
  return by;
};

const apart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const nearest = (one, others, many = 1) => [...others].sort((a, b) => apart(one, a) - apart(one, b)).slice(0, many);
const within = (box, { x, y }) => x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3];
// Places on its land for a country with fewer towns than systems: the one furthest from those there are, time after time.
const filled = (shape, box, have, need) => {
  const spots = [], out = [...have];
  for (let row = 1; row < 14; row += 1) for (let column = 1; column < 14; column += 1) { const spot = { x: box[0] + ((box[2] - box[0]) * column) / 14, y: box[1] + ((box[3] - box[1]) * row) / 14 }; if (inside(shape.near, spot.x, spot.y)) spots.push(spot); }
  while (out.length < need) {
    const far = spots.reduce((best, spot) => { const away = Math.min(...out.map((one) => apart(one, spot))); return best && best.away >= away ? best : { spot, away }; }, null);
    // (An island too small for that: a ring round its middle, which is all there is to see of it.)
    out.push(far?.away > 0 ? far.spot : { x: out[0].x + Math.cos(out.length) * 4, y: out[0].y + Math.sin(out.length) * 4 });
  }
  return out;
};

const placeIn = (country, towns) => {
  // (Its size is that of the land it is shown by: Denmark is no giant for having Greenland.)
  const { shape, main } = country, size = Math.sqrt(shape.near.filter((ring) => within(main, { x: ring[0], y: ring[1] })).reduce((sum, ring) => sum + Math.abs(areaOf(ring)), 0) / 2);
  const many = Math.max(FEWEST, Math.min(MOST, Math.round(6 + size / 230))), gap = size * 0.09, here = towns.filter((town) => within(main, town));
  // (Its first town is where its ring stands: its capital, or the city that comes before it.)
  const hub = here[0] || { x: shape.name[0], y: shape.name[1] };
  const spaced = (list, from, most, least) => { const out = [...from]; for (const town of list) { if (out.length >= most) break; if (out.every((one) => apart(one, town) > least)) out.push(town); } return out; };
  // The six cities its systems are in stand well apart, or the land round one would be the land round another.
  let sites = spaced(here.filter(({ off }) => !off), [hub], FEWEST, size * 0.2);
  if (sites.length < FEWEST) sites = spaced(here, sites, FEWEST, size * 0.12);
  if (sites.length < FEWEST) sites = filled(shape, main, sites, FEWEST);
  const nodes = spaced(towns, sites, many, gap), links = [];
  // Each is wired to the nearest that comes before it, and every third to one more.
  nodes.forEach((node, n) => { if (n) for (const to of nearest(node, nodes.slice(0, n), n % 3 === 2 ? 2 : 1)) links.push([to, node]); });
  return { name: country.name, hub, sites: sites.slice(1, FEWEST), nodes, links, size, towns: towns.length, reach: size * 0.31 };
};

const made = new WeakMap();
// { countries: Map(name → { hub, sites: the six systems' cities in SYSTEMS' order, nodes: the hub, those six, then the rest, links: [[from, to]],
// size: about how wide it is, reach: how far round a city the land is his with it }), between: [[hub, hub]] of neighbours, far: [{ from, to, system }] }.
// Every place is { x, y }. Kept with the model it is of. Null until the towns are here.
export const netPlaces = (model, towns) => {
  if (!model || !towns) return null;
  const known = made.get(model);
  if (known) return known;
  const by = townsBy(model, towns), countries = new Map();
  for (const country of model.countries) if (country.name) countries.set(country.name, placeIn(country, by.get(country.name) || []));
  const all = [...countries.values()], between = [], joined = new Set();
  const join = (a, b) => { const key = [a.name, b.name].sort().join("|"); if (a === b || joined.has(key)) return; joined.add(key); between.push([a.hub, b.hub]); };
  for (const one of all) {
    const beside = [...(model.touching.get(one.name) || [])].map((name) => countries.get(name)).filter(Boolean);
    // (An island is wired to the two nearest.)
    for (const other of beside.length ? beside : [...all].filter((two) => two !== one).sort((a, b) => apart(one.hub, a.hub) - apart(one.hub, b.hub)).slice(0, 2)) join(one, other);
  }
  // The long lines, between places far from each other.
  const big = [...all].sort((a, b) => b.towns - a.towns).slice(0, AMONG), ends = big.slice(0, 1);
  while (ends.length < Math.min(FAR_ENDS, big.length)) ends.push(big.filter((one) => !ends.includes(one)).reduce((best, one) => { const away = Math.min(...ends.map((end) => apart(end.hub, one.hub))); return best && best.away >= away ? best : { one, away }; }, null).one);
  const far = [], drawn = new Set();
  for (const one of ends) for (const other of [...ends].filter((two) => two !== one).sort((a, b) => apart(one.hub, a.hub) - apart(one.hub, b.hub)).slice(0, LINES_EACH + 1)) {
    const key = [one.name, other.name].sort().join("|");
    if (drawn.has(key)) continue;
    drawn.add(key);
    far.push({ from: one.hub, to: other.hub, system: far.length % SITES });
  }
  const places = { countries, between, far };
  made.set(model, places);
  return places;
};
// The bend of a long line: its middle, pulled to the north by a seventh of how long it is.
export const bendOf = (from, to) => ({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 - apart(from, to) / 7 });
export const alongBend = (from, bend, to, t) => { const u = 1 - t; return { x: u * u * from.x + 2 * u * t * bend.x + t * t * to.x, y: u * u * from.y + 2 * u * t * bend.y + t * t * to.y }; };

// The town he presses at a place on the map, kilometres: { town, country, lng, lat }, or null at sea. `reach`: how near to it counts as pressing a town,
// and among those the most important is the one he meant; with none that near, the nearest of that country's.
export const townPressed = (model, towns, x, y, reach) => {
  const province = provinceAt(model, x, y, reach), country = province && holderAt(model, province, x, y);
  if (!country || !towns) return null;
  const away = towns.names.map((_, n) => Math.hypot(towns.x[n] - x, towns.y[n] - y)), holds = (n) => { const on = provinceAt(model, towns.x[n], towns.y[n], REACH_KM); return Boolean(on) && holderAt(model, on, towns.x[n], towns.y[n]) === country; };
  const order = [...away.keys()], close = order.find((n) => away[n] <= reach && holds(n)), n = close ?? order.sort((a, b) => away[a] - away[b]).find(holds);
  return n === undefined ? null : { town: towns.names[n], country, lng: lngOf(towns.x[n]), lat: latOf(towns.y[n]) };
};
