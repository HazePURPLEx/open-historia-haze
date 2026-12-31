/*! Open Historia — how a rover moves: four wheels on springs, its weight, and what it bumps into © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure: no keys, no picture. Metres, seconds, and everything for one unit of its weight. Which vehicle it is, is a description (kinds/); this knows how any of them moves.
// What holds it, pulls it and stops it is worked out at each wheel, so slopes, bumps, slides, jumps and how each world pulls come out by themselves.
const STEP = 1 / 120;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** `kind`: which vehicle (kinds/); `floor`: floor.js; `gravity`: runtime/space/pull.js. `yaw` 0 looks along z and grows to the left. */
export const createCar = ({ kind, x, z, yaw = 0, floor, gravity }) => {
  const { wheels: { hub: HUB, track: TRACK, axle: AXLE }, weight: { middle: MIDDLE, low: LOW, turns: TURNS }, springs: { droop: DROOP, rise: RISE, stiff: STIFF, end: END, in: IN, out: OUT }, drive: { most: fastest, pull: PULL, back: BACK, brake: BRAKE, steer: STEER, grip: GRIP }, jets: { press: PRESS, free: FREE, gone: GONE, falls: FALLS }, solid: { kick: KICK, wades: [WET, DRY], spots: SOLID } } = kind;
  const WHEELS = [[TRACK, AXLE], [-TRACK, AXLE], [TRACK, -AXLE], [-TRACK, -AXLE]], ROUND = [-32 / 43, -17 / 43, 0, 17 / 43, 32 / 43].map((k) => [HUB * k, HUB * (1 - Math.sqrt(1 - k * k))]);
  const car = { x, y: 0, z, turn: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], steer: 0, /** How fast it goes ahead. */ speed: 0, /** How many wheels stand on something. */ down: 0, /** How hard it was hit last, for whoever shakes the picture. */ knock: 0, wheels: WHEELS.map(() => ({ lift: -DROOP, spin: 0, turns: 0, steer: 0, down: false, slip: 0, x: 0, y: 0, z: 0 })) };
  const grip = GRIP, felt = Math.max(gravity, PRESS), falls = Math.max(gravity, FALLS), light = clamp((PRESS - gravity) / PRESS, 0, 1), most = fastest(gravity), stiff = STIFF * Math.max(1, gravity / 9.81), swallow = Math.sqrt(stiff / STIFF); let time = 0, axes = null, lying = 0;
  const turned = () => { const [a, b, c, d] = car.turn; axes = [[1 - 2 * (b * b + c * c), 2 * (a * b + c * d), 2 * (a * c - b * d)], [2 * (a * b - c * d), 1 - 2 * (a * a + c * c), 2 * (b * c + a * d)], [2 * (a * c + b * d), 2 * (b * c - a * d), 1 - 2 * (a * a + b * b)]]; };
  const out = ([a, b, c]) => { const [X, Y, Z] = axes; return [X[0] * a + Y[0] * b + Z[0] * c, X[1] * a + Y[1] * b + Z[1] * c, X[2] * a + Y[2] * b + Z[2] * c]; };
  // (Its middle is at x, y, z; r: from there. A push at r changes how it moves and how it turns.)
  const eased = (t) => { const [X, Y, Z] = axes, a = dot(t, X) / TURNS[0], b = dot(t, Y) / TURNS[1], c = dot(t, Z) / TURNS[2]; return [X[0] * a + Y[0] * b + Z[0] * c, X[1] * a + Y[1] * b + Z[1] * c, X[2] * a + Y[2] * b + Z[2] * c]; };
  const push = (r, p) => { for (let k = 0; k < 3; k += 1) car.v[k] += p[k]; const t = eased(cross(r, p)); for (let k = 0; k < 3; k += 1) car.w[k] += t[k]; };
  const goes = (r) => { const t = cross(car.w, r); return [car.v[0] + t[0], car.v[1] + t[1], car.v[2] + t[2]]; };
  const put = (at) => { const [px, pz] = [at.x ?? car.x, at.z ?? car.z], way = at.yaw ?? Math.atan2(axes[2][0], axes[2][2]), s = Math.sin(way), c = Math.cos(way), h = (a, b) => floor.ground(px + a * c + b * s, pz - a * s + b * c), ahead = (h(0, AXLE) - h(0, -AXLE)) / (2 * AXLE), left = (h(TRACK, 0) - h(-TRACK, 0)) / (2 * TRACK), Z = unit([s, ahead, c]), Y = unit(cross(Z, [c, left, -s])), X = cross(Y, Z), t = X[0] + Y[1] + Z[2]; let q;
    if (t > 0) { const k = Math.sqrt(t + 1) * 2; q = [(Y[2] - Z[1]) / k, (Z[0] - X[2]) / k, (X[1] - Y[0]) / k, k / 4]; } else if (X[0] > Y[1] && X[0] > Z[2]) { const k = Math.sqrt(1 + X[0] - Y[1] - Z[2]) * 2; q = [k / 4, (Y[0] + X[1]) / k, (Z[0] + X[2]) / k, (Y[2] - Z[1]) / k]; } else if (Y[1] > Z[2]) { const k = Math.sqrt(1 + Y[1] - X[0] - Z[2]) * 2; q = [(Y[0] + X[1]) / k, k / 4, (Z[1] + Y[2]) / k, (Z[0] - X[2]) / k]; } else { const k = Math.sqrt(1 + Z[2] - X[0] - Y[1]) * 2; q = [(Z[0] + X[2]) / k, (Z[1] + Y[2]) / k, k / 4, (X[1] - Y[0]) / k]; }
    let high = -1e9; for (const [a, b] of [...WHEELS, [0, 0]]) high = Math.max(high, h(a, b) - (h(0, AXLE) + h(0, -AXLE)) / 2 - a * left - b * ahead); Object.assign(car, { x: px, z: pz, y: (h(0, AXLE) + h(0, -AXLE)) / 2 + high + MIDDLE + 0.12, turn: q, v: [0, 0, 0], w: [0, 0, 0], speed: 0 }); turned(); lying = 0; };
  turned(); put({ x, z, yaw });

  // (What all four do is added up first and then given to it at once: else it would drift to the side of the first.)
  let hard = false; const todo = [], later = (r, p) => todo.push([r, p]);
  const wheel = (one, n, drive, brake) => {
    const [a, b] = WHEELS[n], up = axes[1], r = out([a, HUB - DROOP - MIDDLE, b]), hx = car.x + r[0], hy = car.y + r[1], hz = car.z + r[2], ahead = axes[2]; let high = -1e9;
    for (const [d, less] of ROUND) { const h = floor.top(hx + ahead[0] * d, hz + ahead[2] * d, hy + DROOP + 0.06) - less; if (h > high) high = h; }
    const into = (high + HUB - hy) / Math.max(0.35, up[1]), was = one.lift; one.down = into > 0 && up[1] > 0.2; one.lift = clamp(into, 0, DROOP + RISE + 0.03) - DROOP; one.steer = n < 2 ? car.steer : 0; if (!one.down) { one.slip = 0; one.spin += (car.speed / HUB) * STEP; return 0; }
    // What it stands on, and how that leans.
    const E = 0.3, gx = (floor.ground(hx + E, hz) - floor.ground(hx - E, hz)) / (2 * E), gz = (floor.ground(hx, hz + E) - floor.ground(hx, hz - E)) / (2 * E), l = Math.hypot(gx, 1, gz), N = [-gx / l, 1 / l, -gz / l], at = [r[0], high - car.y, r[2]], v = goes(at), rate = clamp((one.lift - was) / STEP, -4, 6), over = Math.max(0, into - DROOP - RISE); if (over > 0) hard = true;
    const holdsUp = Math.max(0, stiff * into + (rate > 0 ? IN : OUT) * swallow * rate + END * over - (over > 0 ? 9 * Math.min(0, dot(v, N)) : 0)) * STEP; later(at, [N[0] * holdsUp, N[1] * holdsUp, N[2] * holdsUp]);
    // Ahead and sideways: as much as it holds, no more.
    const s = Math.sin(one.steer), c = Math.cos(one.steer), F0 = out([s, 0, c]), k = dot(F0, N), F = unit([F0[0] - N[0] * k, F0[1] - N[1] * k, F0[2] - N[2] * k]), S = cross(N, F), along = dot(v, F), side = dot(v, S), can = grip * holdsUp; let go = drive * STEP * 0.25, hold = -side * 0.24;
    if (brake) go = clamp(-along * 0.24, -brake * can, brake * can); const all = Math.hypot(go, hold); one.slip = all > can ? clamp(Math.abs(side) / 3 + (all - can) * 4, 0, 1) : 0; if (all > can) { go *= can / all; hold *= can / all; } later(at, [F[0] * go, F[1] * go, F[2] * go]);
    // (What holds it sideways takes hold a good way above the ground, as if it leant into the turn: it slides before it falls over.)
    later([at[0] + up[0] * LOW, at[1] + up[1] * LOW, at[2] + up[2] * LOW], [S[0] * hold, S[1] * hold, S[2] * hold]);
    one.spin += (along / HUB) * STEP; one.x = car.x + at[0]; one.y = high; one.z = car.z + at[2]; return 1;
  };
  const bump = (spot, wetFirst) => {
    const r = out([spot[0], spot[1] - MIDDLE, spot[2]]), px = car.x + r[0], py = car.y + r[1], pz = car.z + r[2];
    // (A knock turns it less than it would a box of iron, so that a stone at speed throws it about but seldom over.)
    const lever = [r[0] * 0.6, r[1] * 0.6, r[2] * 0.6], meets = (nx, ny, nz, deep) => { const n = [nx, ny, nz], v = goes(r), vn = dot(v, n); if (vn < 0) { const t = cross(eased(cross(lever, n)), lever), j = (-vn * (vn < -1 ? 1.18 : 1)) / (1 + dot(t, n)), side = [v[0] - n[0] * vn, v[1] - n[1] * vn, v[2] - n[2] * vn], l = Math.hypot(...side), f = l > 1e-4 ? Math.min(0.35 * j, l * 0.3) / l : 0; const rose = car.v[1]; push(lever, [n[0] * j - side[0] * f, n[1] * j - side[1] * f, n[2] * j - side[2] * f]); /* (A rock stops it; it isn't a ramp that throws it into the sky.) */ car.v[1] = Math.min(car.v[1], Math.max(rose, KICK)); car.knock = Math.max(car.knock, -vn); } const k = Math.min(0.08, Math.max(0, deep - 0.01) * 0.35); car.x += nx * k; car.y += ny * k; car.z += nz * k; };
    floor.hit(px, py, pz, meets);
    // (Deep water is a wall to it: it is turned back towards where the ground rises.)
    if (wetFirst && floor.wet(px, pz)) { const E = 0.8, gx = floor.ground(px + E, pz) - floor.ground(px - E, pz), gz = floor.ground(px, pz + E) - floor.ground(px, pz - E), l = Math.hypot(gx, gz); if (l > 1e-4) { const n = [gx / l, 0, gz / l], vn = dot(car.v, n); if (vn < 0) for (let k = 0; k < 3; k += 1) car.v[k] -= n[k] * vn; car.x += n[0] * 0.01; car.z += n[2] * 0.01; } }
  };
  const once = (held) => {
    turned(); const ahead = axes[2], up = axes[1]; car.speed = dot(car.v, ahead); const v = car.speed, fast = Math.abs(v), ask = (held.ahead ? 1 : 0) - (held.back ? 1 : 0), way = (held.left ? 1 : 0) - (held.right ? 1 : 0);
    const can = Math.min(STEER, Math.atan((2 * AXLE * grip * felt * 0.92) / Math.max(1, v * v)) + 0.012); car.steer += clamp(way * can - car.steer, -STEP * 2.6, STEP * 2.6) * (way ? 1 : 1.4);
    // (Against the way it goes the pedal brakes first; with none held it rolls out, and on a slope it stands.)
    const against = ask && v * ask < -0.6, stands = !ask && fast < 0.8, brake = held.jump || against || stands ? BRAKE : 0, top = ask < 0 ? Math.min(BACK, most * 0.5) : most, drive = brake ? 0 : ask ? ask * (PULL[0] + PULL[1] * felt) * clamp((top - v * ask) / (top * 0.35), -0.3, 1) : -clamp(v * 0.35, -1.1, 1.1);
    const up0 = car.down ? 0 : clamp((car.y - MIDDLE - floor.ground(car.x, car.z) - FREE) / (GONE - FREE), 0, 1); car.v[1] -= (felt + (falls - felt) * up0) * STEP; let down = 0; car.wheels.forEach((one, n) => { down += wheel(one, n, drive, brake); }); const rose = car.v[1]; for (const [r, p] of todo) push(r, p); todo.length = 0; if (hard) car.v[1] = Math.min(car.v[1], Math.max(rose, KICK)); hard = false; car.down = down;
    car.knock *= 0.97; SOLID.forEach((spot, n) => bump(spot, n >= WET && n <= DRY));
    // In the air it is kept level by a wheel that spins inside it; on the ground that only takes the worst out of its swaying.
    const right = cross(up, [0, 1, 0]), hold = down ? 0.8 + light : 4.5 + 4 * light, calm = Math.exp(-STEP * (down ? 0.5 + light : 1.8 + 1.4 * light)); for (let k = 0; k < 3; k += 1) car.w[k] = (car.w[k] + right[k] * hold * STEP) * calm;
    car.x += car.v[0] * STEP; car.y += car.v[1] * STEP; car.z += car.v[2] * STEP; const [a, b, c, d] = car.turn, [p, q, r] = car.w, h = STEP / 2, t = [a + h * (p * d + q * c - r * b), b + h * (q * d + r * a - p * c), c + h * (r * d + p * b - q * a), d - h * (p * a + q * b + r * c)], l = Math.hypot(...t); car.turn = t.map((one) => one / l);
    // (On its side or its roof, and lying still, or sliding on for three seconds: it is set on its wheels again.)
    lying = up[1] < 0.35 && car.y - floor.ground(car.x, car.z) < 1.6 ? lying + STEP * (Math.hypot(...car.v) < 1.5 ? 1 : 0.35) : 0; if (lying > 1.1) put({});
  };
  /** All is counted from another place now: `turn`, a quaternion, and `at(place)` lead there (land/way.js `between`). It goes over as it is, with all its speed. */
  const moved = ({ turn: { x: a, y: b, z: c, w: d }, at }) => {
    const round = ([p, q, r]) => { const t = [2 * (b * r - c * q), 2 * (c * p - a * r), 2 * (a * q - b * p)]; return [p + d * t[0] + b * t[2] - c * t[1], q + d * t[1] + c * t[0] - a * t[2], r + d * t[2] + a * t[1] - b * t[0]]; }, [e, f, g, h] = car.turn, to = at(car); Object.assign(car, { x: to.x, y: to.y, z: to.z, v: round(car.v), w: round(car.w), turn: [d * e + a * h + b * g - c * f, d * f - a * g + b * h + c * e, d * g + a * f - b * e + c * h, d * h - a * e - b * f - c * g] }); for (const one of car.wheels) { const { x, y, z } = at(one); Object.assign(one, { x, y, z }); } turned();
  };
  return { car, put, moved, most, /** Where a spot of it is in the world. */ spot(a, b, c) { turned(); const r = out([a, b - MIDDLE, c]); return [car.x + r[0], car.y + r[1], car.z + r[2]]; }, get axes() { turned(); return axes; }, /** `held`: { ahead, back, left, right, jump: brakes }. */ step(dt, held = {}) { time = Math.min(time + dt, 0.25); while (time >= STEP) { once(held); time -= STEP; } return car; } };
};
