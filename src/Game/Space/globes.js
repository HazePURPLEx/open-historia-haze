/*! Open Historia — the planets as globes, drawn in sums © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "we don't necessarily need a render for each planet but somewhat would be good" (HazePURPLEx, 2026-12-24). No picture is fetched for any of
// them: each is a skin worked out once (its bands, craters, storms and ice, from smooth noise) and laid on a ball, a point at a time, lit from
// where the Sun really is and turning slowly. The Earth's land is the game's own map (PoliticalMap/geometry.js), and the Moon and Mars wear the
// pictures the game has for their own maps once those have come. Pure sums on arrays: no canvas here, so a test can look at one.
export const SKIN = Object.freeze({ w: 512, h: 256 });

// --- Smooth noise, the same every time -------------------------------------------------------------------------------------------------
const hash = (x, y, z, seed) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) + Math.imul(seed, 1103515245); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
const soft = (t) => t * t * (3 - 2 * t);
const noise = (x, y, z, seed) => {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), u = soft(x - xi), v = soft(y - yi), w = soft(z - zi), at = (a, b, c) => hash(xi + a, yi + b, zi + c, seed);
  const near = (at(0, 0, 0) * (1 - u) + at(1, 0, 0) * u) * (1 - v) + (at(0, 1, 0) * (1 - u) + at(1, 1, 0) * u) * v, far = (at(0, 0, 1) * (1 - u) + at(1, 0, 1) * u) * (1 - v) + (at(0, 1, 1) * (1 - u) + at(1, 1, 1) * u) * v;
  return near * (1 - w) + far * w;
};
const cloudy = (x, y, z, seed, turns = 5) => { let sum = 0, size = 0.5, all = 0; for (let n = 0; n < turns; n += 1) { sum += noise(x, y, z, seed + n) * size; all += size; size *= 0.5; x *= 2.03; y *= 2.03; z *= 2.03; } return sum / all; };
const mix = (a, b, t) => { const k = Math.max(0, Math.min(1, t)); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };
const ramp = (stops, t) => { for (let n = 1; n < stops.length; n += 1) if (t <= stops[n][0]) return mix(stops[n - 1][1], stops[n][1], (t - stops[n - 1][0]) / (stops[n][0] - stops[n - 1][0])); return stops.at(-1)[1]; };
const smooth = (from, to, value) => { const t = Math.max(0, Math.min(1, (value - from) / (to - from))); return t * t * (3 - 2 * t); };

// Craters: each a bowl with a bright rim, more small ones than large. Where they are belongs to the planet, never to chance.
const cratersOf = (seed, many, largest) => Array.from({ length: many }, (_, n) => { const z = hash(n, 1, 7, seed) * 2 - 1, turn = hash(n, 2, 7, seed) * Math.PI * 2, r = Math.sqrt(1 - z * z); return { x: r * Math.cos(turn), y: z, z: r * Math.sin(turn), size: 0.018 + largest * hash(n, 3, 7, seed) ** 5, fresh: hash(n, 4, 7, seed) > 0.93 }; });
const cratered = (craters, x, y, z) => {
  let light = 0;
  for (const one of craters) {
    const d = Math.sqrt((x - one.x) ** 2 + (y - one.y) ** 2 + (z - one.z) ** 2) / one.size;
    if (d > (one.fresh ? 6 : 1.4)) continue;
    if (d < 0.82) light -= 0.16 * (1 - (d / 0.82) ** 4) + 0.03; else if (d < 1.4) light += 0.17 * (1 - Math.abs(d - 1) / 0.4);
    if (one.fresh && d > 1) light += 0.09 * (1 - d / 6) * (0.6 + 0.4 * Math.sin(Math.atan2(y - one.y, x - one.x) * 9));
  }
  return light;
};
// --- Each one's skin: (x, y, z) on the ball, y its north, lat in degrees -> [r, g, b] -----------------------------------------------------------
const MERCURY = cratersOf(3, 230, 0.2), CERES = cratersOf(11, 130, 0.22), MOON = cratersOf(5, 260, 0.13), CALLISTO = cratersOf(21, 200, 0.12);
const grey = (base, light) => base.map((one) => one * (1 + light));
const banded = (stops, { turb = 0.05, fine = 9, seed = 1, stretch = 2.4 } = {}) => (x, y, z, lat) => {
  const wave = cloudy(x * stretch, y * fine, z * stretch, seed) - 0.5, curl = cloudy(x * 6 + wave * 2, y * 22, z * 6 + wave * 2, seed + 9, 4) - 0.5;
  return grey(ramp(stops, (Math.sin((lat * Math.PI) / 180) + 1) / 2 + wave * turb + curl * turb * 0.4), curl * 0.16);
};
const JUPITER = banded([[0, [122, 98, 78]], [0.13, [168, 142, 116]], [0.22, [206, 188, 164]], [0.29, [178, 130, 94]], [0.34, [222, 206, 182]], [0.385, [212, 184, 150]], [0.41, [150, 92, 58]], [0.455, [172, 112, 74]], [0.475, [232, 220, 200]], [0.55, [238, 228, 210]], [0.575, [176, 112, 70]], [0.63, [150, 90, 56]], [0.66, [224, 206, 178]], [0.73, [196, 160, 122]], [0.8, [212, 194, 168]], [0.9, [158, 132, 108]], [1, [116, 94, 78]]], { turb: 0.055, fine: 12, seed: 40 });
const SATURN = banded([[0, [140, 122, 90]], [0.2, [196, 174, 130]], [0.35, [222, 200, 152]], [0.47, [236, 218, 172]], [0.55, [228, 206, 156]], [0.68, [210, 184, 134]], [0.82, [188, 164, 118]], [1, [128, 118, 96]]], { turb: 0.018, fine: 16, seed: 55, stretch: 1.2 });
const NEPTUNE = banded([[0, [28, 56, 128]], [0.3, [40, 84, 170]], [0.5, [58, 108, 196]], [0.7, [42, 86, 172]], [1, [26, 52, 122]]], { turb: 0.07, fine: 7, seed: 71 });
const SKINS = {
  mercury: (x, y, z) => grey(mix([116, 106, 98], [164, 152, 138], cloudy(x * 2.2, y * 2.2, z * 2.2, 3)), cratered(MERCURY, x, y, z) * 1.15 + (cloudy(x * 14, y * 14, z * 14, 8, 3) - 0.5) * 0.26),
  // (The owner's golden Venus: brown ground, golden veins, torn golden cloud. Where its own maps are fetched it is drawn from those: public/venus/.)
  venus: (x, y, z, lat) => { const bend = Math.abs(lat) / 60, w = cloudy(x * 1.6 + bend, y * 3.4, z * 1.6 - bend, 12), v = cloudy(x * 3 + w * 3, y * 9 + w * 1.6, z * 3, 17), vein = 1 - smooth(0, 0.045, Math.abs(cloudy(x * 2.2, y * 2.2, z * 2.2, 19) - 0.5)), ground = mix(mix([104, 58, 14], [152, 92, 26], cloudy(x * 6, y * 6, z * 6, 21)), [232, 170, 72], vein * 0.85); return mix(ground, [226, 186, 104], smooth(0.5, 0.64, v) * 0.85); },
  moon: (x, y, z) => { const sea = smooth(0.5, 0.6, cloudy(x * 1.5 + 3.1, y * 1.5, z * 1.5 + 0.4, 23, 4)); return grey(mix([176, 172, 164], [98, 98, 100], sea * 0.85), cratered(MOON, x, y, z) * (1 - sea * 0.4) + (cloudy(x * 12, y * 12, z * 12, 6, 3) - 0.5) * 0.22); },
  mars: (x, y, z, lat) => { const dark = smooth(0.5, 0.66, cloudy(x * 1.9 + 5, y * 2.4, z * 1.9, 31)), dust = cloudy(x * 7, y * 7, z * 7, 33, 4), rgb = mix(mix([176, 88, 48], [208, 126, 78], dust), [92, 54, 40], dark * 0.78), ice = smooth(77, 82, lat + (dust - 0.5) * 9) + smooth(80, 85, -lat + (dust - 0.5) * 9); return mix(rgb, [240, 236, 230], ice); },
  ceres: (x, y, z) => { const spot = Math.hypot(x - 0.62, y - 0.34, z - 0.71); return mix(grey([112, 108, 102], cratered(CERES, x, y, z) + (cloudy(x * 11, y * 11, z * 11, 4, 3) - 0.5) * 0.3), [250, 248, 240], spot < 0.06 ? 1 - spot / 0.06 : 0); },
  jupiter: (x, y, z, lat, lng) => { const rgb = JUPITER(x, y, z, lat, lng), dx = (((lng - 40 + 540) % 360) - 180) / 13, dy = (lat + 22) / 6.5, d = Math.hypot(dx, dy); return d < 1.35 ? mix(rgb, d < 1 ? mix([188, 84, 50], [206, 116, 78], (Math.sin(d * 9) + 1) / 2) : [236, 220, 196], d < 1 ? 0.92 : (1.35 - d) / 0.35) : rgb; },
  saturn: SATURN,
  uranus: (x, y, z, lat) => { const w = cloudy(x * 1.4, y * 5, z * 1.4, 61, 3) - 0.5; return grey(mix([150, 206, 214], [196, 232, 234], smooth(-20, 80, lat)), w * 0.05); },
  neptune: (x, y, z, lat, lng) => { const rgb = NEPTUNE(x, y, z, lat, lng), dark = Math.hypot((((lng + 60 + 540) % 360) - 180) / 15, (lat + 21) / 7), streak = smooth(0.66, 0.76, cloudy(x * 2.6, y * 26, z * 2.6, 77, 3)); return mix(mix(rgb, [20, 40, 98], dark < 1 ? 0.75 * (1 - dark ** 3) : 0), [222, 234, 248], streak * 0.55); },
  pluto: (x, y, z, lat, lng) => { const hx = (((lng - 0 + 540) % 360) - 180) / 34, hy = (lat - 12) / 30, heart = (hx * hx + (hy - Math.abs(hx) * 0.55) ** 2) < 0.85, w = cloudy(x * 2.6, y * 2.6, z * 2.6, 81), rgb = mix([126, 88, 64], [206, 180, 150], smooth(0.36, 0.64, w)); return heart ? mix(rgb, [244, 234, 216], 0.9) : mix(rgb, [66, 40, 32], smooth(0.56, 0.68, cloudy(x * 1.7 + 9, y * 3, z * 1.7, 84)) * smooth(26, 4, Math.abs(lat))); },
  // The moons he can stand on, and one for each of the rest.
  callisto: (x, y, z) => grey([104, 92, 80], cratered(CALLISTO, x, y, z) * 1.7 + (cloudy(x * 9, y * 9, z * 9, 14, 3) - 0.5) * 0.34),
  europa: (x, y, z) => { const crack = Math.abs(cloudy(x * 2.6, y * 2.6, z * 2.6, 91, 4) - 0.5) < 0.012 || Math.abs(cloudy(x * 3.4 + 4, y * 3.4, z * 3.4, 95, 3) - 0.5) < 0.012; return mix([226, 214, 194], [156, 96, 62], crack ? 0.7 : (cloudy(x * 4, y * 4, z * 4, 97) - 0.5) * 0.7); },
  io: (x, y, z) => ramp([[0, [110, 70, 40]], [0.36, [214, 160, 60]], [0.52, [240, 214, 110]], [0.7, [250, 240, 190]], [1, [226, 120, 50]]], cloudy(x * 3.4, y * 3.4, z * 3.4, 101)),
  ganymede: (x, y, z) => grey(mix([150, 136, 120], [104, 92, 82], smooth(0.46, 0.56, cloudy(x * 2.4, y * 2.4, z * 2.4, 111, 4))), cratered(CERES, x, y, z) * 0.8),
  titan: (x, y, z, lat) => grey(mix([214, 150, 60], [236, 184, 96], smooth(-60, 60, lat)), (cloudy(x * 1.6, y * 4, z * 1.6, 121, 3) - 0.5) * 0.12),
  ice: (x, y, z) => grey([206, 208, 212], cratered(CERES, x, y, z) * 0.7 + (cloudy(x * 6, y * 6, z * 6, 131, 3) - 0.5) * 0.2),
  triton: (x, y, z, lat) => grey(mix([214, 200, 192], [236, 214, 200], smooth(10, -40, lat)), (cloudy(x * 9, y * 9, z * 9, 141, 3) - 0.5) * 0.3),
};
// The giants round other stars (world/worldTypes.js): each look has its colours from the south pole to the north, how torn its belts are and how many storms
// stand in them. A key is `<look>:<seed>`, and the seed shifts and bends the belts and puts the storms, so that no two of one look are the same.
const GIANTS = {
  jove: [[[104, 84, 70], [158, 132, 108], [212, 194, 168], [164, 104, 66], [236, 224, 204], [176, 112, 70], [222, 204, 176], [150, 118, 92], [104, 84, 72]], 0.055, 4],
  cream: [[[150, 128, 92], [204, 182, 136], [232, 214, 166], [244, 230, 190], [224, 202, 150], [196, 170, 120], [138, 122, 94]], 0.02, 0],
  rust: [[[72, 34, 24], [146, 66, 38], [206, 122, 76], [112, 44, 28], [232, 176, 130], [150, 58, 32], [194, 108, 66], [78, 36, 26]], 0.075, 5],
  deep: [[[16, 34, 88], [28, 70, 150], [54, 112, 196], [30, 78, 160], [104, 164, 222], [34, 82, 168], [18, 42, 104]], 0.06, 2],
  teal: [[[30, 92, 100], [34, 116, 122], [98, 178, 172], [36, 122, 128], [186, 222, 206], [44, 134, 136], [32, 98, 106]], 0.05, 2],
  storm: [[[92, 108, 124], [172, 188, 200], [236, 241, 244], [116, 138, 158], [246, 248, 249], [140, 160, 178], [222, 230, 236], [98, 114, 130]], 0.12, 8],
  amber: [[[110, 62, 18], [182, 116, 38], [236, 180, 84], [160, 92, 28], [248, 214, 136], [196, 126, 44], [116, 66, 22]], 0.045, 3],
  slate: [[[34, 40, 46], [72, 82, 90], [124, 134, 138], [58, 66, 74], [164, 170, 168], [66, 76, 84], [38, 44, 50]], 0.065, 3],
  jade: [[[86, 116, 92], [138, 172, 136], [186, 212, 172], [152, 186, 148], [214, 230, 198], [146, 180, 146], [92, 124, 100]], 0.022, 1],
  ink: [[[14, 20, 42], [28, 42, 80], [52, 80, 132], [20, 32, 64], [96, 138, 186], [24, 40, 78], [14, 24, 46]], 0.08, 2],
  salmon: [[[132, 76, 60], [204, 130, 104], [240, 190, 164], [212, 134, 106], [250, 220, 200], [196, 118, 92], [136, 82, 66]], 0.04, 2],
  // (Belebex V, world/worldTypes.js. It has a picture of its own, public/space/giants/: this is what it looks like where nobody has fetched that yet.)
  violet: [[[84, 52, 122], [104, 74, 142], [52, 54, 112], [150, 138, 184], [112, 58, 124], [70, 78, 142], [120, 68, 136], [186, 178, 212], [110, 78, 146], [92, 54, 128]], 0.05, 4],
  // (Barnard's Star V, Wolf 359 V and Epsilon Indi b, world/worldTypes.js: from the owner's own Thunder Orb, Violet Wraith and Blue Planet. The first two have lightning, SPARKS below.)
  thunder: [[[10, 26, 62], [22, 74, 140], [12, 40, 92], [58, 132, 204], [16, 56, 120], [9, 26, 66], [44, 116, 190], [18, 62, 128], [8, 24, 58]], 0.1, 5],
  wraith: [[[30, 16, 72], [74, 42, 158], [38, 20, 92], [128, 108, 214], [58, 28, 128], [26, 14, 66], [104, 70, 190], [44, 24, 104], [24, 14, 60]], 0.13, 7],
  azure: [[[26, 64, 116], [52, 108, 164], [112, 164, 204], [38, 92, 150], [222, 188, 168], [66, 126, 180], [28, 76, 132], [150, 192, 220], [30, 78, 134]], 0.09, 4],
  // (Kapteyn's Star IV: a giant round one of the oldest stars there are, in the green, the mint and the brown of old copper.)
  copper: [[[22, 52, 48], [46, 112, 98], [128, 64, 36], [96, 166, 146], [58, 28, 18], [188, 212, 190], [40, 104, 94], [178, 98, 58], [72, 140, 122], [104, 46, 24], [24, 58, 54]], 0.125, 7],
  ember: [[[26, 12, 10], [58, 20, 14], [214, 84, 26], [44, 16, 12], [250, 142, 48], [52, 18, 12], [190, 66, 22], [28, 12, 10]], 0.11, 3],
  scorched: [[[40, 26, 20], [104, 58, 36], [62, 38, 28], [170, 96, 54], [54, 32, 24], [138, 78, 46], [38, 24, 20]], 0.07, 4],
};
// The lightning that lives in the clouds of some: { bolt: its colour, 0 to 1; fine: how fine its net is; heart: where all of it comes from, [lng, lat], or null; veils: 1 where most of its light is slow glowing cloud }.
const SPARKS = Object.freeze({ thunder: Object.freeze({ bolt: [0.62, 0.9, 1], fine: 1, heart: [18, 44], veils: 0 }), wraith: Object.freeze({ bolt: [0.74, 0.66, 1], fine: 1.5, heart: null, veils: 1 }) });
export const sparksOf = (key) => SPARKS[String(key).split(":")[0]] || null;
const giants = new Map();
const stopsOf = (key) => {
  const [look, tail] = key.split(":"), seed = Number(tail) || 1, [colours, turb, storms] = GIANTS[look], by = (n) => hash(n, 5, 9, seed);
  // (Each belt as wide as its own throw makes it.)
  const wide = colours.map((_, n) => 0.5 + by(n)), sum = wide.reduce((a, b) => a + b, 0), stops = []; let at = 0; colours.forEach((colour, n) => { const from = at / sum, to = (at += wide[n]) / sum, soft_ = (to - from) * (0.12 + 0.3 * by(n + 40)); stops.push([from + (n ? soft_ : 0), colour], [to - (n < colours.length - 1 ? soft_ : 0), colour]); });
  return { stops, colours, turb, storms, seed, by };
};
const giantOf = (key) => {
  const sparks = sparksOf(key);
  if (giants.has(key)) return giants.get(key); const { stops, colours, turb, storms, seed, by } = stopsOf(key);
  const belts = banded(stops, { turb, fine: 10 + 8 * by(80), seed: 200 + (seed % 500), stretch: 1.4 + 1.6 * by(81) }), spots = Array.from({ length: Math.round(storms * (0.5 + by(82))) }, (_, n) => ({ lng: by(n + 90) * 360 - 180, lat: (by(n + 110) - 0.5) * 104, wide: 3.5 + 11 * by(n + 130) ** 3, colour: colours[Math.floor(by(n + 150) * colours.length)], pale: by(n + 170) > 0.4 }));
  const it = (x, y, z, lat, lng) => {
    let rgb = belts(x, y, z, lat, lng); for (const one of spots) { const dy = (lat - one.lat) / (one.wide * 0.52); if (Math.abs(dy) > 1.5) continue; const dx = (((lng - one.lng + 540) % 360) - 180) * Math.max(0.2, Math.cos((lat * Math.PI) / 180)) / one.wide, d = Math.hypot(dx, dy); if (d >= 1.4) continue; const own = one.pale ? mix(rgb, [250, 246, 238], 0.6) : one.colour; rgb = d < 1 ? mix(rgb, grey(own, Math.sin(d * 10 + Math.atan2(dy, dx) * 2) * 0.09), 0.85 * smooth(1, 0.75, d) + 0.1) : grey(rgb, -0.16 * smooth(1.4, 1, d)); }
    if (sparks) { const { bolt, fine } = sparks, net = Math.min(Math.abs(cloudy(x * 3 * fine, y * 3 * fine, z * 3 * fine, 11, 4) - 0.5), Math.abs(cloudy(x * 3 * fine + 9, y * 3 * fine, z * 3 * fine, 17, 4) - 0.5)); rgb = mix(rgb, bolt.map((v) => v * 255), 0.85 * smooth(0.035, 0, net)); }
    return rgb;
  };
  if (giants.size > 80) giants.clear(); giants.set(key, it); return it;
};
export const isGiant = (key) => String(key).split(":")[0] in GIANTS;
/** The bands of a giant of another star by themselves, for the whirls it wears (world/windsGl.js): { rows, data: rgba, from the south pole to the north; strong: how torn they are, about 0.5 to 1.3; dice: throws of its own }. */
export const beltsOf = (key, rows = 1024) => {
  const { stops, turb, seed, by } = stopsOf(key), at = [], data = new Uint8Array(rows * 4), near = Math.round((rows * 2.6) / 180); let n = 300;
  // (Each belt has finer ones in it, some lighter and some darker; and those by the poles are narrower than half the ball would make them.)
  for (let row = 0; row < rows; row += 1) { const lat = ((row + 0.5) / rows - 0.5) * 180, wave = cloudy(lat * 0.16, 0, 0, seed + 3, 3) - 0.5, thin = cloudy(lat * 0.34, 5, 0, seed + 7, 2) - 0.5, up = 0.4 * ((Math.sin((lat * Math.PI) / 180) + 1) / 2) + 0.6 * (lat / 180 + 0.5); at.push(grey(ramp(stops, up + wave * 0.26), thin * 0.4)); }
  // (Where two belts meet, the one runs into the other over a few degrees: a hard edge looks like the coast of a land.)
  for (let row = 0; row < rows; row += 1) { const rgb = [0, 0, 0]; let all = 0; for (let k = -near * 2; k <= near * 2; k += 1) { const much = Math.exp(-((k / near) ** 2)), one = at[Math.max(0, Math.min(rows - 1, row + k))]; all += much; for (let c = 0; c < 3; c += 1) rgb[c] += one[c] * much; } data.set([...rgb.map((v) => Math.max(0, Math.min(232, v / all))), 255], row * 4); }
  return { rows, data, strong: Math.min(1.1, 0.34 + turb * 7), dice: () => by(n += 1) };
};
export const SKIN_KEYS = Object.freeze(["earth", ...Object.keys(SKINS)]);
// The whole skin, west to east from 180°, north down: Uint8 rgb. `land`: for the Earth, what is land, 0 to 255 a point, of the same size.
// (Some rows at a time where `given` is one begun, so that nothing on the screen waits for it: from `row`, to `end`.)
export const skinOf = (key, { land = null, w = SKIN.w, h = SKIN.h, given = null, row: first = 0, end = h } = {}) => {
  const out = given?.data || new Uint8ClampedArray(w * h * 3), of = SKINS[key] || (isGiant(key) ? giantOf(key) : null);
  for (let row = first; row < Math.min(h, end); row += 1) {
    const lat = 90 - ((row + 0.5) * 180) / h, up = Math.sin((lat * Math.PI) / 180), round = Math.cos((lat * Math.PI) / 180);
    for (let col = 0; col < w; col += 1) {
      const lng = ((col + 0.5) * 360) / w - 180, a = (lng * Math.PI) / 180, x = round * Math.sin(a), z = round * Math.cos(a), at = (row * w + col) * 3;
      const rgb = of ? of(x, up, z, lat, lng) : earthAt(x, up, z, lat, land ? land[row * w + col] / 255 : smooth(0.5, 0.52, cloudy(x * 1.7, up * 1.7, z * 1.7, 7)));
      out[at] = rgb[0]; out[at + 1] = rgb[1]; out[at + 2] = rgb[2];
    }
  }
  return { w, h, data: out };
};
const earthAt = (x, y, z, lat, land) => {
  const hill = cloudy(x * 5, y * 5, z * 5, 9), wet = cloudy(x * 2.2 + 7, y * 2.2, z * 2.2, 19), away = Math.abs(lat);
  const sea = mix([10, 40, 82], [22, 72, 122], hill * 0.8 + 0.1);
  const dry = smooth(9, 22, away) * smooth(38, 26, away) * smooth(0.36, 0.56, wet), green = mix([44, 84, 42], [78, 110, 58], hill), cold = smooth(52, 70, away);
  const ground = mix(mix(mix(green, [190, 160, 104], dry), [120, 118, 98], cold * 0.6), [238, 242, 246], smooth(64, 78, away + (hill - 0.5) * 22));
  const all = mix(sea, ground, land), ice = smooth(74, 82, away + (hill - 0.5) * 12);
  // (Clouds, on the skin: they go round with it.)
  const cloud = smooth(0.54, 0.74, cloudy(x * 2.6 + cloudy(x * 3, y * 3, z * 3, 29) * 1.6, y * 4.4, z * 2.6, 27, 6));
  return mix(mix(all, [236, 242, 248], ice), [250, 251, 253], cloud * 0.82);
};

