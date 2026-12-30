/*! Open Historia — shapes of land for ordinary worlds: ice, salt, lava, valleys and coasts © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Which of these a world has, and how large, open/ordinary.js says; height.js asks here how high the ground is with them. Each kind of world has shapes of its own: ice breaks into ridges, blades and crevasses; salt lies flat, with low ridges and pools;
// lava builds cones, and flows out in thick lobes with glowing rivers between; green land has valleys with a stream in each, and rocks that stand out on the hills; and the sea comes into the land in bays, with rocks standing in it.
// Close to every landing place lies one of what the world is known for, and the place itself stays clear of it. Pure.
const clamp = (v, low, high) => (v < low ? low : v > high ? high : v), mix = (a, b, t) => a + (b - a) * t, smooth = (from, to, v) => { const t = clamp((v - from) / (to - from), 0, 1); return t * t * (3 - 2 * t); };
const luck = (i, j, k, n) => { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 2147483647) + Math.imul(n, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/** The landing places of a world as this file wants them. `lands`: [{ lng, lat }]; `ways`: for each which way its landmark lies, 0 to 1. */
export const marksOf = (lands, ways) => lands.map(({ lng, lat }, n) => {
  const k = Math.PI / 180, la = lat * k, lo = lng * k, a = ways[n] * 2 * Math.PI;
  return { up: [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], east: [Math.cos(lo), 0, -Math.sin(lo)], south: [Math.sin(la) * Math.sin(lo), -Math.cos(la), Math.sin(la) * Math.cos(lo)], way: [Math.cos(a), Math.sin(a)] };
});
/** How far off the nearest landing place is, in metres, up to 9 kilometres. */
export const offMarks = (marks, X, Y, Z, radius) => { let near = 1e9; for (const { up, east, south } of marks) { if (X * up[0] + Y * up[1] + Z * up[2] < radius * (1 - (FAR / radius) ** 2 / 2)) continue; near = Math.min(near, Math.hypot(X * east[0] + Z * east[2], X * south[0] + Y * south[1] + Z * south[2])); } return near; };
const FAR = 9000, it = { high: 0, water: -1e9, a: 0, b: 0, beach: 0 };
/** `X`, `Y`, `Z`: a place on the globe in metres, `radius` from its middle; `ground`: how high the land lies there, `map`: with its hills left out; `sea`: the world's; `fine`: how far apart the points lie that are asked for; `air`: 0 to 1; `forms`: ordinary.js. Gives { high, water: how high water of its own stands there, far below where there is none, a, b: two numbers for
    the colours of the ground (embers.js, saltpan.js), beach: how much sand lies there by the water }, the same object each time. */
