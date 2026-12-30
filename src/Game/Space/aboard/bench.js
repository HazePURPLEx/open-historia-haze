/*! Open Historia — the screen over the armoury's bench © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The weapons of the game's own make (arms/models.js), drawn from the side, triangle by triangle, as a workshop's drawing. The bench is a model of its own (things.js).
import { CanvasTexture, Color, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from "three";
import { ARMS } from "../../../runtime/carriedArms.js";
import { ARM_KINDS, createArm } from "../arms/models.js";

// Where the glass is, in the bench's own measure.
const GLASS = { x: -0.023, y: 0.181, z: 0.06, wide: 1.03, high: 0.46 }, W = 1440, H = 643, BACK = "#071019", BLUE = "#59c4ff", PALE = "#d8f0ff", DIM = "#6fb0cf", FONT = "Figtree, system-ui, sans-serif", SHOWN = "coil";
// One seen from its left side: [[three corners forwards and up], how light it is], the furthest first; and how long and high it is.
const sideOf = (kind) => {
  const arm = createArm(kind, { stuff: null }), rows = [], low = [9, 9], high = [-9, -9];
  arm.group.traverse(({ geometry }) => {
    if (!geometry) return; const { position: p, normal: n } = geometry.attributes, order = geometry.index?.array, many = order ? order.length : p.count;
    for (let k = 0; k < many; k += 3) { const at = [0, 1, 2].map((c) => (order ? order[k + c] : k + c)), face = n.getX(at[0]); if (face > 0.05) continue; const spots = at.map((c) => [-p.getZ(c), p.getY(c)]); for (const spot of spots) for (const d of [0, 1]) { low[d] = Math.min(low[d], spot[d]); high[d] = Math.max(high[d], spot[d]); } rows.push([spots, Math.min(1, 0.2 + 0.4 * -face + 0.4 * Math.max(0, n.getY(at[0]))), p.getX(at[0])]); }
    geometry.dispose();
  });
  return { rows: rows.sort((a, b) => b[2] - a[2]), low, high };
};
const draw = function* (pen, { rows, low, high }, x, y, wide, tall, tint) {
  const much = Math.min(wide / (high[0] - low[0]), tall / (high[1] - low[1])), left = x + (wide - (high[0] - low[0]) * much) / 2, top = y + (tall - (high[1] - low[1]) * much) / 2; let many = 0;
  for (const [spots, light] of rows) { if ((many += 1) % 300 === 0) yield; pen.fillStyle = pen.strokeStyle = `rgb(${tint.map((v) => Math.round(v * light)).join()})`; pen.beginPath(); for (const [f, up] of spots) pen.lineTo(left + (f - low[0]) * much, top + (high[1] - up) * much); pen.closePath(); pen.fill(); pen.stroke(); }
};

/** { mesh, dispose() }: `mesh` belongs into the bench's own group. A step at a time (ground/laidOut.js `between`). */
export const makeBenchScreen = function* () {
  const canvas = document.createElement("canvas"), pen = canvas.getContext("2d"); canvas.width = W; canvas.height = H;
  pen.beginPath(); pen.moveTo(46, 0); pen.lineTo(W - 46, 0); pen.lineTo(W, 46); pen.lineTo(W, H - 46); pen.lineTo(W - 46, H); pen.lineTo(46, H); pen.lineTo(0, H - 46); pen.lineTo(0, 46); pen.closePath(); pen.clip(); pen.fillStyle = BACK; pen.fillRect(0, 0, W, H);
  pen.strokeStyle = "#0f2533"; pen.lineWidth = 1; for (let x = 40; x < W; x += 40) { pen.beginPath(); pen.moveTo(x, 0); pen.lineTo(x, H); pen.stroke(); } for (let y = 40; y < H; y += 40) { pen.beginPath(); pen.moveTo(0, y); pen.lineTo(W, y); pen.stroke(); }
  const box = (W - 84) / ARM_KINDS.length - 16, say = (text, x, y, size, tint, bold, mid) => { pen.font = `${bold ? 700 : 500} ${size}px ${FONT}`; pen.fillStyle = tint; pen.textAlign = mid ? "center" : "left"; pen.fillText(text, x, y, mid ? box - 6 : W - 120); }, all = {}; for (const kind of ARM_KINDS) { all[kind] = sideOf(kind); yield; }
  for (const [n, kind] of ARM_KINDS.entries()) { const x = 50 + n * (box + 16), on = kind === SHOWN; pen.strokeStyle = on ? BLUE : "#1d4a63"; pen.lineWidth = on ? 4 : 2; pen.strokeRect(x, 34, box, 132); pen.lineWidth = 0.6; yield* draw(pen, all[kind], x + 14, 48, box - 28, 64, on ? [150, 215, 255] : [90, 150, 185]); say(ARMS[kind].name, x + box / 2, 152, 23, on ? PALE : DIM, on, true); }
  pen.lineWidth = 0.8; yield* draw(pen, all[SHOWN], 110, 205, W - 220, 300, [150, 215, 255]); say(ARMS[SHOWN].name, 60, 570, 44, BLUE, true); say(ARMS[SHOWN].says, 60, 612, 29, DIM);
  const picture = new CanvasTexture(canvas); picture.colorSpace = SRGBColorSpace; picture.anisotropy = 8; const stuff = new MeshBasicMaterial({ map: picture, color: new Color(1.4, 1.4, 1.4), alphaTest: 0.5 }), shape = new PlaneGeometry(GLASS.wide, GLASS.high), mesh = new Mesh(shape, stuff); mesh.position.set(GLASS.x, GLASS.y, GLASS.z);
  return { mesh, dispose() { picture.dispose(); stuff.dispose(); shape.dispose(); } };
};
