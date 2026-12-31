/*! Open Historia — made worlds: how gliders fly, land and rest © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each of them either rests on a perch of its flock, or flies: a slow wave runs through its sails while it climbs or is slow, and it glides between. It leans into its bends as far as its speed asks for. Whoever comes near makes it fly up, and its neighbours with it.
import { clamp, hash, mix } from "../noise.js";
import { EACH } from "./light.js";
import { roundOf } from "./shoals.js";

const TURN = Math.PI * 2, G = 9.8, turned = (a) => a - TURN * Math.round(a / TURN), SHY = 3.4;
export const createFlock = (say, seed) => {
  const { many, size = [0.85, 1.05], air, perches = [], sit: often = 0.6, stays: calm = [14, 70], flies = [16, 46], dark = 0 } = say, sit = often && often + (1 - often) * dark * 0.8, stays = calm.map((v) => v * (1 + 2.5 * dark)), way = roundOf(air.way), list = new Float32Array(many * EACH), h = (n, k) => hash(n, k, seed), taken = new Array(perches.length).fill(false), p = [0, 0];
  const middle = air.way.reduce((sum, [x, z]) => [sum[0] + x / air.way.length, sum[1] + z / air.way.length], [0, 0]), reach = Math.max(...air.way.map(([x, z]) => Math.hypot(x - middle[0], z - middle[1])), ...perches.map(([x, , z]) => Math.hypot(x - middle[0], z - middle[1]))) + air.wide;
  let clock = 0, seen = null;
  const gliders = Array.from({ length: many }, (_, n) => ({ n, luck: h(n, 1), size: mix(size[0], size[1], h(n, 2)), sits: false, on: -1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, head: 0, lean: 0, nose: 0, fold: 0, beats: 0, go: h(n, 3), rate: 2.6, until: 0, alarm: 0, look: 0, looks: 0, lookAt: 0, up: 0, ox: (h(n, 4) - 0.5) * 2, oz: (h(n, 5) - 0.5) * 2, oy: h(n, 6), lag: h(n, 7) }));
  // (They go round in loose companies of about six, not evenly spread like beads.)
  const goal = (b, t, ahead) => { const company = Math.floor(b.n / 6), pace = 5.6 * (0.94 + 0.12 * h(company, 8)), s = pace * t * (seed % 2 ? 1 : -1) + (h(company, 9) + 0.02 * b.lag) * way.long + 9 * b.lag + (seed % 2 ? 1 : -1) * ahead; way.at(s, p); b.gx = p[0] + air.wide * (0.45 * b.ox + 0.5 * Math.sin(t * 0.11 + company * 2 + b.lag)); b.gz = p[1] + air.wide * (0.45 * b.oz + 0.5 * Math.cos(t * 0.09 + company * 3 + b.lag)); b.gy = mix(air.high[0], air.high[1], clamp(0.5 + 0.36 * Math.sin(t * 0.13 + company * 1.9) + 0.26 * (b.oy - 0.5))); };
  const settle = (b, spot) => { const [x, y, z, look = 0] = perches[spot]; taken[spot] = true; Object.assign(b, { sits: true, on: spot, x, y, z, vx: 0, vy: 0, vz: 0, head: look + (h(b.n, 10 + spot) - 0.5) * 1.1, lean: 0, nose: 0, fold: 1, beats: 0, until: clock + mix(stays[0], stays[1], hash(b.n, Math.floor(clock), seed + 3)), alarm: 0 }); };
  const free = (b, eye) => { let best = -1, least = 1e9; for (let k = 0; k < 7; k += 1) { const spot = Math.floor(hash(k > 3 ? b.n : Math.floor(b.n / 6), k + Math.floor(clock / 20) * 9, seed + 4) * perches.length + (k > 3 ? 0 : (b.n % 6) - 2) + perches.length) % perches.length, [x, y, z] = perches[spot]; if (taken[spot]) continue; if (Math.hypot(x - eye.x, z - eye.z) < SHY + 3 && Math.abs(y - eye.y) < 6) continue; const d = Math.hypot(x - b.x, y - b.y, z - b.z); if (d < least) { least = d; best = spot; } } return best; };
  const rises = (b, from) => { if (b.on >= 0) taken[b.on] = false; const [, , , look = 0] = b.on >= 0 ? perches[b.on] : [0, 0, 0, b.head]; let a = look; if (from) { a = Math.atan2(b.x - from.x, from.z - b.z); a = look + clamp(turned(a - look), -1.2, 1.2); } a += (b.luck - 0.5) * 0.7; Object.assign(b, { sits: false, on: -1, vx: Math.sin(a) * 2.6, vz: -Math.cos(a) * 2.6, vy: 2.5 + b.luck, up: 1.5, head: b.head + clamp(turned(a - b.head), -1.5, 1.5), until: clock + mix(flies[0], flies[1], hash(b.n, Math.floor(clock), seed + 5)), alarm: 0 }); };
  // (Companies sit side by side: perches that follow each other in the list are neighbours.)
  const start = (eye) => { taken.fill(false); let spot = 0; for (const b of gliders) { b.sits = false; b.on = -1; b.up = 0; if (h(b.n, 11) < sit && spot < perches.length) { let k = (Math.floor(h(Math.floor(b.n / 6), 12) * perches.length) + (b.n % 6)) % perches.length, tries = 0; while ((taken[k] || Math.hypot(perches[k][0] - eye.x, perches[k][2] - eye.z) < 1.6) && tries < perches.length) { k = (k + 1) % perches.length; tries += 1; } if (tries < perches.length) { settle(b, k); spot += 1; continue; } } goal(b, clock, 0); b.x = b.gx; b.y = b.gy; b.z = b.gz; goal(b, clock, 6); b.head = Math.atan2(b.gx - b.x, b.z - b.gz); b.vx = Math.sin(b.head) * 6; b.vz = -Math.cos(b.head) * 6; b.vy = 0; b.fold = 0; b.until = clock + flies[1] * b.lag; } };
  const flying = (b, dt, eye) => {
    let speed, tx, ty, tz, near = 1e9; b.up = Math.max(0, b.up - dt);
    if (b.on < 0 && clock > b.until && perches.length && b.up <= 0) { b.on = free(b, eye); if (b.on >= 0) taken[b.on] = true; else b.until = clock + 6; }
    if (b.on >= 0) { // (It comes in a little from above and against the way it will look, slower and slower, and lays itself down.)
      const [x, y, z] = perches[b.on]; near = Math.hypot(x - b.x, y - b.y, z - b.z); if (Math.hypot(x - eye.x, z - eye.z) < SHY && Math.abs(y - eye.y) < 6) { taken[b.on] = false; b.on = -1; b.until = clock + 8; b.up = 0.8; b.vy += 1.5; }
      const lift = 0.10 * Math.min(near, 14); tx = x; ty = y + lift; tz = z; speed = clamp(near * 0.95 + 0.35, 0.7, 8.6);
      if (near < 0.16) { const spot = b.on; const was = b.head; settle(b, spot); b.head = was + clamp(turned(b.head - was), -0.9, 0.9); b.fold = 0.02; return; }
    } else { goal(b, clock, 9); tx = b.gx; ty = b.gy; tz = b.gz; const off = Math.hypot(tx - b.x, tz - b.z); speed = clamp(5.2 + (off - 9) * 0.12, 4.6, 9.5); }
    const dx = tx - b.x, dy = ty - b.y, dz = tz - b.z, d = Math.hypot(dx, dy, dz) || 1, k = 1 - Math.exp(-dt * (b.on >= 0 ? (near < 4 ? 5 : 2.2) : b.up > 0 ? 0.8 : 0.95)), was = Math.atan2(b.vx, -b.vz), climb = clamp((dy / d) * speed, -3.4, 2.6);
    b.vx += ((dx / d) * speed - b.vx) * k; b.vz += ((dz / d) * speed - b.vz) * k; b.vy += ((b.on >= 0 ? (dy / d) * speed : climb) - b.vy) * k + (b.up > 0 ? 2.2 * dt : 0); b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    const pace = Math.hypot(b.vx, b.vz), head = Math.atan2(b.vx, -b.vz), rate = turned(head - was) / dt; b.head += turned(head - b.head) * (1 - Math.exp(-dt * 8)); b.lean += (clamp(Math.atan((pace * rate) / G) * 1.25, -1.05, 1.05) - b.lean) * (1 - Math.exp(-dt * 4)); const brake = b.on >= 0 ? clamp((5 - speed) / 4.3) : 0; b.nose += (clamp(b.vy / Math.max(4, pace), -0.5, 0.6) * 0.8 + brake * 0.75 - b.nose) * (1 - Math.exp(-dt * 6));
    // (Waves: strong ones as it rises or brakes, one or two now and then on the level, else it glides.)
    const glide = Math.sin(clock * 0.62 + b.lag * 30) + 0.5 * Math.sin(clock * 0.27 + b.luck * 20) > 0.05, want = b.up > 0 ? 1.15 : brake > 0.2 ? 0.95 : b.vy > 0.7 ? 0.95 : glide ? 0.05 : 0.55; b.beats += (want - b.beats) * (1 - Math.exp(-dt * 3.2)); b.rate += ((b.up > 0 ? 2.5 : brake > 0.2 ? 2.0 : 0.95 + 0.25 * b.luck) - b.rate) * (1 - Math.exp(-dt * 4)); b.go = (b.go + dt * b.rate) % 64; b.fold += (0 - b.fold) * (1 - Math.exp(-dt * 13)); b.look += (0 - b.look) * (1 - Math.exp(-dt * 6));
  };
  const sitting = (b, dt, eye) => {
    b.fold = Math.min(1, b.fold + dt * 1.5); b.beats *= Math.exp(-dt * 6); b.nose *= Math.exp(-dt * 7); b.lean *= Math.exp(-dt * 7); b.go = (b.go + dt * 3) % 64;
    // (It looks about in quick small turns with stillness between.)
    if (clock > b.looks) { b.looks = clock + 0.5 + 2.8 * hash(b.n, Math.floor(clock * 7), seed + 6) ** 2; b.lookAt = (hash(b.n, Math.floor(clock * 7), seed + 7) - 0.5) * 2.5; } const d = Math.hypot(b.x - eye.x, b.z - eye.z); if (d < 9) b.lookAt = clamp(turned(Math.atan2(eye.x - b.x, b.z - eye.z) - b.head) - 0.9 * Math.sign(turned(Math.atan2(eye.x - b.x, b.z - eye.z) - b.head)), -1.5, 1.5); b.look += (b.lookAt - b.look) * (1 - Math.exp(-dt * 16));
    if (b.alarm > 0) { b.alarm -= dt; if (b.alarm <= 0) { rises(b, eye); return; } } const close = d < SHY * (0.75 + 0.5 * b.luck) && Math.abs(b.y - eye.y) < 7;
    if (close || clock > b.until) { rises(b, close ? eye : null); if (close) for (const one of gliders) if (one.sits && !one.alarm) { const off = Math.hypot(one.x - b.x, one.y - b.y, one.z - b.z); if (off < 9) one.alarm = 0.06 + off * 0.05 + 0.25 * one.luck; } }
  };
  return {
    list, many, middle, reach, high: air.high[0], perches, gliders, sleep() { seen = null; },
    step(t, dt, _fears, _count, dim, eye) {
      clock = t; if (seen === null || dt > 0.5 || dt < 0) { start(eye); seen = t; }
      const go = dt > 0.5 || dt < 0 ? 0 : dt; if (go > 0) for (const b of gliders) { if (b.sits) sitting(b, go, eye); else flying(b, go, eye); }
      for (const b of gliders) { const o = b.n * EACH; list[o] = b.x; list[o + 1] = b.y; list[o + 2] = b.z; list[o + 3] = b.head; list[o + 4] = b.nose; list[o + 5] = b.lean; list[o + 6] = b.size * dim; list[o + 7] = b.go; list[o + 8] = b.fold; list[o + 9] = b.beats; list[o + 10] = b.luck; list[o + 11] = b.look; }
    },
  };
};
