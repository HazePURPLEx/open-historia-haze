/*! Open Historia — a planet's political map: the page that draws it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. map.mjs opens it. The map itself is drawn by the very code of the Earth's (src/Game/PoliticalMap/), with a planet's areas in place of the Earth's.
import "../../../../../src/Game/PoliticalMap/politicalMap.css";
import { inside, nameSpot, outlineOf, placeOf, pointsOf, readShapes, WORLD_KM } from "../../../../../src/Game/PoliticalMap/geometry.js";
import { buildModel } from "../../../../../src/Game/PoliticalMap/model.js";
import { landPath, linePath, paint } from "../../../../../src/Game/PoliticalMap/paint.js";
import { turnsOf } from "../../../../../src/Game/PoliticalMap/round.js";
import { landsOn } from "../../../../../src/runtime/space/age/lands.js";
import { areasOf, heldBy, holdsFor } from "./areas.js";

const canvas = document.getElementById("map"), g = canvas.getContext("2d"), FONT = "Figtree, system-ui, sans-serif", cut = new Map();
/** One picture. `towns` [{ holder, name, lng, lat, people, many, colour, his }]; `open`: a holder, `pick`: an area's name; `middle` [lng, lat], `wide`: how many points the whole world is. Gives what was found. */
window.map = async ({ place, towns = [], open = null, pick = null, middle = [0, 0], wide = 1300, w = 1600, h = 900, ratio = 2, lands = true, capital = null, houses = [], each = undefined }) => {
  await document.fonts.load(`700 20px ${FONT}`); await document.fonts.load(`800 20px ${FONT}`); await document.fonts.load(`600 20px ${FONT}`);
  if (!cut.has(place)) cut.set(place, areasOf(place, { each })); const { file, areas, seam } = cut.get(place), shapes = readShapes(file), name = new Map(areas.map((one) => [one.id, one.name]));
  const rows = (held) => areas.map((one) => ({ id: one.id, country: held[one.id] || "", name: one.name, areas: [one.id], holder: held[one.id] || "" })), empty = buildModel(shapes, rows({}));
  for (const [west, east] of seam) for (const [a, b] of [[west, east], [east, west]]) { const x = empty.sides.get(a)[0], y = empty.sides.get(b)[0]; for (const [p, q] of [[x, y], [y, x]]) { if (!empty.nextTo.has(p)) empty.nextTo.set(p, new Set()); empty.nextTo.get(p).add(q); } }
  // The area a town stands in; the nearest, should its spot be in the water.
  const km = (lng, lat) => placeOf(lng, lat), at = ({ lng, lat }) => { const [x, y] = km(lng, lat); return empty.provinces.find(({ shape }) => [x, x + WORLD_KM].some((X) => inside(shape.near, X, y)))?.id || areas.reduce((best, one) => (Math.hypot(one.lng - lng, one.lat - lat) < Math.hypot(best.lng - lng, best.lat - lat) ? one : best)).id; };
  const held = houses.length ? window.shares(areas, empty.nextTo, houses) : heldBy(towns.map((one) => ({ ...one, area: at(one), many: one.many || holdsFor(one.people) })), areas, empty.nextTo), model = buildModel(shapes, rows(held), { people: (id) => (towns.some((one) => at(one) === id) ? 1 : 0) });
  // (A border that is there twice is no coast, and between two holders it is their border.)
  for (const [west, east] of seam) { const [a, b] = [west, east].map((n) => model.sides.get(n)[0]); model.sides.set(west, [a, b]); model.sides.set(east, [b, a]); if (model.holderOf.get(a) !== model.holderOf.get(b)) model.between.push(west, east); else { const own = model.holderOf.get(a); if (!model.within.has(own)) model.within.set(own, []); model.within.get(own).push(west, east); } }
  const [mx, my] = km(...middle), view = { x: mx, y: my, k: wide / WORLD_KM, width: w, height: h, ratio, ball: false }, his = new Map(towns.filter((one) => one.his).map((one) => [one.holder, 3])); canvas.width = w * ratio; canvas.height = h * ratio; canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
  const picked = pick ? areas.find((one) => one.name === pick)?.id || null : null, seams = new Map([...towns, ...houses].map((one) => [one.holder, one.colour]));
  paint(g, model, view, { land: open, pick: picked, recolour: seams, beside: new Set(open ? towns.filter((one) => one.his).map((one) => one.holder) : []), strong: his.size && !open ? { regions: new Map(), countries: his } : null, off: [], bars: [], lift: 1 });
  // --- What the Earth's code leaves out from so far off, and an empty planet needs: the lines between areas nobody holds, and what those lands are called. ---
  const free = linePath(shapes.near, model.within.get("") || []), loose = lands ? landsOn(place).map((one) => { const own = areas.filter((each) => each.land === one.id && !held[each.id] && each.id !== picked); return own.length ? { name: one.name, spot: nameSpot(outlineOf(shapes, own.map(({ id }) => id)).map((ring) => pointsOf(shapes.far, ring)), 0.3) } : null; }).filter(Boolean) : [];
  for (const one of turnsOf(view, { east: shapes.east, past: 90 })) {
    const k = one.k * ratio; g.setTransform(k, 0, 0, k, (w / 2) * ratio - one.x * k, (h / 2) * ratio - one.y * k); g.strokeStyle = "#1c262e"; g.lineWidth = 1.1 / one.k; g.stroke(free);
    // (Land that lies over the end of the map is one land: no edge runs through it there.)
    const joined = open ? seam.flat().filter((n) => model.holderOf.get(model.sides.get(n)[0]) === open && model.holderOf.get(model.sides.get(n)[1]) === open) : []; if (joined.length) { const line = linePath(shapes.near, joined); g.strokeStyle = seams.get(open); g.lineWidth = 3.4 / one.k; g.stroke(line); g.strokeStyle = "#0f1a22"; g.lineWidth = 1.3 / one.k; g.stroke(line); g.strokeStyle = "#1c262e"; g.lineWidth = 1.1 / one.k; }
    if (open) for (const country of model.countries) if (country.name && country.name !== open && seams.has(country.name)) g.stroke(landPath(country.shape, true));
    g.setTransform(ratio, 0, 0, ratio, 0, 0); g.textAlign = "center"; g.textBaseline = "middle"; const px = (x, y) => [(x - one.x) * one.k + w / 2, (y - one.y) * one.k + h / 2];
    for (const { name: text, spot: [x, y, half] } of loose) { const size = Math.min(15, (2 * half * one.k * 0.95) / (text.length * 0.5)); if (size < 9) continue; g.font = `600 ${size.toFixed(1)}px ${FONT}`; g.fillStyle = "#94a0a9"; g.fillText(text, ...px(x, y)); }
    // A town: a ring as wide as it is large, and how many live there.
    for (const town of towns) if (town.lng !== undefined) { const [x, y] = px(...km(town.lng, town.lat)), r = 3.2 + 1.1 * Math.log10(Math.max(1, town.people / 1000)); g.beginPath(); g.arc(x, y, r + 1.6, 0, 7); g.fillStyle = "#10161b"; g.fill(); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = town.his ? "#ffc04a" : "#f3f1ea"; g.fill(); g.beginPath(); g.arc(x, y, r * 0.42, 0, 7); g.fillStyle = "#10161b"; g.fill(); }
    if (capital) { const [x, y] = px(...km(...capital.at)); g.beginPath(); g.arc(x, y, 7, 0, 7); g.fillStyle = "#10161b"; g.fill(); g.beginPath(); g.arc(x, y, 5.2, 0, 7); g.fillStyle = "#ffc04a"; g.fill(); }
  }
  return { areas: areas.length, held: Object.fromEntries(model.countries.map((one) => [one.name || "nobody", one.provinces.map(({ id }) => name.get(id))])), kilobytes: Math.round(JSON.stringify(file).length / 1024) };
};
/** A people's home shared out among those who hold it: `houses` [{ holder, share, from }], each round the area it begins in, by turns, until nothing is free. */
window.shares = (areas, nextTo, houses) => {
  const held = {}, own = houses.map(({ holder, from }) => { const id = areas.find((one) => one.name === from).id; held[id] = holder; return [id]; }), at = new Map(areas.map((one) => [one.id, one])), apart = (a, b) => Math.hypot((((a.lng - b.lng + 540) % 360) - 180) * Math.cos(((a.lat + b.lat) / 2) * (Math.PI / 180)), a.lat - b.lat);
  for (let going = true; going;) { going = false; const order = houses.map((_, n) => n).sort((a, b) => own[a].length / houses[a].share - own[b].length / houses[b].share); for (const n of order) { const free = [...new Set(own[n].flatMap((id) => [...(nextTo.get(id) || [])]))].filter((id) => !held[id]); if (!free.length) continue; const next = free.reduce((best, id) => (apart(at.get(id), at.get(own[n][0])) < apart(at.get(best), at.get(own[n][0])) ? id : best)); held[next] = houses[n].holder; own[n].push(next); going = true; break; } }
  return held;
};
window.ready = true;
