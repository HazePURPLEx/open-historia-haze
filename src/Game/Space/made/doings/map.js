/*! Open Historia — made worlds: the map of a city, small in the corner and large © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Drawn from the city's own words (city.js), so it is right for every city without anybody drawing one: water, what one walks on, the feet of the houses, the line of the trains. That is painted once; what moves is laid over it.
import { lineOf } from "../city.js";
import { drawSign, KINDS } from "./kinds.js";

const TURN = Math.PI * 2;
/** A people's colours for it. The Liss' are these. */
export const LOOK = Object.freeze({ water: "#0d4650", deep: "#0a363f", walk: "#dbe6e6", edge: "#8fa9ab", house: "#5f9298", tall: "#86b4b7", rail: "#e0b04e", ring: "#e0b04e", light: "#7fe9f2", ink: "#06222a", him: "#ffffff" });

/** `houses`: [[x, z, r] or [x, z, half wide, half deep, turn]]; `dots`: how many points of the picture a metre gets. */
export const paintCity = ({ city, houses = [], box, look = LOOK, dots = 1.6, canvas = document.createElement("canvas") }) => {
  const [x0, x1, z0, z1] = box, c = canvas.getContext("2d"); canvas.width = Math.round((x1 - x0) * dots); canvas.height = Math.round((z1 - z0) * dots); c.fillStyle = look.water; c.fillRect(0, 0, canvas.width, canvas.height); c.setTransform(dots, 0, 0, dots, -x0 * dots, -z0 * dots); c.lineCap = "butt"; c.lineJoin = "round";
  const along = (points, seen = null) => { const line = lineOf(points), [a, b] = seen || [0, line.long], many = Math.max(2, Math.ceil((b - a) / 8)), p = [0, 0, 0, 0]; c.beginPath(); for (let k = 0; k <= many; k += 1) { line.at(a + (k / many) * (b - a), p); c[k ? "lineTo" : "moveTo"](p[0], p[2]); } }, disc = (x, z, r) => { c.beginPath(); c.arc(x, z, r, 0, TURN); };
  const foot = ([x, z, a, b, turn = 0]) => { if (b === undefined) { disc(x, z, a); return; } const s = Math.sin(turn), k = Math.cos(turn); c.beginPath(); for (const [p, q] of [[-a, -b], [a, -b], [a, b], [-a, b]]) c.lineTo(x + p * k - q * s, z + p * s + q * k); c.closePath(); };
  // (What the houses throw into the water, then they themselves.)
  c.fillStyle = look.deep; for (const one of houses) { foot([one[0] + 5, one[1] + 6, ...one.slice(2)]); c.fill(); } for (const one of houses) { foot(one); c.fillStyle = one[3] === undefined && one[2] > 34 ? look.tall : look.house; c.fill(); }
  const paved = (city.ways || []).filter((one) => one.paved), floors = city.floors || [];
  c.strokeStyle = look.edge; for (const one of paved) { along(one.along); c.lineWidth = one.wide + 2.6; c.stroke(); } for (const one of floors) { disc(...one.at, one.r + 1.3); c.fillStyle = look.edge; c.fill(); }
  c.strokeStyle = look.walk; for (const one of paved) { along(one.along); c.lineWidth = one.wide; c.stroke(); } for (const one of floors) { disc(...one.at, one.r); c.fillStyle = look.walk; c.fill(); }
  for (const one of city.pools || []) { disc(one[0], one[1], one[2]); c.fillStyle = look.light; c.fill(); }
  for (const tram of city.trams || []) { along(tram.along, tram.seen); c.strokeStyle = look.ink; c.lineWidth = 5.4; c.stroke(); c.strokeStyle = look.rail; c.lineWidth = 3; c.stroke(); }
  return { canvas, box, dots, look };
};
const mark = (c, one, x, y, s, { on = true, look, chosen = false }) => { c.beginPath(); c.arc(x, y, s + (chosen ? 3.5 : 1.5), 0, TURN); c.fillStyle = chosen ? look.light : look.ink; c.fill(); c.beginPath(); c.arc(x, y, s, 0, TURN); c.fillStyle = on ? KINDS[one.kind].tint : "#7f8d90"; c.fill(); drawSign(c, one.kind, x, y, s * 0.66, look.ink); };
const trace = (c, way, to, look, wide) => { if (!way || way.length < 2) return; for (const [colour, w] of [[look.ink, wide + 3], [look.light, wide]]) { c.beginPath(); way.forEach((p, n) => c[n ? "lineTo" : "moveTo"](...to(...p))); c.strokeStyle = colour; c.lineWidth = w; c.lineJoin = c.lineCap = "round"; c.stroke(); } };
const him = (c, x, y, turn, s, look) => { c.save(); c.translate(x, y); c.rotate(turn); c.beginPath(); c.moveTo(0, -s * 1.25); c.lineTo(s * 0.85, s); c.lineTo(0, s * 0.5); c.lineTo(-s * 0.85, s); c.closePath(); c.fillStyle = look.him; c.strokeStyle = look.ink; c.lineWidth = s * 0.45; c.lineJoin = "round"; c.stroke(); c.fill(); c.restore(); };