// --- The ball -------------------------------------------------------------------------------------------------------------------------------
// Where each point of a ball of `r` points across half of it looks: worked out once for a size and a lean, and used at every turn of it.
const faces = new Map();
const faceOf = (r, lean) => {
  const key = `${r}:${Math.round(lean)}`;
  if (faces.has(key)) return faces.get(key);
  const size = Math.ceil(r) * 2 + 4, lats = new Float32Array(size * size).fill(-1), lngs = new Float32Array(size * size), nx = new Float32Array(size * size), ny = new Float32Array(size * size), nz = new Float32Array(size * size), edge = new Float32Array(size * size);
  const c = Math.cos((lean * Math.PI) / 180), s = Math.sin((lean * Math.PI) / 180);
  for (let row = 0; row < size; row += 1) for (let col = 0; col < size; col += 1) {
    const x = (col + 0.5 - size / 2) / r, y = -(row + 0.5 - size / 2) / r, far = Math.hypot(x, y), at = row * size + col;
    edge[at] = Math.max(0, Math.min(1, (1 - far) * r + 0.5));
    if (!edge[at]) continue;
    const k = far > 0.9995 ? 0.9995 / far : 1, px = x * k, py = y * k, pz = Math.sqrt(Math.max(0, 1 - px * px - py * py)), qx = px * c + py * s, qy = -px * s + py * c;
    // (Seen a little from above, as the whole view is.)
    const up = qy * 0.985 + pz * 0.174, out = pz * 0.985 - qy * 0.174;
    nx[at] = px; ny[at] = py; nz[at] = pz; lats[at] = Math.acos(Math.max(-1, Math.min(1, up))) / Math.PI; lngs[at] = Math.atan2(qx, out) / (Math.PI * 2) + 0.5;
  }
  const made = { size, lats, lngs, nx, ny, nz, edge };
  if (faces.size > 40) faces.delete(faces.keys().next().value);
  faces.set(key, made);
  return made;
};
// One ball: `out`, rgba, `size` by `size`. `sun`: which way the light comes from, [x right, y up, z toward us]; `spin`: how far round it has turned, 0
// to 1; `air`: the colour of its rim, where it has air. A soft edge between day and night, and the night never quite black.
export const ballOf = (skin, r, { sun = [-0.7, 0.35, 0.6], spin = 0, lean = 0, air = null, night = 0.045 } = {}, given = null) => {
  const { size, lats, lngs, nx, ny, nz, edge } = faceOf(r, lean), out = given && given.length === size * size * 4 ? given.fill(0) : new Uint8ClampedArray(size * size * 4), { w, h, data } = skin, long = Math.hypot(...sun) || 1, [sx, sy, sz] = sun.map((one) => one / long);
  for (let at = 0; at < edge.length; at += 1) {
    if (!edge[at]) continue;
    const fx = (((lngs[at] + spin) % 1) + 1) % 1 * w - 0.5, fy = Math.max(0, Math.min(h - 1.001, lats[at] * h - 0.5)), x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, a = ((x0 + w) % w + y0 * w) * 3, b = ((x0 + 1) % w + y0 * w) * 3, down = y0 + 1 < h ? w * 3 : 0;
    const facing = nx[at] * sx + ny[at] * sy + nz[at] * sz, lit = facing <= -0.1 ? 0 : facing >= 0.35 ? facing : ((facing + 0.1) / 0.45) ** 2 * 0.35, light = night + lit * 1.12 * (0.72 + 0.28 * nz[at]), rim = air ? (1 - nz[at]) ** 3 * Math.min(1, lit * 2.4) * 0.85 : 0;
    for (let c = 0; c < 3; c += 1) {
      const top = data[a + c] * (1 - tx) + data[b + c] * tx, low = data[a + down + c] * (1 - tx) + data[b + down + c] * tx, own = (top * (1 - ty) + low * ty) * light;
      out[at * 4 + c] = air ? own + (air[c] - own) * rim : own;
    }
    out[at * 4 + 3] = edge[at] * 255;
  }
  return { size, data: out };
};
// Where a place on a ball is, as it is seen: { x, y } from its middle, in its own size, y down, and whether it is on the side that faces us.
export const spotOn = (lng, lat, { spin = 0, lean = 0 } = {}) => {
  const a = ((lng + 180) / 360 - spin - 0.5) * Math.PI * 2, b = (lat * Math.PI) / 180, qx = Math.cos(b) * Math.sin(a), up = Math.sin(b), out = Math.cos(b) * Math.cos(a);
  const qy = up * 0.985 - out * 0.174, pz = out * 0.985 + up * 0.174, c = Math.cos((lean * Math.PI) / 180), s = Math.sin((lean * Math.PI) / 180);
  return { x: qx * c - qy * s, y: -(qx * s + qy * c), front: pz > 0.02 };
};
export const AIR = Object.freeze({ earth: [126, 182, 246], venus: [250, 228, 180], mars: [226, 164, 124], jupiter: [230, 210, 184], saturn: [240, 224, 186], uranus: [206, 240, 244], neptune: [110, 160, 240], titan: [250, 190, 100], pluto: [150, 180, 220] });
// The same for any of them: of a giant round another star it is its palest belt, a little paler.
export const airOf = (key) => AIR[key] || (isGiant(key) ? GIANTS[key.split(":")[0]][0].reduce((a, b) => (b[0] + b[1] + b[2] > a[0] + a[1] + a[2] ? b : a)).map((v) => Math.min(255, Math.round(v * 0.9 + 26))) : null);
// How each leans, in degrees, and how fast it turns beside the Earth (Venus the other way, and hardly at all).
export const LEAN = Object.freeze({ mercury: 0, venus: 3, earth: -23, moon: -6, mars: -25, ceres: -4, jupiter: -3, saturn: -27, uranus: -98, neptune: -28, pluto: -58 });
export const TURNS = Object.freeze({ mercury: 0.25, venus: -0.2, earth: 1, moon: 0.25, mars: 1, ceres: 1.4, jupiter: 1.8, saturn: 1.7, uranus: -1.3, neptune: 1.3, pluto: -0.3 });
// A glow round the Sun, or round a town of lights: `size` by `size`, falling away smoothly to nothing. `heart`: how much of it is the disc itself.
export const glowOf = (size, rgb, { heart = 0, fall = 2.6, strength = 1 } = {}) => {
  const data = new Uint8ClampedArray(size * size * 4), half = size / 2;
  for (let row = 0; row < size; row += 1) for (let col = 0; col < size; col += 1) { const d = Math.hypot(col + 0.5 - half, row + 0.5 - half) / half, at = (row * size + col) * 4, away = Math.max(0, (d - heart) / (1 - heart)); data[at] = rgb[0]; data[at + 1] = rgb[1]; data[at + 2] = rgb[2]; data[at + 3] = d >= 1 ? 0 : 255 * strength * (1 - Math.min(1, away)) ** fall; }
  return { size, data };
};
