// PROTOTYPE of the counters: three styles, chosen by window.STYLE. (look/counters: pictures for him to pick from, not for the trunk.)
import { along, longOf } from "./battle.js";
import { mix } from "./paint.js";
import { UNIT_ICONS } from "./unitIcons.js";

const FONT = "Figtree, Inter, system-ui, sans-serif", INK = "#0b0f13";
const paths = new Map();
const iconOf = (key) => { if (!paths.has(key)) paths.set(key, new Path2D(UNIT_ICONS[key] || UNIT_ICONS.infantry)); return paths.get(key); };
// (All are drawn facing right, and turned to face the enemy.)
export const drawIcon = (g, key, x, y, size, colour, face = 1) => { g.save(); g.translate(x, y); if (face < 0) g.scale(-1, 1); g.scale(size / 512, size / 512); g.translate(-256, -256); g.fillStyle = colour; g.fill(iconOf(key)); g.restore(); };
const said = (thousands) => (thousands >= 1 ? `${Math.round(thousands)}k` : `${Math.round(thousands * 1000)}`);

export const SIZES = { a: [66, 34], b: [72, 28], c: [36, 36] };
// One counter, upright, its middle at x, y.
export const counter = (g, x, y, s, unit, style) => {
  const [w0, h0] = SIZES[style], w = w0 * s, h = h0 * s, { icon, thousands, condition = 100, colour, mine } = unit;
  const box = (dx, dy, grow, r) => { g.beginPath(); g.roundRect(x - w / 2 - grow + dx, y - h / 2 - grow + dy, w + grow * 2, h + grow * 2, r); };
  g.textBaseline = "middle"; g.textAlign = "left";
  if (style === "a") {
    g.fillStyle = "rgba(5,8,10,.35)"; box(0, 2.5 * s, 1.5 * s, 6 * s); g.fill();
    g.fillStyle = mine ? "#f4f1e6" : INK; box(0, 0, 1.6 * s, 6.5 * s); g.fill();
    g.fillStyle = mix(colour, INK, mine ? 0.2 : 0.38); box(0, 0, 0, 5 * s); g.fill();
    g.save(); box(0, 0, 0, 5 * s); g.clip(); g.fillStyle = "rgba(8,11,14,.34)"; g.fillRect(x - w / 2, y + h / 2 - 5 * s, w, 5 * s); g.fillStyle = condition > 60 ? "#ffffff" : condition > 30 ? "#ffd27a" : "#ff8a7a"; g.fillRect(x - w / 2, y + h / 2 - 5 * s, (w * condition) / 100, 5 * s); g.restore();
    drawIcon(g, icon, x - w / 2 + 17 * s, y - 2.5 * s, 23 * s, "#fff", unit.face);
    g.font = `800 ${13 * s}px ${FONT}`; g.fillStyle = "#fff"; g.fillText(said(thousands), x - w / 2 + 30 * s, y - 2 * s);
  } else if (style === "b") {
    g.fillStyle = "rgba(5,8,10,.35)"; box(0, 2.5 * s, 1 * s, 9 * s); g.fill();
    g.fillStyle = "#12181e"; box(0, 0, 0, 8 * s); g.fill();
    g.save(); box(0, 0, 0, 8 * s); g.clip(); g.fillStyle = mix(colour, INK, mine ? 0.12 : 0.22); g.fillRect(x - w / 2, y - h / 2, 27 * s, h); g.restore();
    g.lineWidth = 1.4 * s; g.strokeStyle = mine ? "#f4f1e6" : mix(colour, "#ffffff", 0.18); box(0, 0, -0.2 * s, 8 * s); g.stroke();
    drawIcon(g, icon, x - w / 2 + 13.5 * s, y, 19 * s, "#fff", unit.face);
    g.font = `700 ${12.5 * s}px ${FONT}`; g.fillStyle = "#f3f1ea"; g.fillText(said(thousands), x - w / 2 + 33 * s, y - 2.5 * s);
    g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(x - w / 2 + 33 * s, y + 7 * s, 26 * s, 2.4 * s); g.fillStyle = condition > 60 ? "#e9ecef" : condition > 30 ? "#ffc04a" : "#ff7b6b"; g.fillRect(x - w / 2 + 33 * s, y + 7 * s, (26 * s * condition) / 100, 2.4 * s);
  } else {
    const r = w / 2;
    g.fillStyle = "rgba(5,8,10,.35)"; g.beginPath(); g.arc(x, y + 2.5 * s, r + 1.5 * s, 0, 6.3); g.fill();
    g.fillStyle = INK; g.beginPath(); g.arc(x, y, r + 1.6 * s, 0, 6.3); g.fill();
    g.fillStyle = mix(colour, INK, mine ? 0.18 : 0.36); g.beginPath(); g.arc(x, y, r - 2.6 * s, 0, 6.3); g.fill();
    g.lineCap = "butt"; g.lineWidth = 2.6 * s; g.strokeStyle = "rgba(255,255,255,.2)"; g.beginPath(); g.arc(x, y, r - 1 * s, 0, 6.3); g.stroke();
    g.strokeStyle = mine ? "#ffe9a8" : "#fff"; g.beginPath(); g.arc(x, y, r - 1 * s, -1.571, -1.571 + (6.283 * condition) / 100); g.stroke();
    drawIcon(g, icon, x, y - 0.5 * s, 21 * s, "#fff", unit.face);
    const text = said(thousands); g.font = `800 ${10.5 * s}px ${FONT}`; g.textAlign = "center"; const wide = g.measureText(text).width + 9 * s;
    g.fillStyle = INK; g.beginPath(); g.roundRect(x - wide / 2, y + r - 5 * s, wide, 13 * s, 4 * s); g.fill(); g.fillStyle = "#fff"; g.fillText(text, x, y + r + 2 * s);
  }
};
// Close up, a counter opens into a card: its badge, its name, how many, and how it is doing.
export const CARD = [172, 58];
export const opened = (g, x, y, s, unit) => {
  const w = CARD[0] * s, h = CARD[1] * s, x0 = x - w / 2, y0 = y - h / 2, { icon, name, thousands, doing, condition = 100, colour, mine } = unit;
  const box = (dy, grow, r) => { g.beginPath(); g.roundRect(x0 - grow, y0 - grow + dy, w + grow * 2, h + grow * 2, r); };
  g.fillStyle = "rgba(5,8,10,.35)"; box(3 * s, 1.5 * s, 10 * s); g.fill();
  g.fillStyle = "#12181e"; box(0, 0, 9 * s); g.fill();
  g.save(); box(0, 0, 9 * s); g.clip(); g.fillStyle = mix(colour, INK, mine ? 0.12 : 0.22); g.fillRect(x0, y0, 54 * s, h); g.restore();
  g.lineWidth = 1.5 * s; g.strokeStyle = mine ? "#f4f1e6" : mix(colour, "#ffffff", 0.18); box(0, 0, 9 * s); g.stroke();
  drawIcon(g, icon, x0 + 27 * s, y, 37 * s, "#fff", unit.face);
  g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = "#f6f4ed"; g.font = `800 ${13 * s}px ${FONT}`; g.fillText(name, x0 + 63 * s, y0 + 14 * s);
  g.fillStyle = "#b9c1c8"; g.font = `600 ${11 * s}px ${FONT}`; g.fillText(`${Math.round(thousands * 1000).toLocaleString("en-GB")} · ${doing}`, x0 + 63 * s, y0 + 30 * s);
  g.fillStyle = "rgba(255,255,255,.16)"; g.beginPath(); g.roundRect(x0 + 63 * s, y0 + 42 * s, 98 * s, 5 * s, 2.5 * s); g.fill();
  g.fillStyle = condition > 60 ? "#eef0f2" : condition > 30 ? "#ffc04a" : "#ff7b6b"; g.beginPath(); g.roundRect(x0 + 63 * s, y0 + 42 * s, (98 * s * condition) / 100, 5 * s, 2.5 * s); g.fill();
};
// The way an army has come: one clean shape, with chevrons moving along it.
export const way = (g, points, colour, wide, now) => {
  const at = (t) => { const f = Math.min(points.length - 1.001, t * (points.length - 1)), n = Math.floor(f), u = f - n, [x, y] = points[n], [a, b] = points[n + 1]; return [x + (a - x) * u, y + (b - y) * u, Math.atan2(b - y, a - x)]; };
  const long = points.reduce((sum, [x, y], n) => (n ? sum + Math.hypot(x - points[n - 1][0], y - points[n - 1][1]) : 0), 0), head = Math.min(0.4, (wide * 2.6) / long), left = [], right = [];
  for (let n = 0; n <= 16; n += 1) { const t = (n / 16) * (1 - head), [x, y, a] = at(t), half = wide * (0.35 + 0.45 * (n / 16)); left.push([x - Math.sin(a) * half, y + Math.cos(a) * half]); right.push([x + Math.sin(a) * half, y - Math.cos(a) * half]); }
  const [hx, hy, ha] = at(1 - head), [tx, ty] = at(1), ring = [...left, [hx - Math.sin(ha) * wide * 1.55, hy + Math.cos(ha) * wide * 1.55], [tx, ty], [hx + Math.sin(ha) * wide * 1.55, hy - Math.cos(ha) * wide * 1.55], ...right.reverse()];
  const trace = () => { g.beginPath(); ring.forEach(([x, y], n) => g[n ? "lineTo" : "moveTo"](x, y)); g.closePath(); };
  g.save(); g.lineJoin = "round"; trace(); g.lineWidth = 3; g.strokeStyle = "rgba(11,15,19,.75)"; g.stroke(); g.fillStyle = colour; g.fill(); trace(); g.clip();
  g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = Math.max(1.4, wide * 0.24); g.lineJoin = "miter";
  for (let d = (now * 26) % 26; d < long; d += 26) { const [x, y, a] = at(d / long); g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-wide * 0.5, -wide * 0.55); g.lineTo(0, 0); g.lineTo(-wide * 0.5, wide * 0.55); g.stroke(); g.restore(); }
  g.restore();
};
// Where each counter belongs: behind its part of the line, upright, and none on another.
export const boxOf = (s, style, open) => { const [w, h] = open ? CARD : SIZES[style]; return [w * s + 6, h * s + (style === "c" && !open ? 14 : 7)]; };
export const placed = (war, view, unitsOf, s, style, open) => {
  const [w0, h0] = open ? CARD : SIZES[style], w = w0 * s + 7, h = h0 * s + (style === "c" && !open ? 15 : 8), all = [], fronts = [...war.fronts.values()];
  for (const side of [0, 1]) {
    const units = unitsOf(side), longs = war.lines.map((line) => longOf(line)), whole = longs.reduce((a, b) => a + b, 0) || 1, front = units.filter((one) => !one.back), back = units.filter((one) => one.back);
    for (const [row, list] of [[0, front], [1, back]]) {
      let at = 0;
      const shares = longs.map((long) => (long / whole) * list.length), counts = shares.map(Math.floor); let left = list.length - counts.reduce((a, b) => a + b, 0);
      for (const n of shares.map((share, n) => [share - Math.floor(share), n]).sort((a, b) => b[0] - a[0]).map(([, n]) => n)) if (left-- > 0) counts[n] += 1;
      counts.forEach((count, n) => { if (!war.lines[n].length) return; const ahead = fronts[n].side === side ? 1 : -1; for (const { x, y, dx, dy } of along(war.lines[n], count)) { const nx = dx * ahead, ny = dy * ahead, gap = (Math.abs(nx) * w) / 2 + (Math.abs(ny) * h) / 2 + 9 * s + row * (Math.abs(nx) * w + Math.abs(ny) * h); all.push({ ...list[at++], side, x: (x - view.x) * view.k + view.width / 2 - nx * gap, y: (y - view.y) * view.k + view.height / 2 - ny * gap, nx, ny, face: nx >= 0 ? 1 : -1 }); } });
    }
  }
  for (let turn = 0; turn < 60; turn += 1) for (let a = 0; a < all.length; a += 1) for (let b = a + 1; b < all.length; b += 1) {
    const p = all[a], q = all[b], ox = w - Math.abs(p.x - q.x), oy = h - Math.abs(p.y - q.y);
    if (ox <= 0 || oy <= 0) continue;
    // (Friends part away from the enemy, never towards him.)
    const across = ox < oy, by = ((across ? ox : oy) / 2) * ((across ? p.x < q.x : p.y < q.y) ? -1 : 1) * 0.6, push = (one, far) => { const ahead = across ? one.nx * far : one.ny * far; return ahead > 0.05 ? [0, far] : [far, 0]; };
    const [mine, over] = push(p, by), [theirs, more] = push(q, -by), dp = mine - (theirs === 0 && mine !== 0 ? more : 0), dq = theirs - (mine === 0 && theirs !== 0 ? over : 0);
    const both = mine === 0 && theirs === 0, axis = across ? "x" : "y";
    p[axis] += both ? by : dp; q[axis] += both ? -by : dq;
  }
  // (Off the names of places, where there is room.)
  for (const one of all) for (const name of view.named || []) { const ox = w / 2 + name.half - Math.abs(one.x - name.x), oy = h / 2 + name.size * 0.6 - Math.abs(one.y - name.y); if (ox > 0 && oy > 0 && oy < h * 0.9) { const by = one.y < name.y ? -oy : oy; if (!all.some((other) => other !== one && Math.abs(other.x - one.x) < w - 4 && Math.abs(other.y - one.y - by) < h - 4)) one.y += by; } }
  return all;
};
// Each goes smoothly on to the nearest place there is for one of its kind, on the map and not the screen, so that moving the map moves
// none of them; and none passes over another on the way.
const where = new Map();
export const eased = (spots, war, view, dt, [w, h]) => {
  const X = (x) => (x - view.x) * view.k + view.width / 2, Y = (y) => (y - view.y) * view.k + view.height / 2, groups = new Map(), out = [];
  spots.forEach((one, n) => { const key = `${one.side}:${one.back ? 1 : 0}`; if (!groups.has(key)) groups.set(key, []); groups.get(key).push({ ...one, key: `${war.id}:${n}` }); });
  for (const list of groups.values()) {
    // (Who is who stays with the unit; only the places are shared out again.)
    const pairs = list.flatMap((unit) => { const was = where.get(unit.key); return list.map((spot, n) => [was ? Math.hypot(X(was.x) - spot.x, Y(was.y) - spot.y) : unit === spot ? 0 : 1e6, unit, n]); }).sort((a, b) => a[0] - b[0]), done = new Set(), used = new Set();
    for (const [, unit, n] of pairs) {
      if (done.has(unit) || used.has(n)) continue;
      done.add(unit); used.add(n);
      const spot = list[n], was = where.get(unit.key), by = was && was.k === view.k ? 1 - Math.exp(-dt * 3.4) : 1, x = was ? X(was.x) + (spot.x - X(was.x)) * by : spot.x, y = was ? Y(was.y) + (spot.y - Y(was.y)) * by : spot.y;
      out.push({ ...unit, x, y, goes: Math.hypot(spot.x - x, spot.y - y) > h * 1.6, nx: spot.nx, ny: spot.ny, face: spot.face });
    }
  }
  for (let turn = 0; turn < 24; turn += 1) for (let a = 0; a < out.length; a += 1) for (let b = a + 1; b < out.length; b += 1) {
    const p = out[a], q = out[b], ox = w - Math.abs(p.x - q.x), oy = h - Math.abs(p.y - q.y);
    // (One on its way somewhere goes by the others.)
    if (ox <= 0 || oy <= 0 || p.goes || q.goes) continue;
    if (ox < oy) { const by = (ox / 2) * (p.x < q.x ? -1 : 1); p.x += by; q.x -= by; } else { const by = (oy / 2) * (p.y < q.y ? -1 : 1); p.y += by; q.y -= by; }
  }
  for (const one of out) where.set(one.key, { x: (one.x - view.width / 2) / view.k + view.x, y: (one.y - view.height / 2) / view.k + view.y, k: view.k });
  return out;
};
// The fighting: thin tracers over the line, and a clean ring where one lands. No smoke.
let shots = [];
export const fighting = (g, war, view, now, dt, s) => {
  const lines = war.lines.filter((line) => line.length), long = lines.reduce((sum, line) => sum + longOf(line) * view.k, 0);
  if (Math.random() < dt * Math.min(26, long / 13)) { const line = lines[Math.floor(Math.random() * lines.length)], at = line[Math.floor(Math.random() * line.length)]; shots.push({ x: at.x, y: at.y, dx: at.dx, dy: at.dy, way: Math.random() < 0.5 ? 1 : -1, at: now, far: 16 + Math.random() * 16, off: (Math.random() - 0.5) * 14 }); }
  shots = shots.filter((one) => now - one.at < 0.75);
  g.save(); g.lineCap = "round";
  for (const one of shots) {
    const x = (one.x - view.x) * view.k + view.width / 2 - one.dy * one.off, y = (one.y - view.y) * view.k + view.height / 2 + one.dx * one.off, t = (now - one.at) / 0.3, dx = one.dx * one.way, dy = one.dy * one.way;
    if (t < 1) { const a = -one.far + t * one.far * 2, b = a + 7; g.globalAlpha = 1; g.strokeStyle = "#fff3cf"; g.lineWidth = 1.5 * s; g.beginPath(); g.moveTo(x + dx * a * s, y + dy * a * s); g.lineTo(x + dx * b * s, y + dy * b * s); g.stroke(); }
    else { const u = (now - one.at - 0.3) / 0.45, ex = x + dx * one.far * s, ey = y + dy * one.far * s; g.globalAlpha = 1 - u; g.strokeStyle = "#ffe2b0"; g.lineWidth = 1.4 * s; g.beginPath(); g.arc(ex, ey, (2 + u * 8) * s, 0, 6.3); g.stroke(); if (u < 0.35) { g.fillStyle = "#fff"; g.beginPath(); g.arc(ex, ey, 2.4 * s, 0, 6.3); g.fill(); } }
  }
  g.restore();
};
