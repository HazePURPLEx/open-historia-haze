/*! Open Historia — drawing his people and what moves, over the flat map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On a canvas of its own over the map's, so that the map under it isn't drawn again while only these move. What to draw is worked out by standing.js and moving.js.
import { latOf, placeOf, WORLD_KM } from "../geometry.js";
import { nearTo, turnsOf } from "../round.js";
import { along, darkAt } from "./moving.js";
import { STEM } from "./standing.js";

const FONT = "Figtree, system-ui, sans-serif", INK = "#14181f", NIGHT = [8, 14, 30];
// How dark the night is at its darkest.
const DARK = 0.36;
const TOP_LAT = 78, LOW_LAT = -58, MASK = [240, 136];

// The night as it lies now, a soft shade.
export const createNight = (document) => {
  const mask = document.createElement("canvas"), m = mask.getContext("2d");
  [mask.width, mask.height] = MASK;
  const dots = m.createImageData(...MASK), top = placeOf(0, TOP_LAT + 5)[1], low = placeOf(0, LOW_LAT - 27)[1], lats = Array.from({ length: MASK[1] }, (_, row) => latOf(top + ((row + 0.5) / MASK[1]) * (low - top)));
  let was = "";
  return (g, view, sun) => {
    const key = `${sun.lng.toFixed(1)}:${sun.lat.toFixed(1)}`;
    if (key !== was) {
      was = key;
      for (let row = 0, at = 0; row < MASK[1]; row += 1) for (let col = 0; col < MASK[0]; col += 1, at += 4) { [dots.data[at], dots.data[at + 1], dots.data[at + 2]] = NIGHT; dots.data[at + 3] = 255 * darkAt(sun, ((col + 0.5) / MASK[0]) * 360 - 180, lats[row]); }
      m.putImageData(dots, 0, 0);
    }
    const turns = turnsOf(view), lay = (from, until, grow) => { for (const one of turns) g.drawImage(mask, (-WORLD_KM / 2 - one.x) * one.k + one.width / 2 - grow, (from - one.y) * one.k + one.height / 2, WORLD_KM * one.k + grow * 2, (until - from) * one.k); };
    g.save(); g.globalAlpha = DARK; lay(top, low, 0.5); g.restore();
  };
};

const PLANE = "M10 0C10 1 8 1.4 6 1.4L2.4 1.5L-2 8L-4 8L-1.8 1.6L-6 1.3L-7.6 3.4L-9 3.4L-8.2 0L-9 -3.4L-7.6 -3.4L-6 -1.3L-1.8 -1.6L-4 -8L-2 -8L2.4 -1.5L6 -1.4C8 -1.4 10 -1 10 0Z", SHIP = "M13 0L7 3.4L-10 3.4L-11.5 0L-10 -3.4L7 -3.4Z";
let shapes = null;
const onScreen = (view, [x, y]) => [(nearTo(x, view.x) - view.x) * view.k + view.width / 2, (y - view.y) * view.k + view.height / 2];
// `list`: [{ way, t, kind }]. Small and pale: they are there to be noticed, and not to be read.
export const paintTraffic = (g, view, list) => {
  shapes ??= { plane: new Path2D(PLANE), ship: new Path2D(SHIP) };
  for (const { way, t, kind } of list) {
    const [x, y, turn] = along(way, t), [px, py] = onScreen(view, [x, y]);
    if (px < -20 || py < -20 || px > view.width + 20 || py > view.height + 20) continue;
    // (Coming out of one town and into the next, and not out of nothing.)
    const fade = Math.min(1, t * 16, (1 - t) * 16), plane = kind === "plane";
    g.save(); g.translate(px, py); g.rotate(turn); g.globalAlpha = fade * (plane ? 0.92 : 0.8);
    g.lineCap = "round"; g.strokeStyle = plane ? "rgba(255,255,255,.3)" : "rgba(190,220,235,.24)"; g.lineWidth = plane ? 1.4 : 2.2; g.beginPath(); g.moveTo(-8, 0); g.lineTo(plane ? -30 : -22, 0); g.stroke();
    g.scale(plane ? 0.72 : 0.62, plane ? 0.72 : 0.62); g.fillStyle = plane ? "#fff" : "#cfe0e8"; g.strokeStyle = "rgba(10,16,22,.7)"; g.lineWidth = 2; g.stroke(shapes[kind]); g.fill(shapes[kind]);
    g.restore();
  }
};

// The way somebody is on, dotted, in their own colour.
export const paintWay = (g, view, way, t, colour) => {
  g.save(); g.strokeStyle = colour; g.lineWidth = 2; g.setLineDash([2, 7]); g.lineCap = "round"; g.globalAlpha = 0.85; g.beginPath();
  for (let step = 0; step <= 40; step += 1) { const [x, y] = along(way, t + ((1 - t) * step) / 40), at = onScreen(view, [x, y]); if (step) g.lineTo(...at); else g.moveTo(...at); }
  g.stroke(); g.restore();
};

const lettersOf = (name) => String(name).trim().split(/\s+/).map((word) => [...word][0] || "").filter((_, at, all) => !at || at === all.length - 1).join("").toUpperCase();
// Faces. `marks`: what standing() gives; `picture(row)`: [image, x, y, size] to cut their face out of, or null for their letters; `colours` by kind; `over`: the one pointed at or open.
export const paintFaces = (g, marks, { picture, colours, over = null, names = false }) => {
  g.save(); g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  for (const one of marks) {
    const { x, y, r, rows } = one, [first] = rows, colour = colours[first.kind] || "#fff", lit = one === over, more = rows.length - 1;
    // Its place on the map, and the stem down to it.
    g.fillStyle = colour; g.strokeStyle = INK; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(x - 6, y + r - 1); g.lineTo(x, y + r + STEM); g.lineTo(x + 6, y + r - 1); g.closePath(); g.stroke(); g.fill();
    // (Somebody behind him, where there is more than one.)
    if (more) { const next = colours[rows[1].kind] || "#fff"; g.beginPath(); g.arc(x + 5, y - 2, r, 0, 6.3); g.fillStyle = INK; g.fill(); g.strokeStyle = next; g.lineWidth = 2.5; g.stroke(); }
    g.beginPath(); g.arc(x, y, r + 1.5, 0, 6.3); g.fillStyle = INK; g.fill();
    const face = picture(first);
    g.save(); g.beginPath(); g.arc(x, y, r, 0, 6.3); g.clip();
    if (face) g.drawImage(face[0], face[1], face[2], face[3], face[3], x - r, y - r, r * 2, r * 2); else { g.fillStyle = "#39434c"; g.fillRect(x - r, y - r, r * 2, r * 2); g.fillStyle = "#fff"; g.font = `700 ${Math.round(r * 0.9)}px ${FONT}`; g.fillText(lettersOf(first.name), x, y + 1); }
    g.restore();
    g.beginPath(); g.arc(x, y, r, 0, 6.3); g.strokeStyle = lit ? "#fff" : colour; g.lineWidth = first.kind === "you" ? 3.5 : 2.8; g.stroke();
    // (An enemy is told by a mark as well as by the colour.)
    const foe = rows.some(({ kind }) => kind === "enemy");
    if (foe) { const fx = x - r * 0.78, fy = y - r * 0.78; g.beginPath(); g.arc(fx, fy, 7.5, 0, 6.3); g.fillStyle = colours.enemy; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.2; g.beginPath(); g.moveTo(fx - 3, fy - 3); g.lineTo(fx + 3, fy + 3); g.moveTo(fx + 3, fy - 3); g.lineTo(fx - 3, fy + 3); g.stroke(); }
    if (more) { const bx = x + r * 0.95, by = y + r * 0.55; g.beginPath(); g.arc(bx, by, 9, 0, 6.3); g.fillStyle = "#f3f1ea"; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke(); g.fillStyle = INK; g.font = `800 12px ${FONT}`; g.fillText(String(rows.length), bx, by + 0.5); }
    if (names || lit) { const said = first.kind === "you" ? "You" : first.name.split(" ")[0], whole = more ? `${said} +${more}` : said; g.font = `700 13px ${FONT}`; g.lineWidth = 4; g.strokeStyle = "rgba(12,17,22,.9)"; g.strokeText(whole, x, y - r - 11); g.fillStyle = "#fff"; g.fillText(whole, x, y - r - 11); }
  }
  g.restore();
};

// What happens somewhere: a square tag, so that it is never taken for a face.
export const HAPPENS = Object.freeze({
  news: ["#f2b33d", "M12 5v8.5M12 18v.4"], crowd: ["#f2b33d", "M7 21V4h11l-2.5 4L18 12H7"], war: ["#ff6b57", "M5 4l14 14M19 4L5 18M4 15l5 5M20 15l-5 5"], enemy: ["#ff6b57", "M12 4v9M12 18v.4"], friend: ["#7cb8f0", "M5 12l5 5L20 7"], storm: ["#8fd0e6", "M6 14a4 4 0 0 1 1-7.9A5.5 5.5 0 0 1 17.6 8 3.6 3.6 0 0 1 18 14M12 12l-3 5h5l-3 5"],
});
// `tags`: [{ x, y, w, h, mark, title, age }]. `age`: how many seconds it has been there, for the one ring as it comes.
export const paintTags = (g, tags, { over = null, still = false } = {}) => {
  g.save(); g.lineCap = g.lineJoin = "round"; g.textBaseline = "middle";
  for (const one of tags) {
    const { x, y, h, mark, title, age, wide } = one, [colour, path] = HAPPENS[mark] || HAPPENS.enemy, left = x - h / 2, top = y - h / 2;
    if (!still && age < 1.3) { const t = age / 1.3; g.globalAlpha = (1 - t) * 0.6; g.strokeStyle = colour; g.lineWidth = 1.5; g.beginPath(); g.roundRect(left - t * 8, top - t * 8, h + t * 16, h + t * 16, 5 + t * 7); g.stroke(); g.globalAlpha = 1; }
    g.fillStyle = "rgba(20,24,31,.88)"; g.strokeStyle = one === over ? "#fff" : INK; g.lineWidth = one === over ? 1.5 : 1; g.beginPath(); g.roundRect(left, top, wide, h, 5); g.fill(); g.stroke();
    g.fillStyle = colour; g.beginPath(); g.roundRect(left, top, h, h, 5); g.fill();
    g.save(); g.translate(x - 6, y - 6); g.scale(0.5, 0.5); g.strokeStyle = INK; g.lineWidth = 2.8; g.stroke(new Path2D(path)); g.restore();
    if (wide > h) { g.font = `600 12px ${FONT}`; g.textAlign = "left"; g.fillStyle = "#eef1f4"; g.fillText(title, left + h + 7, y + 0.5); }
  }
  g.restore();
};
