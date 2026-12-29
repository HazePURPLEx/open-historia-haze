/*! Open Historia — the flat map's sums on a ball © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Globe is the same map as Political, seen on a ball. What is on it keeps its place in kilometres (geometry.js) and the view stays { x, y, k }: what is in
// the middle, and how many pixels a kilometre there is. With `view.ball` set, these say where a place is on the screen, and what is under a place of the
// screen. A place round the back comes out far off the screen, so that whatever leaves out what is off the screen leaves it out too. Pure.
import { EARTH_KM, WORLD_KM } from "./geometry.js";

// How long the lens is, in heights of the window. (The ball is drawn by the same sums: Globe/ball.js.)
export const LENS = 1.2;
const OFF = 1e5, NOWHERE = 1e9, EDGE_ON = 0.14, MOST_Y = 19971;

// `size`: the pixels to a radius of the ball, in the middle of the screen. It stays the same however the ball is turned; `k` doesn't.
export const sizeOf = ({ y, k }) => k * EARTH_KM * Math.cosh(y / EARTH_KM);
export const scaleOf = (size, y) => size / (EARTH_KM * Math.cosh(y / EARTH_KM));
// Between that and how many pixels from its middle the ball's edge is, in a window so high.
export const edgeOf = (size, height) => { const f = LENS * height, far = 1 + f / size; return f / Math.sqrt(far * far - 1); };
export const sizeOfEdge = (edge, height) => { const f = LENS * height; return f / (Math.hypot(1, f / edge) - 1); };

const kept = { y: NaN, k: NaN, height: NaN };
const aimOf = (view) => {
  if (kept.y !== view.y || kept.k !== view.k || kept.height !== view.height) {
    kept.y = view.y; kept.k = view.k; kept.height = view.height;
    kept.sin = Math.tanh(-view.y / EARTH_KM); kept.cos = 1 / Math.cosh(view.y / EARTH_KM); kept.lens = LENS * view.height; kept.far = 1 + kept.lens / sizeOf(view);
  }
  return kept;
};
export const aim = (view) => { const { sin, cos, lens, far } = aimOf(view); return { sin, cos, lens, far }; };

// Where a place is on the screen, [px, py].
export const putOn = (view, x, y) => {
  if (!view.ball) return [(x - view.x) * view.k + view.width / 2, (y - view.y) * view.k + view.height / 2];
  const { sin, cos, lens, far } = aimOf(view), turn = (x - view.x) / EARTH_KM, high = Math.tanh(-y / EARTH_KM), round = 1 / Math.cosh(y / EARTH_KM), c = round * Math.cos(turn), near = sin * high + cos * c;
  if (near * far <= 1) return [-OFF, -OFF];
  const by = lens / (far - near);
  return [view.width / 2 + round * Math.sin(turn) * by, view.height / 2 - (cos * high - sin * c) * by];
};
// What place is there, [x, y], x on the turn of the world in the middle. Off the ball: nowhere.
export const spotOn = (view, px, py) => {
  if (!view.ball) return [(px - view.width / 2) / view.k + view.x, (py - view.height / 2) / view.k + view.y];
  const { sin, cos, lens, far } = aimOf(view), a = (px - view.width / 2) / lens, b = (view.height / 2 - py) / lens, all = 1 + a * a + b * b, under = far * far - all * (far * far - 1);
  if (under < 0) return [view.x, NOWHERE];
  const t = (far - Math.sqrt(under)) / all, X = t * a, Y = t * b, Z = far - t, high = Y * cos + Z * sin;
  return [view.x + Math.atan2(X, Z * cos - Y * sin) * EARTH_KM, -Math.atanh(Math.max(-0.999999, Math.min(0.999999, high))) * EARTH_KM];
};
// The map as it is close round one place: a flat view, true at that place, for whatever is drawn or measured there (a name, an army). Itself, on the flat map.
export const viewAt = (view, x, y) => {
  if (!view.ball) return view;
  const { sin, cos, lens, far } = aimOf(view), round = 1 / Math.cosh(y / EARTH_KM), near = sin * Math.tanh(-y / EARTH_KM) + cos * round * Math.cos((x - view.x) / EARTH_KM);
  // (`facing`: 1 where one looks straight down on it, 0 at the ball's edge, where nothing is written.)
  const facing = (near * far - 1) / Math.sqrt(far * far - 2 * far * near + 1), [px, py] = facing > EDGE_ON ? putOn(view, x, y) : [-OFF, -OFF], k = ((lens / (far - near)) * round / EARTH_KM) * Math.sqrt(Math.max(facing, EDGE_ON));
  return { ...view, ball: false, k, x: x - (px - view.width / 2) / k, y: y - (py - view.height / 2) / k };
};

// How much of a name so wide (half of it), its middle at a place of the screen, there is to see: 1 inside the ball, 0 where it would reach past the ball's edge.
export const insideRim = (view, px, py, half) => { const edge = edgeOf(sizeOf(view), view.height), far = Math.hypot(Math.abs(px - view.width / 2) + half, py - view.height / 2) / edge, t = Math.max(0, Math.min(1, (0.96 - far) / 0.06)); return t * t * (3 - 2 * t); };

// What of the world is on the screen, [west, north, east, south] in kilometres; all the way round where a pole is.
export const boxSeen = (view) => {
  const { sin, cos, far } = aimOf(view), box = [Infinity, Infinity, -Infinity, -Infinity], on = ([px, py]) => px >= 0 && py >= 0 && px <= view.width && py <= view.height;
  const add = ([x, y]) => { if (y === NOWHERE) return; box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y); };
  for (let a = 0; a <= 16; a += 1) for (let b = 0; b <= 10; b += 1) add(spotOn(view, (view.width * a) / 16, (view.height * b) / 10));
  // Along the ball's own edge.
  const near = 1 / far + 1e-4, wide = Math.sqrt(1 - near * near);
  for (let at = 0; at < 64; at += 1) {
    const turn = (at / 64) * 2 * Math.PI, X = Math.cos(turn) * wide, Y = Math.sin(turn) * wide, high = Y * cos + near * sin, x = view.x + Math.atan2(X, near * cos - Y * sin) * EARTH_KM, y = -Math.atanh(Math.max(-0.999999, Math.min(0.999999, high))) * EARTH_KM;
    if (on(putOn(view, x, y))) add([x, y]);
  }
  for (const pole of [-1, 1]) if (on(putOn(view, view.x, pole * EARTH_KM * 7))) { box[0] = view.x - WORLD_KM / 2; box[2] = view.x + WORLD_KM / 2; box[pole < 0 ? 1 : 3] = pole * MOST_Y; }
  return [Math.max(box[0], view.x - WORLD_KM / 2), Math.max(box[1], -MOST_Y), Math.min(box[2], view.x + WORLD_KM / 2), Math.min(box[3], MOST_Y)];
};
