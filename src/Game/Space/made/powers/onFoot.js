/*! Open Historia — the Fate Engine's powers: what they do for somebody on foot © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure, and by what a power does, never by its name: whom a bolt leaps to, how slowly all but he goes, and how he floats. What they look like is lightning.js and law/look.js; whoever he walks among is his host's.
/** `slows`: so many times slower goes all but he; `leaps`: so many a bolt strikes at most, `reach` metres to the first and `next` from each to the next, `aside` radians beside where he looks at most; `harm` to each; `angry`: once the first is after him, it leaps only to such; `roof`: how high he may fly; `flies`, `fast`: metres a second in the air; `waits`: for how long the jump key is held until he floats. */
export const FOOT = Object.freeze({ slows: 5, leaps: 5, reach: 80, next: 12, aside: 0.07, harm: 250, angry: true, flies: 9, fast: 32, roof: 420, waits: 0.28 });

const away = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Whom he points at: the one nearest to the middle of where he looks. `all`: [{ one, at: [x, y, z] }]; `open(a, b)`: nothing stands between. */
export const aimedAt = (from, way, all, { reach, aside } = FOOT, open = () => true) => {
  const near = all.map((each) => { const far = away(each.at, from), along = each.at.reduce((sum, v, k) => sum + (v - from[k]) * way[k], 0) / (far || 1); return { each, far, off: Math.acos(Math.min(1, Math.max(-1, along))) }; }).filter(({ far, off }) => far <= reach && off <= aside + 0.6 / Math.max(1, far)).sort((a, b) => a.off - b.off);
  return near.find(({ each }) => open(from, each.at))?.each || null;
};
/** Whom a bolt strikes one after the other, `first` among them: always the nearest who is left. `foe(one)`: they are after him. If the first is, it leaps only to such; else to anybody. */
export const leapsTo = (first, all, { leaps, next } = FOOT, { foe = () => false, open = () => true } = {}) => {
  const row = [first], angry = foe(first.one); let left = all.filter(({ one }) => one !== first.one && (!angry || foe(one)));
  while (row.length < leaps && left.length) { const from = row.at(-1).at, to = left.filter(({ at }) => away(at, from) <= next).sort((a, b) => away(a.at, from) - away(b.at, from)).find(({ at }) => open(from, at)); if (!to) break; row.push(to); left = left.filter((each) => each !== to); } return row;
};
/** How he flies. `walker`: walk/walker.js's; `floor(x, z, y)`: what would hold him up there; `first(from, to)`: what stands between two points, as a part of the way (made/shots.js); `clear(x, z, r, y)`: out of whatever stands there; `roof`: how high he may go; `lands(x, z)`: whether he can stand there: over water he stays afloat; `within(x, y, z)`: whether that is still inside, where a hull closes the place in.
    `step(dt, held)`: `held`: walker.js's, and `sinks`. True while he floats: then his walker isn't asked. */
export const createFlight = ({ walker, floor, first, clear, roof = Infinity, lands = () => true, within = () => true, rules = FOOT }) => {
  const { me } = walker, WIDE = 0.45, TALL = 1.8; let held_ = 0, on = false, vy = 0;
  const free = (dx, dy, dz) => within(me.x + dx, me.y + dy, me.z + dz) && [0.25, 1, TALL].every((high) => { const l = Math.hypot(dx, dy, dz) || 1, k = 1 + WIDE / l, a = [me.x, me.y + high, me.z]; return first(a, [a[0] + dx * k, a[1] + dy * k, a[2] + dz * k]) >= 1; });
  return {
    get on() { return on; }, ends() { on = false; held_ = 0; },
    step(dt, held = {}, able = true) {
      held_ = held.jump ? held_ + dt : 0; if (!able) { if (on) { on = false; me.air = true; me.vy = Math.min(0, vy); } return false; } if (!on && held_ > rules.waits) { on = true; vy = 2; } if (!on) return false;
      const f = (held.ahead ? 1 : 0) - (held.back ? 1 : 0), r = (held.right ? 1 : 0) - (held.left ? 1 : 0), l = Math.hypot(f, r) || 1, v = held.fast ? rules.fast : rules.flies, s = Math.sin(me.turn), c = Math.cos(me.turn), level = Math.cos(me.up), up = (held.jump ? 1 : 0) - (held.sinks ? 1 : 0), k = 1 - Math.exp(-dt * 3.2);
      me.vx += (((s * level * f + c * r) / l) * v - me.vx) * k; me.vz += (((-c * level * f + s * r) / l) * v - me.vz) * k; vy += ((Math.sin(me.up) * f / l + up * 0.75) * v - vy) * k;
      const many = Math.max(1, Math.ceil((Math.hypot(me.vx, vy, me.vz) * dt) / 0.3)); for (let n = 0; n < many; n += 1) {
        const dx = (me.vx * dt) / many, dy = (vy * dt) / many, dz = (me.vz * dt) / many; if (free(dx, dy, dz)) { me.x += dx; me.y += dy; me.z += dz; } else { if (free(dx, 0, 0)) me.x += dx; else me.vx = 0; if (free(0, 0, dz)) me.z += dz; else me.vz = 0; if (free(0, dy, 0)) me.y += dy; else { /* (What stops him just over the floor is the floor: it is drawn, too.) */ const low = dy < 0 ? floor(me.x, me.z, me.y) : -Infinity; if (me.y - low < 0.7) me.y = low; else vy = 0; } }
        const to = clear(me.x, me.z, WIDE, me.y); if (Math.hypot(to.x - me.x, to.z - me.z) < 0.6 && !to.tight) { me.x = to.x; me.z = to.z; } if (me.y > roof) { me.y = roof; vy = Math.min(0, vy); }
        const low = floor(me.x, me.z, me.y); if (me.y <= low + 0.02) { me.y = low; if (vy <= 0 && !held.jump && lands(me.x, me.z)) { on = false; held_ = 0; me.air = false; me.vy = 0; vy = 0; return true; } vy = Math.max(0, vy); }
      } me.air = true; me.vy = 0; return true;
    },
  };
};
