/*! Open Historia — the six screens of the bridge's console © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What stands on them is his own game as the save has it: shown.js. Drawn anew only when that changes.
import { BufferGeometry, CanvasTexture, Color, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, SRGBColorSpace, Vector3 } from "three";

// The corners of each pane, in the console's own measure, a little before its glass: top left, top right, bottom right, bottom left.
const PANES = [
  [[-0.7913, 0.252, 0.0813], [-0.6863, 0.2625, -0.0502], [-0.6533, 0.081, -0.0028], [-0.7613, 0.078, 0.1288]], [[-0.6133, 0.2608, -0.1023], [-0.3913, 0.2608, -0.2972], [-0.3673, 0.0793, -0.2515], [-0.5818, 0.0763, -0.0621]], [[-0.318, 0.2698, -0.3233], [-0.003, 0.2698, -0.3229], [-0.003, 0.0778, -0.2711], [-0.318, 0.0778, -0.2714]],
  [[0.021, 0.2698, -0.3234], [0.315, 0.2698, -0.3234], [0.315, 0.0778, -0.2716], [0.021, 0.0778, -0.2717]], [[0.3913, 0.2608, -0.2964], [0.6133, 0.2608, -0.1037], [0.5818, 0.0763, -0.0658], [0.3673, 0.0793, -0.2531]], [[0.6863, 0.2624, -0.0491], [0.7913, 0.2519, 0.0823], [0.7613, 0.0779, 0.1288], [0.6533, 0.0809, -0.0028]],
], SIZES = [[430, 700], [840, 690], [1050, 640], [980, 640], [840, 690], [430, 700]], MANY = 8;
const BACK = "#071019", LINE = "#14303f", BLUE = "#59c4ff", PALE = "#d8f0ff", DIM = "#6fb0cf", GOLD = "#ffc24a", GREEN = "#7fe08a", RED = "#ff6b57", FONT = "Figtree, system-ui, sans-serif";
const paneOf = (corners) => {
  const [a, b, c, d] = corners.map((one) => new Vector3(...one)), position = [], uv = [], index = [], shape = new BufferGeometry();
  for (let j = 0; j <= MANY; j += 1) for (let i = 0; i <= MANY; i += 1) { const top = a.clone().lerp(b, i / MANY), low = d.clone().lerp(c, i / MANY); position.push(...top.lerp(low, j / MANY)); uv.push(i / MANY, 1 - j / MANY); }
  for (let j = 0; j < MANY; j += 1) for (let i = 0; i < MANY; i += 1) { const n = j * (MANY + 1) + i; index.push(n, n + MANY + 1, n + 1, n + 1, n + MANY + 1, n + MANY + 2); }
  shape.setAttribute("position", new Float32BufferAttribute(position, 3)); shape.setAttribute("uv", new Float32BufferAttribute(uv, 2)); shape.setIndex(index); return shape;
};
const penOf = (canvas) => {
  const pen = canvas.getContext("2d"), { width: w } = canvas;
  const say = (text, x, y, size, tint = PALE, { bold = false, right = false, wide = 0 } = {}) => { pen.font = `${bold ? 700 : 500} ${size}px ${FONT}`; pen.fillStyle = tint; pen.textAlign = right ? "right" : "left"; pen.textBaseline = "alphabetic"; pen.fillText(text, x, y, wide || w - 52); };
  return { pen, w, say, box(x, y, wide, high, tint) { pen.fillStyle = tint; pen.fillRect(x, y, wide, high); }, head(text, more = "") { say(text, 26, 58, 40, BLUE, { bold: true, wide: more ? w * 0.6 : 0 }); if (more) say(more, w - 26, 58, 28, DIM, { right: true, wide: w * 0.38 }); pen.fillStyle = DIM; pen.fillRect(26, 78, w - 52, 3); } };
};
const row = ({ say, box, w }, n, step, [left, right, tint]) => { const y = 142 + n * step; say(left, 26, y, 38, PALE, { bold: true, wide: w * 0.5 }); say(right, w - 26, y, 36, tint, { right: true, wide: w * 0.42 }); box(26, y + 24, w - 52, 2, LINE); };
// `d`: shown.js.
const DRAWS = [
  ({ head, say, box }, { ship, adds }) => { head(ship); adds.forEach(([name, much], n) => { say(name, 26, 170 + n * 128, 36, DIM, { wide: 200 }); say(much, 404, 172 + n * 128, 50, GREEN, { bold: true, right: true, wide: 190 }); box(26, 204 + n * 128, 378, 2, LINE); }); },
  ({ head, say, box }, { crew, aboard }) => { head("Crew", aboard); crew.forEach((one, n) => { const y = 142 + n * 138; say(one.name, 26, y, 42, PALE, { bold: true, wide: 560 }); say(one.what, 26, y + 46, 32, DIM, { wide: 430 }); say(one.hurt ? "Hurt" : "Well", 814, y, 36, one.hurt ? RED : GREEN, { bold: true, right: true }); box(480, y + 28, 334, 14, LINE); box(480, y + 28, 334 * one.loyal, 14, one.loyal > 0.45 ? GREEN : GOLD); }); },
  ({ head, say, pen }, { place, day, ship, bases }) => {
    head(place, day); const cx = 525, cy = 352, r = 150, ring = (much, from = 0, to = 7) => { pen.beginPath(); pen.arc(cx, cy, much, from, to); pen.stroke(); }; pen.strokeStyle = "#1d4a63"; pen.lineWidth = 2; for (const much of [205, 262]) ring(much); for (let n = 0; n < 72; n += 1) { const a = (n * Math.PI) / 36, l = n % 6 ? 254 : 242; pen.beginPath(); pen.moveTo(cx + Math.cos(a) * 262, cy + Math.sin(a) * 262); pen.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); pen.stroke(); }
    // (Between two worlds there is none to draw, only the ship.)
    if (place !== "On the way") { pen.fillStyle = "#0d2a3a"; pen.beginPath(); pen.arc(cx, cy, r, 0, 7); pen.fill(); pen.strokeStyle = BLUE; pen.lineWidth = 4; ring(r); pen.save(); pen.beginPath(); pen.arc(cx, cy, r, 0, 7); pen.clip(); pen.lineWidth = 1.6; pen.strokeStyle = "#2f6f90"; for (let n = -3; n <= 3; n += 1) { pen.beginPath(); pen.ellipse(cx, cy, Math.abs(n) * 50 + 1, r, 0, 0, 7); pen.stroke(); pen.beginPath(); pen.moveTo(cx - r, cy + n * 42); pen.lineTo(cx + r, cy + n * 42); pen.stroke(); } pen.restore(); }
    const a = -0.72, x = cx + Math.cos(a) * 205, y = cy + Math.sin(a) * 205; pen.strokeStyle = GOLD; pen.lineWidth = 4; ring(205, a - 1.1, a); pen.fillStyle = GOLD; pen.save(); pen.translate(x, y); pen.rotate(a + Math.PI / 2 + 0.05); pen.beginPath(); pen.moveTo(24, 0); pen.lineTo(-14, 14); pen.lineTo(-6, 0); pen.lineTo(-14, -14); pen.fill(); pen.restore(); say(ship, x + 34, y - 4, 40, GOLD, { bold: true, wide: 320 }); bases.forEach((name, n) => say(name, 26, 600 - (bases.length - 1 - n) * 44, 32, PALE, { wide: 300 }));
  },
  (it, { fleets, fleetCount }) => { it.head("Fleets", fleetCount); fleets.forEach(([name, where, flies], n) => row(it, n, 84, [name, where, flies ? GOLD : BLUE])); if (!fleets.length) it.say("You have no fleets", 26, 142, 38, DIM); },
  (it, { colonies, colonyCount }) => { it.head("Colonies", colonyCount); colonies.forEach(([name, people], n) => row(it, n, 80, [name, people, GREEN])); if (!colonies.length) it.say("You have no colonies", 26, 142, 38, DIM); },
  ({ head, say }, { payDay, wages, next }) => { head("Pay day"); say(payDay, 26, 170, 44, PALE, { bold: true }); say(wages, 26, 250, 52, GOLD, { bold: true }); say("Next to arrive", 26, 400, 36, DIM); if (next) { say(next.name, 26, 462, 42, PALE, { bold: true }); say(next.where, 26, 522, 38, BLUE); say(next.day, 26, 578, 38, BLUE); } else say("Nothing", 26, 462, 42, PALE); },
];

/** { group, show(shown), dispose() }: `group` belongs into the console's own. */
export const createScreens = () => {
  const group = new Group(), all = PANES.map((corners, n) => { const canvas = document.createElement("canvas"); [canvas.width, canvas.height] = SIZES[n]; const picture = new CanvasTexture(canvas); picture.colorSpace = SRGBColorSpace; picture.anisotropy = 8; const stuff = new MeshBasicMaterial({ map: picture, color: new Color(1.5, 1.5, 1.5) }), shape = paneOf(corners); group.add(new Mesh(shape, stuff)); return { canvas, picture, stuff, shape }; }); let had = "";
  return {
    group,
    show(shown) { const now = JSON.stringify(shown); if (now === had) return; had = now; all.forEach(({ canvas, picture }, n) => { const it = penOf(canvas); it.box(0, 0, canvas.width, canvas.height, BACK); DRAWS[n](it, shown); picture.needsUpdate = true; }); },
    dispose() { for (const { picture, stuff, shape } of all) { picture.dispose(); stuff.dispose(); shape.dispose(); } },
  };
};
