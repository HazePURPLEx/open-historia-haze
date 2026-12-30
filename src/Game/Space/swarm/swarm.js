/*! Open Historia — a swarm: what each of hundreds of animals does © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure: no picture, no sound. All numbers of all of them lie in a few long rows, one place for each, so that a thousand are gone through in a moment. Each has its own size, pace, side
// and patience, and nobody leads: the swarm is what comes of it. Metres and seconds; `head` 0 looks along +z.
export const NONE = 0, GOES = 1, STRIKES = 2, THROWN = 3, KICKS = 4, DEAD = 5;
/** `size`: how large, [least, most] of its own measure; `fast`: metres a second; `turns`: radians a second; `body`: [how high its middle is, how thick it is], of its size; `reach`: from how far it strikes; `rests`: seconds between two strikes; `ring`: how far off they circle him, [least, most]; `heavy`: how hard it is to throw. */
export const KINDS = Object.freeze({
  runner: { id: 0, look: "beetle", health: 26, harm: 2, size: [0.46, 0.64], fast: [5.4, 7.4], turns: 9, body: [0.2, 0.36], reach: 1.25, rests: [0.9, 2.2], ring: [2.6, 6.5], heavy: 0.6 },
  reaper: { id: 1, look: "reaper", health: 62, harm: 4, size: [0.66, 0.95], fast: [4.2, 5.6], turns: 6.5, body: [0.42, 0.4], reach: 1.7, rests: [1.3, 2.8], ring: [3.4, 8.5], heavy: 1 },
  giant: { id: 2, look: "reaper", health: 1500, harm: 16, size: [3.1, 3.7], fast: [3.7, 4.2], turns: 1.9, body: [0.44, 0.4], reach: 4.6, rests: [1.6, 2.4], ring: [4, 5], heavy: 40 },
});
const LIST = Object.values(KINDS), TAU = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t, soft = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); }, around = (a) => a - TAU * Math.round(a / TAU);
const FALL = 9.8, HASH = 2.2, WIDE = 164;
export const STRUCK = 0.42, STRIKE = 0.72;
/** `field`: field.js; `most`: how many places there are; `moves`: { beetle, reaper }: bake.js's `rows` and `long`; `dice`: 0 to 1. */
export const createSwarm = ({ field, most, moves, dice = Math.random }) => {
  const F = () => new Float32Array(most), one = { x: F(), y: F(), z: F(), vx: F(), vy: F(), vz: F(), head: F(), speed: F(), size: F(), health: F(), t: F(), phase: F(), luck: F(), lane: F(), ring: F(), fast: F(), fearX: F(), fearZ: F(), wait: F(), pace: F(), pause: F(), roll: F(), tip: F(), rolls: F(), tips: F(), burnt: F(), hit: F(), sunk: F(), upX: F(), upY: F().fill(1), upZ: F(), a: F(), b: F(), m: F(), pushX: F(), pushZ: F(), held: F(), climbs: F(), state: new Uint8Array(most), kind: new Uint8Array(most), hunts: new Uint8Array(most), torn: new Uint8Array(most) };
  const { x, y, z, vx, vy, vz, head, speed, size, health, t, phase, luck, lane, ring, fast, fearX, fearZ, wait, pace, pause, roll, tip, rolls, tips, burnt, hit, sunk, upX, upY, upZ, a, b, m, pushX, pushZ, held, climbs, state, kind, hunts, torn } = one;
  const heads = new Int32Array(WIDE * WIDE), after = new Int32Array(most), rows = LIST.map(({ look }) => moves[look]); let top = 0, alive = 0, dead = 0, strikers = 0, seconds = 0, out = [];
  const cellOf = (px, pz) => { const i = Math.max(0, Math.min(WIDE - 1, ((px - field.x0) / HASH) | 0)), j = Math.max(0, Math.min(WIDE - 1, ((pz - field.z0) / HASH) | 0)); return j * WIDE + i; };
  const born = (name, px, pz, way = dice() * TAU, deep = 0) => {
    let i = 0; while (i < most && state[i] !== NONE) i += 1; if (i >= most) return -1; const its = KINDS[name], k = dice(); for (let n = 0; n < 12 && field.blocked(px, pz); n += 1) { px += (dice() - 0.5) * 8; pz += (dice() - 0.5) * 8; } top = Math.max(top, i + 1); alive += 1;
    x[i] = px; z[i] = pz; y[i] = field.over(px, pz) - deep; vx[i] = vy[i] = vz[i] = 0; head[i] = way; speed[i] = its.fast[0] * 0.6; size[i] = mix(...its.size, k * k); health[i] = its.health * (name === "giant" ? 1 : mix(0.8, 1.25, k)); t[i] = 0; phase[i] = dice() * 32; luck[i] = dice(); lane[i] = (dice() * 2 - 1) * 1.05; ring[i] = mix(...its.ring, dice()); fast[i] = mix(...its.fast, dice()) * mix(1, 0.93, k); fearX[i] = fearZ[i] = 0; wait[i] = dice() * its.rests[1]; pace[i] = 0.4 + dice() * 2; pause[i] = 0; roll[i] = tip[i] = rolls[i] = tips[i] = burnt[i] = hit[i] = sunk[i] = 0; upX[i] = upZ[i] = 0; upY[i] = 1; held[i] = climbs[i] = 0; hunts[i] = 0; torn[i] = 0; state[i] = GOES; kind[i] = its.id; return i;
  };
  const gone = (i) => { state[i] = NONE; if (i === top - 1) while (top > 0 && state[top - 1] === NONE) top -= 1; };
  const lets = (i) => { if (hunts[i]) { hunts[i] = 0; strikers -= 1; } };
  const dies = (i, way, hard, how) => {
    lets(i); alive -= 1; dead += 1; const big = LIST[kind[i]].heavy, k = Math.min(9, hard / big); health[i] = 0; const flies = state[i] === THROWN; state[i] = DEAD; t[i] = 0; out.push({ type: "died", i, how, x: x[i], y: y[i], z: z[i], size: size[i], kind: kind[i], hard, way });
    if (!flies) { vx[i] = Math.sin(head[i]) * speed[i] * 0.55 + way[0] * k; vz[i] = Math.cos(head[i]) * speed[i] * 0.55 + way[2] * k; vy[i] = Math.min(6, 1.3 + k * 0.45 + dice() * 1.2) / Math.min(2.2, Math.max(1, size[i])); rolls[i] = (dice() < 0.5 ? -1 : 1) * (4 + dice() * 5) / Math.max(1, size[i] * 0.8); tips[i] = (dice() - 0.5) * 5 / Math.max(1, size[i]); }
  };
  // How it stands: whatever turns it over in the air ends on its back (`over`), or on its feet again.
  const ends = (value, over) => { const turn = over ? Math.PI : 0; return turn + TAU * Math.round((value - turn) / TAU); };
  const flies = (i, dt) => {
    vy[i] -= FALL * dt; x[i] += vx[i] * dt; y[i] += vy[i] * dt; z[i] += vz[i] * dt; roll[i] += rolls[i] * dt; tip[i] += tips[i] * dt; const g = field.over(x[i], z[i]); if (y[i] > g) return false;
    y[i] = g; if (vy[i] < -2.2) { out.push({ type: "lands", x: x[i], y: g, z: z[i], size: size[i], hard: -vy[i] }); vy[i] *= -0.28; vx[i] *= 0.55; vz[i] *= 0.55; rolls[i] *= 0.6; tips[i] *= 0.5; return false; } vy[i] = 0; return true;
  };
  const slides = (i, dt) => { const k = Math.exp(-dt * 5); vx[i] *= k; vz[i] *= k; x[i] += vx[i] * dt; z[i] += vz[i] * dt; y[i] = field.over(x[i], z[i]); };
  const leans = (i, dt) => { const r = 0.5, lx = field.leanX(x[i], z[i]), lz = field.leanZ(x[i], z[i]), l = 1 / Math.hypot(lx, 1, lz), k = 1 - Math.exp(-dt * 9); upX[i] += (-lx * l - upX[i]) * k; upY[i] += (l - upY[i]) * k; upZ[i] += (-lz * l - upZ[i]) * k; return r; };

  const step = (dt, him) => {
    seconds += dt; heads.fill(-1); for (let i = 0; i < top; i += 1) if (state[i] === GOES || state[i] === STRIKES) { const c = cellOf(x[i], z[i]); after[i] = heads[c]; heads[c] = i; } const places = Math.min(7, 2 + Math.floor(alive / 110)), old = dead > 160 ? 5 : 13;
    for (let i = 0; i < top; i += 1) {
      const now = state[i]; if (now === NONE) continue; const its = LIST[kind[i]], row = rows[kind[i]].rows, s = size[i]; t[i] += dt; if (hit[i] > 0) hit[i] = Math.max(0, hit[i] - dt * 6);
      if (now === DEAD) {
        const down = vy[i] !== 0 || y[i] > field.over(x[i], z[i]) + 0.02 ? flies(i, dt) : true; if (down) { slides(i, dt); const k = 1 - Math.exp(-dt * 11); roll[i] += (ends(roll[i], true) - roll[i]) * k; tip[i] += (ends(tip[i], false) - tip[i]) * k; }
        leans(i, dt); const [from, many, long] = row.curl; a[i] = from + Math.min(many - 1.01, ((t[i] / long) * (many - 1)) / Math.max(1, s * 0.6)); m[i] = 0; if (t[i] > old + luck[i] * 4) { sunk[i] += dt * 0.35 * s; if (sunk[i] > s * 0.8) { gone(i); dead -= 1; } } continue;
      }
      if (now === THROWN) { const [from, many, long] = row.flail; a[i] = from + (((t[i] / long + luck[i]) % 1) * (many - 1)); m[i] = 0; leans(i, dt); if (flies(i, dt)) { state[i] = KICKS; t[i] = 0; } continue; }
      if (now === KICKS) {
        // On its back it kicks for a moment, then throws itself round.
        slides(i, dt); leans(i, dt); const until = 0.7 + luck[i] * 1.6, rights = t[i] > until, k = 1 - Math.exp(-dt * (rights ? 9 : 11)); roll[i] += (ends(roll[i], !rights) - roll[i]) * k; tip[i] += (ends(tip[i], false) - tip[i]) * k; const [from, many, long] = row.flail; a[i] = from + (((t[i] / long + luck[i]) % 1) * (many - 1)); b[i] = row.idle[0]; m[i] = rights ? soft((t[i] - until) / 0.4) : 0; if (t[i] > until + 0.55) { state[i] = GOES; t[i] = 0; roll[i] = tip[i] = 0; speed[i] = 0; } continue;
      }
      const dx = him.x - x[i], dz = him.z - z[i], d = Math.hypot(dx, dz) || 0.01, tx = dx / d, tz = dz / d; let wx, wz, want = fast[i];
      if (now === STRIKES) {
        const was = t[i] - dt, [from, many] = row.strike, u = t[i] / STRIKE; speed[i] *= Math.exp(-dt * 7); if (was < STRUCK * STRIKE && t[i] >= STRUCK * STRIKE && d < its.reach + 0.5) out.push({ type: "bite", i, harm: its.harm, x: x[i], z: z[i], giant: kind[i] === 2 });
        a[i] = phase[i]; b[i] = from + Math.min(many - 1.01, u * (many - 1)); m[i] = Math.min(1, u * 8, (1 - u) * 5); if (u >= 1) { state[i] = GOES; lets(i); wait[i] = mix(...its.rests, dice()); fearX[i] -= tx * 3.2; fearZ[i] -= tz * 3.2; m[i] = 0; } head[i] += Math.max(-its.turns * 0.6 * dt, Math.min(its.turns * 0.6 * dt, around(Math.atan2(tx, tz) - head[i]))); leans(i, dt); continue;
      }
      wait[i] -= dt; const way = field.way(x[i], z[i]), near = ring[i] + 2.5, close = d < near + 5 && way.far < d * 1.7 + 6;
      if (close && !hunts[i] && wait[i] <= 0 && (strikers < places || kind[i] === 2)) { hunts[i] = 1; strikers += 1; }
      if (hunts[i]) {
        // It goes for him.
        if (d > near + 12) lets(i); const round = way.far < 900 && (field.blocked(x[i] + tx * 1.5, z[i] + tz * 1.5) || field.blocked(x[i] + tx * 3.5, z[i] + tz * 3.5)); wx = round ? way.x : tx; wz = round ? way.z : tz; want *= 1.18; if (d < its.reach * 0.92) { state[i] = STRIKES; t[i] = 0; continue; }
      } else if (close) {
        // It goes round him, now nearer, now further off, and stops to look.
        const sign = lane[i] < 0 ? -1 : 1, off = (d - ring[i] * (0.85 + 0.25 * Math.sin(seconds * 0.7 + luck[i] * 40))) * 0.55; wx = tx * off + sign * tz * 0.9; wz = tz * off - sign * tx * 0.9; want *= Math.min(1, 0.38 + 0.4 * luck[i] + Math.abs(off) * 0.4); if (luck[i] > 0.985 - dt * 0.2 && dice() < 0.02) lane[i] = -lane[i];
      } else {
        // The way to him, each in a lane of its own: far off they come as one stream, nearer they spread to both sides.
        const spreads = lane[i] * (0.32 + 0.75 * soft((46 - d) / 26)) * soft((d - 5) / 9), c = Math.cos(spreads), n = Math.sin(spreads), l = way.x || way.z ? way : { x: tx, z: tz }; wx = l.x * c + l.z * n; wz = l.z * c - l.x * n; const px = x[i] + wx * 3, pz = z[i] + wz * 3; if (spreads && field.blocked(px, pz)) { wx = l.x; wz = l.z; } if (d < 70) want *= 1.08;
      }
      // Its own restlessness: it never runs quite straight, and stops for a blink now and then, as insects do.
      { const n = luck[i] * 90, w = 0.34 * Math.sin(seconds * (1.1 + luck[i]) + n) + 0.22 * Math.sin(seconds * 2.7 + n * 1.7), k = kind[i] === 2 ? 0.25 : close ? 0.6 : 1, ox = wx; wx += wz * w * k; wz -= ox * w * k; } pace[i] -= dt; if (pace[i] <= 0) { if (pause[i] > 0) { pause[i] = 0; pace[i] = (close ? 0.35 : 0.9) + dice() * (close ? 1.1 : 3.4); } else { pause[i] = kind[i] !== 2 && !hunts[i] && dice() < (close ? 0.85 : 0.3) ? 1 : 0; pace[i] = pause[i] ? 0.1 + dice() * (close ? 0.8 : 0.22) : 1 + dice() * 2; } } if (pause[i]) want *= close ? 0 : 0.25;
      // Room between them: whoever comes too near is pushed off, the lighter one more.
      let px = 0, pz = 0, seen = 0; const r = s * (kind[i] === 0 ? 0.72 : 0.78), ci = Math.max(1, Math.min(WIDE - 2, ((x[i] - field.x0) / HASH) | 0)), cj = Math.max(1, Math.min(WIDE - 2, ((z[i] - field.z0) / HASH) | 0)), wide = kind[i] === 2 ? 2 : 1;
      for (let q = Math.max(0, cj - wide); q <= Math.min(WIDE - 1, cj + wide); q += 1) for (let p = Math.max(0, ci - wide); p <= Math.min(WIDE - 1, ci + wide); p += 1) for (let j = heads[q * WIDE + p]; j >= 0 && seen < 14; j = after[j]) { if (j === i) continue; const ex = x[i] - x[j], ez = z[i] - z[j], sum = r + size[j] * (kind[j] === 2 ? 0.62 : 0.75), dd = ex * ex + ez * ez; if (dd > sum * sum) continue; seen += 1; const e = Math.sqrt(dd) || 0.01, heavy = LIST[kind[j]].heavy / (its.heavy + LIST[kind[j]].heavy), k = ((sum - e) / sum) * heavy * 2; px += (ex / e) * k; pz += (ez / e) * k; }
      { const k = 1 - Math.exp(-dt * 12); pushX[i] += (px - pushX[i]) * k; pushZ[i] += (pz - pushZ[i]) * k; } wx += pushX[i] * 1.3; wz += pushZ[i] * 1.3;
      { const f = Math.hypot(fearX[i], fearZ[i]); if (f > 0.05) { wx += fearX[i]; wz += fearZ[i]; want = Math.max(want, fast[i] * Math.min(1.25, 0.5 + f)); const k = Math.exp(-dt * 2.4); fearX[i] *= k; fearZ[i] *= k; } }
      const lx = field.leanX(x[i], z[i]), lz = field.leanZ(x[i], z[i]), l = Math.hypot(wx, wz) || 1, up = (lx * wx + lz * wz) / l; want *= up > 0 ? Math.max(0.42, 1 / (1 + up * 0.8)) : 1;
      const looks = want < 0.4 && close ? Math.atan2(tx, tz) : Math.atan2(wx, wz), off = around(looks - head[i]), most_ = its.turns * dt * (pause[i] ? 0.8 : 1); head[i] = around(head[i] + Math.max(-most_, Math.min(most_, off))); want *= Math.max(0.12, 1 - Math.abs(off) * 0.42); speed[i] += Math.max(-26 * dt, Math.min((kind[i] === 2 ? 6 : 17) * dt, want - speed[i]));
      const rises = lx * Math.sin(head[i]) + lz * Math.cos(head[i]), go = (speed[i] * dt) / Math.min(rises > 0 ? 5 : 2.6, Math.sqrt(1 + rises * rises * 0.7)); /* (Down a wall it lets itself drop from hold to hold.) */ let nx = x[i] + Math.sin(head[i]) * go + pushX[i] * dt * 2.6, nz = z[i] + Math.cos(head[i]) * go + pushZ[i] * dt * 2.6;
      const free = climbs[i] > 0, near_ = free ? null : field.stonesAt(nx, nz); if (near_) for (const stone of near_) { if (stone.over && kind[i] !== 2) continue; const ex = nx - stone.x, ez = nz - stone.z, e = Math.hypot(ex, ez) || 0.01, least = stone.r * (stone.over ? 0.4 : 0.95) + s * 0.3; if (e < least) { nx = stone.x + (ex / e) * least; nz = stone.z + (ez / e) * least; } }
      // (He himself is in the way as well.)
      { const ex = nx - him.x, ez = nz - him.z, e = Math.hypot(ex, ez) || 0.01, least = 0.35 + s * 0.45; if (e < least) { nx = him.x + (ex / e) * least; nz = him.z + (ez / e) * least; } }
      // (Caught between two stones, it climbs over them after a moment, and until it is out again.)
      if (free) climbs[i] = Math.max(field.blocked(nx, nz) ? 0.1 : 0, climbs[i] - dt); else { held[i] = !close && speed[i] > 1.5 && Math.hypot(nx - x[i], nz - z[i]) < go * 0.3 ? held[i] + dt : Math.max(0, held[i] - dt * 0.5); if (held[i] > 1.2) { held[i] = 0; climbs[i] = 1.6; } }
      x[i] = nx; z[i] = nz; { const to = field.over(nx, nz, free); y[i] += (to - y[i]) * (1 - Math.exp(-dt * (y[i] < to - 0.4 ? 9 : 24))); } leans(i, dt);
      const [run, many] = row.run, [idle, idles, long] = row.idle; phase[i] = (phase[i] + ((speed[i] * dt) / (rows[kind[i]].long * s)) * (many - 1)) % (many - 1); a[i] = run + phase[i]; b[i] = idle + (((seconds / long + luck[i]) % 1) * (idles - 1)); m[i] = 1 - soft((speed[i] - 0.15) / 0.9);
      // (Standing before him it lifts what it strikes with.)
      if (close && pause[i] && m[i] > 0.6 && luck[i] > 0.35) { b[i] = row.strike[0] + 5 + Math.sin(seconds * 9 + luck[i] * 50) * 0.9; m[i] *= 0.85; }
    }
    const told = out; out = []; return told; // (With whoever died of a shot since the last step.)
  };
  return {
    one, born, step, get top() { return top; }, get alive() { return alive; }, get dead() { return dead; }, get strikers() { return strikers; },
    /** The first of them a shot meets: `from`, `way` [x, y, z]. Gives { i, far } or null; `past`: those already met. Whoever it goes close by starts aside. */
    meets(from, way, reach, past = null, scares = 1.5) {
      let best = -1, far = reach; for (let i = 0; i < top; i += 1) {
        if (state[i] === NONE || state[i] === DEAD) continue; const [tall, thick] = LIST[kind[i]].body, s = size[i], cx = x[i] - from[0], cy = y[i] + tall * s - from[1], cz = z[i] - from[2], along = cx * way[0] + cy * way[1] + cz * way[2]; if (along < 0 || along > reach + 3) continue;
        const off = cx * cx + cy * cy + cz * cz - along * along, r = thick * s; if (off < r * r) { const at = along - Math.sqrt(r * r - off); if (at < far && !past?.includes(i)) { far = Math.max(0, at); best = i; } } else if (scares && off < (r + scares) ** 2 && kind[i] !== 2 && along < far) { const ox = cx - way[0] * along, oz = cz - way[2] * along, l = Math.hypot(ox, oz) || 1, k = 0.9 * (0.4 + luck[i]); fearX[i] = fearX[i] * 0.6 + (ox / l) * k; fearZ[i] = fearZ[i] * 0.6 + (oz / l) * k; }
      } return best < 0 ? null : { i: best, far };
    },
    /** A shot meets it: `way` it came, `push` how hard. True if it dies of it. */
    hurt(i, harm, way, push = 1, how = "ball") {
      if (state[i] === NONE || state[i] === DEAD) return false; health[i] -= harm; hit[i] = 1; if (health[i] <= 0) { dies(i, way, push * 2.4, how); return true; } const k = push / LIST[kind[i]].heavy; speed[i] *= Math.max(0.15, 1 - k * 0.5); fearX[i] += way[0] * k * 0.8; fearZ[i] += way[2] * k * 0.8; return false;
    },
    /** Something bursts there: `harm` in the middle, none `wide` metres off. Further off they are thrown over, and run from it. Gives how many died. */
    bursts(at, harm, wide) {
      let many = 0; for (let i = 0; i < top; i += 1) {
        if (state[i] === NONE) continue; const its = LIST[kind[i]], ex = x[i] - at[0], ey = y[i] + its.body[0] * size[i] - at[1], ez = z[i] - at[2], d = Math.max(0, Math.hypot(ex, ey, ez) - its.body[1] * size[i]), l = Math.hypot(ex, ez) || 0.1; if (d > wide * 2.6) continue;
        const k = Math.max(0, 1 - d / wide), way = [ex / l, 0.5, ez / l], push = (k * 13 + 2) / Math.max(0.5, its.heavy) ** 0.8;
        if (state[i] === DEAD) { if (k > 0) { vx[i] += way[0] * push * 0.7; vz[i] += way[2] * push * 0.7; vy[i] = Math.max(vy[i], k * 6 / Math.max(1, size[i])); rolls[i] = (dice() - 0.5) * 12; burnt[i] = Math.max(burnt[i], k); } continue; }
        if (k > 0) { burnt[i] = Math.max(burnt[i], k); health[i] -= harm * k; hit[i] = 1; if (health[i] <= 0) { many += 1; dies(i, way, 0, k > 0.45 && kind[i] !== 2 ? "torn" : "burst"); } if (kind[i] === 2) { if (health[i] > 0) { speed[i] *= 0.3; continue; } } else { lets(i); if (state[i] !== DEAD) { state[i] = THROWN; t[i] = 0; } vx[i] = way[0] * push * (0.7 + dice() * 0.6); vz[i] = way[2] * push * (0.7 + dice() * 0.6); vy[i] = 2.4 + k * 8 * (0.6 + dice() * 0.7); rolls[i] = (dice() - 0.5) * 22; tips[i] = (dice() - 0.5) * 18; } }
        else if (kind[i] !== 2) { const f = 2.4 * (1 - d / (wide * 2.6)); fearX[i] += way[0] * f; fearZ[i] += way[2] * f; lets(i); if (state[i] === STRIKES) state[i] = GOES; }
      } field.fear(at[0], at[2], wide * 1.3, 9); return many;
    },
    /** It is in pieces: its place is free. */
    tears(i) { if (state[i] === DEAD) { gone(i); dead -= 1; } },
    /** All that live run from him, or all are gone. */
    clear() { state.fill(NONE); out = []; top = alive = dead = strikers = 0; },
  };
};