export const formed = (ripple, X, Y, Z, { ground, map, sea, fine, air, radius }, forms) => {
  const at = (far, n) => ripple(X / far + n, Y / far - n * 0.7, Z / far + n * 1.3), bent = (far, n) => at(far, n) + 0.32 * at(far * 0.29, n + 3);
  // (`near`: 1 in the middle of a round piece of land `wide` across half, `off` from the landing place on the side its landmark lies; `clear`: 0 at the landing place, 1 a little way off.)
  let e = 0, s = 0, mark = null, far_ = 1e9; for (const one of forms.marks) { const { up } = one; if (X * up[0] + Y * up[1] + Z * up[2] < radius * (1 - (FAR / radius) ** 2 / 2)) continue; const E = X * one.east[0] + Z * one.east[2], S = X * one.south[0] + Y * one.south[1] + Z * one.south[2], d = Math.hypot(E, S); if (d < far_) { far_ = d; e = E; s = S; mark = one; } }
  const from = (off) => (mark ? Math.hypot(e - mark.way[0] * off, s - mark.way[1] * off) : 1e9), near = (off, wide) => 1 - smooth(wide * 0.5, wide, from(off)), clear = (low, high) => smooth(low, high, far_);
  let high = ground, water = -1e9, a = 0, b = 0, beach = 0;

  // The sea comes in: low land near it lies lower still, and bays are cut into it.
  if (forms.bays) {
    const over = map - sea, low = 1 - smooth(2600, 3500, over); if (low > 0 && over > -400) {
      const q = bent(forms.bays.apart, 5), bay = Math.max(smooth(0.05, 0.16, q), near(540, 640)) * clear(60, 170) * low, heads = forms.bays.high * smooth(-0.02, 0.05, bent(1250, 33) + 0.03 * at(90, 6)) * smooth(-0.3, 0.3, at(2900, 2) + 0.12) * clear(240, 520) * smooth(330, 760, from(430)), land = over > 0 ? sea + 5 + Math.min(over, 700) * 0.05 + Math.max(0, over - 700) * 0.02 + heads + 30 * smooth(330, 760, from(560)) + (ground - map) * mix(0.3, 0.7, smooth(0, 1, 1 - bay)) : ground; high = Math.max(mix(ground, land, low), over > 0 ? sea + 1.5 : -1e9);
      // (Its shore: a cliff in one place, a slow beach in the next.)
      const cliff = smooth(-0.06, 0.1, at(1500, 21)), cut = mix(bay, smooth(0.42, 0.5, bay), cliff), deep = sea - 3 - 26 * smooth(0.6, 1, bay); if (over > 0 || bay > 0) { high = mix(high, Math.min(high, deep), cut); if (low > 0.02) water = sea; }
      if (forms.bays.stacks) { const n1 = bent(260, 41), n2 = bent(260, 57), top = Math.max(0, 1 - Math.abs(n1) * 7) * Math.max(0, 1 - Math.abs(n2) * 7), stack = smooth(0.3, 0.3 + Math.max(0.12, fine * 0.02), top) * smooth(0.2, 0.5, bay) * smooth(430, 640, from(430)) /* (None in the bay before him: he sees the water first.) */; if (stack > 0) high = Math.max(high, mix(high, sea + forms.bays.stacks * (0.35 + 0.9 * (at(700, 8) + 0.5)) + 6 * at(23, 4) + 14 * (top - 0.3), stack)); }
      beach = (1 - smooth(3, 16, high - sea)) * smooth(0, 0.05, bay) * low;
    }
  }
  // Long valleys with round hills between, and a stream at the bottom of each.
  if (forms.valleys) {
    const { apart, tall } = forms.valleys, q = at(apart, 9) + 0.3 * at(apart * 0.31, 13) + 0.05 * at(apart * 0.08, 2), d = Math.abs(q) * apart * 0.8, rise = smooth(18, apart * 0.3, d), spur = 1 - Math.abs(2 * bent(apart * 0.24, 31)) * 1.5; const top = tall * (0.55 + 0.9 * (at(apart * 2.1, 6) + 0.5));
    high = map + Math.max((high - map) * mix(0.12, 0.6, rise), -0.4 - 80 * rise) + rise * top * (0.62 + 0.38 * Math.max(0, spur) * smooth(0.1, 0.6, rise)); const wide = 5 + 13 * (at(900, 4) + 0.5); if (d < 90 && air > 0.05 && fine < 40) { const bed = (1 - smooth(wide * 0.6, wide * 1.9, d)) * clear(30, 80); high -= 2.6 * bed; if (d < wide * 2.6) water = Math.max(water, map - 0.9 + (map > sea ? 0 : -9)); beach = Math.max(beach, 0.6 * bed); }
  }
  // Rocks that stand out of the hills, in groups, broken off flat or leaning together.
  if (forms.tors && fine < 45) { const { apart, tall } = forms.tors, field = Math.max(smooth(0.03, 0.2, at(1300, 77)), near(260, 190)) * clear(45, 110); if (field > 0) { const top = Math.max(0, 1 - Math.abs(bent(apart, 61)) * 5.5) * Math.max(0, 1 - Math.abs(bent(apart, 83)) * 5.5), edge = Math.max(0.1, fine * 0.03), its = 0.55 * smooth(0.24, 0.24 + edge, top) + 0.45 * smooth(0.42, 0.42 + edge, top + 0.1 * at(9, 3)); high += its * field * tall * (0.5 + (at(210, 4) + 0.5)) + its * 3 * at(5.3, 1); } }

  // Blades: where two ridges cross, the ice (or slate) stands up in a sharp point, with thin edges running down from it.
  if (forms.blades) { const { apart, tall } = forms.blades, field = Math.max(smooth(-0.02, 0.17, at(apart * 8, 15)), near(620, 560)) * clear(90, 300); if (field > 0) { const wx = apart * 1.1 * at(apart * 2.3, 60), wy = apart * 1.1 * at(apart * 2.3, 67), wz = apart * 1.1 * at(apart * 2.3, 73), put = (far, n) => ripple((X + wx) / far + n, (Y + wy) / far - n * 0.7, (Z + wz) / far + n * 1.3); let sum = 0; for (const [far, much, n] of [[apart, 1, 3], [apart * 0.41, 0.42, 29], [apart * 0.17, 0.13, 47]]) { if (far < fine * 2.4) break; const one = Math.max(0, 1 - Math.abs(put(far, n) + 0.12 * at(far * 0.23, n)) * 3.6), two = Math.max(0, 1 - Math.abs(put(far, n + 7) + 0.12 * at(far * 0.23, n + 5)) * 3.6); sum += much * (one * two) ** 1.25 * (sum > 0 ? clamp(sum * 3, 0.15, 1) : 1); } high += tall * field * sum * (0.25 + 1.75 * smooth(-0.3, 0.38, at(apart * 1.7, 8)) ** 1.4); } }
  // Ridges where two sheets of ice were pressed together, in broken blocks.
  if (forms.ridges) for (const [far, much, wide, n] of [[forms.ridges.apart, 1, 52, 7], [forms.ridges.apart * 0.37, 0.4, 19, 23]]) {
    const d = Math.abs(bent(far, n)) * far * 0.8, w = Math.max(wide, fine * 1.6); if (d > w * 1.6) continue; const along = smooth(-0.16, 0.12, at(far * 1.6, n + 4)) * clear(60, 160), block = fine < 9 ? 0.55 + 1.1 * Math.abs(at(13, n)) + 0.7 * Math.abs(at(5.1, n + 2)) : 0.9; high += forms.ridges.tall * much * along * clamp(1.15 - d / w, 0, 1) ** 1.3 * block * (wide / w);
  }
  // Crevasses, side by side, where the ice goes over a step.
  if (forms.cracks && forms.cracks.apart > fine * 3) { const { apart, deep } = forms.cracks, field = Math.max(smooth(0.02, 0.2, at(2100, 35)), near(210, 190)) * clear(35, 80); if (field > 0.02) { const t = (X * 0.61 + Y * 0.23 - Z * 0.76) / apart + 3.4 * at(apart * 9, 12) + 0.5 * at(apart * 1.7, 5), d = Math.abs(t - Math.round(t)) * apart, w = apart * 0.17 * field * smooth(-0.2, 0.16, ripple(X / (apart * 2.4) + Math.round(t) * 3.7, Y / (apart * 2.4), Z / (apart * 2.4))); if (w > 0.6) high -= deep * Math.min(1, w / 5) * (1 - smooth(w * 0.55, w + Math.max(0.7, fine), d)); } }

  // A dry sea of salt: nearly level, with low ridges round great plates, pools in its lowest places, and a few old hills of salt.
  if (forms.pan) {
    const hills = forms.pan.hills ? forms.pan.hills * smooth(0.13, 0.36, bent(1900, 71) + 0.05 * at(140, 3)) * (0.8 + 0.5 * Math.abs(at(170, 6))) : 0, flat = map + (high - map) * 0.03; high = flat + hills; const level = 1 - smooth(0, 5, hills);
    for (const [far, tall, wide, n] of [[1100, 9, 42, 2], [260, 1.1, 7, 44], [83, 0.36, 2.6, 52]]) { const w = Math.max(wide, fine * 1.3), d = Math.abs(bent(far, n)) * far * 0.8; if (d < w) high += tall * (1 - smooth(0, w, d)) * level * (wide / w) * (0.6 + 0.8 * (at(far * 0.7, 5) + 0.5)); }
    const q = Math.max(bent(720, 19), mark ? 0.33 * near(135, 115) - 0.05 : -1) - (1 - clear(30, 60)) * 0.4, pool = smooth(0.13, 0.17, q) * level; a = smooth(0.02, 0.13, q) * level; if (pool > 0) { high = mix(high, map - 0.35 - 1.6 * smooth(0.17, 0.3, q), pool); if (air > 0.04) water = map - 0.2; } b = hills > 0 ? 1 - level : 0;
  }

  // Thick lobes of lava, one run out over the other, each ending in a steep edge.
  if (forms.flows) { const stays = clear(26, 110), q = mix(0.3, bent(1250, 14) + 0.12 * at(74, 9), stays), r = mix(0.3, bent(610, 38) + 0.14 * at(41, 3), stays), torn = fine < 9 ? 0.03 * at(27, 21) + 0.014 * at(9, 23) : 0, w = Math.max(0.014, fine * 0.0016) + 0.2 * smooth(0, 0.24, at(330, 31)), { tall } = forms.flows, lobes = 0.5 * smooth(-0.13, -0.13 + w, q + torn) + 0.75 * smooth(0.05, 0.05 + w, q + torn) + 0.5 * smooth(0.09, 0.09 + w * 1.6, r + torn); /* (Its edge is a wall of blocks in one place and runs out into a slope in the next.) */ high = map + (high - map) * 0.45 + tall * lobes; if (fine < 5) high += 0.5 * Math.abs(at(7, 5)) + 0.25 * Math.abs(at(2.6, 8)); b = clamp(lobes, 0, 1); }
  // Cones: great ones with a hollow at the top, and many small ones of ash. One stands within sight of every landing place.
  if (forms.cones) {
    const { apart, tall } = forms.cones; let up = 0, top = 0; const cone = (d, r, H) => { if (d >= r) return; const t = d / r, rim = 0.12, side = H * (1 - t) ** 2.15, lip = H * (1 - rim) ** 2.15; let h = side + (fine < 90 ? H * 0.075 * (Math.abs(at(r * 0.085, 11)) - 0.12) * smooth(0, 0.25, 1 - t) * smooth(rim, rim * 2, t) : 0); if (t < rim) { h = Math.max(lip - H * 0.2, lip - H * 0.34 * (1 - (t / rim) ** 2)); top = Math.max(top, smooth(rim * 0.72, rim * 0.5, t) * smooth(r * 0.09, r * 0.035, fine)); } up = Math.max(up, h); };
    for (const [far, H, few, n] of [[apart, tall, 0.55, 1], [apart * 0.19, tall * 0.13, 0.4, 2]]) {
      if (far * 0.2 < fine) continue; const i = Math.floor(X / far), j = Math.floor(Y / far), k = Math.floor(Z / far);
      for (let c = k - 1; c <= k + 1; c += 1) for (let q = j - 1; q <= j + 1; q += 1) for (let p = i - 1; p <= i + 1; p += 1) { if (luck(p, q, c, n) > few) continue; const cx = (p + 0.1 + 0.8 * luck(p, q, c, n + 10)) * far, cy = (q + 0.1 + 0.8 * luck(p, q, c, n + 20)) * far, cz = (c + 0.1 + 0.8 * luck(p, q, c, n + 30)) * far, rise = Math.sqrt(cx * cx + cy * cy + cz * cz) - radius; if (Math.abs(rise) > far * 0.5) continue; const dx = cx - X, dy = cy - Y, dz = cz - Z, off = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - rise * rise)), size = 0.55 + 0.45 * luck(p, q, c, n + 40); if (off < far * 0.48 * size) cone(off * (1 + 0.16 * at(far * 0.2, 7)), far * 0.46 * size, H * size * (1 - smooth(0.3, 0.5, Math.abs(rise) / far))); }
    }
    if (mark) cone(from(1750) * (1 + 0.16 * at(500, 7)), 1350, tall); up *= clear(140, 700); high += up; if (forms.hot) a = Math.max(a, top); b *= 1 - smooth(2, 14, up);
    if (up > 2) beach = 0;
  }
  // Rivers of lava, sunk a little into the ground between banks of their own.
  if (forms.hot && forms.flows) { const q = Math.min(Math.abs(bent(1700, 27)) * 1360, Math.abs(bent(640, 63)) * 512 + 7, mark && far_ < 1500 ? Math.abs(e * mark.way[0] + s * mark.way[1] - 78 - 90 * at(330, 17) - 24 * at(70, 5)) + smooth(700, 1500, far_) * 90 : 1e9), part = smooth(-0.12, 0.06, at(2600, 3)), w = 4 + 17 * Math.max(part, 1 - smooth(700, 1300, far_)) * (at(420, 9) + 0.5), seen = Math.max(w, fine * 0.7), steep = 1 - smooth(12, 45, Math.abs(high - map) - forms.flows.tall * 1.9), hot = (1 - smooth(seen * 0.7, seen * 1.25, q)) * (0.25 + 0.75 * Math.max(part, 1 - smooth(700, 1300, far_))) * steep * clear(35, 80); if (hot > 0.01) { high -= 1.1 * hot * Math.min(1, 12 / Math.max(1, fine)); a = Math.max(a, hot * Math.min(1, (w * 1.6) / seen)); } else if (q < seen * 3 && fine < 8) high += 0.5 * (1 - smooth(seen * 1.3, seen * 3, q)) * steep * clear(35, 80); }
  it.high = high; it.water = water; it.a = a; it.b = b; it.beach = beach; return it;
};
