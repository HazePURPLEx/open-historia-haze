/*! Open Historia — connections: what is built between places © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map redesign (docs/map-redesign.md, stage 4: "connections"): the roads, railways, pipelines, power lines, canals
// and undersea cables built in play, between two places, kept for the story and the AI (not drawn on the map: "they kinda look horrible", 2026-12-13).
//
// world.connections = [{ id, kind, from, to, owner, status, built, note }]
//   from, to   places by their exact names: a city, a structure (world.markers) or a region ("Name (Country)" where a
//              region's name is shared). The map finds them (connectionEnds); one it cannot find is not drawn.
//   status     planned, building, built, damaged or destroyed
//
// The Advisor's [CONNECTION] lines and a time skip's "connection" lines add and change them. A line is filed only when
// both its places are ones the game knows (the filer is handed placeOf).
//
// Pure, and loads in plain Node.
import { lineBody, taggedLine, wordLine } from "./recordLine.js";

export const CONNECTION_KINDS = Object.freeze(["road", "rail", "pipeline", "power", "canal", "cable"]);
export const CONNECTION_WORDS = Object.freeze({ road: "Road", rail: "Railway", pipeline: "Pipeline", power: "Power line", canal: "Canal", cable: "Undersea cable" });
export const CONNECTION_STATUSES = Object.freeze(["planned", "building", "built", "damaged", "destroyed"]);
export const CONNECTIONS_MOST = 300;

const clean = (value, most = 120) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const fold = (value) => clean(value).toLowerCase();
// A kind by its exact key ("rail") or its exact label ("Railway"); nothing guessed from other words.
export const connectionKindOf = (value) => (CONNECTION_KINDS.includes(fold(value)) ? fold(value) : CONNECTION_KINDS.find((kind) => CONNECTION_WORDS[kind].toLowerCase() === fold(value)) ?? "");

const keyOf = (c) => `${c.kind}|${fold(c.from)}|${fold(c.to)}`;
const normalizeConnection = (raw) => {
  const kind = connectionKindOf(raw?.kind);
  const from = clean(raw?.from, 120);
  const to = clean(raw?.to, 120);
  if (!kind || !from || !to || fold(from) === fold(to)) return null;
  const status = CONNECTION_STATUSES.includes(fold(raw?.status)) ? fold(raw.status) : "built";
  return { id: clean(raw?.id, 80) || `${kind}:${fold(from)}:${fold(to)}`.replace(/\s+/g, "-"), kind, from, to, owner: clean(raw?.owner, 80), status, built: clean(raw?.built, 20), note: clean(raw?.note, 200) };
};
export const normalizeConnections = (raw) => {
  const seen = new Set();
  const out = [];
  for (const entry of Array.isArray(raw) ? raw : []) {
    const c = normalizeConnection(entry);
    if (!c || seen.has(keyOf(c))) continue;
    seen.add(keyOf(c));
    out.push(c);
  }
  return out.slice(-CONNECTIONS_MOST);
};

// --- Lines -----------------------------------------------------------------------------------------------------------
//   [CONNECTION] rail | from: Berlin | to: Warsaw | owner: Germany | status: building | note: a high-speed line
//   [CONNECTION] remove | pipeline | from: … | to: …
// A time skip writes them untagged, starting "connection". A connection is the same one by its kind and its two places
// (either way round): a line naming one already kept changes it.
const TAGGED = taggedLine("CONNECTIONS?");
const SKIP_LINE = wordLine("connections?");
export const readConnectionLines = (text, { tagged = true } = {}) => {
  const ops = [];
  for (const line of String(text ?? "").replace(/\r/g, "").split("\n")) {
    const match = line.match(tagged ? TAGGED : SKIP_LINE);
    if (!match) continue;
    const parts = lineBody(match[1]).replace(/^\|\s*/, "").split("|").map((part) => part.trim()).filter(Boolean);
    let remove = false;
    if (fold(parts[0]) === "remove") { remove = true; parts.shift(); }
    const kind = connectionKindOf(parts.shift());
    const fields = {};
    for (const part of parts) {
      const colon = part.indexOf(":");
      if (colon > 0) fields[fold(part.slice(0, colon))] = part.slice(colon + 1).trim();
    }
    if (kind && fields.from && fields.to) ops.push({ remove, kind, from: fields.from, to: fields.to, owner: fields.owner, status: fields.status, note: fields.note });
  }
  return ops;
};
export const withoutConnectionLines = (reply) => String(reply ?? "").replace(/\r/g, "").split("\n").filter((line) => !TAGGED.test(line)).join("\n").replace(/\n{3,}/g, "\n\n").trim();

