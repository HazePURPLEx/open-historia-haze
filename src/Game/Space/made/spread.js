/*! Open Historia — made worlds: what stands where, square by square © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. Everything that stands on a made world is one of a few shapes (kit.js), put down many times: { shape: [x, y, z, turn, wide, tall, r, g, b, luck, …] }, ROW numbers for each.
import { clamp, cloudy, hash, mix, rgb, soft } from "./noise.js";

export const ROW = 10;
const TURN = Math.PI * 2;
const lists = () => { const out = {}; return { out, put(shape, x, y, z, turn, wide, tall, tint, luck) { (out[shape] ||= []).push(x, y, z, turn, wide, tall, tint[0], tint[1], tint[2], luck); } }; };
const packed = (out, Numbers = Float32Array) => Object.fromEntries(Object.entries(out).map(([name, row]) => [name, new Numbers(row)]));
const WHITE = [1, 1, 1], tints = new Map(), tintOf = (hex) => { if (!tints.has(hex)) tints.set(hex, rgb(hex)); return tints.get(hex); };

/** What grows or lies in one square of `size` metres. `rows`: the description's `grows`, those of this net of squares. `Numbers`: Float64Array where the land goes on for so many metres that a place on it would be rounded. */
export const wildIn = (land, rows, ci, cj, size, Numbers) => {
  const { out, put } = lists(), base = land.sea > -1e3 ? land.sea : 0, here = land.say?.start, [sunUp, sun] = (land.say?.sky?.light?.from || [90, 0]).map((v) => (v * Math.PI) / 180);
  // (Nothing large stands where he arrives, or between him and the sun there.)
  const inWay = (x, z, s) => { const dx = x - here.x, dz = z - here.z, along = dx * Math.sin(sun) - dz * Math.cos(sun), across = Math.abs(dx * Math.cos(sun) + dz * Math.sin(sun)); return Math.hypot(dx, dz) < 5 + s * 1.6 || (s > 2 && along > 0 && along < (s * 1.3) / Math.tan(sunUp) && across < s * 1.3 + 3); };
  for (const [n, one] of rows.entries()) {
    const seed = land.seed + 3000 + (one.id ?? n) * 31, every = one.every, many = Math.ceil(size / every), [low, high] = one.above, x0 = ci * size, z0 = cj * size;
    for (let a = 0; a < many; a += 1) for (let b = 0; b < many; b += 1) {
      const i = ci * many + a, j = cj * many + b, x = x0 + ((a + 0.1 + 0.8 * hash(i, j, seed)) / many) * size, z = z0 + ((b + 0.1 + 0.8 * hash(i, j, seed + 1)) / many) * size, luck = hash(i, j, seed + 2);
      let much = one.chance ?? 1; if (one.patch) { const [wide, from, to] = one.patch; much *= clamp((cloudy(x / wide, z / wide, seed + 3, 3) - from) / (to - from)); } if (hash(i, j, seed + 4) >= much) continue;
      const y = land.height(x, z), tall = y - base; if (tall < low || tall > high) continue;
      if (one.level !== undefined || one.steep !== undefined) { const lean = Math.hypot(land.height(x + 1.2, z) - y, land.height(x, z + 1.2) - y) / 1.2; if (one.level !== undefined && lean > one.level) continue; if (one.steep !== undefined && lean < one.steep) continue; }
      // (`off`: how far it reaches at the height of a man, for one of size 1: so far it stays off a trodden way.)
      // (`where`, `not`: [so many-th in `land`, what of it]: only in that part of a shape, or anywhere but there.)
      if ((one.where && land.where(...one.where, x, z) < 0.5) || (one.not && land.where(...one.not, x, z) > 0.5)) continue;
      // (`say.bare`: [[x, z, r], …]: nothing larger than a pebble lies there.)
      if (one.size[1] > 0.2 && land.say?.bare?.some(([bx, bz, r]) => Math.hypot(x - bx, z - bz) < r)) continue;
      if (land.besides(x, z) < (one.clear ?? 1) || (one.size[1] > 0.4 && land.taken(x, z)) || land.tread(x, z) > y - 1) continue;
      const s = mix(one.size[0], one.size[1], luck ** 1.6); if (here && s > 0.9 && inWay(x, z, s)) continue; if (s > 0.2 && land.trodden(x, z) < Math.max(one.net === "tall" ? 0.4 + s : 0.3, (one.off ?? 0) * s - 0.4)) continue; const tint = one.tints ? tintOf(one.tints[Math.floor(hash(i, j, seed + 5) * one.tints.length)]) : WHITE, k = 0.86 + 0.28 * hash(i, j, seed + 6);
      put(one.shape + (one.kinds ? Math.floor(hash(i, j, seed + 8) * one.kinds) : ""), x, (one.afloat ? base : y) - (one.sink ?? 0) * s, z, one.turn === undefined ? hash(i, j, seed + 7) * TURN : (one.turn * Math.PI) / 180 + 0.3 * (hash(i, j, seed + 7) - 0.5), s, s * (0.86 + 0.3 * hash(i, j, seed + 9)) * (one.stretch ? mix(one.stretch[0], one.stretch[1], hash(i, j, seed + 10)) : 1), [tint[0] * k, tint[1] * k, tint[2] * k], luck);
    }
  }
  return packed(out, Numbers);
};

