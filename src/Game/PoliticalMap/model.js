/*! Open Historia — the flat Political map as it stands: who holds what, in shapes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The provinces the game says there are (src/runtime/regions/, provincesOf: [{ id, country, name, areas, holder }]) with the shapes
// they are drawn by (geometry.js). A country here is everything one holder has, so land taken joins it at once. Outlines are
// kept from one time to the next: only what changed is worked out again. Pure.
import { boxOf, inside, mainBox, nameSpot, outlineOf, pointsOf } from "./geometry.js";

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
const kept = (memo, key, make) => { let one = memo.get(key); if (!one) { one = make(); memo.set(key, one); } return one; };

// `memory`: what the last one worked out, handed back in: { shapes: Map, colours: Map }. `colours`: { country: 0 to 7 } to begin with.
export const buildModel = (shapes, provinces, { memory = { outlines: new Map(), colours: new Map() }, colours = {} } = {}) => {
  const list = [], areaIn = new Map(), byHolder = new Map(), outlines = new Map();
  const outline = (areas, flat) => { const key = `${flat}:${areas.join(" ")}`; const one = kept(memory.outlines, key, () => makeShape(shapes, areas, flat)); outlines.set(key, one); return one; };
  for (const province of provinces) {
    const areas = province.areas.map(String).filter((id) => shapes.areas.has(id));
    if (!areas.length) continue;
    const one = { ...province, areas, shape: outline(areas, NAME.province), index: list.length };
    list.push(one);
    for (const id of areas) areaIn.set(id, one);
    const holder = province.holder || "";
    if (byHolder.has(holder)) byHolder.get(holder).push(one); else byHolder.set(holder, [one]);
  }
  const countries = [...byHolder].map(([name, own]) => {
    const shape = outline(own.flatMap((one) => one.areas), NAME.country);
    return { name, provinces: own, shape, get main() { return mainBox(shape.near) || shape.box; } };
  });
  const country = new Map(countries.map((one) => [one.name, one]));

  // Each border's two sides, and so what kind of line it is: between two countries, or inside one.
  const sides = new Map();
  for (const [id, rings] of shapes.areas) { const one = areaIn.get(id); if (one) for (const ring of rings) for (const arc of ring) { const key = arc < 0 ? ~arc : arc; if (sides.has(key)) sides.get(key).push(one); else sides.set(key, [one]); } }
  const between = [], within = new Map(), nextTo = new Map(), touching = new Map();
  for (const [arc, [a, b]] of sides) {
    if (!b || a === b) continue;
    const meet = (map, x, y) => { if (!map.has(x)) map.set(x, new Set()); map.get(x).add(y); };
    meet(nextTo, a.id, b.id); meet(nextTo, b.id, a.id);
    const x = a.holder || "", y = b.holder || "";
    if (x === y) { if (within.has(x)) within.get(x).push(arc); else within.set(x, [arc]); } else { between.push(arc); meet(touching, x, y); meet(touching, y, x); }
  }
  memory.outlines = outlines;
  colourIn(countries, touching, memory.colours, colours);
  return { shapes, provinces: list, countries, country, province: new Map(list.map((one) => [one.id, one])), areaIn, between, within, nextTo, touching, colour: (name) => memory.colours.get(name) ?? -1, memory };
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

// The province at a place on the map, or one within `reach` km of it: small islands are hard to hit.
export const provinceAt = (model, x, y, reach = 0) => {
  const at = (px, py) => model.provinces.find(({ shape: { box, near } }) => px >= box[0] && px <= box[2] && py >= box[1] && py <= box[3] && inside(near, px, py)) || null;
  let found = at(x, y);
  for (const part of [0.5, 1]) for (let turn = 0; turn < 8 && !found && reach; turn += 1) found = at(x + Math.cos((turn * Math.PI) / 4) * reach * part, y + Math.sin((turn * Math.PI) / 4) * reach * part);
  return found;
};
