/*! Open Historia — the people and places in his life on the flat Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "on atlas you see icons, on poltical you see nothing" (HazePURPLEx, 2026-12-25; BUGS.md B-125). The same list as the Atlas's
// (runtime/lifeOnMap.js), with the same icons (Map/lifeIcons.js). What stands too close together to part is one mark with how many it is:
// nearer in it parts, and a press opens the list of them (LifeHere.jsx). Seen where he himself is: in a country he has open, or close by.
import { LIFE_ICONS } from "../Map/lifeIcons.js";
import { PROVINCE_LINES } from "./paint.js";

const FONT = "Figtree, system-ui, sans-serif", INK = "#14181f";
export const LIFE_SIZE = 11;
const TOUCH = 25, NAME = 11.5, LONG = 24;
const NEAREST_SPOTS = [[0, 0], [20, -16], [-20, -16], [20, 16], [-20, 16], [27, 0], [-27, 0], [0, -27], [0, 27], [34, -28], [-34, -28], [34, 28], [-34, 28]];
const nameOf = (name) => (name.length > LONG ? `${name.slice(0, LONG - 1).trim()}…` : name);

// `life`: [{ x, y, kind, name, where, detail }], places on the map in kilometres. `off`: boxes on the screen to keep clear of. Gives [{ x, y, r, rows, name }], on the
// screen: `rows` who and what it is; `name` written under it, where it is one alone and nothing else is there.
export const lifeAt = (view, { life = [], land = null, him = null, holderAt = () => "", off = [] } = {}) => {
  if (!land && view.k <= PROVINCE_LINES) return [];
  const X = (x) => (x - view.x) * view.k + view.width / 2, Y = (y) => (y - view.y) * view.k + view.height / 2, r = LIFE_SIZE, groups = [];
  for (const one of life) {
    if (land && holderAt(one.x, one.y) !== land) continue;
    const x = X(one.x), y = Y(one.y), near = groups.map((group) => [Math.hypot(group.x - x, group.y - y), group]).filter(([far]) => far < TOUCH).sort((a, b) => a[0] - b[0])[0]?.[1];
    if (near) { near.rows.push(one); near.x += (x - near.x) / near.rows.length; near.y += (y - near.y) / near.rows.length; } else groups.push({ x, y, rows: [one] });
  }
  const full = [...(view.named || []).map(({ x, y, half, size, up = 0 }) => [X(x) - half, Y(y) - up - size / 2, X(x) + half, Y(y) - up + size / 2]), ...off];
  if (him) full.push([X(him.x) - 8, Y(him.y) - 8, X(him.x) + 8, Y(him.y) + 8]);
  const clear = (left, top, right, bottom) => full.every((one) => one[2] <= left || one[0] >= right || one[3] <= top || one[1] >= bottom);
  const out = groups.filter((one) => one.x > -40 && one.x < view.width + 40 && one.y > -40 && one.y < view.height + 40).map((group) => {
    // On its own spot, or as near it as is clear of him, a name and the others.
    const [dx, dy] = NEAREST_SPOTS.find(([a, b]) => clear(group.x + a - r, group.y + b - r, group.x + a + r, group.y + b + r)) || NEAREST_SPOTS[0], x = group.x + dx, y = group.y + dy;
    full.push([x - r - 1, y - r - 1, x + r + 1, y + r + 1]);
    return { x, y, r, rows: group.rows, name: "" };
  });
  for (const one of out) {
    if (one.rows.length > 1) continue;
    const name = nameOf(one.rows[0].name), half = name.length * NAME * 0.29 + 2, box = [one.x - half, one.y + r + 2, one.x + half, one.y + r + 2 + NAME + 3];
    if (clear(...box)) { one.name = name; full.push(box); }
  }
  return out;
};
export const lifeUnder = (marks, [x, y], slack = 2) => [...marks].reverse().find((one) => Math.hypot(one.x - x, one.y - y) <= one.r + slack) || null;
// The boxes they cover, for whatever is put on the map after them.
export const lifeBoxes = (marks) => marks.map(({ x, y, r }) => [x - r, y - r, x + r, y + r]);

export const paintLife = (g, marks, view, over = null) => {
  g.save();
  g.setTransform(view.ratio, 0, 0, view.ratio, 0, 0);
  g.lineCap = g.lineJoin = "round"; g.textAlign = "center"; g.textBaseline = "middle";
  for (const one of marks) {
    const alone = one.rows.length === 1, icon = LIFE_ICONS[one.rows[0].kind] || LIFE_ICONS.people;
    g.beginPath(); g.arc(one.x, one.y, one.r, 0, 6.3); g.fillStyle = INK; g.fill();
    g.lineWidth = one === over ? 2.6 : 1.8; g.strokeStyle = one === over || !alone ? "#fff" : icon.colour; g.stroke();
    if (alone) {
      const s = 13 / 24;
      g.save(); g.translate(one.x - 12 * s, one.y - 12 * s); g.scale(s, s); g.lineWidth = 2.1; g.strokeStyle = "#fff";
      for (const path of icon.paths) g.stroke(new Path2D(path));
      g.restore();
    } else { g.fillStyle = "#fff"; g.font = `700 12.5px ${FONT}`; g.fillText(String(one.rows.length), one.x, one.y + 0.5); }
    if (one.name) { g.font = `600 ${NAME}px ${FONT}`; g.lineWidth = 3; g.strokeStyle = INK; const y = one.y + one.r + 3 + NAME / 2; g.strokeText(one.name, one.x, y); g.fillStyle = "#fff"; g.fillText(one.name, one.x, y); }
  }
  // Under the pointer: who and what it is.
  if (over) {
    const lines = over.rows.slice(0, 6).map((row) => `${row.name}${row.detail ? `: ${row.detail}` : ""}`).map((line) => (line.length > 54 ? `${line.slice(0, 53).trim()}…` : line));
    if (over.rows.length > 6) lines.push(`+${over.rows.length - 6}`);
    g.font = `600 13px ${FONT}`; g.textAlign = "left";
    const wide = Math.max(...lines.map((line) => g.measureText(line).width)) + 20, high = lines.length * 18 + 12, x = Math.max(4, Math.min(view.width - wide - 4, over.x - wide / 2)), above = over.y - over.r - high - 6, y = above > 4 ? above : over.y + over.r + 6;
    g.fillStyle = "rgba(10,13,16,.94)"; g.beginPath(); g.roundRect(x, y, wide, high, 8); g.fill();
    g.fillStyle = "#f3f1ea"; lines.forEach((line, at) => g.fillText(line, x + 10, y + 15 + at * 18));
  }
  g.restore();
};
