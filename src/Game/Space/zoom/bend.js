/*! Open Historia — how light bends round a black hole © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Light that passes a black hole stays in one flat plane, whichever way that lies, so one table does for every side he can look at it from: for how far beside
// the middle a point of the picture is, and how far round the hole its light has come, how near it was there (Schwarzschild's own sum, followed back from the
// eye). The disc is then met wherever that plane crosses it (holeOn.js). Lengths are the hole's own: 1 is the edge nothing comes back from. Pure.
export const DARK = Math.sqrt(27) / 2, HALF = 13, ACROSS = 256, ROUND = 512, FAR_ROUND = Math.PI * 3;
// (The rows lie closest together at the edge of the dark, where a hair's breadth sends light once more round. `t` from -1, the middle, over 0, that edge, to 1, the outside.)
export const besideAt = (t) => DARK + (t < 0 ? -DARK : HALF - DARK) * t * t;
// For each row: u = 1 / distance at ROUND steps of the angle, from 0 (far off, towards him) to FAR_ROUND; and `whole`, the angle at which it is out again, or
// 0 where it falls in. Out again is below 0, fallen in above 1, so that what lies between two points of the table stays on its side.
export const bendTable = () => {
  const near = new Float32Array(ACROSS * ROUND), whole = new Float32Array(ACROSS), step = FAR_ROUND / (ROUND - 1), PARTS = 6, h = step / PARTS, pull = (u) => 1.5 * u * u - u;
  for (let row = 0; row < ACROSS; row += 1) {
    const b = Math.max(0.02, besideAt((row / (ACROSS - 1)) * 2 - 1)); let u = 0, v = 1 / b, done = 0;
    for (let n = 0; n < ROUND; n += 1) {
      near[row * ROUND + n] = u;
      for (let k = 0; k < PARTS && !done; k += 1) {
        const v1 = pull(u), u2 = v + (h / 2) * v1, v2 = pull(u + (h / 2) * v), u3 = v + (h / 2) * v2, v3 = pull(u + (h / 2) * u2), u4 = v + h * v3, v4 = pull(u + h * u3), was = u; u += (h / 6) * (v + 2 * u2 + 2 * u3 + u4); v += (h / 6) * (v1 + 2 * v2 + 2 * v3 + v4);
        if (u <= 0) { whole[row] = n * step + (k + was / (was - u)) * h; done = -1; } else if (u >= 1) done = 1;
      }
      if (done) u = done < 0 ? -0.3 : 1.3;
    }
    if (!done) whole[row] = 0;
  }
  return { near, whole };
};
// How far its way is turned by the time it is out again, for a point so far beside the middle: 0 for light that never came near.
export const turnedBy = ({ whole }, row) => (whole[row] ? whole[row] - Math.PI : 0);

// The disc as he sees it. `roll`, `rise`: how it lies when he comes to it, leant to one side and so far seen from above. `turn`, `tilt`: how far round it he has
// gone since, to the side and up. Three directions, x to the right, y up, z towards him: along the disc, across it, and straight up out of it.
export const discSeen = ({ roll, rise }, turn = 0, tilt = 0) => {
  const cr = Math.cos(roll), sr = Math.sin(roll), ce = Math.cos(rise), se = Math.sin(rise), ct = Math.cos(turn), st = Math.sin(turn), cu = Math.cos(tilt), su = Math.sin(tilt);
  // (Leant to the side as it lies in the picture; then round the upright; then up or down.)
  const see = ([x, y, z]) => { const y1 = y * ce - z * se, z1 = y * se + z * ce, x2 = x * cr - y1 * sr, y2 = x * sr + y1 * cr, x3 = x2 * ct + z1 * st, z3 = z1 * ct - x2 * st; return [x3, y2 * cu - z3 * su, y2 * su + z3 * cu]; };
  return { along: see([1, 0, 0]), across: see([0, 0, -1]), up: see([0, 1, 0]) };
};
