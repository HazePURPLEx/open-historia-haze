/*! Open Historia — the shape of the galaxy: its arms, its 480 regions and the great places in it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Seen from above its north, in light years from the middle: the Sun stands under it, as on every map of it, `x` to the right and `y` up. Where the
// arms run is measured on our side (Reid and others, 2019: docs/integration/space-age/stars-checked.md); the far side is their own curves carried on.
// What makes a map of arms (`mapOf`, `starsFrom`) knows nothing of whose they are: any other galaxy is drawn from its own (andromeda.js), and all of them
// stand in galaxies.js. Pure, and the same each time: nothing here is by chance. The rules of his galaxy are galaxy.js's, its picture Game/Space/galaxy/view.js's.
const DEG = Math.PI / 180;
export const KPC = 3261.56;
// (As far out as the arms' own paper sets the Sun. The middle itself is told as 27,000 light years, the last measurement, of 2019.)
export const SUN = Object.freeze({ x: 0, y: -8.15 * KPC });
export const EDGE = 15.6 * KPC;

// `at`, `r`: where the arm bends, in degrees round from the Sun and in kiloparsecs; `before`, `after`: how steeply it winds on either side of that;
// `seen`: from where to where it is measured; `from`, `to`: as far as it is drawn, winding by `on` where nobody has measured it.
export const arm = (key, name, at, r, before, after, seen, from, to, on, bright, wide) => Object.freeze({ key, name, at, r, before, after, seen, from, to, on, bright, wide });
export const ARMS = Object.freeze([
  arm("norma", "Norma Arm", 18, 4.46, -1, 19.5, [5, 54], -262, 70, 10, 0.62, 0.3),
  arm("scutum", "Scutum-Centaurus Arm", 23, 4.91, 14.1, 12.1, [0, 104], -285, 140, 12, 1, 0.42),
  arm("sagittarius", "Sagittarius Arm", 24, 6.04, 17.1, 1, [2, 97], -215, 235, 12, 0.72, 0.36),
  arm("local", "Orion Spur", 9, 8.26, 11.4, 11.4, [-8, 34], -16, 52, 11.4, 0.6, 0.3),
  arm("perseus", "Perseus Arm", 40, 8.87, 10.3, 8.7, [-23, 115], -145, 300, 10, 1, 0.42),
  arm("outer", "Outer Arm", 18, 12.24, 3, 9.4, [-16, 71], -95, 110, 10, 0.55, 0.5),
]);
const wound = (from, to, pitch) => Math.exp(-(to - from) * DEG * Math.tan(pitch * DEG));
// How far from the middle an arm is, in kiloparsecs, so many degrees round.
export const armAt = (one, round) => {
  const pitch = round <= one.at ? one.before : one.after, near = Math.min(Math.max(round, one.seen[0]), one.seen[1]);
  return one.r * wound(one.at, near, pitch) * wound(near, round, one.on);
};
export const onArm = (one, round, out = 0) => { const r = (armAt(one, round) + out) * KPC; return { x: -r * Math.sin(round * DEG), y: -r * Math.cos(round * DEG) }; };
const roundOf = (x, y) => Math.atan2(-x, -y) / DEG;
// The arm a spot is on or beside, and how far from its middle, in kiloparsecs.
export const armBy = (x, y, arms = ARMS) => {
  const r = Math.hypot(x, y) / KPC, round = roundOf(x, y); let best = null;
  for (const one of arms) for (let turn = -1; turn <= 1; turn += 1) { const at = round + turn * 360; if (at < one.from || at > one.to) continue; const off = Math.abs(r - armAt(one, at)); if (!best || off < best.off) best = { arm: one, off }; }
  return best;
};

// --- Where things in the sky are ------------------------------------------------------------------------------------------------------
// From a star map's own figures (right ascension in hours, declination in degrees) to round and up from the Sun, and from there to the map.
const POLE = { ra: 192.85948 * DEG, dec: 27.12825 * DEG }, NODE = 122.93192 * DEG;
export const roundTheSky = (raHours, dec) => {
  const ra = raHours * 15 * DEG, d = dec * DEG, up = Math.asin(Math.sin(d) * Math.sin(POLE.dec) + Math.cos(d) * Math.cos(POLE.dec) * Math.cos(ra - POLE.ra));
  const way = NODE - Math.atan2(Math.cos(d) * Math.sin(ra - POLE.ra), Math.sin(d) * Math.cos(POLE.dec) - Math.cos(d) * Math.sin(POLE.dec) * Math.cos(ra - POLE.ra));
  return { way: ((way / DEG) % 360 + 360) % 360, up: up / DEG };
};
export const spotOf = (raHours, dec, ly) => { const { way, up } = roundTheSky(raHours, dec), flat = ly * Math.cos(up * DEG); return { x: SUN.x - flat * Math.sin(way * DEG), y: SUN.y + flat * Math.cos(way * DEG), z: ly * Math.sin(up * DEG) }; };
const place = (key, name, says, spot) => Object.freeze({ key, name, says, x: spot.x, y: spot.y });
// The great places (the plan, 5). `says` is read under the name.
export const GREAT_PLACES = Object.freeze([
  place("centre", "The centre", "27,000 light years", { x: 0, y: 0 }),
  place("sun", "The Sun", "and the near stars", SUN),
  place("eagle", "Eagle Nebula", "5,700 light years", spotOf(18 + 18.5 / 60, -13.78, 5700)),
  place("carina", "Carina Nebula", "8,500 light years", spotOf(10.7524, -59.868, 8500)),
  place("perseus", "Perseus Arm", "7,500 light years, at the Heart Nebula", spotOf(2.5561, 61.443, 7500)),
  place("crab", "Crab Nebula", "6,500 light years", spotOf(5.5756, 22.014, 6500)),
]);

// --- The regions -----------------------------------------------------------------------------------------------------------------------
// 480 of six sides, each 4,500 light years from side to side, the Sun in the middle of its own. Numbered from the middle of the galaxy outwards.
export const REGION_COUNT = 480, REGION_WIDE = 4500, REGION_SIDE = REGION_WIDE / Math.sqrt(3);
export const REGION_WORLDS = 8e6, REGION_STARS = 2e11 / REGION_COUNT;
export const REGION_CORNERS = Object.freeze(Array.from({ length: 6 }, (_, n) => Object.freeze({ x: REGION_SIDE * Math.cos(n * 60 * DEG), y: REGION_SIDE * Math.sin(n * 60 * DEG) })));
const keyOf = (column, row) => `${column},${row}`;
// The regions of a galaxy, and which of them a spot is in, or null past the edge: { regions, regionAt }.
//   home     what stands in the middle of its own: { x, y }, and what that region is called      count, first    how many, and the number of the first
//   groups   (r, by): what one is called with others like it, by how far out it is, in kiloparsecs, and the arm it is on or beside (armBy)
export const mapOf = ({ home, homeName, arms, count, first = 1, reach = 20, groups }) => {
  const byKey = new Map(), all = [], numbers = {}, midOf = (column, row) => ({ x: home.x + column * 1.5 * REGION_SIDE, y: home.y + (row + column / 2) * REGION_WIDE });
  for (let column = -reach; column <= reach; column += 1) for (let row = -2 * reach; row <= 2 * reach; row += 1) { const { x, y } = midOf(column, row); all.push({ column, row, x, y, out: Math.hypot(x, y) }); }
  // (Rounded, or two as far out as each other could change places with a last digit.)
  all.sort((a, b) => Math.round(a.out) - Math.round(b.out) || Math.round(roundOf(a.x, a.y)) - Math.round(roundOf(b.x, b.y)));
  const regions = Object.freeze(all.slice(0, count).map((one, index) => {
    const own = one.column === 0 && one.row === 0, group = groups(one.out / KPC, armBy(one.x, one.y, arms)), number = (numbers[group] = (numbers[group] || 0) + 1);
    const region = Object.freeze({ n: first + index, name: own ? homeName : `${group} ${number}`, column: one.column, row: one.row, x: one.x, y: one.y, fromSun: Math.hypot(one.x - home.x, one.y - home.y) });
    byKey.set(keyOf(one.column, one.row), region); return region;
  }));
  const regionAt = (x, y) => {
    const q = (x - home.x) / (1.5 * REGION_SIDE), r = (y - home.y) / REGION_WIDE - q / 2, s = -q - r; let a = Math.round(q), b = Math.round(r); const c = Math.round(s), da = Math.abs(a - q), db = Math.abs(b - r), dc = Math.abs(c - s);
    if (da > db && da > dc) a = -b - c; else if (db > dc) b = -a - c;
    return byKey.get(keyOf(a, b)) || null;
  };
  return { regions, regionAt };
};
const OURS = mapOf({ home: SUN, homeName: "The Sun's own region", arms: ARMS, count: REGION_COUNT, groups: (r, by) => (r < 3.4 ? "The Core" : by && by.off < 0.85 ? by.arm.name : r > 12.6 ? "The Rim" : "The Gap") });
export const REGIONS = OURS.regions, regionAt = OURS.regionAt;
export const besideRegion = (one, at = regionAt) => Array.from({ length: 6 }, (_, n) => at(one.x + REGION_WIDE * Math.cos((n * 60 + 30) * DEG), one.y + REGION_WIDE * Math.sin((n * 60 + 30) * DEG))).filter(Boolean);

// --- Its stars ---------------------------------------------------------------------------------------------------------------------------
// Numbers that look thrown and are the same each time.
export const sameDice = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const COLOURS = [[159, 190, 255], [202, 218, 255], [255, 247, 234], [255, 221, 170], [255, 190, 130]];
// { at: x y z for each, tint: red green blue, big: how large }. Most in the arms, the old ones in the middle and its bar, the rest between.
// `disc`, `core`: how far the stars between and the old ones reach out from the middle, in kiloparsecs; `bar`: how much longer than wide the middle is.
export const starsFrom = ({ arms, disc = 3.6, core = 0.62, bar = 1.75 }) => (count, seed = 7) => {
  const dice = sameDice(seed), bell = () => Math.sqrt(-2 * Math.log(1 - dice())) * Math.cos(2 * Math.PI * dice()), at = new Float32Array(count * 3), tint = new Uint8Array(count * 3), big = new Float32Array(count);
  const weigh = arms.map((one) => one.bright * (one.to - one.from)), sum = weigh.reduce((a, b) => a + b, 0);
  for (let i = 0; i < count; i += 1) {
    const what = dice(); let x, y, z, warm;
    if (what < 0.62) {
      let pick = dice() * sum, k = 0; while (k < arms.length - 1 && pick > weigh[k]) { pick -= weigh[k]; k += 1; }
      const one = arms[k], round = one.from + dice() * (one.to - one.from), out = armAt(one, round); ({ x, y } = onArm(one, round, bell() * one.wide * (0.45 + out / 12))); z = bell() * 260; warm = 0.1 + dice() * 0.55;
    } else if (what < 0.84) {
      const r = -Math.log(1 - dice() * 0.985) * disc * KPC, round = dice() * 2 * Math.PI; x = r * Math.cos(round); y = r * Math.sin(round); z = bell() * 700; warm = 0.35 + dice() * 0.6;
    } else {
      const along = bell() * bar * KPC, over = bell() * core * KPC, lean = 30 * DEG; x = -along * Math.sin(lean) + over * Math.cos(lean); y = -along * Math.cos(lean) - over * Math.sin(lean); z = bell() * 1500 * Math.exp(-Math.abs(along) / (2.4 * KPC)); warm = 0.6 + dice() * 0.4;
    }
    const colour = COLOURS[Math.min(COLOURS.length - 1, Math.floor(warm * COLOURS.length))], light = 0.55 + 0.45 * dice();
    at.set([x, y, z], i * 3); tint.set(colour.map((v) => Math.round(v * light)), i * 3); big[i] = 0.7 + 1.6 * dice() ** 9;
  }
  return { at, tint, big };
};
export const starsOf = starsFrom({ arms: ARMS });
