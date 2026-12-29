/*! Open Historia — his robots on the flat Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each squad a small badge in the province it works in (docs/integration/robots/plan.md): the look of the counters he picked (counters.js,
// style 2), its icon on gold and how many there are, or the name of one by itself. From far off, all a country has is one badge. What they
// do is on the province's card, and beside the pointer. Where they are is runtime/regions/his/robots.js; this only draws.
import { shortly } from "./armyUnits.js";
import { icon, plate } from "./counters.js";
import { provinceAt } from "./model.js";
import { PICKED, PROVINCE_LINES } from "./paint.js";
import { putOn, spotOn } from "./onBall.js";

const FONT = "Figtree, system-ui, sans-serif", HIGH = 24, ICON = 23, GAP = 4, LONG = 14;
const nameOf = (name) => (name.length > LONG ? `${name.slice(0, LONG - 1).trim()}…` : name);
// What a badge says: how many, or who it is.
const labelOf = (rows) => { const count = rows.reduce((sum, one) => sum + one.count, 0); return count === 1 ? nameOf(rows[0].name) : shortly(count); };
const iconOf = (rows) => (rows[0].big ? "golem" : "robot");
const badgeOf = (rows) => ({ icon: iconOf(rows), label: labelOf(rows), many: rows.length, rows });
// (Near enough, and the same wherever it is worked out: the canvas isn't asked.)
export const wideOf = ({ label }, s = 1) => (label ? ICON + 13 + label.length * 7.4 : ICON) * s;

// Where each badge stands, on the screen: [{ x, y, s, w, h, icon, label, many, rows, at }], `at` the province or the country. `robots`: Map(province id → rows).
// Under the name of its place, or beside or over it where that is on another name, a badge, one of the map's buttons (`off`) or him. A small country far off has the icon alone.
export const squadsAt = (model, view, { robots, land = null, pick = null, lift = 1, phone = false, him = null, off = [] } = {}) => {
  const out = [], s = phone ? 0.86 : 0.92, h = HIGH * s, put = (x, y) => putOn(view, x, y);
  const full = (view.named || []).map(({ x, y, half, size }) => { const [px, py] = put(x, y); return { x: px, y: py, w: half * 2, h: size }; });
  for (const [left, top, right, bottom] of off) full.push({ x: (left + right) / 2, y: (top + bottom) / 2, w: right - left, h: bottom - top });
  if (him && (land || view.k > PROVINCE_LINES)) { const [x, y] = put(him.x, him.y); full.push({ x, y, w: 16, h: 16 }); }
  const clear = (x, y, w) => full.every((one) => Math.abs(one.x - x) >= (one.w + w) / 2 || Math.abs(one.y - y) >= (one.h + h) / 2);
  const seen = (x, y, w) => x - w / 2 > 0 && x + w / 2 < view.width && y - h / 2 > 0 && y + h / 2 < view.height;
  const whose = (x, y) => provinceAt(model, ...spotOn(view, x, y))?.holder || "";
  // (Under its name as it is written now, and on the spot itself where it is too small to have one.)
  const written = (spot) => (view.named || []).find((one) => one.x === spot[0] && one.y === spot[1]), room = (spot) => { const name = written(spot); return { down: name ? (name.size + h) / 2 + 2 : 3, beside: name?.half || 0 }; };
  const add = (badges, x, y, at, { of, down, beside = 0 }) => {
    const wide = badges.reduce((sum, one) => sum + wideOf(one, s), 0) + GAP * (badges.length - 1), side = beside + wide / 2 + 6;
    // (Where he can see it, on its own land, off whatever else is there, and as near as may be.)
    const cost = ([a, b], n) => (whose(x + a, y + b) === of ? 0 : 60) + (clear(x + a, y + b, wide) ? 0 : 50) + (seen(x + a, y + b, wide) || !seen(x, y, 0) ? 0 : 70) + n, step = Math.max(down, 18), all = [[0, down], [0, step + 9], [side, 0], [-side, 0], [wide / 2, step], [-wide / 2, step], [0, -step], [0, step * 2], [-side, step / 2], [side, step / 2], [0, step * 4], [0, step * 6], [side * 2, 0], [-side * 2, 0]];
    const [dx, dy] = all.map((one, n) => [cost(one, n), one]).sort((a, b) => a[0] - b[0])[0][1];
    let left = x + dx - wide / 2;
    for (const one of badges) { const w = wideOf(one, s); out.push({ ...one, at, s, w, h, x: left + w / 2, y: y + dy }); left += w + GAP; }
    full.push({ x: x + dx, y: y + dy, w: wide, h });
  };
  const mine = [...(robots || [])].flatMap(([id, rows]) => { const province = model.province.get(id); return province && rows.length ? [{ province, rows: [...rows].sort((a, b) => b.count - a.count || (a.name < b.name ? -1 : 1)) }] : []; });
  if (!land && view.k < PROVINCE_LINES) {
    const by = new Map();
    for (const { province, rows } of mine) by.set(province.holder, [...(by.get(province.holder) || []), ...rows]);
    for (const [holder, rows] of by) {
      const country = model.country.get(holder);
      if (!country) continue;
      const [x, y] = country.shape.name, box = view.homeAt && holder === view.homeName ? view.homeAt : null, badge = badgeOf(rows.sort((a, b) => b.count - a.count));
      if (!box && (country.main[2] - country.main[0]) * view.k < wideOf(badge, s) + 12) badge.label = "";
      if (box) add([badge], (box[0] + box[2]) / 2, box[3], holder, { of: "", down: h / 2 + 2 }); else add([badge], ...put(x, y), holder, { of: holder, ...room(country.shape.name) });
    }
  } else for (const { province, rows } of mine) {
    if (land && province.holder !== land) continue;
    const [x, y, half] = province.shape.name, wideEnough = Math.max(60, 2 * half * view.k * 1.15);
    const each = rows.map((one) => badgeOf([one])), wide = each.reduce((sum, one) => sum + wideOf(one, s) + GAP, -GAP);
    const [px, py] = put(x, y);
    add(each.length === 1 || wide <= wideEnough ? each : [badgeOf(rows)], px, py - (province.id === pick ? lift * 4 : 0), province.id, { of: province.holder, ...room(province.shape.name) });
  }
  return out.filter((one) => one.x > -80 && one.x < view.width + 80 && one.y > -30 && one.y < view.height + 30);
};
export const squadUnder = (badges, [x, y]) => [...badges].reverse().find((one) => Math.abs(one.x - x) <= one.w / 2 && Math.abs(one.y - y) <= one.h / 2) || null;

export const paintSquads = (g, badges, view, over = null) => {
  g.save();
  g.setTransform(view.ratio, 0, 0, view.ratio, 0, 0);
  g.lineJoin = "round";
  for (const one of badges) {
    const left = one.x - one.w / 2;
    plate(g, one.x, one.y, one.w, one.h, one.s, { colour: PICKED, his: true, many: one.label ? one.many : 1 }, ICON, 7);
    icon(g, one.icon, left + (ICON / 2) * one.s, one.y, 17 * one.s, 1);
    g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = "#f3f1ea"; g.font = `700 ${12.5 * one.s}px ${FONT}`;
    if (one.label) g.fillText(one.label, left + (ICON + 6) * one.s, one.y + 0.5, one.w - (ICON + 9) * one.s);
  }
  // Under the pointer: who they are and what they do, a line each.
  if (over) {
    const lines = over.rows.slice(0, 4).map((row) => `${row.name}${row.count > 1 ? ` ×${row.count.toLocaleString("en-GB")}` : ""}${row.say ? `: ${row.say}` : ""}`).map((line) => (line.length > 64 ? `${line.slice(0, 63).trim()}…` : line));
    if (over.rows.length > 4) lines.push(`+${over.rows.length - 4}`);
    g.font = `600 13px ${FONT}`; g.textAlign = "left"; g.textBaseline = "middle";
    const wide = Math.max(...lines.map((line) => g.measureText(line).width)) + 20, high = lines.length * 18 + 12, x = Math.max(4, Math.min(view.width - wide - 4, over.x - wide / 2)), y = over.y - over.h / 2 - high - 6 > 4 ? over.y - over.h / 2 - high - 6 : over.y + over.h / 2 + 6;
    g.fillStyle = "rgba(10,13,16,.94)"; g.beginPath(); g.roundRect(x, y, wide, high, 8); g.fill();
    g.fillStyle = "#f3f1ea"; lines.forEach((line, at) => g.fillText(line, x + 10, y + 15 + at * 18));
  }
  g.restore();
};
