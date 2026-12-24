/*! Open Historia — the end of a night, under the microscope © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "sperm animation plays reaching a egg during end scenes" (HazePURPLEx, 2026-12-24). Only cells, as a microscope sees them, and to their real
// sizes in thousandths of a millimetre: the egg 104 across with its clear coat and the small cells round it, a swimmer's head 4.6 long, its tail 48,
// going about 90 a second. Nothing is fetched. The still parts are painted once, dot by dot; what moves is a few hundred strokes a picture.
//   const cells = openCells(canvas, { still });   cells.play();   cells.end();   cells.dispose();   cells.done: a promise, once one has reached the egg
const TAU = Math.PI * 2, EGG = 52, COAT_IN = 55, COAT_OUT = 68, FULL = 15.5, HERO = Math.PI * 0.955;
const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const dice = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(hash(i, j), hash(i + 1, j), a), mix(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
const clouds = (x, y) => noise(x, y) * 0.55 + noise(x * 2.1 + 7, y * 2.1 + 3) * 0.29 + noise(x * 4.3 + 1, y * 4.3 + 9) * 0.16;
// Round droplets, one here and there.
const droplets = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let most = 0; for (let a = i - 1; a <= i + 1; a += 1) for (let b = j - 1; b <= j + 1; b += 1) { const h = hash(a, b); if (h < 0.45) continue; const size = 0.14 + h * h * 0.3, d = Math.hypot(x - a - 0.2 - hash(a + 91, b) * 0.6, y - b - 0.2 - hash(a, b + 57) * 0.6) / size; if (d < 1) most = Math.max(most, (1 - d * d) * (0.4 + h * 0.6)); } return most; };
const paint = (w, h, dot) => { const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h; const c = canvas.getContext("2d"), image = c.createImageData(w, h), d = image.data, out = [0, 0, 0, 0]; for (let y = 0, i = 0; y < h; y += 1) for (let x = 0; x < w; x += 1, i += 4) { dot(x, y, out); d[i] = out[0]; d[i + 1] = out[1]; d[i + 2] = out[2]; d[i + 3] = out[3] * 255; } c.putImageData(image, 0, 0); return canvas; };
const put = (out, r, g, b, a) => { out[0] = r; out[1] = g; out[2] = b; out[3] = a; };

// The egg, 150 across the picture: its grainy yolk, the thin gap, the small second cell that sits in it, and the clear coat.
const EGG_WIDE = 150;
const paintEgg = (size) => { const k = EGG_WIDE / size, px = 24, py = -47.6; return paint(size, size, (X, Y, out) => {
  const x = (X + 0.5) * k - EGG_WIDE / 2, y = (Y + 0.5) * k - EGG_WIDE / 2, r = Math.hypot(x, y); if (r > COAT_OUT + 1.2) { put(out, 0, 0, 0, 0); return; }
  const lit = (-x * 0.55 - y * 0.75) / Math.max(r, 1), soft = k * 1.2, wob = (noise(x * 0.11 + 40, y * 0.11) - 0.5) * 1.5;
  // The coat: glass, brighter at its two edges, with faint lines running out through it.
  const inCoat = clamp((r - COAT_IN) / soft) * clamp((COAT_OUT + wob * 0.5 - r) / soft), across = (r - COAT_IN) / (COAT_OUT - COAT_IN), a = Math.atan2(y, x), lines = noise(a * 60 + 200, r * 0.06) * 0.5 + noise(a * 23 + 90, r * 0.2) * 0.5;
  const edge = Math.exp(-((r - COAT_OUT + 0.9) ** 2) / 1.1) * 0.75 + Math.exp(-((r - COAT_IN - 0.5) ** 2) / 0.7) * 0.5;
  let R = 255, G = 214, B = 158, A = inCoat * (0.1 + lines * 0.09 + edge * 0.62 + clamp(lit) * 0.2 * across + clamp(-lit) * 0.05);
  if (r < COAT_IN + soft && r > EGG - 1) { R = 214; G = 150; B = 92; A = Math.max(A, 0.13); }
  // The little second cell.
  const pr = Math.hypot((x - px) * 1.0, (y - py) * 1.35); if (pr < 5.6) { const z = Math.sqrt(Math.max(0, 1 - (pr / 5.6) ** 2)), s = 0.5 + 0.5 * (z * 0.6 - ((x - px) * 0.05 + (y - py) * 0.09)), pa = clamp((5.6 - pr) / soft) * 0.92; R = mix(R, 214 * s + 26, pa); G = mix(G, 156 * s + 18, pa); B = mix(B, 104 * s + 14, pa); A = Math.max(A, pa); }
  // The egg itself: a ball lit from the upper left, full of fine grains, light coming through its edge.
  const rr = r - wob * 0.35; if (rr < EGG + soft) { const q = Math.min(1, rr / EGG), z = Math.sqrt(Math.max(0, 1 - q * q)), nx = x / EGG, ny = y / EGG, light = clamp(0.36 + 0.66 * (nx * -0.42 + ny * -0.55 + z * 0.62)), grain = clouds(x * 0.62 + z * 6, y * 0.62 - z * 4), big = clouds(x * 0.075 + 11, y * 0.075 + 5), rim = Math.pow(1 - z, 2.4), dip = Math.exp(-(((x + 10) ** 2 + (y - 7) ** 2) / 260)) * 0.16;
    const fine = noise(x * 1.9 + z * 9, y * 1.9 - z * 7), drop = droplets(x * 0.4 + z * 1.4 + 60, y * 0.4 - z + 30) * 0.17, gleam = Math.exp(-(((x + 21) ** 2 + (y + 25) ** 2) / 190)) * 0.16;
    const s = light * (0.86 + (grain - 0.5) * 0.24 + (fine - 0.5) * 0.12 + (big - 0.5) * 0.22 + drop) - dip + rim * 0.42 + gleam, ea = clamp((EGG + soft * 0.4 - rr) / soft); R = mix(R, clamp(s * 1.04 + 0.08) * 255, ea); G = mix(G, clamp(s * 0.74 + 0.03 + rim * 0.12 + gleam * 0.3) * 255, ea); B = mix(B, clamp(s * 0.44 + 0.02 + rim * 0.16 + gleam * 0.4) * 255, ea); A = Math.max(A, ea); }
  put(out, R, G, B, A);
}); };
// One of the small cells round it: a soft lit ball with its darker middle.
const paintCell = (tone, blur) => paint(72, 72, (X, Y, out) => { const x = (X - 35.5) / 27, y = (Y - 35.5) / 27, r = Math.hypot(x, y), edge = clamp((1 - r) / (0.07 + blur * 0.55) + 0.5), z = Math.sqrt(Math.max(0, 1 - Math.min(1, r) ** 2)), l = clamp(0.3 + 0.7 * (z * 0.5 - x * 0.35 - y * 0.5)) + Math.pow(1 - z, 3) * 0.26, core = Math.exp(-((x - 0.12) ** 2 + (y - 0.1) ** 2) * 9) * 0.3, g = (noise(X * 0.34 + tone * 90, Y * 0.34) - 0.5) * 0.12, s = clamp(l - core + g); put(out, (206 + tone * 30) * s + 16, (112 + tone * 26) * s + 9, (78 + tone * 10) * s + 8, edge * edge * (3 - 2 * edge) * 0.9); });
// A swimmer's head, side on to us: flat and oval, its cap paler than the back of it. Four times, from sharp to well out of focus.
const paintHead = (blur) => paint(96, 72, (X, Y, out) => { const x = (X - 47.5) / 30, y = (Y - 35.5) / 19.5, r = Math.hypot(x, y * (1 + x * 0.12)), edge = clamp((1 - r) / (0.09 + blur * 0.95) + 0.5), z = Math.sqrt(Math.max(0, 1 - Math.min(1, r) ** 2)), cap = ease((x + 0.55) * 1.35), s = clamp(0.4 + z * 0.4 - y * 0.26 + cap * 0.16 + Math.pow(1 - z, 3) * 0.24 + Math.exp(-((x - 0.25) ** 2 * 5 + (y + 0.42) ** 2 * 16)) * 0.2); put(out, 250 * s, 240 * s, 222 * s, edge * edge * (3 - 2 * edge)); });
const paintGlow = () => paint(128, 128, (X, Y, out) => { const r = Math.hypot(X - 63.5, Y - 63.5) / 64, a = Math.pow(clamp(1 - r), 2.6); put(out, 255, 214, 150, a); });
const paintDark = () => paint(160, 100, (X, Y, out) => { const x = X / 159 - 0.5, y = Y / 99 - 0.5, a = clamp((Math.hypot(x * 1.12, y * 1.2) - 0.3) * 1.75); put(out, 7, 5, 5, a * a * 0.94); });
const paintDeep = () => paint(240, 150, (X, Y, out) => { const a = clouds(X * 0.018, Y * 0.026), b = clouds(X * 0.03 + 31, Y * 0.035 + 17); put(out, 17 + a * 26 + b * 10, 13 + a * 13 + b * 11, 14 + a * 7 + b * 17, 1); });

export const openCells = (canvas, { still = false, seed = 7 } = {}) => {
  const c = canvas.getContext("2d"), any = dice(seed), tall = canvas.clientHeight > canvas.clientWidth ? 1.7 : 1, heads = [0, 0.22, 0.6, 1].map(paintHead), glow = paintGlow(), dark = paintDark(), deep = paintDeep(), egg = paintEgg(1080);
  const cellKinds = [0, 0.35, 0.7, 1].map((tone) => paintCell(tone, 0.04)), farKinds = [0.1, 0.6].map((tone) => paintCell(tone, 0.6));
  // The small cells stand out from the coat in two or three rows, thinner on the side the swimmers come from: there they are being pushed apart.
  const ring = []; for (let row = 0; row < 4; row += 1) { const n = 54 - row * 6; for (let i = 0; i < n; i += 1) { const a = ((i + (row % 2) * 0.5 + (any() - 0.5) * 0.5) / n) * TAU, open = Math.exp(-(((a - HERO) / 0.5) ** 2)); if (any() < open * 0.93 + row * 0.13) continue; ring.push({ a, r: COAT_OUT + 4 + row * 8.2 + any() * 3 + open * 7, s: 4.1 + any() * 1.5, long: 1.12 + any() * 0.3, kind: Math.floor(any() * 4), z: any(), sway: any() * TAU }); } }
  const motes = Array.from({ length: 90 }, () => ({ x: -1000 + any() * 1240, y: (any() - 0.5) * 460, z: any(), s: 0.35 + any() * any() * 1.5, p: any() * TAU }));
  // The swimmers. The first of them is the one that gets there; most of the rest crowd round the near side, and some go by, out of focus.
  const swimmers = Array.from({ length: 74 }, (_, i) => { const first = i === 0, there = i < 31, z = first ? 0.5 : there ? 0.36 + any() * 0.26 : any() < 0.5 ? any() * 0.3 : 0.68 + any() * 0.32, side = first ? 0 : (any() - 0.5) * 2; return { first, there, z, x: first ? -735 : -650 - any() * 330 - (there ? 0 : any() * 160), y: first ? 14 : ((any() - 0.5) * 190 + side * 26) * tall, turn: 0, way: 0, speed: first ? 1 : there ? 0.84 + any() * 0.2 : 0.7 + any() * 0.42, beat: 15 + any() * 6, phase: any() * TAU, wander: any() * 100, spot: HERO + (first ? 0 : (side < 0 ? -1 : 1) * (0.13 + Math.pow(any(), 1.25) * 1.25)), deep: first ? 11.4 : 0.4 + any() * 2.2, stopped: 0, long: 0.92 + any() * 0.16, by: (any() - 0.5) * 300 }; }).sort((a, b) => b.z - a.z);
  const hero = swimmers.find((s) => s.first);
  let time = 0, raf = 0, last = 0, gone = false, seen = true, told = null; const done = new Promise((yes) => { told = yes; });
  let W = 0, H = 0;
  const size = () => { const box = canvas.getBoundingClientRect(), dots = Math.min(2, globalThis.devicePixelRatio || 1), w = Math.max(2, Math.round(box.width * dots)), h = Math.max(2, Math.round(box.height * dots)); if (w !== W || h !== H) { canvas.width = W = w; canvas.height = H = h; } };
  const step = (dt) => {
    time += dt;
    for (const s of swimmers) {
      const ax = Math.cos(s.spot), ay = Math.sin(s.spot), reach = COAT_OUT + 2.6;
      if (s.stopped) { s.stopped += dt; const inwards = s.deep * ease(s.stopped / (s.first ? 5.2 : 2.4)), r = reach - inwards, sway = Math.sin(time * 2.1 + s.phase) * (s.first ? 0.012 : 0.035); s.x = Math.cos(s.spot + sway * 0.4) * r; s.y = Math.sin(s.spot + sway * 0.4) * r; const want = Math.atan2(-ay, -ax) + sway * 5; s.way += Math.atan2(Math.sin(want - s.way), Math.cos(want - s.way)) * Math.min(1, dt * 5); continue; }
      const near = Math.hypot(s.x, s.y), goal = s.there ? (near > 210 ? Math.atan2(ay * 150 - s.y, ax * 150 - s.x) : Math.atan2(ay * reach - s.y, ax * reach - s.x)) : Math.atan2(s.by * 1.2 - s.y, 700 - s.x), stray = (noise(s.wander, time * 0.55 + s.phase) - 0.5) * (s.there ? (near < 170 ? 0.5 : 1.25) : 1.5), want = goal + stray, off = Math.atan2(Math.sin(want - s.way), Math.cos(want - s.way)), turn = clamp(off * 3.4, -2.6, 2.6); s.turn += (turn - s.turn) * Math.min(1, dt * 5); s.way += s.turn * dt;
      const pace = 92 * s.speed * (s.there && near < 150 ? mix(0.34, 1, clamp((near - 72) / 78)) : 1); s.x += Math.cos(s.way) * pace * dt; s.y += Math.sin(s.way) * pace * dt; const r = Math.hypot(s.x, s.y);
      if (s.there && r < reach + 0.8) { s.spot = Math.atan2(s.y, s.x); s.stopped = 0.001; }
      // Those that only pass go round the egg, not through it.
      else if (!s.there && r < 108) { const a = Math.atan2(s.y, s.x); s.x = Math.cos(a) * 108; s.y = Math.sin(a) * 108; }
    }
  };
  // Where we look: beside them at first, then ahead to the egg, then close, on the one at its coat.
  const eye = () => { const ahead = ease((time - 3.4) / 5.4), close = ease((time - 9.6) / 5), start = -735 + time * 84; return { x: mix(mix(start, -46, ahead), -61, close), y: mix(mix(6, 2, ahead), Math.sin(HERO) * 52, close), wide: mix(mix(330, 300, ahead), 124, close) }; };
  const tail = (s, k, t, dim) => {
    // The beat runs down the tail and widens as it goes; the first tenth is thicker. A turn bends the whole of it.
    const n = 22, L = 48 * s.long, busy = s.stopped ? (s.first ? 0.8 : 0.72) : 1, pts = []; for (let i = 0; i <= n; i += 1) { const u = i / n, wide = (0.5 + 5.6 * Math.pow(u, 0.85)) * busy, y = Math.sin(u * 7.2 - t * s.beat + s.phase) * wide * clamp(u * 5) - s.turn * u * u * 7; pts.push(-2.2 - u * L * 0.96, y); }
    // Drawn as one shape that narrows to nothing, so it has no joints however close we are.
    const up = [], down = []; for (let i = 0; i <= n; i += 1) { const u = i / n, a = Math.max(0, i - 1) * 2, b = Math.min(n, i + 1) * 2, dx = pts[b] - pts[a], dy = pts[b + 1] - pts[a + 1], l = Math.hypot(dx, dy) || 1, w = Math.max((u < 0.13 ? 0.56 : mix(0.42, 0.13, (u - 0.13) / 0.87)) * dim.wide, 0.4 / k); up.push([pts[i * 2] - (dy / l) * w, pts[i * 2 + 1] + (dx / l) * w]); down.push([pts[i * 2] + (dy / l) * w, pts[i * 2 + 1] - (dx / l) * w]); }
    const along = (side) => { for (let i = 1; i < side.length - 1; i += 1) c.quadraticCurveTo(side[i][0], side[i][1], (side[i][0] + side[i + 1][0]) / 2, (side[i][1] + side[i + 1][1]) / 2); c.lineTo(...side[side.length - 1]); };
    c.beginPath(); c.moveTo(...up[0]); along(up); down.reverse(); c.lineTo(...down[0]); along(down); c.closePath(); c.fillStyle = `rgba(240,228,206,${dim.tail})`; c.fill();
  };
  const draw = () => {
    size(); const v = eye(), k = H > W ? W / (v.wide * 0.74) : Math.max(W / v.wide, H / (v.wide * 0.62)); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
    const slide = ((v.x + 700) * 0.12) % 60; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high"; c.drawImage(deep, -slide * (W / 240) - W * 0.05, -H * 0.05, W * 1.4, H * 1.1);
    const at = (x, y, z) => { const deepness = mix(1.5, 0.6, z); return [W / 2 + (x - v.x) * k * deepness, H / 2 + (y - v.y) * k * deepness, k * deepness]; };
    const mote = (m) => { const [x, y, q] = at(m.x + Math.sin(time * 0.3 + m.p) * 6, m.y + Math.cos(time * 0.23 + m.p) * 5, m.z), blur = Math.abs(m.z - 0.5) * 2, r = m.s * q * (1 + blur * 1.6); if (x < -40 || x > W + 40) return; c.globalAlpha = 0.34 / (1 + blur * 3); c.drawImage(glow, x - r * 2, y - r * 2, r * 4, r * 4); };
    const swimmer = (s) => { const [x, y, q] = at(s.x, s.y, s.z), out = 90 * q; if (x < -out || x > W + out || y < -out || y > H + out) return; const blur = Math.abs(s.z - 0.5) * 2, yaw = Math.sin(time * s.beat + s.phase + 0.6) * 0.12 * (s.stopped ? 0.5 : 1), pick = blur < 0.3 ? 0 : blur < 0.55 ? 1 : blur < 0.8 ? 2 : 3, near = s.z < 0.5 ? 1 - blur * 0.62 : 1 - blur * 0.5; c.save(); c.translate(x, y); c.rotate(s.way); c.scale(q, q); c.globalAlpha = 1; tail(s, q, time, { wide: 1 + blur * 1.7, tail: near * (0.86 - blur * 0.4) }); c.rotate(yaw); c.globalAlpha = near; const w = 7.4 * (1 + blur * 0.2); c.drawImage(heads[pick], -w / 2, -w * 0.375, w, w * 0.75); c.restore(); };
    for (const m of motes) if (m.z > 0.5) mote(m);
    for (const s of swimmers) if (s.z > 0.62) swimmer(s);
    // The egg, with a little warm light about it, and the cells round it: those behind first.
    const [ex, ey, eq] = at(0, 0, 0.5), life = 1 + Math.sin(time * 0.9) * 0.004;
    if (ex - 140 * eq < W) {
      c.globalAlpha = 0.24; c.globalCompositeOperation = "lighter"; c.drawImage(glow, ex - 190 * eq, ey - 190 * eq, 380 * eq, 380 * eq); c.globalCompositeOperation = "source-over";
      const cell = (o, behind) => { const a = o.a + Math.sin(time * 0.5 + o.sway) * 0.006, x = ex + Math.cos(a) * o.r * eq, y = ey + Math.sin(a) * o.r * eq, w = o.s * 2.7 * eq * (behind ? 0.9 : 1); c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = behind ? 0.72 : 0.96; c.scale(o.long, 1); c.rotate(-a); c.drawImage(behind ? farKinds[o.kind % 2] : cellKinds[o.kind], -w / 2, -w / 2, w, w); c.restore(); };
      for (const o of ring) if (o.z < 0.42) cell(o, true);
      const e = EGG_WIDE * eq * life; c.globalAlpha = 1; c.drawImage(egg, ex - e / 2, ey - e / 2, e, e);
      for (const o of ring) if (o.z >= 0.42) cell(o, false);
    }
    for (const s of swimmers) if (s.z <= 0.62 && s.z > 0.3) swimmer(s);
    // It has got there: a light where it touches.
    if (hero.stopped) { const on = ease((hero.stopped - 0.6) / 3.2), pulse = 0.82 + Math.sin(time * 2.4) * 0.18, [x, y, q] = at(Math.cos(hero.spot) * (COAT_OUT - 9), Math.sin(hero.spot) * (COAT_OUT - 9), 0.5), r = 25 * q * mix(0.5, 1, on); c.globalCompositeOperation = "lighter"; c.globalAlpha = on * pulse * 0.5; c.drawImage(glow, x - r, y - r, r * 2, r * 2); c.globalCompositeOperation = "source-over"; }
    for (const s of swimmers) if (s.z <= 0.3) swimmer(s);
    for (const m of motes) if (m.z <= 0.5) mote(m);
    c.globalAlpha = 1; c.drawImage(dark, 0, 0, W, H);
    const begin = 1 - ease(time / 1.1); if (begin > 0) { c.globalAlpha = begin; c.fillStyle = "#0b0908"; c.fillRect(0, 0, W, H); } c.globalAlpha = 1;
  };
  // Run ahead without drawing, to the picture at the end.
  const run = (to) => { while (time < to) step(1 / 60); };
  const tick = (ms) => { raf = 0; if (gone || document.hidden || !seen) return; const dt = last ? Math.min(0.05, (ms - last) / 1000) : 1 / 60; last = ms; step(dt); draw(); if (time >= FULL) told(); raf = requestAnimationFrame(tick); };
  const wake = () => { if (gone || raf || still || !time || document.hidden || !seen) return; last = 0; raf = requestAnimationFrame(tick); };
  const watch = globalThis.IntersectionObserver ? new IntersectionObserver(([one]) => { seen = one.isIntersecting; wake(); }) : null; watch?.observe(canvas); document.addEventListener("visibilitychange", wake);
  const api = { done, get time() { return time; }, hero, draw, run, play() { if (still) { run(FULL); draw(); told(); return; } time = Math.max(time, 1e-6); wake(); }, end() { run(FULL); draw(); told(); }, dispose() { gone = true; cancelAnimationFrame(raf); watch?.disconnect(); document.removeEventListener("visibilitychange", wake); } };
  return api;
};