// The lines applied. `placeOf(name)` gives a place's own name for a name the game knows, "" for none: a connection is
// filed only between two such places. { connections, changed, notes }
export const applyConnectionOps = (raw, ops, { date = "", placeOf = (n) => n } = {}) => {
  let list = normalizeConnections(raw);
  const notes = [];
  for (const op of Array.isArray(ops) ? ops : []) {
    const from = placeOf(op.from);
    const to = placeOf(op.to);
    if (!from || !to) continue;
    const same = (c) => c.kind === op.kind && ((fold(c.from) === fold(from) && fold(c.to) === fold(to)) || (fold(c.from) === fold(to) && fold(c.to) === fold(from)));
    const was = list.find(same);
    if (op.remove) {
      if (!was) continue;
      list = list.filter((c) => c !== was);
      notes.push(`${CONNECTION_WORDS[op.kind]} ${from} to ${to} removed`);
      continue;
    }
    const made = normalizeConnection({ ...(was ?? {}), kind: op.kind, from: was?.from ?? from, to: was?.to ?? to, owner: op.owner ?? was?.owner, status: op.status ?? was?.status, note: op.note ?? was?.note, built: was?.built || date });
    if (!made) continue;
    if (was && JSON.stringify(made) === JSON.stringify(was)) continue;
    list = was ? list.map((c) => (c === was ? made : c)) : [...list, made];
    notes.push(`${CONNECTION_WORDS[op.kind]} ${from} to ${to}: ${made.status}`);
  }
  return { connections: normalizeConnections(list), changed: notes.length > 0, notes };
};

// --- On the map ------------------------------------------------------------------------------------------------------

// Each connection with its two ends found: [{ ...connection, a: [lng, lat], b: [lng, lat] }], those not found left out.
// `pointOf(name)` gives a place's [lng, lat], or null.
export const connectionEnds = (raw, pointOf) => normalizeConnections(raw)
  .map((c) => ({ ...c, a: pointOf(c.from), b: pointOf(c.to) }))
  .filter((c) => Array.isArray(c.a) && Array.isArray(c.b));

// A gentle bow between two points (so lines between the same places do not sit on each other, and a long one reads as
// a route, not a ruler line): `steps` points along a quadratic curve bent `bend` of its length to one side.
export const bowedLine = (a, b, { bend = 0.08, steps = 16 } = {}) => {
  const [x1, y1] = a;
  const [x2, y2] = b;
  const length = Math.hypot(x2 - x1, y2 - y1);
  if (!(length > 0)) return [a, b];
  const cx = (x1 + x2) / 2 - ((y2 - y1) / length) * length * bend;
  const cy = (y1 + y2) / 2 + ((x2 - x1) / length) * length * bend;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    return [(1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t ** 2 * x2, (1 - t) ** 2 * y1 + 2 * (1 - t) * t * cy + t ** 2 * y2];
  });
};

// --- What the AI is told ---------------------------------------------------------------------------------------------

const GRAMMAR = "Connections are what is built between two places: roads, railways, pipelines, power lines, canals and undersea cables. The game keeps them and draws them on the map. When one is planned, begun, finished, damaged or destroyed, a line:";
const LINE = "<road, rail, pipeline, power, canal or cable> | from: <a city as the map names it (its own language: Warszawa, Moskva, München), a structure, a region, or a country for its capital> | to: <the same> | owner: <country> | status: <planned, building, built, damaged or destroyed> | note: <a few words>";
const listed = (raw) => normalizeConnections(raw).slice(-24).map((c) => `${CONNECTION_WORDS[c.kind]} ${c.from} to ${c.to} (${c.status}${c.owner ? `, ${c.owner}` : ""})`);

export const advisorConnectionsBlock = (raw) => [
  "[Connections, Kept by the Game]",
  listed(raw).length ? `Kept: ${listed(raw).join("; ")}.` : "",
  `${GRAMMAR} [CONNECTION] ${LINE}. To take one off the map: [CONNECTION] remove | <kind> | from: … | to: ….`,
].filter(Boolean).join("\n");

export const skipConnectionsBlock = (raw) => [
  "[Connections This Period]",
  listed(raw).length ? `Kept: ${listed(raw).join("; ")}.` : "None are kept yet.",
  `${GRAMMAR} put it among characterUpdates as: connection | ${LINE}. For what changed this period only: a line begun or finished, a pipeline cut, a bridge or railway bombed.`,
].join("\n");