/** The small one, round, turned as he is. `size`: its width in points of the screen, `metres`: how far it shows to each side; `trams`: [[x, z, turn], …]. What lies outside sits on the rim. `home`: [x, z] of the landing he can sail to, while he is out at sea. */
export const drawSmall = (canvas, painted, { x, z, turn, places, way = null, chosen = null, trams = [], tram = 15, isOpen = () => true, size = 200, metres = 95, dpr = 1, home = null }) => {
  const c = canvas.getContext("2d"), { look, box, dots } = painted, wide = Math.round(size * dpr), R = size / 2, r = R - 7, k = r / metres; if (canvas.width !== wide) { canvas.width = canvas.height = wide; } c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, size, size);
  const cos = Math.cos(-turn), sin = Math.sin(-turn), to = (px, pz) => { const a = (px - x) * k, b = (pz - z) * k; return [R + a * cos - b * sin, R + a * sin + b * cos]; };
  c.save(); c.beginPath(); c.arc(R, R, r, 0, TURN); c.clip(); c.fillStyle = look.water; c.fillRect(0, 0, size, size); c.save(); c.translate(R, R); c.rotate(-turn); c.scale(k, k); c.drawImage(painted.canvas, box[0] - x, box[2] - z, painted.canvas.width / dots, painted.canvas.height / dots); c.restore(); trace(c, way, to, look, 3.4);
  for (const [a, b, t] of trams) { const [px, py] = to(a, b); c.save(); c.translate(px, py); c.rotate(t - turn); c.fillStyle = look.ink; c.fillRect(-3.4, -tram * k - 1, 6.8, 2 * tram * k + 2); c.fillStyle = "#fff"; c.fillRect(-2.2, -tram * k, 4.4, 2 * tram * k); c.restore(); } c.restore();
  c.beginPath(); c.arc(R, R, r + 2, 0, TURN); c.lineWidth = 4; c.strokeStyle = look.ink; c.stroke(); c.beginPath(); c.arc(R, R, r + 3, 0, TURN); c.lineWidth = 2; c.strokeStyle = look.ring; c.stroke();
  for (const one of places) { const [px, py] = to(...one.at), far = Math.hypot(px - R, py - R), out = far > r - 9, is = one.id === chosen; if (out && !is) continue; const e = out ? (r - 4) / far : 1; mark(c, one, R + (px - R) * e, R + (py - R) * e, is ? 9 : 8, { on: isOpen(one), look, chosen: is }); }
  const n = [R + Math.sin(-turn) * (r + 1), R - Math.cos(-turn) * (r + 1)]; c.beginPath(); c.arc(...n, 7, 0, TURN); c.fillStyle = look.ink; c.fill(); c.fillStyle = look.him; c.font = "700 9px system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("N", n[0], n[1] + 0.5);
  // (Out at sea: which way the land lies, on the rim, and how far it still is.)
  if (home) { const [px, py] = to(...home), far = Math.hypot(px - R, py - R), off = Math.hypot(home[0] - x, home[1] - z); if (far > r - 9) { const a = (px - R) / far, b = (py - R) / far; mark(c, { kind: "boat" }, R + a * (r - 4), R + b * (r - 4), 9, { look, chosen: true }); c.font = "700 12px system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 3; c.lineJoin = "round"; c.strokeStyle = look.ink; c.fillStyle = look.him; const said = off < 995 ? `${Math.round(off / 10) * 10} m` : `${(off / 1000).toFixed(1)} km`, at = [R + a * (r - 34), R + b * (r - 26)]; c.strokeText(said, ...at); c.fillText(said, ...at); } }
  him(c, R, R, 0, 7, look);
};
/** The large one, north at the top. Gives `at(place)`: where each lies on it, to lay buttons over. `part`: what of it is seen, as `box`. */
export const drawLarge = (canvas, painted, { x, z, turn, places, way = null, chosen = null, trams = [], isOpen = () => true, wide, high, part, dpr = 1, marks = true }) => {
  const c = canvas.getContext("2d"), { look, box, dots } = painted, [x0, x1, z0, z1] = part; canvas.width = Math.round(wide * dpr); canvas.height = Math.round(high * dpr); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = look.water; c.fillRect(0, 0, wide, high);
  const k = Math.min(wide / (x1 - x0), high / (z1 - z0)), ox = wide / 2 - ((x0 + x1) / 2) * k, oy = high / 2 - ((z0 + z1) / 2) * k, to = (px, pz) => [ox + px * k, oy + pz * k];
  c.imageSmoothingQuality = "high"; c.drawImage(painted.canvas, ox + box[0] * k, oy + box[2] * k, (painted.canvas.width / dots) * k, (painted.canvas.height / dots) * k); trace(c, way, to, look, 4);
  for (const [a, b, t] of trams) { const [px, py] = to(a, b); c.save(); c.translate(px, py); c.rotate(t); c.fillStyle = "#fff"; c.strokeStyle = look.ink; c.lineWidth = 1.5; c.fillRect(-2.5, -6, 5, 12); c.strokeRect(-2.5, -6, 5, 12); c.restore(); }
  if (marks) for (const one of places) mark(c, one, ...to(...one.at), one.id === chosen ? 13 : 11, { on: isOpen(one), look, chosen: one.id === chosen }); if (x !== undefined) him(c, ...to(x, z), turn, 9, look); return { at: (one) => to(...one.at), to, scale: k };
};
