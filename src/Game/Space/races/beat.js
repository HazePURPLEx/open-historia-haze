/*! Open Historia — two on their beat, side by side © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The police in a station's street and the guard robots of a colony: they walk a straight way to its end, look about there and walk back. They wait for whoever stands before them and turn to whoever speaks to one of them.
// `acts` on their rows, as arms/people.js has it (stations/hands.js does the same). In metres; `turn` 0 looks along -z.
const APART = 0.55, WIDE = 0.45, EACH = 0.5, HALF = 19, LEAST = 9, turned = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** The longest straight way there is room for two on: { x, z (one end), dx, dz, long }, or null. `free(x, z, r)`: whether somebody has room there; `starts`: [{ x, z }] it may lead through; `ways`: which ways it may go, in radians. */
export const wayFor = (free, starts, ways) => {
  let best = null; const both = (x, z, dx, dz) => free(x - dz * APART, z + dx * APART, WIDE) && free(x + dz * APART, z - dx * APART, WIDE);
  for (const { x, z } of starts) for (const a of ways) {
    const dx = Math.cos(a), dz = Math.sin(a), reach = (s) => { let l = 0; while (l < HALF && both(x + dx * (l + EACH) * s, z + dz * (l + EACH) * s, dx, dz)) l += EACH; return l; }; if (!both(x, z, dx, dz)) continue;
    const back = reach(-1), long = back + reach(1); if (long >= LEAST && (!best || long > best.long + 0.1)) best = { x: x - dx * back, z: z - dz * back, dx, dz, long };
  }
  return best;
};
/** The rows of the two, with where they begin and what they do. `pace`: how fast their own walk goes, metres a second. */
export const onBeat = (rows, way, pace) => {
  const { x, z, dx, dz, long } = way, all = []; let at = long * 0.35, goes = 1, rests = 0, lead = null;
  const spot = (n) => { const side = n ? APART : -APART; return { x: x + dx * at - dz * side, z: z + dz * at + dx * side }; };
  const step = (one, dt, me) => {
    // (The first who is asked in a moment moves both.)
    lead ??= one; const wants = Math.atan2(dx * goes, -dz * goes); one.seconds += dt;
    if (one === lead) {
      const px = x + dx * at, pz = z + dz * at, near = (me.x - px) * dx * goes + (me.z - pz) * dz * goes, off = Math.abs((me.x - px) * dz - (me.z - pz) * dx), stops = all.some((each) => each.talks) || (near > -0.2 && near < 1.6 && off < 1.3), ready = all.every((each) => Math.abs(turned(wants - each.turn)) < 0.25);
      if (rests > 0) { rests -= dt; if (rests <= 0) goes = -goes; for (const each of all) each.pace = 0; }
      else { const wish = stops || !ready ? 0 : pace; for (const each of all) each.pace = (each.pace || 0) + (wish - (each.pace || 0)) * (1 - Math.exp(-dt * 4)); at += goes * (one.pace || 0) * dt; if (goes > 0 ? at >= long : at <= 0) { at = Math.max(0, Math.min(long, at)); rests = 5 + 4 * one.luck; } }
    }
    const to = one.talks ? Math.atan2(one.talks.x - one.x, one.z - one.talks.z) : rests > 0 ? one.turn : wants; one.turn += turned(to - one.turn) * (1 - Math.exp(-dt * 2.6)); one.speed = (one.pace || 0) > 0.03 ? one.pace : 0; Object.assign(one, spot(one.row.beat));
  };
  return rows.slice(0, 2).map((row, n) => ({ ...row, ...spot(n), beat: n, stays: true, turn: Math.PI - Math.atan2(dx, -dz), acts: { step: (one, dt, me) => { if (!all.includes(one)) all.push(one); step(one, dt, me); }, pose() {} } }));
};
