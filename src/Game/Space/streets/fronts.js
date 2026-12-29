/*! Open Historia — what stands out from the front of a house in a real town © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Cornices, the band over the ground floor, sills, frames and doors. The map says nothing of them: they are made up by the kind of house, the same each time, and only stand on walls near him. Which
// walls look out on something is written down beside the picture (written.js); here, where the picture is, what goes on them is set in its place.
import { BufferAttribute, BufferGeometry } from "three";
import { hash } from "../ground/land.js";
import { BAY, FIRST, FLOOR, MADE, windowsOf } from "./houses.js";
import { offNet } from "./pieces.js";
import { ROW } from "./written.js";

const boxes = (list) => {
  const pos = [], nor = [], tint = [], stuff = [], index = []; for (const [x0, x1, y0, y1, z0, z1, light = 1, kind = MADE.plain] of list) for (const [n, c] of [[[0, 0, 1], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]], [[1, 0, 0], [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]]], [[-1, 0, 0], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]]], [[0, 1, 0], [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]]], [[0, -1, 0], [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]]]) { const at = pos.length / 3; for (const p of c) { pos.push(...p); nor.push(...n); tint.push(light, light, light); stuff.push(kind, 0.2, p[0], 9 + p[1]); } index.push(at, at + 1, at + 2, at, at + 2, at + 3); }
  const g = new BufferGeometry(); for (const [name, rows, size] of [["position", pos, 3], ["normal", nor, 3], ["tint", tint, 3], ["stuff", stuff, 4]]) g.setAttribute(name, new BufferAttribute(Float32Array.from(rows), size)); g.setIndex(index); return g;
};
// Round a window of walk/stuff.js: 1.66 wide in the middle of its bay, from 0.85 to 2.85 over the floor, on the ground floor from 1.05 to 3.5. x across, y up from the floor, z out from the wall.
const pair = (x0, x1, ...rest) => [[-x1, -x0, ...rest], [x0, x1, ...rest]], PAINT = 14;
const FRAME = [[-1.08, 1.08, 0.66, 0.84, 0, 0.24], ...pair(0.78, 0.96, 0.52, 0.66, 0, 0.16), [-1.04, 1.04, 2.88, 3.07, 0, 0.14], [-1.12, 1.12, 3.07, 3.16, 0, 0.27], ...pair(0.84, 1.02, 0.84, 2.88, 0, 0.1)];
const SILL = [[-0.98, 0.98, 0.7, 0.84, 0, 0.16], [-0.98, 0.98, 2.86, 3.1, 0, 0.035], [-0.12, 0.12, 2.82, 3.18, 0, 0.075]];
const HOOD = [...FRAME, [-1.16, 1.16, 3.16, 3.22, 0, 0.32], [-0.86, 0.86, 3.22, 3.31, 0, 0.27], [-0.52, 0.52, 3.31, 3.39, 0, 0.24], [-0.2, 0.2, 3.39, 3.46, 0, 0.22]];
const LOW = [[-1.0, 1.0, 0.88, 1.04, 0, 0.18], [-1.0, 1.0, 3.5, 3.76, 0, 0.09], [-0.14, 0.14, 3.44, 3.86, 0, 0.14], ...pair(0.84, 1.0, 1.04, 3.5, 0, 0.07)];
const DOOR = [[-1.12, 1.12, 0.1, 3.95, 0, 0.05], ...pair(0.72, 1.06, 0.12, 3.3, 0.05, 0.3), ...pair(0.68, 1.1, 0.12, 0.5, 0.05, 0.34), ...pair(0.68, 1.1, 3.14, 3.3, 0.05, 0.36), [-1.18, 1.18, 3.3, 3.62, 0.05, 0.42], [-1.3, 1.3, 3.62, 3.76, 0.05, 0.62], [-1.25, 1.25, -1.6, 0.06, 0, 1.25], [-1.1, 1.1, 0.06, 0.2, 0, 0.8]];
const LEAF = [[-0.62, 0.62, 0.2, 2.5, 0.05, 0.12, 1, PAINT], ...[0.42, 1.36].flatMap((y) => pair(0.07, 0.52, y, y + 0.78, 0.12, 0.145, 1.35, PAINT)), [-0.68, 0.68, 2.5, 2.6, 0.05, 0.16, 3, PAINT], [-0.62, 0.62, 2.6, 3.14, 0.05, 0.07, 0.25, 3]];
const DOORS = [[0.012, 0.013, 0.014], [0.018, 0.045, 0.03], [0.016, 0.026, 0.06], [0.14, 0.012, 0.014], [0.05, 0.028, 0.018], [0.3, 0.3, 0.28]];
export const FRONTS = (stuff) => ({ strip: { shapes: [[boxes([[-0.5, 0.5, 0, 1, 0, 1]]), stuff]], most: 1800, hues: true }, frame: { shapes: [[boxes(FRAME), stuff]], most: 3600, hues: true }, sill: { shapes: [[boxes(SILL), stuff]], most: 4200, hues: true }, hood: { shapes: [[boxes(HOOD), stuff]], most: 700, hues: true }, low: { shapes: [[boxes(LOW), stuff]], most: 1500, hues: true }, door: { shapes: [[boxes(DOOR), stuff]], most: 260, hues: true }, leaf: { shapes: [[boxes(LEAF), stuff]], most: 260, hues: true } });

const CREAM = [0.5, 0.445, 0.35], long3 = (v) => Math.hypot(v[0], v[1], v[2]) || 1;
/** Sets what belongs on the walls of a piece within `far` metres of (x, z) in it. `one`: { fronts, i, j, wide, radius }. */
export const putFronts = (near, { fronts, i, j, wide, radius }, x, z, far = 150) => {
  const A = [0, 0, 0], B = [0, 0, 0], X = [0, 0, 0], Y = [0, 0, 0], Z = [0, 0, 0], P = [0, 0, 0], hue = [0, 0, 0];
  for (let o = 0; o < fronts.length; o += ROW) {
    const ax = fronts[o], az = fronts[o + 1], bx = fronts[o + 2], bz = fronts[o + 3], dx = bx - ax, dz = bz - az, ll = dx * dx + dz * dz, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / ll)), off = Math.hypot(ax + dx * t - x, az + dz * t - z); if (off > far) continue;
    // (Only the side of a house he can be on.)
    if ((x - ax) * dz - (z - az) * dx < 0) continue;
    const foot = fronts[o + 4], tall = fronts[o + 5], id = fronts[o + 6], number = fronts[o + 7], r1 = hash(id, 21, 5), r2 = hash(id, 22, 5), long = Math.sqrt(ll), r = radius + foot; offNet(i + ax / wide, j + az / wide, A); offNet(i + bx / wide, j + bz / wide, B); for (let q = 0; q < 3; q += 1) { Y[q] = A[q]; X[q] = A[q] - B[q]; } const l = long3(X); for (let q = 0; q < 3; q += 1) X[q] /= l; Z[0] = X[1] * Y[2] - X[2] * Y[1]; Z[1] = X[2] * Y[0] - X[0] * Y[2]; Z[2] = X[0] * Y[1] - X[1] * Y[0];
    const own = [fronts[o + 8] / 255, fronts[o + 9] / 255, fronts[o + 10] / 255], brick = 1 - Math.min(...own) / Math.max(...own, 0.001) > 0.46; for (let q = 0; q < 3; q += 1) hue[q] = brick ? CREAM[q] * (0.7 + 0.35 * r1) : own[q] * 1.12 + 0.03;
    const spot = (s, y) => { for (let q = 0; q < 3; q += 1) P[q] = A[q] * (r + y) - X[q] * s; return P; }, strip = (y, high, deep, more_ = 0, more = Math.abs(fronts[o + 13] - long) > 0.01 ? 0.02 : more_) => near.put("strip", spot(long / 2, y), X, Y, Z, long + more * 2, high, deep, hue);
    const grand = tall > 9, much = !grand ? 0.6 : 1; strip(tall - 0.36, 0.42, 0.56 * much, 0.5 * much); strip(tall - 0.72, 0.36, 0.3 * much, 0.25 * much); if (grand && off < 110) { strip(tall - 1.25, 0.12, 0.1); strip(FIRST - 0.12, 0.42, 0.2, 0.1); strip(FIRST + 0.3, 0.1, 0.3, 0.15); } if (off < 110) strip(-1.5, 2.2, 0.09);
    if (off > 95) continue; const begin = fronts[o + 12], { across, start, floors } = windowsOf(fronts[o + 13], tall); if (across < 1) continue; const style = !grand ? "sill" : r2 < 0.42 ? "sill" : "frame", door = fronts[o + 11] ? Math.floor(hash(id, number, 23) * across) : -1, luck = Math.floor(hash(id, 24, 5) * DOORS.length);
    for (let c = 0; c < across; c += 1) { const s = start + (c + 0.5) * BAY - begin; if (s < 0 || s >= long) continue; if (floors || tall > 3.9) { if (c === door) { spot(s, 0); if (near.put("door", P, X, Y, Z, 1, 1, 1, hue)) near.put("leaf", P, X, Y, Z, 1, 1, 1, DOORS[luck]); } else near.put("low", spot(s, 0), X, Y, Z, 1, 1, 1, hue); } for (let f = 0; f < floors; f += 1) near.put(f === 0 && style === "frame" && r1 > 0.4 ? "hood" : style, spot(s, FIRST + f * FLOOR), X, Y, Z, 1, 1, 1, hue); }
  }
};
