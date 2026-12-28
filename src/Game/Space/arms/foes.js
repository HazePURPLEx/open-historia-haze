/*! Open Historia — who comes at him on foot: the hive's hunters © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What they do and where they can be hit; how they look is beast.js. Pure: metres and seconds, x east, z south, `turn` 0 looks north.
export const HUNTER = Object.freeze({ health: 100, run: 5.2, creep: 2.2, sees: 90, reach: 1.7, bite: 8, every: 1.1, leap: 5.5, wide: 0.55 });
// Where it is hit: [part, f, y, radius, how many times the harm]. Its head is what to aim at.
export const HITS = Object.freeze([["head", 0.52, 0.66, 0.15, 2.5], ["head", 0.7, 0.62, 0.11, 2.5], ["body", 0.2, 0.6, 0.24, 1], ["body", -0.12, 0.56, 0.27, 1], ["body", -0.45, 0.56, 0.27, 0.8], ["body", -0.75, 0.5, 0.2, 0.8]]);
// Its six legs: where each begins, and where its foot likes to stand: [x, f, foot x, foot f].
export const LEGS = Object.freeze([1, -1].flatMap((s) => [[0.13 * s, 0.24, 0.55 * s, 0.62], [0.15 * s, 0.06, 0.72 * s, 0.05], [0.13 * s, -0.12, 0.58 * s, -0.56]].map(Object.freeze)));

export const createHunter = ({ id = 0, x, z, turn = 0, ground = () => 0, luck = 0.5 }) => ({
  id, x, z, y: ground(x, z), turn, luck, health: HUNTER.health, dead: 0, bitten: 0, speed: 0, lift: 0, rise: 0, hurt: 0, gait: luck, jaw: 0, side: (luck - 0.5) * 2,
  feet: LEGS.map(([, , fx, ff]) => { const px = x + Math.cos(turn) * fx + Math.sin(turn) * ff, pz = z + Math.sin(turn) * fx - Math.cos(turn) * ff; return { x: px, z: pz, y: ground(px, pz), t: 1, fromX: px, fromZ: pz, fromY: 0 }; }),
});
const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** One moment of a hunter. `me`: { x, z }, or null when there is nobody to hunt. Gives how much it bit him for. */
export const stepHunter = (one, dt, { me, ground, clear = (x, z) => ({ x, z }), others = [] }) => {
  let bite = 0; one.hurt = Math.max(0, one.hurt - dt * 4);
  if (one.health <= 0) { one.dead += dt; one.speed *= Math.exp(-dt * 5); } else if (me) {
    const dx = me.x - one.x, dz = me.z - one.z, off = Math.hypot(dx, dz), near = off < HUNTER.reach;
    // It doesn't run straight at him but swings from side to side, less the closer it is.
    const weave = Math.sin(one.gait * 0.7 + one.luck * 9) * 0.55 * Math.min(1, Math.max(0, (off - 4) / 14)) + one.side * 0.35 * Math.min(1, Math.max(0, (off - 6) / 20));
    let px = 0, pz = 0; for (const other of others) if (other !== one && other.health > 0) { const ox = one.x - other.x, oz = one.z - other.z, d = Math.hypot(ox, oz); if (d < 1.7 && d > 1e-3) { px += (ox / d) * (1.7 - d); pz += (oz / d) * (1.7 - d); } }
    const want = Math.atan2(dx / off + px * 0.9, -(dz / off + pz * 0.9)) + weave, turned = angle(want - one.turn); one.turn += Math.max(-4.2 * dt, Math.min(4.2 * dt, turned));
    const wish = near ? 0 : off > HUNTER.sees ? HUNTER.creep : HUNTER.run * (0.86 + one.luck * 0.28) * (1 - 0.55 * Math.min(1, Math.abs(turned))); one.speed += (wish - one.speed) * (1 - Math.exp(-dt * 5)); one.bitten -= dt;
    // The last metres it jumps.
    if (one.lift === 0 && one.rise === 0 && off < HUNTER.leap && off > HUNTER.leap * 0.6 && one.bitten <= 0) one.rise = 2.9;
    if (near && one.bitten <= 0 && Math.abs(turned) < 0.9) { bite = HUNTER.bite; one.bitten = HUNTER.every; one.jaw = 1; }
  } else one.speed *= Math.exp(-dt * 3);
  if (one.rise || one.lift) { one.lift += one.rise * dt; one.rise -= 9 * dt; if (one.lift <= 0) { one.lift = 0; one.rise = 0; } }
  one.jaw = Math.max(0, one.jaw - dt * 3.2); const s = Math.sin(one.turn), c = Math.cos(one.turn), k = one.lift > 0 ? 1.25 : 1, to = clear(one.x + s * one.speed * k * dt, one.z - c * one.speed * k * dt); one.x = to.x; one.z = to.z; one.y += (ground(one.x, one.z) - one.y) * (1 - Math.exp(-dt * 12)); one.gait += dt * (0.6 + one.speed * 1.25);
  // Three feet stand while the other three step.
  if (one.health > 0) one.feet.forEach((foot, n) => {
    const [, , fx, ff] = LEGS[n], ahead = one.speed * 0.13, hx = one.x + c * fx + s * (ff + ahead), hz = one.z + s * fx - c * (ff + ahead), mine = (n + (n > 2 ? 1 : 0)) % 2 === Math.floor(one.gait) % 2, off = Math.hypot(foot.x - hx, foot.z - hz);
    if (foot.t >= 1 && ((mine && off > 0.12) || off > 0.75)) Object.assign(foot, { t: 0, fromX: foot.x, fromZ: foot.z, fromY: foot.y });
    if (foot.t < 1) { foot.t = Math.min(1, foot.t + dt * (4 + one.speed * 1.1)); const e = foot.t * foot.t * (3 - 2 * foot.t), y = ground(hx, hz); foot.x = foot.fromX + (hx - foot.fromX) * e; foot.z = foot.fromZ + (hz - foot.fromZ) * e; foot.y = foot.fromY + (y - foot.fromY) * e + Math.sin(e * Math.PI) * 0.2; }
  });
  return bite;
};
/** Where a shot from `from` along `way` ([x, y, z], one metre long) meets it: { far, part, times } or null. */
export const hitHunter = (one, from, way) => {
  let best = null; const s = Math.sin(one.turn), c = Math.cos(one.turn), y0 = one.y + one.lift - (one.health > 0 ? 0 : 0.35 * Math.min(1, one.dead * 2.5));
  for (const [part, f, y, r, times] of HITS) { const px = one.x + s * f - from[0], py = y0 + y - from[1], pz = one.z - c * f - from[2], along = px * way[0] + py * way[1] + pz * way[2], off = px * px + py * py + pz * pz - along * along; if (off > r * r) continue; const far = along - Math.sqrt(r * r - off); if (far > 0 && (!best || far < best.far)) best = { far, part, times }; }
  return best;
};
/** Hurt by so much. Gives whether that was the end of it. */
export const hurtHunter = (one, by) => { if (one.health <= 0) return false; one.health -= by; one.hurt = 1; one.speed *= Math.max(0.15, 1 - by / 90); if (one.health > 0) return false; one.health = 0; one.dead = 1e-4; one.rise = Math.min(one.rise, 0); return true; };
