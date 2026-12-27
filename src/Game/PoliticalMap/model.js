/*! Open Historia — the flat Political map as it stands: who holds what, in shapes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The provinces the game says there are (runtime/regions/, provincesOf: [{ id, country, name, areas, holder, parts? }]) with the
// shapes they are drawn by (geometry.js). A country here is everything one holder has, area by area, so land taken joins it at once,
// a part of a province too. Outlines are kept from one time to the next: only what changed is worked out again. Pure.
import { boxOf, inside, mainBox, nameSpot, outlineOf, pointsOf, WORLD_KM, wrapped } from "./geometry.js";

const NAME = { country: 0.3, province: 0.45 };
// Eight colours; -1 is land nobody holds.
export const COLOURS = 8;
const FAR_APART = 60;

// Something made of areas: its outline, and what is worked out from it the first time it is asked for.
const makeShape = (shapes, areas, flat) => {
  const rings = outlineOf(shapes, areas);
  let near, far, box, name;
  return {
    rings,
    get near() { return (near ??= rings.map((ring) => pointsOf(shapes.near, ring))); },
    // (Anything too small to have a shape from far off is a speck, and left out of it.)
    get far() { return (far ??= rings.map((ring) => pointsOf(shapes.far, ring)).filter((ring) => ring.length > 6)); },
    get box() { return (box ??= boxOf(this.near)); },
    get name() { return (name ??= nameSpot(this.far.length ? this.far : this.near, flat)); },
  };
};
// One of the map's own areas by itself, for the ground a war is on. Kept with the shapes: an area never changes.
const alone = new WeakMap();
export const areaShape = (shapes, id) => {
  if (!alone.has(shapes)) alone.set(shapes, new Map());
  const known = alone.get(shapes), key = String(id);
  if (!known.has(key)) known.set(key, shapes.areas.has(key) ? makeShape(shapes, [key], NAME.province) : null);
  return known.get(key);
};
const kept = (memo, key, make) => { let one = memo.get(key); if (!one) { one = make(); memo.set(key, one); } return one; };
const longest = (list, of) => list.reduce((best, one) => (best && of(best) >= of(one) ? best : one), null);

// `memory`: what the last one worked out, handed back in: { outlines: Map, colours: Map }. `colours`: { country: 0 to 7 } to begin
// with. `people(id)`: how many live in a province, for where a country's middle is.
export const buildModel = (shapes, provinces, { memory = { outlines: new Map(), colours: new Map() }, colours = {}, people = () => 0 } = {}) => {
  const list = [], areaIn = new Map(), holderOf = new Map(), byHolder = new Map(), outlines = new Map();
  const outline = (areas, flat) => { const key = `${flat}:${areas.join(" ")}`; const one = kept(memory.outlines, key, () => makeShape(shapes, areas, flat)); outlines.set(key, one); return one; };
  const heldBy = (name) => { if (!byHolder.has(name)) byHolder.set(name, { areas: [], provinces: [] }); return byHolder.get(name); };
  for (const province of provinces) {
    const areas = province.areas.map(String).filter((id) => shapes.areas.has(id));
    if (!areas.length) continue;
    const holder = province.holder || "", one = { ...province, holder, areas, shape: outline(areas, NAME.province), index: list.length };
    list.push(one);
    heldBy(holder).provinces.push(one);
    for (const id of areas) { areaIn.set(id, one); holderOf.set(id, holder); }
    for (const part of province.parts || []) for (const id of part.areas) if (holderOf.has(String(id))) holderOf.set(String(id), part.holder);
    for (const id of areas) heldBy(holderOf.get(id)).areas.push(id);
  }
  const countries = [...byHolder].filter(([, own]) => own.areas.length).map(([name, own]) => {
    const shape = outline(own.areas, NAME.country);
    return { name, provinces: own.provinces, shape, get main() { return mainBox(shape.near, longest(own.provinces, ({ id }) => people(id))?.shape.name) || shape.box; } };
  });
  const country = new Map(countries.map((one) => [one.name, one]));

  // Each border's two sides, and so what kind of line it is: between two countries, or inside one.
  const sides = new Map();
  for (const [id, rings] of shapes.areas) { if (areaIn.has(id)) for (const ring of rings) for (const arc of ring) { const key = arc < 0 ? ~arc : arc; if (sides.has(key)) sides.get(key).push(id); else sides.set(key, [id]); } }
  const between = [], within = new Map(), nextTo = new Map(), touching = new Map();
  const meet = (map, x, y) => { if (!map.has(x)) map.set(x, new Set()); map.get(x).add(y); };
  for (const [arc, [one, other]] of sides) {
    if (!other) continue;
    const a = areaIn.get(one), b = areaIn.get(other), x = holderOf.get(one), y = holderOf.get(other);
    if (a !== b) { meet(nextTo, a.id, b.id); meet(nextTo, b.id, a.id); }
    if (x !== y) { between.push(arc); meet(touching, x, y); meet(touching, y, x); } else if (a !== b) { if (within.has(x)) within.get(x).push(arc); else within.set(x, [arc]); }
  }
  memory.outlines = outlines;
  colourIn(countries, touching, memory.colours, colours);
  return { shapes, provinces: list, countries, country, province: new Map(list.map((one) => [one.id, one])), areaIn, holderOf, sides, between, within, nextTo, touching, colour: (name) => memory.colours.get(name) ?? -1, memory };
};

// No two neighbours alike, and nobody changes colour when somebody else's border moves: a country keeps the one it has, and a new
// one takes the least used that none of its neighbours has.
const colourIn = (countries, touching, has, given) => {
  for (const { name } of countries) if (name && !has.has(name) && Number.isInteger(given[name])) has.set(name, given[name]);
  const used = new Array(COLOURS).fill(0);
  for (const { name } of countries) if (has.has(name)) used[has.get(name)] += 1;
  const size = ({ shape: { box } }) => (box[2] - box[0]) * (box[3] - box[1]);
  const close = (a, b) => a.shape.box[0] - b.shape.box[2] < FAR_APART && b.shape.box[0] - a.shape.box[2] < FAR_APART && a.shape.box[1] - b.shape.box[3] < FAR_APART && b.shape.box[1] - a.shape.box[3] < FAR_APART;
  for (const one of countries.filter(({ name }) => name && !has.has(name)).sort((a, b) => size(b) - size(a))) {
    const beside = new Set([...(touching.get(one.name) || [])].map((name) => has.get(name)));
    // (An island has no neighbours it touches: those it lies close to.)
    if (!beside.size) for (const other of countries) if (other !== one && has.has(other.name) && close(one, other)) beside.add(has.get(other.name));
    const free = used.map((_, at) => at).filter((at) => !beside.has(at)), from = free.length ? free : used.map((_, at) => at);
    const pick = from.reduce((best, at) => (used[at] < used[best] ? at : best));
    has.set(one.name, pick);
    used[pick] += 1;
  }
};

// The province at a place on the map, or one within `reach` km of it: small islands are hard to hit. On whatever turn of the world the place is.
export const provinceAt = (model, x, y, reach = 0) => {
  const on = (px, py) => model.provinces.find(({ shape: { box, near } }) => px >= box[0] && px <= box[2] && py >= box[1] && py <= box[3] && inside(near, px, py)) || null;
  // (Siberia's end lies past the map's edge: a place in the far west is looked for there as well.)
  const at = (px, py) => { const own = wrapped(px); return on(own, py) || (own + WORLD_KM <= model.shapes.east ? on(own + WORLD_KM, py) : null); };
  let found = at(x, y);
  for (const part of [0.5, 1]) for (let turn = 0; turn < 8 && !found && reach; turn += 1) found = at(x + Math.cos((turn * Math.PI) / 4) * reach * part, y + Math.sin((turn * Math.PI) / 4) * reach * part);
  return found;
};

// --- Coloured by a stat --------------------------------------------------------------------------------------------------------
// What a button colours: { of(province) → { value, share } or null, low, high }, `share` 0 to 1 between the lowest and the highest of
// `provinces`, or, with two sides, -1 to 1 by which is ahead. Of the whole world the few furthest out don't set the ends: a city
// state is so far above everybody that all the rest would look alike. One that is out of something (`most`) is from nothing to all of it.
// Where all of a province goes to whoever is ahead in it (`whole`), the closest of them still has a colour that says whose it is.
const ENDS = 0.02, FEW = 60, AHEAD = 24, WHOLE = 0.5;
// Whether there is anything to colour them by: `apart`, only where they aren't all the same. (By spreadOf's own rules, without working it out.)
export const hasSpread = (layer, provinces, apart = false) => {
  const counts = layer.kind === "sides" ? Boolean : Number.isFinite;
  let first;
  return provinces.some(({ id }) => {
    const value = layer.value(id);
    if (!counts(value)) return false;
    if (!apart || layer.kind === "sides") return true;
    if (first === undefined) { first = value; return false; }
    return value !== first;
  });
};
export const spreadOf = (layer, provinces) => {
  // (Several sides: which is ahead, and by how much.)
  if (layer.kind === "sides") {
    const at = new Map(provinces.map(({ id }) => [id, layer.value(id)]).filter(([, value]) => value)), by = (value) => WHOLE + (1 - WHOLE) * Math.min(1, value.by / AHEAD);
    return { of: ({ id }) => (at.has(id) ? { value: at.get(id), share: by(at.get(id)) } : null), low: 0, high: 0, known: at.size, alike: false };
  }
  const two = layer.kind === "two sides", values = new Map(provinces.map(({ id }) => [id, layer.value(id)]).filter(([, value]) => Number.isFinite(value)));
  const known = [...values.values()].sort((a, b) => a - b), cut = known.length > FEW ? Math.floor(known.length * ENDS) : 0, low = layer.most ? 0 : known[cut], high = layer.most || known[known.length - 1 - cut];
  const lead = (value) => { const by = Math.max(-1, Math.min(1, value / AHEAD)); return layer.whole && value ? Math.sign(value) * (WHOLE + (1 - WHOLE) * Math.abs(by)) : by; };
  const share = (value) => (two ? lead(value) : high > low ? Math.sqrt(Math.max(0, Math.min(1, (value - low) / (high - low)))) : 0.5);
  return { of: ({ id }) => (values.has(id) ? { value: values.get(id), share: share(values.get(id)) } : null), low, high, known: known.length, alike: known.length > 0 && known[0] === known[known.length - 1] };
};
