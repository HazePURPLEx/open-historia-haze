/*! Open Historia — the Divine Shield: ground no battlefield can take © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Yes to divine shield" ... "what about the dome?" (a player, 2026-12-07). A
// scenario may put a country under a shield (runtime/warSettings.js
// `shielded`): a dome of light over a city, a barrier round a country. On a
// battlefield its own ground is never taken. The line cannot be pushed into
// it, so no region of it changes hands, no city of it falls and the other
// side's troops stop at its edge. Its own troops fight as any do and may go
// out from it; ground of its that the other side held before the shield was
// raised can still be won back, and is shielded once it is.
//
// Each cell of a battlefield's field is marked with the side whose shielded
// ground it is (field.shield, 1 + the side; 0 for none), from the region under
// it and the country that region belongs to (its lawful sovereign, else who
// holds it). The one place a cell changes hands (field.js write) refuses to
// hand one of those over to the other side.
//
// Pure, and runs in bare node.

import { sideOfName } from "./battle.js";
import { traceContour } from "./field.js";

const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();

// Marks the battle's field with its shielded ground, or clears the mark where nothing on it is shielded.
export const shieldField = (battle, run) => {
  const field = battle?.field;
  if (!field) return;
  const names = Array.isArray(run?.input?.shielded) ? run.input.shielded.map(fold).filter(Boolean) : [];
  if (names.length === 0) {
    field.shield = null;
    return;
  }
  const wanted = new Set(names);
  const { arena } = field;
  const count = arena.ids.length;
  const sideOf = new Uint8Array(count);
  let any = false;
  for (let index = 1; index < count; index += 1) {
    const id = arena.ids[index];
    const owner = run.sovereignOf?.(id) || run.controllerOf?.(id) || "";
    if (!wanted.has(fold(owner))) continue;
    const side = sideOfName(battle, owner);
    if (side !== 0 && side !== 1) continue;
    sideOf[index] = side + 1;
    any = true;
  }
  if (!any) {
    field.shield = null;
    return;
  }
  const shield = new Uint8Array(field.size);
  for (let cell = 0; cell < field.size; cell += 1) shield[cell] = sideOf[arena.region[cell]] ?? 0;
  field.shield = shield;
};

// Whether a cell is shielded ground of its holder's, which the other side may not take.
export const isShieldedFrom = (field, index, holder) => {
  const mark = field.shield ? field.shield[index] : 0;
  return mark > 0 && field.holders[index] === mark - 1 && holder !== mark - 1;
};

// Where the other side's attacks struck a battle's shield this run, for the map to flash there
// (Game/Map/ShieldLayers.jsx): { side, hits: [[lng, lat, n]...] }, the side whose shield it is and at most
// SHIELD_HITS_MOST places, the most struck first, each a few cells across, with how often it was struck. null
// where nothing struck it.
export const SHIELD_HITS_MOST = 24;
const HIT_CELLS = 3;
// And on a battlefield the map draws the line between its sides itself, not the countries' border: so where the
// line runs along a shield, its course goes with it (`edge`: strands of [lng, lat], at most SHIELD_EDGE_POINTS
// points in all), for the map to light it there as it lights the border elsewhere.
export const SHIELD_EDGE_POINTS = 400;
const shieldEdge = (battle) => {
  const field = battle.field;
  const contour = traceContour(field);
  const strands = [];
  let current = null;
  let side = -1;
  const shieldedAt = (cell) => cell >= 0 && field.shield[cell] > 0 && field.holders[cell] === field.shield[cell] - 1;
  for (const strand of contour.strands) {
    current = null;
    for (let at = strand.first; at < strand.first + strand.count; at += 1) {
      const a = contour.cellA[at];
      const b = contour.cellB[at];
      const on = shieldedAt(a) || shieldedAt(b);
      if (!on) {
        current = null;
        continue;
      }
      if (side < 0) side = field.shield[shieldedAt(a) ? a : b] - 1;
      if (!current) {
        current = [];
        strands.push(current);
      }
      current.push([contour.x[at], contour.y[at]]);
    }
  }
  const total = strands.reduce((sum, list) => sum + list.length, 0);
  if (total < 2) return { side, edge: [] };
  const every = Math.max(1, Math.ceil(total / SHIELD_EDGE_POINTS));
  const edge = strands
    .map((list) => list.filter((_, at) => at % every === 0 || at === list.length - 1))
    .filter((list) => list.length >= 2)
    .map((list) => list.map(([x, y]) => {
      const [lng, lat] = battle.place.toLngLat(x, y);
      return [Math.round(lng * 10000) / 10000, Math.round(lat * 10000) / 10000];
    }));
  return { side, edge };
};

export const shieldHits = (battle) => {
  const field = battle?.field;
  if (!field?.shield) return null;
  const traced = shieldEdge(battle);
  if (!field.blocked || field.blocked.size === 0) return traced.edge.length > 0 ? { side: traced.side, hits: [], edge: traced.edge } : null;
  const { cols } = field;
  const places = new Map();
  let side = -1;
  for (const [index, count] of field.blocked) {
    const x = index % cols;
    const y = Math.floor(index / cols);
    const key = `${Math.floor(x / HIT_CELLS)}:${Math.floor(y / HIT_CELLS)}`;
    const place = places.get(key) ?? { x: 0, y: 0, n: 0, cells: 0 };
    place.x += x + 0.5;
    place.y += y + 0.5;
    place.cells += 1;
    place.n += count;
    places.set(key, place);
    if (side < 0) side = field.shield[index] - 1;
  }
  const hits = [...places.values()]
    .sort((a, b) => b.n - a.n)
    .slice(0, SHIELD_HITS_MOST)
    .map((place) => {
      const [lng, lat] = battle.place.toLngLat(place.x / place.cells, place.y / place.cells);
      return [Math.round(lng * 10000) / 10000, Math.round(lat * 10000) / 10000, place.n];
    });
  return { side, hits, ...(traced.edge.length > 0 ? { edge: traced.edge } : {}) };
};