/** What a description puts down at certain places: `finds` [{ shape, at: [x, z], turn, size, tall, tint, sink, y }] (`y`: how high it stands, if not on the ground) and `trails` [{ shape, along: [[x, z], …], every, aside, sides, loose, size, tint, soil }], the same thing again and again along a line (`sides`: left and right in turn, 2: both each time; `soil`: in the ground's own colour, so much lighter or darker). */
export const foundIn = (land) => {
  const { out, put } = lists(), { finds = [], trails = [] } = land.say, dye = [0, 0, 0];
  for (const [n, one] of finds.entries()) { const [x, z] = one.at, s = one.size ?? 1; put(one.shape, x, one.y ?? land.height(x, z) - (one.sink ?? 0), z, ((one.turn ?? 0) * Math.PI) / 180, s, s * (one.tall ?? 1), one.tint ? tintOf(one.tint) : WHITE, hash(n, 5, land.seed)); }
  for (const [n, one] of trails.entries()) {
    let left = 0, k = 0; for (let m = 1; m < one.along.length; m += 1) {
      const [ax, az] = one.along[m - 1], [bx, bz] = one.along[m], l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l;
      for (; left < l; left += one.every * (one.loose ? 0.6 + 0.8 * hash(k, n, land.seed + 6) : 1)) {
        const bend = Math.sin((left / l) * Math.PI) * (soft((left + m * 60) / 16, n + 0.5, land.seed + 8) - 0.5) * (one.bend ?? 5);
        for (const side of one.sides === 2 ? [-1, 1] : one.sides === 1 ? [k % 2 ? 1 : -1] : [0]) {
          const v = bend + side * (one.aside ?? 0) + (one.loose ? (hash(k, n, land.seed + 7) - 0.5) * 2 * one.loose : 0), x = ax + ux * left - uz * v, z = az + uz * left + ux * v, s = one.size ? mix(...one.size, hash(k, n, land.seed + 9) ** 1.6) : 1, y = land.height(x, z); if (one.soil) land.paint(x, z, y, 1, dye); const tint = one.soil ? dye.map((c) => c * one.soil) : one.tints ? tintOf(one.tints[Math.floor(hash(k, n, land.seed + 10) * one.tints.length)]) : WHITE;
          put(one.shape + (one.kinds ? Math.floor(hash(k, n, land.seed + 11) * one.kinds) : ""), x, y - (one.sink ?? 0) * s, z, one.loose ? hash(k, n, land.seed + 12) * TURN : Math.atan2(ux, -uz) + 0.12 * (hash(k, n, land.seed + 13) - 0.5), s, s, tint, hash(k, n, land.seed + 14));
        } k += 1;
      } left -= l;
    }
  }
  return packed(out);
};

