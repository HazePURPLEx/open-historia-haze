/*! Open Historia — everybody else on the one zoom: their fleets, and the stars they live at © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A flat canvas of its own under the player's ships. Each in its owner's own colour, and never in gold, which is the player's: a fleet with its road and the day it arrives, and a ring round a
// star where somebody else's people live. Who they are is runtime/space/map/others.js's. Drawn again only when he moves the picture or a day has gone by; fleets close together are one.
import { pointsOf } from "./alongLanes.js";
import { shareOn, fewOf } from "../ships/formation.js";
import { drawMarks } from "../ships/drawFleet.js";
import { clamp, ln, smooth } from "./levels.js";

const MARK = 11, APART = 12, NEAR = 26, TAU = Math.PI * 2;
/** "r,g,b" of a CSS colour, as #rrggbb or rgb(). */
export const rgbOf = (colour) => { const hex = /^#([0-9a-f]{6})$/i.exec(colour || ""); return hex ? [0, 2, 4].map((at) => parseInt(hex[1].slice(at, at + 2), 16)).join() : /(\d+)[ ,]+(\d+)[ ,]+(\d+)/.exec(colour || "")?.slice(1, 4).join() || "205,213,220"; };
/** Rows { x, y, … } that lie close together are one group, found by the squares of a grid: [{ x, y, all }]. */
export const grouped = (rows, near = NEAR) => {
  const squares = new Map(), groups = []; for (const row of rows) {
    const a = Math.floor(row.x / near), b = Math.floor(row.y / near); let its = null;
    for (let i = a - 1; i <= a + 1 && !its; i += 1) for (let j = b - 1; j <= b + 1 && !its; j += 1) its = squares.get(`${i}:${j}`)?.find((one) => Math.hypot(one.x - row.x, one.y - row.y) < near) || null;
    if (its) its.all.push(row); else { its = { x: row.x, y: row.y, all: [row] }; groups.push(its); const key = `${a}:${b}`; if (!squares.has(key)) squares.set(key, []); squares.get(key).push(its); }
  } return groups;
};

/** `roadOf(one)`: the way a fleet takes over the map's own ground, (share) => { x, y }, or null. */
export const createOthersOn = (canvas, { roadOf }) => {
  const g = canvas.getContext("2d"); let what = { date: "", fleets: [], stars: [] }, drawn = "", blank = true, hits = [], words = [], roads = new Map();
  return {
    /** { date, fleets: rows of fleetsOfOthers, each with `colour` and `says`, stars: [{ star, colours }], pick } */
    show: (next) => { what = next; drawn = ""; roads = new Map(); },
    draw: ({ view, W, H, R, l, lean, seenAt, spotOf, home }) => {
      const as = !what.fleets.length && !what.stars.length ? "" : [view.x, view.y, view.far, W, H, R, lean, home].join(); if (as === drawn && (as || blank)) return; drawn = as; hits = []; words = [];
      const wide = Math.round(W * R), high = Math.round(H * R); if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high; } else { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, wide, high); } blank = true; if (!as) return; blank = false;
      g.setTransform(R, 0, 0, R, 0, 0); g.lineJoin = "round"; g.textBaseline = "middle"; const seen = (p) => seenAt(view, W, H, p.x, p.y), inside = (p, more = 40) => p.deep > 0.1 && p.x > -more && p.y > -more && p.x < W + more && p.y < H + more;
      const among = smooth(ln(1.1), ln(0.35), l) * smooth(ln(0.005), ln(0.022), l), apart = smooth(ln(0.35), ln(0.8), l);
      for (const { star, colours } of apart > 0.02 ? what.stars : []) { const p = spotOf(star), at = p && seen(p); if (!at || !inside(at)) continue; g.globalAlpha = apart; g.lineWidth = 2; colours.forEach((colour, n) => { const part = TAU / colours.length; g.strokeStyle = `rgb(${rgbOf(colour)})`; g.beginPath(); g.arc(at.x, at.y, 14, n * part, (n + 1) * part); g.stroke(); }); }
      const rows = []; for (const one of what.fleets) {
        const ink = rgbOf(one.colour); if (!one.flying) { const p = spotOf(one.from), at = p && seen(p), much = Math.max(among, apart); if (at && much > 0.02 && inside(at)) rows.push({ one, ink, x: at.x - ((p.size || 0) / view.far) * at.k * 0.75 - 13, y: at.y + 11, way: 168, much }); continue; }
        if (!roads.has(one.id)) { const way = roadOf(one); roads.set(one.id, way && { way, points: pointsOf(way, 40) }); } const road = roads.get(one.id), share = shareOn(one, what.date); if (!road || share === null) continue;
        const points = road.points.map((p) => ({ ...seen(p), share: p.share })), much = one.far ? Math.max(apart, among) : among; if (much < 0.02 || Math.hypot(points[0].x - points.at(-1).x, points[0].y - points.at(-1).y) < 34) continue;
        for (const [from, to, dash, strong] of [[0, share, [], 0.55], [share, 1, [3, 5], 0.8]]) { g.globalAlpha = much * strong; g.strokeStyle = `rgb(${ink})`; g.lineWidth = 1.5; g.setLineDash(dash); g.beginPath(); let on = false; for (const p of [seen(road.way(from)), ...points.filter((p) => p.share > from && p.share < to), seen(road.way(to))]) { if (p.deep < 0.1) { on = false; continue; } if (on) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y); on = true; } g.stroke(); } g.setLineDash([]);
        const at = seen(road.way(share)), next = seen(road.way(Math.min(1, share + 0.01))); if (inside(at)) rows.push({ one, ink, x: at.x, y: at.y, way: (Math.atan2(at.y - next.y, next.x - at.x) * 180) / Math.PI, much });
      }
      for (const { x, y, all } of grouped(rows)) {
        const { one, ink, way, much } = all.find((row) => row.one.id === what.pick) || all[0], box = drawMarks(g, fewOf(one.ships).slice(0, all.length > 1 ? 1 : 3), { x, y, way, size: MARK, apart: APART, ink, burn: one.flying ? 1 : 0, alpha: much }); if (one.id === what.pick) { g.globalAlpha = much; g.strokeStyle = `rgb(${ink})`; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 17, 0, TAU); g.stroke(); }
        hits.push({ x, y, id: one.id }); const lines = all.length > 1 ? [`${all.length} fleets`] : [one.title, ...(one.says ? [one.says] : [])], low = (box ? box[3] : y) + 13;
        lines.forEach((text, n) => { g.font = `${n ? 600 : 700} ${n ? 12 : 13}px Figtree, system-ui, sans-serif`; const half = g.measureText(text).width / 2, top = low + n * 18; g.globalAlpha = clamp(much * (n ? 0.85 : 1), 0, 1); g.textAlign = "center"; g.lineWidth = 3; g.strokeStyle = "rgba(7,9,12,.85)"; g.strokeText(text, x, top); g.fillStyle = n ? "#dfe4e8" : `rgb(${ink})`; g.fillText(text, x, top); words.push([x - half, top - 9, x + half, top + 9]); });
      }
      g.globalAlpha = 1;
    },
    /** What a point of the picture is on: the id of a fleet, or "". */
    at: (x, y) => hits.find((one) => Math.hypot(one.x - x, one.y - y) < 18)?.id || "",
    /** Where a fleet is in the picture, { x, y, r }, or null. */
    where: (id) => { const one = hits.find((hit) => hit.id === id); return one ? { x: one.x, y: one.y, r: 17 } : null; },
    covers: () => words,
  };
};