/** A town: its terraces, ways, houses and everything on them. */
export const townIn = (land, town) => {
  const { out, put } = lists(), say = land.towns.say, sea = land.sea, X = town.x, Z = town.z, one = (shape, x, z, turn, wide = 1, tall = wide, tint = WHITE, luck = 0, y = 0) => put(shape, X + x, y, Z + z, turn, wide, tall, tint, luck);
  const tone = (n, k) => tintOf(say.tones[Math.floor(hash(n, k, town.seed + 40) * say.tones.length)]), cloth = (n, k) => tintOf(say.cloths[Math.floor(hash(n, k, town.seed + 41) * say.cloths.length)]);
  const open = (deck) => town.bridges.filter((way) => way.from === deck.id || way.to === deck.id).map((way) => (way.to === deck.id ? Math.atan2(way.bz - deck.z, way.bx - deck.x) : Math.atan2(way.az - deck.z, way.ax - deck.x)));
  const links = [...land.towns.link(town), ...[[-1, 0], [0, -1]].flatMap(([a, b]) => land.towns.near((town.i + a) * say.every, (town.j + b) * say.every, 900).filter((it) => it.i === town.i + a && it.j === town.j + b).flatMap((it) => land.towns.link(it)))];
  const legs = (x, z, wide) => { const foot = land.height(X + x, Z + z); if (foot < -1.4) one("leg", x, z, 0, wide, -foot + 0.6, WHITE, 0, -0.6); };
  // A way on stilts, piece after piece; from the ground up where it is long.
  const way = ({ ax, az, bx, bz }, id) => { const l = Math.hypot(bx - ax, bz - az), many = Math.max(1, Math.ceil(l / 8)), turn = Math.atan2(bx - ax, -(bz - az)), piece = l / many; for (let n = 0; n < many; n += 1) { const t = (n + 0.5) / many, x = mix(ax, bx, t), z = mix(az, bz, t); one("way", x, z, turn, 1, piece / 8, tone(id, 3)); if (n % 2 === 1) { legs(x, z, 1); one("lamp", x + Math.cos(turn) * (say.bridge - 0.1) * (n % 4 === 1 ? 1 : -1), z + Math.sin(turn) * (say.bridge - 0.1) * (n % 4 === 1 ? 1 : -1), turn + (n % 4 === 1 ? -Math.PI / 2 : Math.PI / 2)); } } };
  town.bridges.forEach((it, n) => way(it, n));
  for (const it of land.towns.link(town)) { way({ ax: it.ax - X, az: it.az - Z, bx: it.bx - X, bz: it.bz - Z }, 50); }
  // What the places made with care are full of.
  for (const here of town.places) for (const it of here.things) { const tint = it.rgb || (it.tint ? tintOf(it.tint) : WHITE), y = it.afloat ? sea : it.y; put(it.shape, X + it.x, y, Z + it.z, it.turn, it.wide, it.tall, tint, it.luck); }
  for (const deck of town.decks) {
    if (deck.place) continue;
    const { x, z, r, luck, id, what } = deck, gates = open(deck); for (const it of links) for (const [px, pz] of [[it.ax - X, it.az - Z], [it.bx - X, it.bz - Z]]) if (Math.hypot(px - x, pz - z) < r + 2) gates.push(Math.atan2(pz - z, px - x));
    const free = (a, wide = 0.42) => gates.every((g) => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) > wide), rim = (count, k, from, tell) => { for (let n = 0; n < count; n += 1) { const a = from + (n / count) * TURN; if (free(a)) tell(x + Math.cos(a) * r * k, z + Math.sin(a) * r * k, Math.atan2(-Math.cos(a), Math.sin(a)), n, a); } };
    one("deck", x, z, luck * 6, r, r * 0.05 + 0.1 > 1 ? 1 : 1, tone(id, 4), luck); for (let n = 0; n < 9; n += 1) { const a = (n / 9) * TURN + luck * 6; legs(x + Math.cos(a) * r * 0.8, z + Math.sin(a) * r * 0.8, 1.35); }
    const rails = Math.round((r * TURN) / 2.6); for (let n = 0; n < rails; n += 1) { const a = ((n + 0.5) / rails) * TURN; if (free(a, (say.bridge + 1.3) / r)) one("rail", x + Math.cos(a) * (r - 0.3), z + Math.sin(a) * (r - 0.3), a + Math.PI / 2, ((r - 0.3) * TURN) / rails / 2.6, 1); }
    rim(8, 0.9, luck * 6, (px, pz, turn) => one("lamp", px, pz, turn)); if (what !== "port") rim(16, 0.885, luck * 6 + 0.19, (px, pz, turn, n) => { const s = 0.9 + 0.4 * hash(n, id, town.seed + 90); one("pot", px, pz, turn, s, s, tone(n, id)); one(say.garden[n % 5 === 2 ? 1 : 0], px, pz, turn * 3, s * (n % 5 === 2 ? 0.55 : 0.95), s * (n % 5 === 2 ? 0.55 : 0.95), WHITE, hash(n, id, 5), 0.5 * s); });
    if (what === "homes") { rim(6, 0.6, luck * 6 + 0.5, (px, pz, turn, n) => { const own = hash(n, id, town.seed + 92), s = r * (0.235 + 0.075 * own); one(`home${Math.floor(own * 2.99)}`, px, pz, turn, s, s * (0.95 + 0.5 * hash(n, id, town.seed + 93)), tone(n, id), own); }); one("pot", x, z, 0, 2, 1.1); one(say.trees[0], x, z, luck * 9, 1, 1, WHITE, luck, 0.4); rim(5, 0.3, luck * 6 + 1.1, (px, pz, turn) => one("bench", px, pz, turn)); }
    if (what === "tower") { const kind = id % 2 ? "stack" : "bloom", tall = (id % 2 ? 34 + 34 * luck : 52 + 46 * luck) * (town.first ? 1 : 0.8 + 0.5 * hash(id, 7, town.seed)); one(kind + Math.floor(luck * 1.99), x, z, (gates[0] || 0) + Math.PI / 2, r * (id % 2 ? 0.44 : 0.47), tall, tone(id, 6), luck); rim(6, 0.76, luck * 6, (px, pz, turn, n) => { if (n % 2) one("bench", px, pz, turn); else { one("pot", px, pz, turn, 1.3, 1.1, tone(n, 1)); one(n % 4 ? say.garden[1] : say.trees[0], px, pz, n, n % 4 ? 0.8 : 0.75, n % 4 ? 0.8 : 0.75, WHITE, luck, 0.45); } }); }
    if (what === "garden") { one("pool", x, z, 0, r * 0.27, 1); rim(9, 0.62, luck * 6, (px, pz, turn, n) => { one("pot", px, pz, turn, 2.4, 1.2, tone(n, 2)); one(n % 3 ? say.trees[n % say.trees.length] : say.garden[1], px, pz, n * 1.7, n % 3 ? 0.9 : 1.1, n % 3 ? 0.9 : 1.1, WHITE, hash(n, id, 8), 0.45); }); rim(8, 0.4, luck * 6 + 0.2, (px, pz, turn) => one("bench", px, pz, turn + Math.PI)); }
    if (what === "market") { rim(15, 0.7, 0.2, (px, pz, turn, n) => one("stall", px, pz, turn, 1, 1, cloth(n, id), hash(n, 4, 95))); rim(7, 0.36, 0.5, (px, pz, turn, n) => one("stall", px, pz, turn + Math.PI, 1, 1, cloth(n, id + 50), hash(n, 5, 95))); one("pot", x, z, 0, 2.2, 1.1); one(say.trees[0], x, z, 1, 1.1, 1.1, WHITE, luck, 0.45); }
    if (what === "port") one("pad", x, z, 0, r * 0.62, 1, WHITE);
    if (id >= say.near.length) rim(4, 1, luck * 6 + 0.8, (px, pz, turn, n, a) => { const bx = x + Math.cos(a) * (r + 4.8), bz = z + Math.sin(a) * (r + 4.8); if (n < 3 && land.height(X + bx, Z + bz) < sea - 1) one("boat", bx, bz, a + Math.PI, 1, 1, cloth(n, id), hash(n, id, 96), sea); });
  }
  one("square", 0, 0, 0, town.square.r, 1, WHITE, town.first ? 0.37 : hash(1, 2, town.seed)); one("hall", 0, -26, 0, 1, 1, tone(1, 2)); one("pool", 0, 9, 0, 6.5, 1);
  for (let n = 0; n < 8; n += 1) { const a = (n / 8) * TURN + 0.39; one("bench", Math.cos(a) * 11.5, 9 + Math.sin(a) * 11.5, Math.atan2(-Math.cos(a), Math.sin(a)) + Math.PI); }
  for (let n = 0; n < 16; n += 1) { const a = (n / 16) * TURN + 0.2, x = Math.cos(a) * 29.5, z = Math.sin(a) * 29.5; if (z < -8 || town.paths.some((it) => Math.hypot(it.ax * 0.87 - x, it.az * 0.87 - z) < 5)) continue; if (n % 2) { one("pot", x, z, 0, 2, 1.2, tone(n, 1)); one(n % 4 === 1 ? say.trees[0] : say.garden[1], x, z, n, n % 4 === 1 ? 1 : 0.95, n % 4 === 1 ? 1 : 0.95, WHITE, hash(n, 3, 1), 0.45); } else one("lamp", x, z, Math.atan2(-x, z)); }
  for (const it of town.paths) { const l = Math.hypot(it.bx - it.ax, it.bz - it.az) + 2.5, turn = Math.atan2(it.bx - it.ax, -(it.bz - it.az)), ux = Math.sin(turn), uz = -Math.cos(turn); const many = Math.ceil(l / 8); for (let n = 0; n < many; n += 1) { const t = l - 4 - 8 * n; one("path", it.ax + ux * t, it.az + uz * t, turn, say.path / 2.3, 1, WHITE, 0, n === many - 1 ? -0.03 : 0); } for (const s of [-1, 1]) for (let t = 8; t < l - 6; t += 14) one("lamp", it.ax + ux * t + Math.cos(turn) * s * (say.path + 0.4), it.az + uz * t + Math.sin(turn) * s * (say.path + 0.4), turn - (s * Math.PI) / 2); }
  // (Homes on the island itself, along its shore, between the paths.)
  for (let n = 0; n < say.shore; n += 1) { const a = ((n + 0.5 * hash(n, 1, town.seed + 60)) / say.shore) * TURN, d = 60 + 13 * hash(n, 2, town.seed + 60), x = Math.cos(a) * d, z = Math.sin(a) * d, y = land.height(X + x, Z + z); if (y > 2.4 || y < -0.6 || town.paths.some((it) => Math.hypot(it.bx * (d / Math.hypot(it.bx, it.bz)) - x, it.bz * (d / Math.hypot(it.bx, it.bz)) - z) < 11)) continue; const own = hash(n, 3, town.seed + 60), s = 5 + 1.8 * own; one(`home${Math.floor(own * 2.99)}`, x, z, Math.atan2(-x, z), s, s * (0.95 + 0.6 * hash(n, 4, town.seed + 60)), tone(n, 9), own, y - 0.05); }
  return packed(out);
};
