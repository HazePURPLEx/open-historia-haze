var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// <define:import.meta.env>
var define_import_meta_env_default = { BASE_URL: "./" };

// src/runtime/spaceSites.js
var SPACE_SITES = Object.freeze({
  moon: Object.freeze([
    { name: "Shackleton Crater", lng: 0, lat: -89.9 },
    { name: "Malapert Massif", lng: 2.9, lat: -86 },
    { name: "de Gerlache Rim", lng: -68, lat: -88.5 },
    { name: "South Pole-Aitken Basin", lng: -169, lat: -53 },
    { name: "Peary Crater", lng: 33, lat: 88.6 },
    { name: "Tranquility Base", lng: 23.47, lat: 0.67 },
    { name: "Mare Imbrium", lng: -15.6, lat: 32.8 },
    { name: "Mare Serenitatis", lng: 17.5, lat: 28 },
    { name: "Mare Crisium", lng: 59.1, lat: 17 },
    { name: "Oceanus Procellarum", lng: -57.4, lat: 18.4 },
    { name: "Copernicus Crater", lng: -20.1, lat: 9.6 },
    { name: "Tycho Crater", lng: -11.2, lat: -43.3 },
    { name: "Aristarchus Plateau", lng: -49, lat: 24.6 },
    { name: "Marius Hills", lng: -55.9, lat: 13.4 }
  ].map(Object.freeze)),
  mars: Object.freeze([
    { name: "Jezero Crater", lng: 77.58, lat: 18.38 },
    { name: "Gale Crater", lng: 137.8, lat: -5.4 },
    { name: "Olympus Mons", lng: -133.8, lat: 18.65 },
    { name: "Arsia Mons", lng: -120.09, lat: -8.26 },
    { name: "Valles Marineris", lng: -59.2, lat: -14 },
    { name: "Hellas Planitia", lng: 70.5, lat: -42.4 },
    { name: "Utopia Planitia", lng: 118, lat: 49.7 },
    { name: "Arcadia Planitia", lng: -176.5, lat: 47.2 },
    { name: "Elysium Planitia", lng: 154.7, lat: 3 },
    { name: "Meridiani Planum", lng: -2.5, lat: 0.2 },
    { name: "Gusev Crater", lng: 175.4, lat: -14.5 },
    { name: "Acidalia Planitia", lng: -22, lat: 46.7 },
    { name: "Chryse Planitia", lng: -40.2, lat: 28.4 },
    { name: "Korolev Crater", lng: 165, lat: 73 }
  ].map(Object.freeze))
});
var BODY_NAMES = Object.freeze({ moon: "moon", mars: "mars" });

// src/runtime/space/age/glassWorld.js
var GLASS = "p:barnards-star:4";
var GLASS_SAID = Object.freeze({ says: "A small world of solid glass, blue and violet all the way down.", lands: "The glass floor", bars: Object.freeze([2, 35, 6, 0]), finds: Object.freeze(["Blades of glass, taller than a tower.", "Cracks that run from one side of the world to the other."]) });
var GLASS_LANDS = Object.freeze([["The glass floor", 176.2, -22.4, "metal", "plain"], ["The high rim", -21.9, 50.1, "metal", "crater"], ["The broken valley", -25.1, -54.9, "view", "canyon"], ["The standing blades", 65.3, -2.9, "sun", "mountain"], ["The clear north", 145.2, 69.3, "metal", "plain"], ["The ringed crater", 120.1, -61.8, "view", "crater"]]);

// src/runtime/space/age/redSea.js
var RED_SEA = "p:alpha-centauri:4";
var RED_SEA_SAID = Object.freeze({ says: "Warm blue seas round bare red land.", lands: "The red shore", finds: Object.freeze(["Red rock and sand, bare down to the water's edge.", "Tides as high as a church."]) });

// src/runtime/space/age/roseWorld.js
var ROSE = "p:ross-154:3";
var ROSE_SAID = Object.freeze({ says: "Shallow lakes of rose-red brine from pole to pole, with white towers of salt standing in them.", finds: Object.freeze(["Brine so still that the sky stands in it.", "Towers of salt."]) });
var ROSE_LANDS = Object.freeze([["The largest island", 18.5565, 20.4322, "flat", "shore"], ["The south ice", 78.6322, -64.3781, "ice", "ice"], ["The sleeping hills", 81.3807, 43.8876, "sun", "mountain"], ["The high cliffs", -93.8579, -58.2775, "view", "canyon"], ["The north ice", -96.3492, 74.286, "view", "ice"], ["The high peaks", -37.7225, 48.885, "metal", "mountain"], ["The sunken road", 94.1427, -41.6706, "metal", "canyon"], ["The windy cape", -160.4352, 8.0503, "view", "shore"]]);

// src/runtime/space/age/springsWorld.js
var SPRINGS = "p:procyon:4";
var SPRINGS_SAID = Object.freeze({ says: "Hot springs from pole to pole, in steps of pale stone.", lands: "The long stairs", finds: Object.freeze(["Pools of hot blue water, one above the other, up whole mountains.", "Steam that never clears."]) });
var SPRINGS_LANDS = Object.freeze([["The long stairs", -68.89, 4.45, "view", "mountain"], ["The round lakes", 29.7, 5.4, "flat", "shore"], ["The blue coast", -5.17, 13.32, "view", "shore"], ["The warm bay", 48.78, -49.96, "sun", "shore"], ["The thousand pools", 160.12, -4.09, "flat", "plain"], ["The amber plain", -142.86, -11.76, "metal", "plain"], ["The white steps", -164.33, 28.99, "metal", "mountain"], ["The high springs", 131.24, -53.54, "sun", "mountain"]]);

// src/runtime/space/age/reefWorld.js
var REEF = "p:tau-ceti:3";
var REEF_SAID = Object.freeze({ lands: "The coral shore" });

// src/runtime/space/age/galaxyShape.js
var DEG = Math.PI / 180;
var KPC = 3261.56;
var SUN = Object.freeze({ x: 0, y: -8.15 * KPC });
var EDGE = 15.6 * KPC;
var arm = /* @__PURE__ */ __name((key, name, at, r, before, after, seen2, from3, to, on, bright, wide2) => Object.freeze({ key, name, at, r, before, after, seen: seen2, from: from3, to, on, bright, wide: wide2 }), "arm");
var ARMS = Object.freeze([
  arm("norma", "Norma Arm", 18, 4.46, -1, 19.5, [5, 54], -262, 70, 10, 0.62, 0.3),
  arm("scutum", "Scutum-Centaurus Arm", 23, 4.91, 14.1, 12.1, [0, 104], -285, 140, 12, 1, 0.42),
  arm("sagittarius", "Sagittarius Arm", 24, 6.04, 17.1, 1, [2, 97], -215, 235, 12, 0.72, 0.36),
  arm("local", "Orion Spur", 9, 8.26, 11.4, 11.4, [-8, 34], -16, 52, 11.4, 0.6, 0.3),
  arm("perseus", "Perseus Arm", 40, 8.87, 10.3, 8.7, [-23, 115], -145, 300, 10, 1, 0.42),
  arm("outer", "Outer Arm", 18, 12.24, 3, 9.4, [-16, 71], -95, 110, 10, 0.55, 0.5)
]);
var wound = /* @__PURE__ */ __name((from3, to, pitch) => Math.exp(-(to - from3) * DEG * Math.tan(pitch * DEG)), "wound");
var armAt = /* @__PURE__ */ __name((one2, round2) => {
  const pitch = round2 <= one2.at ? one2.before : one2.after, near = Math.min(Math.max(round2, one2.seen[0]), one2.seen[1]);
  return one2.r * wound(one2.at, near, pitch) * wound(near, round2, one2.on);
}, "armAt");
var roundOf = /* @__PURE__ */ __name((x, y) => Math.atan2(-x, -y) / DEG, "roundOf");
var armBy = /* @__PURE__ */ __name((x, y) => {
  const r = Math.hypot(x, y) / KPC, round2 = roundOf(x, y);
  let best = null;
  for (const one2 of ARMS) for (let turn = -1; turn <= 1; turn += 1) {
    const at = round2 + turn * 360;
    if (at < one2.from || at > one2.to) continue;
    const off = Math.abs(r - armAt(one2, at));
    if (!best || off < best.off) best = { arm: one2, off };
  }
  return best;
}, "armBy");
var POLE = { ra: 192.85948 * DEG, dec: 27.12825 * DEG };
var NODE = 122.93192 * DEG;
var roundTheSky = /* @__PURE__ */ __name((raHours, dec) => {
  const ra = raHours * 15 * DEG, d = dec * DEG, up = Math.asin(Math.sin(d) * Math.sin(POLE.dec) + Math.cos(d) * Math.cos(POLE.dec) * Math.cos(ra - POLE.ra));
  const way = NODE - Math.atan2(Math.cos(d) * Math.sin(ra - POLE.ra), Math.sin(d) * Math.cos(POLE.dec) - Math.cos(d) * Math.sin(POLE.dec) * Math.cos(ra - POLE.ra));
  return { way: (way / DEG % 360 + 360) % 360, up: up / DEG };
}, "roundTheSky");
var spotOf = /* @__PURE__ */ __name((raHours, dec, ly) => {
  const { way, up } = roundTheSky(raHours, dec), flat = ly * Math.cos(up * DEG);
  return { x: SUN.x - flat * Math.sin(way * DEG), y: SUN.y + flat * Math.cos(way * DEG), z: ly * Math.sin(up * DEG) };
}, "spotOf");
var place = /* @__PURE__ */ __name((key, name, says, spot2) => Object.freeze({ key, name, says, x: spot2.x, y: spot2.y }), "place");
var GREAT_PLACES = Object.freeze([
  place("centre", "The centre", "27,000 light years", { x: 0, y: 0 }),
  place("sun", "The Sun", "and the near stars", SUN),
  place("eagle", "Eagle Nebula", "5,700 light years", spotOf(18 + 18.5 / 60, -13.78, 5700)),
  place("carina", "Carina Nebula", "8,500 light years", spotOf(10.7524, -59.868, 8500)),
  place("perseus", "Perseus Arm", "7,500 light years, at the Heart Nebula", spotOf(2.5561, 61.443, 7500)),
  place("crab", "Crab Nebula", "6,500 light years", spotOf(5.5756, 22.014, 6500))
]);
var REGION_COUNT = 480;
var REGION_WIDE = 4500;
var REGION_SIDE = REGION_WIDE / Math.sqrt(3);
var REGION_STARS = 2e11 / REGION_COUNT;
var midOf = /* @__PURE__ */ __name((column, row6) => ({ x: SUN.x + column * 1.5 * REGION_SIDE, y: SUN.y + (row6 + column / 2) * REGION_WIDE }), "midOf");
var REGION_CORNERS = Object.freeze(Array.from({ length: 6 }, (_, n3) => Object.freeze({ x: REGION_SIDE * Math.cos(n3 * 60 * DEG), y: REGION_SIDE * Math.sin(n3 * 60 * DEG) })));
var keyOf = /* @__PURE__ */ __name((column, row6) => `${column},${row6}`, "keyOf");
var byKey = /* @__PURE__ */ new Map();
var REGIONS = Object.freeze((() => {
  const all = [];
  for (let column = -20; column <= 20; column += 1) for (let row6 = -40; row6 <= 40; row6 += 1) {
    const { x, y } = midOf(column, row6);
    all.push({ column, row: row6, x, y, out: Math.hypot(x, y) });
  }
  all.sort((a, b) => Math.round(a.out) - Math.round(b.out) || Math.round(roundOf(a.x, a.y)) - Math.round(roundOf(b.x, b.y)));
  const count = {};
  return all.slice(0, REGION_COUNT).map((one2, index) => {
    const by = armBy(one2.x, one2.y), own = one2.column === 0 && one2.row === 0, r = one2.out / KPC;
    const group = r < 3.4 ? "The Core" : by && by.off < 0.85 ? by.arm.name : r > 12.6 ? "The Rim" : "The Gap", number = count[group] = (count[group] || 0) + 1;
    const region = Object.freeze({ n: index + 1, name: own ? "The Sun's own region" : `${group} ${number}`, column: one2.column, row: one2.row, x: one2.x, y: one2.y, fromSun: Math.hypot(one2.x - SUN.x, one2.y - SUN.y) });
    byKey.set(keyOf(one2.column, one2.row), region);
    return region;
  });
})());
var regionAt = /* @__PURE__ */ __name((x, y) => {
  const q = (x - SUN.x) / (1.5 * REGION_SIDE), r = (y - SUN.y) / REGION_WIDE - q / 2, s = -q - r;
  let a = Math.round(q), b = Math.round(r);
  const c = Math.round(s), da = Math.abs(a - q), db = Math.abs(b - r), dc = Math.abs(c - s);
  if (da > db && da > dc) a = -b - c;
  else if (db > dc) b = -a - c;
  return byKey.get(keyOf(a, b)) || null;
}, "regionAt");

// src/runtime/space/age/exotic.js
var row = /* @__PURE__ */ __name((key, name, kinds, more = {}) => Object.freeze({ key, name, kinds: Object.freeze(kinds), ...more }), "row");
var EXOTICS = Object.freeze({
  eye: row("eye", "Eye world", ["sea"]),
  diamond: row("diamond", "Diamond world", ["rock"]),
  living: row("living", "Living light", ["green"]),
  broken: row("broken", "Broken world", ["rock"]),
  aurora: row("aurora", "Aurora world", ["ice"]),
  twins: row("twins", "Twin worlds", ["sea"]),
  tail: row("tail", "Boiling giant", ["giant"], { from: 700 }),
  vast: row("vast", "Giant with vast rings", ["giant"], { to: 400 })
});
var AT = Object.freeze({ "p:teegardens-star:1": "eye", "p:van-maanens-star:2": "diamond", "p:eta-cassiopeiae:4": "living", "p:sirius:3": "broken", "p:ross-248:4": "aurora", "p:61-cygni:2": "twins", "p:51-pegasi:1": "tail", "p:epsilon-eridani:4": "vast" });
var SECOND = "second";

// src/runtime/space/age/oddStars.js
var ODD_STARS = Object.freeze({
  ember: { name: "brown dwarf", from: ["red"], few: 0.12 },
  pulsar: { name: "pulsar", from: ["dead"], few: 0.25 },
  magnet: { name: "magnetar", from: ["dead"], few: 0.08 },
  hyper: { name: "red hypergiant", from: ["giant"], few: 0.1 },
  blue: { name: "blue supergiant", from: ["white"], few: 0.08 },
  spiral: { name: "star in a spiral of dust", from: ["white"], few: 0.03 },
  touching: { name: "two stars that touch", from: ["yellow", "orange"], few: 0.04 },
  flat_: { name: "flattened star", from: ["white"], few: 0.08 }
});
var star = /* @__PURE__ */ __name((key, name, look, ra, dec, ly, bright, heavy, says) => Object.freeze({ key, name, look, ra, dec, ly, bright, heavy, kind: ODD_STARS[look].name, says }), "star");
var REAL_ODD = Object.freeze([
  star("luhman-16", "Luhman 16", "ember", 10.8219, -53.3194, 6.51, 2e-5, 0.034, "It never caught fire. It only glows, like a coal."),
  star("vela-pulsar", "Vela Pulsar", "pulsar", 8.5891, -45.1764, 959, 0.3, 1.4, "Heavier than the Sun, and no wider than a city."),
  star("sgr-1806-20", "SGR 1806-20", "magnet", 18.1443, -20.411, 28e3, 0.3, 1.4, "Nothing known pulls harder on iron."),
  star("vy-canis-majoris", "VY Canis Majoris", "hyper", 7.3829, -25.768, 3820, 27e4, 17, "In the Sun's place it would reach past Jupiter."),
  star("rigel", "Rigel", "blue", 5.2423, -8.2016, 848, 12e4, 21, "It gives as much light as a hundred thousand Suns."),
  star("wr-104", "WR 104", "spiral", 18.0344, -23.628, 8400, 12e4, 15, "Its dust turns round it like a wheel, wider than all our planets' paths."),
  star("w-ursae-majoris", "W Ursae Majoris", "touching", 9.7293, 55.953, 169, 1.6, 1.14, "They go round each other in eight hours, and share one skin."),
  star("achernar", "Achernar", "flat_", 1.6286, -57.2368, 139, 3500, 6, "It spins so fast that it is a third wider than it is high.")
]);

// src/runtime/space/age/farStars.js
var FRONT = ["Al", "Ar", "Bel", "Cal", "Cor", "Da", "El", "Far", "Gal", "Hal", "Is", "Jor", "Kel", "Lor", "Mar", "Nor", "Or", "Per", "Quin", "Ral", "Sel", "Tal", "Ul", "Ver"];
var MIDDLE = ["a", "e", "i", "o", "u", "ae", "ia", "avo", "eri", "ilo", "ona", "uri", "ata", "eso", "imo", "ola", "ane", "ovi", "udi", "ebe"];
var END = ["n", "s", "x", "th", "l", "nd", "ra", "lis", "mar", "dor", "kos", "ven", "tis", "nos", "sa", "ne"];
var NAMES = FRONT.length * MIDDLE.length * END.length;
var REAL = new Map(REAL_ODD.map(({ ra, dec, ...one2 }) => {
  const spot2 = Object.freeze(spotOf(ra, dec, one2.ly));
  return [one2.key, Object.freeze({ ...one2, region: regionAt(spot2.x, spot2.y).n, spot: spot2, real: Object.freeze([]), known: true })];
}));

// src/runtime/space/age/novaWorld.js
var STAR = "nova";
var NOVA = `p:${STAR}:1`;
var NOVA_STAR = Object.freeze({ key: STAR, name: "Nova Prime's star", ra: 19.21, dec: 31.4, ly: 100, kind: "star like the Sun", look: "yellow", bright: 1.08, heavy: 1.02, real: Object.freeze([]), hidden: true });
var NOVA_WORLD = Object.freeze({
  key: NOVA,
  name: "Nova Prime",
  star: STAR,
  n: 1,
  real: false,
  kind: "green",
  year: 380,
  warm: 281,
  heavy: 1.05,
  hard: 1.5,
  lands: "The bay",
  town: Object.freeze({ lng: -29, lat: -39 }),
  sites: Object.freeze(["The bay"]),
  finds: Object.freeze(["Forests down to the water, and rain most afternoons.", "Nobody. Nothing says there ever was, but for three things you left there."]),
  says: "Seas, forests, and air to breathe. Nobody lives there, and nobody ever has.",
  about: "About as big as the Earth. Its year is 380 days.",
  good: "flat",
  bars: Object.freeze([100, 97, 96, 100]),
  roof: false,
  soil: "mars",
  skin: "earth"
});
var NOVA_PLACES = Object.freeze([
  Object.freeze({ key: "headland", form: "warlord", name: "The headland", spot: Object.freeze({ lng: -50.4, lat: 27.6 }), says: "The Warlord drove his sword into the rock above the sea. It has not rusted." }),
  Object.freeze({ key: "river", form: "architect", name: "The river", spot: Object.freeze({ lng: -70.2, lat: 31.2 }), says: "The Architect set seven columns in a ring, exact to a hair, and told nobody." }),
  Object.freeze({ key: "bay", form: "paragon", name: "The bay", spot: Object.freeze({ lng: -24.8, lat: -32.2 }), says: "The Paragon built a doorway on the beach, with no door to shut." })
]);

// src/runtime/space/age/stars.js
var star2 = /* @__PURE__ */ __name((name, ra, dec, ly, kind, look, bright, heavy, real = [], more = {}) => Object.freeze({ key: name.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-"), name, ra, dec, ly, kind, look, bright, heavy, real, ...more }), "star");
var STARS = Object.freeze([
  star2("Proxima Centauri", 14.4953, -62.679, 4.25, "red dwarf", "red", 17e-4, 0.12, [["d", 0.26, 5.122], ["b", 1.055, 11.19]]),
  star2("Alpha Centauri", 14.6601, -60.834, 4.34, "two stars like the Sun", "yellow", 1.52, 1.08, [], { wonder: "Two suns in one sky, and never quite a night." }),
  star2("Barnard's Star", 17.9635, 4.693, 5.96, "red dwarf", "red", 34e-4, 0.16, [["d", 0.26, 2.34], ["b", 0.3, 3.154], ["c", 0.34, 4.124], ["e", 0.19, 6.739]]),
  star2("Wolf 359", 10.9414, 7.015, 7.86, "red dwarf", "red", 11e-4, 0.11),
  star2("Lalande 21185", 11.0556, 35.97, 8.3, "red dwarf", "red", 0.021, 0.39, [["b", 2.69, 12.94], ["c", 13.6, 2946]]),
  star2("Sirius", 6.7525, -16.716, 8.71, "white star, with a white dwarf", "white", 25, 2.06),
  star2("Luyten 726-8", 1.6504, -17.95, 8.77, "two red dwarfs", "red", 15e-4, 0.1),
  star2("Ross 154", 18.8304, -23.836, 9.71, "red dwarf", "red", 4e-3, 0.18),
  star2("Ross 248", 23.6985, 44.175, 10.31, "red dwarf", "red", 18e-4, 0.14),
  star2("Epsilon Eridani", 3.5488, -9.458, 10.47, "orange star", "orange", 0.34, 0.82, [["b", 318, 2680]]),
  star2("Lacaille 9352", 23.0978, -35.853, 10.72, "red dwarf", "red", 0.037, 0.49, [["e", 1.46, 4.42], ["b", 3.9, 9.262], ["c", 6.5, 21.78], ["d", 6.1, 50.77]]),
  star2("Ross 128", 11.7957, 0.804, 11.01, "red dwarf", "red", 36e-4, 0.17, [["b", 1.4, 9.866]]),
  star2("61 Cygni", 21.115, 38.749, 11.4, "two orange stars", "orange", 0.15, 0.7),
  star2("Procyon", 7.655, 5.225, 11.46, "white star, with a white dwarf", "white", 6.9, 1.5),
  star2("Groombridge 34", 0.3064, 44.023, 11.62, "two red dwarfs", "red", 0.022, 0.38, [["b", 3.03, 11.44], ["c", 36, 7600]]),
  star2("Epsilon Indi", 22.056, -56.786, 11.87, "orange star", "orange", 0.22, 0.76, [["b", 2005, 63400]]),
  star2("Tau Ceti", 1.7345, -15.938, 11.91, "star like the Sun", "yellow", 0.49, 0.78, [], { green: true }),
  star2("YZ Ceti", 1.2085, -16.999, 12.12, "red dwarf", "red", 22e-4, 0.14, [["b", 0.7, 2.021], ["c", 1.14, 3.06], ["d", 1.09, 4.656]]),
  star2("Luyten's Star", 7.4568, 5.226, 12.35, "red dwarf", "red", 88e-4, 0.29, [["c", 1.18, 4.723], ["b", 2.89, 18.65]]),
  star2("Teegarden's Star", 2.8836, 16.881, 12.5, "red dwarf", "red", 72e-5, 0.097, [["b", 1.16, 4.906], ["c", 1.05, 11.42], ["d", 0.82, 26.13]]),
  star2("Kapteyn's Star", 5.1946, -45.018, 12.83, "red dwarf", "red", 0.012, 0.28, [], { wonder: "Eleven billion years old: it was shining before there was a Sun." }),
  star2("Kruger 60", 22.4665, 57.696, 13.07, "two red dwarfs", "red", 0.01, 0.27),
  star2("Wolf 1061", 16.505, -12.662, 14.05, "red dwarf", "red", 0.01, 0.29, [["b", 1.91, 4.887], ["c", 3.41, 17.87], ["d", 7.7, 217]]),
  star2("Van Maanen's Star", 0.8194, 5.389, 14.07, "white dwarf", "dead", 17e-5, 0.67, [], { wonder: "A dead star, as wide as the Earth and as heavy as most of the Sun." }),
  star2("Gliese 876", 22.888, -14.264, 15.24, "red dwarf", "red", 0.013, 0.35, [["d", 6.68, 1.938], ["c", 235, 30.1], ["b", 749, 61.1], ["e", 16, 123.6]]),
  star2("Gliese 832", 21.5594, -49.009, 16.2, "red dwarf", "red", 0.027, 0.44, [["b", 315, 3853]]),
  star2("40 Eridani", 4.2545, -7.653, 16.33, "orange star, with two small ones", "orange", 0.46, 0.84),
  star2("Altair", 19.8464, 8.868, 16.73, "white star", "white", 10.6, 1.86),
  star2("70 Ophiuchi", 18.0909, 2.5, 16.71, "two orange stars", "orange", 0.59, 0.89),
  star2("Eta Cassiopeiae", 0.8184, 57.815, 19.32, "star like the Sun, with a small one", "yellow", 1.23, 0.97, [], { green: true }),
  star2("82 Eridani", 3.3321, -43.07, 19.7, "star like the Sun", "yellow", 0.7, 0.79, [["b", 2.15, 18.3], ["c", 2.98, 89.7], ["d", 5.82, 648]]),
  star2("Delta Pavonis", 20.1454, -66.182, 19.89, "star like the Sun, older and swelling", "yellow", 1.25, 1.05, [], { green: true }),
  star2("Gliese 581", 15.3241, -7.722, 20.55, "red dwarf", "red", 0.012, 0.3, [["e", 2.5, 3.15], ["b", 20.5, 5.37], ["c", 6.8, 12.9]]),
  star2("Gliese 667 C", 17.3159, -34.99, 23.62, "red dwarf", "red", 0.014, 0.33, [["b", 5.4, 7.2], ["c", 3.9, 28.2]]),
  star2("Vega", 18.6156, 38.784, 25.05, "white star", "white", 47, 2.1),
  star2("Fomalhaut", 22.9608, -29.622, 25.13, "white star", "white", 16.6, 1.92),
  star2("61 Virginis", 13.3068, -18.311, 27.84, "star like the Sun", "yellow", 0.82, 0.93, [["b", 6.11, 4.215], ["c", 19.33, 38.073], ["d", 12.24, 123.12]]),
  star2("TRAPPIST-1", 23.1082, -5.041, 40.66, "very small red dwarf", "red", 55e-5, 0.09, [["b", 1.374, 1.511], ["c", 1.308, 2.422], ["d", 0.388, 4.049], ["e", 0.692, 6.101], ["f", 1.039, 9.208], ["g", 1.321, 12.352], ["h", 0.326, 18.773]]),
  star2("55 Cancri", 8.8766, 28.331, 41.05, "orange star, with a small red one", "orange", 0.58, 0.9, [["e", 7.74, 0.7365], ["b", 255, 14.65], ["c", 51, 44.4], ["f", 48.5, 260.58], ["d", 1027, 5084]]),
  star2("51 Pegasi", 22.9578, 20.769, 50.64, "star like the Sun", "yellow", 1.36, 1.06, [["b", 146, 4.23]])
]);
var BY_KEY = new Map([...STARS, NOVA_STAR].map((one2) => [one2.key, one2]));
var RAD = Math.PI / 180;
var HOME = regionAt(SUN.x, SUN.y).n;
var KINDS = Object.freeze({
  green: { name: "Air and water", says: "Air you could nearly breathe, seas, and green on the land already.", hard: 1.5, lands: "The green shore", bars: [96, 88, 78, 64], good: ["flat"], skin: ["mars"], soil: ["mars"], finds: ["Forests of something that is not quite trees.", "Rivers, and rain most afternoons.", "Nobody. Nothing there has ever built anything."] },
  sea: { name: "Sea", says: "One sea from pole to pole, with a few islands in it.", hard: 2, lands: "The largest island", bars: [42, 60, 92, 0], good: ["flat", "view"], skin: ["ceres", "moon"], soil: ["saturn", "neptune"], finds: ["Water a hundred kilometres deep.", "Islands that are the tops of volcanoes.", "Tides as high as a church."] },
  rock: { name: "Rock", says: "Bare rock, with hardly any air.", hard: 2, lands: "The great plain", bars: [6, 35, 6, 0], good: ["metal", "flat", "sun"], skin: ["mars", "ceres", "mercury", "moon"], soil: ["mars", "ceres", "mercury"], finds: ["Metal lying on the ground.", "Beds where rivers ran, a very long time ago.", "Canyons deeper than any on Mars."] },
  lava: { name: "Lava", says: "So near its star that the rock runs.", hard: 3, lands: "The dark side", bars: [12, 100, 0, 0], good: ["metal", "sun"], skin: ["io"], soil: ["venus"], finds: ["Seas of melted rock.", "More metal than ten Earths could use.", "A side that never turns to its star, where people can stand."] },
  ice: { name: "Ice", says: "Frozen through. Its star is hardly more than a lamp.", hard: 3, lands: "The ice plain", bars: [3, 6, 60, 0], good: ["ice", "view"], skin: ["europa", "ice", "pluto", "triton"], soil: ["pluto", "uranus", "neptune"], finds: ["Water under the ice, and it is warm down there.", "Ice as hard as steel.", "Fuel for a thousand ships, frozen on the ground."] },
  giant: { name: "Giant", says: "A giant of gas. You land on the largest of its moons.", hard: 4, lands: "Its largest moon", bars: [2, 12, 45, 0], good: ["view", "ice"], skin: ["callisto", "ganymede", "titan"], globe: ["jupiter", "saturn", "uranus", "neptune"], soil: ["jupiter", "saturn"], finds: ["Moons of its own, dozens of them.", "A storm that would swallow the Earth.", "Rings, seen edge on from the ground."] }
});
var ALONE = Object.freeze([NOVA_WORLD]);

// src/runtime/space/places.js
var place2 = /* @__PURE__ */ __name((key, name, hard, lands, says, finds, more = {}) => Object.freeze({ key, name, hard, lands, says, finds: Object.freeze(finds), sites: Object.freeze([lands]), ...more }), "place");
var BODIES = [
  place2("orbit", "Earth orbit", 1, "Earth orbit", "400 km up. The Earth goes past underneath every hour and a half.", [], { near: true }),
  place2("moon", "The Moon", 1.5, "Shackleton Crater", "384,400 km away. The same side of it always faces the Earth.", ["Ice in the craters at the south pole, where the Sun never shines.", "Tunnels that lava left, big enough to build a town in.", "Rock four and a half billion years old."], { near: true, sites: Object.freeze(SPACE_SITES.moon.map(({ name }) => name)) }),
  place2("mercury", "Mercury", 3, "Prokofiev Crater", "The nearest to the Sun. A year there is eighty-eight days.", ["Ice at the north pole, on a planet hot enough to melt lead.", "Cliffs hundreds of kilometres long: the planet has shrunk as it cooled.", "An iron heart that fills most of it."]),
  place2("venus", "Venus", 2, "High in the clouds", "The nearest planet, and the hottest: 465 degrees on the ground.", ["Air as warm as a summer's day, fifty kilometres up, over ground that melts lead.", "Volcanoes that ran not long ago.", "Clouds of acid, and wind that goes round the planet in four days."]),
  place2("mars", "Mars", 2, "Jezero Crater", "A day there is forty minutes longer than ours. Its air is too thin to breathe.", ["The bed of an old river, and clay that only water makes.", "Ice under the dust, a spade's depth down.", "A volcano two and a half times as high as Everest."], { sites: Object.freeze(SPACE_SITES.mars.map(({ name }) => name)) }),
  place2("ceres", "The asteroids", 3, "Occator Crater, Ceres", "Ceres is the largest of them, 940 km across, between Mars and Jupiter.", ["Bright salt, left by water that came up from below.", "Ice under a thin skin of rock.", "A lone mountain of mud and ice, four kilometres high."]),
  place2("jupiter", "Jupiter", 4, "Callisto", "The giant. Its four great moons are worlds of their own.", ["An ocean under the ice of Europa, with more water than all of ours.", "Volcanoes on Io, throwing ash hundreds of kilometres up.", "Ice on Callisto that has not moved for four billion years."]),
  place2("saturn", "Saturn", 5, "Titan", "The one with the rings. Titan, its largest moon, has air and rain.", ["Lakes of liquid gas on Titan, and rivers that run into them.", "Sea water spraying out through cracks in Enceladus.", "Rings wide enough to reach most of the way to our Moon, and ten metres thick."]),
  place2("uranus", "Uranus", 6, "Titania", "It lies on its side, so each of its seasons lasts 21 years.", ["A cliff on Miranda twenty kilometres high, the tallest anybody knows of.", "Thirteen thin, dark rings.", "Moons of ice and rock, broken once and frozen together again."]),
  place2("neptune", "Neptune", 6, "Triton", "The last of the giants, and the windiest: 2,000 km an hour.", ["Geysers on Triton, throwing dark dust eight kilometres up.", "A moon that goes round backwards: a stray it caught.", "Ice so cold that the air itself has frozen on it."]),
  place2("pluto", "Pluto", 7, "Sputnik Plain", "Five billion kilometres out. The Sun is only the brightest star.", ["A heart of frozen nitrogen a thousand kilometres across.", "Mountains of ice 3,500 metres high.", "Blue haze, in air that freezes and falls as snow."])
];
var POLAR = Object.freeze({ moon: "shackleton", mercury: "prokofiev" });
var PLACES = Object.freeze(Object.fromEntries(BODIES.map((one2) => [one2.key, one2])));
var PLACE_KEYS = Object.freeze(BODIES.map(({ key }) => key));
var GROUND = Object.freeze({ jupiter: "Callisto", saturn: "Titan", uranus: "Titania", neptune: "Triton", ceres: "Ceres" });
var PADS = Object.freeze([
  { name: "Cape Canaveral", country: "United States", lng: -80.58, lat: 28.49 },
  { name: "Kourou", country: "France", lng: -52.77, lat: 5.24 },
  { name: "Sutherland", country: "United Kingdom", lng: -4.51, lat: 58.51 },
  { name: "Unst, Shetland", country: "United Kingdom", lng: -0.77, lat: 60.82 },
  { name: "And\xF8ya", country: "Norway", lng: 16.02, lat: 69.29 },
  { name: "Tanegashima", country: "Japan", lng: 130.97, lat: 30.4 },
  { name: "Mahia", country: "New Zealand", lng: 177.86, lat: -39.26 },
  { name: "Baikonur", country: "Kazakhstan", lng: 63.31, lat: 45.96 }
].map(Object.freeze));
var tech = /* @__PURE__ */ __name((name, tier, requires, opens, description) => Object.freeze({ name, tier, requires: Object.freeze(requires), opens, description }), "tech");
var SPACE_TECHS = Object.freeze([
  tech("Rocketry", 3, ["Engineering"], "Your own rockets, from your own launch site.", "Building and flying his own rockets."),
  tech("Small Satellites", 2, ["Engineering", "Computing"], "Each satellite does half as much again.", "Satellites the size of a suitcase that do the work of large ones."),
  tech("Life Support", 3, ["Engineering"], "People can go: to a station in orbit, and to the Moon.", "Keeping people alive in space for months."),
  tech("Reusable Rockets", 4, ["Rocketry"], "Rockets that land and fly again: a launch costs a quarter, and others pay to ride on yours.", "Rockets that land upright and fly again the same week."),
  tech("Ion Engine", 4, ["Small Satellites"], "Craft that can leave any day, and reach the far planets years sooner.", "An engine that throws out electrified gas: a weak push that never stops."),
  tech("Living off the Land", 4, ["Life Support"], "People can live on Mars. A base makes some of what it needs.", "Making water, air and fuel from the ground of another world."),
  tech("Nuclear Engine", 5, ["Reusable Rockets"], "Journeys take about two thirds of the time, with longer to leave in.", "A reactor that heats hydrogen and throws it out twice as fast as fire can."),
  tech("Long Voyages", 5, ["Living off the Land"], "People can go as far as you can send a ship.", "Ships people can live in for years: gardens, shielding, and weight from turning."),
  tech("Fusion Engine", 5, ["Nuclear Engine"], "Straight to any planet, any day: Mars in two months, Pluto in eight.", "The fire of the Sun as an engine.")
]);
var JOBS = Object.freeze({
  internet: { label: "Internet", does: "Sells internet to places that have none.", icon: "waves" },
  watch: { label: "Watching", does: "Your soldiers know where everybody is, and you see how strong an army really is.", icon: "eye" },
  phones: { label: "Phones", does: "Your companies reach more people, and grow faster.", icon: "phone" },
  weather: { label: "Weather", does: "Your companies waste less, and others buy the forecast.", icon: "cloud" }
});
var PARTS = Object.freeze({
  homes: { label: "Homes", does: "Room for ten more people." },
  farm: { label: "Farm", does: "Grows its own food: it costs a third less to keep." },
  water: { label: "Ice mine", does: "Its own water and air: it costs a quarter less to keep. On the Moon it makes fuel too, and going further costs a quarter less.", ground: true },
  works: { label: "Works", does: "Makes things people on Earth pay for. The more people, the more it makes." },
  lab: { label: "Laboratory", does: "Everything you research goes 4% faster." },
  visitors: { label: "Visitors", does: "People pay to stay there." }
});

// src/Game/Space/globes.js
var SKIN = Object.freeze({ w: 512, h: 256 });
var hash = /* @__PURE__ */ __name((x, y, z, seed) => {
  let n3 = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) + Math.imul(seed, 1103515245);
  n3 = Math.imul(n3 ^ n3 >>> 13, 1274126177);
  return ((n3 ^ n3 >>> 16) >>> 0) / 4294967295;
}, "hash");
var soft = /* @__PURE__ */ __name((t) => t * t * (3 - 2 * t), "soft");
var noise = /* @__PURE__ */ __name((x, y, z, seed) => {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), u = soft(x - xi), v = soft(y - yi), w = soft(z - zi), at = /* @__PURE__ */ __name((a, b, c) => hash(xi + a, yi + b, zi + c, seed), "at");
  const near = (at(0, 0, 0) * (1 - u) + at(1, 0, 0) * u) * (1 - v) + (at(0, 1, 0) * (1 - u) + at(1, 1, 0) * u) * v, far = (at(0, 0, 1) * (1 - u) + at(1, 0, 1) * u) * (1 - v) + (at(0, 1, 1) * (1 - u) + at(1, 1, 1) * u) * v;
  return near * (1 - w) + far * w;
}, "noise");
var cloudy = /* @__PURE__ */ __name((x, y, z, seed, turns = 5) => {
  let sum = 0, size = 0.5, all = 0;
  for (let n3 = 0; n3 < turns; n3 += 1) {
    sum += noise(x, y, z, seed + n3) * size;
    all += size;
    size *= 0.5;
    x *= 2.03;
    y *= 2.03;
    z *= 2.03;
  }
  return sum / all;
}, "cloudy");
var mix = /* @__PURE__ */ __name((a, b, t) => {
  const k = Math.max(0, Math.min(1, t));
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}, "mix");
var ramp = /* @__PURE__ */ __name((stops, t) => {
  for (let n3 = 1; n3 < stops.length; n3 += 1) if (t <= stops[n3][0]) return mix(stops[n3 - 1][1], stops[n3][1], (t - stops[n3 - 1][0]) / (stops[n3][0] - stops[n3 - 1][0]));
  return stops.at(-1)[1];
}, "ramp");
var smooth = /* @__PURE__ */ __name((from3, to, value) => {
  const t = Math.max(0, Math.min(1, (value - from3) / (to - from3)));
  return t * t * (3 - 2 * t);
}, "smooth");
var cratersOf = /* @__PURE__ */ __name((seed, many2, largest) => Array.from({ length: many2 }, (_, n3) => {
  const z = hash(n3, 1, 7, seed) * 2 - 1, turn = hash(n3, 2, 7, seed) * Math.PI * 2, r = Math.sqrt(1 - z * z);
  return { x: r * Math.cos(turn), y: z, z: r * Math.sin(turn), size: 0.018 + largest * hash(n3, 3, 7, seed) ** 5, fresh: hash(n3, 4, 7, seed) > 0.93 };
}), "cratersOf");
var cratered = /* @__PURE__ */ __name((craters, x, y, z) => {
  let light = 0;
  for (const one2 of craters) {
    const d = Math.sqrt((x - one2.x) ** 2 + (y - one2.y) ** 2 + (z - one2.z) ** 2) / one2.size;
    if (d > (one2.fresh ? 6 : 1.4)) continue;
    if (d < 0.82) light -= 0.16 * (1 - (d / 0.82) ** 4) + 0.03;
    else if (d < 1.4) light += 0.17 * (1 - Math.abs(d - 1) / 0.4);
    if (one2.fresh && d > 1) light += 0.09 * (1 - d / 6) * (0.6 + 0.4 * Math.sin(Math.atan2(y - one2.y, x - one2.x) * 9));
  }
  return light;
}, "cratered");
var MERCURY = cratersOf(3, 230, 0.2);
var CERES = cratersOf(11, 130, 0.22);
var MOON = cratersOf(5, 260, 0.13);
var CALLISTO = cratersOf(21, 200, 0.12);
var grey = /* @__PURE__ */ __name((base, light) => base.map((one2) => one2 * (1 + light)), "grey");
var banded = /* @__PURE__ */ __name((stops, { turb = 0.05, fine = 9, seed = 1, stretch = 2.4 } = {}) => (x, y, z, lat) => {
  const wave2 = cloudy(x * stretch, y * fine, z * stretch, seed) - 0.5, curl = cloudy(x * 6 + wave2 * 2, y * 22, z * 6 + wave2 * 2, seed + 9, 4) - 0.5;
  return grey(ramp(stops, (Math.sin(lat * Math.PI / 180) + 1) / 2 + wave2 * turb + curl * turb * 0.4), curl * 0.16);
}, "banded");
var JUPITER = banded([[0, [122, 98, 78]], [0.13, [168, 142, 116]], [0.22, [206, 188, 164]], [0.29, [178, 130, 94]], [0.34, [222, 206, 182]], [0.385, [212, 184, 150]], [0.41, [150, 92, 58]], [0.455, [172, 112, 74]], [0.475, [232, 220, 200]], [0.55, [238, 228, 210]], [0.575, [176, 112, 70]], [0.63, [150, 90, 56]], [0.66, [224, 206, 178]], [0.73, [196, 160, 122]], [0.8, [212, 194, 168]], [0.9, [158, 132, 108]], [1, [116, 94, 78]]], { turb: 0.055, fine: 12, seed: 40 });
var SATURN = banded([[0, [140, 122, 90]], [0.2, [196, 174, 130]], [0.35, [222, 200, 152]], [0.47, [236, 218, 172]], [0.55, [228, 206, 156]], [0.68, [210, 184, 134]], [0.82, [188, 164, 118]], [1, [128, 118, 96]]], { turb: 0.018, fine: 16, seed: 55, stretch: 1.2 });
var NEPTUNE = banded([[0, [28, 56, 128]], [0.3, [40, 84, 170]], [0.5, [58, 108, 196]], [0.7, [42, 86, 172]], [1, [26, 52, 122]]], { turb: 0.07, fine: 7, seed: 71 });
var SKINS = {
  mercury: /* @__PURE__ */ __name((x, y, z) => grey(mix([116, 106, 98], [164, 152, 138], cloudy(x * 2.2, y * 2.2, z * 2.2, 3)), cratered(MERCURY, x, y, z) * 1.15 + (cloudy(x * 14, y * 14, z * 14, 8, 3) - 0.5) * 0.26), "mercury"),
  // (The owner's golden Venus: brown ground, golden veins, torn golden cloud. Where its own maps are fetched it is drawn from those: public/venus/.)
  venus: /* @__PURE__ */ __name((x, y, z, lat) => {
    const bend2 = Math.abs(lat) / 60, w = cloudy(x * 1.6 + bend2, y * 3.4, z * 1.6 - bend2, 12), v = cloudy(x * 3 + w * 3, y * 9 + w * 1.6, z * 3, 17), vein = 1 - smooth(0, 0.045, Math.abs(cloudy(x * 2.2, y * 2.2, z * 2.2, 19) - 0.5)), ground = mix(mix([104, 58, 14], [152, 92, 26], cloudy(x * 6, y * 6, z * 6, 21)), [232, 170, 72], vein * 0.85);
    return mix(ground, [226, 186, 104], smooth(0.5, 0.64, v) * 0.85);
  }, "venus"),
  moon: /* @__PURE__ */ __name((x, y, z) => {
    const sea = smooth(0.5, 0.6, cloudy(x * 1.5 + 3.1, y * 1.5, z * 1.5 + 0.4, 23, 4));
    return grey(mix([176, 172, 164], [98, 98, 100], sea * 0.85), cratered(MOON, x, y, z) * (1 - sea * 0.4) + (cloudy(x * 12, y * 12, z * 12, 6, 3) - 0.5) * 0.22);
  }, "moon"),
  mars: /* @__PURE__ */ __name((x, y, z, lat) => {
    const dark = smooth(0.5, 0.66, cloudy(x * 1.9 + 5, y * 2.4, z * 1.9, 31)), dust = cloudy(x * 7, y * 7, z * 7, 33, 4), rgb = mix(mix([176, 88, 48], [208, 126, 78], dust), [92, 54, 40], dark * 0.78), ice = smooth(77, 82, lat + (dust - 0.5) * 9) + smooth(80, 85, -lat + (dust - 0.5) * 9);
    return mix(rgb, [240, 236, 230], ice);
  }, "mars"),
  ceres: /* @__PURE__ */ __name((x, y, z) => {
    const spot2 = Math.hypot(x - 0.62, y - 0.34, z - 0.71);
    return mix(grey([112, 108, 102], cratered(CERES, x, y, z) + (cloudy(x * 11, y * 11, z * 11, 4, 3) - 0.5) * 0.3), [250, 248, 240], spot2 < 0.06 ? 1 - spot2 / 0.06 : 0);
  }, "ceres"),
  jupiter: /* @__PURE__ */ __name((x, y, z, lat, lng) => {
    const rgb = JUPITER(x, y, z, lat, lng), dx = ((lng - 40 + 540) % 360 - 180) / 13, dy = (lat + 22) / 6.5, d = Math.hypot(dx, dy);
    return d < 1.35 ? mix(rgb, d < 1 ? mix([188, 84, 50], [206, 116, 78], (Math.sin(d * 9) + 1) / 2) : [236, 220, 196], d < 1 ? 0.92 : (1.35 - d) / 0.35) : rgb;
  }, "jupiter"),
  saturn: SATURN,
  uranus: /* @__PURE__ */ __name((x, y, z, lat) => {
    const w = cloudy(x * 1.4, y * 5, z * 1.4, 61, 3) - 0.5;
    return grey(mix([150, 206, 214], [196, 232, 234], smooth(-20, 80, lat)), w * 0.05);
  }, "uranus"),
  neptune: /* @__PURE__ */ __name((x, y, z, lat, lng) => {
    const rgb = NEPTUNE(x, y, z, lat, lng), dark = Math.hypot(((lng + 60 + 540) % 360 - 180) / 15, (lat + 21) / 7), streak = smooth(0.66, 0.76, cloudy(x * 2.6, y * 26, z * 2.6, 77, 3));
    return mix(mix(rgb, [20, 40, 98], dark < 1 ? 0.75 * (1 - dark ** 3) : 0), [222, 234, 248], streak * 0.55);
  }, "neptune"),
  pluto: /* @__PURE__ */ __name((x, y, z, lat, lng) => {
    const hx = ((lng - 0 + 540) % 360 - 180) / 34, hy = (lat - 12) / 30, heart = hx * hx + (hy - Math.abs(hx) * 0.55) ** 2 < 0.85, w = cloudy(x * 2.6, y * 2.6, z * 2.6, 81), rgb = mix([126, 88, 64], [206, 180, 150], smooth(0.36, 0.64, w));
    return heart ? mix(rgb, [244, 234, 216], 0.9) : mix(rgb, [66, 40, 32], smooth(0.56, 0.68, cloudy(x * 1.7 + 9, y * 3, z * 1.7, 84)) * smooth(26, 4, Math.abs(lat)));
  }, "pluto"),
  // The moons he can stand on, and one for each of the rest.
  callisto: /* @__PURE__ */ __name((x, y, z) => grey([104, 92, 80], cratered(CALLISTO, x, y, z) * 1.7 + (cloudy(x * 9, y * 9, z * 9, 14, 3) - 0.5) * 0.34), "callisto"),
  europa: /* @__PURE__ */ __name((x, y, z) => {
    const crack = Math.abs(cloudy(x * 2.6, y * 2.6, z * 2.6, 91, 4) - 0.5) < 0.012 || Math.abs(cloudy(x * 3.4 + 4, y * 3.4, z * 3.4, 95, 3) - 0.5) < 0.012;
    return mix([226, 214, 194], [156, 96, 62], crack ? 0.7 : (cloudy(x * 4, y * 4, z * 4, 97) - 0.5) * 0.7);
  }, "europa"),
  io: /* @__PURE__ */ __name((x, y, z) => ramp([[0, [110, 70, 40]], [0.36, [214, 160, 60]], [0.52, [240, 214, 110]], [0.7, [250, 240, 190]], [1, [226, 120, 50]]], cloudy(x * 3.4, y * 3.4, z * 3.4, 101)), "io"),
  ganymede: /* @__PURE__ */ __name((x, y, z) => grey(mix([150, 136, 120], [104, 92, 82], smooth(0.46, 0.56, cloudy(x * 2.4, y * 2.4, z * 2.4, 111, 4))), cratered(CERES, x, y, z) * 0.8), "ganymede"),
  titan: /* @__PURE__ */ __name((x, y, z, lat) => grey(mix([214, 150, 60], [236, 184, 96], smooth(-60, 60, lat)), (cloudy(x * 1.6, y * 4, z * 1.6, 121, 3) - 0.5) * 0.12), "titan"),
  ice: /* @__PURE__ */ __name((x, y, z) => grey([206, 208, 212], cratered(CERES, x, y, z) * 0.7 + (cloudy(x * 6, y * 6, z * 6, 131, 3) - 0.5) * 0.2), "ice"),
  triton: /* @__PURE__ */ __name((x, y, z, lat) => grey(mix([214, 200, 192], [236, 214, 200], smooth(10, -40, lat)), (cloudy(x * 9, y * 9, z * 9, 141, 3) - 0.5) * 0.3), "triton")
};
var SPARKS = Object.freeze({ thunder: Object.freeze({ bolt: [0.62, 0.9, 1], fine: 1, heart: [18, 44], veils: 0 }), wraith: Object.freeze({ bolt: [0.74, 0.66, 1], fine: 1.5, heart: null, veils: 1 }) });
var SKIN_KEYS = Object.freeze(["earth", ...Object.keys(SKINS)]);
var AIR = Object.freeze({ earth: [126, 182, 246], venus: [250, 228, 180], mars: [226, 164, 124], jupiter: [230, 210, 184], saturn: [240, 224, 186], uranus: [206, 240, 244], neptune: [110, 160, 240], titan: [250, 190, 100], pluto: [150, 180, 220] });
var LEAN = Object.freeze({ mercury: 0, venus: 3, earth: -23, moon: -6, mars: -25, ceres: -4, jupiter: -3, saturn: -27, uranus: -98, neptune: -28, pluto: -58 });
var TURNS = Object.freeze({ mercury: 0.25, venus: -0.2, earth: 1, moon: 0.25, mars: 1, ceres: 1.4, jupiter: 1.8, saturn: 1.7, uranus: -1.3, neptune: 1.3, pluto: -0.3 });

// src/Game/Space/world/windsGl.js
var COMES = 40;
var row2 = /* @__PURE__ */ __name((all) => Object.freeze(all), "row");
var PICTURED = Object.freeze({
  edges: row2([-54, -40, -25, -7, 17, 36, 45, 56]),
  paces: row2([24e-4, -7e-3, 9e-3, -0.0104, 0.017, -9e-3, 0.0104, -52e-4, 28e-4]),
  starts: row2(Array(9).fill(0)),
  // Each eye: where it is, how wide and how tall; and how fast it turns, the way storms do on that side of its middle line.
  eyes: row2([[-95.6, -32.6, 9.2, 6.2], [-11.2, -30.4, 8, 5], [34.9, -33, 10, 6.2], [102.4, -34.4, 9, 5.5], [177.7, -33.3, 8.4, 6], [-33.7, -29.3, 3.4, 2.8], [166.5, -2.9, 4.8, 2.5], [159.8, -18.5, 5.4, 2.4]]),
  turns: row2([0.07, 0.085, 0.06, 0.075, 0.07, 0.12, 0.11, 0.1])
});
var BAKED = Object.freeze({ edges: row2([-58, -44, -27, -9, 8, 24, 41, 57]), eyes: row2([[-110, -35, 9.5, 6], [10, -35.5, 7.5, 5], [120, -34.5, 5.5, 4], [-40, -18, 7, 4.5], [80, 16, 5, 3.4], [-150, 16.5, 4, 2.8], [-70, 33, 4.6, 3.2], [150, 49, 6.5, 4.2]]), turns: row2([0.06, 0.07, 0.09, 0.075, -0.09, -0.1, -0.09, -0.065]) });
var WINDS = `
  uniform float edges[8], paces[9], starts[9], turns[8], dyed, mirror; uniform vec4 eyes[8]; uniform sampler2D belts; uniform highp int stays;
  vec3 cloudAt(sampler2D skin, vec2 at, vec2 dx, vec2 dy) {
    vec4 c = textureGrad(skin, vec2(at.x / 360. + .5, .5 - at.y * mirror / 180.), dx, dy); if (dyed <= 0.) return c.rgb;
    // (How far it has come is softened, so that it goes over from one belt to the next like cloud; its threads stay fine.)
    c.r = mix(c.r, textureGrad(skin, vec2(at.x / 360. + .5, .5 - at.y * mirror / 180.), max(abs(dx), vec2(.0045, 0.)), max(abs(dy), vec2(0., .0045))).r, .7);
    float thread = (c.g - .5) * 1.6, from = at.y + ((c.r - .5) * ${COMES}. * mirror + thread * 1.6) * dyed;
    return textureLod(belts, vec2(.5, from / 180. + .5), max(0., log2(max(abs(dx.y), abs(dy.y)) * 1024.))).rgb * (1. + thread * .5 * min(1., dyed));
  }
  vec3 bandAt(sampler2D skin, float lng, float lat, int band, vec2 stir, vec2 dx, vec2 dy, float t) {
    vec2 at = vec2(lng - degrees(paces[band] * t + starts[band]), lat); vec3 c = cloudAt(skin, at + stir, dx, dy); at.x = mod(at.x + 180., 360.) - 180.;
    for (int n = 0; n < 8 + stays; n++) { vec4 eye = eyes[n]; vec2 d = vec2((mod(at.x - eye.x + 180., 360.) - 180.) * cos(radians(eye.y)), at.y - eye.y) / eye.zw; float r = length(d); if (r > 1.) continue;
      float a = -turns[n] * t, co = cos(a), si = sin(a); vec2 e = vec2(d.x * co - d.y * si, d.x * si + d.y * co) * eye.zw; c = mix(c, cloudAt(skin, eye.xy + vec2(e.x / cos(radians(eye.y)), e.y) + stir * r, dx, dy), smoothstep(1., .62, r)); }
    return c;
  }
  vec3 winds(sampler2D skin, float la, float lo, vec2 dx, vec2 dy, vec3 q, float t) {
    float lat = degrees(la), lng = degrees(lo), is[3]; for (int k = 0; k < 3 + stays; k++) is[k] = cloudy(k == 0 ? q * vec3(7.) + vec3(0., 0., t * .006) : k == 1 ? q * 9. + vec3(t * .021, 4., 0.) : q * 9. + vec3(9., t * .021, 2.), k == 0 ? 4 : 3) - .5;
    float torn = is[0] * 7.; vec2 stir = vec2(is[1], is[2]) * vec2(1.5 / max(.2, cos(la)), .8);
    int n = 0; float to = 1e3, side = 0.; for (int k = 0; k < 8 + stays; k++) { float d = lat + torn - edges[k]; if (d > 0.) n = k + 1; if (abs(d) < abs(to)) { to = d; side = float(k); } }
    vec3 c = vec3(0.); float much = .5 * smoothstep(1.5, 0., abs(to));
    for (int k = 0; k < 2 + stays; k++) { if (k > 0 && much <= .002) break; vec3 one = bandAt(skin, lng, lat, k == 0 ? n : int(side) + (to > 0. ? 0 : 1), stir, dx, dy, t); c = k == 0 ? one : mix(c, one, much); }
    return c;
  }
  #ifdef LIGHTNING
  // The lightning in the clouds of some giants (globes.js sparksOf), by day and by night: a net of thin bolts with their own light round them, which wanders slowly. Whole parts of it brighten and fade over some seconds, so that nothing flashes.
  // bolt: its colour, black for a giant without any; fine: how fine the net is; heart: where all of it comes from, and w is 1 where there is such a place; veils: how much of its light is slow glowing cloud and not bolts. foot: how much of the ball a dot of the picture covers.
  uniform vec3 bolt; uniform float fine, veils; uniform vec4 heart;
  // (A bolt runs where two noises are alike. How steeply they part there says how far off it is, so that it is as thin everywhere; and it is there only for a part of its way, so that it forks and ends and doesn't close into a ring.)
  const float BENT[6] = float[6](4., 11., 19., 23., 37., 41.);
  vec3 bends(vec3 p) { float by[6]; for (int k = 0; k < 6 + stays; k++) by[k] = cloudy(p * (k < 3 ? 1.7 : 9.) + BENT[k], k < 3 ? 2 : 3) - .5; return p + vec3(by[0], by[1], by[2]) * .7 + vec3(by[3], by[4], by[5]) * .16; }
  float bolts(vec3 p, float t, float thin, float foot, float scale) {
    float there = smoothstep(.40, .60, cloudy(p * 1.25 + vec3(51., t * .02, 0.), 3)); if (there <= 0.) return 0.;
    // (First where he looks and three steps beside it. What is bent is drawn out wide in some places, and a bolt there would be a white blot. So near one, how steeply they part is felt out once more along the ball itself, bending and all. Only for the bolt: its glow goes by the first, or it would go out in dots beside it.)
    vec3 up = normalize(p), a = normalize(cross(up, vec3(.31, .2, .93))) * .05, b = cross(up, a); float is[4], beside[3], way = 0., steep = 0., off = 0., glow = 0., w = 0., much = 0.; bool near = false;
    for (int m = 0; m < 3 + stays; m++) {
      vec3 at = bends(m == 0 ? p : m == 1 ? p + a : p + b) + vec3(0., 0., t * .010); for (int k = 0; k < 4 + stays; k++) { if (m > 0 && k > 0) break; is[k] = cloudy(at + (k == 0 ? vec3(0.) : k == 1 ? vec3(.04, 0., 0.) : k == 2 ? vec3(0., .04, 0.) : vec3(0., 0., .04)), 2) - .5; }
      if (m > 0) { beside[m] = is[0]; continue; }
      way = is[0]; steep = length(vec3(is[1], is[2], is[3]) - way) / .04; off = abs(way) / max(steep, .25); glow = .15 * exp(-off / (thin * 6.)); w = max(thin * (.25 + .75 * there), foot * scale * .9); much = thin / w; near = off < w * 2.5; if (!near) break;
    }
    if (near) { float own = length(vec2(beside[1], beside[2]) - way) / .05; w = max(w * clamp(own / .9, .22, 1.), foot * scale * .9); much *= smoothstep(.08, .65, own); off = abs(way) / max(min(steep, own), .10); }
    return smoothstep(.22, .70, steep) * there * (much * exp(-off * off / (w * w)) + glow);
  }
  vec3 sparks(vec3 q, float t, float foot) {
    if (bolt.b <= 0.) return vec3(0.); vec3 p = q * 2.9 * fine; float near = 0., rays = 0., by = 2.9 * fine;
    if (heart.w > .5) { float d = distance(q, heart.xyz); near = exp(-d * d / .16); vec3 way = normalize(q - heart.xyz + 1e-5) * 3.4; float two[2]; for (int k = 0; k < 2 + stays; k++) two[k] = cloudy(q * 13. + float(k) * 7., 3); float ray = pow(1. - abs(2. * cloudy(way + (vec3(two[0], two[1], 0.) - .5) * 1.6 + vec3(0., 0., t * .03), 2) - 1.), 10.); rays = exp(-d * d / .00025) * 1.8 + exp(-d / .035) * .7 + ray * exp(-d / .19) * 1.4; }
    float up[3]; for (int k = 0; k < 3 + stays; k++) up[k] = cloudy(k == 0 ? q * 2.1 * fine + vec3(t * .05, 3., -t * .035) : k == 1 ? q * 3.3 * fine + vec3(9., t * .06, t * .03) : q * 2.6 * fine + vec3(t * .04, 27., t * .05), 3); float awake = smoothstep(.36, .64, up[0]), some = smoothstep(.40, .64, up[1]), other = smoothstep(.40, .64, up[2]);
    float net_[3]; for (int k = 0; k < 3 + stays; k++) { net_[k] = 0.; if (k == 2 && foot * fine > .006) break; net_[k] = bolts(k == 0 ? p : k == 1 ? p * 1.6 + 31. : p * 3.4 + 57., t * (k == 0 ? 1. : k == 1 ? 1.4 : 2.), k == 0 ? .030 : k == 1 ? .026 : .034, foot, by * (k == 0 ? 1. : k == 1 ? 1.6 : 3.4)); }
    float a = net_[0] * (.25 + 1.1 * awake + .9 * near), b = net_[1] * (.18 + .9 * other + .7 * near), c = .6 * net_[2] * (.12 + .8 * some + near), net = (a + b + c) * (1. - .45 * veils);
    vec3 seen = bolt * bolt * net + (bolt * .5 + .5) * (min(net * net, 1.5) * .6 + rays);
    if (veils > 0.) { vec3 r = q * vec3(1.7, 1.7, 2.6), bend = vec3(0.); float is[5]; for (int k = 0; k < 5 + stays; k++) { if (k == 3) bend = vec3(is[0], is[1], is[2]) - .5; is[k] = cloudy(k == 0 ? r + vec3(t * .012, 0., 5.) : k == 1 ? r + vec3(7., t * .010, 0.) : k == 2 ? r + vec3(0., 13., -t * .011) : k == 3 ? r * 1.3 + bend * 3.2 : r * 2.4 + bend * 4.6 + 21., k < 3 ? 4 : 5); }
      float e = 1. - abs(2. * is[3] - 1.), f = 1. - abs(2. * is[4] - 1.), glow = (.25 + .75 * awake) * (pow(e, 9.) * .75 + pow(f, 14.) * .5 + pow(e, 3.) * .10);
      seen += veils * (mix(bolt * bolt, vec3(.52, .62, 1.), some) * glow + vec3(.95, .9, 1.) * min(a * b * 3., 1.5)); }
    return seen;
  }
  #endif`;

// src/Game/Space/world/worldMaps.js
var LOWEST = -8e3;
var STEP = 8;
var heightAt = /* @__PURE__ */ __name((red, green) => LOWEST + STEP * (red * 16 + green / 17), "heightAt");
var SKIN_FOR = Object.freeze({ jupiter: "callisto", saturn: "titan", uranus: "ice", neptune: "triton" });
var BASE = define_import_meta_env_default?.BASE_URL || "/";
var FILES = Object.freeze({
  mars: ["mars/heights.webp", "mars/rivers.webp", "mars/clouds.webp", "mars/mars.jpg"],
  moon: ["moon/heights.webp", "moon/rivers.webp", "moon/clouds.webp", "moon/moon.jpg"],
  venus: ["venus/heights.webp", "venus/rivers.webp", "venus/clouds.webp", "venus/base.webp"],
  [NOVA]: ["nova/heights.webp", "nova/rivers.webp", "nova/clouds.webp", "nova/base.webp"]
});
var CLOUDED = Object.freeze({ jupiter: "space/giants/jupiter.webp", saturn: "space/giants/saturn.webp", violet: "space/giants/violet.webp" });
var DYES = Object.freeze({ silver: [[10, 17, 23], [27, 41, 51], [74, 92, 105], [150, 168, 180], [214, 226, 234]], slate: [[6, 11, 20], [18, 31, 50], [44, 66, 92], [96, 126, 156], [176, 204, 226]], cream: [[34, 26, 24], [74, 58, 52], [138, 114, 102], [204, 178, 160], [240, 224, 210]], patina: [[22, 13, 8], [82, 50, 32], [118, 106, 84], [142, 166, 146], [214, 226, 210]] });

// src/Game/Space/open/sulphur.js
var clamp = /* @__PURE__ */ __name((v, low, high) => v < low ? low : v > high ? high : v, "clamp");
var mix2 = /* @__PURE__ */ __name((a, b, t) => a + (b - a) * t, "mix");
var smooth2 = /* @__PURE__ */ __name((from3, to, v) => {
  const t = clamp((v - from3) / (to - from3), 0, 1);
  return t * t * (3 - 2 * t);
}, "smooth");
var mixed = /* @__PURE__ */ __name((x, y, z) => {
  let n3 = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2246822519) | 0;
  n3 = Math.imul(n3 ^ n3 >>> 13, 1274126177);
  return ((n3 ^ n3 >>> 16) >>> 0) / 4294967296;
}, "mixed");
var APART = 3800;
var BLOCKS = 15e3;
var FAR_OFF = 900;
var SHORE = 72;
var SHOULDER = 50;
var LAKES = 0.66;
var PEAKS = 0.5;
var CLOSE = 1500;
var kept = /* @__PURE__ */ __name((most) => {
  let all = /* @__PURE__ */ new Map();
  return { of(i, j, k, make) {
    const key = `${i},${j},${k}`;
    let one2 = all.get(key);
    if (one2 === void 0) {
      if (all.size > most) all = /* @__PURE__ */ new Map();
      one2 = make(i, j, k);
      all.set(key, one2);
    }
    return one2;
  }, clear() {
    all.clear();
  } };
}, "kept");
var spotOf2 = /* @__PURE__ */ __name((i, j, k, apart, share, R) => {
  if (mixed(i, j, k) > share) return null;
  const x = (i + 0.15 + 0.7 * mixed(i + 57, j, k)) * apart, y = (j + 0.15 + 0.7 * mixed(i, j + 57, k)) * apart, z = (k + 0.15 + 0.7 * mixed(i, j, k + 57)) * apart, l = Math.hypot(x, y, z);
  if (Math.abs(l - R) > apart * 0.5) return null;
  const ux = x / l, uy = y / l, uz = z / l, turn = mixed(i + 9, j + 9, k) * 6.2832;
  let ax = Math.abs(uy) < 0.8 ? uz : 0, ay = Math.abs(uy) < 0.8 ? 0 : -uz, az = Math.abs(uy) < 0.8 ? -ux : uy;
  const m = Math.hypot(ax, ay, az);
  ax /= m;
  ay /= m;
  az /= m;
  const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax, c = Math.cos(turn), s = Math.sin(turn);
  return { x: ux * R, y: uy * R, z: uz * R, luck: mixed(i + 3, j, k + 3), more: mixed(i, j + 3, k + 3), own: mixed(i + 31, j + 31, k + 31), ax: ax * c + bx * s, ay: ay * c + by * s, az: az * c + bz * s, bx: bx * c - ax * s, by: by * c - ay * s, bz: bz * c - az * s };
}, "spotOf");
var rimOf = /* @__PURE__ */ __name((one2, w) => one2.size * (1 + 0.17 * Math.sin(2 * w + one2.own * 6) + 0.09 * Math.sin(3 * w + one2.luck * 9)), "rimOf");
var createSulphur = /* @__PURE__ */ __name(({ ripple: ripple2, radius, levelOf }) => {
  const lakes = kept(4e3), peaks = kept(4e3), firsts = kept(8e3), it10 = { high: 0, off: FAR_OFF, flow: 0 }, first = /* @__PURE__ */ __name((i, j, k) => firsts.of(i, j, k, (a, b, c) => spotOf2(a, b, c, APART, LAKES, radius)), "first");
  const lake = /* @__PURE__ */ __name((i, j, k) => lakes.of(i, j, k, () => {
    const one2 = first(i, j, k);
    if (!one2) return null;
    for (let c = -1; c <= 1; c += 1) for (let b = -1; b <= 1; b += 1) for (let a = -1; a <= 1; a += 1) {
      if (!a && !b && !c) continue;
      const its2 = first(i + a, j + b, k + c);
      if (its2 && its2.own > one2.own && Math.hypot(its2.x - one2.x, its2.y - one2.y, its2.z - one2.z) < CLOSE) return null;
    }
    const size = 130 + 210 * one2.luck * one2.luck + 60 * one2.more;
    let level = 0;
    for (let n3 = 0; n3 < 6; n3 += 1) {
      const w = n3 * Math.PI / 3, c = Math.cos(w) * size, s = Math.sin(w) * size;
      level += levelOf(one2.x + one2.ax * c + one2.bx * s, one2.y + one2.ay * c + one2.by * s, one2.z + one2.az * c + one2.bz * s) / 6;
    }
    const turn = one2.more * 6.2832, shoulder = [Math.cos(turn) / (0.62 + 0.38 * one2.own) * (size + 130), Math.sin(turn) * (size + 130)];
    return {
      ...one2,
      size,
      level,
      /** Where its shoulder stands highest. */
      from: [0, 1, 2].map((n3) => [one2.x, one2.y, one2.z][n3] + [one2.ax, one2.ay, one2.az][n3] * shoulder[0] + [one2.bx, one2.by, one2.bz][n3] * shoulder[1]),
      deep: 44 + 58 * one2.more,
      long: 0.62 + 0.38 * one2.own
    };
  }), "lake");
  const at = /* @__PURE__ */ __name((X, Y, Z, land, little, much, fine) => {
    it10.off = FAR_OFF;
    it10.flow = 0;
    let high = land;
    if (much <= 0) {
      it10.high = land + little;
      return it10;
    }
    {
      const i2 = Math.floor(X / BLOCKS), j2 = Math.floor(Y / BLOCKS), k2 = Math.floor(Z / BLOCKS);
      let up = 0;
      for (let c = -1; c <= 1; c += 1) for (let b = -1; b <= 1; b += 1) for (let a = -1; a <= 1; a += 1) {
        const one2 = peaks.of(i2 + a, j2 + b, k2 + c, (p2, q2, r) => spotOf2(p2, q2, r, BLOCKS, PEAKS, radius));
        if (!one2) continue;
        const dx = X - one2.x, dy = Y - one2.y, dz = Z - one2.z;
        if (dx * dx + dy * dy + dz * dz > 5e7) continue;
        const wide2 = 1100 + 1300 * one2.luck, long2 = wide2 * (1.3 + 0.7 * one2.more), tall = 700 + 1300 * one2.luck * (0.5 + 0.5 * one2.own), bend2 = /* @__PURE__ */ __name((n3) => wide2 * 0.3 * (ripple2(X / (wide2 * 0.7) + n3, Y / (wide2 * 0.7), Z / (wide2 * 0.7)) + 0.5 * ripple2(X / (wide2 * 0.24), Y / (wide2 * 0.24) + n3, Z / (wide2 * 0.24))), "bend"), p = dx * one2.ax + dy * one2.ay + dz * one2.az + bend2(3), q = dx * one2.bx + dy * one2.by + dz * one2.bz + bend2(11);
        const h = Math.min((p + wide2) / (wide2 * 1.55), (wide2 * 0.62 - p) / (wide2 * 0.42), (long2 - Math.abs(q)) / (long2 * 0.62));
        if (h > 0) up = Math.max(up, tall * Math.min(1, h));
      }
      if (up > 0) {
        let torn = 0;
        for (const [far, one2] of [[820, 430], [330, 240], [142, 125], [61, 58], [24, 22]]) if (far > fine * 1.2) torn += (Math.abs(ripple2(X / far + 3, Y / far, Z / far + 7)) * 2 - 0.3) * one2;
        high += Math.max(0, up + torn * smooth2(0, 420, up)) * much;
      }
    }
    const i = Math.floor(X / APART), j = Math.floor(Y / APART), k = Math.floor(Z / APART);
    let best = null, near = 1e9, turn = 0, out = 0;
    for (let c = -1; c <= 1; c += 1) for (let b = -1; b <= 1; b += 1) for (let a = -1; a <= 1; a += 1) {
      const one2 = lake(i + a, j + b, k + c);
      if (!one2) continue;
      const dx = X - one2.x, dy = Y - one2.y, dz = Z - one2.z;
      if (dx * dx + dy * dy + dz * dz > 26e5) continue;
      const p = (dx * one2.ax + dy * one2.ay + dz * one2.az) * one2.long, q = dx * one2.bx + dy * one2.by + dz * one2.bz, w = Math.atan2(q, p), l = Math.hypot(p, q), off = l - rimOf(one2, w);
      if (off < near) {
        near = off;
        best = one2;
        turn = w;
        out = l;
      }
    }
    if (best && near < FAR_OFF) {
      let off = near + 40 * ripple2(X / 70, Y / 70, Z / 70) + (fine < 13 ? 15 * ripple2(X / 19, Y / 19, Z / 19) : 0) + (fine < 4 ? 5 * ripple2(X / 6, Y / 6, Z / 6) : 0);
      off = Math.min(FAR_OFF, off + (1 - much) * 700);
      const side = smooth2(0.15, 0.95, Math.cos(turn - best.more * 6.2832));
      high = mix2(high, best.level + little * 0.6, (1 - smooth2(60, 760, off)) * much) + 5 * smooth2(110, 6, off) * smooth2(-4, 10, off) * much + (off > 0 ? SHOULDER * Math.exp(-(((off - 150) / 125) ** 2)) * side * smooth2(0, 70, off) * much : 0);
      if (off > -20 && off < 640) {
        const bent2 = 0.6 * ripple2(X / 90 + 5, Y / 90, Z / 90), v = 0.5 + 0.62 * ripple2(Math.cos(turn) * 3.1 + bent2 + best.own * 40, Math.sin(turn) * 3.1 + bent2, out / 520) + 0.3 * ripple2(Math.cos(turn) * 7.3 + bent2 * 2, Math.sin(turn) * 7.3 + best.luck * 40, out / 240 + bent2), flow = smooth2(0.565, 0.6, v - 0.12 * smooth2(120, 600, off) - 0.5 * side - 0.35 * (1 - much)) * smooth2(-20, 0, off);
        if (flow > 0) {
          it10.flow = flow;
          high += flow * (2.1 + 1.6 * (fine < 6 ? ripple2(X / 9, Y / 9, Z / 9) : 0) + (fine < 2.2 ? 1.7 * Math.abs(ripple2(X / 3.1 + bent2, Y / 3.1, Z / 3.1)) : 0));
        }
      }
      if (off < 6) {
        const wall = 0.52 * smooth2(6, -26, off) + 0.48 * smooth2(-44, -SHORE - Math.min(40, fine), off), between = 1 - Math.abs(wall * 2 - 1);
        high = mix2(high, best.level - best.deep, wall) + between * ((fine < 5 ? (Math.abs(ripple2(X / 7, Y / 7, Z / 7)) - 0.2) * 7 : 0) + (fine < 1.8 ? ripple2(X / 2.3, Y / 2.3, Z / 2.3) * 2.2 : 0));
        little = little * (1 - wall);
      }
      it10.off = off;
      high += little * 0.4;
    } else high += little;
    it10.high = high;
    return it10;
  }, "at");
  return {
    at,
    lake,
    /** All the lakes within `far` metres of a place: [{ x, y, z, size, level, deep }]. */
    round(X, Y, Z, far) {
      const got2 = [], n3 = Math.ceil(far / APART) + 1, i = Math.floor(X / APART), j = Math.floor(Y / APART), k = Math.floor(Z / APART);
      for (let c = -n3; c <= n3; c += 1) for (let b = -n3; b <= n3; b += 1) for (let a = -n3; a <= n3; a += 1) {
        const one2 = lake(i + a, j + b, k + c);
        if (one2 && Math.hypot(one2.x - X, one2.y - Y, one2.z - Z) < far) got2.push(one2);
      }
      return got2;
    }
  };
}, "createSulphur");
var PLATES = `uint sown_(ivec2 p,int more_){uvec2 u=uvec2(p);uint n=u.x*374761393u+u.y*668265263u+uint(more_)*2246822519u;n=(n^(n>>13))*1274126177u;return n^(n>>16);}
vec4 plate_(vec2 at,float far,int more_){int many=int(10000./far+.5);vec2 p=at/far,f=fract(p);ivec2 i=ivec2(floor(p));float a=9.,b=9.;uint own=0u;vec2 da=vec2(0.),db=da;for(int n=0;n<9;n++){ivec2 o=ivec2(n%3,n/3)-1,c=((i+o)%many+many)%many;uint h=sown_(c,more_);vec2 to_=f-vec2(o)-.12-.76*vec2(float(h&2047u),float((h>>11)&2047u))/2047.;float d=length(to_);if(d<a){b=a;db=da;a=d;da=to_/max(d,1e-4);own=h;}else if(d<b){b=d;db=to_/max(d,1e-4);}}return vec4((b-a)*far*.5,float((own>>22)&1023u)/1023.,(db-da)*.5);}
// How it leans beside an edge so many metres high and so wide, told by how far off the edge is.
vec2 edge_(vec4 p,float high,float wide){float t=clamp(p.x/wide,0.,1.);return p.zw*high/wide*6.*t*(1.-t);}`;
var SULPHUR_HEAD = `vec2 own_lean=vec2(0.);${PLATES}`;
var SULPHUR = `{float o_=vOwn.x,px=max(max(length(gx),length(gy)),1e-4),up_=smoothstep(900.,5200.,off),dim_=dot(vHue,vec3(.35,.5,.15));
  vec4 net0=texture2D(grain,vec2(dot(g,vec2(.0002,.0001)),dot(g,vec2(-.0001,.0002)))+.35),net1=texture2D(grain,g*.0007+.3),net2=texture2D(grain,vec2(dot(g,vec2(.0016,.0011)),dot(g,vec2(-.0011,.0016)))),net3=texture2D(grain,g*.0073+.6);
  float a_=net3.r*.55+wide.g*.45,b_=mid.g*.6+net3.b*.4,f_=mix(.5,tiny.r*.6+fine.r*.4,some),flow_=max(vOwn.y,smoothstep(.085,.045,dim_)*(1.-smoothstep(.0,.02,-o_)));
  // The plains: sulphur, ochre and olive in fields, frost on what lies level, and here and there rust.
  vec3 its=mix(vec3(.98,.68,.13),vec3(.80,.38,.055),smoothstep(.40,.62,a_+.25*(b_-.5)));its=mix(its,vec3(.72,.58,.17),.40*smoothstep(.48,.62,net2.b*.6+mid.b*.4));
  float cold_=smoothstep(.45,.57,net0.g*.45+net1.g*.25+net2.g*.18+wide.r*.12);its=mix(its,vec3(1.,.86,.44),.62*cold_);its=mix(its,vec3(.56,.21,.05),.70*smoothstep(.53,.61,net0.b*.42+net1.b*.28+net2.r*.22+mid.r*.08));
  float lies_=smoothstep(.42,.60,fine.b*.55+mid.r*.45),frost_=smoothstep(.44,.66,b_*.5+f_*.3+lies_*.2);its=mix(its,vec3(1.,.86,.42),frost_*.46*smoothstep(.16,.03,steep));
  // What the picture from space has there.
  vec3 told_=vHue/max(.02,dim_)*mix(dim_,.55,.6);told_=max(vec3(0.),mix(vec3(dot(told_,vec3(.35,.5,.15))),told_,1.35));its=mix(its,told_*(.72+.36*b_+.24*a_),.25+.20*up_);
  // Round a lake it has been cooked: a red ring, then orange, then as it was; and new frost over that.
  float cook_=exp(-max(o_,0.)/95.)*(.5+1.*b_)*step(o_,880.);its=mix(its,mix(vec3(.84,.38,.06),vec3(.62,.17,.04),smoothstep(.36,.85,cook_)),clamp(cook_*1.2,0.,.92)*(.72+.45*f_));its=mix(its,vec3(1.,.90,.60),.5*smoothstep(.50,.66,fine.g*.6+mid.b*.4)*smoothstep(15.,90.,o_)*smoothstep(260.,120.,o_)*smoothstep(.10,.02,steep));
  // Cliffs show what lies under it, in layers.
  float wall_=smoothstep(.10,.30,steep+.10*(mid.r-.5)),lay_=texture2D(grain,vec2(vAt.y*.021+.05*net3.r,dot(g,vec2(.0004,.0003)))).r*.65+texture2D(grain,vec2(vAt.y*.11,dot(g,vec2(.003,.002)))).g*.35;vec3 cliff_=mix(vec3(.20,.14,.09),vec3(.74,.53,.24),smoothstep(.40,.60,mix(lay_,.5+.6*(mid.r-.5),smoothstep(1.5,9.,px))))*(.70+.6*mix(layers(vAt,mid.r),.5,smoothstep(1.5,9.,px)));its=mix(its,cliff_*mix(.8,1.25,fine.r),wall_*.92);
  // (A mountain is of older stuff: brown rock, with frost and sulphur on whatever of it lies flat enough.)
  float old_=smoothstep(500.,880.,o_),big_=smoothstep(1.5,7.,px);its=mix(its,mix(vec3(.24,.155,.085),vec3(.50,.33,.15),smoothstep(.40,.60,net3.g*.4+mix(mid.b,wide.b,big_)*.6)),old_*wall_*.75);its=mix(its,vec3(1.,.90,.60),old_*wall_*(.55-.35*big_)*smoothstep(.46,.64,mix(mid.g*.45+fine.r*.3+net3.r*.25,wide.g*.5+net2.g*.25+net3.r*.25,big_)+.25*(.30-steep)));
  // Black rock that ran over and froze.
  vec4 rope1=texture2D(grain,vec2(dot(g,vec2(.09,.03)),dot(g,vec2(-.23,.69)))+.6*fine.rg),rope2=texture2D(grain,g*.41+.2);float ropes=mix(.5,abs(rope1.r-.5)*2.6+.35*rope2.g,smoothstep(1.2,.2,px));
  its=mix(its,mix(vec3(.022,.019,.018),vec3(.155,.128,.102),clamp(ropes*.75+.5*(b_-.4)+.25*(f_-.5),0.,1.)),flow_*(1.-.45*smoothstep(.54,.62,mid.r*.5+rope2.b*.3+wide.g*.2)*(1.-wall_)));
  own_lean=flow_*((rope1.ba-.5)*1.7+(rope2.ba-.5)*1.3)*smoothstep(1.2,.2,px);
  // The crust, up close: plates a step or two wide, sunk edges stained red, a rim of frost on them, and drifts that have covered some.
  float crust_=smoothstep(260.,40.,off)*(1.-flow_)*(1.-wall_)*step(0.,o_);if(crust_>.0){vec2 bent=g+.55*(vec2(fine.r,fine.g)-.5)+.22*(tiny.rg-.5);vec4 p1=plate_(bent,2.,3);float w1=max(px*1.2,.012),drift_=smoothstep(.50,.62,fine.b*.4+mid.g*.6),on_=crust_*(1.-drift_);
    its*=mix(1.,.78+.40*p1.y,on_);its=mix(its,vec3(.42,.20,.05),on_*.55*smoothstep(.05+w1,.008,p1.x));its=mix(its,vec3(1.,.90,.56),on_*.42*smoothstep(.05,.13,p1.x)*smoothstep(.30,.14,p1.x));own_lean+=on_*edge_(p1,.045,.09+w1*2.);}
  // (Larger ones, from a little higher up.)
  {float on_=smoothstep(2600.,700.,off)*(1.-flow_)*(1.-wall_)*step(0.,o_)*smoothstep(.40,.52,net3.g*.6+mid.b*.4);if(on_>0.){vec4 p2=plate_(g+7.*(mid.rg-.5)+1.6*(fine.rg-.5)+.3*(tiny.rg-.5)*some,8.,5);float w2=max(px*1.1,.03),gape_=smoothstep(.30,.62,fine.g*.5+mid.r*.5);its*=mix(1.,.86+.26*p2.y,on_);its=mix(its,its*vec3(.80,.60,.38),on_*.7*smoothstep(.9,.1,p2.x)*smoothstep(2.,.4,px));its=mix(its,vec3(.055,.032,.018),on_*(.35+.65*gape_)*smoothstep(.05+.13*gape_+w2,.02+.05*gape_,p2.x)*min(1.,.16/w2));own_lean+=on_*edge_(p2,.20,.55+w2*2.);}}
  its*=mix(1.,grit.z,.30*(1.-wall_))*(.88+.24*f_);rough_=1.;
  // A lake: black crust adrift, fire where its pieces part and all along the shore. (From high up only the wide cracks are left, and their light runs together.)
  float in_=smoothstep(-${(SHORE - 6).toFixed(1)},-${(SHORE + 2).toFixed(1)},o_),lake_=smoothstep(-20.,-60.,o_);if(o_<-20.){vec2 q=g+30.*(mid.rg-.5)+7.*(fine.rg-.5)+.02*seconds;vec4 c1=plate_(q,50.,7),c2=plate_(q+3.,10.,9);float ww=max(px*.7,.05),open_=smoothstep(.42,.60,net3.r*.6+mid.b*.4),wide_=.25+1.3*open_*mid.g;
    float heat=(.45+.95*open_)*exp(-c1.x/(wide_+ww*.8))*min(1.,2.5*wide_/ww)+(.12+.42*c1.y*open_)*exp(-c2.x/(.14+ww*.5))*(.14/(.14+ww*.25)+.2)+.16*smoothstep(.72,.95,c1.y)*fine.g,bank_=exp(-max(0.,-${(SHORE + 2).toFixed(1)}-o_)/(2.4+ww*.5))*(.5+1.*fine.b)*min(1.,5./ww);
    heat=max(heat,bank_*1.3)*in_*(.92+.08*sin(seconds*.7+c1.y*30.));its=mix(its,mix(vec3(.020),vec3(.068,.060,.056),f_*.7+.35*c1.y),in_);own_lean=mix(own_lean,edge_(c1,.5,1.4+ww*2.)+edge_(c2,.16,.6+ww*2.),in_);
    glow_+=heat*heat*mix(vec3(2.6,.30,.02),vec3(6.5,2.5,.42),smoothstep(.35,1.15,heat));glow_+=its*vec3(5.2,1.15,.14)*exp(-max(0.,o_+${SHORE}.)/30.)*(1.-in_)*lake_;}
  c=its;bare*=wall_;
  flat_=mix(mix(.45,1.1,max(wall_,flow_)),.35,lake_*(1.-wall_));}`;

// src/Game/Space/open/brine.js
var clamp2 = /* @__PURE__ */ __name((v, low, high) => v < low ? low : v > high ? high : v, "clamp");
var mix3 = /* @__PURE__ */ __name((a, b, t) => a + (b - a) * t, "mix");
var smooth3 = /* @__PURE__ */ __name((from3, to, v) => {
  const t = clamp2((v - from3) / (to - from3), 0, 1);
  return t * t * (3 - 2 * t);
}, "smooth");
var luck = /* @__PURE__ */ __name((n3, m) => {
  let k = Math.imul(n3 | 0, 374761393) + Math.imul(m, 668265263) | 0;
  k = Math.imul(k ^ k >>> 13, 1274126177);
  return ((k ^ k >>> 16) >>> 0) / 4294967296;
}, "luck");
var SIZES = [{ apart: 620, wide: 62, high: 165 }, { apart: 58, wide: 7, high: 19 }];
var FOOT = 1.7;
var PLAIN = 60;
var createBrine = /* @__PURE__ */ __name(({ ripple: ripple2, radius }) => {
  const share = /* @__PURE__ */ __name((n3, X, Y, Z) => n3 ? 0.02 + 0.5 * smooth3(0.1, 0.34, ripple2(X / 900 + 40, Y / 900, Z / 900) + 0.4 * ripple2(X / 260, Y / 260 + 40, Z / 260)) : 0.03 + 0.55 * smooth3(0.03, 0.34, ripple2(X / 5200 + 20, Y / 5200, Z / 5200) + 0.5 * ripple2(X / 1700, Y / 1700 + 20, Z / 1700)), "share");
  const held2 = SIZES.map(() => kept(6e3)), groups = /* @__PURE__ */ __name((n3, i, j, k) => held2[n3].of(i, j, k, () => {
    const { apart, wide: wide2, high } = SIZES[n3], one2 = spotOf2(i, j, k, apart, 1, radius);
    if (!one2 || luck(i * 7 + j, k * 13 + n3) > share(n3, one2.x, one2.y, one2.z)) return null;
    const seed = Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(k, 83492791) | 0, r = wide2 * (0.45 + 0.75 * one2.luck), tall = Math.max(r * 1.5, high * (0.32 + 0.9 * one2.own * one2.own)), many2 = 3 + Math.floor(3.4 * one2.more), towers = [];
    for (let m = 0; m < many2; m += 1) {
      const h = /* @__PURE__ */ __name((a2) => luck(seed + m * 101, a2), "h"), w = h(1) * 6.2832, off = m ? r * (0.42 + 0.62 * h(2)) : 0, a = Math.cos(w) * off, b = Math.sin(w) * off;
      towers.push({ a, b, wide: r * (m ? 0.2 + 0.26 * h(3) : 0.46), high: tall * (m ? 0.16 + 0.62 * h(4) ** 1.4 : 1), turn: h(5) * 6.2832, kind: Math.floor(h(6) * 997) });
    }
    return { ...one2, r, size: n3, towers };
  }), "groups");
  const it10 = { high: 0, hills: 0, free: 1 };
  const about = /* @__PURE__ */ __name((n3, X, Y, Z, far, each) => {
    const { apart } = SIZES[n3], i = Math.floor(X / apart), j = Math.floor(Y / apart), k = Math.floor(Z / apart), wide2 = Math.ceil(far / apart);
    for (let c = -wide2; c <= wide2; c += 1) for (let b = -wide2; b <= wide2; b += 1) for (let a = -wide2; a <= wide2; a += 1) {
      const x = (i + a + 0.5) * apart, y = (j + b + 0.5) * apart, z = (k + c + 0.5) * apart;
      if (Math.abs(Math.hypot(x, y, z) - radius) > apart * 1.6) continue;
      const one2 = groups(n3, i + a, j + b, k + c);
      if (one2) each(one2);
    }
  }, "about");
  const at = /* @__PURE__ */ __name((X, Y, Z, over, ground, little, much, fine) => {
    const hills3 = smooth3(PLAIN, 220, over);
    it10.hills = hills3;
    it10.free = much;
    if (much <= 0 || hills3 >= 1) {
      it10.high = ground + little;
      return it10;
    }
    let s = clamp2(over / 170, -1, 1) * 0.55 + 0.05;
    for (const [apart, high2] of [[2600, 0.95], [900, 0.6], [310, 0.34], [96, 0.13], [27, 0.045], [8, 0.014]]) if (apart > fine * 1.5) s += ripple2(X / apart + 9, Y / apart, Z / apart + 23) * high2;
    let high = s < 0 ? -0.1 - 0.26 * smooth3(0, -0.2, s) - 3.4 * smooth3(-0.2, -0.75, s) : mix3(-0.1, 0.22, smooth3(0, 0.035, s)) + 0.9 * smooth3(0.05, 0.6, s);
    if (fine < 3) high += 0.035 * ripple2(X / 2.3, Y / 2.3 + 6, Z / 2.3);
    if (over < PLAIN && fine < 90) {
      for (let n3 = 0; n3 < SIZES.length; n3 += 1) if (n3 === 0 || fine < 6) about(n3, X, Y, Z, SIZES[n3].apart, (one2) => {
        const dx = X - one2.x, dy = Y - one2.y, dz = Z - one2.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d > one2.r * 3) return;
        const out = d / (one2.r * FOOT) + 0.75 * ripple2(X / (one2.r * 0.9) + 3, Y / (one2.r * 0.9), Z / (one2.r * 0.9)) + 0.22 * ripple2(X / (one2.r * 0.22), Y / (one2.r * 0.22) + 3, Z / (one2.r * 0.22));
        if (out < 1.25) high = Math.max(high, mix3(high, 0.16 + (n3 ? 0.25 : 0.9) * smooth3(1, 0.3, out), smooth3(1.25, 1, out)));
      });
    }
    it10.high = mix3(ground + little, high, much * (1 - hills3));
    return it10;
  }, "at");
  return {
    at,
    /** The groups of towers of one size (SIZES) within `far` metres of a place: [{ x, y, z on the ground, ax.. and bx..: two ways along it, r, towers: [{ a, b: how far along those, wide, high, turn, kind }] }]. */
    round(n3, X, Y, Z, far) {
      const got2 = [];
      about(n3, X, Y, Z, far, (one2) => {
        if (Math.hypot(one2.x - X, one2.y - Y, one2.z - Z) < far) got2.push(one2);
      });
      return got2;
    }
  };
}, "createBrine");
var RIMS = `${PLATES}
struct Rim{float e;float wide;vec2 way;float own;};
Rim rimAt(vec2 g){vec4 a=texture2D(grain,g*.0310),b=texture2D(grain,g*.17),d=texture2D(grain,g*.0097+.4),o=texture2D(grain,g*.0023+.15);vec4 p=plate_(g+3.4*(a.rg-.5)+.75*(b.rg-.5),5.,21);Rim r;r.e=p.x;r.wide=(.045+.17*smoothstep(.36,.70,a.b*.55+b.b*.45))*smoothstep(.57,.47,d.r*.45+a.g*.15+o.g*.40)*(.75+.9*smoothstep(.45,.62,o.b));r.way=p.zw;r.own=p.y;return r;}
// Cubes of salt in squares \`far\` metres wide, a \`share\` of them filled: how high the one is that stands there, 0 to 1, how its face leans, and how far out on it he looks.
vec4 cube_(vec2 at,float far,float share,int more_){int many=int(10000./far+.5);vec2 p=at/far;ivec2 i=ivec2(floor(p-.5));vec4 got=vec4(0.);for(int n=0;n<4;n++){ivec2 o=i+ivec2(n&1,n>>1),c=(o%many+many)%many;uint h=sown_(c,more_);float a=float(h&255u)/255.,b=float((h>>8)&255u)/255.,d=float((h>>16)&255u)/255.,e=float(h>>24)/255.;if(e>share)continue;vec2 r=p-vec2(o)-.5-.36*(vec2(a,b)-.5);float w=d*6.2832,cs=cos(w),sn=sin(w);r=mat2(cs,sn,-sn,cs)*r;float wide=.22+.34*b*b*b,out_=max(abs(r.x),abs(r.y))/wide,high=.25+.75*fract(a*7.+b);if(out_<1.&&high>got.x){vec2 l=(vec2(a,d)-.5)*.5;if(out_>.74)l-=(abs(r.x)>abs(r.y)?vec2(sign(r.x),0.):vec2(0.,sign(r.y)))*-.95;got=vec4(high,l*mat2(cs,sn,-sn,cs),out_);}}return got;}`;
var BRINE_HEAD = `${RIMS}
vec2 own_lean=vec2(0.);`;

// src/Game/Space/open/skerries.js
var clamp3 = /* @__PURE__ */ __name((v, low, high) => v < low ? low : v > high ? high : v, "clamp");
var smooth4 = /* @__PURE__ */ __name((from3, to, v) => {
  const t = clamp3((v - from3) / (to - from3), 0, 1);
  return t * t * (3 - 2 * t);
}, "smooth");
var mix4 = /* @__PURE__ */ __name((a, b, t) => a + (b - a) * t, "mix");
var STEP2 = 1.15;
var FIRST = 0.62;
var skerried = /* @__PURE__ */ __name((ripple2, X, Y, Z, fine, over, ground) => {
  const much = smooth4(-420, -300, over) * smooth4(210, 90, over);
  if (much <= 0) return ground;
  let s = clamp3(over / 260, -1.2, 0.8) * 0.62 + 0.08;
  for (const [apart, high] of [[1900, 0.75], [720, 0.62], [260, 0.34], [96, 0.15], [34, 0.055], [12, 0.018]]) if (apart > fine * 1.5) s += ripple2(X / apart + 11, Y / apart + 3, Z / apart) * high;
  const wide2 = Math.max(0.012, fine * 32e-4), shelf2 = smooth4(0, wide2, s), up = s * 9, k = Math.floor(Math.max(0, up)), stair = Math.min(9, k + smooth4(0.86 - Math.min(0.5, fine * 0.05), 1, up - k));
  let top = FIRST + stair * STEP2;
  if (fine < 6) top += ripple2(X / 7.3, Y / 7.3 + 9, Z / 7.3) * 0.42 + ripple2(X / 2.9, Y / 2.9, Z / 2.9 + 5) * 0.2;
  if (fine < 8) {
    const p = ripple2(X / 31, Y / 31 + 21, Z / 31) + 0.5 * ripple2(X / 13 + 4, Y / 13, Z / 13) + 0.22 * ripple2(X / 5, Y / 5, Z / 5 + 2), pool = smooth4(0.13, 0.2, p) * smooth4(1.6, 0.9, stair);
    top = mix4(top, -0.85 - 0.5 * smooth4(0.2, 0.4, p), pool);
  }
  const deep2 = -1.6 - 9 * smooth4(0, -0.1, s) - 16 * smooth4(-0.08, -0.5, s) - 25 * smooth4(-0.5, -1, s) + (fine < 20 ? ripple2(X / 19, Y / 19, Z / 19) * 1.6 : 0);
  return mix4(ground, mix4(deep2, top, shelf2), much);
}, "skerried");

// src/Game/Space/open/canyons.js
var clamp4 = /* @__PURE__ */ __name((v, low, high) => v < low ? low : v > high ? high : v, "clamp");
var mix5 = /* @__PURE__ */ __name((a, b, t) => a + (b - a) * t, "mix");
var smooth5 = /* @__PURE__ */ __name((from3, to, v) => {
  const t = clamp4((v - from3) / (to - from3), 0, 1);
  return t * t * (3 - 2 * t);
}, "smooth");
var LAYERS = Object.freeze([
  [34, 0.46, [0.2, 0.058, 0.028], [0.34, 0.112, 0.05]],
  [52, 0.34, [0.24, 0.07, 0.032], [0.42, 0.17, 0.085]],
  [22, 0.5, [0.13, 0.038, 0.024], [0.3, 0.088, 0.04]],
  [44, 0.4, [0.27, 0.085, 0.04], [0.47, 0.165, 0.062]],
  [70, 0.3, [0.19, 0.055, 0.028], [0.39, 0.135, 0.06]],
  [28, 0.55, [0.42, 0.2, 0.105], [0.58, 0.31, 0.16]],
  [38, 0.42, [0.16, 0.046, 0.026], [0.36, 0.11, 0.046]],
  [60, 0.36, [0.25, 0.075, 0.034], [0.45, 0.18, 0.09]],
  [26, 0.5, [0.12, 0.036, 0.022], [0.27, 0.078, 0.036]]
]);
var ALL = LAYERS.reduce((sum, [thick]) => sum + thick, 0);
var layered = /* @__PURE__ */ __name((h, fine = 0) => {
  const from3 = Math.floor(h / ALL) * ALL;
  let low = from3;
  for (const [thick, soft4] of LAYERS) {
    if (h < low + thick) {
      const t = (h - low) / thick, lies2 = mix5(0.86, 0.62, smooth5(3, 30, fine));
      return low + thick * (t < lies2 ? t / lies2 * soft4 : soft4 + (t - lies2) / (1 - lies2) * (1 - soft4));
    }
    low += thick;
  }
  return h;
}, "layered");
var GREAT = [150, 520];
var SIDE = [34, 250];
var it = { high: 0, floor: 0 };
var canyoned = /* @__PURE__ */ __name((ripple2, X, Y, Z, land, level, fine, { apart, deep: deep2 }) => {
  const line2 = /* @__PURE__ */ __name((far, n3) => Math.abs(ripple2(X / far + n3, Y / far, Z / far + 2 * n3) + 0.3 * ripple2(X / (far * 0.31), Y / (far * 0.31) + n3, Z / (far * 0.31))) * far * 0.8, "line"), d1 = line2(apart, 5), d2 = line2(apart * 0.36, 19);
  let high = land, floor = 0;
  if (d1 < 900 || d2 < 420) {
    let spurs = 0;
    for (const [far, much] of [[310, 150], [118, 62], [43, 20], [15, 5]]) if (far > fine * 1.6) spurs += (Math.abs(2 * ripple2(X / far + 7, Y / far + 3, Z / far)) - 0.36) * much;
    const wall = /* @__PURE__ */ __name((d, [from3, to]) => {
      const u = clamp4((d - from3) / (to - from3), 0, 1);
      return clamp4((d + spurs * (0.22 + 0.78 * u) * ((to - from3) / 370) - from3) / (to - from3), 0, 1);
    }, "wall");
    const left = fine < 60 && d1 > 70 && d1 < 420 ? smooth5(0.2, 0.275, ripple2(X / 640 + 23, Y / 640, Z / 640 + 5) + spurs * 42e-5) * smooth5(70, 130, d1) * smooth5(-0.05, 0.08, ripple2(X / 7900, Y / 7900 + 4, Z / 7900)) * 0.86 : 0;
    const a = Math.max(wall(d1, GREAT), left), b = wall(d2, SIDE), down = deep2 * (0.85 + 0.5 * (ripple2(X / (apart * 2.7), Y / (apart * 2.7) + 9, Z / (apart * 2.7)) + 0.5)), its2 = down * mix5(0.96, 0.42, smooth5(350, 2100, d1)), foot = level - down + (land - level) * 0.06, one2 = mix5(foot, land, a), two = mix5(land - its2, land, b);
    high = Math.min(one2, two);
    floor = Math.max(1 - smooth5(0, 0.05, a), (1 - smooth5(0, 0.08, b)) * smooth5(0.5, 0.1, (two - foot) / deep2));
  }
  it.high = mix5(layered(high, fine), high, floor);
  it.floor = floor;
  return it;
}, "canyoned");
var three = /* @__PURE__ */ __name((list) => `vec3(${list.map((v) => v.toFixed(4)).join(",")})`, "three");
var N = LAYERS.length;
var strataOf = /* @__PURE__ */ __name((its2) => `{float h_=vAt.y+dot(vAt.xz,vAt.xz)/(2.*globe)+zero,wob=(mid.r-.5)*2.6+(fine.r-.5)*.8,at_=mod(h_+wob,${ALL.toFixed(1)}),low_=0.;vec3 soft_=vec3(0.),hard_=vec3(0.);float share=0.,thick_=1.;
  const vec4 how[${N}]=vec4[${N}](${its2.map(([thick, soft4]) => `vec4(${thick.toFixed(1)},${soft4.toFixed(2)},0.,0.)`).join(",")});const vec3 softs[${N}]=vec3[${N}](${its2.map((one2) => three(one2[2])).join(",")}),hards[${N}]=vec3[${N}](${its2.map((one2) => three(one2[3])).join(",")});
  for(int n=0;n<${N};n++){if(at_<low_+how[n].x){thick_=how[n].x;share=how[n].y;soft_=softs[n];hard_=hards[n];break;}low_+=how[n].x;}
  float px=max(fwidth(h_),.02),t_=(at_-low_)/thick_,edge_=max(.02,px/thick_),cliff_=smoothstep(share-edge_,share+edge_,t_)*smoothstep(1.+edge_*.4,1.-edge_,t_),wall_=smoothstep(.07,.22,steep);
  // (Thin beds in it, each a little lighter or darker, and gone where they are finer than a point.)
  float beds=(texture2D(grain,vec2(h_*.021,.37)).r-.5)*smoothstep(9.,2.,px)+(texture2D(grain,vec2(h_*.11,.71)).g-.5)*smoothstep(1.8,.4,px)+.8*(texture2D(grain,vec2(h_*.52,.13)).r-.5)*smoothstep(.4,.08,px);
  vec3 rock_=mix(soft_,hard_,cliff_)*(1.+1.5*beds)*mix(1.,clamp(dot(c,vec3(.4,.4,.2))/.11,.35,1.9),.62)*(.86+.28*wide.r);
  // (What ran down over the cliffs for a million years left them black: long dark tongues from the ledge above.)
  vec2 side_=N.xz*N.xz/max(1e-4,dot(N.xz,N.xz));float tongue=texture2D(grain,vec2(g.y*.034,h_*.0021)).r*side_.x+texture2D(grain,vec2(g.x*.034,h_*.0021)).r*side_.y,finer=texture2D(grain,vec2(g.y*.15,h_*.006+.4)).g*side_.x+texture2D(grain,vec2(g.x*.15,h_*.006+.4)).g*side_.y;
  float black=smoothstep(.50,.68,tongue*.65+finer*.35)*cliff_*smoothstep(.25,.55,steep)*smoothstep(-.1,.6,(t_-share)/(1.-share));rock_=mix(rock_,vec3(.050,.021,.016)*(.7+.6*fine.r),black*.72);
  // (Under each ledge it is dark, and dust lies on top of it.)
  rock_*=1.-.42*cliff_*smoothstep(share+.16,share,t_)*smoothstep(6.,1.,px)-.25*(1.-cliff_)*smoothstep(.84,1.,t_/share)*smoothstep(6.,1.,px);
  // (The dust between, seen from further off, lies in long soft drifts and not in spots.)
  vec3 drift_=mix(dust,sand,.18+.5*smoothstep(.3,.7,vast.r*.5+wide.r*.3+mid.r*.2))*(.80+.22*wide.g)*mix(1.,.72,smoothstep(.10,.045,vHue.r));c=mix(c,drift_*mix(1.,grit.z,.5),smoothstep(30.,260.,off)*.8);
  c=mix(c,rock_,wall_*.94);}`, "strataOf");
var STRATA = strataOf(LAYERS);

// src/runtime/space/age/plots.js
var RINGS_MOST = 4;
var plotsWithin = /* @__PURE__ */ __name((rings) => 1 + 3 * rings * (rings + 1), "plotsWithin");
var PLOTS_MOST = plotsWithin(RINGS_MOST);
var ROUND = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
var CELLS = [];
var NUMBER = /* @__PURE__ */ new Map();
var add = /* @__PURE__ */ __name((q, k) => {
  NUMBER.set(`${q},${k}`, CELLS.length);
  CELLS.push(Object.freeze({ q, k, ring: (Math.abs(q) + Math.abs(k) + Math.abs(q + k)) / 2 }));
}, "add");
add(0, 0);
for (let ring = 1; ring <= RINGS_MOST; ring += 1) {
  let q = ROUND[4][0] * ring, k = ROUND[4][1] * ring;
  for (const [dq, dk] of ROUND) for (let n3 = 0; n3 < ring; n3 += 1) {
    add(q, k);
    q += dq;
    k += dk;
  }
}
var isPlot = /* @__PURE__ */ __name((at) => Number.isInteger(at) && at >= 0 && at < PLOTS_MOST, "isPlot");
var cellOf = /* @__PURE__ */ __name((at) => isPlot(at) ? CELLS[at] : null, "cellOf");
var plotAt = /* @__PURE__ */ __name((q, k) => NUMBER.get(`${q},${k}`) ?? -1, "plotAt");
var BESIDE = CELLS.map((cell) => Object.freeze(ROUND.map(([q, k]) => plotAt(cell.q + q, cell.k + k)).filter((one2) => one2 >= 0)));
var TALL = Math.sqrt(3);
var middleOf = /* @__PURE__ */ __name((at, size = 1) => {
  const cell = cellOf(at);
  return cell ? { x: 1.5 * size * cell.q, y: TALL * size * (cell.k + cell.q / 2) } : null;
}, "middleOf");

// src/runtime/space/age/lilyWorld.js
var LILY_SEA = "p:trappist-1:4";
var LILY_COAST = Object.freeze([13.9, 4.7]);

// src/runtime/space/age/gladeWorld.js
var GLADE = "p:eta-cassiopeiae:4";

// src/runtime/space/age/frozenWorld.js
var FROZEN_SEA = "p:proxima-centauri:3";

// src/runtime/space/age/machineWorld.js
var MACHINE = "p:lalande-21185:3";

// src/runtime/space/age/moltenWorld.js
var MOLTEN = "p:alpha-centauri:1";

// src/runtime/space/age/kessariHome.js
var KESSARI_HOME = "p:r258-3:3";

// src/runtime/space/age/youngGrounds.js
var STEPPED_HILLS = "p:r110-1:4";
var WOUND_ICE = "p:r166-1:6";

// src/runtime/space/age/ordinHome.js
var ORDIN_HOME = "p:r235-8:3";

// src/runtime/space/age/ouranthHome.js
var OURANTH_HOME = "p:r416-7:3";

// src/runtime/space/age/hurnHome.js
var HURN_HOME = "p:r212-3:3";

// src/runtime/space/age/sulphurMoon.js
var SULPHUR2 = "p:wolf-359:5";
var SULPHUR_LANDS = Object.freeze([["Its largest moon", -28.4884, 5.3059, "ice", "plain"], ["The high peaks", 47.3359, -30.0062, "sun", "mountain"], ["The winding canyon", 149.7291, -9.6105, "view", "canyon"], ["The wide crater", -34.4642, -23.5818, "metal", "crater"], ["The north ice", 10.6818, 55.042, "ice", "ice"]]);

// src/runtime/space/age/swampWorld.js
var SWAMP = "p:delta-pavonis:3";

// src/runtime/space/age/veluneHome.js
var VELUNE_HOME = "p:r356-9:4";

// src/runtime/space/age/worldThemes.js
var deep = /* @__PURE__ */ __name((row6) => {
  for (const one2 of Object.values(row6)) if (one2 && typeof one2 === "object") deep(one2);
  return Object.freeze(row6);
}, "deep");
var THEMES = /* @__PURE__ */ new Map([
  // One idea: a drowned wood under violet mist. Everything is teal or violet and wet, and only what is alive shines, in cyan.
  [SWAMP, deep({
    key: "swamp",
    colours: { main: "#0f5f5c", second: "#6d3fa6", light: "#45e0e6", dark: "#0b1720", pale: "#a99ad6" },
    sky: { low: "#c6a6ea", high: "#1a6f94", sun: [1, 0.88, 0.86], lit: "#d9b8dc", dim: "#4a4a80", cover: 0.72, haze: 7, mist: 1, through: 1.7, stars: [[0.42, 0.28, 0.85], [0.16, 0.62, 0.7], [0.7, 0.75, 1.8]] },
    over: [["ganymede", 11, 21, [[0.85, 0.7, 1], 1.4, 2.15, 0.9], [0.8, 0.72, 1.3]]],
    soil: { dust: "#1d3a40", sand: "#2f5054", rust: "#2c2140", cliff: "#28303e", moss: "#1c7a72", olive: "#54398a", leaf: "#28a294", beach: "#101c20", shoal: "#1f6a6c", deep: "#07222c" },
    grows: { dry: "#2a3550", open: "#1d5a5c", thick: "#0f4648", shore: "#33285c" },
    tinge: [1.05, 0.86, 1.12],
    paint: ["#122a2e", "#1d3a40", "#2f5054", "#2f2350"],
    sea: [0.9, 0.66, 0.5],
    water: { shallow: "#123c40", deep: "#04131a", film: "#2f8a80" },
    bog: { step: 3.2, dry: -0.05, deep: 0.48 },
    blades: ["#1f8a88", "#16697a", "#7a52c4"],
    woods: 0,
    bushes: 0,
    plants: ["tcap", "tshelf", "mushroom", "orb", "maw"],
    beasts: ["croc", "giant", "boar", "snail", "spider", "drifter"]
  })],
  // One idea: a crust of black rock afloat on fire. Everything is black or ash brown, and only what is molten shines, in orange.
  [MOLTEN, deep({
    key: "molten",
    colours: { main: "#2a1d1a", second: "#7a2410", light: "#ff8a2a", dark: "#0d0908", pale: "#8a6a58" },
    sky: { low: "#b8481c", high: "#3a1814", sun: [1, 0.74, 0.5], lit: "#a8604a", dim: "#2a1614", cover: 0.6, haze: 1, mist: 0.7, through: 1.4, halo: "#ffb070", soot: "#5a352a" },
    over: [],
    soil: { dust: "#2a201e", sand: "#40302a", rust: "#4a2218", cliff: "#1e1716", moss: "#2a201e", olive: "#40302a", leaf: "#2a201e", beach: "#120c0b", shoal: "#ff6a1a", deep: "#7a1a04" },
    grows: { dry: "#2a201e", open: "#2a201e", thick: "#1e1716", shore: "#120c0b" },
    tinge: [0.88, 0.54, 0.42],
    paint: ["#181110", "#2a201e", "#40302a", "#ff7a22"],
    sea: [1, 1, 1],
    water: { shallow: "#ff7a22", deep: "#7a1a04", film: "#120c0b" },
    bog: { step: 5, dry: 0, deep: 1.6, lava: true },
    blades: null,
    woods: 0,
    bushes: 0,
    plants: [],
    beasts: []
  })],
  // One idea: a sea frozen over under a dim red sun. Everything is white or blue, and only the light of what lives under the ice shines, in pale cyan.
  [FROZEN_SEA, deep({
    key: "frozen",
    colours: { main: "#dbe8f2", second: "#3f86ad", light: "#7fe6ff", dark: "#0a2536", pale: "#eef5fa" },
    sky: { low: "#8fc4e6", high: "#0f2444", sun: [0.7, 0.97, 1.24], lit: "#c2e2ff", dim: "#5b8fc2", cover: 0.18, haze: 1, mist: 0.35, through: 1.3, halo: "#cfe6ff", dusk: [1, 0.76, 0.78], soot: "#d2e9ff", veils: true, thin: true, stars: [[0.16, 0.48, 0.8], [0.3, 0.62, 0.86], [0.42, 0.95, 1.9]] },
    over: [],
    soil: { dust: "#c4d6e4", sand: "#e8f1f7", rust: "#a9c4d8", cliff: "#4f97bf", moss: "#c4d6e4", olive: "#a9c4d8", leaf: "#3f9cc6", beach: "#0c3550", shoal: "#3f9cc6", deep: "#0a2536" },
    grows: { dry: "#c4d6e4", open: "#d6e4ee", thick: "#c4d6e4", shore: "#8fb8d2" },
    tinge: [0.96, 1, 1.06],
    paint: ["#2f7fa8", "#c4d6e4", "#f2f7fb", "#1c5f88"],
    sea: [1, 1, 1],
    water: { shallow: "#1c5f88", deep: "#0a2536", film: "#c4d6e4" },
    bog: { step: 5, dry: 0, deep: 0, ice: true },
    blades: null,
    woods: 0,
    bushes: 0,
    plants: [],
    beasts: []
  })],
  // One idea: a world of burnt gold under a torn golden sky. Everything is gold or dark brown, and only its channels of lava shine. (Until it has cooled: green.js.)
  ["venus", deep({
    key: "golden",
    until: 0.35,
    colours: { main: "#8a5210", second: "#4a2a0e", light: "#ffc04a", dark: "#2a1608", pale: "#e0b468" },
    sky: { low: "#a5671e", high: "#6e4216", sun: [1, 0.84, 0.56], lit: "#f0c878", dim: "#6e441a", cover: 0.78, haze: 0.55, mist: 0.45, through: 1.4, halo: "#ffd890", soot: "#c08a3c" },
    over: [],
    soil: { dust: "#5c4014", sand: "#8e6824", rust: "#4a3010", cliff: "#2e1f0c", moss: "#5c4014", olive: "#8e6824", leaf: "#5c4014", beach: "#2a1608", shoal: "#ffb030", deep: "#8a4a08" },
    grows: null,
    tinge: null,
    ice: 0,
    paint: ["#2a1608", "#5c4014", "#8e6824", "#ffb030"],
    sea: [1, 1, 1],
    water: { shallow: "#ffb030", deep: "#8a4a08", film: "#2a1608" },
    bog: { step: 5, dry: 0, deep: 1.6, lava: true, ember: [[0.55, 0.12, 6e-3], [0.92, 0.4, 0.035]], wide: 0.28, rafts: 0.86 },
    blades: null,
    woods: 0,
    bushes: 0,
    plants: [],
    beasts: []
  })],
  // One idea: a red desert that runs down into a warm blue sea. The land is red and bare, the water blue and clear, and the sky goes from the one to the other.
  [RED_SEA, deep({
    key: "redsea",
    colours: { main: "#9c6a4c", second: "#0b5f86", light: "#2fb3c4", dark: "#3a241c", pale: "#c9a284" },
    sky: { low: "#d8c2b0", high: "#3c7c9e", sun: [1, 0.95, 0.86], lit: "#f8ece0", dim: "#8f7f80", cover: 0.45, haze: 0.45, mist: 0, through: 0.9, halo: "#fff0dc" },
    over: [],
    soil: { dust: "#96512f", sand: "#c98a60", rust: "#76331f", cliff: "#5a3020", beach: "#e0ae8c", shoal: "#2fb3c4", deep: "#0b5f86" },
    grows: null,
    tinge: [0.84, 1.08, 1.02],
    air: [0.34, 0.6, 0.72],
    ice: 0.12,
    paint: ["#5a3020", "#96512f", "#c98a60", "#76331f"],
    sea: [0.66, 1.12, 1.1],
    tables: { apart: 1150, high: 210 },
    blades: null,
    woods: 1,
    bushes: 1,
    plants: [],
    beasts: []
  })],
  // One idea: a sea with giants in it. Black rock, dark clear water and one low, warm sun; whatever is alive is sea glass, blue green with a pale gold edge, from the flowers in the pools to the lilies that stand out of the sea as high as towers.
  [LILY_SEA, deep({
    key: "lilies",
    colours: { main: "#1d5a62", second: "#3b3350", light: "#8fe8d8", dark: "#0c1216", pale: "#d8c79a" },
    sky: { low: "#e2b48c", high: "#3a6478", sun: [1.25, 0.86, 0.56], lit: "#f3d2ae", dim: "#5b6470", cover: 0.42, haze: 1.7, mist: 0, through: 1.1, halo: "#ffcf96" },
    // (Three of its sister worlds, which pass close by. The real ones look as large as our Moon; here they are drawn up to eight times that.)
    over: [["ganymede", 2.3, 31, null, [1.05, 0.92, 0.82]], ["callisto", 1.2, 41, null, [1, 0.8, 0.66], null, 13], ["europa", 0.8, 23, null, [0.9, 0.98, 1.05], null, -10]],
    soil: { dust: "#3a4146", sand: "#5b6265", rust: "#5e3a50", cliff: "#2b3136", moss: "#2c6158", olive: "#3a4a3a", leaf: "#2a6a66", beach: "#1b2024", shoal: "#1f6f74", deep: "#062430" },
    grows: { dry: "#3a4146", open: "#2c6158", thick: "#1f4a48", shore: "#4a3040" },
    tinge: [1.04, 0.94, 0.86],
    ice: 0,
    paint: ["#23292d", "#3a4146", "#5b6265", "#2c2a34"],
    sea: [0.55, 0.95, 1.05],
    skerries: true,
    surf: 4.5,
    lilies: true,
    blades: null,
    woods: 0,
    bushes: 0,
    plants: ["bloom", "amethyst"],
    beasts: ["glowcrab", "hermit", "slug"]
  })],
  // One idea: a reef that lives in the open air. The sea drew back and the corals went on growing. Everything is bone white or coral red, under a pale green sky, and nothing shines.
  [REEF, deep({
    key: "reef",
    unlit: true,
    colours: { main: "#a8281c", second: "#eadcc4", light: "#f6ead2", dark: "#5e1610", pale: "#f6ead2" },
    sky: { low: "#ffebc4", high: "#a6c6ba", sun: [1, 0.93, 0.8], lit: "#fff6e4", dim: "#a9b5a4", cover: 0.4, haze: 2.2, mist: 0.25, through: 1.2, halo: "#fff1d0", dusk: [1, 0.66, 0.44], stars: [[0.55, 0.3, 0.22], [0.42, 0.52, 0.44], [1.4, 1.3, 1.1]] },
    over: [],
    soil: { dust: "#c4b195", sand: "#e6d9c0", rust: "#b98d74", cliff: "#a58f78", moss: "#a8604a", olive: "#c98f74", leaf: "#8c3a2c", beach: "#efe4cd", shoal: "#8fc7b4", deep: "#2e6a62" },
    grows: { dry: "#cdbb9e", open: "#c08a70", thick: "#a4553f", shore: "#efe4cd" },
    soon: [50, 900],
    tinge: [1.04, 1.02, 0.92],
    paint: ["#a58f78", "#c4b195", "#e6d9c0", "#b98d74"],
    sea: [1.25, 1.02, 0.78],
    blades: ["#a8382a", "#c9694c", "#e0a488"],
    roots: "#c39a80",
    woods: 0,
    bushes: 0,
    plants: ["rtable", "rfan", "rhorn", "rpipes", "rdome", "ember", "inferno"],
    beasts: []
  })],
  // One idea: living light. By day a quiet land of dark moss and silver threads; after dusk all that lives there shines, in a soft yellow green, and the ground with it.
  [GLADE, deep({
    key: "glade",
    colours: { main: "#3d5240", second: "#b9c4ae", light: "#d6f59a", dark: "#1f2b22", pale: "#c9d2bd" },
    sky: { low: "#e9d9b4", high: "#5f7f86", sun: [1, 0.92, 0.78], lit: "#f4e8cc", dim: "#7c8a86", cover: 0.5, haze: 3, mist: 0.6, through: 1.3, halo: "#ffe9b8", dusk: [1, 0.7, 0.42], stars: [[0.16, 0.42, 0.3], [0.46, 0.44, 0.18], [0.9, 1.3, 1.1]] },
    over: [["moon", 5.5, 27, null, void 0, "space/moons/lakes.webp"]],
    soil: { dust: "#556248", sand: "#7f8a6a", rust: "#5c6645", cliff: "#5b6358", moss: "#4d6d48", olive: "#8b9b66", leaf: "#3e6040", beach: "#6d745e", shoal: "#4f8074", deep: "#12302e" },
    grows: { dry: "#66734f", open: "#52704a", thick: "#304a34", shore: "#7f8a6a" },
    tinge: [0.98, 1.02, 0.94],
    paint: ["#3e4a3c", "#556248", "#7f8a6a", "#5c6645"],
    sea: [0.7, 0.8, 0.62],
    veins: ["#c8ff7a", "#5fe0a0", "#ffd27a"],
    blades: ["#5d7a52", "#93a680", "#c3cfb2"],
    roots: "#34482f",
    woods: 0,
    bushes: 0,
    plants: ["lglobe", "lcrook", "lmoss", "lily", "quantum"],
    beasts: []
  })],
  // One idea: work without a reason. Robots run this world and nobody runs the robots: they build, take apart and build again, paint what is painted and carry parts in circles. (Its machines: Game/Space/open/lost.)
  [MACHINE, deep({
    key: "machine",
    unlit: true,
    lost: true,
    colours: { main: "#8b8170", second: "#5e7f72", light: "#ffcf8a", dark: "#2a2622", pale: "#b9b19c" },
    sky: { low: "#f0cd92", high: "#9c927c", sun: [1.75, 1.4, 0.96], lit: "#e4d0aa", dim: "#76777a", cover: 0.55, haze: 4.2, mist: 0, through: 1.2, halo: "#ffdca0", thin: true, dusk: [1, 0.68, 0.42], stars: [[0.3, 0.24, 0.16], [0.2, 0.24, 0.26], [0.9, 0.9, 0.9]] },
    over: [],
    soil: { dust: "#7d7364", sand: "#968a76", rust: "#6b5442", cliff: "#5f5a52", moss: "#7d7364", olive: "#968a76", leaf: "#7d7364", beach: "#968a76", shoal: "#5f5a52", deep: "#2a2622" },
    grows: null,
    tinge: null,
    air: [0.72, 0.64, 0.52],
    ice: 0,
    paint: ["#5f5a52", "#7d7364", "#968a76", "#6b5442"],
    sea: [1, 1, 1],
    blades: null,
    woods: 0,
    bushes: 0,
    plants: [],
    beasts: []
  })],
  // One idea: the whole world is one piece of banded glass, poured in layers and struck. Everything is blue, dark blue or violet, and only where light catches a broken edge is it pale.
  [GLASS, deep({
    key: "glass",
    glass: true,
    colours: { main: "#3b4bb8", second: "#8a45d0", light: "#b9c4ff", dark: "#0b1238", pale: "#c9d0ff" },
    sky: { low: "#7f86d8", high: "#1c2a78", sun: [0.93, 0.94, 1], lit: "#d4d8ff", dim: "#4a4f96", cover: 0.3, haze: 0.4, mist: 0, through: 1.3, halo: "#d8dcff", gas: [[0.26, 0.3, 0.86], [0.42, 0.22, 0.74]] },
    over: [],
    soil: { dust: "#26358f", sand: "#3b4bb8", rust: "#5a2f9c", cliff: "#123a8c", beach: "#8f9ae6", shoal: "#4a63d8", deep: "#0b1c5c", airless: true },
    grows: null,
    tinge: null,
    ice: 0.3,
    paint: ["#123a8c", "#26358f", "#3b4bb8", "#5a2f9c"],
    sea: [0.8, 0.8, 1.5],
    blades: null,
    woods: 1,
    bushes: 1,
    plants: [],
    beasts: []
  })],
  // One idea: a tableland of rust red rock, cut open by the wind. Everything is rust, blood red or black, the air is full of amber dust, and nothing out here shines: the only fires are those of whoever lives in the canyons.
  [HURN_HOME, deep({
    key: "canyons",
    least: 0.1,
    colours: { main: "#864429", second: "#522d24", light: "#cb936a", dark: "#1c0f0c", pale: "#c8976f" },
    sky: { low: "#ecb27a", high: "#96603a", sun: [1, 0.82, 0.6], lit: "#e0b080", dim: "#7a4a30", cover: 0, haze: 1.1, mist: 0, blown: 1, through: 0.6, halo: "#ffe2b0", soot: "#a8683e" },
    over: [],
    soil: { dust: "#864429", sand: "#b67146", rust: "#522d24", cliff: "#7c4d35", moss: "#864429", olive: "#b67146", leaf: "#864429", beach: "#522d24", shoal: "#7c4d35", deep: "#452921" },
    grows: null,
    tinge: null,
    ice: 0,
    paint: ["#5c2312", "#a04a24", "#c27a48", "#6e2c18"],
    sea: [1, 1, 1],
    air: [0.62, 0.32, 0.16],
    water: { shallow: "#7c4d35", deep: "#452921", film: "#1c0f0c" },
    canyons: { apart: 5200, deep: 260 },
    thorns: 0.7,
    blades: null,
    woods: 0,
    bushes: 0,
    plants: [],
    beasts: []
  })],
  // One idea: hot water that has built the land. Everything is ivory stone or turquoise water, and only where living films lie along the water is it amber and rust.
  [SPRINGS, deep({
    key: "springs",
    springs: true,
    colours: { main: "#d8cbb2", second: "#2fa6a4", light: "#7fe0d8", dark: "#5a3014", pale: "#f0e8d8" },
    sky: { low: "#dce6e4", high: "#4b8fbd", sun: [1, 0.96, 0.88], lit: "#fbf4ea", dim: "#93a0a8", cover: 0.42, haze: 0.8, mist: 0, through: 0.9, halo: "#fff2dc", veils: true },
    over: [],
    soil: { dust: "#d2c3a6", sand: "#e8dfca", rust: "#a8602a", cliff: "#b9a688", beach: "#d9b878", shoal: "#39b5b0", deep: "#0a4a66" },
    grows: null,
    tinge: [1.02, 1, 0.97],
    air: [0.5, 0.64, 0.7],
    ice: 0.1,
    paint: ["#b08a52", "#d2c3a6", "#ece4d2", "#a8602a"],
    sea: [0.8, 1.55, 1.1],
    blades: null,
    woods: 0,
    bushes: 0,
    plants: [],
    beasts: []
  })],
  // One idea: a shell of dark metal round a dim star, left unfinished. Everything is slate and black, there is no air, and the one light besides the Sun's comes from below, amber, through every seam and gap.
  [OURANTH_HOME, deep({
    key: "shell",
    most: 0.05,
    colours: { main: "#3a424c", second: "#5c6670", light: "#ffa040", dark: "#14181d", pale: "#8a939c" },
    sky: { low: "#14181d", high: "#0a0c10", sun: [0.95, 0.97, 1], lit: "#5c6670", dim: "#14181d", cover: 0, haze: 0, mist: 0, through: 1 },
    over: [],
    soil: { dust: "#5f5b56", sand: "#837e77", rust: "#3a424c", cliff: "#3a424c", moss: "#5f5b56", olive: "#5f5b56", leaf: "#5f5b56", beach: "#3a424c", shoal: "#3a424c", deep: "#14181d", airless: true },
    grows: null,
    tinge: null,
    ice: 0,
    paint: ["#14181d", "#3a424c", "#5c6670", "#ffa040"],
    sea: [1, 1, 1],
    water: { shallow: "#3a424c", deep: "#14181d", film: "#14181d" },
    shell: { deep: 70 },
    masts: true,
    stones: false,
    blades: null,
    woods: 0,
    bushes: 0,
    plants: [],
    beasts: []
  })],
  // One idea: the inside of a shell, made of ice. Everything is white, pearl or the blue of old ice, in long lines that all run round one middle, under a pale cold sky.
  [WOUND_ICE, deep({
    key: "whorls",
    least: 0.4,
    colours: { main: "#cfdde4", second: "#e6d3d6", light: "#bfe9f2", dark: "#2b5668", pale: "#f2f5f6" },
    sky: { low: "#e6e9ee", high: "#74a6c8", sun: [1, 0.93, 0.86], lit: "#ffffff", dim: "#a3b4c4", cover: 0.3, haze: 0.9, mist: 0, blown: 0.35, through: 1, halo: "#ffe9dc", dusk: [1, 0.66, 0.62], veils: true, ring: 1 },
    over: [],
    soil: { dust: "#c3d2da", sand: "#e4ebee", rust: "#9fb9c6", cliff: "#5e8ca0", moss: "#c3d2da", olive: "#c3d2da", leaf: "#c3d2da", beach: "#dbe5e9", shoal: "#3f8aa0", deep: "#0f3a4c" },
    grows: null,
    tinge: null,
    ice: 0,
    paint: ["#b9ccd6", "#d8e2e7", "#f2f5f6", "#8fb4c4"],
    sea: [0.8, 1, 1.1],
    air: [0.8, 0.86, 0.92],
    whorls: { high: 150 },
    stones: false,
    blades: null,
    woods: 0,
    bushes: 0,
    plants: [],
    beasts: []
  })],
  // One idea: whole hills laid out as fields, one step above the next, and every one of them holds a piece of the sky. A clear early morning, green, straw and brown stone, and no light but the sun's.
  [STEPPED_HILLS, deep({
    key: "steps",
    least: 0.6,
    colours: { main: "#6f7f3a", second: "#8a7350", light: "#ffd58a", dark: "#26361f", pale: "#d8cda6" },
    sky: { low: "#e6d6b2", high: "#5c8c9c", sun: [1, 0.86, 0.64], lit: "#fff0d2", dim: "#8a97a0", cover: 0.35, haze: 1.15, mist: 0, through: 1, halo: "#ffe2a8", dusk: [1, 0.62, 0.34], veils: true },
    over: [],
    soil: { dust: "#8a7350", sand: "#b39a6c", rust: "#6e5236", cliff: "#5c4e3a", moss: "#5d7034", olive: "#7f8440", leaf: "#8aa045", beach: "#a89468", shoal: "#3f7a6c", deep: "#0f3a44" },
    grows: { dry: "#8f8a4c", open: "#6f7f3a", thick: "#3d5228", shore: "#a89468" },
    tinge: null,
    ice: 0,
    paint: ["#5a6636", "#75824a", "#a39c80", "#2f4a30"],
    sea: [0.8, 1.05, 0.95],
    steps: { rise: 2.2, high: 340 },
    stones: false,
    blades: null,
    woods: 1,
    bushes: 0,
    plants: [],
    beasts: []
  })],
  // One idea: one city from pole to pole, kept by machines. Everything is black stone and dark metal under a high grey cover of cloud, and only thin straight lines of cold light shine.
  [ORDIN_HOME, deep({
    key: "streets",
    least: 0.2,
    colours: { main: "#3b4047", second: "#4a525c", light: "#dcecff", dark: "#0e1216", pale: "#8a97a3" },
    sky: { low: "#7c96aa", high: "#1a2430", sun: [0.36, 0.46, 0.6], lit: "#8fa3b3", dim: "#1a2128", soot: "#586773", cover: 0.9, haze: 2.6, mist: 0, through: 1, veils: true, dusk: [0.74, 0.9, 1.08], halo: "#a9c4dc", stands: [9, 141] },
    over: [],
    soil: { dust: "#3b4047", sand: "#4a525c", rust: "#2a2f36", cliff: "#2a2f36", moss: "#3b4047", olive: "#3b4047", leaf: "#3b4047", beach: "#2a2f36", shoal: "#1b2026", deep: "#0e1216" },
    grows: null,
    tinge: null,
    air: [0.5, 0.58, 0.66],
    ice: 0,
    paint: ["#1b2026", "#2a2f36", "#3b4047", "#dcecff"],
    sea: [1, 1, 1],
    water: { shallow: "#1b2026", deep: "#0e1216", film: "#0e1216" },
    streets: { lng: 143.4, lat: 43 },
    stones: false,
    blades: null,
    woods: 0,
    bushes: 0,
    plants: [],
    beasts: []
  })],
  // One idea: one long summer of sand. Everything is honey, bronze or cream under a high pale blue sky, and the only things that shine are the lamps of the one round city.
  [KESSARI_HOME, deep({
    key: "dunes",
    least: 0.2,
    colours: { main: "#c08a4a", second: "#7a5228", light: "#ffa347", dark: "#4d3420", pale: "#e2bd82" },
    sky: { low: "#f0a052", high: "#7d5644", sun: [1, 0.76, 0.46], lit: "#ffd9a0", dim: "#8a5a4c", cover: 0, haze: 1.25, mist: 0, blown: 0.8, through: 0.8, halo: "#ffcf86", soot: "#e6b47c", near: 2.6, stands: [12, 72] },
    over: [],
    soil: { dust: "#a87440", sand: "#d8a868", rust: "#8a5a30", cliff: "#6e4a2c", moss: "#a87440", olive: "#c08a4a", leaf: "#a87440", beach: "#d8b894", shoal: "#c08a4a", deep: "#7a5228" },
    grows: null,
    tinge: null,
    ice: 0,
    paint: ["#7a5228", "#c08a4a", "#e2bd82", "#4d3420"],
    sea: [1, 1, 1],
    air: [0.72, 0.62, 0.5],
    water: { shallow: "#c08a4a", deep: "#7a5228", film: "#4d3420" },
    tables: { apart: 2300, high: 330 },
    dunes: { apart: 620, high: 92 },
    town: { lng: -101.69766, lat: -12.597488, road: [[0, 170], [-30, 250], [-120, 330], [-215, 400], [-330, 520], [-470, 760], [-560, 1080], [-820, 1480]], camps: [[62, 246], [-392, 700]] },
    scrub: 0.8,
    stones: 0.09,
    blades: null,
    woods: 0,
    bushes: 0,
    plants: [],
    beasts: []
  })],
  // One idea: it is always dusk. Everything is lilac, slate or cream under a sky that goes from amber to violet and never darker, a still lake shows all of it once more, and the only things that shine are the lamps of the floating town.
  [VELUNE_HOME, deep({
    key: "dusk",
    most: 0.8,
    least: 0.2,
    colours: { main: "#7d6e8c", second: "#4a3d5c", light: "#f0a63c", dark: "#3a4a5c", pale: "#cdbfa8" },
    sky: { low: "#c98a5a", high: "#4a3d5c", sun: [1, 0.62, 0.36], lit: "#d9a48a", dim: "#4a3d5c", cover: 0, haze: 0.62, mist: 0, through: 1, halo: "#ffb070", evening: 0.25, stands: [3, 229] },
    over: [],
    soil: { dust: "#7d6e8c", sand: "#cdbfa8", rust: "#4a3d5c", cliff: "#5c5a70", moss: "#7d6e8c", olive: "#8f82a0", leaf: "#6d5f86", beach: "#b8aa9c", shoal: "#3a4a5c", deep: "#2a3444" },
    grows: { dry: "#8f82a0", open: "#7d6e8c", thick: "#6d5f86", shore: "#cdbfa8" },
    tinge: null,
    ice: 0,
    paint: ["#4a3d5c", "#7d6e8c", "#cdbfa8", "#3a4a5c"],
    sea: [0.7, 0.62, 0.85],
    water: { shallow: "#3a4a5c", deep: "#141a26", film: "#cdbfa8" },
    moss: true,
    float: { lng: 92.39259, lat: -53.00227, over: 92 },
    mere: { lng: 92.39259, lat: -53.00227, lobes: [[0, 0, 592], [-900, 520, 760], [-420, -560, 430], [180, 900, 420]], isles: [[250, -300, 26, 3.2], [140, -420, 15, 1.7], [-700, 60, 60, 7], [420, 300, 20, 2.2]], shore: [552, -281] },
    blades: ["#d2c9da", "#a9a0b8", "#cfc6b8"],
    roots: "#5a6468",
    tips: "#f0e6da",
    unlit: true,
    weepers: 0.5,
    meadow: true,
    rock: [1, 0.96, 1.16],
    woods: 0,
    bushes: 0,
    plants: [],
    beasts: []
  })],
  // One idea: a sea that dries up without a wave. Everything is white salt or rose brine, under a low red star, and the whole sky lies in it a second time.
  [ROSE, deep({
    key: "rose",
    brine: true,
    colours: { main: "#c4566a", second: "#f0ebe6", light: "#ffd9b8", dark: "#3a1822", pale: "#f3eeea" },
    sky: { low: "#f3b9ae", high: "#6d84ac", sun: [1.25, 0.8, 0.52], lit: "#ffd0a6", dim: "#7b5a68", cover: 0.46, haze: 1.3, mist: 0, through: 1.3, halo: "#ffb070", glow: "#ffa26e", veils: true, dusk: [1, 0.6, 0.36], stars: [[0.42, 0.24, 0.26], [0.26, 0.32, 0.44], [1.3, 1.1, 1.1]] },
    over: [["callisto", 3.1, 24, null, [1.05, 0.92, 0.86], null, 96]],
    soil: { dust: "#cfc6c0", sand: "#e6dfda", rust: "#c08078", cliff: "#b8aca6", moss: "#a9696c", olive: "#b98a80", leaf: "#96565c", beach: "#d8b4ac", shoal: "#cf6a74", deep: "#5a1424" },
    grows: { dry: "#c9bdb6", open: "#a9696c", thick: "#7f444e", shore: "#d8b4ac" },
    tinge: [1.1, 0.92, 0.88],
    ice: 0,
    paint: ["#b0485c", "#cfc6c0", "#e6dfda", "#5a1424"],
    sea: [9.2, 0.46, 0.62],
    stones: false,
    blades: null,
    woods: 0,
    bushes: 0,
    plants: [],
    beasts: []
  })],
  // One idea: a moon that is kneaded until it melts. Everything is sulphur, yellow or rust, or lava, black with fire in its cracks; there is no air, and the frost its fountains throw up falls back as snow. (Until it has air.)
  [SULPHUR2, deep({
    key: "sulphur",
    sulphur: true,
    most: 0.05,
    colours: { main: "#c99a35", second: "#8a4a18", light: "#ff8a30", dark: "#17120f", pale: "#e8dcae" },
    sky: { low: "#17120f", high: "#07070a", sun: [1, 0.95, 0.86], lit: "#e8dcae", dim: "#17120f", cover: 0, haze: 0, mist: 0, through: 1 },
    over: [],
    soil: { dust: "#c39a3c", sand: "#e4d49a", rust: "#8a3c14", cliff: "#6b4a28", moss: "#c39a3c", olive: "#a8923e", leaf: "#a8923e", beach: "#e4d49a", shoal: "#8a3c14", deep: "#17120f", airless: true },
    grows: null,
    tinge: null,
    ice: 0,
    paint: ["#8a4a18", "#c99a35", "#e8dcae", "#17120f"],
    sea: [1, 1, 1],
    stones: false,
    blades: null,
    woods: 0,
    bushes: 0,
    plants: [],
    beasts: []
  })]
]);
var themeOf = /* @__PURE__ */ __name((place3, bars = null) => {
  const row6 = THEMES.get(place3) || null;
  return row6 && bars && (row6.until && bars.warmth > row6.until || row6.least && bars.air < row6.least || row6.most && bars.air > row6.most) ? null : row6;
}, "themeOf");

// src/Game/Space/ground/near.js
var of = /* @__PURE__ */ __name((seed, n3) => hash2(seed, n3, 71) - 0.5, "of");
var line = /* @__PURE__ */ __name((x, seed, at, much) => at + much * (Math.sin(x * 0.42 + of(seed, 1) * 9) + 0.5 * Math.sin(x * 0.93 + of(seed, 2) * 9)), "line");
var rough = /* @__PURE__ */ __name((x, n3, seed, fine, turns = 5) => cloudy2(x * fine + of(seed, 3) * 90, n3 * fine + of(seed, 4) * 90, 6, turns) - 0.5, "rough");
var iceEdge = /* @__PURE__ */ __name((x, n3, seed) => n3 - line(x, seed, 5.9, 0.55) - rough(x, n3, seed, 0.9, 4) * 1.5, "iceEdge");
var SHAPES = {
  ice: /* @__PURE__ */ __name((h, x, n3, seed) => {
    const in_ = iceEdge(x, n3, seed);
    return in_ < -0.5 ? h : mix6(h, 1.15 + 0.5 * step(0, 9, in_) + rough(x, n3, seed, 0.35) * 0.55, step(-0.12, 0.3, in_));
  }, "ice"),
  // A crater so wide that only its near rim, its floor and its far wall are seen.
  crater: /* @__PURE__ */ __name((h, x, n3, seed) => {
    const wide2 = 5.4, d = Math.hypot(x - of(seed, 1) * 7, (n3 - 11.2) * 1.12) / wide2 + rough(x, n3, seed, 0.5) * 0.3;
    if (d > 1.9) return h;
    const floor = -2.1 + rough(x, n3, seed, 0.6) * 0.5 + 1.5 * Math.exp(-((d / 0.13) ** 2)), wall = mix6(floor, 1.35 + rough(x, n3, seed, 1.1) * 0.5, step(0.62, 0.98, d) ** 1.3);
    return d < 1 ? wall : mix6(wall, h, step(1, 1.55, d));
  }, "crater"),
  // Two steps down on each side, and level at the bottom: a river runs there once there is water.
  canyon: /* @__PURE__ */ __name((h, x, n3, seed) => {
    const off = Math.abs(n3 - line(x, seed, 7.7, 0.95)) + rough(x, n3, seed, 0.8) * 1.1, top = mix6(h, 0.5 + rough(x, n3, seed, 0.3) * 0.5, step(5.2, 3, off) * step(4.6, 6, n3));
    if (off > 2.4) return top;
    return Math.min(top, mix6(mix6(-3.3, -1.45, step(0.75, 1.05, off)), top, step(1.65, 1.95, off)));
  }, "canyon"),
  mountain: /* @__PURE__ */ __name((h, x, n3, seed) => {
    const at = of(seed, 1) * 6, X = x - at, N3 = n3 - 12.4, d = Math.hypot(X, N3 * 1.05), turn = Math.atan2(N3, X), rib = 1 - Math.abs(Math.sin(turn * 4.5 + of(seed, 2) * 6 + rough(x, n3, seed, 0.35) * 5)), up = step(8.4, 0.4, d + rough(x, n3, seed, 0.45) * 1.6);
    return h * (1 - up) + 6.6 * up ** 1.55 * (0.8 + 0.2 * rib) + rough(x, n3, seed, 1.2) * 0.8 * up;
  }, "mountain"),
  // The low ground in front comes close, and is lower: the sea is there with the first water there is.
  shore: /* @__PURE__ */ __name((h, x, n3, seed) => {
    const out = x * 0.86 - n3 * 0.52 + 1.1 * Math.sin(n3 * 0.5 + of(seed, 1) * 9) + rough(x, n3, seed, 0.5) * 2.2;
    return mix6(h, Math.min(h, -1.9 + 0.5 * rough(x, n3, seed, 0.8)), step(4.3, 7.4, out));
  }, "shore"),
  plain: /* @__PURE__ */ __name((h, x, n3) => mix6(h, 0.22 + (h - 0.22) * 0.28, step(3.4, 5.6, n3)), "plain")
};
var LOOKS = Object.freeze({ ice: { tilt: 32 }, crater: { tilt: 30 }, canyon: { tilt: 32 }, mountain: { tilt: 18 } });
var NEARS = Object.freeze(Object.keys(SHAPES));
var nearAt = /* @__PURE__ */ __name((near, h, x, n3, seed) => SHAPES[near]?.(h, x, n3, seed) ?? h, "nearAt");

// src/Game/Space/ground/land.js
var SIZE = 0.8;
var MIDDLE2 = Object.freeze({ x: -0.55, y: 0.15 });
var PAD = 0.17;
var EDGE2 = 48;
var clamp5 = /* @__PURE__ */ __name((v, a, b) => v < a ? a : v > b ? b : v, "clamp");
var mix6 = /* @__PURE__ */ __name((a, b, t) => a + (b - a) * t, "mix");
var step = /* @__PURE__ */ __name((a, b, v) => {
  const t = clamp5((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}, "step");
var hash2 = /* @__PURE__ */ __name((x, y, z) => {
  let n3 = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2246822519) | 0;
  n3 = Math.imul(n3 ^ n3 >>> 13, 1274126177);
  return ((n3 ^ n3 >>> 16) & 16777215) / 16777216;
}, "hash");
var ease = /* @__PURE__ */ __name((u) => u * u * u * (u * (u * 6 - 15) + 10), "ease");
var noise2 = /* @__PURE__ */ __name((x, y, z) => {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = ease(x - X), v = ease(y - Y), w = ease(z - Z);
  const near = mix6(mix6(hash2(X, Y, Z), hash2(X + 1, Y, Z), u), mix6(hash2(X, Y + 1, Z), hash2(X + 1, Y + 1, Z), u), v), far = mix6(mix6(hash2(X, Y, Z + 1), hash2(X + 1, Y, Z + 1), u), mix6(hash2(X, Y + 1, Z + 1), hash2(X + 1, Y + 1, Z + 1), u), v);
  return mix6(near, far, w);
}, "noise");
var cloudy2 = /* @__PURE__ */ __name((x, y, z, turns) => {
  let sum = 0, size = 0.5, all = 0;
  for (let n3 = 0; n3 < turns; n3 += 1) {
    sum += size * noise2(x, y, z);
    all += size;
    size *= 0.5;
    const X = x * 1.6 + y * 1.2 + 7.1, Y = -x * 1.2 + y * 1.6 + 3.3;
    x = X;
    y = Y;
    z = z * 2.01 + 1.7;
  }
  return sum / all;
}, "cloudy");
var CRATERS = [[-7.2, 3.6, 1.25], [-7, -3.4, 0.9], [1.2, -5.7, 0.55], [-4.4, 6.6, 0.8], [6.8, 6.4, 1.1], [-10, 0.2, 1], [-4.2, -6.6, 0.6]];
var LEVEL = [0, 0, 4.35, 5.4, 6.75];
var ringsOf = /* @__PURE__ */ __name((...plots) => {
  const last = plots.flat().reduce((most, one2) => Math.max(most, one2?.at ?? one2 ?? 0), 0);
  let rings = 2;
  while (rings < RINGS_MOST && last >= plotsWithin(rings)) rings += 1;
  return rings;
}, "ringsOf");
var landAt = /* @__PURE__ */ __name((x, y, seed = 0, lush = false, near = "", rings = 2) => {
  const n3 = -y, a = seed ? (hash2(seed, 3, 1) - 0.5) * 400 : 0, b = seed ? (hash2(seed, 5, 2) - 0.5) * 400 : 0;
  const w = cloudy2(x * 0.3 + 3 + a, n3 * 0.3 + 8 + b, 1, 4) - 0.5;
  let h = (cloudy2(x * 0.26 + w + 11 + a, n3 * 0.26 + 4 + w + b, 2, 8) - 0.5) * 1.9 + 0.12;
  const back = step(3.6, 9.5, n3 + 1.3 * Math.sin(x * 0.42 + 1 + a) - 0.1 * Math.abs(x));
  if (back > 0) {
    const ridge = 1 - Math.abs(2 * cloudy2(x * 0.3 + 20 + a, n3 * 0.3 + 2 + b, 3, 8) - 1);
    h += 2.7 * back * (0.22 + 1.05 * ridge ** 3);
  }
  h -= 1.75 * step(4.2, 8.2, x * 0.92 - n3 * 0.42 + w * 3);
  h -= 1.05 * Math.exp(-(((n3 + 7 + 0.9 * Math.sin(x * 0.45 + 0.6) + w * 1.5) / 1.25) ** 2)) * step(-9, 1, x);
  for (let k = 0; k < CRATERS.length && !lush; k += 1) {
    const [cx, cn, r] = CRATERS[k];
    let d = Math.hypot(x - cx, n3 - cn) / r;
    if (d > 2.4) continue;
    d += (cloudy2(x * 1.5 + a, n3 * 1.5 + b, k, 3) - 0.5) * 0.35;
    h += 0.36 * r * (Math.exp(-((d - 1) ** 2) * 10) - 1.35 * Math.exp(-d * d * 2.4));
  }
  if (near) h = nearAt(near, h, x, n3, seed);
  const far = Math.hypot(x - MIDDLE2.x, (y - MIDDLE2.y) * 1.04);
  if (far < LEVEL[rings] + 2.65) {
    const flat = step(LEVEL[rings] + (rings > 2 ? 1.3 : 1.75), LEVEL[rings], far + (cloudy2(x * 0.9 + a, n3 * 0.9 + b, 4, 3) - 0.5) * 0.9);
    if (flat > 0) h = mix6(h, 0.12 + 0.07 * (cloudy2(x, n3, 9, 4) - 0.5), flat);
  }
  return h + (cloudy2(x * 7, n3 * 7, 3, 4) - 0.5) * 0.035;
}, "landAt");
var DRY = -9;
var seaOf = /* @__PURE__ */ __name(({ water: has = 0, air = 1 } = {}, water = has * step(0.04, 0.2, air)) => water < 0.1 ? DRY : mix6(-2.6, -0.3, step(0.08, 0.95, water) ** 0.52), "seaOf");
var wide = /* @__PURE__ */ __name((u) => EDGE2 * (0.36 * u + 0.64 * u ** 5), "wide");
var from = /* @__PURE__ */ __name((x) => {
  let u = clamp5(x / EDGE2, -1, 1);
  u = Math.sign(u) * Math.abs(u) ** 0.45;
  for (let n3 = 0; n3 < 20; n3 += 1) u -= (wide(u) - x) / (EDGE2 * (0.36 + 3.2 * u ** 4));
  return u;
}, "from");
var netLine = /* @__PURE__ */ __name((many2) => Float32Array.from({ length: many2 + 1 }, (_, n3) => wide(n3 / many2 * 2 - 1)), "netLine");
var netPlace = /* @__PURE__ */ __name((x, many2) => clamp5((from(x) + 1) / 2 * many2, 0, many2 - 1e-4), "netPlace");
function* landNet(many2, seed = 0, at = landAt) {
  const line2 = netLine(many2), side = many2 + 1, height = new Float32Array(side * side);
  for (let row6 = 0; row6 < side; row6 += 1) {
    for (let col = 0; col < side; col += 1) height[row6 * side + col] = at(line2[col], line2[row6], seed);
    if (row6 % 4 === 3) yield row6 / side;
  }
  return { many: many2, line: line2, height };
}
__name(landNet, "landNet");
var heightOn = /* @__PURE__ */ __name(({ many: many2, height }, x, y) => {
  const u = netPlace(x, many2), v = netPlace(y, many2), i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, side = many2 + 1, o = j * side + i;
  return mix6(mix6(height[o], height[o + 1], s), mix6(height[o + side], height[o + side + 1], s), t);
}, "heightOn");

// src/Game/Space/walk/outside.js
var WINDWARD = Object.freeze([-0.818, 0.575]);
var OUTSIDE = Object.freeze((() => {
  const out = [];
  for (let n3 = 0; n3 < 900 && out.length < 118; n3 += 1) {
    const q = [[2.62, 0.34, 78], [3.72, 0.42, 92], [1.15, 0.5, 44]][Math.floor(hash2(n3, 1, 86) * 2.9999)], a = q[0] + (hash2(n3, 2, 86) + hash2(n3, 3, 86) - 1) * q[1] * 1.25, r = 3.6 + 5.6 * hash2(n3, 4, 86) ** 1.8, off = 104 + r + q[2] * hash2(n3, 5, 86) ** 1.7 * (1 - 0.55 * Math.min(1, Math.abs(a - q[0]) / q[1])), x = Math.sin(a) * off, z = -Math.cos(a) * off;
    if (z > 0 && Math.abs(x) < 11 + r) continue;
    if (out.some((one2) => Math.hypot(one2.x - x, one2.z - z) < (one2.r + r) * 0.9)) continue;
    const luck2 = hash2(n3, 6, 86);
    out.push(Object.freeze({ x, z, r, tall: r * (1.9 + 1.5 * hash2(n3, 7, 86)), luck: luck2 }));
  }
  return out;
})());
var drifted = /* @__PURE__ */ __name((x, z) => {
  let high = 0;
  for (const one2 of OUTSIDE) {
    const dx = x - one2.x, dz = z - one2.z;
    if (Math.abs(dx) > 16 || Math.abs(dz) > 16) continue;
    const off = Math.hypot(dx, dz), side = 0.5 + 0.5 * ((dx * WINDWARD[0] + dz * WINDWARD[1]) / Math.max(off, 0.1)), reach = 2.2 + 6.5 * side, t = Math.max(0, 1 - Math.max(0, off - one2.r * 0.8) / reach);
    high = Math.max(high, (0.35 + 2.1 * side) * t * t);
  }
  return high;
}, "drifted");

// src/Game/Space/open/dunes.js
var clamp6 = /* @__PURE__ */ __name((v, low, high) => v < low ? low : v > high ? high : v, "clamp");
var mix7 = /* @__PURE__ */ __name((a, b, t) => a + (b - a) * t, "mix");
var smooth6 = /* @__PURE__ */ __name((from3, to, v) => {
  const t = clamp6((v - from3) / (to - from3), 0, 1);
  return t * t * (3 - 2 * t);
}, "smooth");
var WIND = Object.freeze([0.3511, 0.8948, -0.2759]);
var BACK = 0.76;
var SLIDES = 0.47;
var profile = /* @__PURE__ */ __name((t) => t < BACK ? ((u) => u * u * (1.9 - 0.9 * u))(t / BACK) : ((u) => 1 - u * (1.32 - 0.32 * u * u))((t - BACK) / (1 - BACK)), "profile");
var it2 = { high: 0, sand: 0 };
var duned = /* @__PURE__ */ __name((ripple2, X, Y, Z, ground, fine, { apart, high }, clear = 1) => {
  const lies2 = ripple2(X / 21e3 + 4, Y / 21e3, Z / 21e3 + 9) + 0.5 * ripple2(X / 6100, Y / 6100 + 7, Z / 6100), much = smooth6(-0.3, 0.26, lies2) * clear;
  if (much <= 0) {
    it2.high = ground;
    it2.sand = 0;
    return it2;
  }
  const along = X * WIND[0] + Y * WIND[1] + Z * WIND[2];
  let sum = 0, share = 0;
  for (const [far, tall, bend2, n3, least] of [[apart, high, 0.62, 3, 0], [apart * 0.23, high * 0.17, 0.5, 11, 0.12]]) {
    const near = 1 - smooth6(far * 0.16, far * 0.42, fine);
    if (near <= 0) break;
    const size = clamp6(0.5 + 1.25 * ripple2(X / (far * 1.15) + n3, Y / (far * 1.15), Z / (far * 1.15) - n3) + 0.75 * (much - 0.55), 0, 1), sway = ripple2(X / (far * 2.7) - n3, Y / (far * 2.7), Z / (far * 2.7) + n3) * 2.3 + 0.34 * ripple2(X / (far * 0.6), Y / (far * 0.6) + n3, Z / (far * 0.6));
    const at = along / far + sway * bend2 + 0.24 * size, t = at - Math.floor(at), tall_ = Math.min(tall * size * mix7(1, 0.72, least), far * (1 - BACK) * SLIDES), one2 = profile(t) * tall_ - tall * (mix7(0.34, 0.02, much) + (n3 === 3 ? 0.5 * Math.max(0, ripple2(X / (far * 1.9) + 31, Y / (far * 1.9), Z / (far * 1.9) + 5)) : 0));
    if (n3 === 3) {
      const lay = Math.max(0, one2);
      sum = lay * lay / (lay + high * 0.16) * near;
      share = smooth6(0, 1.1, sum);
    } else sum += Math.max(0, one2 + tall * 0.1) * share * near * mix7(1, 0.35, smooth6(high * 0.45, high, sum));
  }
  it2.high = ground + sum;
  it2.sand = share;
  return it2;
}, "duned");
var landRound = /* @__PURE__ */ __name((town, radius) => {
  const k = Math.PI / 180, la = town.lat * k, lo = town.lng * k, up = [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], east = [Math.cos(lo), 0, -Math.sin(lo)], south = [Math.sin(la) * Math.sin(lo), -Math.cos(la), Math.sin(la) * Math.cos(lo)], out = { off: 0, bank: 0, keep: 1, pass: 1 }, by = /* @__PURE__ */ __name((a, x, y, z) => (a[0] * x + a[1] * y + a[2] * z) * radius, "by");
  return { up, at(x, y, z) {
    if (x * up[0] + y * up[1] + z * up[2] < 1 - (3200 / radius) ** 2 / 2) return null;
    const e = by(east, x, y, z), s = by(south, x, y, z), off = Math.hypot(e, s), a = Math.atan2(e, -s);
    out.off = off;
    out.keep = 1;
    out.bank = 0;
    let near = 1e9;
    for (let n3 = 1; n3 < town.road.length; n3 += 1) {
      const [ax, az] = town.road[n3 - 1], bx = town.road[n3][0] - ax, bz = town.road[n3][1] - az, t = clamp6(((e - ax) * bx + (s - az) * bz) / (bx * bx + bz * bz), 0, 1);
      near = Math.min(near, Math.hypot(e - ax - bx * t, s - az - bz * t));
    }
    out.keep = smooth6(16, 75, near);
    out.pass = smooth6(62, 135, near);
    if (off < 210 && off > 84) {
      const lies2 = clamp6(0.52 + 0.45 * Math.cos(a - 4.1) + 0.24 * Math.sin(a * 5 + 1) + 0.14 * Math.sin(a * 11), 0, 1.15), gate = s > 0 ? smooth6(9, 34, Math.abs(e)) : 1;
      out.bank = 9.2 * lies2 * gate * (1 - smooth6(101, 118 + 80 * lies2, off)) ** 1.35 * smooth6(84, 96, off) + drifted(e, s) * gate;
    }
    return out;
  } };
}, "landRound");
var SANDSTONE = Object.freeze([
  [34, 0.46, [0.36, 0.19, 0.08], [0.5, 0.29, 0.125]],
  [52, 0.34, [0.42, 0.24, 0.1], [0.6, 0.38, 0.18]],
  [22, 0.5, [0.24, 0.11, 0.045], [0.44, 0.22, 0.085]],
  [44, 0.4, [0.46, 0.27, 0.12], [0.64, 0.42, 0.2]],
  [70, 0.3, [0.34, 0.18, 0.075], [0.54, 0.32, 0.14]],
  [28, 0.55, [0.6, 0.43, 0.24], [0.76, 0.58, 0.35]],
  [38, 0.42, [0.3, 0.15, 0.06], [0.5, 0.27, 0.11]],
  [60, 0.36, [0.43, 0.25, 0.11], [0.62, 0.4, 0.19]],
  [26, 0.5, [0.22, 0.1, 0.045], [0.42, 0.21, 0.085]]
]);

// src/Game/Space/open/mere.js
var smooth7 = /* @__PURE__ */ __name((from3, to, v) => {
  const t = Math.max(0, Math.min(1, (v - from3) / (to - from3)));
  return t * t * (3 - 2 * t);
}, "smooth");
var REACH = Object.freeze([1700, 3600]);
var both = /* @__PURE__ */ __name((a, b, k) => {
  const h = Math.max(0, k - Math.abs(a - b)) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}, "both");
var shoreOff = /* @__PURE__ */ __name((ripple2, { lobes, shore }, e, s) => {
  let q = 1e9;
  for (const [x, z, r] of lobes) {
    const one2 = Math.hypot(e - x, s - z) - r;
    q = q > 1e8 ? one2 : both(q, one2, 260);
  }
  const own = smooth7(70, 330, Math.hypot(e - shore[0], s - shore[1]));
  return q + own * (ripple2(e / 330 + 3, s / 330, 5) * 105 + ripple2(e / 90, s / 90 + 7, 2) * 26) + ripple2(e / 24, 4, s / 24) * 4 * (0.3 + 0.7 * own);
}, "shoreOff");
var mereLand = /* @__PURE__ */ __name((ripple2, mere, e, s, q, fine) => {
  if (q <= 0) {
    let bed2 = -11 * (1 - Math.exp(q * 0.014)) - 0.25 * smooth7(0, -2, q);
    for (const [x, z, r, high] of mere.isles) {
      const off = Math.hypot(e - x, s - z) / r;
      if (off < 2) bed2 = Math.max(bed2, high * (1 - off * off) * (off < 1 ? 1 : 1.6) + (off < 1.2 && fine < 6 ? ripple2(e / 9, s / 9, r) * 0.5 : 0));
    }
    return bed2;
  }
  const own = smooth7(60, 240, q), far = smooth7(220, 1100, q);
  let up = 1.35 * smooth7(0, 15, q) + 0.5 * smooth7(10, 50, q) + 7 * smooth7(75, 420, q) + own * (ripple2(e / 210, s / 210, 1) * 7 * (0.35 + far) + (fine < 30 ? ripple2(e / 61, s / 61, 8) * 2.1 : 0));
  up += far * (Math.max(0, 0.34 + 1.15 * ripple2(e / 1150 + 5, s / 1150, 3)) * 120 + ripple2(e / 420, 9, s / 420) * 26);
  if (fine < 9) up += ripple2(e / 17, s / 17, 4) * (0.16 + 0.5 * own) * smooth7(4, 20, q);
  if (fine < 2.5) up += ripple2(e / 5.3, 2, s / 5.3) * 0.09 * smooth7(3, 12, q);
  return Math.max(up, 0.2 * smooth7(0, 6, q));
}, "mereLand");
var mereRound = /* @__PURE__ */ __name((ripple2, mere, radius) => {
  const k = Math.PI / 180, la = mere.lat * k, lo = mere.lng * k, up = [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], east = [Math.cos(lo), 0, -Math.sin(lo)], south = [Math.sin(la) * Math.sin(lo), -Math.cos(la), Math.sin(la) * Math.cos(lo)], by = /* @__PURE__ */ __name((a, x, y, z) => (a[0] * x + a[1] * y + a[2] * z) * radius, "by"), out = { off: 0, q: 0, high: 0, far: 0, e: 0, s: 0 }, wide2 = Math.max(...mere.lobes.map(([x, z, r]) => Math.hypot(x, z) + r)) + REACH[1] + 200, least = 1 - (wide2 / radius) ** 2 / 2;
  return { up, at(x, y, z, fine = 0) {
    if (x * up[0] + y * up[1] + z * up[2] < least) return null;
    const e = by(east, x, y, z), s = by(south, x, y, z), q = shoreOff(ripple2, mere, e, s);
    if (q > REACH[1]) return null;
    out.e = e;
    out.s = s;
    out.off = Math.hypot(e, s);
    out.q = q;
    out.far = smooth7(...REACH, q);
    out.high = mereLand(ripple2, mere, e, s, q, fine);
    return out;
  } };
}, "mereRound");

// src/Game/Space/open/tiles.js
var SIDE2 = 32;
var REACH2 = 1.75;
var FACES = [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]];
var Q = Math.PI / 4;
var placeOf = /* @__PURE__ */ __name((face2, a, b, out) => {
  const [m, r, u] = FACES[face2], s = Math.tan(a * Q), t = Math.tan(b * Q), k = 1 / Math.sqrt(1 + s * s + t * t);
  for (let n3 = 0; n3 < 3; n3 += 1) out[n3] = (m[n3] + r[n3] * s + u[n3] * t) * k;
  return out;
}, "placeOf");
var faceAt = /* @__PURE__ */ __name((x, y, z, radius, out, whole3 = false) => {
  const a = Math.abs(x), b = Math.abs(y), c = Math.abs(z), face2 = c >= a && c >= b ? z > 0 ? 0 : 2 : a >= b ? x > 0 ? 1 : 3 : y > 0 ? 4 : 5, [m, r, u] = FACES[face2], on = m[0] * x + m[1] * y + m[2] * z;
  out[0] = face2;
  for (let n3 = 1; n3 < 3; n3 += 1) {
    const w = n3 === 1 ? r : u, far = Math.atan2(w[0] * x + w[1] * y + w[2] * z, on) * radius;
    out[n3] = whole3 ? far : (far % PERIOD + PERIOD) % PERIOD;
  }
  return out;
}, "faceAt");
var readName = /* @__PURE__ */ __name((name) => name.split("/").map(Number), "readName");
var middleOf2 = /* @__PURE__ */ __name((face2, cut, i, j, out = [0, 0, 0]) => {
  const s = 2 / 2 ** cut;
  return placeOf(face2, -1 + (i + 0.5) * s, -1 + (j + 0.5) * s, out);
}, "middleOf");
var longOf = /* @__PURE__ */ __name((cut, radius) => radius * Math.PI / 2 / 2 ** cut, "longOf");
var row3 = SIDE2 + 1;
var ROUND2 = [];
for (let n3 = 0; n3 < SIDE2; n3 += 1) ROUND2.push(n3);
for (let n3 = 0; n3 < SIDE2; n3 += 1) ROUND2.push(n3 * row3 + SIDE2);
for (let n3 = SIDE2; n3 > 0; n3 -= 1) ROUND2.push(SIDE2 * row3 + n3);
for (let n3 = SIDE2; n3 > 0; n3 -= 1) ROUND2.push(n3 * row3);
var POINTS = row3 * row3 + ROUND2.length;
var PERIOD = 1e4;
var makePiece = /* @__PURE__ */ __name((heights2, name) => {
  const [face2, cut, i0, j0] = readName(name), { radius } = heights2, s = 2 / 2 ** cut, long2 = longOf(cut, radius), step2 = long2 / SIDE2, wide2 = SIDE2 + 3, many2 = wide2 * wide2, places = new Float64Array(many2 * 3), high = new Float64Array(many2), water = new Float64Array(many2), p = [0, 0, 0], middle = [0, 0, 0];
  const position = new Float32Array(POINTS * 3), normal = new Float32Array(POINTS * 3), hue = new Float32Array(POINTS * 3), spot2 = new Float32Array(POINTS * 2), low = new Float32Array(POINTS * 2), over_ = new Float32Array(POINTS).fill(99), patch = new Float32Array(POINTS * 2), near = heights2.plates ? new Float32Array(POINTS * 3) : null, from3 = near && new Float32Array(POINTS * 3);
  let least = Infinity, most = -Infinity, wet = false;
  for (let j = -1; j <= SIDE2 + 1; j += 1) for (let i = -1; i <= SIDE2 + 1; i += 1) {
    placeOf(face2, -1 + (i0 + i / SIDE2) * s, -1 + (j0 + j / SIDE2) * s, p);
    const inside2 = i >= 0 && j >= 0 && i <= SIDE2 && j <= SIDE2, it10 = heights2.at(p[0], p[1], p[2], step2, inside2), n3 = (j + 1) * wide2 + i + 1;
    high[n3] = it10.high;
    water[n3] = it10.water;
    places[n3 * 3] = p[0];
    places[n3 * 3 + 1] = p[1];
    places[n3 * 3 + 2] = p[2];
    if (inside2) {
      hue.set(it10.hue, (j * row3 + i) * 3);
      patch.set(it10.patch, (j * row3 + i) * 2);
      if (it10.high < least) least = it10.high;
      if (it10.high > most) most = it10.high;
      if (it10.water > it10.high) wet = true;
    }
  }
  let rough2 = high;
  if (near && cut > 0) {
    rough2 = Float64Array.from(high);
    for (let j = 0; j <= SIDE2; j += 2) for (let i = 0; i <= SIDE2; i += 2) {
      const n3 = (j + 1) * wide2 + i + 1;
      rough2[n3] = heights2.at(places[n3 * 3], places[n3 * 3 + 1], places[n3 * 3 + 2], step2 * 2).high;
    }
  }
  middleOf2(face2, cut, i0, j0, middle);
  const mid = radius + high[((SIDE2 >> 1) + 1) * wide2 + (SIDE2 >> 1) + 1];
  for (let n3 = 0; n3 < 3; n3 += 1) middle[n3] *= mid;
  const at = /* @__PURE__ */ __name((n3, a) => places[n3 * 3 + a] * (radius + high[n3]) - middle[a], "at"), sx = ((-1 + i0 * s) * Q * radius % PERIOD + PERIOD) % PERIOD, sy = ((-1 + j0 * s) * Q * radius % PERIOD + PERIOD) % PERIOD, range = long2 * 2 * REACH2;
  for (let j = 0; j <= SIDE2; j += 1) for (let i = 0; i <= SIDE2; i += 1) {
    const n3 = (j + 1) * wide2 + i + 1, o = j * row3 + i, ax = at(n3 + 1, 0) - at(n3 - 1, 0), ay = at(n3 + 1, 1) - at(n3 - 1, 1), az = at(n3 + 1, 2) - at(n3 - 1, 2), bx = at(n3 + wide2, 0) - at(n3 - wide2, 0), by = at(n3 + wide2, 1) - at(n3 - wide2, 1), bz = at(n3 + wide2, 2) - at(n3 - wide2, 2);
    let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l;
    ny /= l;
    nz /= l;
    position[o * 3] = at(n3, 0);
    position[o * 3 + 1] = at(n3, 1);
    position[o * 3 + 2] = at(n3, 2);
    normal[o * 3] = nx;
    normal[o * 3 + 1] = ny;
    normal[o * 3 + 2] = nz;
    over_[o] = Math.min(99, high[n3] - water[n3]);
    spot2[o * 2] = sx + i * step2;
    spot2[o * 2 + 1] = sy + j * step2;
    const io = i % 2, jo = j % 2;
    let over = 0;
    if (io && jo) {
      const way = ((i - 1) / 2 + (j - 1) / 2 + i0 % 2 * (SIDE2 / 2) + j0 % 2 * (SIDE2 / 2)) % 2;
      over = way ? (rough2[n3 - wide2 + 1] + rough2[n3 + wide2 - 1]) / 2 : (rough2[n3 - wide2 - 1] + rough2[n3 + wide2 + 1]) / 2;
    } else if (io) over = (rough2[n3 - 1] + rough2[n3 + 1]) / 2;
    else if (jo) over = (rough2[n3 - wide2] + rough2[n3 + wide2]) / 2;
    else over = rough2[n3];
    low[o * 2] = cut > 0 ? high[n3] - over : 0;
    low[o * 2 + 1] = range;
  }
  const hangs = Math.max(step2 * 1.5, (most - least) * 0.12);
  for (let n3 = 0; n3 < ROUND2.length; n3 += 1) {
    const a = ROUND2[n3], b = row3 * row3 + n3, i = a % row3, j = (a - i) / row3, q = (j + 1) * wide2 + i + 1, down = heights2.clear && step2 > 20 && water[q] - high[q] > 1 ? 0 : hangs;
    for (let k = 0; k < 3; k += 1) {
      position[b * 3 + k] = position[a * 3 + k] - places[q * 3 + k] * down;
      normal[b * 3 + k] = normal[a * 3 + k];
      hue[b * 3 + k] = hue[a * 3 + k];
    }
    over_[b] = over_[a];
    for (let k = 0; k < 2; k += 1) {
      patch[b * 2 + k] = patch[a * 2 + k];
      spot2[b * 2 + k] = spot2[a * 2 + k];
      low[b * 2 + k] = low[a * 2 + k];
    }
  }
  if (near) {
    const its2 = middleOf2(face2, cut, i0, j0).map((v) => Math.round(v * radius));
    for (let n3 = 0; n3 < POINTS; n3 += 1) {
      const a = n3 < row3 * row3 ? n3 : ROUND2[n3 - row3 * row3], i = a % row3, q = ((a - i) / row3 + 1) * wide2 + i + 1;
      for (let k = 0; k < 3; k += 1) {
        from3[n3 * 3 + k] = its2[k];
        near[n3 * 3 + k] = places[q * 3 + k] * radius - its2[k];
      }
    }
  }
  let sheet = null;
  if (wet) {
    sheet = { position: new Float32Array(row3 * row3 * 3), over: new Float32Array(row3 * row3) };
    for (let j = 0; j <= SIDE2; j += 1) for (let i = 0; i <= SIDE2; i += 1) {
      const n3 = (j + 1) * wide2 + i + 1, o = j * row3 + i, level = Math.max(water[n3], high[n3] - 60);
      for (let a = 0; a < 3; a += 1) sheet.position[o * 3 + a] = places[n3 * 3 + a] * (radius + level) - middle[a];
      sheet.over[o] = water[n3] - high[n3];
    }
  }
  return { name, middle, position, normal, hue, spot: spot2, low, dry: over_, patch, near, from: from3, water: sheet, least, most };
}, "makePiece");
var pointsIn = /* @__PURE__ */ __name((name, radius) => {
  const [face2, cut, i0, j0] = readName(name), s = 2 / 2 ** cut, p = [0, 0, 0], places = [];
  for (let j = -1; j <= SIDE2 + 1; j += 1) for (let i = -1; i <= SIDE2 + 1; i += 1) {
    placeOf(face2, -1 + (i0 + i / SIDE2) * s, -1 + (j0 + j / SIDE2) * s, p);
    places.push(...p);
  }
  return { places, step: longOf(cut, radius) / SIDE2 };
}, "pointsIn");

// src/Game/Space/open/shell.js
var clamp7 = /* @__PURE__ */ __name((v, low, high) => v < low ? low : v > high ? high : v, "clamp");
var smooth8 = /* @__PURE__ */ __name((from3, to, v) => {
  const t = clamp7((v - from3) / (to - from3), 0, 1);
  return t * t * (3 - 2 * t);
}, "smooth");
var ALONG = 24;
var ACROSS = 28;
var LONG = PERIOD / ALONG;
var TALL2 = PERIOD / ACROSS;
var spot = [0, 0, 0];
var it3 = { high: 0, deep: 0, rib: 0 };
var dice = /* @__PURE__ */ __name((a, b, c) => {
  let n3 = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 2246822519) | 0;
  n3 = Math.imul(n3 ^ n3 >>> 13, 1274126177);
  return ((n3 ^ n3 >>> 16) & 16777215) / 16777216;
}, "dice");
var plateAt = /* @__PURE__ */ __name((sx, sy, k) => {
  const tall = TALL2 * k, v = sy / tall, u = sx / (LONG * k) - v / 2, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, up = a + b > 1;
  return { i, j, up, sides: up ? [(1 - a) * tall, (1 - b) * tall, (a + b - 1) * tall] : [a * tall, b * tall, (1 - a - b) * tall] };
}, "plateAt");
var sameOne = /* @__PURE__ */ __name((i, j, k = 1) => {
  const n3 = ACROSS / k, m = ALONG / k, w = Math.floor(j / n3);
  return [((i + w * n3 / 2) % m + m) % m, j - w * n3];
}, "sameOne");
var builtAt = /* @__PURE__ */ __name((cloudy4, x, y, z) => {
  const l = Math.hypot(0.52, 0.3, 0.1), a = z, b = y, c = x;
  return (-0.52 * a + 0.3 * b + 0.1 * c) / l + 0.42 * (cloudy4(a * 2.3 + 4, b * 2.3 + 4, c * 2.3 + 4, 4) - 0.5);
}, "builtAt");
var girder = /* @__PURE__ */ __name((way, i, j) => {
  const [a, b] = sameOne(i, j, 2);
  return dice(a, b, 31 + way) < 0.62;
}, "girder");
var FRAME = 7;
var SLOPE = 44;
var TALLEST = 8;
var TOP = 5;
var FLANK = 7;
var HUB = 22;
var BEND = 0.1;
var sloped = /* @__PURE__ */ __name((t) => {
  const e = BEND, k = 1 / (1 - e);
  return t <= 0 ? 0 : t >= 1 ? 1 : t < e ? k * t * t / (2 * e) : t > 1 - e ? 1 - k * (1 - t) * (1 - t) / (2 * e) : k * (t - e / 2);
}, "sloped");
var missing = /* @__PURE__ */ __name((i, j, up, built) => dice(i, j, up ? 7 : 3) < 0.05 + 0.8 * smooth8(0.12, -0.1, built), "missing");
var shelled = /* @__PURE__ */ __name((x, y, z, radius, built, fine, { deep: deep2 }) => {
  faceAt(x, y, z, radius, spot);
  const [, sx, sy] = spot, one2 = plateAt(sx, sy, 1), [i, j] = sameOne(one2.i, one2.j), rim = Math.min(...one2.sides);
  let rib = 0;
  const big = plateAt(sx, sy, 2), flank = Math.max(FLANK, fine * 1.1), ways = big.up ? [[0, big.i + 1, big.j], [1, big.i, big.j + 1], [2, big.i, big.j]] : [[0, big.i, big.j], [1, big.i, big.j], [2, big.i, big.j]];
  ways.forEach(([way, a, b], n3) => {
    if (big.sides[n3] < 30 && girder(way, a, b)) rib = Math.max(rib, 1 - smooth8(TOP, TOP + flank, big.sides[n3]));
  });
  const far = [big.sides[1] + big.sides[2], big.sides[0] + big.sides[2], big.sides[0] + big.sides[1]];
  rib = Math.max(rib, 1 - smooth8(HUB, HUB + flank, Math.min(...far)));
  it3.rib = rib * TALLEST * (1 - smooth8(3.5, 9, fine));
  it3.deep = missing(i, j, one2.up, built) ? deep2 * sloped((rim - FRAME) / SLOPE) * (1 - rib) * (1 - smooth8(14, 30, fine)) : 0;
  it3.high = it3.rib - it3.deep;
  return it3;
}, "shelled");
var SHELL_HEAD = `int once_(int a,int b,int c){int n=a*374761393+b*668265263+c*int(2246822519u);n=(n^int(uint(n)>>13))*1274126177;return (n^int(uint(n)>>16))&0xffffff;}float dice_(vec2 id,int c){return float(once_(int(id.x+.5),int(id.y+.5),c))/16777216.;}
vec3 net_(vec2 g,float k,out vec3 id){vec2 s=vec2(${LONG.toFixed(7)},${TALL2.toFixed(7)})*k;float v=g.y/s.y,u=g.x/s.x-v*.5;vec2 c=floor(vec2(u,v)),f=vec2(u,v)-c;bool up=f.x+f.y>1.;float n=${ACROSS}./k,w=floor(c.y/n);c.y-=w*n;c.x=mod(c.x+w*n*.5,${ALONG}./k);id=vec3(c,up?1.:0.);return (up?vec3(1.-f.x,1.-f.y,f.x+f.y-1.):vec3(f,1.-f.x-f.y))*s.y;}
float least_(vec3 b){return min(b.x,min(b.y,b.z));}float girder_(vec3 id,vec3 b){vec2 m=vec2(${ALONG / 2}.,${ACROSS / 2}.),p=id.xy,q=id.xy;if(id.z>.5){p.x+=1.;if(p.x>=m.x)p.x-=m.x;q.y+=1.;if(q.y>=m.y){q.y-=m.y;q.x=mod(q.x+m.y*.5,m.x);}}
  return min(dice_(p,31)<.62?b.x:1e4,min(dice_(q,32)<.62?b.y:1e4,dice_(id.xy,33)<.62?b.z:1e4));}`;
var SHELL = `{vec3 i1,i2,i3,i4,i5;vec3 b1=net_(g,1.,i1),b2=net_(g,.125,i2),b3=net_(g,.015625,i3),b4=net_(g,.25,i4),b5=net_(g,2.,i5);float e1=least_(b1),e2=least_(b2),e3=least_(b3),e4=least_(b4),px=max(length(fwidth(g))*.7,.004);
  bool open_=dice_(i1.xy,i1.z>.5?7:3)<.05+.8*smoothstep(.12,-.1,vOwn.x);vec3 cb=b5.yxx+b5.zzy;float hub_=least_(cb),beam_=girder_(i5,b5),rib_=max(1.-smoothstep(${TOP}.,${TOP + FLANK}.,beam_),1.-smoothstep(${HUB}.,${HUB + FLANK}.,hub_)),flank_=smoothstep(.03,.2,rib_)*smoothstep(1.,.86,rib_),top_=smoothstep(.86,1.,rib_);
  float fall_=open_?clamp((e1-${FRAME}.)/${SLOPE}.,0.,1.)*(1.-rib_):0.;bool wall_=fall_>.004&&fall_<.996,floor_=fall_>=.996;
  // (Plates, the sheets they are made of, and the panels of those: each a little lighter or darker, with a dark joint between.)
  float t1=dice_(i1.xy,41+int(i1.z)),t2=dice_(i2.xy,43+int(i2.z)),t3=dice_(i3.xy,45+int(i3.z)),fade=smoothstep(3.,.5,px);vec3 metal=mix(vec3(.034,.040,.050),vec3(.125,.137,.155),clamp(.12+.46*t1+.34*t2*smoothstep(26.,5.,px)+.34*(t3-.4)*fade,0.,1.));
  metal*=1.-.62*smoothstep(.22+px,.06,e2)*smoothstep(4.,.5,px)-.42*smoothstep(.045+px,.012,e3)*smoothstep(.5,.05,px);
  // (Old: scratched and pitted, and the dust of ages lies thin in the corners of the sheets.)
  float worn=fine.r*.45+mid.r*.35+tiny.r*.2*some+.1*some;metal*=.62+.75*worn;float dusty_=smoothstep(.46,.72,wide.r*.40+mid.g*.35+fine.b*.25+.16*smoothstep(9.,0.,e2))*(wall_||flank_>.3?0.:1.);metal=mix(metal,vec3(.135,.125,.115)*(.7+.5*fine.g)*mix(1.,grit.z,.5),dusty_*.5);
  rough_=mix(.40+.3*fine.g,.95,dusty_);flat_=.10+.35*dusty_;
  vec3 ember=vec3(1.5,.50,.12),hot_=vec3(2.5,1.15,.30);float alive_=.35+.65*smoothstep(.36,.62,wide.g*.6+vast.r*.4);
  // (How far along the side of a plate it is that lies nearest: what crosses a girder's flank, and the ribs of a slope, stand in line with it.)
  float along_=b1.x<=b1.y&&b1.x<=b1.z?b1.y-b1.z:b1.y<=b1.z?b1.z-b1.x:b1.x-b1.y;along_*=.5774;
  if(flank_>.01||top_>.01){
    // (A girder's flank: posts close together, dark sheets set in between them, and a slot along its foot through which the light comes.)
    float d_=min(beam_-${TOP}.,hub_-${HUB}.)/${FLANK}.,post_=smoothstep(.55+px,.40,abs(fract(along_/3.6)-.5)*3.6),lip_=smoothstep(.14,.08,d_),bone_=max(post_,lip_),slot_=smoothstep(.80-px*.05,.84,d_)*smoothstep(.95+px*.05,.91,d_)*(1.-post_);
    vec3 sheet_=vec3(.030,.033,.039)*(.5+worn)*(.55+.45*smoothstep(.4,1.2,abs(fract(along_/3.6)-.5)*3.6)),iron_=vec3(.105,.114,.130)*(.55+.8*worn);metal=mix(metal,mix(sheet_,iron_,bone_),flank_);dusty_*=1.-flank_;rough_=mix(rough_,mix(.8,.42,bone_),flank_);
    glow_+=(hot_*.85*slot_+ember*.075*exp(-max(0.,.84-d_)*7.)*(1.-.6*bone_))*flank_*alive_;metal*=1.+.18*top_;}
  if(!wall_&&!floor_){
    // (The light of the star, up through the seams between the plates: a thread of it, and what it throws on the metal beside it.)
    float shut_=1.-smoothstep(.02,.2,rib_),wide_=.30,line_=smoothstep(wide_+px,max(0.,wide_-px*.5),e1)*pow(wide_/max(wide_,px),.62)*shut_,torn_=.25+.75*smoothstep(.36,.60,fine.r*.5+mid.b*.5);
    glow_+=(hot_*line_*torn_+ember*(exp(-e1*.55)*.10+exp(-e1*.09)*.016)*shut_)*alive_;
    // (Some of the joints between the sheets let a little of it through as well.)
    float leak_=dice_(floor(i2.xy*.5)+90.,47)<.42?1.:0.,thin_=smoothstep(.055+px,.02,e2)*pow(.055/max(.055,px),.8);glow_+=(hot_*.55*thin_*torn_+ember*exp(-e2*1.6)*.045)*leak_*shut_*alive_*smoothstep(6.,1.,px);
    if(open_)metal*=1.12;
  }else if(wall_){
    // (Down to the inner deck: a slope of ribs and stages, dark at its head and lit from below.)
    float down_=fall_*deepest,stage_=fract(down_/11.6667),band_=smoothstep(.0,.03+px*.06,stage_)*smoothstep(.16+px*.06,.13,stage_),post_=smoothstep(1.1+px,.8,abs(fract(along_/9.+.5)-.5)*9.),strut_=smoothstep(.075+px*.1,.05,abs(fract(along_/9.)-stage_))*smoothstep(3.,.6,px),bone_=max(max(band_,post_),strut_*.8);
    // (Between the ribs it goes in deeper: darker towards them, and at the foot of each stage a slot through which the light comes and runs up the plate behind.)
    float near_=min(min(stage_-.1,1.-stage_)*11.7,min(abs(fract(along_/9.+.5)-.5)*9.-1.,9.)),hollow_=mix(1.,smoothstep(-.2,2.6,near_),smoothstep(3.,.6,px)),pipe_=smoothstep(.8,.3,abs(fract(along_/1.8)-.5)*2.)*smoothstep(1.,.2,px);
    metal=mix(vec3(.040,.043,.050)*(.55+.9*worn)*(.7+.6*t2)*(1.-.35*pipe_)*(.35+.65*hollow_),mix(vec3(.060,.066,.076),vec3(.150,.160,.175),.35*t2+.65*worn)*(.75+.35*smoothstep(1.,.3,abs(fract(along_/9.+.5)-.5)*9.)),bone_);rough_=mix(.85,.45,bone_);
    float up_=exp(-max(0.,stage_-.1)*4.5),lit_=smoothstep(.09,.32,fall_)*(.25+.75*dice_(vec2(floor(along_/9.)+400.,floor(down_/11.6667)+60.),51))*(.18+.82*fall_*fall_);
    glow_+=(1.-bone_)*lit_*(ember*.30*up_*(.5+.5*hollow_)*(.6+.8*mid.r)+hot_*.9*smoothstep(.135+px*.05,.115,stage_)*step(.08,stage_))+ember*bone_*(.012+.07*fall_*fall_*fall_);
  }else{
    float gap_=smoothstep(3.6+px,max(0.,3.-px),e4)*(.35+.65*smoothstep(.34,.6,mid.r*.5+wide.b*.5)),spill_=exp(-max(0.,e4-3.)*.12);
    metal*=.7;glow_+=mix(ember,hot_,.45+.4*fine.r)*gap_*.80+ember*spill_*.16;
  }
  // (From high up all that is within a plate is finer than a point of the picture, and would flicker. There it goes over into its mean, with soft edges; from higher still the plates themselves go over into fields, some brighter and some darker.)
  float broad_=sqrt(abs(gx.x*gy.y-gx.y*gy.x)),mean_=smoothstep(8.,24.,broad_),many_=smoothstep(60.,190.,px);if(mean_>0.){vec3 i6,b6=net_(g,8.,i6);float gone_=.05+.8*smoothstep(.12,-.1,vOwn.x),field_=.8+.4*dice_(i6.xy,61+int(i6.z)),in_=open_?smoothstep(${FRAME + SLOPE * 0.55}-px*.6,${FRAME + SLOPE * 0.55}+px*.6,e1):0.;
    vec3 floor2_=(ember*.13+hot_*.105)*alive_*(.8+.4*mid.r),glow2_=mix(floor2_*in_+ember*(open_?.035:.008)*alive_,floor2_*gone_*.42*field_+ember*.02*alive_,many_),metal2_=mix(vec3(.034,.040,.050),vec3(.125,.137,.155),clamp(.2+.5*t1*(1.-many_)+.25*many_,0.,1.))*(.72+.5*wide.r)*(1.-.45*in_);
    glow_=mix(glow_,glow2_,mean_);metal=mix(metal,metal2_,mean_);rough_=mix(rough_,.7,mean_);flat_*=1.-mean_;}
  c=metal;bare=0.;}`;

// src/Game/Space/open/bog.js
var smooth9 = /* @__PURE__ */ __name((from3, to, v) => {
  const t = Math.max(0, Math.min(1, (v - from3) / (to - from3)));
  return t * t * (3 - 2 * t);
}, "smooth");
var TOP2 = 1.1;
var BANK = 0.09;
var LIP = 0.4;
var it4 = { high: 0, water: 0 };
var HUMPS = Object.freeze([[96, 3.2], [33, 3.2], [11.5, 1.5], [4.1, 0.5]]);
var APART2 = 14;
var lies = /* @__PURE__ */ __name((at, x, z, h) => 1 - smooth9(0.14, 0.3, Math.hypot(at(x + APART2, z) - h, at(x, z + APART2) - h) / APART2), "lies");
var sinks = /* @__PURE__ */ __name((flat, step2) => Math.max(0, 0.95 - flat) * step2 * 1.5, "sinks");
var evens = /* @__PURE__ */ __name((fine) => smooth9(40, 110, fine), "evens");
var PATCHES = Object.freeze([[7300, 1.5], [2900, 1.1], [1150, 0.8], [470, 0.4]]);
var wander = /* @__PURE__ */ __name((ripple2, X, Y, Z) => ripple2(X / 170, Y / 170 + 3, Z / 170) * 9 + ripple2(X / 37, Y / 37 + 5, Z / 37) * 3, "wander");
var RIVERS = Object.freeze([[5200, 42], [950, 11], [310, 4], [120, 1.3]]);
var cracked = /* @__PURE__ */ __name((ripple2, X, Y, Z, fine, heat = 0) => {
  let up = 5;
  for (const [apart, narrow] of RIVERS) {
    const half2 = narrow + (apart * 0.17 - narrow) * heat;
    if (half2 < fine * 1.2) continue;
    const off = (ripple2(X / apart + 31, Y / apart, Z / apart + 7) + 0.09 * ripple2(X / apart * 4.7, Y / apart * 4.7 + 9, Z / apart * 4.7)) * apart * 0.6;
    up = Math.min(up, (Math.abs(off) - half2) * 0.55);
  }
  return Math.max(-3, up);
}, "cracked");
var bogged = /* @__PURE__ */ __name((h, hump, { step: step2, dry, deep: deep2, lava = false }, fine = 0) => {
  const level = Math.round(h / step2) * step2, t = (h - level) / step2, up = dry + hump, top = lava ? 2.2 : TOP2, floor = up > 0 ? top * (1 - Math.exp(-up * 0.8 / top)) : -deep2 * (1 - Math.exp(up * 1.6 / deep2));
  let high = floor;
  const bank = lava ? Math.min(0.5, 0.18 + Math.max(0, fine - 1.4) * 0.1) : BANK;
  if (t > 0.5 - bank) high += (step2 + LIP - floor) * smooth9(0.5 - bank, 0.5, t);
  else if (t < bank / 2 - 0.5) high += (LIP - floor) * smooth9(bank / 2 - 0.5, -0.5, t);
  it4.high = level + high;
  it4.water = level;
  return it4;
}, "bogged");

// src/Game/Space/open/plates.js
var smooth10 = /* @__PURE__ */ __name((from3, to, v) => {
  const t = Math.max(0, Math.min(1, (v - from3) / (to - from3)));
  return t * t * (3 - 2 * t);
}, "smooth");
var PLATES2 = Object.freeze([[5200, 105, 17], [950, 21, 10], [230, 4.4, 4]]);
var OPEN = 0.6;
var BROAD = 0.17;
var TOP3 = 2.6;
var BLOCK = 0.62;
var mixed2 = /* @__PURE__ */ __name((x, y, z) => {
  let n3 = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2246822519) | 0;
  n3 = Math.imul(n3 ^ n3 >>> 13, 1274126177);
  return (n3 ^ n3 >>> 16) >>> 0;
}, "mixed");
var BENDS = [[2300, 430], [610, 150], [83, 24], [17, 4]];
var bent = [0, 0, 0];
var lerp = /* @__PURE__ */ __name((a, b, t) => a + (b - a) * t, "lerp");
var tens = /* @__PURE__ */ __name((h, k) => (h >>> k * 10 & 1023) / 1023, "tens");
var bend = /* @__PURE__ */ __name((X, Y, Z, fine) => {
  bent[0] = bent[1] = bent[2] = 0;
  for (const [far, much] of BENDS) {
    if (far < fine * 2) break;
    const x = X / far, y = Y / far, z = Z / far, i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = x - i, v = y - j, w = z - k, a = mixed2(i, j, k), b = mixed2(i + 1, j, k), c = mixed2(i, j + 1, k), d = mixed2(i + 1, j + 1, k), e = mixed2(i, j, k + 1), f2 = mixed2(i + 1, j, k + 1), g = mixed2(i, j + 1, k + 1), h = mixed2(i + 1, j + 1, k + 1);
    for (let n3 = 0; n3 < 3; n3 += 1) bent[n3] += (lerp(lerp(lerp(tens(a, n3), tens(b, n3), u), lerp(tens(c, n3), tens(d, n3), u), v), lerp(lerp(tens(e, n3), tens(f2, n3), u), lerp(tens(g, n3), tens(h, n3), u), v), w) - 0.5) * much;
  }
  return bent;
}, "bend");
var its = { off: 0, pair: 0, own: 0, ends: 0 };
var seam = /* @__PURE__ */ __name((X, Y, Z, apart) => {
  const x = X / apart, y = Y / apart, z = Z / apart, i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  let d1 = 99, d2 = 99, d3 = 99, h1 = 0, h2 = 0, x1 = 0, y1 = 0, z1 = 0, x2 = 0, y2 = 0, z2 = 0;
  for (let c = -1; c <= 1; c += 1) for (let b = -1; b <= 1; b += 1) for (let a = -1; a <= 1; a += 1) {
    const h = mixed2(i + a, j + b, k + c), px = i + a + 0.1 + 0.8 * (h & 1023) / 1023 - x, py = j + b + 0.1 + 0.8 * (h >>> 10 & 1023) / 1023 - y, pz = k + c + 0.1 + 0.8 * (h >>> 20 & 1023) / 1023 - z, d = px * px + py * py + pz * pz;
    if (d < d1) {
      d3 = d2;
      d2 = d1;
      h2 = h1;
      x2 = x1;
      y2 = y1;
      z2 = z1;
      d1 = d;
      h1 = h;
      x1 = px;
      y1 = py;
      z1 = pz;
    } else if (d < d2) {
      d3 = d2;
      d2 = d;
      h2 = h;
      x2 = px;
      y2 = py;
      z2 = pz;
    } else if (d < d3) d3 = d;
  }
  its.off = (d2 - d1) / (2 * Math.hypot(x2 - x1, y2 - y1, z2 - z1)) * apart;
  its.pair = (Math.imul(h1 + h2 | 0, 1274126177) >>> 20 & 1023) / 1023;
  its.own = (h1 & 1023) / 1023;
  its.ends = Math.min(1, (Math.sqrt(d3) - Math.sqrt(d2)) / 0.22);
  return its;
}, "seam");
var it5 = { up: 0, wall: 0 };
var broken = /* @__PURE__ */ __name((X, Y, Z, fine = 0, heat = 0) => {
  let free = 40, wall = 0, lift = 0;
  const [x, y, z] = bend(X, Y, Z, fine);
  for (const [apart, narrow, tall] of PLATES2) {
    if (apart < fine * 4) continue;
    const { off, pair, own, ends } = seam(X + x, Y + y, Z + z, apart), open = pair < OPEN, half2 = (open ? narrow * (0.35 + 1.4 * pair / OPEN) * (0.4 + 0.6 * ends) : 0) * (1 - heat) + apart * BROAD * heat;
    lift += own * tall * 0.28 * (1 - heat);
    if (half2 > fine * 1.2) free = Math.min(free, off - half2);
    const wide2 = tall * 1.9;
    if (open || off > wide2 || tall < fine) continue;
    const side = tall * BLOCK, block2 = fine < side / 2 ? 0.25 + 1.05 * (mixed2(Math.floor(X / side) + 7, Math.floor(Y / side), Math.floor(Z / side)) & 1023) / 1023 : 0.75;
    wall = Math.max(wall, tall * smooth10(OPEN, 0.85, pair) * (0.3 + 0.7 * ends) * (1 - heat) * (1 - off / wide2) * block2);
  }
  let fell = 0;
  if (free < 0 && free > -5 && fine < 0.8) {
    const h = mixed2(Math.floor(X / 1.9) + 3, Math.floor(Y / 1.9), Math.floor(Z / 1.9)), some = (h & 1023) / 1023;
    if (some > 0.55 - free * 0.08) fell = (0.35 + 1.5 * ((h >>> 10 & 1023) / 1023) ** 2) * smooth10(-5, -1.5, free);
  }
  const part4 = 1 - Math.exp(-Math.max(0, free) * 0.55);
  it5.wall = wall * part4;
  it5.up = (TOP3 + lift) * part4 + it5.wall + fell;
  return it5;
}, "broken");
var n = /* @__PURE__ */ __name((v) => v.toFixed(3), "n");
var SEAMS = `uint mixed_(ivec3 p){uvec3 u=uvec3(p);uint n=u.x*374761393u+u.y*668265263u+u.z*2246822519u;n=(n^(n>>13))*1274126177u;return n^(n>>16);}
vec3 tens_(ivec3 p){uint h=mixed_(p);return vec3(float(h&1023u),float((h>>10)&1023u),float((h>>20)&1023u))/1023.;}
vec3 bend_(int far,float much){int b=10000000/far+1;ivec3 s=ivec3(vFrom)+b*far,q=s/far,o=ivec3(0,1,0);vec3 f=(vec3(s-q*far)+vNear)/float(far);ivec3 i=ivec3(floor(f));f-=vec3(i);i+=q-b;
  return (mix(mix(mix(tens_(i),tens_(i+o.yxx),f.x),mix(tens_(i+o.xyx),tens_(i+o.yyx),f.x),f.y),mix(mix(tens_(i+o.xxy),tens_(i+o.yxy),f.x),mix(tens_(i+o.xyy),tens_(i+o.yyy),f.x),f.y),f.z)-.5)*much;}
vec3 seam_(int apart,vec3 near_){int b=10000000/apart+1;ivec3 s=ivec3(vFrom)+b*apart,q=s/apart;vec3 f=(vec3(s-q*apart)+near_)/float(apart);ivec3 i=ivec3(floor(f));f-=vec3(i);i+=q-b;float d1=99.,d2=99.,d3=99.;uint h1=0u,h2=0u;vec3 p1=vec3(0.),p2=p1;
  for(int n=0;n<27;n++){ivec3 o=ivec3(n%3,(n/3)%3,n/9)-1;uint h=mixed_(i+o);vec3 p=vec3(o)+.1+.8*vec3(float(h&1023u),float((h>>10)&1023u),float((h>>20)&1023u))/1023.-f;float d=dot(p,p);if(d<d1){d3=d2;d2=d1;h2=h1;p2=p1;d1=d;h1=h;p1=p;}else if(d<d2){d3=d2;d2=d;h2=h;p2=p;}else if(d<d3)d3=d;}
  return vec3((d2-d1)/(2.*length(p2-p1))*float(apart),float((((h1+h2)*1274126177u)>>20)&1023u)/1023.,min(1.,(sqrt(d3)-sqrt(d2))/.22));}
/* How much of a crack lies under a point of the picture, and how much of the shade of a wall. */
vec2 torn_(float heat,float rough){vec2 all=vec2(0.);float most=length(fwidth(vNear));vec3 near_=vNear+${BENDS.map(([far, much]) => `bend_(${far},${n(much)})`).join("+")};${PLATES2.map(([apart, narrow, tall]) => `if(most<${n(apart / 6)}){vec3 s=seam_(${apart},near_);float px=clamp(fwidth(s.x),.05,most+.05),open=step(s.y,${n(OPEN)}),half_=mix(open*${n(narrow)}*(.35+s.y*${n(1.4 / OPEN)})*(.4+.6*s.z),${n(apart * BROAD)},heat);if(half_>0.)all.x=max(all.x,smoothstep(half_+px*.8,max(half_-px*.8,0.),s.x+rough*min(half_*.12,1.5))/(1.+px/half_));all.y=max(all.y,(1.-open)*(1.-heat)*smoothstep(${n(OPEN)},.85,s.y)*(.3+.7*s.z)*smoothstep(${n(tall * 1.9)}+px,0.,s.x)/(1.+px/${n(tall)}));}`).join("\n  ")}return all;}`;

// src/Game/Space/open/springs.js
var smooth11 = /* @__PURE__ */ __name((from3, to, v) => {
  const t = Math.max(0, Math.min(1, (v - from3) / (to - from3)));
  return t * t * (3 - 2 * t);
}, "smooth");
var APART3 = 17;
var MORE = 4.2;
var BENDS2 = Object.freeze([[9, 5], [2.9, 0.9]]);
var RIM = 0.62;
var LIP2 = 0.16;
var STAIR = 13;
var LEVEL2 = 0.5;
var EVEN = [3.2, 6.5];
var evens2 = /* @__PURE__ */ __name((fine) => smooth11(EVEN[0], EVEN[1], fine), "evens");
var mixed3 = /* @__PURE__ */ __name((x, y, z) => {
  let n3 = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2246822519) | 0;
  n3 = Math.imul(n3 ^ n3 >>> 13, 1274126177);
  return (n3 ^ n3 >>> 16) >>> 0;
}, "mixed");
var stairs = /* @__PURE__ */ __name((h, X, Y, Z) => {
  const much = 0.8 * smooth11(-0.22, 0.16, ripple(X / 610 + 5, Y / 610, Z / 610)), wob = h + 7 * ripple(X / 240, Y / 240 + 9, Z / 240), n3 = Math.floor(wob / STAIR), f2 = wob / STAIR - n3;
  return h + much * STAIR * (0.18 * f2 + 0.82 * smooth11(0.5, 0.98, f2) - f2);
}, "stairs");
var KEPT = 16384;
var KEY = new Float64Array(KEPT * 3).fill(NaN);
var HIGH = new Float64Array(KEPT);
var HOLD = Array.from({ length: 10 }, () => new Float64Array(27));
var [D, UX, UY, UZ, PX, PY, PZ, CI, CJ, CK] = HOLD;
var whose = null;
var levelAt = /* @__PURE__ */ __name((n3, levelOf) => {
  const i = CI[n3], j = CJ[n3], k = CK[n3], slot = (Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(k, 83492791)) & KEPT - 1, o = slot * 3;
  if (KEY[o] === i && KEY[o + 1] === j && KEY[o + 2] === k) return HIGH[slot];
  const X = PX[n3], Y = PY[n3], Z = PZ[n3], high = Math.round(stairs(levelOf(X, Y, Z), X, Y, Z) / LEVEL2) * LEVEL2;
  KEY[o] = i;
  KEY[o + 1] = j;
  KEY[o + 2] = k;
  HIGH[slot] = high;
  return high;
}, "levelAt");
var many = /* @__PURE__ */ __name((X, Y, Z) => smooth11(-0.3, 0.1, ripple(X / 1700, Y / 1700 + 3, Z / 1700) + 0.45 * ripple(X / 330 + 8, Y / 330, Z / 330)), "many");
var it6 = { high: 0, water: -1e9, off: 0 };
var poolAt = /* @__PURE__ */ __name((X, Y, Z, levelOf) => {
  if (levelOf !== whose) {
    whose = levelOf;
    KEY.fill(NaN);
  }
  let x = X, y = Y, z = Z;
  for (const [far, much] of BENDS2) {
    x += ripple(X / far + 3, Y / far, Z / far) * much;
    y += ripple(X / far, Y / far + 7, Z / far) * much;
    z += ripple(X / far, Y / far, Z / far + 11) * much;
  }
  const i = Math.floor(x / APART3), j = Math.floor(y / APART3), k = Math.floor(z / APART3);
  let first = 0, best = 1e9, n3 = 0;
  for (let c = -1; c <= 1; c += 1) for (let b = -1; b <= 1; b += 1) for (let a = -1; a <= 1; a += 1, n3 += 1) {
    const h = mixed3(i + a, j + b, k + c), sx = (i + a + 0.1 + 0.8 * (h & 1023) / 1023) * APART3, sy = (j + b + 0.1 + 0.8 * (h >>> 10 & 1023) / 1023) * APART3, sz = (k + c + 0.1 + 0.8 * (h >>> 20 & 1023) / 1023) * APART3, dx = x - sx, dy = y - sy, dz = z - sz, d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-6;
    CI[n3] = i + a;
    CJ[n3] = j + b;
    CK[n3] = k + c;
    PX[n3] = sx;
    PY[n3] = sy;
    PZ[n3] = sz;
    D[n3] = d - MORE * (mixed3(i + a + 77, j + b, k + c) & 1023) / 1023;
    UX[n3] = dx / d;
    UY[n3] = dy / d;
    UZ[n3] = dz / d;
    if (D[n3] < best) {
      best = D[n3];
      first = n3;
    }
  }
  const mine = levelAt(first, levelOf), luck2 = (mixed3(CI[first], CJ[first] + 77, CK[first]) & 1023) / 1023;
  let rim = 99, fall = -1e9;
  for (n3 = 0; n3 < 27; n3 += 1) {
    const gap = D[n3] - best;
    if (n3 === first || gap > 14) continue;
    const off = gap / Math.max(0.35, Math.hypot(UX[n3] - UX[first], UY[n3] - UY[first], UZ[n3] - UZ[first]));
    if (off > 9) continue;
    const its2 = levelAt(n3, levelOf), up = its2 - mine;
    if (up > 0.05) {
      const wide2 = Math.min(5, 0.7 + 0.34 * up), t = 1 - off / wide2;
      if (t > 0) fall = Math.max(fall, mine - 0.3 + (up + LIP2 + 0.3) * (0.12 * t + 0.88 * smooth11(0, 1, t) ** 0.85));
    } else if (off < rim) rim = off;
  }
  const wet = luck2 < 0.12 + 0.86 * many(PX[first], PY[first], PZ[first]), deep2 = 0.4 + 0.75 * luck2, in_ = Math.max(0, rim - RIM);
  let high = mine + LIP2 * (1 - 0.35 * smooth11(0, RIM, rim));
  high -= wet ? smooth11(0, 0.9, in_) * (LIP2 * 0.65 + 0.16) + deep2 * (1 - Math.exp(-in_ / 2.2)) : smooth11(0, 0.7, in_) * LIP2 * 0.6;
  it6.high = Math.max(high, fall);
  it6.water = wet ? mine : -1e9;
  it6.off = rim;
  return it6;
}, "poolAt");
var n2 = /* @__PURE__ */ __name((v) => v.toFixed(3), "n");
var POOLS_SEEN = `uniform highp int stays;uint mixed_(ivec3 p){uvec3 u=uvec3(p);uint n=u.x*374761393u+u.y*668265263u+u.z*2246822519u;n=(n^(n>>13))*1274126177u;return n^(n>>16);}
// (Ten times as fine, so that all is counted in whole numbers.)
float some_(int tenths,ivec3 more_){int b=100000000/tenths+1;ivec3 s=ivec3(vFrom)*10+b*tenths,q=s/tenths;return ripple_(q-b+more_,(vec3(s-q*tenths)+vNear*10.)/float(tenths));}
vec3 pool_(vec3 more_){int apart=${APART3},b=10000000/apart+1;ivec3 s=ivec3(vFrom)+b*apart,q=s/apart;vec3 f=(vec3(s-q*apart)+vNear+more_)/float(apart);ivec3 i=ivec3(floor(f));f-=vec3(i);i+=q-b;
  float d1=99.;vec3 u1=vec3(0.),p[27];float d[27];ivec3 me=i;for(int n=0;n<27+stays;n++){ivec3 o=ivec3(n%3,(n/3)%3,n/9)-1;uint h=mixed_(i+o);vec3 r=f-vec3(o)-.1-.8*vec3(float(h&1023u),float((h>>10)&1023u),float((h>>20)&1023u))/1023.;float l=length(r)+1e-6;p[n]=r/l;d[n]=l*float(apart)-${n2(MORE)}*float(mixed_(i+o+ivec3(77,0,0))&1023u)/1023.;if(d[n]<d1||n==0){d1=d[n];u1=p[n];me=i+o;}}
  float rim=99.;for(int n=0;n<27+stays;n++){float gap=d[n]-d1;if(gap>1e-5&&gap<14.)rim=min(rim,gap/max(.35,length(p[n]-u1)));}return vec3(rim,float(mixed_(me+ivec3(0,77,0))&1023u)/1023.,float(mixed_(me)&1023u)/1023.);}
vec3 bent_(){vec3 m=vec3(0.);${BENDS2.map(([far, much]) => `m+=vec3(some_(${Math.round(far * 10)},ivec3(3,0,0)),some_(${Math.round(far * 10)},ivec3(0,7,0)),some_(${Math.round(far * 10)},ivec3(0,0,11)))*${n2(much)};`).join("")}return m;}`;
var heaped = /* @__PURE__ */ __name((X, Y, Z) => ripple(X / 1450 + 2, Y / 1450, Z / 1450 + 9) * 190 + ripple(X / 430, Y / 430 + 6, Z / 430) * 62, "heaped");
var shelf = /* @__PURE__ */ __name((X, Y, Z) => smooth11(0.1, 0.15, ripple(X / 135 + 21, Y / 135, Z / 135 + 5)), "shelf");
var got = { high: 0, water: -1e9, many: 0, much: 0 };
var sprung = /* @__PURE__ */ __name((X, Y, Z, fine, land, less, flat, levelOf) => {
  const some = many(X, Y, Z), much = flat * smooth11(0.03, 0.22, some) * (1 - shelf(X, Y, Z)), even = evens2(fine), part4 = much * (1 - even), bare = (flat > 0 ? land + (stairs(land, X, Y, Z) - land) * flat : land) + less * (1 - 0.7 * much);
  got.many = some;
  got.much = much;
  got.high = bare;
  got.water = -1e9;
  if (part4 <= 0) return got;
  const its2 = poolAt(X, Y, Z, levelOf);
  got.high = bare + (its2.high - bare) * smooth11(0, 0.6, part4);
  if (its2.water > -1e8) got.water = its2.water - Math.max(0, 0.6 - part4) * 12;
  return got;
}, "sprung");

// src/Game/Space/open/steps.js
var clamp8 = /* @__PURE__ */ __name((v, low, high) => v < low ? low : v > high ? high : v, "clamp");
var mix8 = /* @__PURE__ */ __name((a, b, t) => a + (b - a) * t, "mix");
var smooth12 = /* @__PURE__ */ __name((from3, to, v) => {
  const t = clamp8((v - from3) / (to - from3), 0, 1);
  return t * t * (3 - 2 * t);
}, "smooth");
var LEANS = 1.1;
var PATH = 1.5;
var CURVES = [[2700, 1], [1130, 0.52], [430, 0.17], [163, 0.045], [57, 8e-3]];
var it7 = { high: 0, s: 0, path: 0, wood: 0 };
var swell = /* @__PURE__ */ __name((ripple2, X, Y, Z, fine = 0) => {
  let sum = 0;
  for (const [far, much] of CURVES) if (far > fine * 1.5) sum += ripple2(X / far + 13, Y / far + 5, Z / far) * much;
  return sum;
}, "swell");
var REACH3 = 2600;
var landings = /* @__PURE__ */ __name((places, radius, landAt2 = () => 0, tall = () => 0) => {
  const all = places.map(([lng, lat], n3) => {
    const la = lat * Math.PI / 180, lo = lng * Math.PI / 180;
    return { n: n3, up: [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], east: [Math.cos(lo), 0, -Math.sin(lo)], south: [Math.sin(la) * Math.sin(lo), -Math.cos(la), Math.sin(la) * Math.cos(lo)] };
  }), given = { e: 0, s: 0, first: false, level: 0, land: 0 }, levels = [], lands = [], least = 1 - (REACH3 / radius) ** 2 / 2;
  return { all, at(x, y, z) {
    for (const { n: n3, up, east, south } of all) if (x * up[0] + y * up[1] + z * up[2] > least) {
      given.e = (x * east[0] + z * east[2]) * radius;
      given.s = (x * south[0] + y * south[1] + z * south[2]) * radius;
      given.first = n3 === 0;
      given.land = lands[n3] ??= landAt2(...up);
      given.level = n3 === 0 ? FIELD : levels[n3] ??= tall(up, given.land);
      return given;
    }
    return null;
  } };
}, "landings");
var FIELD = 118;
var YARD = 22;
var soft2 = /* @__PURE__ */ __name((v, k) => (v + Math.sqrt(v * v + k * k)) / 2, "soft");
var hollow = /* @__PURE__ */ __name((e, s) => {
  const out = -e, side = Math.hypot(s, 40) - 0.22 * soft2(out, 260);
  return FIELD - 0.27 * soft2(out - 30, 30) * (1 - 0.35 * smooth12(300, 900, out)) + 190 * smooth12(130, 900, side) * smooth12(1900, 700, out) + 150 * smooth12(20, 1e3, -out);
}, "hollow");
var hill = /* @__PURE__ */ __name((land, one2, high) => land * 0.55 + smooth12(0, 90, land) * (high * (one2 + 0.42) + 6), "hill");
var round = /* @__PURE__ */ __name(({ e, s }) => 5.5 + 3.2 * Math.sin(e / 11 + s / 23 + 1.1) + 2.3 * Math.sin(s / 8.5 - e / 31 + 4), "round");
var tallAt = /* @__PURE__ */ __name((one2, small, land, high, near, e, s, rise) => {
  if (!near) return hill(land, one2, high);
  const off = Math.hypot(e, s);
  let h = hill(near.first ? land : mix8(near.land, land, smooth12(200, 1300, off)), one2, high);
  const level = smooth12(27, near.first ? 58 : 420, off), own = near.first ? 1 - smooth12(1300, REACH3 - 100, off) : 0;
  if (own > 0) h = mix8(h, hollow(e, s) + small * high * 0.75, own);
  return level < 1 ? mix8((Math.floor(near.level / rise) + 0.55) * rise, h, level) : h;
}, "tallAt");
var stepped = /* @__PURE__ */ __name((ripple2, X, Y, Z, land, fine, { rise, high }, near) => {
  const one2 = swell(ripple2, X, Y, Z, fine), h = tallAt(one2, near?.first ? one2 - swell(ripple2, X, Y, Z, 500) : 0, land, high, near, near?.e, near?.s, rise), level = near ? smooth12(27, near.first ? 58 : 420, Math.hypot(near.e, near.s)) : 1;
  const s = h / rise;
  let path = Math.abs(ripple2(X / 310 + 3, Y / 310, Z / 310 + 21) + 0.13 * ripple2(X / 47, Y / 47 + 9, Z / 47)) * 310 * 0.62;
  if (near) {
    const off = Math.hypot(near.e, near.s) - YARD, edge = off - round(near);
    path = edge < 0 ? edge : Math.min(path, edge < 3 ? edge : 3 + (edge - 3) * (1.45 + 0.5 * Math.sin(near.e / 21 + 0.7) + 0.4 * Math.sin(near.s / 17 + 2.6)), Math.abs(near.s + (15 * Math.sin(near.e / 47) + 6 * Math.sin(near.e / 17 + 1)) * smooth12(0, 60, off)) + Math.max(0, off - 700));
  }
  it7.wood = level * smooth12(0.13, 0.2, one2 * 0.75 + 0.3 * ripple2(X / 370, Y / 370 + 31, Z / 370));
  if (near?.first) it7.wood = Math.max(it7.wood * smooth12(FIELD, FIELD + 60, h), smooth12(FIELD + 66, FIELD + 84, h + 60 * ripple2(X / 210 + 5, Y / 210, Z / 210) + 24 * ripple2(X / 61, Y / 61, Z / 61)));
  it7.s = s;
  it7.path = path;
  if (s <= 0) {
    it7.high = h;
    return it7;
  }
  const begun2 = near ? smooth12(0, 8, Math.hypot(near.e, near.s) - YARD - round(near)) : 1;
  const k = Math.floor(s), f2 = s - k, lean = fine < 9 ? steepness(ripple2, X, Y, Z, land, high, near, rise) : 0.2, wall = clamp8(Math.max(LEANS, fine * 0.9) * lean / rise, 0.04, 0.6), stair = (k + smooth12(0, wall, f2)) * rise, bund = fine < 1.2 ? 0.16 * smooth12(wall * 0.7, wall, f2) * (1 - smooth12(wall + 0.45 * lean / rise, wall + 0.8 * lean / rise, f2)) : 0;
  it7.high = mix8(mix8(mix8(stair + bund, h + rise * 0.45, it7.wood), h + rise * 0.45, smooth12(PATH + 1.1, PATH * 0.6, path) * begun2), h - rise * 0.4, smooth12(3.5, 14, fine));
  return it7;
}, "stepped");
var stepWood = /* @__PURE__ */ __name(() => it7.wood, "stepWood");
var steepness = /* @__PURE__ */ __name((ripple2, X, Y, Z, land, high, near, rise) => {
  const d = 4, flat = Math.hypot(X, Z) || 1, all = Math.hypot(X, Y, Z), ex = Z / flat, ez = -X / flat, sx = X * Y / flat / all, sy = -flat / all, sz = Y * Z / flat / all;
  const of2 = /* @__PURE__ */ __name((e, s) => {
    const x = X + ex * e + sx * s, y = Y + sy * s, z = Z + ez * e + sz * s, one2 = swell(ripple2, x, y, z, 20);
    return tallAt(one2, near?.first ? one2 - swell(ripple2, x, y, z, 500) : 0, land, high, near, near?.e + e, near?.s + s, rise);
  }, "of");
  const h = of2(0, 0);
  return clamp8(Math.hypot(of2(d, 0) - h, of2(0, d) - h) / d, 0.03, 1.2);
}, "steepness");
var CUT = 34;
var KINDS2 = Object.freeze([0.26, 0.76, 0.89]);
var STEPS = `{lies*=.35;vec3 look_=normalize(vAt-cameraPosition);float s_=vOwn.x,px_=fwidth(s_),k_=floor(s_),f_=s_-k_,all_=s_+float(vFrom_),wide_=max(length(gx),length(gy)),far_=smoothstep(.18,.62,px_),near_=smoothstep(.12,.02,wide_);
  // (Which way is up the hill, and how steep it is: from it, how far off the edge of this field and the foot of the next wall are, in metres.)
  vec2 a_=dFdx(vAt.xz),b_=dFdy(vAt.xz);float det_=a_.x*b_.y-a_.y*b_.x;vec2 up_=vec2(dFdx(s_)*b_.y-dFdy(s_)*a_.y,dFdy(s_)*a_.x-dFdx(s_)*b_.x)/(abs(det_)<1e-9?1e-9:det_);float lean_=clamp(length(up_)*rise,.03,1.3),hung_=1.-smoothstep(.05,.12,abs(normalize(cross(dFdx(vAt),dFdy(vAt))).y));vec2 way_=normalize(up_+1e-7);
  float wall_=clamp(${LEANS.toFixed(2)}*lean_/rise,.04,.6),out_=(f_-wall_)*rise/lean_,in_=(1.-f_)*rise/lean_,e_=max(px_,.004);out_=mix(out_,2.,hung_);in_=mix(in_,2.,hung_); // (hung_: what hangs down round each piece of ground, so that no gap shows.)
  float face_=smoothstep(wall_+e_*.5,wall_-e_*.5,f_)*step(0.,all_),land_=smoothstep(-.02,.02,all_);int at_k=int(k_)+vFrom_;
  // (Each field is cut across here and there; what it is, kindOf above says with the same numbers.)
  uint o_u=uint(at_k)*374761393u+77u*668265263u;o_u=(o_u^(o_u>>13u))*1274126177u;float from_=float((o_u^(o_u>>16u))&0xffffffu)/16777216.;vec2 to_p=vec2(dFdx(vOwn.y)*b_.y-dFdy(vOwn.y)*a_.y,dFdy(vOwn.y)*a_.x-dFdx(vOwn.y)*b_.x)/(abs(det_)<1e-9?1e-9:det_);float run_=vOwn.y/${CUT.toFixed(1)}+from_,cut_=floor(run_),cross_=min(run_-cut_+step(cut_,.5)*9.,cut_+1.-run_)*${CUT.toFixed(1)}/clamp(length(to_p),.4,2.);cross_+=step(vOwn.y,1.)*99.;
  uint n_u=uint(at_k)*374761393u+uint(int(cut_))*668265263u;n_u=(n_u^(n_u>>13u))*1274126177u;float kind_=float((n_u^(n_u>>16u))&0xffffffu)/16777216.;
  float path_=smoothstep(${(PATH + 0.35).toFixed(2)},${(PATH - 0.35).toFixed(2)},vOwn.y+.5*(fine.r-.5))*smoothstep(-1.6,-1.1,vOwn.y),yard_=smoothstep(0.,-.4,vOwn.y);
  // (Grass on what holds the water in, and on the banks of a path.)
  float bund_=max(max(smoothstep(.62+.2*(fine.g-.5),.40,out_),smoothstep(.42,.24,cross_)*(1.-yard_)),smoothstep(${(PATH + 1.7).toFixed(2)},${(PATH + 1.35).toFixed(2)},vOwn.y+.3*(fine.g-.5)));
  float dry_=max(yard_,step(${KINDS2[1].toFixed(2)},kind_)),young_=(1.-yard_)*step(kind_,${KINDS2[0].toFixed(2)}),ripe_=dry_*(1.-yard_)*step(kind_,${KINDS2[2].toFixed(2)}),wood_=smoothstep(.0,.03,vHue.g-vHue.r),pool_=(1.-face_)*(1.-bund_)*(1.-path_)*(1.-dry_)*smoothstep(.10,.32,in_+.25*(fine.b-.5))*step(1.,all_)*(1.-wood_);face_*=1.-wood_;bund_*=1.-wood_;
  // The wall: stones laid without mortar, earth between, grass that hangs over from above.
  float h_=(f_/wall_);vec2 brick_=vec2(dot(g,vec2(-way_.y,way_.x))*1.25,h_*rise*2.6);vec2 cell_=vec2(brick_.x+.5*mod(floor(brick_.y),2.)+.35*lump_(floor(brick_.yy)*3.1),brick_.y);vec2 in2_=abs(fract(cell_)-.5);float joint_=smoothstep(.40,.49,max(in2_.x,in2_.y+.02)),tone_=fract(sin(dot(mod(floor(cell_),512.),vec2(127.1,311.7)))*43758.5453);
  vec3 stone_=mix(vec3(.215,.180,.135),vec3(.350,.310,.245),tone_*.6+fine.r*.4)*(.7+.6*tiny.r);stone_*=mix(1.,.45,joint_*near_);stone_=mix(stone_,vec3(.105,.135,.045)*(.6+.8*tiny.g),smoothstep(.50,.72,fine.g*.5+mid.b*.3+.35*h_));stone_*=mix(.55,1.,smoothstep(0.,.35,h_));
  vec3 grass_=.82*mix(vec3(.098,.128,.040),vec3(.255,.230,.085),smoothstep(.3,.7,wide.r*.4+mid.g*.4+fine.r*.2))*(.62+.75*tiny.g*some+.37*(1.-some));
  grass_*=mix(1.,grit.z,.75);vec3 earth_=vec3(.235,.180,.125)*(.65+.7*fine.r)*(.8+.4*tiny.r);
  vec3 land0_=mix(grass_,earth_,.35*smoothstep(.55,.7,fine.b));// (Ripe grain in rows along the hill, and young shoots over the water: near by each stands there itself, walk/shoots.js; further off they are the colour of the field.)
  float rows_=.5+.5*sin(6.2832*out_/.42),tilled_=smoothstep(.16,.05,wide_);vec3 corn_=vec3(.420,.300,.095)*(.62+.45*fine.r+.35*tiny.g*some+.17*(1.-some))*mix(1.,.66+.42*rows_,tilled_);land0_=mix(land0_,mix(corn_,earth_*.8,.55*smoothstep(26.,10.,off)),ripe_);
  vec3 c_=mix(land0_,stone_,face_);c_=mix(c_,grass_*1.12,bund_*(1.-face_));c_=mix(c_,earth_*1.15,path_);
  // The water: as still as glass, brown green below; it shows the sky, and at its inner side the wall above it.
  float stir_=.5+.5*smoothstep(.4,.7,lump_(g/31.+seconds*.05));vec4 w1_=texture2D(grain,g*.09+seconds*vec2(.006,.004)),w2_=texture2D(grain,g*.31-seconds*vec2(.008,-.005));vec2 lean2_=((w1_.ba-.5)*.018+(w2_.ba-.5)*.012)*stir_*smoothstep(220.,30.,off);
  vec3 upright_=normalize(vAt+vec3(0.,globe,0.)),n_=normalize(upright_-vec3(lean2_.x,0.,lean2_.y)),r_=reflect(look_,n_);float turn_=1.-clamp(-dot(look_,n_),0.,1.),f0_=mix(.07,1.,pow(turn_,3.4));
  vec3 sky_=skyBare(normalize(vec3(r_.x,abs(r_.y)+.004,r_.z)))+sunTint*pow(clamp(dot(r_,toSun),0.,1.),1400.)*26.*step(.0,toSun.y);
  float to_=max(0.,dot(r_.xz,way_)),hits_=smoothstep(1.06,.94,(r_.y/max(.02,to_))*in_/rise)*step(.02,to_)*(1.-far_);sky_=mix(sky_,mix(vec3(.075,.070,.045),vec3(.12,.135,.05),.5)*(.25+.9*sunTint*max(toSun.y,0.)),hits_*.92);
  vec3 bed_=mix(vec3(.150,.140,.085),vec3(.060,.088,.066),smoothstep(.2,3.,min(out_,in_)))*(.7+.6*fine.r);
  float cover_=young_*pool_*clamp(.16/max(.05,-look_.y),.22,.86)*smoothstep(26.,60.,off)*(1.-far_)*(.55+.9*(fine.g*.5+mid.g*.5));
  // From far off a field is narrower than a point: then it is what all of them come to together.
  pool_=mix(pool_,.40*land_*(1.-wood_),far_);c_=mix(c_,mix(mix(grass_,stone_*.8,.35),vec3(.24,.235,.085),.35),far_);
  vec3 lit_=sunTint*max(toSun.y,0.)*1.1+dustLow*.25;pool_*=1.-cover_;c_=mix(c_,vec3(.175,.300,.060)*(.7+.6*fine.g),step(.001,cover_));glow_+=pool_*(sky_*f0_);c=mix(c,mix(mix(c_,c,wood_),bed_*(1.-f0_),pool_),land_);lies=mix(lies*mix(.8,1.3,face_),vec2(0.),pool_);flat_=mix(flat_,0.,pool_);rough_=1.;}`;

// src/Game/Space/open/whorls.js
var clamp9 = /* @__PURE__ */ __name((v, low, high) => v < low ? low : v > high ? high : v, "clamp");
var mix9 = /* @__PURE__ */ __name((a, b, t) => a + (b - a) * t, "mix");
var smooth13 = /* @__PURE__ */ __name((from3, to, v) => {
  const t = clamp9((v - from3) / (to - from3), 0, 1);
  return t * t * (3 - 2 * t);
}, "smooth");
var part = /* @__PURE__ */ __name((v) => v - Math.floor(v), "part");
var long = /* @__PURE__ */ __name((v) => {
  const l = Math.hypot(...v);
  return v.map((n3) => n3 / l);
}, "long");
var cross = /* @__PURE__ */ __name((a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], "cross");
var MIDDLE3 = long([0.35, 0.72, 0.6]);
var ONE = long(cross(MIDDLE3, [1, 0, 0]));
var TWO = cross(MIDDLE3, ONE);
var MANY = 560;
var COIL = Object.freeze({ grows: 1.78, high: 0.2, ends: 1500, off: 268, stands: 0.72 });
var FLOOR = 0.6;
var it8 = { high: 0, behind: 0, crest: 0 };
var FOLD = 1e3;
var fold = /* @__PURE__ */ __name((v) => Math.abs((v % (2 * FOLD) + 2 * FOLD) % (2 * FOLD) - FOLD), "fold");
var seen = /* @__PURE__ */ __name((wide2, fine) => smooth13(wide2 * 0.33, wide2 * 0.18, fine), "seen");
var whorl = /* @__PURE__ */ __name((t, wide2, high, next, rib, fine, ribWide = 60) => {
  const cliff = clamp9((next * 0.34 + fine) / wide2, 0.01, 0.3), up = smooth13(1 - cliff, 1, t), slope = t < FLOOR ? 0.5 + 0.5 * Math.cos(Math.PI * t / FLOOR) : 0, ribs = Math.cos(rib * Math.PI) ** 4 * smooth13(0.02, 0.2, t) * smooth13(FLOOR * 0.98, FLOOR * 0.45, t) * seen(ribWide, fine);
  return high * (slope + 0.07 * ribs) + next * up;
}, "whorl");
var landings2 = /* @__PURE__ */ __name((places, radius) => {
  const all = places.map(([lng, lat], n3) => {
    const la = lat * Math.PI / 180, lo = lng * Math.PI / 180;
    return { n: n3, up: [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], east: [Math.cos(lo), 0, -Math.sin(lo)], south: [Math.sin(la) * Math.sin(lo), -Math.cos(la), Math.sin(la) * Math.cos(lo)] };
  }), given = { e: 0, s: 0, first: false }, least = 1 - (2600 / radius) ** 2 / 2;
  return { at(x, y, z) {
    for (const { n: n3, up, east, south } of all) if (x * up[0] + y * up[1] + z * up[2] > least) {
      given.e = (x * east[0] + z * east[2]) * radius;
      given.s = (x * south[0] + y * south[1] + z * south[2]) * radius;
      given.first = n3 === 0;
      return given;
    }
    return null;
  } };
}, "landings");
var wound2 = /* @__PURE__ */ __name((ripple2, x, y, z, radius, land, fine, { high }, near) => {
  const X = x * radius, Y = y * radius, Z = z * radius, d = Math.acos(clamp9(x * MIDDLE3[0] + y * MIDDLE3[1] + z * MIDDLE3[2], -1, 1)), a = Math.atan2(x * TWO[0] + y * TWO[1] + z * TWO[2], x * ONE[0] + y * ONE[1] + z * ONE[2]) / (2 * Math.PI);
  const bends = 0.9 * ripple2(X / 5200, Y / 5200, Z / 5200) + 0.16 * ripple2(X / 1300 + 4, Y / 1300, Z / 1300), t = part(MANY * (a + 3.1 * Math.log(d + 0.05)) + bends), wide2 = radius * (d + 0.05) / (3.1 * MANY), tall = high * (0.75 + 0.7 * (ripple2(X / 21e3, Y / 21e3 + 6, Z / 21e3) + 0.5));
  const juts = fine < 25 ? ripple2(X / 74, Y / 74, Z / 74 + 5) * 19 * seen(74, fine) + ripple2(X / 27, Y / 27 + 2, Z / 27) * 8.5 * seen(27, fine) + ripple2(X / 9.5 + 6, Y / 9.5, Z / 9.5) * 2.6 * seen(9.5, fine) : 0, cut = /* @__PURE__ */ __name((t_, wide_) => t_ > 0.62 ? Math.min(0.99999, t_ + juts / wide_ * smooth13(0.66, 0.8, t_) * smooth13(1, 0.985, t_)) : t_, "cut"), strip = 4 + fine * 2.6, faceAt2 = /* @__PURE__ */ __name((t_, wide_, next) => {
    const c = clamp9((next * 0.34 + fine) / wide_, 0.01, 0.3), up_ = (t_ - 1 + c) / c;
    return up_ > 0 ? 0.6 + 0.4 * up_ : t_ * wide_ < strip ? 1 : (1 - c - t_) * wide_ < strip ? 0.2 : 0;
  }, "faceAt");
  let along = a * 2 * Math.PI * radius * Math.sin(d), up = whorl(cut(t, wide2), wide2, tall, tall, a * 6e4 + t * 0.7, fine), behind = t * wide2, crest = tall, cliff = faceAt2(cut(t, wide2), wide2, tall);
  const floor = land * 0.5;
  if (near?.first) {
    const e = near.e + COIL.off, s = near.s, r = Math.max(6, Math.hypot(e, s)), turn = Math.atan2(s, e) / (2 * Math.PI), k = 1 / Math.log(COIL.grows), q = turn + k * Math.log(r / COIL.off) + COIL.stands, t1 = part(q), r0 = r * COIL.grows ** -t1, r1 = r0 * COIL.grows, h0 = Math.min(r0, 900) * COIL.high * smooth13(9, 30, r0), h1 = Math.min(r1, 900) * COIL.high * smooth13(9, 30, r1) * (1 - smooth13(COIL.ends * 0.8, COIL.ends, r1)), last = 1 - smooth13(COIL.ends * 0.8, COIL.ends, r0);
    const one2 = whorl(cut(t1, r1 - r0), r1 - r0, h0 * last, h1, q * 21 + t1 * 0.9, fine, r * 2 * Math.PI / 100), much = 1 - smooth13(1500, 2250, r);
    up = mix9(up, one2, much);
    if (much > 0.5) {
      behind = r - r0;
      crest = h0;
      along = turn * 2 * FOLD * Math.max(1, Math.round(Math.PI * (t1 < 0.5 ? r0 : r1) / FOLD));
      cliff = h1 > 1 ? faceAt2(cut(t1, r1 - r0), r1 - r0, h1) : 0;
    }
  } else if (near) {
    const level = smooth13(40, 190, Math.hypot(near.e, near.s));
    up *= level;
    cliff *= level;
  }
  if (fine < 14) up += ripple2(X / 41, Y / 41, Z / 41) * 1.1 * seen(41, fine) * (1 - smooth13(FLOOR, 0.5, t) * 0.4) + ripple2(X / 11, Y / 11, Z / 11 + 3) * 0.22 * seen(11, fine);
  it8.high = floor + up;
  it8.behind = cliff > 0.02 ? fold(along) : behind;
  it8.crest = cliff;
  return it8;
}, "wound");

// src/Game/Space/open/height.js
var f = Math.fround;
var PI = Math.PI;
var clamp10 = /* @__PURE__ */ __name((v, low, high) => v < low ? low : v > high ? high : v, "clamp");
var mix10 = /* @__PURE__ */ __name((a, b, t) => a + (b - a) * t, "mix");
var smooth14 = /* @__PURE__ */ __name((from3, to, v) => {
  const t = clamp10((v - from3) / (to - from3), 0, 1);
  return t * t * (3 - 2 * t);
}, "smooth");
var K = f(0.1031);
var Q2 = f(31.32);
var part2 = /* @__PURE__ */ __name((v) => f(v - Math.floor(v)), "part");
var dice2 = /* @__PURE__ */ __name((x, y, z) => {
  x = part2(f(f(x) * K));
  y = part2(f(f(y) * K));
  z = part2(f(f(z) * K));
  const d = f(f(f(x * f(z + Q2)) + f(y * f(y + Q2))) + f(z * f(x + Q2)));
  return part2(f(f(f(x + d) + f(y + d)) * f(z + d)));
}, "dice");
var wave = /* @__PURE__ */ __name((x, y, z) => {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  let u = x - i, v = y - j, w = z - k;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  w = w * w * (3 - 2 * w);
  return mix10(mix10(mix10(dice2(i, j, k), dice2(i + 1, j, k), u), mix10(dice2(i, j + 1, k), dice2(i + 1, j + 1, k), u), v), mix10(mix10(dice2(i, j, k + 1), dice2(i + 1, j, k + 1), u), mix10(dice2(i, j + 1, k + 1), dice2(i + 1, j + 1, k + 1), u), v), w);
}, "wave");
var cloudy3 = /* @__PURE__ */ __name((x, y, z, turns) => {
  let sum = 0, by = 0.5, all = 0;
  for (let n3 = 0; n3 < turns; n3 += 1) {
    sum += wave(x, y, z) * by;
    all += by;
    by *= 0.5;
    x = f(x * 2.03 + 17.3);
    y = f(y * 2.03 + 17.3);
    z = f(z * 2.03 + 17.3);
  }
  return sum / all;
}, "cloudy");
var whole = /* @__PURE__ */ __name((x, y, z) => {
  let n3 = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2246822519) | 0;
  n3 = Math.imul(n3 ^ n3 >>> 13, 1274126177);
  return ((n3 ^ n3 >>> 16) & 16777215) / 16777216;
}, "whole");
var ripple = /* @__PURE__ */ __name((x, y, z) => {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  let u = x - i, v = y - j, w = z - k;
  u = u * u * u * (u * (u * 6 - 15) + 10);
  v = v * v * v * (v * (v * 6 - 15) + 10);
  w = w * w * w * (w * (w * 6 - 15) + 10);
  return mix10(mix10(mix10(whole(i, j, k), whole(i + 1, j, k), u), mix10(whole(i, j + 1, k), whole(i + 1, j + 1, k), u), v), mix10(mix10(whole(i, j, k + 1), whole(i + 1, j, k + 1), u), mix10(whole(i, j + 1, k + 1), whole(i + 1, j + 1, k + 1), u), v), w) - 0.5;
}, "ripple");
var KEPT2 = 8192;
var held = new Float64Array(KEPT2 * 3).fill(NaN);
var pit_ = new Float32Array(KEPT2 * 5);
var NEAR = 0.5;
var COMES2 = 0.13;
var BOTTOM = -0.44;
var cellAt = /* @__PURE__ */ __name((a, b, c) => {
  const o = (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791)) & KEPT2 - 1, k = o * 3, n3 = o * 5;
  if (held[k] === a && held[k + 1] === b && held[k + 2] === c) return n3;
  held[k] = a;
  held[k + 1] = b;
  held[k + 2] = c;
  const size = dice2(a + 7.7, b + 7.7, c + 7.7);
  pit_[n3] = 0.12 + 0.46 * size * size * size;
  pit_[n3 + 1] = 0.08 + 0.84 * dice2(a, b, c);
  pit_[n3 + 2] = 0.08 + 0.84 * dice2(a + 1.3, b + 1.3, c + 1.3);
  pit_[n3 + 3] = 0.08 + 0.84 * dice2(a + 2.9, b + 2.9, c + 2.9);
  pit_[n3 + 4] = 0.2 + 0.95 * dice2(a + 5, b + 5, c + 5) ** 2;
  return n3;
}, "cellAt");
var dents = /* @__PURE__ */ __name((x, y, z) => {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), far = 2 * Math.sqrt(x * x + y * y + z * z);
  let sum = 0;
  for (let c = k - 1; c <= k + 1; c += 1) for (let b = j - 1; b <= j + 1; b += 1) for (let a = i - 1; a <= i + 1; a += 1) {
    const n3 = cellAt(a, b, c), r = pit_[n3], dx = x - a - pit_[n3 + 1], dy = y - b - pit_[n3 + 2], dz = z - c - pit_[n3 + 3], all = dx * dx + dy * dy + dz * dz, up = (all - 2 * (x * dx + y * dy + z * dz)) / far;
    if (up > NEAR * r || up < -NEAR * r) continue;
    const off = Math.max(0, all - up * up);
    if (off >= 3.61 * r * r) continue;
    const k_ = 2 * up / far, X = (dx + x * k_) / r + a, Y = (dy + y * k_) / r + b, Z = (dz + z * k_) / r + c, d = Math.sqrt(off) / r * (1 + 0.34 * (wave(f(X * 1.7), f(Y * 1.7), f(Z * 1.7)) - 0.5) + 0.14 * (wave(f(X * 4.3), f(Y * 4.3), f(Z * 4.3)) - 0.5));
    if (d >= 1.7) continue;
    const deep2 = d < 1 ? BOTTOM + (COMES2 - BOTTOM) * smooth14(0.3, 1, d) : COMES2 * (1 - smooth14(1, 1.7, d));
    sum += deep2 * pit_[n3 + 4] * r * (1 - smooth14(0.3, NEAR, Math.abs(up) / r));
  }
  return sum;
}, "dents");
var DENTS = [[26, 0.3, 1], [118, 0.36, 1], [640, 0.42, 0.7], [4100, 0.5, 0.6], [26e3, 0.55, 0.6]];
var lin = Float32Array.from({ length: 256 }, (_, n3) => (n3 / 255) ** 2.2);
var hex = /* @__PURE__ */ __name((h) => [lin[h >> 16 & 255], lin[h >> 8 & 255], lin[h & 255]], "hex");
var VEILED = [0.42, 0.42, 0.42];
var DRY2 = hex(8745023);
var GRASS = [hex(9210444), hex(7308355)];
var WOOD = [hex(3626543), hex(2639914)];
var BEACH = hex(13217923);
var blend = /* @__PURE__ */ __name((a, b, t) => {
  for (let n3 = 0; n3 < 3; n3 += 1) a[n3] = mix10(a[n3], b[n3], t);
  return a;
}, "blend");
var tables = /* @__PURE__ */ __name((ripple2, X, Y, Z, fine, { apart, high }) => {
  let q = ripple2(X / apart + 3, Y / apart, Z / apart + 11) + 0.42 * ripple2(X / (apart * 0.31) + 8, Y / (apart * 0.31), Z / (apart * 0.31));
  if (q < 0.1) return 0;
  if (fine < 60) q += 0.07 * ripple2(X / 61, Y / 61 + 4, Z / 61);
  if (fine < 12) q += 0.02 * ripple2(X / 13, Y / 13 + 4, Z / 13);
  const wide2 = Math.max(0.018, fine * 1.2 / apart), tall = 0.55 + 0.9 * (ripple2(X / (apart * 2.3), Y / (apart * 2.3) + 6, Z / (apart * 2.3)) + 0.5);
  return high * tall * (0.12 * smooth14(0.1, 0.19, q) + 0.5 * smooth14(0.19, 0.19 + wide2, q) + 0.38 * smooth14(0.245, 0.245 + wide2, q));
}, "tables");
var KEPT_CLEAR = [250, 760];
var EVEN2 = [170, 460];
var createHeights = /* @__PURE__ */ __name(({ maps, look, radius, airless = false, towns = [] }) => {
  const { heights: heights2, rivers, base } = maps, { bars, sea, iced = 1 } = look, hidden = look.veil || 0, white = /* @__PURE__ */ __name((r, g, b) => blend([r, g, b], VEILED.map((one2, n3) => one2 * (look.veilColour?.[n3] ?? 1)), hidden), "white"), own_ = look.grows && Object.fromEntries(Object.entries(look.grows).map(([name, text]) => [name, hex(parseInt(text.slice(1), 16))])), dry_ = own_?.dry || DRY2, grass_ = own_ ? [own_.open, own_.open] : GRASS, wood_ = own_ ? [own_.thick, own_.thick] : WOOD, beach_ = own_?.shore || (look.shore ? hex(parseInt(look.shore.slice(1), 16)) : BEACH), SNOWS = [white(0.84, 0.89, 0.94), white(0.8, 0.85, 0.9), white(0.88, 0.91, 0.94)], { w, h } = heights2, plates = Boolean(look.bog?.lava || look.bog?.ice), pits = plates || look.sulphur || look.brine || look.glass || look.canyons || look.shell || look.dunes || look.streets || look.steps || look.whorls ? 0 : airless ? 1 : 0.55 * (1 - Math.min(1, bars.water * bars.air * 6)), lakes = smooth14(0.3, 0.65, bars.water), lakeFrom = lakes > 0.02 && !look.steps ? mix10(1700, 430, lakes) : 1e9, calmer = look.glass || look.sulphur || look.brine ? 0.3 : look.dunes ? 0.08 : look.canyons ? 0.22 : airless ? 0.55 : 1, wet = bars.water > 0.15;
  const high = new Float32Array(w * h), deep2 = new Float32Array(w * h);
  for (let n3 = 0; n3 < high.length; n3 += 1) {
    high[n3] = heightAt(heights2.data[n3 * 4], heights2.data[n3 * 4 + 1]);
    deep2[n3] = heights2.data[n3 * 4 + 2] * 10;
  }
  const soft4 = /* @__PURE__ */ __name((map, u, v) => {
    const x = u * w - 0.5, y = clamp10(v * h - 0.5, 0, h - 1.001), i = Math.floor(x), j = Math.floor(y), s_ = x - i, t_ = y - j, s = mix10(s_ * s_ * s_ * (s_ * (s_ * 6 - 15) + 10), s_, 0.35), t = mix10(t_ * t_ * t_ * (t_ * (t_ * 6 - 15) + 10), t_, 0.35), a = (i % w + w) % w, b = (a + 1) % w, r = j * w, q = Math.min(h - 1, j + 1) * w;
    return mix10(mix10(map[r + a], map[r + b], s), mix10(map[q + a], map[q + b], s), t);
  }, "soft");
  const point = /* @__PURE__ */ __name((map, u, v, out) => {
    const x = u * map.w - 0.5, y = clamp10(v * map.h - 0.5, 0, map.h - 1.001), i = Math.floor(x), j = Math.floor(y), s = x - i, t = y - j, a = (i % map.w + map.w) % map.w, b = (a + 1) % map.w, r = j * map.w, q = Math.min(map.h - 1, j + 1) * map.w;
    for (let n3 = 0; n3 < 3; n3 += 1) out[n3] = mix10(mix10(map.data[(r + a) * 4 + n3], map.data[(r + b) * 4 + n3], s), mix10(map.data[(q + a) * 4 + n3], map.data[(q + b) * 4 + n3], s), t) / 255;
    return out;
  }, "point");
  const heatAt = /* @__PURE__ */ __name((u, v) => {
    const x = u * base.w - 0.5, y = clamp10(v * base.h - 0.5, 0, base.h - 1.001), i = Math.floor(x), j = Math.floor(y), a = (i % base.w + base.w) % base.w, b = (a + 1) % base.w, r = j * base.w, q = r + base.w, of2 = /* @__PURE__ */ __name((n3) => 1 - base.data[n3 * 4 + 3] / 255, "of");
    return Math.min(1, mix10(mix10(of2(r + a), of2(r + b), x - i), mix10(of2(q + a), of2(q + b), x - i), y - j) * 1.9);
  }, "heatAt");
  const town_ = look.dunes?.town ? landRound(look.dunes.town, radius) : null;
  let paved = null;
  const mere_ = look.mere ? mereRound(ripple, look.mere, radius) : null;
  let stood = null;
  let sulphur = null, brine = null;
  const steps_ = look.steps ? landings(look.steps.places, radius, (x, y, z) => soft4(high, Math.atan2(x, z) / (2 * PI) + 0.5, 0.5 - Math.asin(clamp10(y, -1, 1)) / PI) - sea, (up, land) => Math.max(look.steps.rise * 1.5, hill(land, swell(ripple, ...up.map((v) => v * radius)), look.steps.high))) : null;
  const whorls_ = look.whorls ? landings2(look.whorls.places, radius) : null;
  const it10 = { high: 0, water: -1e9, hue: [0, 0, 0], patch: [1, 0] }, own = [0, 0, 0], damp = [0, 0, 0];
  const at = /* @__PURE__ */ __name((x, y, z, fine = 0, hue = false, plain2 = false) => {
    const la = Math.asin(clamp10(y, -1, 1)), lo = Math.atan2(x, z), u = lo / (2 * PI) + 0.5, v = 0.5 - la / PI, a = f(x * 60), b = f(y * 60), c = f(z * 60), n1 = cloudy3(a, b, c, 5), n22 = cloudy3(f(x * 14) + 9, f(y * 14), f(z * 14) + 2, 4), bu = u + (n1 - 0.5) * 3 / w, bv = v + (cloudy3(a + 9, b + 9, c + 9, 3) - 0.5) * 2 / h;
    const map = soft4(high, bu, bv), lake = lakeFrom < 1e8 ? soft4(deep2, bu, bv) - lakeFrom : -1e9, over = map - sea, slope = Math.hypot(soft4(high, bu + 1.2 / w, bv) - soft4(high, bu - 1.2 / w, bv), soft4(high, bu, bv + 1.2 / h) - soft4(high, bu, bv - 1.2 / h));
    const wild = clamp10(smooth14(150, 1900, slope) + 0.4 * smooth14(0.52, 0.7, n22), 0, 1) * calmer, quiet = smooth14(0, 190, Math.abs(over)) * smooth14(0, 260, Math.abs(lake)), k = radius / 420, n3 = cloudy3(f(x * 420), f(y * 420), f(z * 420), 5);
    let more = (n3 - 0.5) * (70 + 760 * wild) * Math.min(1, k / 6e3);
    const X = x * radius, Y = y * radius, Z = z * radius;
    let ridge = 0, size = 1, stands = 1, apart = 2600;
    for (let n4 = 0; n4 < 7 && apart > fine * 1.5; n4 += 1) {
      const s = 1 - Math.abs(2 * ripple(X / apart + n4 * 7.3, Y / apart, Z / apart - n4 * 3.1)) * 1.9, q = Math.max(0, s) ** 2;
      ridge += q * size * stands;
      stands = clamp10(q * 1.6, 0, 1);
      size *= 0.47;
      apart *= 0.49;
    }
    more += (ridge - 0.55) * (24 + 420 * wild);
    if (look.glass) more *= 0.45;
    if (look.springs) more += heaped(X, Y, Z);
    let little = 0;
    for (const [far, much] of [[170, 7 + 16 * wild], [61, 2.2 + 4 * wild], [19, 0.7], [6.3, 0.2]]) if (far > fine * 1.5) little += ripple(X / far, Y / far, Z / far) * much;
    if (look.glass) little *= 0.22;
    let pit = 0, dented = 0;
    if (pits > 0.01) for (const [cells, much, shows] of DENTS) {
      if (radius / cells * 0.5 < fine) break;
      const dent = dents(x * cells, y * cells, z * cells);
      pit += dent * (radius / cells) * much * pits;
      dented += dent * shows;
    }
    let ground = more * quiet + little * (0.25 + 0.75 * quiet) + pit * (airless ? 1 : quiet), water = -1e9;
    if (over > 0) {
      ground = Math.max(ground, -over * 0.75);
      ground += map;
    } else ground = map + Math.min(ground, -over * 0.6);
    if (over < 420) water = sea;
    if (lake > -260) {
      const level = map - 1.5 - Math.max(0, -lake) * 8;
      if (level > water) water = level;
      if (lake > 0) ground = map - 1.5 - Math.min(45, lake * 0.12) + little * 0.2;
    }
    const lake_ = mere_ && stood !== void 0 ? mere_.at(x, y, z, fine) : null;
    let shore_ = 0;
    if (lake_) {
      const { q, high: high2, far } = lake_;
      if (stood === null) {
        stood = void 0;
        const middle = at(...mere_.up, 1).high;
        stood = middle;
      }
      ground = mix10(stood + high2, ground, far);
      shore_ = 1 - smooth14(5, 34, q);
      if (q < 120) water = Math.max(water, stood);
    }
    let lain = 0, rocky = 0;
    if (look.dunes) ground = map + (ground - map) * 0.3;
    const by_ = town_?.at(x, y, z), off_ = by_ ? by_.off : 1e9, keep_ = by_ ? by_.keep : 1, bank_ = by_ ? by_.bank : 0;
    if (off_ < EVEN2[1]) {
      if (off_ < 0.5 && fine === 1) paved = ground;
      else if (paved === null) {
        paved = 0;
        at(...town_.up, 1);
      }
      ground = mix10(paved, ground, smooth14(EVEN2[0], EVEN2[1], off_));
    }
    const under2 = ground;
    if (look.tables) ground += tables(ripple, X, Y, Z, fine, look.tables) * smooth14(-70, -15, over) * smooth14(520, 1100, off_) * (by_ ? by_.pass : 1);
    if (look.dunes) {
      const rock = smooth14(2, 16, ground - under2), its2 = duned(ripple, X, Y, Z, under2, fine, look.dunes, (1 - smooth14(8, 26, ground - under2)) * smooth14(KEPT_CLEAR[0], KEPT_CLEAR[1], off_) * keep_);
      lain = Math.max(its2.sand * (1 - rock), smooth14(0, 0.8, bank_));
      its2.high = Math.max(its2.high, under2 + bank_);
      rocky = rock;
      ground = Math.max(its2.high, mix10(ground, layered(ground, fine), rock));
    }
    if (look.skerries) ground = sea + skerried(ripple, X, Y, Z, fine, over, ground - sea);
    let stairs_ = null;
    if (steps_) {
      stairs_ = stepped(ripple, X, Y, Z, map - sea, fine, look.steps, steps_.at(x, y, z));
      ground = stairs_.s > 0 ? sea + stairs_.high : Math.min(sea + stairs_.high, sea - 0.2);
      water = ground < sea + 420 ? sea : -1e9;
    }
    let coil_ = null;
    if (whorls_) {
      coil_ = wound2(ripple, x, y, z, radius, map, fine, look.whorls, whorls_.at(x, y, z));
      ground = coil_.high;
      water = -1e9;
    }
    let cut = 0;
    if (look.canyons) {
      const its2 = canyoned(ripple, X, Y, Z, ground, map, fine, look.canyons);
      ground = its2.high;
      cut = its2.floor;
    }
    let shell_ = null, built = 0;
    if (look.shell) {
      built = builtAt(cloudy3, x, y, z);
      shell_ = shelled(x, y, z, radius, built, fine, look.shell);
      ground = shell_.high;
      water = -1e9;
    }
    if (look.streets) {
      ground = 0;
      water = -1e9;
    }
    let flat = look.bog ? (1 - smooth14(0.25, 0.55, wild)) * smooth14(6, 26, over) * smooth14(-40, -140, lake) : look.springs ? (1 - smooth14(0.6, 0.9, wild)) * smooth14(18, 40, over) : look.sulphur || look.brine ? 1 : 0, less = little * 0.8;
    if (hue) {
      point(base, bu, base.merc ? clamp10(0.5 - Math.log(Math.tan(PI / 4 + clamp10(la, -1.4748, 1.4748) / 2)) / (2 * PI), 3e-4, 0.9997) : bv, own);
      point(rivers, bu, bv, damp);
      const col = it10.hue, grey2 = 0.35 * own[0] ** 2.2 + 0.5 * own[1] ** 2.2 + 0.15 * own[2] ** 2.2, bright = mix10(1.01, 0.62 + 0.5 * n1 + 0.28 * n3, airless ? 0.4 : 1) * (airless ? clamp10(1 + dented * pits * 4, 0.6, 1.4) : 1);
      for (let n4 = 0; n4 < 3; n4 += 1) col[n4] = mix10(grey2, own[n4] ** 2.2, 0.84) * bright * mix10(1.08, 0.5, airless && bars.air < 4e-3 ? pits : 0);
      if (look.bog?.wide) {
        const less_ = 1 - 0.85 * heatAt(bu, bv);
        for (let n4 = 0; n4 < 3; n4 += 1) col[n4] *= less_;
      }
      const lad = Math.abs(la * 180 / PI), cla = Math.max(0.08, Math.cos(la)), here = map + more * 0.5, temp = mix10(-52, 15, bars.warmth) + 30 * (cla * cla - 0.45) - Math.max(0, (here + 2e3) / 1e3) * 3.4 * smooth14(0.1, 0.8, bars.air) + (n22 - 0.5) * 9, moist = clamp10(damp[1] * 1.5 + 0.44 * (n22 - 0.5) + 0.1 * bars.water + 0.62 * (look.mud || 0), 0, 1), dull = mix10(1, 0.66, smooth14(0.25, 0.8, moist) * smooth14(0.2, 0.6, bars.water));
      for (let n4 = 0; n4 < 3; n4 += 1) col[n4] *= dull;
      const grow = smooth14(0, 1, bars.life * 1.45 + (n22 - 0.5) * 0.55 - (1 - moist) * 0.95) * smooth14(-7, 6, temp) * smooth14(0.05, 0.42, moist + bars.life * 0.33 + (n1 - 0.5) * 0.35) * (1 - smooth14(3500, 9e3, here));
      if (grow > 0) {
        const g = blend([...dry_], blend([...grass_[0]], grass_[1], n22), smooth14(0.12, 0.45, grow + (n1 - 0.5) * 0.3));
        blend(g, blend([...wood_[0]], wood_[1], smooth14(14, 26, temp)), smooth14(0.42, 0.8, grow * mix10(0.7, 1.15, moist) + (n1 - 0.5) * 0.55));
        const much = 0.6 + 0.5 * n1 + 0.3 * n3;
        for (let n4 = 0; n4 < 3; n4 += 1) g[n4] *= much;
        blend(col, g, smooth14(0, 0.42, grow));
      }
      const snow = (1 - smooth14(-20, -9, temp + (n1 - 0.5) * 14 + (n22 - 0.5) * 10)) * smooth14(0.1, 0.32, bars.air) * smooth14(0.08, 0.3, bars.water) * mix10(0.65, 1, 1 - smooth14(-26, -14, temp));
      blend(col, SNOWS[0], snow * 0.94 * iced);
      const edge = 84 - 44 * clamp10((bars.air - 0.01) / 0.15, 0, 1) ** 0.6;
      blend(col, SNOWS[1], smooth14(edge, edge + 11, lad + (n22 - 0.5) * 16 + (n1 - 0.5) * 9) * 0.78 * (1 - smooth14(-14, 2, temp)) * smooth14(8e-3, 0.02, bars.air) * iced);
      const cap = mix10(80.5, 84.5, bars.warmth) + (n22 - 0.5) * 7;
      blend(col, SNOWS[2], smooth14(cap, cap + 1.6, lad) * smooth14(4e-3, 0.012, bars.air) * (1 - 0.9 * smooth14(0.55, 0.95, bars.warmth) - (bars.warmth > 0.995 ? 0.1 : 0)) * iced);
      if (wet && over > 0 && over < 110) blend(col, beach_, 0.55 * (1 - over / 110));
    }
    if (hue && (shell_ || look.streets)) it10.hue.fill(look.streets ? 0.05 : 0.08);
    if (hue && stairs_) for (let n4 = 0; n4 < 3; n4 += 1) it10.hue[n4] = mix10([0.165, 0.158, 0.066][n4], [0.026, 0.056, 0.02][n4], stairs_.wood) * (0.72 + 0.56 * n1);
    if (hue && coil_) {
      it10.hue[0] = 0.7 * (0.85 + 0.3 * n1);
      it10.hue[1] = 0.77 * (0.85 + 0.3 * n1);
      it10.hue[2] = 0.81 * (0.85 + 0.3 * n1);
    }
    if (hue && cut > 0) for (let n4 = 0; n4 < 3; n4 += 1) it10.hue[n4] *= 1 - 0.34 * cut;
    for (const town of towns) {
      if (town.empty && (look.skerries || look.canyons || look.shell || look.dunes || look.mere || look.streets || look.steps || look.whorls)) continue;
      const p = town.here(x, y, z);
      if (!p) continue;
      const off = Math.hypot(p.x, p.z);
      if (off > OUT) continue;
      const level = town.high + town.sea;
      const its2 = town.high + town.at(p.x, p.z), far = smooth14(IN, OUT, off), rise = look.bog ? Math.ceil((level + 4.5) / look.bog.step) * look.bog.step - level + 0.5 : 5;
      ground = mix10(its2, ground, far);
      const shore = level + rise * smooth14(SHORE2, SHORE2 + 500, off) - 0.5, raised = off > SHORE2 && Math.abs(level - water) > 1, filled2 = raised ? smooth14(0, 3, shore - ground) : 0;
      if (raised) ground = Math.max(ground, shore);
      water = level;
      if (look.springs) {
        flat = mix10(smooth14(20, 60, town.beside(p.x, p.z)) * smooth14(2, 6, ground - level), flat, smooth14(OUT - 600, OUT, off));
        less *= far;
      }
      if (look.sulphur || look.brine) {
        flat = mix10(smooth14(110, 420, town.beside(p.x, p.z)), flat, smooth14(OUT - 600, OUT, off));
        less *= far;
      }
      if (look.brine) ground = mix10(ground, Math.max(ground, level + 0.3), smooth14(0, 60, town.beside(p.x, p.z)));
      if (look.bog) {
        const steep = mix10(lies(town.at, p.x, p.z, its2 - town.high), 1 - smooth14(0.25, 0.55, wild), Math.max(far, filled2));
        flat = mix10(smooth14(25, 90, town.beside(p.x, p.z)) * smooth14(0.6, 4, ground - level) * steep, flat, smooth14(OUT - 600, OUT, off));
        less *= far;
      }
    }
    if (plain2) {
      it10.high = ground - less;
      return it10;
    }
    if (look.sulphur) {
      sulphur ||= createSulphur({ ripple, radius, levelOf });
      const its2 = sulphur.at(X, Y, Z, ground - less, less, flat, fine);
      it10.high = its2.high;
      it10.water = water;
      it10.patch[0] = its2.off;
      it10.patch[1] = its2.flow;
      return it10;
    }
    if (look.brine) {
      brine ||= createBrine({ ripple, radius });
      const level = water > -1e8 ? water : sea, its2 = brine.at(X, Y, Z, over, ground - less - level, less, flat, fine);
      it10.high = level + its2.high;
      it10.water = water;
      it10.patch[0] = clamp10(-its2.high, -4, 12);
      it10.patch[1] = its2.hills;
      it10.free = its2.free;
      return it10;
    }
    if (look.springs) {
      const its2 = sprung(X, Y, Z, fine, ground - less, less, flat, levelOf);
      it10.high = its2.high;
      it10.water = Math.max(water, its2.water);
      it10.patch[0] = its2.many;
      it10.patch[1] = its2.much;
      return it10;
    }
    it10.patch[0] = plates ? 0 : 1;
    it10.patch[1] = 0;
    if (shell_) it10.patch[0] = built;
    if (look.dunes) {
      it10.patch[0] = lain;
      it10.patch[1] = rocky;
    }
    if (look.moss) {
      it10.patch[0] = shore_;
      it10.patch[1] = lake_ ? 1 - lake_.far : 0;
    }
    if (stairs_) {
      it10.patch[0] = stairs_.s;
      it10.patch[1] = Math.min(60, stairs_.path);
    }
    if (coil_) {
      it10.patch[0] = coil_.behind;
      it10.patch[1] = coil_.crest;
    }
    if (flat > 0) {
      let hump = 0, patch = 0.42;
      const even = evens(fine);
      if (plates) {
        it10.patch[0] = heatAt(bu, bv) * (look.bog.wide ?? 1);
        it10.patch[1] = flat;
        if (!look.bog.ice) hump = cracked(ripple, X, Y, Z, fine, it10.patch[0]);
      } else for (const [far, much] of HUMPS) if (far > fine * 1.5) hump += ripple(X / far + 31, Y / far, Z / far + 7) * much;
      if (!plates) for (const [far, much] of PATCHES) patch += ripple(X / far + 5, Y / far + 13, Z / far) * much * smooth14(fine, fine * 3, far);
      if (!plates) it10.patch[0] = mix10(1, patch, flat);
      if (look.bog.ice) {
        const base_ = ground - less;
        water = Math.max(water, base_ - 0.3 - (1 - flat) * 6);
        ground = mix10(ground, base_ + broken(X, Y, Z, fine, it10.patch[0]).up, flat * (1 - even));
      } else {
        const its2 = bogged(ground - less + (plates ? wander(ripple, X, Y, Z) : 0), hump, look.bog, fine);
        if (even < 1) water = Math.max(water, its2.water - sinks(flat, look.bog.step) - even * look.bog.step);
        ground = mix10(ground, its2.high, flat * (1 - even));
      }
    }
    it10.high = ground;
    it10.water = water;
    return it10;
  }, "at");
  const levelOf = /* @__PURE__ */ __name((X, Y, Z) => {
    const l = Math.hypot(X, Y, Z);
    return at(X / l, Y / l, Z / l, 12, false, true).high;
  }, "levelOf");
  const kinds_ = steps_ ? { trees: 1, firs: 0, hot: 1, wet: 0 } : null;
  return {
    at,
    sea,
    radius,
    ...steps_ ? {
      /** Woods only on the tops of its hills. */
      woods: /* @__PURE__ */ __name(() => kinds_, "woods"),
      wooded: /* @__PURE__ */ __name((x, y, z) => {
        at(x, y, z, 12, false, false);
        return stepWood();
      }, "wooded"),
      grows: /* @__PURE__ */ __name(() => 1, "grows")
    } : {},
    /** Its towers of salt (brine.js), or null. */
    towers: look.brine ? (n3, x, y, z, far) => (brine ||= createBrine({ ripple, radius })).round(n3, x * radius, y * radius, z * radius, far) : null,
    /** Its lakes of lava (sulphur.js), or null. */
    lakes: look.sulphur ? (x, y, z, far) => (sulphur ||= createSulphur({ ripple, radius, levelOf })).round(x * radius, y * radius, z * radius, far) : null,
    /** How much of its shell was finished there (shell.js), or null. */
    built: look.shell ? (x, y, z) => builtAt(cloudy3, x, y, z) : null,
    plates: plates || Boolean(look.springs),
    /** Whether its sea is so clear that the ground shows through (skerries.js). */
    clear: Boolean(look.skerries || look.brine),
    /** Whether what grows here has colours of its own, and grows wherever it isn't white. */
    lush: Boolean(own_),
    /** How far over the water ground must lie for a ship to stand on it, in metres: in a drowned land its legs may stand in it. */
    dry: look.brine ? -0.45 : look.springs ? -0.6 : look.bog?.ice ? 0.1 : look.bog && !look.bog.lava ? -0.3 : 0.4,
    /** How high the land lies there on the whole, its hills left out. */
    level: /* @__PURE__ */ __name((x, y, z) => {
      if (look.shell || look.streets) return 0;
      const la = Math.asin(clamp10(y, -1, 1));
      return soft4(high, Math.atan2(x, z) / (2 * PI) + 0.5, 0.5 - la / PI);
    }, "level")
  };
}, "createHeights");
var IN = 1900;
var OUT = 4e3;
var SHORE2 = 2900;

// src/Game/Space/open/relief.js
var SIDE3 = 256;
var WAYS = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
var NONE = -1e9;
var LEAST = 60;
var DEEP = 22;
var PI2 = Math.PI;
var clamp11 = /* @__PURE__ */ __name((v, low, high) => v < low ? low : v > high ? high : v, "clamp");
var FINEST = 12;
var sheetFor = /* @__PURE__ */ __name((fine) => clamp11(Math.ceil(Math.log2(94e3 / Math.max(1, fine))), 0, FINEST), "sheetFor");
var pointsAt = /* @__PURE__ */ __name(async (url) => {
  const got2 = await fetch(url);
  if (!got2.ok) throw new Error(`${got2.status} ${url}`);
  const image = await createImageBitmap(await got2.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" }), g = new OffscreenCanvas(image.width, image.height).getContext("2d", { willReadFrequently: true });
  g.drawImage(image, 0, 0);
  image.close();
  return g.getImageData(0, 0, g.canvas.width, g.canvas.height);
}, "pointsAt");
var watered = /* @__PURE__ */ __name((raw, wet, z) => {
  const high = Float32Array.from(raw), level = new Float32Array(SIDE3 * SIDE3).fill(NONE), at = /* @__PURE__ */ __name((i, j) => raw[clamp11(j, 0, SIDE3 - 1) * SIDE3 + clamp11(i, 0, SIDE3 - 1)], "at"), fine = z >= 10;
  if (fine) {
    const still = new Uint8Array(SIDE3 * SIDE3);
    for (let j = 0; j < SIDE3; j += 1) for (let i = 0; i < SIDE3; i += 1) {
      const h = raw[j * SIDE3 + i];
      let same = true;
      for (let b = -1; b <= 1 && same; b += 1) for (let a = -1; a <= 1; a += 1) if (Math.abs(at(i + a, j + b) - h) > 0.01) {
        same = false;
        break;
      }
      if (same) still[j * SIDE3 + i] = 1;
    }
    const list = new Int32Array(SIDE3 * SIDE3);
    for (let n3 = 0; n3 < still.length; n3 += 1) {
      if (still[n3] !== 1) continue;
      let many2 = 0, edge = false;
      list[many2++] = n3;
      still[n3] = 2;
      for (let k = 0; k < many2; k += 1) {
        const m = list[k], i = m % SIDE3, j = (m - i) / SIDE3;
        if (i === 0 || j === 0 || i === SIDE3 - 1 || j === SIDE3 - 1) edge = true;
        for (const [a, b] of WAYS) {
          const x = i + a, y = j + b, q = y * SIDE3 + x;
          if (x >= 0 && y >= 0 && x < SIDE3 && y < SIDE3 && still[q] === 1 && Math.abs(raw[q] - raw[m]) <= 0.01) {
            still[q] = 2;
            list[many2++] = q;
          }
        }
      }
      if (many2 < (edge ? LEAST / 5 : LEAST)) for (let k = 0; k < many2; k += 1) still[list[k]] = 0;
    }
    for (let j = 0; j < SIDE3; j += 1) for (let i = 0; i < SIDE3; i += 1) {
      const n3 = j * SIDE3 + i, h = raw[n3];
      let on = false;
      for (let b = -1; b <= 1 && !on; b += 1) for (let a = -1; a <= 1; a += 1) {
        const m = clamp11(j + b, 0, SIDE3 - 1) * SIDE3 + clamp11(i + a, 0, SIDE3 - 1);
        if (still[m] && Math.abs(raw[m] - h) <= 0.01) {
          on = true;
          break;
        }
      }
      if (on) level[n3] = Math.abs(h) < 1.2 || h < 0 && h > -6 && wet(i, j) > 0.12 ? 0 : h;
    }
  }
  for (let j = 0; j < SIDE3; j += 1) for (let i = 0; i < SIDE3; i += 1) {
    const n3 = j * SIDE3 + i;
    if (level[n3] > NONE) {
      high[n3] = level[n3] - DEEP;
      continue;
    }
    const h = raw[n3];
    if (fine ? h > 0.4 : h > 5 && z > 9) continue;
    const much = wet(i, j);
    if (h <= 0.4 && much > (h > -0.6 ? 0.12 : 0.45)) {
      level[n3] = 0;
      high[n3] = Math.min(h, -3 - 20 * much);
    } else if (!fine && h > 0.4 && much > 0.6) {
      let low = Infinity;
      for (let r = 1; r < 14 && low === Infinity; r += 1) for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r], [r, r], [-r, r], [r, -r], [-r, -r]]) if (wet(i + a, j + b) < 0.4) low = Math.min(low, at(i + a, j + b));
      level[n3] = low === Infinity ? h : low;
      high[n3] = level[n3] - 20;
    }
  }
  return { high, level };
}, "watered");
var createRelief = /* @__PURE__ */ __name(({ real, water, kept: kept3 = 140, take = pointsAt }) => {
  const sheets = /* @__PURE__ */ new Map(), pieces = /* @__PURE__ */ new Map(), coming = /* @__PURE__ */ new Map();
  let used = 0, version = 0;
  const wetAt = /* @__PURE__ */ __name((u, v) => {
    const x = u * water.w - 0.5, y = clamp11(v * water.h - 0.5, 0, water.h - 1.001), i = Math.floor(x), j = Math.floor(y), s = x - i, t = y - j, a = (i % water.w + water.w) % water.w, b = (a + 1) % water.w, q2 = /* @__PURE__ */ __name((m, n3) => water.data[(n3 * water.w + m) * 4], "q");
    return ((q2(a, j) * (1 - s) + q2(b, j) * s) * (1 - t) + (q2(a, j + 1) * (1 - s) + q2(b, j + 1) * s) * t) / 255;
  }, "wetAt");
  const keep = /* @__PURE__ */ __name((map, key, value, most) => {
    value.used = used;
    map.set(key, value);
    if (map.size > most) {
      const [last] = [...map].filter(([, one2]) => !one2.stays).sort((a, b) => a[1].used - b[1].used);
      if (last) map.delete(last[0]);
    }
    version += 1;
  }, "keep");
  const once = /* @__PURE__ */ __name((key, work) => {
    if (!coming.has(key)) coming.set(key, work().catch(() => {
      setTimeout(() => coming.delete(key), 15e3);
      return "failed";
    }).then((is) => {
      if (is !== "failed") coming.delete(key);
      return is !== "failed";
    }));
    return coming.get(key);
  }, "once");
  const sheet = /* @__PURE__ */ __name((z, x, y) => {
    const key = `${z}/${x}/${y}`;
    if (sheets.has(key)) return null;
    return once(key, async () => {
      const { data } = await take(real.heights.replace("{z}", z).replace("{x}", x).replace("{y}", y)), raw = new Float32Array(SIDE3 * SIDE3), many2 = 2 ** z * SIDE3;
      for (let n3 = 0; n3 < raw.length; n3 += 1) raw[n3] = data[n3 * 4] * 256 + data[n3 * 4 + 1] + data[n3 * 4 + 2] / 256 - 32768;
      keep(sheets, key, { ...watered(raw, (i, j) => wetAt((x * SIDE3 + i + 0.5) / many2, 0.5 - Math.atan(Math.sinh(PI2 * (1 - 2 * (y * SIDE3 + j + 0.5) / many2))) / PI2), z), stays: z < 4 }, kept3);
    });
  }, "sheet");
  const piece = /* @__PURE__ */ __name((x, y) => {
    const key = `${x}-${y}`;
    if (pieces.has(key) || real.pieces[y]?.[x] !== "1") return null;
    return once(key, async () => {
      const { width, height, data } = await take(real.colours.replace("{x}", x).replace("{y}", y)), rgb = new Uint8Array(width * height * 3);
      for (let n3 = 0, m = 0; n3 < data.length; n3 += 4, m += 3) {
        rgb[m] = data[n3];
        rgb[m + 1] = data[n3 + 1];
        rgb[m + 2] = data[n3 + 2];
      }
      keep(pieces, key, { w: width, h: height, data: rgb }, 9);
    });
  }, "piece");
  const down = /* @__PURE__ */ __name((y) => clamp11(0.5 - Math.atanh(clamp11(y, -0.99627, 0.99627)) / (2 * PI2), 0, 0.999999), "down"), across = /* @__PURE__ */ __name((x, z) => Math.atan2(x, z) / (2 * PI2) + 0.5, "across");
  const it10 = { high: 0, water: NONE, steep: 0 }, find = /* @__PURE__ */ __name((z, i, j) => {
    const many2 = 2 ** z, x = (i % many2 + many2) % many2, y = clamp11(j, 0, many2 - 1), one2 = sheets.get(`${z}/${x}/${y}`);
    if (one2) one2.used = used;
    return one2;
  }, "find");
  const w = [0, 0, 0, 0], q = [0, 0, 0, 0], bend2 = /* @__PURE__ */ __name((t, out) => {
    const s = 1 - t, a = 0.25, b = 0.75;
    out[0] = a * s * s * s / 6 - b * t * s * s / 2;
    out[1] = a * (3 * t * t * t - 6 * t * t + 4) / 6 + b * (1 - 2.5 * t * t + 1.5 * t * t * t);
    out[2] = a * (3 * s * s * s - 6 * s * s + 4) / 6 + b * (1 - 2.5 * s * s + 1.5 * s * s * s);
    out[3] = a * t * t * t / 6 - b * s * t * t / 2;
  }, "bend");
  const ask = /* @__PURE__ */ __name((z, u, v) => {
    const size = 2 ** z * SIDE3, X = u * size - 0.5, Y = v * size - 0.5, i = Math.floor(X), j = Math.floor(Y);
    bend2(X - i, w);
    bend2(Y - j, q);
    let high = 0, level = NONE, last = null, li = NaN, lj = NaN, least = Infinity, most = -Infinity, all = 0;
    for (let b = 0; b < 4; b += 1) for (let a = 0; a < 4; a += 1) {
      const m = i - 1 + a, n3 = clamp11(j - 1 + b, 0, size - 1), si = m >> 8, sj = n3 >> 8;
      if (si !== li || sj !== lj) {
        last = find(z, si, sj);
        li = si;
        lj = sj;
        if (!last) return false;
      }
      const k = (n3 & 255) * SIDE3 + (m & 255), h = last.high[k], l = last.level[k];
      high += h * w[a] * q[b];
      if (l > level) level = l;
      all += h;
      if (h < least) least = h;
      if (h > most) most = h;
    }
    it10.steep = (most - least) / (3 * 40075016 * Math.sqrt(Math.max(0.01, 1 - Math.tanh((0.5 - v) * 2 * PI2) ** 2)) / size);
    it10.water = level;
    it10.high = high + 0.9 * Math.max(0, high - all / 16) * clamp11((it10.steep - 0.7) / 0.6, 0, 1);
    return true;
  }, "ask");
  const namesFor = /* @__PURE__ */ __name((z, x, y, zz, out) => {
    const size = 2 ** z * SIDE3, X = across(x, zz) * size, Y = down(y) * size, many2 = 2 ** z;
    for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
      const i = Math.floor((X + a) / SIDE3), j = clamp11(Math.floor((Y + b) / SIDE3), 0, many2 - 1);
      out.add((i % many2 + many2) % many2 * 65536 + j);
    }
  }, "namesFor");
  const pieceAt = /* @__PURE__ */ __name((x, y, z) => [Math.min(31, Math.floor(across(x, z) * 32)), Math.min(15, Math.floor((0.5 - Math.asin(clamp11(y, -1, 1)) / PI2) * 16))], "pieceAt");
  return {
    /** Another one each time something has come: whoever has kept a height of this asks anew. */
    get version() {
      return version;
    },
    /** Whether there is anything to be had: the sheets of the whole world, which stay. */
    begin: /* @__PURE__ */ __name(async () => {
      const all = [sheet(0, 0, 0)];
      for (let z = 1; z < 3; z += 1) for (let x = 0; x < 2 ** z; x += 1) for (let y = 0; y < 2 ** z; y += 1) all.push(sheet(z, x, y));
      return (await Promise.all(all)).every((is) => is !== false);
    }, "begin"),
    /** All that is wanted for some places ([x, y, z] one after the other), `fine` metres apart: a promise. */
    ready: /* @__PURE__ */ __name((places, fine, colours) => {
      const z = sheetFor(fine), names = /* @__PURE__ */ new Set(), wants = [];
      used += 1;
      for (let n3 = 0; n3 < places.length; n3 += 3) {
        namesFor(z, places[n3], places[n3 + 1], places[n3 + 2], names);
        if (colours) wants.push(piece(...pieceAt(places[n3], places[n3 + 1], places[n3 + 2])));
      }
      for (const name of names) wants.push(sheet(z, Math.floor(name / 65536), name % 65536));
      return Promise.all(wants.filter(Boolean));
    }, "ready"),
    /** Whether the finest there is round a place has come; and if not, it is asked for. */
    known: /* @__PURE__ */ __name((x, y, z) => {
      const names = /* @__PURE__ */ new Set(), size = 2 ** FINEST;
      used += 1;
      const i = Math.floor(across(x, z) * size), j = Math.floor(down(y) * size);
      for (const [a, b] of WAYS) names.add(((i + a) % size + size) % size * 65536 + clamp11(j + b, 0, size - 1));
      let all = true;
      for (const name of names) if (sheet(FINEST, Math.floor(name / 65536), name % 65536)) all = false;
      if (piece(...pieceAt(x, y, z))) all = false;
      return all;
    }, "known"),
    /** How high it is at a place, one long, for points `fine` metres apart: { high, water, steep }, the same object each time. Where the sheet for it hasn't come, a coarser one says it. */
    at: /* @__PURE__ */ __name((x, y, z, fine) => {
      const u = across(x, z), v = down(y);
      for (let n3 = sheetFor(fine); n3 >= 0; n3 -= 1) if (ask(n3, u, v)) return it10;
      it10.high = 0;
      it10.water = NONE;
      it10.steep = 0;
      return it10;
    }, "at"),
    /** Its colour there, 0 to 255, into `out`; false where that piece hasn't come or there is only sea. */
    hue: /* @__PURE__ */ __name((x, y, z, out) => {
      const [i, j] = pieceAt(x, y, z), one2 = pieces.get(`${i}-${j}`);
      if (!one2) return false;
      one2.used = used;
      const X = clamp11((across(x, z) * 32 - i) * one2.w - 0.5, 0, one2.w - 1.001), Y = clamp11(((0.5 - Math.asin(clamp11(y, -1, 1)) / PI2) * 16 - j) * one2.h - 0.5, 0, one2.h - 1.001), a = Math.floor(X), b = Math.floor(Y);
      const s = X - a, t = Y - b, n3 = (b * one2.w + a) * 3, m = n3 + one2.w * 3, d = one2.data;
      for (let k = 0; k < 3; k += 1) out[k] = (d[n3 + k] * (1 - s) + d[n3 + 3 + k] * s) * (1 - t) + (d[m + k] * (1 - s) + d[m + 3 + k] * s) * t;
      return true;
    }, "hue"),
    wet: wetAt
  };
}, "createRelief");

// src/Game/Space/open/sands.js
var RAD2 = Math.PI / 180;
var SEAS = [
  [15.2, -24.6, 0.6, 1.7],
  [50.5, 20, 5, 2.6],
  [7.2, 31, 2.6, 1.8],
  [0.8, 30.6, 2, 0.9],
  [-3.97, 31.15, 0.07, 0.15],
  [-5, 26.5, 3.5, 1.5],
  [26, 27.3, 1.6, 2.2],
  [12.5, 27.5, 2.2, 0.7],
  [13, 25.3, 1.5, 1],
  [13, 18, 3, 1.6],
  [-7, 20, 4, 2],
  // the south-west, Arabia, the Sahara
  [58.7, 22, 0.5, 0.8],
  [41, 28.4, 1.6, 0.7],
  [60, 39.5, 4, 1.6],
  [64, 42.5, 2.5, 1.3],
  [83, 39, 5, 1.7],
  [102, 40, 1.3, 0.9],
  [104.3, 38.2, 0.9, 0.7],
  [88, 45, 2, 0.8],
  [71, 27, 1.6, 1.6],
  [65, 30.3, 1.5, 0.7],
  [59.3, 30.2, 0.5, 0.9],
  // Oman to China
  [137, -25, 1.6, 1.8],
  [124.5, -20.5, 3, 2],
  [-115.05, 32.95, 0.15, 0.2],
  [-114.1, 31.95, 0.4, 0.35],
  [-105.55, 37.76, 0.07, 0.07],
  [-43, -2.55, 0.35, 0.2]
  // Australia and America
];
var none = { much: 0, lat: 0 };
var it9 = { much: 0, lat: 0 };
var sandAt = /* @__PURE__ */ __name((lng, lat) => {
  for (const [x, y, w, h] of SEAS) {
    const a = (lng - x) / w, b = (lat - y) / h;
    if (a < 1 && a > -1 && b < 1 && b > -1) {
      const off = a * a + b * b;
      if (off < 1) {
        it9.much = smooth14(1, 0.75, off);
        it9.lat = y;
        return it9;
      }
    }
  }
  return none;
}, "sandAt");
var WIDE = 120;
var CREST = 0.7;
var STEEP = 0.6;
var dunesAt = /* @__PURE__ */ __name((lng, lat, radius, X, Y, Z, fine) => {
  if (fine > WIDE / 5) return 0;
  const bend2 = ripple(X / 340, Y / 340, Z / 340) * 1.9 + ripple(X / 120, Y / 120, Z / 120) * 0.5, along = lng * radius * Math.cos(lat * RAD2) / WIDE + bend2, t = along - Math.floor(along), much = smooth14(-0.32, 0.25, ripple(X / 420 + 5, Y / 420, Z / 420));
  const up = t < CREST ? (t / CREST) ** 1.35 : 1 - (t - CREST) / (1 - CREST);
  return up * much * WIDE * (1 - CREST) * STEEP * 0.75;
}, "dunesAt");

// ../../../home/user/open-historia-haze/node_modules/@mapbox/point-geometry/index.js
function Point(x, y) {
  this.x = x;
  this.y = y;
}
__name(Point, "Point");
Point.prototype = {
  /**
   * Clone this point, returning a new point that can be modified
   * without affecting the old one.
   * @return {Point} the clone
   */
  clone() {
    return new Point(this.x, this.y);
  },
  /**
   * Add this point's x & y coordinates to another point,
   * yielding a new point.
   * @param {Point} p the other point
   * @return {Point} output point
   */
  add(p) {
    return this.clone()._add(p);
  },
  /**
   * Subtract this point's x & y coordinates to from point,
   * yielding a new point.
   * @param {Point} p the other point
   * @return {Point} output point
   */
  sub(p) {
    return this.clone()._sub(p);
  },
  /**
   * Multiply this point's x & y coordinates by point,
   * yielding a new point.
   * @param {Point} p the other point
   * @return {Point} output point
   */
  multByPoint(p) {
    return this.clone()._multByPoint(p);
  },
  /**
   * Divide this point's x & y coordinates by point,
   * yielding a new point.
   * @param {Point} p the other point
   * @return {Point} output point
   */
  divByPoint(p) {
    return this.clone()._divByPoint(p);
  },
  /**
   * Multiply this point's x & y coordinates by a factor,
   * yielding a new point.
   * @param {number} k factor
   * @return {Point} output point
   */
  mult(k) {
    return this.clone()._mult(k);
  },
  /**
   * Divide this point's x & y coordinates by a factor,
   * yielding a new point.
   * @param {number} k factor
   * @return {Point} output point
   */
  div(k) {
    return this.clone()._div(k);
  },
  /**
   * Rotate this point around the 0, 0 origin by an angle a,
   * given in radians
   * @param {number} a angle to rotate around, in radians
   * @return {Point} output point
   */
  rotate(a) {
    return this.clone()._rotate(a);
  },
  /**
   * Rotate this point around p point by an angle a,
   * given in radians
   * @param {number} a angle to rotate around, in radians
   * @param {Point} p Point to rotate around
   * @return {Point} output point
   */
  rotateAround(a, p) {
    return this.clone()._rotateAround(a, p);
  },
  /**
   * Multiply this point by a 4x1 transformation matrix
   * @param {[number, number, number, number]} m transformation matrix
   * @return {Point} output point
   */
  matMult(m) {
    return this.clone()._matMult(m);
  },
  /**
   * Calculate this point but as a unit vector from 0, 0, meaning
   * that the distance from the resulting point to the 0, 0
   * coordinate will be equal to 1 and the angle from the resulting
   * point to the 0, 0 coordinate will be the same as before.
   * @return {Point} unit vector point
   */
  unit() {
    return this.clone()._unit();
  },
  /**
   * Compute a perpendicular point, where the new y coordinate
   * is the old x coordinate and the new x coordinate is the old y
   * coordinate multiplied by -1
   * @return {Point} perpendicular point
   */
  perp() {
    return this.clone()._perp();
  },
  /**
   * Return a version of this point with the x & y coordinates
   * rounded to integers.
   * @return {Point} rounded point
   */
  round() {
    return this.clone()._round();
  },
  /**
   * Return the magnitude of this point: this is the Euclidean
   * distance from the 0, 0 coordinate to this point's x and y
   * coordinates.
   * @return {number} magnitude
   */
  mag() {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  },
  /**
   * Judge whether this point is equal to another point, returning
   * true or false.
   * @param {Point} other the other point
   * @return {boolean} whether the points are equal
   */
  equals(other) {
    return this.x === other.x && this.y === other.y;
  },
  /**
   * Calculate the distance from this point to another point
   * @param {Point} p the other point
   * @return {number} distance
   */
  dist(p) {
    return Math.sqrt(this.distSqr(p));
  },
  /**
   * Calculate the distance from this point to another point,
   * without the square root step. Useful if you're comparing
   * relative distances.
   * @param {Point} p the other point
   * @return {number} distance
   */
  distSqr(p) {
    const dx = p.x - this.x, dy = p.y - this.y;
    return dx * dx + dy * dy;
  },
  /**
   * Get the angle from the 0, 0 coordinate to this point, in radians
   * coordinates.
   * @return {number} angle
   */
  angle() {
    return Math.atan2(this.y, this.x);
  },
  /**
   * Get the angle from this point to another point, in radians
   * @param {Point} b the other point
   * @return {number} angle
   */
  angleTo(b) {
    return Math.atan2(this.y - b.y, this.x - b.x);
  },
  /**
   * Get the angle between this point and another point, in radians
   * @param {Point} b the other point
   * @return {number} angle
   */
  angleWith(b) {
    return this.angleWithSep(b.x, b.y);
  },
  /**
   * Find the angle of the two vectors, solving the formula for
   * the cross product a x b = |a||b|sin(θ) for θ.
   * @param {number} x the x-coordinate
   * @param {number} y the y-coordinate
   * @return {number} the angle in radians
   */
  angleWithSep(x, y) {
    return Math.atan2(
      this.x * y - this.y * x,
      this.x * x + this.y * y
    );
  },
  /** @param {[number, number, number, number]} m */
  _matMult(m) {
    const x = m[0] * this.x + m[1] * this.y, y = m[2] * this.x + m[3] * this.y;
    this.x = x;
    this.y = y;
    return this;
  },
  /** @param {Point} p */
  _add(p) {
    this.x += p.x;
    this.y += p.y;
    return this;
  },
  /** @param {Point} p */
  _sub(p) {
    this.x -= p.x;
    this.y -= p.y;
    return this;
  },
  /** @param {number} k */
  _mult(k) {
    this.x *= k;
    this.y *= k;
    return this;
  },
  /** @param {number} k */
  _div(k) {
    this.x /= k;
    this.y /= k;
    return this;
  },
  /** @param {Point} p */
  _multByPoint(p) {
    this.x *= p.x;
    this.y *= p.y;
    return this;
  },
  /** @param {Point} p */
  _divByPoint(p) {
    this.x /= p.x;
    this.y /= p.y;
    return this;
  },
  _unit() {
    this._div(this.mag());
    return this;
  },
  _perp() {
    const y = this.y;
    this.y = this.x;
    this.x = -y;
    return this;
  },
  /** @param {number} angle */
  _rotate(angle) {
    const cos = Math.cos(angle), sin = Math.sin(angle), x = cos * this.x - sin * this.y, y = sin * this.x + cos * this.y;
    this.x = x;
    this.y = y;
    return this;
  },
  /**
   * @param {number} angle
   * @param {Point} p
   */
  _rotateAround(angle, p) {
    const cos = Math.cos(angle), sin = Math.sin(angle), x = p.x + cos * (this.x - p.x) - sin * (this.y - p.y), y = p.y + sin * (this.x - p.x) + cos * (this.y - p.y);
    this.x = x;
    this.y = y;
    return this;
  },
  _round() {
    this.x = Math.round(this.x);
    this.y = Math.round(this.y);
    return this;
  },
  constructor: Point
};
Point.convert = function(p) {
  if (p instanceof Point) {
    return (
      /** @type {Point} */
      p
    );
  }
  if (Array.isArray(p)) {
    return new Point(+p[0], +p[1]);
  }
  if (p.x !== void 0 && p.y !== void 0) {
    return new Point(+p.x, +p.y);
  }
  throw new Error("Expected [x, y] or {x, y} point format");
};

// ../../../home/user/open-historia-haze/node_modules/@mapbox/vector-tile/index.js
var VectorTileFeature = class {
  static {
    __name(this, "VectorTileFeature");
  }
  /**
   * @param {PbfReader} pbf
   * @param {number} end
   * @param {number} extent
   * @param {string[]} keys
   * @param {(number | string | boolean)[]} values
   */
  constructor(pbf, end, extent, keys, values) {
    this.properties = /* @__PURE__ */ Object.create(null);
    this.extent = extent;
    this.type = 0;
    this.id = void 0;
    this._pbf = pbf;
    this._geometry = -1;
    this._keys = keys;
    this._values = values;
    while (pbf.pos < end) {
      const tag = pbf.readVarint();
      if (tag === 8) this.id = pbf.readVarint();
      else if (tag === 18) {
        const tagsEnd = pbf.readVarint() + pbf.pos;
        while (pbf.pos < tagsEnd) {
          const key = keys[pbf.readVarint()];
          const value = values[pbf.readVarint()];
          this.properties[key] = value;
        }
      } else if (tag === 24) this.type = /** @type {0 | 1 | 2 | 3} */
      pbf.readVarint();
      else if (tag === 34) {
        this._geometry = pbf.pos;
        pbf.skip(tag);
      } else pbf.skip(tag);
    }
  }
  loadGeometry() {
    if (this._geometry < 0) throw new Error("feature has no geometry");
    const pbf = this._pbf;
    pbf.pos = this._geometry;
    const end = pbf.readVarint() + pbf.pos;
    const lines = [];
    let line2;
    let cmd = 1;
    let length = 0;
    let x = 0;
    let y = 0;
    while (pbf.pos < end) {
      if (length <= 0) {
        const cmdLen = pbf.readVarint();
        cmd = cmdLen & 7;
        length = cmdLen >> 3;
        if (length === 0) continue;
      }
      length--;
      if (cmd === 1) {
        x += pbf.readSVarint();
        y += pbf.readSVarint();
        if (line2) lines.push(line2);
        line2 = [new Point(x, y)];
      } else if (cmd === 2) {
        x += pbf.readSVarint();
        y += pbf.readSVarint();
        if (line2) line2.push(new Point(x, y));
      } else if (cmd === 7) {
        if (line2) {
          line2.push(line2[0].clone());
        }
      } else {
        throw new Error(`unknown command ${cmd}`);
      }
    }
    if (line2) lines.push(line2);
    return lines;
  }
  bbox() {
    if (this._geometry < 0) throw new Error("feature has no geometry");
    const pbf = this._pbf;
    pbf.pos = this._geometry;
    const end = pbf.readVarint() + pbf.pos;
    let cmd = 1, length = 0, x = 0, y = 0, x1 = Infinity, x2 = -Infinity, y1 = Infinity, y2 = -Infinity;
    while (pbf.pos < end) {
      if (length <= 0) {
        const cmdLen = pbf.readVarint();
        cmd = cmdLen & 7;
        length = cmdLen >> 3;
        if (length === 0) continue;
      }
      length--;
      if (cmd === 1 || cmd === 2) {
        x += pbf.readSVarint();
        y += pbf.readSVarint();
        if (x < x1) x1 = x;
        if (x > x2) x2 = x;
        if (y < y1) y1 = y;
        if (y > y2) y2 = y;
      } else if (cmd !== 7) {
        throw new Error(`unknown command ${cmd}`);
      }
    }
    return [x1, y1, x2, y2];
  }
  /**
   * @param {number} x
   * @param {number} y
   * @param {number} z
   * @return {Feature}
   */
  toGeoJSON(x, y, z) {
    const size = this.extent * Math.pow(2, z), x0 = this.extent * x, y0 = this.extent * y, vtCoords = this.loadGeometry();
    function projectPoint(p) {
      return [
        (p.x + x0) * 360 / size - 180,
        360 / Math.PI * Math.atan(Math.exp((1 - (p.y + y0) * 2 / size) * Math.PI)) - 90
      ];
    }
    __name(projectPoint, "projectPoint");
    function projectLine(line2) {
      return line2.map(projectPoint);
    }
    __name(projectLine, "projectLine");
    let geometry;
    if (this.type === 1) {
      const points = [];
      for (const line2 of vtCoords) {
        points.push(line2[0]);
      }
      const coordinates = projectLine(points);
      geometry = points.length === 1 ? { type: "Point", coordinates: coordinates[0] } : { type: "MultiPoint", coordinates };
    } else if (this.type === 2) {
      const coordinates = vtCoords.map(projectLine);
      geometry = coordinates.length === 1 ? { type: "LineString", coordinates: coordinates[0] } : { type: "MultiLineString", coordinates };
    } else if (this.type === 3) {
      const polygons = classifyRings(vtCoords);
      const coordinates = [];
      for (const polygon of polygons) {
        coordinates.push(polygon.map(projectLine));
      }
      geometry = coordinates.length === 1 ? { type: "Polygon", coordinates: coordinates[0] } : { type: "MultiPolygon", coordinates };
    } else {
      throw new Error("unknown feature type");
    }
    const result = {
      type: "Feature",
      geometry,
      properties: this.properties
    };
    if (this.id != null) {
      result.id = this.id;
    }
    return result;
  }
};
VectorTileFeature.types = ["Unknown", "Point", "LineString", "Polygon"];
function classifyRings(rings) {
  const len = rings.length;
  if (len <= 1) return [rings];
  const polygons = [];
  let polygon, ccw;
  for (let i = 0; i < len; i++) {
    const area2 = signedArea(rings[i]);
    if (area2 === 0) continue;
    if (ccw === void 0) ccw = area2 < 0;
    if (ccw === area2 < 0) {
      if (polygon) polygons.push(polygon);
      polygon = [rings[i]];
    } else if (polygon) {
      polygon.push(rings[i]);
    }
  }
  if (polygon) polygons.push(polygon);
  return polygons;
}
__name(classifyRings, "classifyRings");
function signedArea(ring) {
  let sum = 0;
  for (let i = 0, len = ring.length, j = len - 1, p1, p2; i < len; j = i++) {
    p1 = ring[i];
    p2 = ring[j];
    sum += (p2.x - p1.x) * (p1.y + p2.y);
  }
  return sum;
}
__name(signedArea, "signedArea");
var VectorTileLayer = class {
  static {
    __name(this, "VectorTileLayer");
  }
  /**
   * @param {PbfReader} pbf
   * @param {number} [end]
   */
  constructor(pbf, end) {
    this.version = 1;
    this.name = "";
    this.extent = 4096;
    this.length = 0;
    this._pbf = pbf;
    this._keys = [];
    this._values = [];
    this._features = [];
    if (end === void 0) end = pbf.length;
    while (pbf.pos < end) {
      const tag = pbf.readVarint();
      if (tag === 10) this.name = pbf.readString();
      else if (tag === 18) {
        this._features.push(pbf.pos);
        pbf.skip(tag);
      } else if (tag === 26) this._keys.push(pbf.readString());
      else if (tag === 34) this._values.push(readValueMessage(pbf));
      else if (tag === 40) this.extent = pbf.readVarint();
      else if (tag === 120) this.version = pbf.readVarint();
      else pbf.skip(tag);
    }
    this.length = this._features.length;
  }
  /** return feature `i` from this layer as a `VectorTileFeature`
   * @param {number} i
   */
  feature(i) {
    if (i < 0 || i >= this._features.length) throw new Error("feature index out of bounds");
    this._pbf.pos = this._features[i];
    const end = this._pbf.readVarint() + this._pbf.pos;
    return new VectorTileFeature(this._pbf, end, this.extent, this._keys, this._values);
  }
};
function readValueMessage(pbf) {
  let value = null;
  const end = pbf.readVarint() + pbf.pos;
  while (pbf.pos < end) {
    const tag = pbf.readVarint();
    value = tag === 10 ? pbf.readString() : tag === 21 ? pbf.readFloat() : tag === 25 ? pbf.readDouble() : tag === 32 ? pbf.readVarint(true) : tag === 40 ? pbf.readVarint() : tag === 48 ? pbf.readSVarint() : tag === 56 ? pbf.readBoolean() : (pbf.skip(tag), null);
  }
  if (value == null) {
    throw new Error("unknown feature value");
  }
  return value;
}
__name(readValueMessage, "readValueMessage");
var VectorTile = class {
  static {
    __name(this, "VectorTile");
  }
  /**
   * @param {PbfReader} pbf
   * @param {number} [end]
   */
  constructor(pbf, end = pbf.length) {
    const layers = /* @__PURE__ */ Object.create(null);
    while (pbf.pos < end) {
      const tag = pbf.readVarint();
      if (tag === 26) {
        const layer = new VectorTileLayer(pbf, pbf.readVarint() + pbf.pos);
        if (layer.length) layers[layer.name] = layer;
      } else pbf.skip(tag);
    }
    this.layers = layers;
  }
};

// ../../../home/user/open-historia-haze/node_modules/pbf/index.js
var SHIFT_LEFT_32 = (1 << 16) * (1 << 16);
var SHIFT_RIGHT_32 = 1 / SHIFT_LEFT_32;
var TEXT_DECODER_MIN_LENGTH = 12;
var utf8TextDecoder = typeof TextDecoder === "undefined" ? null : new TextDecoder("utf-8");
var PBF_VARINT = 0;
var PBF_FIXED64 = 1;
var PBF_BYTES = 2;
var PBF_FIXED32 = 5;
var Pbf = class {
  static {
    __name(this, "Pbf");
  }
  /**
   * @param {Uint8Array | ArrayBuffer} [buf]
   */
  constructor(buf = new Uint8Array(16)) {
    this.buf = ArrayBuffer.isView(buf) ? buf : new Uint8Array(buf);
    this.dataView = new DataView(this.buf.buffer);
    this.pos = 0;
    this.type = 0;
    this.length = this.buf.length;
  }
  // === READING =================================================================
  /**
   * @template T
   * @param {(tag: number, result: T, pbf: Pbf) => void} readField
   * @param {T} result
   * @param {number} [end]
   */
  readFields(readField, result, end = this.length) {
    while (this.pos < end) {
      const val = this.readVarint(), tag = val >> 3, startPos = this.pos;
      this.type = val & 7;
      readField(tag, result, this);
      if (this.pos === startPos) this.skip(val);
    }
    return result;
  }
  /**
   * @template T
   * @param {(tag: number, result: T, pbf: Pbf) => void} readField
   * @param {T} result
   */
  readMessage(readField, result) {
    return this.readFields(readField, result, this.readVarint() + this.pos);
  }
  readFixed32() {
    const val = this.dataView.getUint32(this.pos, true);
    this.pos += 4;
    return val;
  }
  readSFixed32() {
    const val = this.dataView.getInt32(this.pos, true);
    this.pos += 4;
    return val;
  }
  // 64-bit int handling is based on github.com/dpw/node-buffer-more-ints (MIT-licensed)
  readFixed64() {
    const val = this.dataView.getUint32(this.pos, true) + this.dataView.getUint32(this.pos + 4, true) * SHIFT_LEFT_32;
    this.pos += 8;
    return val;
  }
  readSFixed64() {
    const val = this.dataView.getUint32(this.pos, true) + this.dataView.getInt32(this.pos + 4, true) * SHIFT_LEFT_32;
    this.pos += 8;
    return val;
  }
  readFloat() {
    const val = this.dataView.getFloat32(this.pos, true);
    this.pos += 4;
    return val;
  }
  readDouble() {
    const val = this.dataView.getFloat64(this.pos, true);
    this.pos += 8;
    return val;
  }
  /**
   * @param {boolean} [isSigned]
   */
  readVarint(isSigned) {
    const buf = this.buf;
    let val, b;
    b = buf[this.pos++];
    val = b & 127;
    if (b < 128) return val;
    b = buf[this.pos++];
    val |= (b & 127) << 7;
    if (b < 128) return val;
    b = buf[this.pos++];
    val |= (b & 127) << 14;
    if (b < 128) return val;
    b = buf[this.pos++];
    val |= (b & 127) << 21;
    if (b < 128) return val;
    b = buf[this.pos];
    val |= (b & 15) << 28;
    return readVarintRemainder(val, isSigned, this);
  }
  readVarint64() {
    return this.readVarint(true);
  }
  readSVarint() {
    const num = this.readVarint();
    return num % 2 === 1 ? (num + 1) / -2 : num / 2;
  }
  readBoolean() {
    return Boolean(this.readVarint());
  }
  readString() {
    const end = this.readVarint() + this.pos;
    const pos = this.pos;
    this.pos = end;
    if (end - pos >= TEXT_DECODER_MIN_LENGTH && utf8TextDecoder) {
      return utf8TextDecoder.decode(this.buf.subarray(pos, end));
    }
    return readUtf8(this.buf, pos, end);
  }
  readBytes() {
    const end = this.readVarint() + this.pos, buffer = this.buf.subarray(this.pos, end);
    this.pos = end;
    return buffer;
  }
  // verbose for performance reasons; doesn't affect gzipped size
  /**
   * @param {number[]} [arr]
   * @param {boolean} [isSigned]
   */
  readPackedVarint(arr = [], isSigned) {
    const end = this.readPackedEnd();
    while (this.pos < end) arr.push(this.readVarint(isSigned));
    return arr;
  }
  /** @param {number[]} [arr] */
  readPackedSVarint(arr = []) {
    const end = this.readPackedEnd();
    while (this.pos < end) arr.push(this.readSVarint());
    return arr;
  }
  /** @param {boolean[]} [arr] */
  readPackedBoolean(arr = []) {
    const end = this.readPackedEnd();
    while (this.pos < end) arr.push(this.readBoolean());
    return arr;
  }
  /** @param {number[]} [arr] */
  readPackedFloat(arr = []) {
    const end = this.readPackedEnd();
    while (this.pos < end) arr.push(this.readFloat());
    return arr;
  }
  /** @param {number[]} [arr] */
  readPackedDouble(arr = []) {
    const end = this.readPackedEnd();
    while (this.pos < end) arr.push(this.readDouble());
    return arr;
  }
  /** @param {number[]} [arr] */
  readPackedFixed32(arr = []) {
    const end = this.readPackedEnd();
    while (this.pos < end) arr.push(this.readFixed32());
    return arr;
  }
  /** @param {number[]} [arr] */
  readPackedSFixed32(arr = []) {
    const end = this.readPackedEnd();
    while (this.pos < end) arr.push(this.readSFixed32());
    return arr;
  }
  /** @param {number[]} [arr] */
  readPackedFixed64(arr = []) {
    const end = this.readPackedEnd();
    while (this.pos < end) arr.push(this.readFixed64());
    return arr;
  }
  /** @param {number[]} [arr] */
  readPackedSFixed64(arr = []) {
    const end = this.readPackedEnd();
    while (this.pos < end) arr.push(this.readSFixed64());
    return arr;
  }
  readPackedEnd() {
    return this.type === PBF_BYTES ? this.readVarint() + this.pos : this.pos + 1;
  }
  /** @param {number} val */
  skip(val) {
    const type = val & 7;
    if (type === PBF_VARINT) while (this.buf[this.pos++] > 127) {
    }
    else if (type === PBF_BYTES) this.pos = this.readVarint() + this.pos;
    else if (type === PBF_FIXED32) this.pos += 4;
    else if (type === PBF_FIXED64) this.pos += 8;
    else throw new Error(`Unimplemented type: ${type}`);
  }
  // === WRITING =================================================================
  /**
   * @param {number} tag
   * @param {number} type
   */
  writeTag(tag, type) {
    this.writeVarint(tag << 3 | type);
  }
  /** @param {number} min */
  realloc(min) {
    let length = this.length || 16;
    while (length < this.pos + min) length *= 2;
    if (length !== this.length) {
      const buf = new Uint8Array(length);
      buf.set(this.buf);
      this.buf = buf;
      this.dataView = new DataView(buf.buffer);
      this.length = length;
    }
  }
  finish() {
    this.length = this.pos;
    this.pos = 0;
    return this.buf.subarray(0, this.length);
  }
  /** @param {number} val */
  writeFixed32(val) {
    this.realloc(4);
    this.dataView.setInt32(this.pos, val, true);
    this.pos += 4;
  }
  /** @param {number} val */
  writeSFixed32(val) {
    this.realloc(4);
    this.dataView.setInt32(this.pos, val, true);
    this.pos += 4;
  }
  /** @param {number} val */
  writeFixed64(val) {
    this.realloc(8);
    this.dataView.setInt32(this.pos, val & -1, true);
    this.dataView.setInt32(this.pos + 4, Math.floor(val * SHIFT_RIGHT_32), true);
    this.pos += 8;
  }
  /** @param {number} val */
  writeSFixed64(val) {
    this.realloc(8);
    this.dataView.setInt32(this.pos, val & -1, true);
    this.dataView.setInt32(this.pos + 4, Math.floor(val * SHIFT_RIGHT_32), true);
    this.pos += 8;
  }
  /** @param {number} val */
  writeVarint(val) {
    val = +val || 0;
    if (val > 268435455 || val < 0) {
      writeBigVarint(val, this);
      return;
    }
    this.realloc(4);
    this.buf[this.pos++] = val & 127 | (val > 127 ? 128 : 0);
    if (val <= 127) return;
    this.buf[this.pos++] = (val >>>= 7) & 127 | (val > 127 ? 128 : 0);
    if (val <= 127) return;
    this.buf[this.pos++] = (val >>>= 7) & 127 | (val > 127 ? 128 : 0);
    if (val <= 127) return;
    this.buf[this.pos++] = val >>> 7 & 127;
  }
  /** @param {number} val */
  writeSVarint(val) {
    this.writeVarint(val < 0 ? -val * 2 - 1 : val * 2);
  }
  /** @param {boolean} val */
  writeBoolean(val) {
    this.writeVarint(+val);
  }
  /** @param {string} str */
  writeString(str) {
    str = String(str);
    this.realloc(str.length * 4);
    this.pos++;
    const startPos = this.pos;
    this.pos = writeUtf8(this.buf, str, this.pos);
    const len = this.pos - startPos;
    if (len >= 128) makeRoomForExtraLength(startPos, len, this);
    this.pos = startPos - 1;
    this.writeVarint(len);
    this.pos += len;
  }
  /** @param {number} val */
  writeFloat(val) {
    this.realloc(4);
    this.dataView.setFloat32(this.pos, val, true);
    this.pos += 4;
  }
  /** @param {number} val */
  writeDouble(val) {
    this.realloc(8);
    this.dataView.setFloat64(this.pos, val, true);
    this.pos += 8;
  }
  /** @param {Uint8Array} buffer */
  writeBytes(buffer) {
    const len = buffer.length;
    this.writeVarint(len);
    this.realloc(len);
    for (let i = 0; i < len; i++) this.buf[this.pos++] = buffer[i];
  }
  /**
   * @template T
   * @param {(obj: T, pbf: Pbf) => void} fn
   * @param {T} obj
   */
  writeRawMessage(fn, obj) {
    this.pos++;
    const startPos = this.pos;
    fn(obj, this);
    const len = this.pos - startPos;
    if (len >= 128) makeRoomForExtraLength(startPos, len, this);
    this.pos = startPos - 1;
    this.writeVarint(len);
    this.pos += len;
  }
  /**
   * @template T
   * @param {number} tag
   * @param {(obj: T, pbf: Pbf) => void} fn
   * @param {T} obj
   */
  writeMessage(tag, fn, obj) {
    this.writeTag(tag, PBF_BYTES);
    this.writeRawMessage(fn, obj);
  }
  /**
   * @param {number} tag
   * @param {number[]} arr
   */
  writePackedVarint(tag, arr) {
    if (arr.length) this.writeMessage(tag, writePackedVarint, arr);
  }
  /**
   * @param {number} tag
   * @param {number[]} arr
   */
  writePackedSVarint(tag, arr) {
    if (arr.length) this.writeMessage(tag, writePackedSVarint, arr);
  }
  /**
   * @param {number} tag
   * @param {boolean[]} arr
   */
  writePackedBoolean(tag, arr) {
    if (arr.length) this.writeMessage(tag, writePackedBoolean, arr);
  }
  /**
   * @param {number} tag
   * @param {number[]} arr
   */
  writePackedFloat(tag, arr) {
    if (arr.length) this.writeMessage(tag, writePackedFloat, arr);
  }
  /**
   * @param {number} tag
   * @param {number[]} arr
   */
  writePackedDouble(tag, arr) {
    if (arr.length) this.writeMessage(tag, writePackedDouble, arr);
  }
  /**
   * @param {number} tag
   * @param {number[]} arr
   */
  writePackedFixed32(tag, arr) {
    if (arr.length) this.writeMessage(tag, writePackedFixed32, arr);
  }
  /**
   * @param {number} tag
   * @param {number[]} arr
   */
  writePackedSFixed32(tag, arr) {
    if (arr.length) this.writeMessage(tag, writePackedSFixed32, arr);
  }
  /**
   * @param {number} tag
   * @param {number[]} arr
   */
  writePackedFixed64(tag, arr) {
    if (arr.length) this.writeMessage(tag, writePackedFixed64, arr);
  }
  /**
   * @param {number} tag
   * @param {number[]} arr
   */
  writePackedSFixed64(tag, arr) {
    if (arr.length) this.writeMessage(tag, writePackedSFixed64, arr);
  }
  /**
   * @param {number} tag
   * @param {Uint8Array} buffer
   */
  writeBytesField(tag, buffer) {
    this.writeTag(tag, PBF_BYTES);
    this.writeBytes(buffer);
  }
  /**
   * @param {number} tag
   * @param {number} val
   */
  writeFixed32Field(tag, val) {
    this.writeTag(tag, PBF_FIXED32);
    this.writeFixed32(val);
  }
  /**
   * @param {number} tag
   * @param {number} val
   */
  writeSFixed32Field(tag, val) {
    this.writeTag(tag, PBF_FIXED32);
    this.writeSFixed32(val);
  }
  /**
   * @param {number} tag
   * @param {number} val
   */
  writeFixed64Field(tag, val) {
    this.writeTag(tag, PBF_FIXED64);
    this.writeFixed64(val);
  }
  /**
   * @param {number} tag
   * @param {number} val
   */
  writeSFixed64Field(tag, val) {
    this.writeTag(tag, PBF_FIXED64);
    this.writeSFixed64(val);
  }
  /**
   * @param {number} tag
   * @param {number} val
   */
  writeVarintField(tag, val) {
    this.writeTag(tag, PBF_VARINT);
    this.writeVarint(val);
  }
  /**
   * @param {number} tag
   * @param {number} val
   */
  writeSVarintField(tag, val) {
    this.writeTag(tag, PBF_VARINT);
    this.writeSVarint(val);
  }
  /**
   * @param {number} tag
   * @param {string} str
   */
  writeStringField(tag, str) {
    this.writeTag(tag, PBF_BYTES);
    this.writeString(str);
  }
  /**
   * @param {number} tag
   * @param {number} val
   */
  writeFloatField(tag, val) {
    this.writeTag(tag, PBF_FIXED32);
    this.writeFloat(val);
  }
  /**
   * @param {number} tag
   * @param {number} val
   */
  writeDoubleField(tag, val) {
    this.writeTag(tag, PBF_FIXED64);
    this.writeDouble(val);
  }
  /**
   * @param {number} tag
   * @param {boolean} val
   */
  writeBooleanField(tag, val) {
    this.writeVarintField(tag, +val);
  }
};
function readVarintRemainder(l, s, p) {
  const buf = p.buf;
  let h, b;
  b = buf[p.pos++];
  h = (b & 112) >> 4;
  if (b < 128) return toNum(l, h, s);
  b = buf[p.pos++];
  h |= (b & 127) << 3;
  if (b < 128) return toNum(l, h, s);
  b = buf[p.pos++];
  h |= (b & 127) << 10;
  if (b < 128) return toNum(l, h, s);
  b = buf[p.pos++];
  h |= (b & 127) << 17;
  if (b < 128) return toNum(l, h, s);
  b = buf[p.pos++];
  h |= (b & 127) << 24;
  if (b < 128) return toNum(l, h, s);
  b = buf[p.pos++];
  h |= (b & 1) << 31;
  if (b < 128) return toNum(l, h, s);
  throw new Error("Expected varint not more than 10 bytes");
}
__name(readVarintRemainder, "readVarintRemainder");
function toNum(low, high, isSigned) {
  return isSigned ? high * 4294967296 + (low >>> 0) : (high >>> 0) * 4294967296 + (low >>> 0);
}
__name(toNum, "toNum");
function writeBigVarint(val, pbf) {
  let low, high;
  if (val >= 0) {
    low = val % 4294967296 | 0;
    high = val / 4294967296 | 0;
  } else {
    low = ~(-val % 4294967296);
    high = ~(-val / 4294967296);
    if (low ^ 4294967295) {
      low = low + 1 | 0;
    } else {
      low = 0;
      high = high + 1 | 0;
    }
  }
  if (val >= 18446744073709552e3 || val < -18446744073709552e3) {
    throw new Error("Given varint doesn't fit into 10 bytes");
  }
  pbf.realloc(10);
  writeBigVarintLow(low, high, pbf);
  writeBigVarintHigh(high, pbf);
}
__name(writeBigVarint, "writeBigVarint");
function writeBigVarintLow(low, high, pbf) {
  pbf.buf[pbf.pos++] = low & 127 | 128;
  low >>>= 7;
  pbf.buf[pbf.pos++] = low & 127 | 128;
  low >>>= 7;
  pbf.buf[pbf.pos++] = low & 127 | 128;
  low >>>= 7;
  pbf.buf[pbf.pos++] = low & 127 | 128;
  low >>>= 7;
  pbf.buf[pbf.pos] = low & 127;
}
__name(writeBigVarintLow, "writeBigVarintLow");
function writeBigVarintHigh(high, pbf) {
  const lsb = (high & 7) << 4;
  pbf.buf[pbf.pos++] |= lsb | ((high >>>= 3) ? 128 : 0);
  if (!high) return;
  pbf.buf[pbf.pos++] = high & 127 | ((high >>>= 7) ? 128 : 0);
  if (!high) return;
  pbf.buf[pbf.pos++] = high & 127 | ((high >>>= 7) ? 128 : 0);
  if (!high) return;
  pbf.buf[pbf.pos++] = high & 127 | ((high >>>= 7) ? 128 : 0);
  if (!high) return;
  pbf.buf[pbf.pos++] = high & 127 | ((high >>>= 7) ? 128 : 0);
  if (!high) return;
  pbf.buf[pbf.pos++] = high & 127;
}
__name(writeBigVarintHigh, "writeBigVarintHigh");
function makeRoomForExtraLength(startPos, len, pbf) {
  const extraLen = len <= 16383 ? 1 : len <= 2097151 ? 2 : len <= 268435455 ? 3 : Math.floor(Math.log(len) / (Math.LN2 * 7));
  pbf.realloc(extraLen);
  for (let i = pbf.pos - 1; i >= startPos; i--) pbf.buf[i + extraLen] = pbf.buf[i];
}
__name(makeRoomForExtraLength, "makeRoomForExtraLength");
function writePackedVarint(arr, pbf) {
  for (let i = 0; i < arr.length; i++) pbf.writeVarint(arr[i]);
}
__name(writePackedVarint, "writePackedVarint");
function writePackedSVarint(arr, pbf) {
  for (let i = 0; i < arr.length; i++) pbf.writeSVarint(arr[i]);
}
__name(writePackedSVarint, "writePackedSVarint");
function writePackedFloat(arr, pbf) {
  for (let i = 0; i < arr.length; i++) pbf.writeFloat(arr[i]);
}
__name(writePackedFloat, "writePackedFloat");
function writePackedDouble(arr, pbf) {
  for (let i = 0; i < arr.length; i++) pbf.writeDouble(arr[i]);
}
__name(writePackedDouble, "writePackedDouble");
function writePackedBoolean(arr, pbf) {
  for (let i = 0; i < arr.length; i++) pbf.writeBoolean(arr[i]);
}
__name(writePackedBoolean, "writePackedBoolean");
function writePackedFixed32(arr, pbf) {
  for (let i = 0; i < arr.length; i++) pbf.writeFixed32(arr[i]);
}
__name(writePackedFixed32, "writePackedFixed32");
function writePackedSFixed32(arr, pbf) {
  for (let i = 0; i < arr.length; i++) pbf.writeSFixed32(arr[i]);
}
__name(writePackedSFixed32, "writePackedSFixed32");
function writePackedFixed64(arr, pbf) {
  for (let i = 0; i < arr.length; i++) pbf.writeFixed64(arr[i]);
}
__name(writePackedFixed64, "writePackedFixed64");
function writePackedSFixed64(arr, pbf) {
  for (let i = 0; i < arr.length; i++) pbf.writeSFixed64(arr[i]);
}
__name(writePackedSFixed64, "writePackedSFixed64");
function readUtf8(buf, pos, end) {
  let str = "";
  let i = pos;
  while (i < end) {
    const b0 = buf[i];
    let c = null;
    let bytesPerSequence = b0 > 239 ? 4 : b0 > 223 ? 3 : b0 > 191 ? 2 : 1;
    if (i + bytesPerSequence > end) break;
    let b1, b2, b3;
    if (bytesPerSequence === 1) {
      if (b0 < 128) {
        c = b0;
      }
    } else if (bytesPerSequence === 2) {
      b1 = buf[i + 1];
      if ((b1 & 192) === 128) {
        c = (b0 & 31) << 6 | b1 & 63;
        if (c <= 127) {
          c = null;
        }
      }
    } else if (bytesPerSequence === 3) {
      b1 = buf[i + 1];
      b2 = buf[i + 2];
      if ((b1 & 192) === 128 && (b2 & 192) === 128) {
        c = (b0 & 15) << 12 | (b1 & 63) << 6 | b2 & 63;
        if (c <= 2047 || c >= 55296 && c <= 57343) {
          c = null;
        }
      }
    } else if (bytesPerSequence === 4) {
      b1 = buf[i + 1];
      b2 = buf[i + 2];
      b3 = buf[i + 3];
      if ((b1 & 192) === 128 && (b2 & 192) === 128 && (b3 & 192) === 128) {
        c = (b0 & 15) << 18 | (b1 & 63) << 12 | (b2 & 63) << 6 | b3 & 63;
        if (c <= 65535 || c >= 1114112) {
          c = null;
        }
      }
    }
    if (c === null) {
      c = 65533;
      bytesPerSequence = 1;
    } else if (c > 65535) {
      c -= 65536;
      str += String.fromCharCode(c >>> 10 & 1023 | 55296);
      c = 56320 | c & 1023;
    }
    str += String.fromCharCode(c);
    i += bytesPerSequence;
  }
  return str;
}
__name(readUtf8, "readUtf8");
function writeUtf8(buf, str, pos) {
  for (let i = 0, c, lead; i < str.length; i++) {
    c = str.charCodeAt(i);
    if (c > 55295 && c < 57344) {
      if (lead) {
        if (c < 56320) {
          buf[pos++] = 239;
          buf[pos++] = 191;
          buf[pos++] = 189;
          lead = c;
          continue;
        } else {
          c = lead - 55296 << 10 | c - 56320 | 65536;
          lead = null;
        }
      } else {
        if (c > 56319 || i + 1 === str.length) {
          buf[pos++] = 239;
          buf[pos++] = 191;
          buf[pos++] = 189;
        } else {
          lead = c;
        }
        continue;
      }
    } else if (lead) {
      buf[pos++] = 239;
      buf[pos++] = 191;
      buf[pos++] = 189;
      lead = null;
    }
    if (c < 128) {
      buf[pos++] = c;
    } else {
      if (c < 2048) {
        buf[pos++] = c >> 6 | 192;
      } else {
        if (c < 65536) {
          buf[pos++] = c >> 12 | 224;
        } else {
          buf[pos++] = c >> 18 | 240;
          buf[pos++] = c >> 12 & 63 | 128;
        }
        buf[pos++] = c >> 6 & 63 | 128;
      }
      buf[pos++] = c & 63 | 128;
    }
  }
  return pos;
}
__name(writeUtf8, "writeUtf8");

// src/Game/Space/streets/pieces.js
var PI3 = Math.PI;
var clamp12 = /* @__PURE__ */ __name((v, low, high) => v < low ? low : v > high ? high : v, "clamp");
var ZOOM = 14;
var MANY2 = 2 ** ZOOM;
var onNet = /* @__PURE__ */ __name((x, y, z) => [(Math.atan2(x, z) / (2 * PI3) + 0.5) * MANY2, (0.5 - Math.atanh(clamp12(y, -0.99627, 0.99627)) / (2 * PI3)) * MANY2], "onNet");
var offNet = /* @__PURE__ */ __name((a, b, out = [0, 0, 0]) => {
  const lng = (a / MANY2 - 0.5) * 2 * PI3, y = Math.tanh((0.5 - b / MANY2) * 2 * PI3), c = Math.sqrt(1 - y * y);
  out[0] = Math.sin(lng) * c;
  out[1] = y;
  out[2] = Math.cos(lng) * c;
  return out;
}, "offNet");
var wideOf = /* @__PURE__ */ __name((j, radius) => {
  const y = Math.tanh((0.5 - (j + 0.5) / MANY2) * 2 * PI3);
  return 2 * PI3 * radius * Math.sqrt(1 - y * y) / MANY2;
}, "wideOf");
var ROADS = Object.freeze({ motorway: { wide: 14, one: 11 }, trunk: { wide: 14, one: 9 }, primary: { wide: 13, one: 9 }, secondary: { wide: 11.5, one: 8 }, tertiary: { wide: 10, one: 7 }, minor: { wide: 7.5, one: 6 }, service: { wide: 4.5, one: 4 }, path: { wide: 2.6, one: 2.6 }, rail: { wide: 4.2, one: 4.2 } });
var KINDS3 = Object.freeze(Object.keys(ROADS));
var BASIN = 700;
var POND = 1e4;
var DRIVEN = /* @__PURE__ */ new Set(["motorway", "trunk", "primary", "secondary", "tertiary", "minor"]);
var SAME = { track: "path", raceway: "service", busway: "service", motorway_construction: null };
var HARD = /* @__PURE__ */ new Set(["pitch", "playground", "railway", "residential", "commercial", "retail", "industrial", "school", "hospital"]);
var readPiece = /* @__PURE__ */ __name((bytes, wide2) => {
  const out = { houses: [], roads: [], greens: [], waters: [], basins: [], sands: [] };
  if (!bytes?.length) return out;
  const { layers } = new VectorTile(new Pbf(bytes)), each = /* @__PURE__ */ __name((name, take) => {
    const layer = layers[name];
    if (!layer) return;
    const k = wide2 / layer.extent;
    for (let n3 = 0; n3 < layer.length; n3 += 1) {
      const one2 = layer.feature(n3);
      take(one2, k, layer.extent);
    }
  }, "each");
  const flat = /* @__PURE__ */ __name((points, k, closed) => {
    const many2 = points.length - (closed && points.length > 1 && points[0].x === points[points.length - 1].x && points[0].y === points[points.length - 1].y ? 1 : 0), line2 = new Float32Array(many2 * 2);
    for (let n3 = 0; n3 < many2; n3 += 1) {
      line2[n3 * 2] = points[n3].x * k;
      line2[n3 * 2 + 1] = points[n3].y * k;
    }
    return line2;
  }, "flat");
  const areas = /* @__PURE__ */ __name((one2, k) => {
    const found = [];
    let way = 0;
    for (const points of one2.loadGeometry()) {
      const ring = flat(points, k, true);
      if (ring.length < 6) continue;
      const size = areaOf(ring);
      if (!size) continue;
      way ||= Math.sign(size);
      if (Math.sign(size) === way) found.push([ring]);
      else found[found.length - 1]?.push(ring);
    }
    return found;
  }, "areas");
  each("building", (one2, k, extent) => {
    const p = one2.properties;
    if (one2.type !== 3 || p.hide_3d) return;
    const high = Number(p.render_height) || 5, low = Number(p.render_min_height) || 0;
    if (high <= low) return;
    for (const rings of areas(one2, k)) {
      const [x, z] = middleOf3(rings[0]), whole3 = extent * k;
      if (x >= 0 && z >= 0 && x < whole3 && z < whole3) out.houses.push({ high, low, colour: typeof p.colour === "string" ? p.colour : null, rings });
    }
  });
  each("transportation", (one2, k) => {
    const p = one2.properties, name = p.class in SAME ? SAME[p.class] : p.class;
    if (one2.type !== 2 || !ROADS[name] || p.brunnel === "tunnel" || p.subclass === "subway" || p.subclass === "corridor" || p.subclass === "platform" || name === "path" && p.indoor) return;
    for (const points of one2.loadGeometry()) {
      const line2 = flat(points, k, false);
      if (line2.length >= 4) out.roads.push({ kind: name, one: Boolean(p.oneway) && DRIVEN.has(name), bridge: p.brunnel === "bridge", steps: p.subclass === "steps", line: line2 });
    }
  });
  each("water", (one2, k) => {
    if (one2.type === 3 && one2.properties.brunnel !== "tunnel" && one2.properties.class !== "swimming_pool") for (const rings of areas(one2, k)) (Math.abs(areaOf(rings[0])) < (one2.properties.class === "river" || one2.properties.class === "ocean" ? BASIN : POND) ? out.basins : out.waters).push({ rings, sea: one2.properties.class === "ocean" });
  });
  each("landcover", (one2, k) => {
    const what = one2.properties.class;
    if (one2.type !== 3) return;
    if (what === "grass" || what === "wood" || what === "farmland" || what === "wetland") for (const rings of areas(one2, k)) out.greens.push({ wood: what === "wood", field: what === "farmland", rings });
    else if (what === "sand") for (const rings of areas(one2, k)) out.sands.push({ rings });
  });
  each("landuse", (one2, k) => {
    const what = one2.properties.class;
    if (one2.type === 3 && !HARD.has(what) && what === "cemetery") for (const rings of areas(one2, k)) out.greens.push({ wood: false, field: false, rings });
  });
  return out;
}, "readPiece");
var isDriven = /* @__PURE__ */ __name((kind) => DRIVEN.has(kind), "isDriven");
var areaOf = /* @__PURE__ */ __name((ring) => {
  let all = 0;
  for (let n3 = 0, m = ring.length - 2; n3 < ring.length; m = n3, n3 += 2) all += ring[m] * ring[n3 + 1] - ring[n3] * ring[m + 1];
  return all / 2;
}, "areaOf");
var middleOf3 = /* @__PURE__ */ __name((ring) => {
  let x = 0, z = 0;
  for (let n3 = 0; n3 < ring.length; n3 += 2) {
    x += ring[n3];
    z += ring[n3 + 1];
  }
  return [x / (ring.length / 2), z / (ring.length / 2)];
}, "middleOf");
var filled = /* @__PURE__ */ __name((list, n3, wide2, to = new Uint8Array(n3 * n3), value = 1) => {
  const k = n3 / wide2, cuts = [];
  for (const rings of list) {
    let top = Infinity, end = -Infinity;
    for (let i = 1; i < rings[0].length; i += 2) {
      if (rings[0][i] < top) top = rings[0][i];
      if (rings[0][i] > end) end = rings[0][i];
    }
    for (let j = Math.max(0, Math.ceil(top * k - 0.5)); j <= Math.min(n3 - 1, Math.floor(end * k - 0.5)); j += 1) {
      const z = (j + 0.5) / k;
      cuts.length = 0;
      for (const ring of rings) for (let a = 0, b = ring.length - 2; a < ring.length; b = a, a += 2) {
        const z0 = ring[b + 1], z1 = ring[a + 1];
        if (z0 > z !== z1 > z) cuts.push(ring[b] + (ring[a] - ring[b]) * (z - z0) / (z1 - z0));
      }
      cuts.sort((p, q) => p - q);
      for (let c = 0; c + 1 < cuts.length; c += 2) {
        const from3 = Math.max(0, Math.ceil(cuts[c] * k - 0.5)), till = Math.min(n3 - 1, Math.floor(cuts[c + 1] * k - 0.5));
        if (till >= from3) to.fill(value, j * n3 + from3, j * n3 + till + 1);
      }
    }
  }
  return to;
}, "filled");
var edges = /* @__PURE__ */ __name((list, n3, wide2, band) => {
  const inside2 = filled(list, n3, wide2), far = new Float32Array(n3 * n3).fill(band), k = n3 / wide2;
  for (const rings of list) for (const ring of rings) for (let a = 0, b = ring.length - 2; a < ring.length; b = a, a += 2) {
    const x0 = ring[b], z0 = ring[b + 1], dx = ring[a] - x0, dz = ring[a + 1] - z0, ll = dx * dx + dz * dz;
    if (ll < 1e-6) continue;
    const i0 = Math.max(0, Math.floor((Math.min(x0, x0 + dx) - band) * k)), i1 = Math.min(n3 - 1, Math.ceil((Math.max(x0, x0 + dx) + band) * k)), j0 = Math.max(0, Math.floor((Math.min(z0, z0 + dz) - band) * k)), j1 = Math.min(n3 - 1, Math.ceil((Math.max(z0, z0 + dz) + band) * k));
    for (let j = j0; j <= j1; j += 1) for (let i = i0; i <= i1; i += 1) {
      const px = (i + 0.5) / k - x0, pz = (j + 0.5) / k - z0, t = clamp12((px * dx + pz * dz) / ll, 0, 1), d = Math.hypot(px - dx * t, pz - dz * t), o = j * n3 + i;
      if (d < far[o]) far[o] = d;
    }
  }
  for (let o = 0; o < far.length; o += 1) if (inside2[o]) far[o] = -far[o];
  return far;
}, "edges");
var roadsIn = /* @__PURE__ */ __name((roads, n3, wide2, reach = 9) => {
  const data = new Float32Array(n3 * n3 * 4), edge = new Float32Array(n3 * n3).fill(reach), k = n3 / wide2;
  for (let o = 3; o < data.length; o += 4) data[o] = -1;
  for (const { kind, one: one2, line: line2, bridge } of roads) {
    const at = KINDS3.indexOf(kind), half2 = (one2 ? ROADS[kind].one : ROADS[kind].wide) / 2, all = half2 + reach, code = at + (one2 ? 16 : 0), minor = kind === "path" || kind === "service" || kind === "rail";
    let gone = 0;
    for (let a = 2; a < line2.length; a += 2) {
      const x0 = line2[a - 2], z0 = line2[a - 1];
      let dx = line2[a] - x0, dz = line2[a + 1] - z0;
      const long2 = Math.hypot(dx, dz);
      if (long2 < 1e-3) continue;
      dx /= long2;
      dz /= long2;
      const i0 = Math.max(0, Math.floor((Math.min(x0, line2[a]) - all) * k)), i1 = Math.min(n3 - 1, Math.ceil((Math.max(x0, line2[a]) + all) * k)), j0 = Math.max(0, Math.floor((Math.min(z0, line2[a + 1]) - all) * k)), j1 = Math.min(n3 - 1, Math.ceil((Math.max(z0, line2[a + 1]) + all) * k));
      for (let j = j0; j <= j1; j += 1) for (let i = i0; i <= i1; i += 1) {
        const px = (i + 0.5) / k - x0, pz = (j + 0.5) / k - z0, along = px * dx + pz * dz, t = clamp12(along, 0, long2);
        let nx = -dz, nz = dx, side = px * nx + pz * nz;
        const ex = px - dx * t, ez = pz - dz * t, d = Math.hypot(ex, ez), o = j * n3 + i, off = d - half2 + (minor && d < half2 ? half2 * 0.02 : 0);
        const was = data[o * 4 + 3], over = off < edge[o] || off < 0 && was >= 0 && KINDS3[was & 15] === "path" && kind !== "path";
        if (!over || kind === "path" && was >= 0 && KINDS3[was & 15] !== "path" && edge[o] < 0.6 || bridge === null) continue;
        let s = gone + along;
        if (t !== along && d > 1e-3) {
          nx = ex / d;
          nz = ez / d;
          side = d;
          s = gone + t;
        }
        let way = Math.atan2(-nx, nz);
        if (way < 0) {
          way += PI3;
          side = -side;
          s = -s;
        }
        if (way >= PI3) {
          way -= PI3;
          side = -side;
          s = -s;
        }
        edge[o] = off;
        data[o * 4] = side;
        data[o * 4 + 1] = way;
        data[o * 4 + 2] = (s % 48 + 48) % 48;
        data[o * 4 + 3] = code;
      }
      gone += long2;
    }
  }
  return { data, edge };
}, "roadsIn");
var crossings = /* @__PURE__ */ __name((roads) => {
  const at = /* @__PURE__ */ new Map();
  for (const { kind, one: one2, line: line2 } of roads) {
    if (!DRIVEN.has(kind)) continue;
    const half2 = (one2 ? ROADS[kind].one : ROADS[kind].wide) / 2;
    for (let n3 = 0; n3 < line2.length; n3 += 2) {
      const key = `${Math.round(line2[n3] * 2)}/${Math.round(line2[n3 + 1] * 2)}`, arms = n3 === 0 || n3 === line2.length - 2 ? 1 : 2, was = at.get(key);
      if (was) {
        was.arms += arms;
        was.half = Math.max(was.half, half2);
      } else at.set(key, { x: line2[n3], z: line2[n3 + 1], arms, half: half2 });
    }
  }
  return [...at.values()].filter(({ arms }) => arms > 2).map(({ x, z, half: half2 }) => [x, z, half2]);
}, "crossings");
var softened = /* @__PURE__ */ __name((from3, n3, r) => {
  let a = Float32Array.from(from3), b = new Float32Array(n3 * n3);
  const pass = /* @__PURE__ */ __name((p, q, step2, row6) => {
    for (let j = 0; j < n3; j += 1) {
      let sum = 0;
      const first = j * row6, at = /* @__PURE__ */ __name((i) => p[first + clamp12(i, 0, n3 - 1) * step2], "at");
      for (let i = -r; i <= r; i += 1) sum += at(i);
      for (let i = 0; i < n3; i += 1) {
        q[first + i * step2] = sum / (2 * r + 1);
        sum += at(i + r + 1) - at(i - r);
      }
    }
  }, "pass");
  for (let k = 0; k < 2; k += 1) {
    pass(a, b, 1, n3);
    pass(b, a, n3, 1);
  }
  return a;
}, "softened");

// src/Game/Space/streets/where.js
var CITIES = Object.freeze([]);
var AROUND = 40075;
var RAD3 = Math.PI / 180;
var spots = CITIES.map(({ lng, lat, km }) => ({ a: (lng / 360 + 0.5) * MANY2, b: (0.5 - Math.atanh(Math.sin(lat * RAD3)) / (2 * Math.PI)) * MANY2, most: km * MANY2 / (AROUND * Math.cos(lat * RAD3)) }));
var hasStreets = /* @__PURE__ */ __name((i, j) => {
  const at = (i % MANY2 + MANY2) % MANY2;
  return spots.some(({ a, b, most }) => Math.hypot(at + 0.5 - a, j + 0.5 - b) <= most);
}, "hasStreets");

// src/Game/Space/streets/lying.js
var N2 = 256;
var BANK2 = 48;
var LEVELS = 24;
var NONE2 = 1e9;
var clamp13 = /* @__PURE__ */ __name((v, low, high) => v < low ? low : v > high ? high : v, "clamp");
var smooth15 = /* @__PURE__ */ __name((a, b, v) => {
  const t = clamp13((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}, "smooth");
var lyingOf = /* @__PURE__ */ __name((piece, i, j, wide2, high) => {
  const hard = filled(piece.houses.map(({ rings }) => rings), N2, wide2), k = N2 / wide2;
  for (const { kind, line: line2 } of piece.roads) if (isDriven(kind) || kind === "service") for (let n3 = 2; n3 < line2.length; n3 += 2) {
    const dx = line2[n3] - line2[n3 - 2], dz = line2[n3 + 1] - line2[n3 - 1], many2 = Math.max(1, Math.ceil(Math.hypot(dx, dz) * k));
    for (let m = 0; m <= many2; m += 1) {
      const x = Math.floor((line2[n3 - 2] + dx * m / many2) * k), z = Math.floor((line2[n3 - 1] + dz * m / many2) * k);
      if (x >= 0 && z >= 0 && x < N2 && z < N2) hard[z * N2 + x] = 1;
    }
  }
  const soft4 = softened(hard, N2, 4), town = new Uint8Array(N2 * N2);
  for (let n3 = 0; n3 < town.length; n3 += 1) town[n3] = 255 * smooth15(0.02, 0.14, soft4[n3]);
  if (!piece.waters.length) return { town, shore: null, level: null };
  const shore = edges(piece.waters.map(({ rings }) => rings), N2, wide2, BANK2), first = new Float32Array(LEVELS * LEVELS).fill(NONE2), level = new Float32Array(LEVELS * LEVELS).fill(NONE2), each = N2 / LEVELS;
  for (let z = 0; z < N2; z += 3) for (let x = 0; x < N2; x += 3) {
    if (shore[z * N2 + x] > -2) continue;
    const o = Math.floor(z / each) * LEVELS + Math.floor(x / each), h = high(i + (x + 0.5) / N2, j + (z + 0.5) / N2);
    if (h < first[o]) first[o] = h;
  }
  for (let z = 0; z < LEVELS; z += 1) for (let x = 0; x < LEVELS; x += 1) {
    let low = NONE2;
    for (let b = -2; b <= 2; b += 1) for (let a = -2; a <= 2; a += 1) {
      const v = z + b, u = x + a;
      if (u >= 0 && v >= 0 && u < LEVELS && v < LEVELS) low = Math.min(low, first[v * LEVELS + u]);
    }
    level[z * LEVELS + x] = low;
  }
  return { town, shore, level };
}, "lyingOf");
var plain = /* @__PURE__ */ __name(async (url) => {
  const got2 = await fetch(url);
  if (!got2.ok) throw new Error(`${got2.status} ${url}`);
  return got2;
}, "plain");
var createLying = /* @__PURE__ */ __name(({ source = null, radius, kept: kept3 = 60, take = plain, measured = null, has: wanted = hasStreets }) => {
  const pieces = /* @__PURE__ */ new Map(), coming = /* @__PURE__ */ new Map(), it10 = { town: 0, shore: BANK2, level: NONE2 };
  let address = null, used = 0, version = 0;
  const keyOf2 = /* @__PURE__ */ __name((i, j) => `${(i % MANY2 + MANY2) % MANY2}/${clamp13(j, 0, MANY2 - 1)}`, "keyOf"), where = /* @__PURE__ */ __name(() => address ??= take(source).then((got2) => got2.json()).then(({ tiles }) => tiles[0]).catch((error) => {
    address = null;
    throw error;
  }), "where");
  const read = /* @__PURE__ */ __name(async (i, j) => {
    const url = (await where()).replace("{z}", ZOOM).replace("{x}", i).replace("{y}", j), got2 = await fetch(url);
    if (got2.status === 404 || got2.status === 204) return readPiece(null);
    if (!got2.ok) throw new Error(`${got2.status} ${url}`);
    return readPiece(new Uint8Array(await got2.arrayBuffer()), wideOf(j, radius));
  }, "read");
  const put = /* @__PURE__ */ __name((key, lying) => {
    pieces.set(key, { ...lying, used });
    if (pieces.size > kept3) {
      const [last] = [...pieces].sort((a, b) => a[1].used - b[1].used);
      pieces.delete(last[0]);
    }
    version += 1;
  }, "put"), gone = /* @__PURE__ */ new Set();
  const near = /* @__PURE__ */ __name((i, j) => pieces.get(keyOf2(i, j)), "near"), from3 = /* @__PURE__ */ __name((list, n3, x, z, far) => {
    const u = clamp13(x * n3 - 0.5, 0, n3 - 1.001), v = clamp13(z * n3 - 0.5, 0, n3 - 1.001), a = Math.floor(u), b = Math.floor(v), s = u - a, t = v - b, o = b * n3 + a, q = list[o], r = list[o + 1], p = list[o + n3], w = list[o + n3 + 1];
    if (far && (q === NONE2 || r === NONE2 || p === NONE2 || w === NONE2)) return Math.min(q, r, p, w);
    return (q * (1 - s) + r * s) * (1 - t) + (p * (1 - s) + w * s) * t;
  }, "from");
  return {
    get version() {
      return version;
    },
    read,
    put: /* @__PURE__ */ __name((i, j, lying) => put(keyOf2(i, j), lying), "put"),
    has: /* @__PURE__ */ __name((i, j) => pieces.has(keyOf2(i, j)), "has"),
    /** This one can't be had now, or there is nothing in it: nobody waits for it. */
    none: /* @__PURE__ */ __name((i, j) => {
      gone.add(keyOf2(i, j));
      version += 1;
    }, "none"),
    settled: /* @__PURE__ */ __name((x, y, z) => {
      if (!source) return true;
      const [a, b] = onNet(x, y, z), i = Math.floor(a), j = Math.floor(b), key = keyOf2(i, j);
      return !wanted(i, j) || pieces.has(key) || gone.has(key);
    }, "settled"),
    kept: /* @__PURE__ */ __name((i, j) => near(i, j), "kept"),
    /** The pieces some places lie in ([x, y, z] one after the other), fetched and read: a promise. What can't be had counts as open land. */
    ready: /* @__PURE__ */ __name((places) => {
      if (!source) return Promise.resolve();
      used += 1;
      const names = /* @__PURE__ */ new Set(), p = [0, 0, 0];
      for (let n3 = 0; n3 < places.length; n3 += 3) {
        const [a, b] = onNet(places[n3], places[n3 + 1], places[n3 + 2]);
        if (wanted(Math.floor(a), Math.floor(b))) names.add(keyOf2(Math.floor(a), Math.floor(b)));
      }
      return Promise.all([...names].map((key) => {
        const had = pieces.get(key);
        if (had) {
          had.used = used;
          return null;
        }
        if (!coming.has(key)) {
          const [i, j] = key.split("/").map(Number);
          const all = [0, 0.33, 0.67, 1].flatMap((b) => [0, 0.33, 0.67, 1].flatMap((a) => [...offNet(i + a, j + b)]));
          coming.set(key, Promise.all([read(i, j), measured.ready(all)]).then(([piece]) => put(key, lyingOf(piece, i, j, wideOf(j, radius), (a, b) => {
            offNet(a, b, p);
            return measured.high(p[0], p[1], p[2]);
          }))).catch(() => {
            setTimeout(() => coming.delete(key), 15e3);
            return "failed";
          }).then((is) => {
            if (is !== "failed") coming.delete(key);
          }));
        }
        return coming.get(key);
      }));
    }, "ready"),
    /** What lies at a place: { town (0 to 1), shore (metres to the water's edge, below 0 in it), level }, the same object each time; null where the piece isn't known. */
    at: /* @__PURE__ */ __name((x, y, z) => {
      if (!pieces.size) return null;
      const [a, b] = onNet(x, y, z), i = Math.floor(a), j = Math.floor(b), one2 = near(i, j);
      if (!one2) return null;
      one2.used = used;
      it10.town = from3(one2.town, N2, a - i, b - j) / 255;
      it10.shore = one2.shore ? from3(one2.shore, N2, a - i, b - j) : BANK2;
      it10.level = one2.level && it10.shore < BANK2 - 1 ? from3(one2.level, LEVELS, a - i, b - j, true) : NONE2;
      return it10;
    }, "at")
  };
}, "createLying");
var laid = /* @__PURE__ */ __name((lies2, high, water, inland) => {
  const { town, shore, level } = lies2;
  let calm = town;
  if (level === NONE2 || shore >= BANK2) return { high, water, calm };
  const wall = smooth15(0.15, 0.6, town);
  if (shore > 0) {
    const from3 = inland(BANK2 - 3 - shore), up = high + (Math.max(high, from3) - high) * wall * smooth15(BANK2, BANK2 * 0.6, shore), down = smooth15(1.9, 0.4, shore);
    return { high: up + (level - 1.5 - up) * down * wall + (Math.min(up, level + 0.35 + shore * 0.12) - up) * (1 - wall) * smooth15(10, 0, shore), water: level, calm: Math.max(calm, smooth15(14, 4, shore)) };
  }
  return { high: level - 1.5 - 30 * smooth15(0, -26, shore), water: level, calm: 1 };
}, "laid");

// src/Game/Space/port/plan.js
var FIELD2 = Object.freeze({ w: 400, d: 250, r: 50, out: 240 });
var fieldOf = /* @__PURE__ */ __name((freighters = 1) => freighters > 1 ? { ...FIELD2, w: 730 } : FIELD2, "fieldOf");
var BERTHS = Object.freeze([[-20, -125], [-350, -125], [310, -125]]);
var PIT = Object.freeze({ x0: -106, x1: 122, z: 27, deep: 9, ship: 12 });
var HALL = Object.freeze({ x: -40, z: 90, half: 135 });
var TOWER = Object.freeze({ x: 152, z: 56 });
var BOXES = Object.freeze({ x: 276, z: 24 });
var FUEL = Object.freeze({ x: -300, z: 88 });
var FLOODS = Object.freeze([[-118, -44], [-124, 30], [104, -44]].map(([u, v]) => Object.freeze([u, v, u < 0 ? 5 : -5, v < 0 ? 4 : -4])));
var PARKED = Object.freeze([[119, -1], [119, 1], [139, -1], [139, 1]]);
var ROAD_FROM = HALL.z + 150;
var offField = /* @__PURE__ */ __name((x, z, { w, d, r } = FIELD2) => {
  const a = Math.abs(x) - w + r, b = Math.abs(z) - d + r;
  return Math.hypot(Math.max(0, a), Math.max(0, b)) + Math.min(0, Math.max(a, b)) - r;
}, "offField");
var portAxes = /* @__PURE__ */ __name(({ lng, lat, turn = 0 }) => {
  const a = lng * Math.PI / 180, b = lat * Math.PI / 180, up = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], e = [Math.cos(a), 0, -Math.sin(a)], s = [Math.sin(a) * Math.sin(b), -Math.cos(b), Math.cos(a) * Math.sin(b)], c = Math.cos(turn), n3 = Math.sin(turn);
  return { up, east: e.map((v, k) => v * c + s[k] * n3), south: s.map((v, k) => v * c - e[k] * n3) };
}, "portAxes");
var levelFor = /* @__PURE__ */ __name((port, radius) => {
  const { up, east, south } = portAxes(port), field = fieldOf(port.freighters), far = Math.cos((field.w + field.d + field.out) / radius), it10 = { even: 0, low: 0 };
  return (x, y, z, fine = 0) => {
    it10.even = it10.low = 0;
    if (x * up[0] + y * up[1] + z * up[2] < far) return it10;
    const off = offField((x * east[0] + y * east[1] + z * east[2]) * radius, (x * south[0] + y * south[1] + z * south[2]) * radius, field);
    it10.even = 1 - smooth14(4, field.out, off);
    it10.low = port.launch ? Math.min(PIT.deep + 3, fine * fine * 2e-3) - 0.35 : (PIT.deep + 3) * smooth14(-14, -44, off);
    return it10;
  };
}, "levelFor");
var builtOf = /* @__PURE__ */ __name((warm, grows) => warm < 3 ? "cold" : grows < 0.25 ? "dry" : "mild", "builtOf");
var spotsOf = /* @__PURE__ */ __name((port, radius) => {
  const { up, east, south } = portAxes(port), { w, d } = fieldOf(port.freighters), places = [];
  for (let j = -2; j <= 2; j += 1) for (let i = -2; i <= 2; i += 1) {
    const p = up.map((v, k) => v + (east[k] * i * w * 0.5 + south[k] * j * d * 0.5) / radius), l = Math.hypot(...p);
    places.push(...p.map((v) => v / l));
  }
  return places;
}, "spotsOf");
var underPort = /* @__PURE__ */ __name((port, radius, i, j) => {
  const at = offNet(i + 0.5, j + 0.5), { up } = portAxes(port), { w, out } = fieldOf(port.freighters);
  return Math.hypot(...at.map((v, k) => v - up[k])) * radius < wideOf(j, radius) * 0.71 + w + out;
}, "underPort");

// src/Game/Space/port/plain.js
var RAD4 = Math.PI / 180;
var ROCK = [[0.17, 0.155, 0.135], [0.3, 0.2, 0.13]];
var SNOW = [0.84, 0.88, 0.94];
var SAND = [0.5, 0.41, 0.27];
var SHINGLE = [0.23, 0.22, 0.2];
var NONE3 = -1e9;
var HILLS = Object.freeze({ dry: [230, 2600, 15e3], mild: [260, 2200, 14e3], cold: [900, 1900, 12e3] });
var HIGH2 = 7;
var createPlain = /* @__PURE__ */ __name(({ radius, look, plain: { port: at_, land, sea = null } }) => {
  const port = { turn: 0, ...at_, high: HIGH2 }, flat = levelFor(port, radius), { up, east, south } = portAxes({ ...port, turn: 0 }), { hue, warm } = land, grows = growsBy(hue), kind = builtOf(warm, grows), [tall, from3, to] = HILLS[kind], own = { high: 0, water: NONE3, hue: [0, 0, 0], patch: [0, 0] }, way = sea && [Math.sin(sea.way * RAD4), -Math.cos(sea.way * RAD4)];
  const on = [0, 0], here = /* @__PURE__ */ __name((x, y, z) => {
    on[0] = (x * east[0] + y * east[1] + z * east[2]) * radius;
    on[1] = (x * south[0] + y * south[1] + z * south[2]) * radius;
    return x * up[0] + y * up[1] + z * up[2] > 0;
  }, "here");
  const high = /* @__PURE__ */ __name((X, Y, Z, front, fine) => {
    const [a, b] = on, far = Math.hypot(a, b), fold2 = /* @__PURE__ */ __name((wide2, by) => 1 - 2 * Math.abs(ripple(X / wide2 + by, Y / wide2, Z / wide2)), "fold"), swell2 = ripple(X / 1900, Y / 1900 + 3, Z / 1900) * 9 + ripple(X / 420, Y / 420, Z / 420) * 2.4;
    if (!front || far > 9e4) return HIGH2;
    let much = smooth14(from3, to, far), its2 = HIGH2 + swell2 * smooth14(250, 1100, far), shore = 1e9;
    if (way) {
      shore = sea.off + 260 * ripple(X / 900, Y / 900 + 11, Z / 900) + 70 * ripple(X / 260, Y / 260, Z / 260) - (a * way[0] + b * way[1]);
      much *= smooth14(200, 5200, shore);
    }
    if (much > 0) {
      const ridge = fold2(5200, 3) ** 2 * 0.62 + (fine < 900 ? fold2(1900, 7) ** 2 * 0.28 : 0.12) + (fine < 260 ? fold2(640, 1) * 0.1 : 0.05);
      its2 += much * tall * Math.max(0, ridge - 0.16) * (0.75 + 0.9 * (ripple(X / 13e3, Y / 13e3, Z / 13e3 + 5) + 0.25));
    }
    if (shore < 420) its2 = its2 * smooth14(-10, 420, shore) + (shore > 0 ? 0.35 + shore * 0.012 : shore * 0.05) * (1 - smooth14(-10, 420, shore));
    return Math.max(-30, its2);
  }, "high");
  const at = /* @__PURE__ */ __name((x, y, z, fine = 0, colour = false) => {
    const front = here(x, y, z), X = x * radius, Y = y * radius, Z = z * radius;
    let h = high(X, Y, Z, front, fine);
    const { even, low } = flat(x, y, z, fine);
    if (even > 0) h += (HIGH2 - 0.45 - low - h) * even;
    else if (fine < 24) h += (ripple(X / 37, Y / 37, Z / 37) * 0.8 + ripple(X / 15, Y / 15, Z / 15) * 0.3) * smooth14(0.4, 5, h);
    if (even > 0 && fine < 24) h += ripple(X / 15, Y / 15, Z / 15) * 0.12 * (1 - even);
    own.high = h;
    own.water = sea && even < 0.98 ? 0 : NONE3;
    if (colour) {
      const n1 = ripple(X / 2600, Y / 2600, Z / 2600), n22 = ripple(X / 700 + 7, Y / 700, Z / 700), n3 = ripple(X / 190, Y / 190 + 5, Z / 190), much = 1 + n1 * 0.3 + n22 * 0.34 + n3 * 0.26, { hue: c } = own;
      for (let k = 0; k < 3; k += 1) c[k] = hue[k] * much;
      if (h > 40) {
        const d = 60 / radius, a = on[0], b = on[1];
        on[0] = a + 60;
        const e = high(X + east[0] * d * radius, Y + east[1] * d * radius, Z + east[2] * d * radius, front, fine);
        on[0] = a;
        on[1] = b + 60;
        const s = high(X + south[0] * d * radius, Y + south[1] * d * radius, Z + south[2] * d * radius, front, fine), steep = Math.hypot(e - h, s - h) / 60, bare = smooth14(0.3, 0.75, steep + n3 * 0.3) * 0.85, rock = ROCK[kind === "dry" ? 1 : 0], white = kind === "cold" ? smooth14(130, 420, h + n22 * 260) * (1 - 0.8 * smooth14(0.55, 1, steep)) : 0;
        for (let k = 0; k < 3; k += 1) {
          c[k] += (rock[k] * (1 + n3 * 0.5) - c[k]) * bare;
          c[k] += (SNOW[k] - c[k]) * white;
        }
      }
      if (kind === "cold") {
        const lies2 = smooth14(-0.34, 0.1, n22 + n3 * 0.7) * 0.9;
        for (let k = 0; k < 3; k += 1) c[k] += (SNOW[k] * 0.86 - c[k]) * lies2;
      }
      if (sea && h < 5) {
        const shore = smooth14(3.4, 1.4, h + n3 * 1.6), its2 = warm > 9 ? SAND : SHINGLE;
        for (let k = 0; k < 3; k += 1) c[k] += (its2[k] * (1 + n3 * 0.3) - c[k]) * shore;
      }
    }
    return own;
  }, "at");
  return {
    at,
    radius,
    sea: look.sea,
    lush: false,
    grows: growsBy,
    dry: 0.4,
    version: 1,
    ports: [port],
    begin: /* @__PURE__ */ __name(async () => true, "begin"),
    hasStreets: /* @__PURE__ */ __name(() => false, "hasStreets"),
    known: /* @__PURE__ */ __name(() => true, "known"),
    level: /* @__PURE__ */ __name((x, y, z) => {
      const { high: h, water } = at(x, y, z, 1500);
      return Math.max(h, water);
    }, "level"),
    warm: /* @__PURE__ */ __name(() => warm, "warm"),
    lushAt: /* @__PURE__ */ __name(() => grows, "lushAt"),
    wooded: /* @__PURE__ */ __name((x, y, z) => woodedAt(x * radius, y * radius, z * radius, 0), "wooded"),
    woods: /* @__PURE__ */ __name((x, y, z) => {
      here(x, y, z);
      return woodsAt(at_.lat, Math.max(0, high(x * radius, y * radius, z * radius, true, 700)), grows);
    }, "woods")
  };
}, "createPlain");

// src/Game/Space/open/real.js
var PI4 = Math.PI;
var clamp14 = /* @__PURE__ */ __name((v, low, high) => v < low ? low : v > high ? high : v, "clamp");
var LITTLE = [[88, 2.2, 26], [37, 0.9, 11], [15, 0.35, 4.6], [6.1, 0.12, 1.5]];
var CRAGS = [[190, 46], [74, 19], [29, 7]];
var growsBy = /* @__PURE__ */ __name(([r, g, b]) => {
  const all = r + g + b;
  return smooth14(0.02, 0.24, (2 * g - r - b) / Math.max(1e-4, all) + 0.25 * (smooth14(0.12, 0.04, all / 3) - 0.5));
}, "growsBy");
var richer = /* @__PURE__ */ __name((c) => {
  const much = growsBy(c), grey2 = c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15;
  for (let k = 0; k < 3; k += 1) c[k] = Math.max(4e-3, grey2 + (c[k] - grey2) * 1.55) * 1.25;
  c[0] *= 1 - 0.1 * much;
  c[1] *= 1 + 0.16 * much;
  c[2] *= 1 - 0.22 * much;
  if (c[1] > c[0] && much > 0) {
    c[2] += (Math.min(c[2], c[1] * 0.55) - c[2]) * much;
    c[0] += (Math.max(c[0], c[1] * 0.52) - c[0]) * much;
  }
  return c;
}, "richer");
var ROCK2 = [0.17, 0.155, 0.135];
var GREY = [0.19, 0.19, 0.195];
var SNOW2 = [0.84, 0.88, 0.94];
var LITTER = [0.075, 0.058, 0.03];
var CROWNS = [0.024, 0.04, 0.014];
var BEACH2 = [0.5, 0.41, 0.27];
var SHINGLE2 = [0.23, 0.22, 0.2];
var BEDS = [[0.56, 0.41, 0.26], [0.36, 0.125, 0.06], [0.46, 0.21, 0.095], [0.27, 0.1, 0.055], [0.52, 0.32, 0.18], [0.4, 0.155, 0.075]];
var THICK = 58;
var bed = /* @__PURE__ */ __name((n3, k) => BEDS[((n3 * 7 + Math.floor(n3 / 3) * 2) % 6 + 6) % 6][k], "bed");
var SNOWLINE = [[0, 5e3], [30, 5100], [46, 2950], [62, 1400], [72, 600], [82, 0], [90, 0]];
var snowAt = /* @__PURE__ */ __name((lat) => {
  for (let n3 = 1; n3 < SNOWLINE.length; n3 += 1) {
    const [a, h] = SNOWLINE[n3 - 1], [b, i] = SNOWLINE[n3];
    if (lat <= b) return h + (i - h) * (lat - a) / (b - a);
  }
  return 0;
}, "snowAt");
var warmAt = /* @__PURE__ */ __name((lat, high) => 27 - 28 * Math.sin(lat * PI4 / 180) ** 2 - 6 * smooth14(66, 74, Math.abs(lat)) - Math.max(0, high) * 6e-3, "warmAt");
var woodsAt = /* @__PURE__ */ __name((lat, high, grows = 1) => {
  const warm = warmAt(lat, high), all = smooth14(-1.5, 1.5, warm), firs = Math.max(smooth14(9, 5, warm), smooth14(700, 1600, high) * smooth14(16, 11, warm));
  return { trees: all * (1 - 0.8 * firs), firs: all * firs, hot: smooth14(16, 20, warm) * smooth14(0.75, 0.45, grows), wet: smooth14(21, 24, warm) * smooth14(0.5, 0.75, grows) };
}, "woodsAt");
var woodedAt = /* @__PURE__ */ __name((X, Y, Z, steep = 0) => smooth14(-0.01, 0.05, ripple(X / 1500, Y / 1500, Z / 1500) * 0.7 + ripple(X / 480 + 3, Y / 480, Z / 480) * 0.5 + ripple(X / 150, Y / 150 + 9, Z / 150) * 0.28 - 0.03 + 0.3 * smooth14(0.18, 0.5, steep)), "woodedAt");
var groundOfWorld = /* @__PURE__ */ __name((its2) => its2.plain ? createPlain(its2) : its2.real ? createReal(its2) : createHeights(its2), "groundOfWorld");
var createReal = /* @__PURE__ */ __name(({ maps, look, radius, real, take, ports: ports_ = [] }) => {
  const ports = ports_.map((one2) => ({ ...one2, high: 0 })), flats = ports.map((port) => levelFor(port, radius)), has = /* @__PURE__ */ __name((i, j) => hasStreets(i, j) && !ports.some((port) => underPort(port, radius, i, j)), "has");
  const relief = createRelief({ real, water: maps.water, ...take ? { take } : {} }), { base } = maps, it10 = { high: 0, water: -1e9, hue: [0, 0, 0], patch: [1, 0] }, own = [0, 0, 0], lying = createLying({ source: real.streets || null, radius, has, measured: { ready: /* @__PURE__ */ __name((places) => relief.ready(places, 20, false), "ready"), high: /* @__PURE__ */ __name((x, y, z) => relief.at(x, y, z, 20).high, "high") } }), turned = [0, 0, 0];
  const inland = /* @__PURE__ */ __name((x, y, z, fine) => (far_) => {
    const d = 9 / radius, l = Math.hypot(x, z) || 1, e = [z / l, 0, -x / l], n3 = [-y * (x / l), l, -y * (z / l)], shoreAt2 = /* @__PURE__ */ __name((k, m) => lying.at(x + e[0] * k * d + n3[0] * m * d, y + n3[1] * m * d, z + e[2] * k * d + n3[2] * m * d)?.shore ?? BANK2, "shoreAt");
    const a = shoreAt2(1, 0) - shoreAt2(-1, 0), b = shoreAt2(0, 1) - shoreAt2(0, -1), s = far_ / (radius * (Math.hypot(a, b) || 1));
    for (let k = 0; k < 3; k += 1) turned[k] = (k === 0 ? x : k === 1 ? y : z) + (e[k] * a + n3[k] * b) * s;
    const long2 = Math.hypot(...turned);
    return relief.at(turned[0] / long2, turned[1] / long2, turned[2] / long2, fine).high;
  }, "inland");
  const far = /* @__PURE__ */ __name((x, y, z) => {
    const u = Math.atan2(x, z) / (2 * PI4) + 0.5, v = 0.5 - Math.asin(clamp14(y, -1, 1)) / PI4, X = u * base.w - 0.5, Y = clamp14(v * base.h - 0.5, 0, base.h - 1.001), i = Math.floor(X), j = Math.floor(Y), s = X - i, t = Y - j, a = (i % base.w + base.w) % base.w, b = (a + 1) % base.w, q = /* @__PURE__ */ __name((m, n3, k) => base.data[(n3 * base.w + m) * 4 + k], "q");
    for (let k = 0; k < 3; k += 1) own[k] = (q(a, j, k) * (1 - s) + q(b, j, k) * s) * (1 - t) + (q(a, j + 1, k) * (1 - s) + q(b, j + 1, k) * s) * t;
  }, "far");
  const at = /* @__PURE__ */ __name((x, y, z, fine = 0, hue = false) => {
    let { high: high_, water, steep } = relief.at(x, y, z, fine), calm = 0;
    const lies2 = fine < 40 ? lying.at(x, y, z) : null;
    if (lies2) {
      const { town, shore: shore2, level } = lies2;
      ({ high: high_, water, calm } = laid({ town, shore: shore2, level }, high_, water, inland(x, y, z, fine)));
    }
    let made = 0;
    for (let n3 = 0; n3 < ports.length; n3 += 1) {
      const { even, low } = flats[n3](x, y, z, fine);
      if (even <= 0) continue;
      const port = ports[n3];
      made = Math.max(made, even);
      high_ += (port.high - 0.45 - low - high_) * even;
      calm = Math.max(calm, even);
      if (even > 0.98) water = -1e9;
    }
    const X = x * radius, Y = y * radius, Z = z * radius, shore = water > -1e8 ? smooth14(0.5, 6, high_ - water) : 1;
    let little = 0;
    const lng = Math.atan2(x, z), sea = sandAt(lng * 180 / PI4, Math.asin(clamp14(y, -1, 1)) * 180 / PI4), middle = sea.lat;
    let sand = 0;
    if (sea.much > 0) {
      if (!relief.hue(x, y, z, own)) far(x, y, z);
      for (let k = 0; k < 3; k += 1) own[k] = (own[k] / 255) ** 2;
      sand = sea.much * (1 - smooth14(0.25, 0.5, growsBy(own))) * smooth14(0.09, 0.17, (own[0] + own[1] + own[2]) / 3) * (1 - smooth14(0.8, 1.1, steep));
    }
    for (const [wide2, much, more] of LITTLE) if (wide2 > fine * 1.5) little += ripple(X / wide2, Y / wide2, Z / wide2) * (much + more * Math.min(1, steep * 1.4)) * (1 - 0.9 * sand);
    const high = high_ + (sand > 0 ? sand * (1 - made) * dunesAt(lng, middle, radius, X, Y, Z, fine) : 0);
    const crag = smooth14(0.6, 1.25, steep);
    if (crag > 0) {
      for (const [wide2, much] of CRAGS) if (wide2 > fine * 1.5) little += (0.35 - Math.abs(ripple(X / wide2 + 3, Y / wide2, Z / wide2))) * much * crag;
    }
    it10.high = high + little * shore * (1 - 0.96 * calm);
    it10.water = water;
    it10.patch[0] = sand;
    if (hue) {
      const n1 = ripple(X / 2600, Y / 2600, Z / 2600), n22 = ripple(X / 900 + 7, Y / 900, Z / 900), n3 = ripple(X / 260, Y / 260 + 5, Z / 260), bend2 = 900 / radius;
      if (fine > 1500 || !relief.hue(x + n22 * bend2, y + n1 * bend2, z + n3 * bend2, own)) far(x, y, z);
      const much = 1 + (n1 * 0.22 + n22 * 0.2 + n3 * 0.16) * smooth14(4e3, 400, fine) * (1 - 0.8 * sand);
      const { hue: c } = it10, up = Math.abs(Math.asin(clamp14(y, -1, 1)) * 180) / PI4;
      for (let k = 0; k < 3; k += 1) c[k] = (own[k] / 255) ** 2 * much;
      richer(c);
      const up_ = high + little + n1 * 30, dry = 1 - smooth14(0.25, 0.5, growsBy(c)), red = dry * smooth14(1.35, 2.3, c[0] / Math.max(0.01, c[2])) * (1 - sand), cold = smooth14(1.5, -1.5, warmAt(up, high));
      if (sand > 0) {
        c[1] += (Math.min(c[1], c[0] * 0.64) - c[1]) * sand;
        c[2] += (Math.min(c[2], c[0] * 0.38) - c[2]) * sand;
        for (let k = 0; k < 3; k += 1) c[k] *= 1 + 0.12 * sand;
      }
      if (fine < 12 && dry < 1) {
        const much2 = smooth14(21, 24, warmAt(up, high)) * smooth14(0.5, 0.75, growsBy(c)) * smooth14(-0.6, 0.2, n3 + 0.3) * 0.75;
        for (let k = 0; k < 3; k += 1) c[k] += (LITTER[k] - c[k]) * much2;
      }
      if (fine > 14 && fine < 1500 && dry < 1) {
        const warm = woodsAt(up, high, growsBy(c)), much2 = (1 - dry) * (warm.trees + warm.firs) * (1 - smooth14(0.8, 1.25, steep)) * smooth14(14, 30, fine) * smooth14(1500, 300, fine) * shore, wood = Math.max(woodedAt(X, Y, Z, relief.at(x, y, z, 300).steep), warm.wet);
        for (let k = 0; k < 3; k += 1) c[k] = c[k] * (1 + 0.25 * much2 * (1 - wood)) + (CROWNS[k] * (1 + n3) - c[k]) * 0.72 * much2 * wood;
      }
      if (water > -20 && water < 0.6 && high - water < 40) {
        const band = 2.6 + steep * Math.min(fine, 90) * 0.7, much2 = smooth14(band * 1.3, band * 0.8, high + little - water + n3 * 1.5) * (1 - smooth14(0.5, 0.9, steep)), mild = smooth14(7, 13, warmAt(up, 0)) * (1 - calm);
        for (let k = 0; k < 3; k += 1) c[k] += ((SHINGLE2[k] + (BEACH2[k] - SHINGLE2[k]) * mild) * (1 + n3 * 0.3) - c[k]) * much2;
      }
      if (red > 0) {
        const at_ = up_ / THICK, n4 = Math.floor(at_), t = smooth14(0.8, 1, at_ - n4), much2 = red * (0.1 + 0.85 * smooth14(0.25, 0.55, steep)) * smooth14(140, 50, fine) * (1 - smooth14(-400, 0, high - snowAt(up)));
        for (let k = 0; k < 3; k += 1) c[k] += ((bed(n4, k) * (1 - t) + bed(n4 + 1, k) * t) * (0.9 + 0.35 * n3) - c[k]) * much2;
      }
      const bare = Math.max(smooth14(0.62, 1.15, steep) * 0.7 * (1 - 0.8 * red), smooth14(0.35, 0.7, steep) * cold * 0.9) * (1 - sand), white = smooth14(-160, 160, high - snowAt(up) + n1 * 420 + n22 * 260) * (1 - 0.94 * smooth14(0.62, 1.05, steep + n3 * 0.25));
      for (let k = 0; k < 3; k += 1) {
        c[k] += ((ROCK2[k] + (GREY[k] - ROCK2[k]) * cold) * (1 + n3 * 0.5) - c[k]) * bare;
        c[k] += (SNOW2[k] - c[k]) * white;
      }
    }
    return it10;
  }, "at");
  return {
    at,
    wooded: /* @__PURE__ */ __name((x, y, z) => woodedAt(x * radius, y * radius, z * radius, relief.at(x, y, z, 300).steep), "wooded"),
    sea: look.sea,
    radius,
    lush: false,
    grows: growsBy,
    /** What of its woods stands at a place, 0 to 1 each: { trees (with leaves), firs, hot (how far they are those of hot dry land), wet (how far it is rainforest) }. */
    woods: /* @__PURE__ */ __name((x, y, z) => {
      const { high } = relief.at(x, y, z, 700);
      if (!relief.hue(x, y, z, own)) far(x, y, z);
      return woodsAt(Math.asin(clamp14(y, -1, 1)) * 180 / PI4, high, growsBy(richer(own.map((v) => (v / 255) ** 2))));
    }, "woods"),
    /** How far over the water ground must lie for a ship to stand on it, in metres. */
    dry: 0.4,
    level: /* @__PURE__ */ __name((x, y, z) => {
      const now = relief.at(x, y, z, 1500);
      return Math.max(now.high, now.water);
    }, "level"),
    /** Whether it can be had at all. */
    begin: ports.length ? async () => {
      const had = await relief.begin();
      if (!had) return had;
      for (const [n3, port] of ports.entries()) {
        const ways = port.turn === void 0 ? 12 : 1, all = Array.from({ length: ways }, (_, n4) => {
          const turn = port.turn ?? n4 * 2 * PI4 / ways;
          return { turn, places: spotsOf({ ...port, turn }, radius) };
        });
        await relief.ready(all.flatMap(({ places }) => places), 30, false);
        let best = null;
        for (const { turn, places } of all) {
          const highs = [];
          let wet = 0;
          for (let n4 = 0; n4 < places.length; n4 += 3) {
            const { high, water } = relief.at(places[n4], places[n4 + 1], places[n4 + 2], 30);
            if (water > high) wet += n4 >= places.length * 0.6 ? 3 : 1;
            highs.push(Math.max(high, water + 2.5));
          }
          highs.sort((a, b) => a - b);
          const bad = highs.at(-2) - highs[1] + wet * 4;
          if (!best || bad < best.bad - 0.5) best = { bad, turn, high: highs[Math.floor(highs.length * 0.6)] + 0.5 };
        }
        port.turn = best.turn;
        port.high = best.high;
        flats[n3] = levelFor(port, radius);
      }
      return had;
    } : relief.begin,
    ports,
    /** Whether the piece i, j of the map of towns is drawn there. */
    hasStreets: has,
    /** How warm it is there over the year, in degrees, and how well things grow, 0 to 1. */
    warm: /* @__PURE__ */ __name((x, y, z) => warmAt(Math.asin(clamp14(y, -1, 1)) * 180 / PI4, relief.at(x, y, z, 700).high), "warm"),
    lushAt: /* @__PURE__ */ __name((x, y, z) => {
      far(x, y, z);
      return growsBy(richer(own.map((v) => (v / 255) ** 2)));
    }, "lushAt"),
    get version() {
      return relief.version + lying.version;
    },
    known: /* @__PURE__ */ __name((x, y, z) => {
      const is = relief.known(x, y, z);
      return is && lying.settled(x, y, z);
    }, "known"),
    /** Its towns: streets/lying.js. */
    lying,
    /** What a piece needs before it can be made: `places` as relief.js ready takes them. */
    ready: /* @__PURE__ */ __name(async (places, fine) => {
      await relief.ready(places, fine, fine <= 1500);
      if (fine < 40) {
        await lying.ready(places);
      }
    }, "ready"),
    sheet: sheetFor
  };
}, "createReal");

// src/Game/Space/world/youngGl.js
var row4 = /* @__PURE__ */ __name((sea, deep2, shoal, low, mid, high, wood, more = {}) => Object.freeze({ sea, deep: deep2, shoal, low, mid, high, wood, air: 0.5, lamps: 0, lay: "", mark: "", freq: 1.5, warp: 0.5, ...more }), "row");
var YOUNG = Object.freeze([
  // 1. Hills cut into steps from pole to pole, with water standing on them.
  row4(0.42, [0.01, 0.07, 0.1], [0.08, 0.26, 0.26], [0.2, 0.24, 0.1], [0.17, 0.22, 0.1], [0.32, 0.31, 0.26], [0.05, 0.11, 0.05], {
    lamps: 0.25,
    far: { air: [82, 66, 42, 60] },
    lay: "{float k=st(.50,.56,h),s=h*26.;h=mix(h,(floor(s)+st(.66,1.,fract(s)))/26.,k);}",
    mark: "{float s=h0*26.,f=fract(s+.02),rim=st(.52,.70,f),pool=st(.44,.50,n3(ragged_(wp,15.,.6)+floor(s)*3.7)),hi=land_*st(.015,.05,up_);vec3 grass_=mix(vec3(.085,.13,.035),vec3(.23,.22,.075),n3(wp*22.+floor(s)*5.1));col=mix(col,grass_*(.75+.5*n1),hi*.9);col=mix(col,vec3(.085,.17,.19),pool*(1.-rim)*hi*.95);col=mix(col,vec3(.19,.155,.115)*(.7+.6*n1),rim*hi);col=mix(col,vec3(.50,.45,.36),st(.09,.0,abs(f-.52))*hi*.55);shiny_=max(shiny_,pool*(1.-rim)*hi);}"
  }),
  // 2. White ice, ridged in one great shell from pole to pole: whorls on whorls, a blue cliff on the inner side of each.
  row4(0, [0, 0.05, 0.08], [0.1, 0.3, 0.36], [0.6, 0.67, 0.71], [0.72, 0.78, 0.81], [0.86, 0.89, 0.9], [0.66, 0.72, 0.77], {
    air: 0.14,
    freq: 2.2,
    lay: "{vec3 c=normalize(vec3(.35,.72,.60)),e1=normalize(cross(c,vec3(1.,0.,0.))),e2_=cross(c,e1);float d=acos(clamp(dot(w,c),-1.,1.)),q=atan(dot(w,e2_),dot(w,e1))/6.2831853+3.1*log(d+.05)+(h-.5)*.50,t=fract(q),k=fract(q*6.);h=h*.10+.44+.10*pow(t,2.)*st(1.,.95,t)*st(.02,.14,d)+.022*pow(k,2.)*st(1.,.93,k)*st(.05,.2,d);}",
    mark: "{vec3 c=normalize(vec3(.35,.72,.60)),e1=normalize(cross(c,vec3(1.,0.,0.))),e2_=cross(c,e1);float d=acos(clamp(dot(wp,c),-1.,1.)),q=atan(dot(wp,e2_),dot(wp,e1))/6.2831853+3.1*log(d+.05)+(fbm((wp+(vec3(fbm(wp*2.+S,4),fbm(wp*2.+S+9.,4),fbm(wp*2.+S+17.,4))-.5)*WARP)*FREQ+S,7)*.8+.1-.5)*.50,many=1.;col=mix(vec3(.63,.71,.76),vec3(.88,.90,.91),st(.3,.7,fbm(wp*3.+S,5)))*(.90+.16*n1);for(int k=0;k<5;k++){float wide_=(d+.05)/(3.1*many),seen_=st(3.,14.,wide_*R),t=fract(q*many+(n1-.5)*.22*float(k)),e_=max(.02,1.5/(wide_*R));if(seen_>0.){float face_=st(e_,.0,t-.10)*st(.0,e_,t),crest_=st(.45,.98,t)*st(1.,1.-e_,t);vec3 deep_=mix(vec3(.05,.27,.38),vec3(.24,.52,.62),st(.3,.7,n1));col=mix(col,deep_,face_*seen_*(k==0?.80:.42)*st(.25,.6,fbm(wp*5.*many+S,3)+.12));col=mix(col,vec3(.95,.96,.97),crest_*seen_*.5);col*=1.-.14*seen_*st(.75,.12,t)*st(.0,.12,t);}many*=6.;}}"
  }),
  // 3. Blue ice under strain: long dark leads side by side, right across it, and steam over them.
  row4(0, [0, 0.05, 0.08], [0.1, 0.3, 0.36], [0.22, 0.42, 0.52], [0.4, 0.58, 0.66], [0.75, 0.83, 0.86], [0.15, 0.34, 0.45], {
    air: 0.3,
    lamps: 0.2,
    mark: "{float s=dot(wp,normalize(vec3(.35,.80,.30)))*7.+fbm(wp*1.8+S,4)*2.2,k=floor(s),f=abs(fract(s)-.5);float w_=.02+.08*hs(ivec3(int(k),4,1)),lead=st(w_,w_*.45,f+(n2-.5)*.05),thin=st(.93,.99,ridge(wp*vec3(5.,12.,5.)+S,4));col=mix(col,vec3(.85,.90,.92),st(w_*3.2,w_*1.2,f+(n1-.5)*.06)*.7);col=mix(col,vec3(.006,.045,.065),max(lead,thin*.6));shiny_=max(shiny_,lead);mist_=st(.14,.0,f)*st(.55,.75,fbm(wp*6.+S+drift,4))*.6;}"
  }),
  // 4. Gold grass from sea to sea, and black woods that grow in rings.
  row4(0.38, [0.01, 0.06, 0.13], [0.05, 0.25, 0.32], [0.34, 0.235, 0.085], [0.43, 0.305, 0.12], [0.34, 0.24, 0.15], [0.29, 0.19, 0.06], {
    lamps: 0.9,
    freq: 1.9,
    mark: "{for(int k=0;k<2;k++){float sc=k==0?4.2:9.;vec3 its;vec2 c=cell(ragged_(wp,sc,.42),its);float r0=.16+.20*its.x,here=step(.35,its.y),ring=st(.075,.030,abs(c.x-r0))+st(.040,.018,abs(c.x-r0*.48))*.8;ring=min(1.,ring)*st(.30,.48,fbm(wp*30.+S,3)+.10);col=mix(col,vec3(.022,.040,.018)*(.6+.8*n1),ring*here*land_*st(.008,.03,up_)*.95);}}"
  }),
  // 5. Fields in strips, coast to coast, and one straight road round the whole of it.
  row4(0.5, [0.01, 0.07, 0.12], [0.07, 0.29, 0.31], [0.22, 0.25, 0.08], [0.34, 0.31, 0.12], [0.3, 0.25, 0.18], [0.06, 0.13, 0.04], {
    lamps: 1,
    mark: "{vec3 its;vec2 c=cell(ragged_(wp,5.5,.3),its);vec3 d1=normalize(its-.5);float strip=floor(dot(wp,d1)*78.),k=hs(ivec3(int(strip),int(its.x*99.),2));vec3 f=mix(vec3(.30,.27,.07),mix(vec3(.10,.17,.045),vec3(.42,.33,.12),step(.62,k)),step(.3,k));float tilled=land_*st(.010,.02,up_)*st(.16,.10,up_)*st(.34,.40,fbm(wp*4.+S+5.,4));col=mix(col,f*(.8+.4*n1),tilled*.85);float road=land_*st(.0026+px*.7,.0014,abs(dot(wp,normalize(vec3(.18,.92,-.34)))-.05));col=mix(col,vec3(.62,.57,.46),road*.9);glow_+=vec3(1.,.72,.38)*road*(.6+.6*step(.4,fract(atan(wp.z,wp.x)*90.)));}"
  }),
  // 6. Two woods that never mix: red on one half of the world, blue-black on the other.
  row4(0.36, [0.01, 0.05, 0.09], [0.06, 0.2, 0.24], [0.25, 0.2, 0.12], [0.28, 0.22, 0.14], [0.42, 0.38, 0.32], [0.1, 0.1, 0.06], {
    lamps: 0.9,
    far: { paint: ["#7a4a34", "#8a2f28", "#a08c78", "#26323c"] },
    mark: "{float side=dot(wp,normalize(vec3(.75,.25,.45)))+.30*(fbm(wp*3.+S,5)-.5),grow=land_*st(.008,.03,up_)*st(.27,.17,up_)*st(.30,.46,fbm(wp*6.+S,5));vec3 a=mix(vec3(.155,.020,.014),vec3(.27,.062,.024),n1),b=mix(vec3(.010,.030,.050),vec3(.022,.070,.085),n1);col=mix(col,mix(b,a,st(-.012,.012,side)),grow*.95);}"
  }),
  // 7. Under a haze as white as milk, with round holes that open and close.
  row4(0.4, [0.01, 0.09, 0.12], [0.08, 0.3, 0.28], [0.16, 0.24, 0.09], [0.2, 0.27, 0.12], [0.36, 0.34, 0.28], [0.05, 0.14, 0.05], {
    air: 0.1,
    far: { haze: 100, paint: ["#d9dcda", "#e6e8e6", "#f2f2f0", "#7f9478"], water: 0 },
    mark: "{vec3 its;vec2 c=cell(ragged_(wp,2.6,.35)+vec3(drift*.4),its);float hole=.12+.24*its.x+.05*sin(drift*20.+its.y*9.);mist_=mix(.96,0.,st(hole+.10,hole-.05,c.x))*(.90+.10*fbm(wp*8.,4));mist_=max(mist_,st(.05,.0,abs(c.x-hole-.06))*.98);}"
  }),
  // 8. No land: green rafts of weed as wide as countries, wound into wheels by the sea.
  row4(1, [4e-3, 0.035, 0.085], [0.012, 0.09, 0.16], [0.1, 0.2, 0.05], [0.1, 0.2, 0.05], [0.1, 0.2, 0.05], [0.1, 0.2, 0.05], {
    air: 0.35,
    lamps: 0.3,
    far: { paint: ["#2c5a30", "#4d6f35", "#6a8040", "#1d4a6a"], water: 45 },
    mark: "{vec3 q=wp;for(int i=0;i<7;i++){float f=float(i),y_=.86-f*.28;vec3 c=normalize(vec3(sqrt(max(.05,1.-y_*y_))*cos(f*2.4+.4),y_,sqrt(max(.05,1.-y_*y_))*sin(f*2.4+.4)));float d=acos(clamp(dot(q,c),-1.,1.)),am=(i%2==0?3.4:-3.4)*exp(-d*d*13.);float cs_=cos(am),sn_=sin(am);q=q*cs_+cross(c,q)*sn_+c*dot(c,q)*(1.-cs_);}float r0=fbm(q*3.4+S+drift,6),raft=st(.50,.56,r0),edge=st(.47,.50,r0)*(1.-raft);col=mix(col,mix(vec3(.030,.105,.028),vec3(.13,.19,.045),st(.55,.72,r0+(n1-.5)*.1)),raft*.95);col=mix(col,vec3(.03,.15,.14),edge*.7);shiny_*=1.-raft;lampland_=raft;}"
  }),
  // 9. A sea roofed over with round floating leaves, each as wide as a county.
  row4(1, [6e-3, 0.05, 0.06], [0.02, 0.12, 0.12], [0.1, 0.2, 0.05], [0.1, 0.2, 0.05], [0.1, 0.2, 0.05], [0.1, 0.2, 0.05], {
    air: 0.35,
    lamps: 1,
    far: { sea: [0.5, 0.75, 0.75], paint: ["#2c4a2c", "#47602f", "#5c7038", "#6a3a2a"], water: 84 },
    mark: "{float it=0.,crowd=st(.40,.62,fbm(wp*2.6+S,5));vec3 leaf=vec3(0.);for(int k=0;k<4;k++){float sc=k==0?5.:k==1?10.:k==2?21.:43.;if(R/sc<5.)break;vec3 its;vec2 c=cell(wp*sc+float(k)*7.,its);float rad_=.12+.33*its.x,on=st(rad_+px*sc,rad_,c.x)*step(k==0?.55:.92-crowd*.85,its.y)*(1.-it),rim=st(.035,.0,abs(c.x-rad_+.02));vec3 one=mix(mix(vec3(.026,.085,.026),vec3(.085,.135,.036),its.z),vec3(.17,.068,.035),step(.90,its.z));float vein=ridge(wp*sc*3.,3);one*=.62+.45*n1+.35*vein;one=mix(one,vec3(.21,.21,.11),rim*.45);one*=1.-.4*st(.08,.0,c.x);leaf=mix(leaf,one,on);it=max(it,on);}col=mix(col,leaf,it);shiny_*=1.-it*.75;lampland_=it*step(.5,hs(ivec3(floor(wp*9.))));}"
  }),
  // 10. A green world full of round shafts, deeper than daylight reaches.
  row4(0.22, [0.01, 0.07, 0.1], [0.07, 0.27, 0.25], [0.09, 0.19, 0.055], [0.12, 0.22, 0.07], [0.25, 0.27, 0.16], [0.04, 0.11, 0.035], {
    lay: "{vec3 its;for(int k=0;k<2;k++){vec2 c=cell(ragged_(w,k==0?3.6:9.,.10)+3.,its);float r0=.07+.30*its.x*its.x;h+=(.05*st(r0+.16,r0,c.x)-.26*st(r0+.01,r0-.06,c.x))*step(.40,its.y)*step(.44,h);}}",
    mark: "{vec3 its;for(int k=0;k<2;k++){float sc=k==0?3.6:9.;vec2 c=cell(ragged_(wp,sc,.10)+3.,its);float r0=.07+.30*its.x*its.x,on=step(.40,its.y)*step(LEVEL+.0,fbm((wp+(vec3(fbm(wp*2.+S,4),fbm(wp*2.+S+9.,4),fbm(wp*2.+S+17.,4))-.5)*WARP)*FREQ+S,5)*.8+.15);float in_=st(r0+.004,r0-.004,c.x)*on;col=mix(col,vec3(.17,.145,.10)*(.6+.5*sin(c.x*260.)),in_);col=mix(col,vec3(.002,.008,.009),st(r0*.96,r0*.62,c.x)*on);col=mix(col,vec3(.024,.09,.02),st(.10,.0,c.x-r0)*(1.-in_)*on*.6);shiny_*=1.-st(r0+.05,r0,c.x)*on;}}"
  }),
  // 11. Water everywhere, and in it five whirlpools that never stop.
  row4(1, [8e-3, 0.075, 0.115], [0.03, 0.17, 0.21], [0.3, 0.3, 0.2], [0.3, 0.3, 0.2], [0.3, 0.3, 0.2], [0.1, 0.2, 0.05], {
    air: 0.4,
    lamps: 0.2,
    mark: "{for(int i=0;i<12;i++){float f=float(i),y_=.88-f*.16;vec3 c=normalize(vec3(sqrt(max(.05,1.-y_*y_))*cos(f*2.4+2.2),y_,sqrt(max(.05,1.-y_*y_))*sin(f*2.4+2.2))),e1=normalize(cross(c,vec3(0.,1.,.01))),e2_=cross(c,e1);float d=acos(clamp(dot(wp,c),-1.,1.)),big=.24+.30*hs(ivec3(i,7,1)),way=i%2==0?1.:-1.;if(d<big*1.3){float a=atan(dot(wp,e2_),dot(wp,e1))*way,l_=log(d+.02),tw=a*2.+11.*l_-drift*60.,arm=.5+.5*sin(tw+(n2-.5)*1.6),foam=ridge(vec3(cos(tw*.5)*2.,sin(tw*.5)*2.,l_*5.+f)+(n1-.5)*.35,4),near_=st(big*1.25,big*.30,d);col=mix(col,vec3(.03,.15,.17),near_*.6*arm);col=mix(col,vec3(.001,.012,.024),st(big*.36,big*.04,d)*.98);col=mix(col,vec3(.50,.60,.61),st(.55,.92,foam)*(.25+.75*arm)*near_*st(big*.06,big*.22,d)*.75);}}}"
  }),
  // 12. Stone laid in barbs and bands, like the feathers of one bird.
  row4(0.06, [0.01, 0.1, 0.12], [0.08, 0.3, 0.3], [0.33, 0.15, 0.075], [0.5, 0.29, 0.15], [0.66, 0.56, 0.42], [0.3, 0.12, 0.06], {
    air: 0.2,
    freq: 1.2,
    lay: "{vec3 its;vec3 q=ragged_(w,1.9,.55);vec2 c=cell(q,its);vec3 ax=normalize(its-.5),e=normalize(cross(ax,vec3(.3,1.,.2)));h+=.018*sin((dot(q,ax)+abs(dot(q,e))*.75)*13.*3.4558);}",
    far: { paint: ["#7c4a34", "#a5825f", "#c2a986", "#5c4a44"], style: "strata" },
    mark: "{vec3 its;vec3 q=ragged_(wp,1.9,.55);vec2 c=cell(q,its);vec3 ax=normalize(its-.5),e=normalize(cross(ax,vec3(.3,1.,.2)));float along=dot(q,ax),side=dot(q,e),t=(along+abs(side)*.75)*13.+(n2-.5)*1.2,barb=.5+.5*sin(t*6.2831853*.55),fine=.5+.5*sin(t*31.);vec3 a=mix(vec3(.185,.075,.040),vec3(.40,.285,.185),barb);a=mix(a,vec3(.075,.060,.060),st(.72,.98,.5+.5*sin(t*1.3))*.8);a*=.82+.30*fine;a=mix(a,vec3(.47,.40,.30),st(.022,.004,abs(side))*.6);col=mix(col,a*(.7+.6*n1),land_*.9);}"
  }),
  // 13. One cliff right round the world: high forest above it, low sea of mist beneath.
  row4(0.34, [0.01, 0.08, 0.11], [0.07, 0.28, 0.27], [0.24, 0.28, 0.12], [0.1, 0.19, 0.07], [0.09, 0.17, 0.07], [0.05, 0.12, 0.045], {
    lamps: 0.9,
    air: 0.25,
    lay: "{float cut=dot(w,normalize(vec3(-.25,.90,.36)))+.42*(fbm(w*1.9+S,6)-.5);h=h*.55+.20+.24*st(-.006,.012,cut);}",
    mark: "{float cut=dot(wp,normalize(vec3(-.25,.90,.36)))+.42*(fbm(wp*1.9+S,6)-.5);col=mix(col,mix(vec3(.026,.075,.030),vec3(.20,.19,.10),st(.42,.62,fbm(wp*5.+S,6)+(n1-.5)*.1)),step(0.,cut)*.8);float river=st(.90,.98,ridge(wp*4.+S,4))*step(0.,cut);col=mix(col,vec3(.05,.13,.16),river);shiny_=max(shiny_,river);float face=st(.028,.0,abs(cut-.002));col=mix(col,mix(vec3(.10,.07,.055),vec3(.42,.35,.27),.5+.5*sin(cut*900.+n1*4.)),face);col=mix(col,vec3(.85,.89,.9),face*st(.80,.95,ridge(wp*34.+S,3))*.9);mist_=st(-.22,-.015,cut)*step(cut,.0)*st(.35,.62,fbm(wp*7.+S+drift*2.,5))*.85;}"
  }),
  // 14. Three round seas, all of one size, each with its ring of green.
  row4(0, [0.01, 0.08, 0.12], [0.08, 0.31, 0.32], [0.42, 0.25, 0.12], [0.52, 0.34, 0.18], [0.6, 0.46, 0.3], [0.3, 0.18, 0.08], {
    far: { paint: ["#a47a50", "#b98f66", "#cfae88", "#8a5a34"], water: 25 },
    mark: "{float d=9.;for(int i=0;i<3;i++){float a=float(i)*2.0943951+1.1;d=min(d,acos(clamp(dot(wp,normalize(vec3(cos(a),.22,sin(a)))),-1.,1.)));}d=min(d,acos(clamp(dot(wp,vec3(0.,-1.,0.)),-1.,1.))+.42);float ragged=d+(n2-.5)*.035+(fbm(wp*5.+S,4)-.5)*.05;float sea_=st(.372,.366,ragged);vec3 water=mix(vec3(.10,.38,.37),vec3(.006,.07,.11),st(.36,.26,ragged));float green_=st(.56,.40,ragged+(fbm(wp*11.,4)-.5)*.16);col=mix(col,mix(vec3(.05,.15,.04),vec3(.17,.26,.07),n1),green_*.95);col=mix(col,vec3(.70,.62,.44),st(.016,.0,abs(ragged-.374))*.8);col=mix(col,water,sea_);shiny_=max(shiny_,sea_);}"
  }),
  // 15. Rivers like trees of silver, their crowns as wide as the land.
  row4(0.4, [0.01, 0.07, 0.12], [0.1, 0.28, 0.28], [0.13, 0.2, 0.07], [0.2, 0.24, 0.1], [0.34, 0.3, 0.2], [0.05, 0.12, 0.04], {
    lamps: 0.9,
    mark: "{vec3 q=ragged_(wp,2.1,.75);float a_=1.-abs(n3(q+S)*2.-1.),b_=1.-abs(n3(q*2.9+S+4.)*2.-1.),c_=1.-abs(n3(q*7.7+S+8.)*2.-1.),d_=1.-abs(n3(q*19.+S+2.)*2.-1.),close_=st(.35,.85,a_),near_=st(.30,.8,b_)*close_;float river=max(st(.945,.965,a_),max(st(.92,.955,b_)*st(.15,.5,close_),max(st(.88,.94,c_)*st(.1,.4,near_)*.9,st(.82,.92,d_)*st(.15,.6,near_)*.6)))*land_;col=mix(col,mix(vec3(.022,.075,.026),vec3(.055,.125,.034),n1),land_*st(.1,.6,close_)*.9);col=mix(col,vec3(.38,.49,.51),river*.95);shiny_=max(shiny_,river);}"
  }),
  // 16. Plains of glass, where something once burned, that flash as the world turns.
  row4(0.3, [0.01, 0.08, 0.1], [0.08, 0.3, 0.27], [0.18, 0.21, 0.08], [0.3, 0.25, 0.12], [0.38, 0.31, 0.21], [0.07, 0.13, 0.04], {
    lamps: 0.3,
    air: 0.3,
    mark: "{vec3 its;vec3 q=ragged_(wp,1.8,.85);vec2 c=cell(q,its);float on=step(.30,its.y)*land_,pane=st(.40,.385,c.x)*on,crack=st(.90,.98,ridge(wp*9.+S,3))+.6*st(.90,.98,ridge(wp*31.+S,3));vec3 g=mix(vec3(.006,.050,.040),vec3(.030,.135,.100),fbm(wp*7.+S,5));g=mix(g,vec3(.12,.30,.25),min(1.,crack)*.55);col=mix(col,vec3(.045,.035,.028),st(.52,.40,c.x)*on*.85);col=mix(col,g,pane*.97);shiny_=max(shiny_,pane*2.2);}"
  }),
  // 17. White woods on the shores of a copper sea.
  row4(0.52, [0.13, 0.04, 0.012], [0.4, 0.16, 0.05], [0.58, 0.56, 0.5], [0.68, 0.67, 0.62], [0.34, 0.31, 0.28], [0.74, 0.74, 0.7], {
    lamps: 0.25,
    mark: "{float wood_=land_*st(.36,.52,fbm(wp*9.+S,5))*st(.24,.12,up_);col=mix(col,vec3(.80,.80,.76)*(.62+.6*n1),wood_*.9);col=mix(col,vec3(.10,.09,.08),land_*(1.-wood_)*.35);}"
  }),
  // 18. Two ranges of mountains curled like horns, white along the top.
  row4(0.44, [0.01, 0.06, 0.11], [0.06, 0.24, 0.27], [0.11, 0.145, 0.055], [0.15, 0.165, 0.075], [0.3, 0.27, 0.23], [0.045, 0.09, 0.035], {
    lamps: 0.9,
    lay: "for(int i=0;i<5;i++){float t0=float(i),y_=.62-t0*.31;vec3 c=normalize(vec3(sqrt(1.-y_*y_)*cos(t0*2.4+.9),y_,sqrt(1.-y_*y_)*sin(t0*2.4+.9))),e1=normalize(cross(c,vec3(0.,1.,.01))),e2_=cross(c,e1);float d=acos(clamp(dot(w,c),-1.,1.))+(h-.5)*.10;if(d<.70){float a=atan(dot(w,e2_),dot(w,e1))*(i%2==0?1.:-1.),t=(log(max(d,.02))/.42-a)/6.2831853,f=abs(fract(t+.5)-.5)*d*2.4,in_=st(.70,.56,d)*st(.03,.07,d);h=mix(h,.55+(h-.5)*.25,st(.68,.46,d));h+=.40*st(.36*d,.0,f)*in_*(.45+.55*ridge(w*11.,5));}}",
    mark: "{col=mix(col,vec3(.13,.105,.09)*(.7+.6*n1),st(.13,.20,up_));col=mix(col,vec3(.88,.91,.93),st(.24,.31,up_+(n1-.5)*.05));}"
  }),
  // 19. Bare stone, and all that lives is down in the cracks: green threads over the whole of it.
  row4(0, [0.01, 0.1, 0.1], [0.08, 0.3, 0.3], [0.34, 0.27, 0.2], [0.44, 0.36, 0.27], [0.55, 0.48, 0.38], [0.24, 0.19, 0.14], {
    air: 0.15,
    lamps: 0.3,
    lay: "h-=.20*st(.84,.95,ridge(b*2.9+S,4))+.10*st(.86,.96,ridge(b*8.+S,3));",
    mark: "{vec3 b=wp+(vec3(fbm(wp*2.+S,4),fbm(wp*2.+S+9.,4),fbm(wp*2.+S+17.,4))-.5)*WARP;float a=st(.86,.95,ridge(b*2.9+S,4)),c=st(.88,.96,ridge(b*8.+S,3));col=mix(col,vec3(.10,.065,.04),max(st(.78,.86,ridge(b*2.9+S,4)),c)*.75);col=mix(col,mix(vec3(.03,.16,.035),vec3(.12,.34,.07),n1),max(a,c*.75));col=mix(col,vec3(.03,.24,.26),st(.96,.985,ridge(b*2.9+S,4)));}"
  }),
  // 20. Dark red rock with lakes of quicksilver.
  row4(0.3, [0.3, 0.32, 0.34], [0.42, 0.44, 0.45], [0.17, 0.045, 0.028], [0.27, 0.085, 0.045], [0.4, 0.19, 0.11], [0.09, 0.03, 0.02], {
    air: 0.12,
    freq: 2.6,
    mark: "{col=mix(col,vec3(.03,.018,.016),st(.022,.0,abs(up_-.004))*.85);shiny_*=1.9;}"
  }),
  // 21. More pond than land: a hundred thousand round pools, each with its own colour.
  row4(0.12, [0.01, 0.08, 0.09], [0.07, 0.24, 0.22], [0.1, 0.17, 0.05], [0.15, 0.2, 0.07], [0.24, 0.24, 0.12], [0.05, 0.11, 0.035], {
    mark: "{for(int k=0;k<4;k++){float sc=k==0?6.:k==1?13.:k==2?27.:55.;if(R/sc<5.)break;vec3 its;vec2 c=cell(ragged_(wp,sc,.50)+float(k)*5.,its);float r0=.10+.30*its.x*its.x+(k==0?.0:.05),here=step(k==0?.45:.30,its.y),on=st(r0+px*sc,r0,c.x)*here;vec3 pool=mix(vec3(.010,.060,.072),mix(vec3(.060,.105,.026),vec3(.135,.062,.026),step(.74,its.z)),step(.55,its.z));pool=mix(pool,pool*1.9+.012,st(r0-.10,r0,c.x));col=mix(col,vec3(.030,.055,.022),st(r0+.10,r0,c.x)*here*.7);col=mix(col,pool,on);shiny_=max(shiny_,on*.9);}}"
  }),
  // 22. A black sea, white beaches, and after dark every wave that breaks is lit.
  row4(0.72, [6e-3, 0.01, 0.014], [0.025, 0.05, 0.055], [0.8, 0.77, 0.7], [0.3, 0.31, 0.24], [0.42, 0.41, 0.36], [0.09, 0.13, 0.07], {
    air: 0.4,
    freq: 2.3,
    mark: "{col=mix(col,vec3(.85,.83,.77),land_*st(.045,.012,up_));float swell_=pow(.5+.5*sin(up_*230.+drift*160.+(n2-.5)*5.),7.);glow_+=vec3(.05,.75,.95)*(1.-land_)*st(-.17,-.0,up_)*swell_*(.35+.9*n1)*1.2;}"
  }),
  // 23. A shell of ice with a chain of round open seas in it, blue to the bottom.
  row4(0, [0, 0.05, 0.08], [0.1, 0.3, 0.36], [0.6, 0.68, 0.73], [0.74, 0.8, 0.83], [0.88, 0.91, 0.92], [0.52, 0.63, 0.7], {
    air: 0.3,
    lamps: 0.25,
    mark: "{float best=9.;for(int i=0;i<15;i++){float f=float(i),a=f*.4189;vec3 c=normalize(vec3(cos(a),.42*sin(a*2.+.6),sin(a)));float k=hs(ivec3(i,3,3));best=min(best,acos(clamp(dot(wp,c),-1.,1.))/(.10+.10*k));}best+=(n2-.5)*.22+(fbm(wp*12.+S,4)-.5)*.25;float open_=st(1.02,.98,best);col=mix(col,vec3(.30,.55,.62),st(1.35,1.0,best)*.6);col=mix(col,mix(vec3(.05,.40,.45),vec3(.004,.07,.13),st(.95,.45,best)),open_);shiny_=max(shiny_,open_);float crack=st(.92,.985,ridge(wp*3.6+S,4));col=mix(col,vec3(.22,.45,.55),crack*.7*(1.-open_));}"
  }),
  // 24. Towns in rings round every lake, so that at night it is all circles of light.
  row4(0.34, [0.01, 0.06, 0.1], [0.06, 0.25, 0.27], [0.07, 0.15, 0.06], [0.1, 0.17, 0.08], [0.24, 0.24, 0.18], [0.035, 0.09, 0.04], {
    lamps: 0.5,
    mark: "{for(int k=0;k<3;k++){float sc=k==0?3.6:k==1?8.:17.;if(R/sc<7.)break;vec3 its;vec2 c=cell(ragged_(wp,sc,.32)+S,its);float r0=.09+.20*its.x,on=step(.42,its.y)*land_*st(.0,.02,up_),lake=st(r0+px*sc,r0,c.x)*on;col=mix(col,mix(vec3(.05,.17,.18),vec3(.008,.055,.085),st(r0,r0*.6,c.x)),lake);shiny_=max(shiny_,lake);float town_=0.;for(int j=1;j<4;j++)town_+=st(.018+px*sc*.6,.006,abs(c.x-r0-.042*float(j)))*(1.1-.25*float(j));col=mix(col,vec3(.20,.185,.16),min(1.,town_)*.5*on);glow_+=vec3(1.,.66,.32)*town_*on*(.10+1.5*st(.42,.75,n3(wp*R*.34)));}}"
  }),
  // 25. Cloud in even stripes from pole to pole, never broken, green between.
  row4(0.4, [0.01, 0.09, 0.11], [0.08, 0.32, 0.28], [0.1, 0.2, 0.06], [0.15, 0.23, 0.08], [0.32, 0.3, 0.2], [0.04, 0.12, 0.04], {
    lamps: 1,
    air: 0,
    mark: "{float la_=asin(clamp(wp.y,-1.,1.)),wob=fbm(vec3(wp.x*2.2,wp.y*7.,wp.z*2.2)+S+drift*2.,6)-.5,s=la_*3.5+wob*.55;float f=abs(fract(s)-.5),curl=fbm(ragged_(wp*vec3(1.,2.2,1.),7.,1.6)+drift*3.,6)-.5;mist_=st(.17,.36,f+curl*.42)*.97;}"
  }),
  // 26. Copper-red jungle round a turquoise sea.
  row4(0.48, [6e-3, 0.2, 0.22], [0.1, 0.52, 0.46], [0.36, 0.105, 0.035], [0.3, 0.075, 0.03], [0.46, 0.26, 0.14], [0.2, 0.035, 0.02], {
    lamps: 0.3,
    far: { paint: ["#8a3a26", "#7c2f20", "#a8714e", "#4e3a24"] },
    mark: "{float w_=land_*st(.008,.02,up_);col=mix(col,mix(vec3(.16,.030,.018),vec3(.30,.105,.036),fbm(wp*24.+S,4)),w_*.8);col=mix(col,vec3(.045,.060,.022),w_*st(.50,.66,fbm(wp*5.+S+9.,6))*.85);col=mix(col,vec3(.74,.62,.42),land_*st(.010,.0,up_)*.9);}"
  }),
  // 27. A golden sea, so shallow that the light comes back up from its floor.
  row4(0.86, [0.2, 0.115, 0.012], [0.62, 0.43, 0.09], [0.7, 0.58, 0.32], [0.2, 0.24, 0.08], [0.32, 0.3, 0.18], [0.06, 0.13, 0.05], {
    air: 0.45,
    freq: 2,
    far: { paint: ["#64491f", "#86662a", "#a8853c", "#596a54"], water: 0 },
    mark: "{float rip=ridge(wp*13.+(n2-.5)*2.+S,4);col=mix(col,vec3(.75,.56,.16),(1.-land_)*st(.70,.92,rip)*.45);col=mix(col,vec3(.05,.12,.07),(1.-land_)*st(.58,.72,fbm(wp*5.+S+4.,5))*.7);}"
  }),
  // 28. Land of black six-sided stones, as if laid by hand, with moss in the joints.
  row4(0.46, [0.01, 0.08, 0.11], [0.06, 0.28, 0.27], [0.055, 0.055, 0.058], [0.1, 0.1, 0.105], [0.2, 0.2, 0.2], [0.03, 0.03, 0.03], {
    air: 0.4,
    mark: "{vec3 its;vec2 u;vec3 a_=abs(wp);u=a_.x>a_.y&&a_.x>a_.z?wp.yz/a_.x:a_.y>a_.z?wp.xz/a_.y:wp.xy/a_.z;u=atan(u)*1.2732;for(int k=0;k<2;k++){float sc=k==0?13.:39.;if(R/sc<9.)break;vec2 g=u*sc,r_=vec2(1.,1.7320508),h_=r_*.5,a=mod(g,r_)-h_,c=mod(g-h_,r_)-h_,q=dot(a,a)<dot(c,c)?a:c;vec2 id=g-q;q=abs(q);float e=.5-max(dot(q,normalize(r_)),q.x),tone_=hs(ivec3(ivec2(round(id*4.)),k));float on=land_*st(.008,.02,up_);col=mix(col,mix(vec3(.030,.030,.034),vec3(.17,.17,.175),tone_)*(.7+.6*n1),on*(k==0?.85:.45));col=mix(col,vec3(.060,.125,.030),st(k==0?.10:.12,.03,e+(n1-.5)*.04)*on*(k==0?.95:.5));}}"
  }),
  // 29. Sand in rings round rings, blown by winds that meet over the same spots for ever.
  row4(0, [0.01, 0.1, 0.1], [0.1, 0.3, 0.3], [0.6, 0.4, 0.26], [0.72, 0.53, 0.37], [0.84, 0.7, 0.54], [0.46, 0.27, 0.16], {
    air: 0.12,
    lay: "{vec3 its;vec2 c=cell(w*1.55+S+(h-.5)*.35,its);h=h*.35+.33+.035*sin(c.x*88.)*st(.02,.10,c.y-c.x)+.05*c.x;}",
    mark: "{vec3 its;vec2 c=cell(wp*1.55+S+(fbm(wp*FREQ+S,5)*.8+.12-.5)*.35,its);float r_=.5+.5*sin(c.x*88.);col=mix(col,vec3(.36,.18,.10),pow(1.-r_,3.)*.55);col=mix(col,vec3(.90,.80,.66),pow(r_,5.)*.55);col=mix(col,vec3(.24,.12,.075),st(.10,.02,c.y-c.x)*.6);col=mix(col,vec3(.10,.05,.035),st(.045,.03,c.x));}"
  }),
  // 30. Winter on one half, and between the snow and the green a belt of woods in autumn that goes round with the year.
  row4(0.42, [0.01, 0.06, 0.11], [0.06, 0.24, 0.28], [0.1, 0.19, 0.06], [0.13, 0.2, 0.08], [0.3, 0.28, 0.2], [0.04, 0.11, 0.04], {
    lamps: 0.3,
    far: { paint: ["#5d7a3c", "#a5622c", "#e4e9ec", "#4a6a34"] },
    mark: "{float cold=dot(wp,normalize(vec3(-.30,.86,.40)))+(fbm(wp*3.6+S,5)-.5)*.40+up_*.5;float belt=st(.02,.10,cold)*st(.36,.28,cold);vec3 leaf=mix(vec3(.27,.050,.014),vec3(.40,.20,.03),st(.10,.25,cold+(n1-.5)*.10));col=mix(col,leaf*(.6+.7*n1),belt*land_*.95);float snow_=st(.30,.38,cold+(n1-.5)*.06);col=mix(col,vec3(.86,.89,.92),snow_*mix(st(.50,.58,cold),1.,land_));shiny_*=1.-snow_*st(.50,.58,cold);}"
  })
]);
var hex2 = /* @__PURE__ */ __name((c) => `#${c.map((v) => Math.round(255 * Math.min(1, v * 0.9) ** (1 / 2.2)).toString(16).padStart(2, "0")).join("")}`, "hex");
var SHOAL = [44, 126, 138];
var youngBall = /* @__PURE__ */ __name((n3) => {
  const it10 = YOUNG[n3 - 1];
  return { paint: [it10.low, it10.mid, it10.high, it10.wood].map(hex2), sea: it10.shoal.map((v, k) => 255 * (v * 0.6) ** (1 / 2.2) / SHOAL[k]), water: it10.sea * 100, haze: it10.air * 90, thin: [12, 19, 20, 29].includes(n3), ...it10.far };
}, "youngBall");

// src/Game/Space/world/exotic.js
var row5 = /* @__PURE__ */ __name((exotic, more = {}) => Object.freeze({ exotic, name: EXOTICS[exotic]?.name || "", ...more }), "row");
var ROCK3 = ["#2a2523", "#574a42", "#94826f", "#3a2a24"];
var EXOTIC = Object.freeze({
  eye: row5("eye", { odd: 1, locked: 0.62, paint: ["#8fb4c6", "#d3e2ea", "#f7fbfd", "#6d97b0"], style: "eye", sea: [0.7, 1.05, 1.2] }),
  diamond: row5("diamond", { odd: 2, paint: ["#0b0c0e", "#1b1d21", "#cfe4ee", "#e9f6fb"], style: "diamond", sea: [1, 1, 1] }),
  living: row5("living", { odd: 3, side: [-0.93, 0.3, -0.02], paint: ["#3f3a2c", "#5d5a40", "#8d8a72", "#4a4430"], style: "", sea: [0.55, 0.95, 1] }),
  broken: row5("broken", { odd: 4, wide: 1.45, paint: ROCK3, style: "broken", sea: [1, 1, 1] }),
  aurora: row5("aurora", { odd: 5, side: [-0.86, -0.12, 0.2], paint: ["#1c2f3e", "#46667a", "#b9cdd6", "#22384a"], style: "cracks", sea: [0.6, 0.9, 1] }),
  twins: row5("twins", { twin: true, wide: 1.4, paint: ["#7a6a4c", "#c0a878", "#ead8ac", "#6a7a4c"], style: "", sea: [0.7, 1.35, 1.35] }),
  tail: row5("tail", { locked: 1.2, wide: 1.9, globe: "ember" }),
  vast: row5("vast", { wide: 2.3, globe: "cream" }),
  // (The other of twin worlds: dry and red beside the blue one.)
  [SECOND]: row5(SECOND, { wide: 1.4, paint: ["#5e2415", "#a9532c", "#d99a68", "#7a3420"], style: "dunes", sea: [1, 1, 1] })
});
var ball = /* @__PURE__ */ __name((odd, paint, more = {}) => row5("", { odd, side: [-0.74, 0.34, 0.52], paint, style: "patches", sea: [1, 1, 1], air: [55, 60, 0, 0], water: 0, haze: 0, ...more }), "ball");
var HOME_LOOKS = Object.freeze({
  kept: ball(11, ["#15191d", "#2a3138", "#4a5661", "#16303f"], { side: [-0.8, 0.22, 0.34], air: [52, 50, 0, 0] }),
  forge: ball(12, ["#0c0a0a", "#1c1817", "#332a26", "#ff7a22"], { side: [-0.7, 0.4, 0.45], air: [0, 40, 0, 0], style: "strata" }),
  mind: ball(13, ["#0e1114", "#1c2126", "#30383f", "#8fd0e4"], { wide: 1.1, side: [-0.75, 0.42, 0.45], air: [0, 40, 0, 0], style: "cracks" }),
  hurn: ball(14, ["#5c2312", "#a04a24", "#c27a48", "#6e2c18"], { side: [-0.8, 0.3, 0.3], air: [14, 55, 3, 0], style: "dunes" }),
  liss: ball(15, ["#1f7f86", "#48b0a8", "#d8d2b0", "#5a8a5c"], { wide: 1.35, side: [-0.62, 0.4, 0.62], air: [80, 75, 95, 40], sea: [1, 2, 1.7], water: 84, haze: 60 }),
  kessari: ball(0, ["#7a5228", "#c08a4a", "#e2bd82", "#4d3420"], { side: [-0.78, 0.36, 0.4], air: [40, 78, 4, 4], style: "dunes" }),
  green: ball(0, ["#21401f", "#3d6b30", "#7f9a4e", "#2c5247"], { side: [-0.7, 0.4, 0.5], air: [84, 66, 62, 90], sea: [0.55, 1.15, 1.05], water: 48, haze: 40 }),
  naiun: ball(0, ["#0e1c33", "#1d4468", "#2f6fa8", "#3a3a5c"], { side: [-0.7, 0.42, 0.5], air: [82, 70, 60, 20], sea: [0.35, 0.8, 1.4], water: 96, haze: 50 }),
  velune: ball(0, ["#4a3d5c", "#7d6e8c", "#cdbfa8", "#3a4a5c"], { side: [-0.72, 0.4, 0.5], air: [76, 60, 50, 40], sea: [0.6, 0.9, 1.3], water: 42, haze: 55 }),
  thrum: ball(16, ["#1d1511", "#3a2a20", "#5a4434", "#e8862a"], { wide: 1.35, side: [-0.7, 0.45, 0.45], air: [0, 40, 0, 0], style: "cracks" }),
  ouranth: ball(17, ["#4a2a14", "#a8571c", "#f0a040", "#39424e"], { wide: 1.25, side: [-0.75, 0.45, 0.42], air: [0, 40, 0, 0] }),
  ...Object.fromEntries(YOUNG.map((_, n3) => {
    const { thin, paint, ...more } = youngBall(n3 + 1);
    return [`y${n3 + 1}`, ball(101 + n3, paint, { ...more, ...thin ? { air: [30, 60, 0, 0] } : {} })];
  }))
});

// src/Game/Space/world/glassGl.js
var BANDS = `vec3 band(float at,float blur){return textureLod(bands,vec2(at,.5),clamp(log2(max(1e-6,blur)*2048.),0.,8.)).rgb;}
float bright(vec3 c){return dot(c,vec3(.25,.45,.3));}`;
var STRUCK = `vec3 struck(vec2 g){vec3 best=vec3(9.,0.,1.);ivec2 c=ivec2(floor(g/9.));for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){ivec2 i=c+ivec2(x,y);vec3 k=h3(ivec3(i,21));if(k.z<.25)continue;vec2 r=g-(vec2(i)+k.xy)*9.;float R_=1.4+5.5*fract(k.z*37.),d=length(r);if(d>R_)continue;
  float n=floor(9.+9.*fract(k.z*91.)),a=(atan(r.y,r.x)/6.28318+.5)*n+.22*(n3(vec3(g*1.1,5.))-.5)*min(1.,d)/max(1.,d*.8),lo=-9.,hi=99.;for(int s=-1;s<=2;s++){float w=floor(a)+float(s),e=w+.7*(hs(ivec3(i*31,int(mod(w,n))+50))-.5);if(e<=a)lo=max(lo,e);else hi=min(hi,e);}
  float turn_=6.28318/n,sect=floor(mod(lo+.01,n)*5.+100.),mid=(lo+hi)*.5,out_=R_*(.35+.65*hs(ivec3(i*5,int(sect)))),side=d<out_?d*sin(min((a-lo),(hi-a))*turn_):9.,chord=d*cos((a-mid)*turn_),across=9.,ring=0.;for(int s=1;s<5;s++){float at=out_*pow((float(s)-.35+.6*hs(ivec3(i*17,int(sect)*8+s)))/5.,1.4);if(hs(ivec3(i*13,int(sect)*8+s+90))>.5){across=min(across,abs(chord-at));if(chord>at)ring+=1.;}}
  if(d/R_<best.z)best=vec3(min(side,d<out_?across:9.),d<out_?hs(ivec3(i*3,int(sect)*8+int(ring)))+.01:0.,d/R_);}return best;}`;
var BREAKS = 40;
var VEILS = [4e-3, 0.016, 0.05, 0.13, 0.27];
var GLASSY = 6;
var GLASS_BALL = Object.freeze({
  reach: 1.16,
  head: `uniform sampler2D bands; uniform highp int stays;
  ${BANDS}
  ${STRUCK}
  // The great breaks: each goes straight through the ball, and ends where it meets an older one. Which way it faces, and how far off the middle it lies.
  vec4 torn_(int i){return vec4(normalize(h3(ivec3(i,41,8))-.5+vec3(1e-3)),(hs(ivec3(i,7,91))-.5)*1.5);}
  float over_(vec3 q,int i){vec4 k=torn_(i);return dot(q,k.xyz)-k.w;}
  bool there_(vec3 q,int i){if(i<2)return true;bool one=over_(q,int(hs(ivec3(i,3,55))*float(i)))*(hs(ivec3(i,9,12))-.5)>0.;if(i<26||!one)return one;return over_(q,int(hs(ivec3(i,31,5))*float(i)))*(hs(ivec3(i,29,2))-.5)>0.;}
  // Where it was struck: the same blows as in its floor, as wide as a sea, at five places.
  vec3 blows(vec3 q){vec3 best=vec3(9.,0.,1.);for(int i=0;i<5+stays;i++){vec3 c=normalize(i==0?vec3(.47,-.42,.78):i==1?vec3(-.62,.42,.66):h3(ivec3(i,78,3))-.5);float w=i==0?.27:i==1?.15:.10+.2*hs(ivec3(i,5,66));if(dot(q,c)<cos(w))continue;vec3 u=normalize(cross(vec3(.1,1.,.2),c)),v=cross(c,u);vec2 at=i==0?vec2(-4.9,-16.5):i==1?vec2(6.9,-19.6):i==2?vec2(15.8,-1.):i==3?vec2(20.8,-9.2):vec2(18.6,28.);float k=6.6/w;vec2 to=vec2(dot(q,u),dot(q,v))*k;vec3 s=struck(at+to);s.x/=k;if(abs(s.z-length(to)/(i==0||i==4?6.6:i==1?6.8:6.4))>.03)continue;if(s.z<best.z)best=s;}return best;}
  // Where on the line of bands a place in the ball is. (Closer by, finer and finer folds.)
  const vec3 FOLDS[8]=vec3[8](vec3(2.1,0.,0.),vec3(2.1,9.,0.),vec3(2.1,17.,0.),vec3(1.25,3.,1.15),vec3(3.1,8.,.10),vec3(9.,0.,.012),vec3(31.,0.,.004),vec3(170.,0.,.0022));
  float bent(vec3 q,float px){vec3 w=q;float at=0.,by[3];for(int k=0;k<8+stays;k++){if(k==7&&px>=.0008)break;if(k==3){w=q+.10*(vec3(by[0],by[1],by[2])-.5);at=w.y*1.35;}float one=n3(w*FOLDS[k].x+FOLDS[k].y);if(k<3)by[k]=one;else at+=FOLDS[k].z*one*(k==7?down(.0008,.0002,px):1.);}return at;}
  // (And the bands themselves are of thinner ones, and those again.)
  vec3 lines_(float at,float n_,float px){vec3 c=band(at,.0007+px*.55);if(px<.004)c=mix(c,band(at*17.+n_*.31,.0007+px*9.4),.45*down(.004,.0009,px));if(px<.0003)c=mix(c,band(at*290.+n_*.47,.0007+px*160.),.45*down(.0003,.00006,px));return c;}
  float leaves(vec3 q,vec3 d){float b=dot(q,d);return -b+sqrt(max(0.,b*b-dot(q,q)+1.));}
  // (Whatever asks for its noise many times does it in one loop, and the loops stay loops: the number stays is always 0, which Windows' compiler can't know. Else it writes each out, and took six seconds for this ball.)
  const vec2 GRAIN[10]=vec2[10](vec2(4.,0.),vec2(4.,5.),vec2(4.,11.),vec2(60.,0.),vec2(60.,7.),vec2(60.,15.),vec2(210.,0.),vec2(520.,0.),vec2(11.,0.),vec2(6.,9.));
  vec3 glass_(vec3 P,vec3 d,vec3 S,float px,vec2 spot_){vec3 N=P;float flat_=max(0.,-dot(N,d));
    vec3 at_=P,lean_=vec3(0.);float by[11];for(int k=0;k<11+stays;k++){if(k==3)at_=P+.030*(vec3(by[0],by[1],by[2])-.5);by[k]=n3(k<10?P*GRAIN[k].x+GRAIN[k].y:at_*13.);}float near_=9.;for(int i=0;i<${BREAKS}+stays;i++)if(there_(at_,i)){float s=over_(at_,i);near_=min(near_,abs(s)/max(.2,sqrt(1.-pow(dot(torn_(i).xyz,N),2.))));lean_+=h3(ivec3(i,s>0.?1:2,14))-.5;}
    vec3 hit=blows(P),k2=hit.y>0.?h3(ivec3(int(hit.y*99999.),2,1))-.5:vec3(0.),small=vec3(by[3],by[4],by[5])-.5,M=normalize(N+lean_*.030+k2*.17*(1.-.5*hit.z)+small*.022);if(dot(M,d)>-.02)M=normalize(M-d*(dot(M,d)+.02));
    // Its star, mirrored in it.
    float F=.04+.96*pow(1.-max(0.,-dot(M,d)),5.),shown=st(-.02,.05,dot(N,S)),a_=acos(clamp(dot(reflect(d,M),S),-1.,1.));vec3 o_=F*shown*vec3(1.,.97,1.)*(420.*down(.056,.036,a_)+9.*exp(-a_*a_*120.)+.5*exp(-a_*a_*9.));
    vec3 R_=refract(d,M,1./1.5),T=vec3(1.-F),soak=vec3(1.5,1.2,.55);float most=leaves(P,R_),t=0.,j=hs(ivec3(ivec2(spot_),5));int veil_=0;float next=${VEILS[0]};const int MANY=14;
    for(int i=0;i<MANY+stays;i++){float a=(float(i)+j)/float(MANY),t1=min(most,1.5*a*a+.0015*float(i));vec3 q=P+R_*t1;float deep=1.-length(q);if(veil_<5&&deep>next){t1=min(most,next/max(.12,-dot(R_,N)));q=P+R_*t1;}
      // (Light comes in on the side of its star, goes on through, and is gathered on the far one, as in any ball of glass.)
      float in_=leaves(q,S),m_=dot(normalize(q),S);vec3 come=exp(-soak*in_*1.35)*(st(-.10,.35,m_)*.9+.10)+vec3(.20,.22,.80)*pow(max(0.,-m_),7.)*1.5*exp(-deep*3.);
      if(veil_<5&&deep>next){float n_=float(veil_);vec3 w=q*(1.+n_*.03)+vec3(0.,n_*.37,n_*.21)+lean_*.055+k2*.10,c=lines_(bent(w,px),n_,px*(1.+2./max(.1,flat_)));c*=c;float thick_=0.;for(int k=0;k<2+stays;k++)thick_+=n3(k==0?w*2.2+21.:w*5.+3.)*(k==0?.6:.4);float body=st(.44,.66,thick_),hold=body*(.06+.80*st(.020,.22,bright(c)))+.05*st(.1,.3,bright(c));o_+=T*c*(come*1.3+.002)*hold;T*=1.-hold*.80;veil_++;next=veil_==1?${VEILS[1]}:veil_==2?.050:veil_==3?${VEILS[3]}:${VEILS[4]};}
      T*=exp(-soak*max(0.,t1-t));t=max(t,t1);if(t1>=most||T.z<.02)break;}
    {T*=exp(-soak*max(0.,most-t));vec3 X=P+R_*most;float back_=max(0.,-dot(X,S)),seen_=1.;for(int k=0;k<2+stays;k++)seen_*=n3(k==0?X*9.:X*23.+4.);o_+=T*(vec3(.16,.26,1.)*pow(back_,5.)*.55+vec3(.55,.50,1.)*pow(back_,60.)*3.)*(.55+1.8*seen_);}
    // The walls of the great breaks, seen down through the glass, with the rings of the blow in them.
    for(int i=0;i<${BREAKS}+stays;i++){vec4 k=torn_(i);float v=dot(k.xyz,R_),s=(k.w-dot(k.xyz,P))/(abs(v)<1e-4?1e-4:v);if(s<.002||s>min(most,.5))continue;vec3 q=P+R_*s;if(!there_(q,i))continue;float deep=1.-length(q);vec3 come=exp(-soak*leaves(q,S)*1.2)*(st(-.10,.35,dot(normalize(q),S))*.9+.10);float is[3];for(int k=0;k<3+stays;k++)is[k]=n3(k==0?q*20.:k==1?q*9.+float(i):q*33.);float ring=.5+.5*cos(length(q-normalize(q)*.9-h3(ivec3(i,3,1))*.3)*110.+3.*is[0]),rag=st(.42,.66,is[1]*.6+is[2]*.4)*down(.22,.02,deep);o_+=exp(-soak*s*1.6)*(1.-F)*vec3(.34,.42,.98)*come*(.12+.88*ring*ring)*rag*.55;}
    // Its breaks, where they come up: hairs of light, and splinters along them.
    vec3 lit_=vec3(.55,.62,1.)*(st(-.04,.30,dot(N,S))*1.25+.006);float w1=.0007+.0030*pow(by[10],3.),p1=px*.8/max(.25,flat_),rough_=by[6]*.55+by[7]*.45;o_=mix(o_,lit_,down(w1+p1,.0,near_)*w1/(w1+p1)*(.45+.55*st(.35,.6,by[8])));
    float w2=.0005+.0016*(1.-hit.z);o_=mix(o_,lit_,down(w2+p1,.0,hit.x)*w2/(w2+p1)*.95);float dust_=(.25+.75*down(.0035,.0008,p1))*down(.022,.0,min(near_*1.6,hit.y>0.?hit.x*3.:9.))*st(.50,.72,rough_)+down(.10,.0,hit.y>0.?hit.z:1.)*.8;return mix(o_,lit_*(.5+.7*rough_),dust_*.34*st(.35,.65,by[9]));}`,
  // (There `own` is a colour, so it is turned out here.)
  turned: "vec3 facing_(vec3 v,vec3 sun_,float px,vec2 spot_){return glass_(own(v),own(vec3(0.,0.,-1.)),own(sun_),px,spot_);}",
  ground: "",
  // (Water, green and snow that he has brought there lie over it.)
  light: `{float bare_=(isSea||isLake?0.:1.)*down(.42,.05,grow)*(1.-st(.30,.62,min(col.r,col.g))*st(.05,.2,wat));o=mix(o,facing_(vec3(p,z),SUN,1./R,gl_FragCoord.xy)*vec3(.80,.68,.77),bare_*(1.-k1));tau*=st(.06,.12,air);}`,
  // (With next to no air there is no glow round it.)
  end: `if(r>1.)o*=st(.06,.12,air);`
});

// src/Game/Space/world/worldTypes.js
var one = /* @__PURE__ */ __name((name, paint, style = "", sea = [1, 1, 1]) => Object.freeze({ name, paint: Object.freeze(paint), style, sea: Object.freeze(sea) }), "one");
var TYPES = Object.freeze({
  rock: [
    one("red desert", ["#6e2a17", "#b85a30", "#e09a62", "#8a3a20"], "dunes"),
    one("cratered plains", ["#3e3d3e", "#7f7b75", "#bdb7ac", "#55524f"], "craters"),
    one("salt flats", ["#8a7a62", "#d9cdb4", "#fbf6ea", "#b08a62"], "salt"),
    one("black basalt", ["#0e0f11", "#25272a", "#5a5a58", "#7a2f1c"], "cracks"),
    one("copper hills", ["#5a3420", "#a0683c", "#cfa070", "#5c7a68"], "patches"),
    one("layered canyons", ["#5b2f22", "#b4683c", "#edc48e", "#7c4a34"], "strata"),
    one("yellow sands", ["#75603c", "#b89a68", "#e6d6ac", "#8c7450"], "dunes"),
    one("iron plains", ["#1f1512", "#54322a", "#8f6a5c", "#7c3626"], "patches"),
    one("half dark, half bright", ["#6e6458", "#b8ab98", "#efe8dc", "#1c1714"], "two"),
    one("grey-blue slate", ["#28343c", "#566872", "#a4b2b6", "#3a2f2a"], "strata")
  ],
  lava: [
    one("rivers of fire", ["#0f0a09", "#241917", "#4a3a34", "#ff6a1a"], "fire"),
    one("a black crust", ["#0b0a0b", "#191618", "#37302f", "#ff4a12"], "crust"),
    one("sulphur", ["#5a3a12", "#c79a2c", "#f3e08a", "#ff7a22"], "sulphur"),
    one("half melted", ["#3a1009", "#4a1d12", "#5c4238", "#ff8a2a"], "melted")
  ],
  ice: [
    one("snowball", ["#b8c8d4", "#e4ecf1", "#fbfdfe", "#90a8ba"], "smooth"),
    one("blue glaciers", ["#1f5878", "#6fb0cc", "#e2f2f7", "#123c58"], "cracks"),
    one("cracked shell", ["#b7a88e", "#e6dcc8", "#faf6ec", "#8a3f22"], "veins"),
    one("frozen plains", ["#8a5a3e", "#d8b694", "#f8ecd8", "#5a3424"], "patches"),
    one("dirty ice", ["#4a4c50", "#8e9294", "#d4d8d8", "#5c4c3e"], "craters")
  ],
  sea: [
    one("deep blue", ["#5c5a48", "#8a8264", "#b8ae90", "#4c5a48"], "", [0.8, 0.95, 1.35]),
    one("turquoise", ["#7a6a4c", "#c0a878", "#ead8ac", "#6a7a4c"], "", [0.75, 1.75, 1.35]),
    one("green water", ["#3e4430", "#6c7450", "#a0a47c", "#38502c"], "", [1.5, 1.45, 0.6]),
    one("dark water", ["#2c2a2a", "#54504c", "#8c8680", "#3a3634"], "", [0.75, 0.62, 0.55])
  ],
  green: [
    one("mild", ["#7a6a48", "#9a8658", "#b8a888", "#86603c"]),
    one("red soil", ["#7c3a22", "#b0623a", "#d8a278", "#8a4a2c"], "", [0.9, 1.25, 1.1]),
    one("dry plains", ["#8a7238", "#c0a258", "#e4d09a", "#94703a"], "dunes", [0.8, 1.3, 1.25]),
    one("dark shores", ["#3a3836", "#66605a", "#9c948a", "#4a3e34"], "", [0.85, 0.9, 1.2])
  ],
  giant: [["wide belts", "jove"], ["pale gold", "cream"], ["rust belts", "rust"], ["deep blue", "deep"], ["sea green", "teal"], ["white storms", "storm"], ["amber", "amber"], ["slate", "slate"], ["pale green", "jade"], ["night blue", "ink"], ["salmon", "salmon"]].map(([name, globe]) => Object.freeze({ name, globe }))
});
var HOT = Object.freeze([["glowing hot", "ember"], ["scorched", "scorched"]].map(([name, globe]) => Object.freeze({ name, globe })));
var violet = Object.freeze({ name: "", globe: "violet", moon: "silver", bare: true, lean: -1, side: [-0.62, 0.1, 0.78], finds: Object.freeze(["Moons of its own, dozens of them.", "A storm that would swallow the Earth."]) });
var storm = /* @__PURE__ */ __name((globe, seed, moon, ...finds) => Object.freeze({ name: "", globe: `${globe}:${seed}`, moon, bare: true, finds: Object.freeze(finds) }), "storm");
var OWN = [["p:barnards-star:5", Object.freeze({ ...storm("thunder", 21, "slate", "Lightning that never stops, all through its clouds.", "One heart of white light, wider than the Earth."), face: 1.95 })], ["p:wolf-359:5", storm("wraith", 8, "sulphur", "A yellow moon with lakes of lava, sunk deep into its crust.", "Fountains of frost, kilometres high.")], ["p:kapteyns-star:4", storm("copper", 11, "patina", "Cloud in the green and brown of old copper.", "Storms that were turning before there was an Earth.")], ["p:epsilon-indi:3", storm("azure", 5, "cream", "Blue cloud all the way down, with peach coloured banks on it.", "Storms as wide as the Earth.")]];
var kept2 = new Map([...OWN, [NOVA, Object.freeze({ ...TYPES.green[0], name: "" })], [SWAMP, one("one great swamp", themeOf(SWAMP).paint, "", themeOf(SWAMP).sea)], [ROSE, one("rose salt lakes", themeOf(ROSE).paint, "", themeOf(ROSE).sea)], [SPRINGS, one("hot springs", themeOf(SPRINGS).paint, "", themeOf(SPRINGS).sea)], [LILY_SEA, one("a sea of lilies", themeOf(LILY_SEA).paint, "", themeOf(LILY_SEA).sea)], [MOLTEN, one("a molten crust", themeOf(MOLTEN).paint, "crust")], [FROZEN_SEA, one("a frozen sea", themeOf(FROZEN_SEA).paint, "cracks")], [REEF, one("a coral land", themeOf(REEF).paint, "patches", themeOf(REEF).sea)], [GLADE, Object.freeze({ ...EXOTIC.living, paint: themeOf(GLADE).paint, sea: themeOf(GLADE).sea })], [MACHINE, one("a lost works", themeOf(MACHINE).paint, "patches")], [RED_SEA, Object.freeze({ ...one("red land", themeOf(RED_SEA).paint, "", themeOf(RED_SEA).sea), face: 1.95 })], [GLASS, Object.freeze({ ...one("glass", themeOf(GLASS).paint, "", themeOf(GLASS).sea), odd: GLASSY, side: [0.62, 0.3, 0.72], face: -1.2 })]]);
var ALWAYS = kept2.size;
var part3 = /* @__PURE__ */ __name(([air, warmth, water, life]) => Object.freeze({ air: air / 100, warmth: warmth / 100, water: water / 100, life: life / 100 }), "part");
var worn = new Map(Object.entries(HOME_LOOKS).map(([name, { air, water, haze }]) => [name, Object.freeze({ near: part3(air), far: part3([Math.max(haze, water ? 24 : 0), 78, water, 0]) })]));

// src/Game/Space/ground/novaLand.js
var SHORES = Object.freeze({
  headland: Object.freeze({ mark: [0.9, 1.5], look: Object.freeze({ yaw: -34, tilt: 17, far: 20, x: 0.2, z: 0.4 }) }),
  river: Object.freeze({ mark: [-2.3, 1.2], look: Object.freeze({ yaw: 14, tilt: 20, far: 22, x: -0.4, z: -0.6 }) }),
  bay: Object.freeze({ mark: [0.9, -4.15], look: Object.freeze({ yaw: -4, tilt: 18, far: 24, x: 0, z: 0 }) })
});
var ROCKS = [[-2.4, -1.5, 0.42, 1.35], [2.5, 1.3, 0.3, 1.1], [3.4, -1.6, 0.34, 0.75], [0.3, 0.2, 0.3, 0.28]];
var SEA = -0.3;
var hills = /* @__PURE__ */ __name((x, n3, how) => {
  const ridge = 1 - Math.abs(2 * cloudy2(x * 0.2 + 20, n3 * 0.2 + 2, 3, 8) - 1), small = cloudy2(x * 0.5 + 3, n3 * 0.5, 7, 6) - 0.5;
  return how * (0.5 + 3.9 * ridge ** 2.6 + small * 0.9);
}, "hills");
var SHAPES2 = {
  bay: /* @__PURE__ */ __name((x, n3, w) => {
    let out = Math.hypot(x / 7.4, (n3 + 0.6) / 4.1) + w * 0.75;
    if (n3 < -0.5) out = mix6(out, 0.55 + w * 0.5 + 0.5 * step(5.5, 9.5, Math.abs(x)), step(-0.5, -4.5, n3));
    let h = mix6(-1.9, 0.02, step(0.5, 1.02, out)) + 0.4 * step(1, 1.35, out) + hills(x, n3, step(1.2, 2.5, out + w * 0.4));
    for (const [rx, rn, wide2, high] of ROCKS) {
      const d = Math.hypot(x - rx, n3 - rn) / wide2 + (cloudy2(x * 2.4, n3 * 2.4, rx, 3) - 0.5) * 0.9;
      if (d < 2.6) h = Math.max(h, SEA - 0.55 + (high + 0.55) * step(2.4, 0.35, d) ** 0.8);
    }
    return h;
  }, "bay"),
  headland: /* @__PURE__ */ __name((x, n3, w) => {
    const edge = x * 0.72 - n3 * 0.7 + w * 3.4 + 0.5 * Math.sin(n3 * 1.1), over = step(2.6, 1.7, edge);
    return mix6(-1.7 + 0.8 * step(4.5, 2.4, edge), 1.05 + 0.25 * w, over) + hills(x, n3, over * step(2.5, 9, n3 - x * 0.45));
  }, "headland"),
  river: /* @__PURE__ */ __name((x, n3, w) => {
    const bed2 = x - 1.5 * Math.sin(n3 * 0.55 + 0.5) - 0.12 * n3 - w * 1.4, wide2 = mix6(2.4, 0.34, step(-6.5, 1.5, n3)), shore = step(-7.6, -5.6, n3 + w * 2.5);
    const land = 0.04 + 0.3 * step(0.6, 4, Math.abs(bed2)) * (0.6 + w) + hills(x, n3, step(4.5, 10.5, n3 + Math.abs(x) * 0.42 + w * 2));
    return mix6(-1.5, mix6(-0.95, land, step(wide2 * 0.45, wide2 * 1.25 + 0.1, Math.abs(bed2))), shore);
  }, "river")
};
var shoreAt = /* @__PURE__ */ __name((key, x, y) => {
  const n3 = -y, w = cloudy2(x * 0.32 + 3, n3 * 0.32 + 8, 1, 5) - 0.5;
  return SHAPES2[key](x, n3, w) + (cloudy2(x * 7, n3 * 7, 3, 4) - 0.5) * 0.035;
}, "shoreAt");

// src/Game/Space/ground/soils.js
var HILLS2 = Object.freeze({ buried: [[0, 1, 0, 0], [0.32, 0.6, 1, 0]], buttes: [[0.9, 0.55, 0.05, -0.03], [0.75, 0.85, 0, 0.13]], shelves: [[1, 1.3, 0, 0], [0.3, 0.5, 0, 0]], leaning: [[0.95, 0.75, 0.42, 0.24], [0.35, 0.5, 0, 0]], upended: [[0.9, 0.6, -1.1, 0.7], [0.3, 0.45, 0, 0]], massif: [[0.08, 1, 0, 0], [0.7, 0.6, 0, 0]] });
var hills2 = /* @__PURE__ */ __name((kind, luck2 = null) => {
  const [beds, worn2] = HILLS2[kind];
  return { hills: { beds, worn: luck2 === null ? worn2 : [...worn2.slice(0, 3), luck2] } };
}, "hills");
var LIVING = { moss: "#77713a", olive: "#858b48", leaf: "#55753a", beach: "#d8c08e", rime: "#e6ecf4", shoal: "#3fa3a0", deep: "#0b3f63" };
var soil = /* @__PURE__ */ __name((dust, sand, rust, cliff, more = {}) => Object.freeze({ ...LIVING, dust, sand, rust, cliff, ...more }), "soil");
var SOILS = Object.freeze({
  // (Only where his ship stands on it and he looks out of its windows: aboard/ground.js.)
  earth: soil("#5f5a38", "#857c52", "#564a34", "#6f6a5e", { moss: "#5c7034", olive: "#6f823f", leaf: "#44632c", beach: "#6f7842" }),
  mars: soil("#9c4a28", "#c67a48", "#5a3226", "#6e4433", hills2("buttes")),
  moon: soil("#77757a", "#a3a09c", "#55555a", "#67666a", { airless: true, ...hills2("buried") }),
  mercury: soil("#75695f", "#a4978a", "#544a43", "#695e55", { airless: true, ...hills2("buried") }),
  venus: Object.freeze({ ...LIVING, ...themeOf("venus").soil, ...hills2("massif") }),
  ceres: soil("#5f5b56", "#837e77", "#46433f", "#56524e", { airless: true, ...hills2("buried") }),
  jupiter: soil("#685c50", "#8f8274", "#463e37", "#5c5248", { airless: true, ...hills2("buried") }),
  saturn: soil("#a06c2c", "#c89448", "#6c4820", "#7e5830", hills2("massif")),
  uranus: soil("#86888e", "#b4b8c0", "#62656c", "#767980", { airless: true, ...hills2("buried") }),
  neptune: soil("#a89890", "#d4c4ba", "#7c6e68", "#948680", { airless: true, ...hills2("buried") }),
  pluto: soil("#8e6c54", "#cdb49a", "#5e4434", "#7a5e4a", { airless: true, ...hills2("buried") }),
  [NOVA]: soil("#6f7040", "#8f9252", "#5a5636", "#757560", { moss: "#6d8a3c", olive: "#7f9b45", leaf: "#477236", beach: "#ead9a8", shoal: "#3fc0b8", deep: "#0d4a86" }),
  // (The silver moon of the violet giant: world/worldTypes.js VIOLET.)
  "p:r165-8:5": soil("#4d687c", "#93b2c6", "#1c3040", "#3a5264", { airless: true, ...hills2("buried") }),
  // (And those of the thunder world, the violet storm, whose moon is of sulphur, the blue giant and the copper one.)
  "p:barnards-star:5": soil("#3c4b5c", "#7a8ea2", "#18212c", "#303d4b", { airless: true, ...hills2("buried") }),
  [SULPHUR2]: Object.freeze({ ...LIVING, ...themeOf(SULPHUR2).soil }),
  "p:epsilon-indi:3": soil("#a08474", "#e0c4b0", "#54403a", "#846a5e", { airless: true, ...hills2("buried") }),
  "p:kapteyns-star:4": soil("#6c705f", "#a4b29f", "#4a3527", "#575a4c", { airless: true, ...hills2("buried") }),
  [RED_SEA]: Object.freeze({ ...LIVING, ...themeOf(RED_SEA).soil }),
  [LILY_SEA]: Object.freeze({ ...LIVING, ...themeOf(LILY_SEA).soil }),
  [MOLTEN]: Object.freeze({ ...LIVING, ...themeOf(MOLTEN).soil }),
  [ORDIN_HOME]: Object.freeze({ ...LIVING, ...themeOf(ORDIN_HOME).soil }),
  [OURANTH_HOME]: Object.freeze({ ...LIVING, ...themeOf(OURANTH_HOME).soil }),
  [KESSARI_HOME]: Object.freeze({ ...LIVING, ...themeOf(KESSARI_HOME).soil }),
  [FROZEN_SEA]: Object.freeze({ ...LIVING, ...themeOf(FROZEN_SEA).soil }),
  [REEF]: Object.freeze({ ...LIVING, ...themeOf(REEF).soil }),
  [GLADE]: Object.freeze({ ...LIVING, ...themeOf(GLADE).soil }),
  [MACHINE]: Object.freeze({ ...LIVING, ...themeOf(MACHINE).soil }),
  [HURN_HOME]: Object.freeze({ ...LIVING, ...themeOf(HURN_HOME).soil }),
  [ROSE]: Object.freeze({ ...LIVING, ...themeOf(ROSE).soil }),
  [SPRINGS]: Object.freeze({ ...LIVING, ...themeOf(SPRINGS).soil }),
  [SWAMP]: Object.freeze({ ...LIVING, ...themeOf(SWAMP).soil }),
  [GLASS]: Object.freeze({ ...LIVING, ...themeOf(GLASS).soil })
});
var LEVEL3 = 0.16;
var shaped = /* @__PURE__ */ __name((place3, at) => place3 === GLASS ? (...where) => at(...where) * LEVEL3 : at, "shaped");
var landOf = /* @__PURE__ */ __name((place3, shore = "", near = "", rings = 2) => shaped(place3, shore ? (x, y) => shoreAt(shore, x, y) : place3 === NOVA || near || rings > 2 ? (x, y, seed) => landAt(x, y, seed, place3 === NOVA, near, rings) : landAt), "landOf");
var MOONS = Object.freeze({ callisto: SOILS.jupiter, ganymede: soil("#6e6358", "#9a8c7d", "#4c443c", "#625850", { airless: true }), titan: SOILS.saturn });

// src/Game/Space/ground/kinds.js
var DOMED = Object.freeze(["homes", "farm", "park"]);
var DUG = Object.freeze(["mine", "water"]);

// src/Game/Space/ground/greenTown.js
var LINES = {
  stream: [[-46, 18, 2.2], [-40, 18.5, 3.4], [-32, 17.5, 3.6], [-22, 12.5, 3.6], [-12, 5.5, 4.6], [-2, 2.5, 5.2], [8, 3, 4.6], [18, 8, 3.8], [27, 9.5, 3.4], [36, 6.5, 3.4], [44, 1, 2.2]],
  paths: [[[0, 53], [0, 38], [-0.5, 24], [-1, 12], [-1.5, 0], [-3.5, -12], [-4.5, -28], [-4.5, -53]], [[-57, 1], [-46, 0.5], [-32, -3], [-18, -8.5], [-3, -10.5], [12, -11.5], [28, -11], [42, -13], [54, -12]], [[-54, 13], [-49, 25], [-38, 24.8], [-24, 21.5], [-12, 16], [-1, 13.8], [12, 17.5], [26, 17], [38, 14.5], [48, 9], [57, 4]], [[31, 16.4], [32.5, 2], [34, -11.8]], [[-0.2, 40], [5, 41.5], [10, 43]]]
};
var soft3 = /* @__PURE__ */ __name((rows, every = 1.6) => {
  const out = [], P = /* @__PURE__ */ __name((n3) => rows[Math.max(0, Math.min(rows.length - 1, n3))], "P");
  for (let n3 = 0; n3 < rows.length - 1; n3 += 1) {
    const [a, b, c, d] = [P(n3 - 1), P(n3), P(n3 + 1), P(n3 + 2)], many2 = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / every));
    for (let k = 0; k < many2; k += 1) {
      const t = k / many2;
      out.push(b.map((v, m) => 0.5 * (2 * v + (c[m] - a[m]) * t + (2 * a[m] - 5 * v + 4 * c[m] - d[m]) * t * t + (3 * v - a[m] - 3 * c[m] + d[m]) * t * t * t)));
    }
  }
  out.push([...rows.at(-1)]);
  return out;
}, "soft");
var drawn = { stream: soft3(LINES.stream), paths: LINES.paths.map((one2) => soft3(one2)) };
var WHEELS = Object.freeze({ at: [[-26, 51.5], [0, 51.5], [26, 51.5]], high: 27, blade: 11.6 });

// src/Game/Space/ground/offices.js
var SLOT = 1.36 / 4;

// src/Game/Space/walk/plan.js
var ACROSS2 = 70;
var METRES = ACROSS2 / SIZE;
var DOME = 0.8 * ACROSS2;
var DOME_HIGH = 0.66 * ACROSS2;
var BARE = Object.freeze(["mine", "site", "camp"]);
var plotMiddle = /* @__PURE__ */ __name((at) => {
  const { x, y } = middleOf(at, ACROSS2);
  return { x, z: y };
}, "plotMiddle");
var toMap = /* @__PURE__ */ __name((x, z) => ({ x: x / METRES + MIDDLE2.x, y: z / METRES + MIDDLE2.y }), "toMap");
var heightHere = /* @__PURE__ */ __name((high) => (high - PAD) * METRES, "heightHere");

// src/Game/Space/walk/shapes.js
var KIND = Object.freeze({ printed: 0, panel: 1, metal: 2, glass: 3, wall: 4, paving: 5, road: 6, grass: 7, lamp: 8, wood: 9, water: 10, shop: 11, trodden: 12, solar: 13, paint: 14, crop: 15, blue: 16, advert: 17, tinted: 18, sign: 19, cloth: 40, office: 103, darkOffice: 116 });

// src/Game/Space/walk/solid.js
var CELL = 0.125;
var SIDE4 = 64;
var TILE = CELL * SIDE4;
var PASSAGE = Object.freeze({ half: 2.4, long: 6.4 });
var besideCity = /* @__PURE__ */ __name((city) => {
  const mids = city.plots.map((one2) => plotMiddle(one2.at));
  return (x, z) => {
    let best = 1e9;
    for (const m of mids) {
      const dx = Math.abs(x - m.x), dz = Math.abs(z - m.z), d = Math.max(dz - ACROSS2 * 0.866, dx * 0.866 + dz * 0.5 - ACROSS2 * 0.866);
      if (d < best) best = d;
    }
    return best;
  };
}, "besideCity");

// src/Game/Space/open/town.js
var RAD5 = Math.PI / 180;
var townOn = /* @__PURE__ */ __name(function* ({ city, place: place3, seed = 0, near = "", lng, lat, radius, high, many: many2 = 360 }) {
  const net = yield* landNet(many2, seed, landOf(place3, "", near, ringsOf(city.plots))), beside = besideCity(city), a = lng * RAD5, b = lat * RAD5, up = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], east = [Math.cos(a), 0, -Math.sin(a)], south = [Math.sin(a) * Math.sin(b), -Math.cos(b), Math.cos(a) * Math.sin(b)], p = { x: 0, z: 0 };
  return {
    net,
    beside,
    high,
    lng,
    lat,
    sea: heightHere(seaOf(city.bars)),
    /** Whether nothing of his stands there. */
    empty: !city.plots.length,
    // (It rises to meet the paving where the city stands.)
    at: /* @__PURE__ */ __name((x, z) => {
      const m = toMap(x, z), h = heightHere(heightOn(net, m.x, m.y)), d = beside(x, z);
      return d > 170 ? h : mix6(d < 1 ? -0.8 : -0.3, h, step(6, 170, d));
    }, "at"),
    /** Where a place on the globe lies from here, or null if it is far off. */
    here: /* @__PURE__ */ __name((x, y, z) => {
      if (x * up[0] + y * up[1] + z * up[2] < 0.99) return null;
      p.x = (x * east[0] + y * east[1] + z * east[2]) * radius;
      p.z = (x * south[0] + y * south[1] + z * south[2]) * radius;
      return p;
    }, "here")
  };
}, "townOn");

// ../../../home/user/open-historia-haze/node_modules/earcut/src/earcut.js
var steiners = /* @__PURE__ */ new Set();
var filteredOut = false;
function earcut(data, holeIndices, dim = 2) {
  const hasHoles = holeIndices && holeIndices.length;
  const outerLen = hasHoles ? holeIndices[0] * dim : data.length;
  if (steiners.size) steiners.clear();
  let outerNode = linkedList(data, 0, outerLen, dim, true);
  const triangles = [];
  if (!outerNode || outerNode.next === outerNode.prev) return triangles;
  let minX = 0, minY = 0, invSize = 0;
  if (hasHoles) outerNode = eliminateHoles(data, holeIndices, outerNode, dim);
  if (data.length > 80 * dim) {
    minX = data[0];
    minY = data[1];
    let maxX = minX;
    let maxY = minY;
    for (let i = dim; i < outerLen; i += dim) {
      const x = data[i];
      const y = data[i + 1];
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
    invSize = Math.max(maxX - minX, maxY - minY);
    invSize = invSize !== 0 ? 32767 / invSize : 0;
  }
  earcutLinked(outerNode, triangles, minX, minY, invSize);
  return triangles;
}
__name(earcut, "earcut");
function linkedList(data, start, end, dim, clockwise) {
  let last = null;
  if (clockwise === signedArea2(data, start, end, dim) > 0) {
    for (let i = start; i < end; i += dim) last = insertNode(i / dim | 0, data[i], data[i + 1], last);
  } else {
    for (let i = end - dim; i >= start; i -= dim) last = insertNode(i / dim | 0, data[i], data[i + 1], last);
  }
  if (last && equals(last, last.next)) {
    removeNode(last);
    last = last.next;
  }
  return last;
}
__name(linkedList, "linkedList");
function filterPoints(start, end = start) {
  const full = end === start;
  let p = start, again;
  do {
    again = false;
    if (p !== p.next && (steiners.size === 0 || !steiners.has(p)) && (equals(p, p.next) || area(p.prev, p, p.next) === 0)) {
      if (full || p === end) end = p.prev;
      filteredOut = true;
      removeNode(p);
      p = p.prev;
      again = true;
    } else if (full || p !== end) {
      p = p.next;
      again = !full;
    }
  } while (again || p !== end);
  return end;
}
__name(filterPoints, "filterPoints");
function earcutLinked(ear, triangles, minX, minY, invSize) {
  if (invSize) indexCurve(ear, minX, minY, invSize);
  let stop = ear, cured = false;
  while (ear.prev !== ear.next) {
    const prev = ear.prev;
    const next = ear.next;
    if (area(prev, ear, next) < 0 && (invSize ? isEarHashed(ear, minX, minY, invSize) : isEar(ear))) {
      triangles.push(prev.i, ear.i, next.i);
      removeNode(ear);
      ear = next;
      stop = next;
      continue;
    }
    ear = next;
    if (ear === stop) {
      filteredOut = false;
      ear = filterPoints(ear);
      if (filteredOut) {
        stop = ear;
        continue;
      }
      if (!cured) {
        ear = cureLocalIntersections(ear, triangles);
        stop = ear;
        cured = true;
        continue;
      }
      splitEarcut(ear, triangles, minX, minY, invSize);
      break;
    }
  }
}
__name(earcutLinked, "earcutLinked");
function isEar(ear) {
  const a = ear.prev, b = ear, c = ear.next, ax = a.x, bx = b.x, cx = c.x, ay = a.y, by = b.y, cy = c.y, x0 = Math.min(ax, bx, cx), y0 = Math.min(ay, by, cy), x1 = Math.max(ax, bx, cx), y1 = Math.max(ay, by, cy);
  let p = c.next;
  while (p !== a) {
    if (p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1 && !(ax === p.x && ay === p.y) && pointInTriangle(ax, ay, bx, by, cx, cy, p.x, p.y) && area(p.prev, p, p.next) >= 0) return false;
    p = p.next;
  }
  return true;
}
__name(isEar, "isEar");
function isEarHashed(ear, minX, minY, invSize) {
  const a = ear.prev, b = ear, c = ear.next, ax = a.x, bx = b.x, cx = c.x, ay = a.y, by = b.y, cy = c.y, x0 = Math.min(ax, bx, cx), y0 = Math.min(ay, by, cy), x1 = Math.max(ax, bx, cx), y1 = Math.max(ay, by, cy), minZ = zOrder(x0, y0, minX, minY, invSize), maxZ = zOrder(x1, y1, minX, minY, invSize);
  let p = ear.prevZ;
  while (p && p.z >= minZ) {
    if (p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1 && p !== c && !(ax === p.x && ay === p.y) && pointInTriangle(ax, ay, bx, by, cx, cy, p.x, p.y) && area(p.prev, p, p.next) >= 0) return false;
    p = p.prevZ;
  }
  let n3 = ear.nextZ;
  while (n3 && n3.z <= maxZ) {
    if (n3.x >= x0 && n3.x <= x1 && n3.y >= y0 && n3.y <= y1 && n3 !== c && !(ax === n3.x && ay === n3.y) && pointInTriangle(ax, ay, bx, by, cx, cy, n3.x, n3.y) && area(n3.prev, n3, n3.next) >= 0) return false;
    n3 = n3.nextZ;
  }
  return true;
}
__name(isEarHashed, "isEarHashed");
function cureLocalIntersections(start, triangles) {
  let p = start;
  let cured = false;
  do {
    const a = p.prev, b = p.next.next;
    if (intersects(a, p, p.next, b, false) && locallyInside(a, b) && locallyInside(b, a)) {
      triangles.push(a.i, p.i, b.i);
      removeNode(p);
      removeNode(p.next);
      p = start = b;
      cured = true;
    }
    p = p.next;
  } while (p !== start);
  return cured ? filterPoints(p) : p;
}
__name(cureLocalIntersections, "cureLocalIntersections");
function splitEarcut(start, triangles, minX, minY, invSize) {
  let a = start;
  do {
    let b = a.next.next;
    while (b !== a.prev) {
      if (a.i !== b.i && isValidDiagonal(a, b)) {
        let c = splitPolygon(a, b);
        a = filterPoints(a, a.next);
        c = filterPoints(c, c.next);
        earcutLinked(a, triangles, minX, minY, invSize);
        earcutLinked(c, triangles, minX, minY, invSize);
        return;
      }
      b = b.next;
    }
    a = a.next;
  } while (a !== start);
}
__name(splitEarcut, "splitEarcut");
var indexActive = false;
function eliminateHoles(data, holeIndices, outerNode, dim) {
  const queue = [];
  for (let i = 0, len = holeIndices.length; i < len; i++) {
    const start = holeIndices[i] * dim;
    const end = i < len - 1 ? holeIndices[i + 1] * dim : data.length;
    const list = (
      /** @type {Node} */
      linkedList(data, start, end, dim, false)
    );
    if (list === list.next) steiners.add(list);
    queue.push(getLeftmost(list));
  }
  queue.sort(compareXYSlope);
  buildBlockIndex(data.length / dim, holeIndices.length);
  indexSegment(outerNode, outerNode);
  indexActive = true;
  for (let i = 0; i < queue.length; i++) {
    outerNode = eliminateHole(queue[i], outerNode);
  }
  indexActive = false;
  return filterPoints(outerNode);
}
__name(eliminateHoles, "eliminateHoles");
function compareXYSlope(a, b) {
  return a.x - b.x || a.y - b.y || (a.next.y - a.y) / (a.next.x - a.x) - (b.next.y - b.y) / (b.next.x - b.x);
}
__name(compareXYSlope, "compareXYSlope");
function eliminateHole(hole, outerNode) {
  const bridge = findHoleBridge(hole, outerNode);
  if (!bridge) {
    return outerNode;
  }
  const bridgeReverse = splitPolygon(bridge, hole);
  const bridge2 = bridgeReverse.next;
  indexSegment(bridge, bridge2.next);
  filterPoints(bridgeReverse, bridgeReverse.next);
  return filterPoints(bridge, bridge.next);
}
__name(eliminateHole, "eliminateHole");
var K2 = 16;
var blockBBox = new Float64Array(0);
var numBlocks = 0;
var blockHead = [];
var blockStop = [];
function buildBlockIndex(maxNodes, numHoles) {
  const maxBlocks = Math.ceil((maxNodes + 2 * numHoles) / K2) + numHoles + 2;
  if (blockBBox.length < maxBlocks * 4) blockBBox = new Float64Array(maxBlocks * 4);
  numBlocks = 0;
}
__name(buildBlockIndex, "buildBlockIndex");
function indexSegment(head, stop) {
  let p = head;
  do {
    const b = numBlocks++;
    blockHead[b] = p;
    let minX = p.x, minY = p.y, maxX = p.x, maxY = p.y;
    let k = 0;
    do {
      const c = p.next;
      p.z = b;
      if (c.x < minX) minX = c.x;
      if (c.x > maxX) maxX = c.x;
      if (c.y < minY) minY = c.y;
      if (c.y > maxY) maxY = c.y;
      p = c;
    } while (++k < K2 && p !== stop);
    blockStop[b] = p;
    const g = b * 4;
    blockBBox[g] = minX;
    blockBBox[g + 1] = minY;
    blockBBox[g + 2] = maxX;
    blockBBox[g + 3] = maxY;
  } while (p !== stop);
}
__name(indexSegment, "indexSegment");
function growBlock(head, tail) {
  const g = head.z * 4;
  if (tail.x < blockBBox[g]) blockBBox[g] = tail.x;
  if (tail.y < blockBBox[g + 1]) blockBBox[g + 1] = tail.y;
  if (tail.x > blockBBox[g + 2]) blockBBox[g + 2] = tail.x;
  if (tail.y > blockBBox[g + 3]) blockBBox[g + 3] = tail.y;
}
__name(growBlock, "growBlock");
function liveBlockStop(b) {
  let stop = blockStop[b];
  while (stop.prev.next !== stop) stop = stop.next;
  blockStop[b] = stop;
  return stop;
}
__name(liveBlockStop, "liveBlockStop");
function liveBlockHead(b) {
  let head = blockHead[b];
  while (head.prev.next !== head) head = head.next;
  blockHead[b] = head;
  return head;
}
__name(liveBlockHead, "liveBlockHead");
function findHoleBridge(hole, outerNode) {
  let p = outerNode;
  const hx = hole.x;
  const hy = hole.y;
  let qx = -Infinity;
  let m;
  if (equals(hole, p)) return p;
  for (let b = 0, g = 0; b < numBlocks; b++, g += 4) {
    if (hy < blockBBox[g + 1] || hy > blockBBox[g + 3] || blockBBox[g] > hx || blockBBox[g + 2] <= qx) continue;
    const stop = liveBlockStop(b);
    p = liveBlockHead(b);
    do {
      if (p.prev.next === p) {
        if (equals(hole, p.next)) return p.next;
        else if (hy <= p.y && hy >= p.next.y && p.next.y !== p.y) {
          const x = p.x + (hy - p.y) * (p.next.x - p.x) / (p.next.y - p.y);
          if (x <= hx && x > qx) {
            qx = x;
            m = p.x < p.next.x ? p : p.next;
            if (x === hx) return m;
          }
        }
      }
      p = p.next;
    } while (p !== stop);
  }
  if (!m) return null;
  const mx = m.x;
  const my = m.y;
  const tminY = Math.min(hy, my);
  const tmaxY = Math.max(hy, my);
  let tanMin = Infinity;
  for (let b = 0, g = 0; b < numBlocks; b++, g += 4) {
    if (blockBBox[g + 2] < mx || blockBBox[g] > hx || blockBBox[g + 3] < tminY || blockBBox[g + 1] > tmaxY) continue;
    const stop = liveBlockStop(b);
    p = liveBlockHead(b);
    do {
      if (p.prev.next === p && hx >= p.x && p.x >= mx && hx !== p.x && // skip dead nodes
      pointInTriangle(hy < my ? hx : qx, hy, mx, my, hy < my ? qx : hx, hy, p.x, p.y)) {
        const tan = Math.abs(hy - p.y) / (hx - p.x);
        if ((locallyInside(p, hole) || p.y === hy && p.next.y === hy && p.next.x > hx) && (tan < tanMin || tan === tanMin && (p.x > m.x || p.x === m.x && sectorContainsSector(m, p)))) {
          m = p;
          tanMin = tan;
        }
      }
      p = p.next;
    } while (p !== stop);
  }
  return m;
}
__name(findHoleBridge, "findHoleBridge");
function sectorContainsSector(m, p) {
  return area(m.prev, m, p.prev) < 0 && area(p.next, m, m.next) < 0;
}
__name(sectorContainsSector, "sectorContainsSector");
var sortArr = [];
var sortBuf = [];
var zArr = new Uint32Array(0);
var zBuf = new Uint32Array(0);
var counts = new Uint32Array(256);
function indexCurve(start, minX, minY, invSize) {
  let p = start;
  let n3 = 0;
  do {
    p.z = zOrder(p.x, p.y, minX, minY, invSize);
    sortArr[n3++] = p;
    p = p.next;
  } while (p !== start);
  sortNodes(n3);
  let prev = null;
  for (let i = 0; i < n3; i++) {
    const node = sortArr[i];
    node.prevZ = prev;
    if (prev) prev.nextZ = node;
    prev = node;
  }
  prev.nextZ = null;
  sortArr.fill(
    /** @type {Node} */
    /** @type {unknown} */
    null,
    0,
    n3
  );
  sortBuf.fill(
    /** @type {Node} */
    /** @type {unknown} */
    null,
    0,
    n3
  );
}
__name(indexCurve, "indexCurve");
function sortNodes(n3) {
  if (n3 <= 32) {
    for (let i = 1; i < n3; i++) {
      const node = sortArr[i], z = node.z;
      let j = i - 1;
      while (j >= 0 && sortArr[j].z > z) {
        sortArr[j + 1] = sortArr[j];
        j--;
      }
      sortArr[j + 1] = node;
    }
    return;
  }
  if (zArr.length < n3) {
    zArr = new Uint32Array(n3);
    zBuf = new Uint32Array(n3);
    sortBuf = new Array(n3);
  }
  for (let i = 0; i < n3; i++) zArr[i] = sortArr[i].z;
  radixPass(n3, sortArr, zArr, sortBuf, zBuf, 0);
  radixPass(n3, sortBuf, zBuf, sortArr, zArr, 8);
  radixPass(n3, sortArr, zArr, sortBuf, zBuf, 16);
  radixPass(n3, sortBuf, zBuf, sortArr, zArr, 24);
}
__name(sortNodes, "sortNodes");
function radixPass(n3, src, srcZ, dst, dstZ, shift) {
  counts.fill(0);
  for (let i = 0; i < n3; i++) counts[srcZ[i] >>> shift & 255]++;
  let sum = 0;
  for (let b = 0; b < 256; b++) {
    const c = counts[b];
    counts[b] = sum;
    sum += c;
  }
  for (let i = 0; i < n3; i++) {
    const z = srcZ[i];
    const pos = counts[z >>> shift & 255]++;
    dst[pos] = src[i];
    dstZ[pos] = z;
  }
}
__name(radixPass, "radixPass");
function zOrder(x, y, minX, minY, invSize) {
  x = (x - minX) * invSize | 0;
  y = (y - minY) * invSize | 0;
  x = (x | x << 8) & 16711935;
  x = (x | x << 4) & 252645135;
  x = (x | x << 2) & 858993459;
  x = (x | x << 1) & 1431655765;
  y = (y | y << 8) & 16711935;
  y = (y | y << 4) & 252645135;
  y = (y | y << 2) & 858993459;
  y = (y | y << 1) & 1431655765;
  return x | y << 1;
}
__name(zOrder, "zOrder");
function getLeftmost(start) {
  let p = start, leftmost = start;
  do {
    if (p.x < leftmost.x || p.x === leftmost.x && p.y < leftmost.y) leftmost = p;
    p = p.next;
  } while (p !== start);
  return leftmost;
}
__name(getLeftmost, "getLeftmost");
function pointInTriangle(ax, ay, bx, by, cx, cy, px, py) {
  return (cx - px) * (ay - py) >= (ax - px) * (cy - py) && (ax - px) * (by - py) >= (bx - px) * (ay - py) && (bx - px) * (cy - py) >= (cx - px) * (by - py);
}
__name(pointInTriangle, "pointInTriangle");
function isValidDiagonal(a, b) {
  const zeroLength = equals(a, b) && area(a.prev, a, a.next) > 0 && area(b.prev, b, b.next) > 0;
  return a.next.i !== b.i && (zeroLength || locallyInside(a, b) && locallyInside(b, a) && // // locally visible
  (area(a.prev, a, b.prev) !== 0 || area(a, b.prev, b) !== 0)) && // no opposite-facing sectors
  !intersectsPolygon(a, b) && (zeroLength || middleInside(a, b));
}
__name(isValidDiagonal, "isValidDiagonal");
function area(p, q, r) {
  return (q.y - p.y) * (r.x - q.x) - (q.x - p.x) * (r.y - q.y);
}
__name(area, "area");
function equals(p1, p2) {
  return p1.x === p2.x && p1.y === p2.y;
}
__name(equals, "equals");
function intersects(p1, q1, p2, q2, includeBoundary = true) {
  const o1 = area(p1, q1, p2);
  const o2 = area(p1, q1, q2);
  const o3 = area(p2, q2, p1);
  const o4 = area(p2, q2, q1);
  if ((o1 > 0 && o2 < 0 || o1 < 0 && o2 > 0) && (o3 > 0 && o4 < 0 || o3 < 0 && o4 > 0)) return true;
  if (!includeBoundary) return false;
  if (o1 === 0 && onSegment(p1, p2, q1)) return true;
  if (o2 === 0 && onSegment(p1, q2, q1)) return true;
  if (o3 === 0 && onSegment(p2, p1, q2)) return true;
  if (o4 === 0 && onSegment(p2, q1, q2)) return true;
  return false;
}
__name(intersects, "intersects");
function onSegment(p, q, r) {
  return q.x <= Math.max(p.x, r.x) && q.x >= Math.min(p.x, r.x) && q.y <= Math.max(p.y, r.y) && q.y >= Math.min(p.y, r.y);
}
__name(onSegment, "onSegment");
function intersectsPolygon(a, b) {
  const minX = Math.min(a.x, b.x);
  const maxX = Math.max(a.x, b.x);
  const minY = Math.min(a.y, b.y);
  const maxY = Math.max(a.y, b.y);
  let p = a;
  do {
    const n3 = p.next;
    if (p.x > maxX && n3.x > maxX || p.x < minX && n3.x < minX || p.y > maxY && n3.y > maxY || p.y < minY && n3.y < minY) {
      p = n3;
      continue;
    }
    if (p.i !== a.i && n3.i !== a.i && p.i !== b.i && n3.i !== b.i && intersects(p, n3, a, b)) return true;
    p = n3;
  } while (p !== a);
  return false;
}
__name(intersectsPolygon, "intersectsPolygon");
function locallyInside(a, b) {
  return area(a.prev, a, a.next) < 0 ? area(a, b, a.next) >= 0 && area(a, a.prev, b) >= 0 : area(a, b, a.prev) < 0 || area(a, a.next, b) < 0;
}
__name(locallyInside, "locallyInside");
function middleInside(a, b) {
  let p = a;
  let inside2 = false;
  const px = (a.x + b.x) / 2;
  const py = (a.y + b.y) / 2;
  do {
    const n3 = p.next;
    if (p.y > py !== n3.y > py && px < (n3.x - p.x) * (py - p.y) / (n3.y - p.y) + p.x)
      inside2 = !inside2;
    p = n3;
  } while (p !== a);
  return inside2;
}
__name(middleInside, "middleInside");
function splitPolygon(a, b) {
  const a2 = createNode(a.i, a.x, a.y), b2 = createNode(b.i, b.x, b.y), an = a.next, bp = b.prev;
  a.next = b;
  b.prev = a;
  a2.next = an;
  an.prev = a2;
  b2.next = a2;
  a2.prev = b2;
  bp.next = b2;
  b2.prev = bp;
  return b2;
}
__name(splitPolygon, "splitPolygon");
function insertNode(i, x, y, last) {
  const p = createNode(i, x, y);
  if (!last) {
    p.prev = p;
    p.next = p;
  } else {
    p.next = last.next;
    p.prev = last;
    last.next.prev = p;
    last.next = p;
  }
  return p;
}
__name(insertNode, "insertNode");
function removeNode(p) {
  p.next.prev = p.prev;
  p.prev.next = p.next;
  if (p.prevZ) p.prevZ.nextZ = p.nextZ;
  if (p.nextZ) p.nextZ.prevZ = p.prevZ;
  if (indexActive) growBlock(p.prev, p.next);
}
__name(removeNode, "removeNode");
function createNode(i, x, y) {
  return (
    /** @type {Node} */
    /** @type {unknown} */
    {
      i,
      // vertex index in coordinates array
      x,
      y,
      // vertex coordinates
      prev: null,
      // previous and next vertex nodes in a polygon ring
      next: null,
      z: 0,
      // z-order curve value; doubles as owning block in the hole-bridge index during eliminateHoles
      prevZ: null,
      // previous and next nodes in z-order
      nextZ: null
    }
  );
}
__name(createNode, "createNode");
function signedArea2(data, start, end, dim) {
  let sum = 0;
  for (let i = start, j = end - dim; i < end; i += dim) {
    sum += (data[j] - data[i]) * (data[i + 1] + data[j + 1]);
    j = i;
  }
  return sum;
}
__name(signedArea2, "signedArea");

// src/Game/Space/streets/bridges.js
var STONE = [120, 110, 92];
var DARK = [70, 72, 70];
var OVER = 7.5;
var WALK = 2.6;
var STEP3 = 8;
var PIER = 46;
var deckOf = /* @__PURE__ */ __name((kind, one2) => (one2 ? ROADS[kind].one : ROADS[kind].wide) / 2 + (kind === "path" ? 0.4 : kind === "rail" ? 0.8 : WALK), "deckOf");
var decksOf = /* @__PURE__ */ __name((piece, at) => {
  const all = /* @__PURE__ */ new Map();
  for (const its2 of piece.roads) {
    const { kind, one: one2, line: line2, bridge } = its2;
    if (!bridge || kind === "service") continue;
    const half2 = deckOf(kind, one2), road = kind === "path" ? 0 : ROADS[kind][one2 ? "one" : "wide"] / 2, rows = [];
    let gone = 0;
    for (let n3 = 2; n3 < line2.length; n3 += 2) {
      const x0 = line2[n3 - 2], z0 = line2[n3 - 1], dx = line2[n3] - x0, dz = line2[n3 + 1] - z0, long2 = Math.hypot(dx, dz);
      if (long2 < 0.05) continue;
      const parts = Math.ceil(long2 / STEP3);
      for (let m = n3 === 2 ? 0 : 1; m <= parts; m += 1) {
        const t = m / parts, x = x0 + dx * t, z = z0 + dz * t, its3 = at(x, z), wet = its3.water > its3.high + 0.5;
        rows.push({ x, z, dx: dx / long2, dz: dz / long2, u: gone + long2 * t, wet, high: its3.high, water: its3.water });
      }
      gone += long2;
    }
    if (!rows.some(({ wet }) => wet)) continue;
    const dry = rows.filter(({ wet }) => !wet), level = Math.max(...rows.filter(({ wet }) => wet).map(({ water }) => water)), rise = level + OVER;
    for (const row6 of rows) {
      let off = 1e9, land = rise;
      for (const o of dry) {
        const d = Math.abs(o.u - row6.u);
        if (d < off) {
          off = d;
          land = o.high;
        }
      }
      const t = Math.min(1, off / 55), k = t * t * (3 - 2 * t);
      row6.y = (row6.wet ? Math.max(land, land + (Math.max(rise, land + 0.8) - land) * k) : row6.high) + 0.06;
    }
    rows.forEach((row6, n3) => {
      row6.is = n3 > 0 && [n3 - 2, n3 - 1, n3, n3 + 1].some((k) => rows[k]?.wet);
    });
    all.set(its2, { rows, half: half2, road });
  }
  return all;
}, "decksOf");
var KERB = 0.13;
var onDeck = /* @__PURE__ */ __name((rows, x, z) => {
  let best = Infinity, high = -Infinity;
  for (let n3 = 1; n3 < rows.length; n3 += 1) {
    if (!rows[n3].is) continue;
    const p = rows[n3 - 1], dx = rows[n3].x - p.x, dz = rows[n3].z - p.z, t = Math.max(0, Math.min(1, ((x - p.x) * dx + (z - p.z) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(x - p.x - dx * t, z - p.z - dz * t);
    if (d < best) {
      best = d;
      high = p.y + (rows[n3].y - p.y) * t;
    }
  }
  return best < 1 ? high : -Infinity;
}, "onDeck");
var footingOf = /* @__PURE__ */ __name((decks) => {
  const out = [];
  for (const { rows, half: half2, road } of decks.values()) for (let n3 = 1; n3 < rows.length; n3 += 1) if (rows[n3].is) out.push(rows[n3 - 1].x, rows[n3 - 1].z, rows[n3 - 1].y, rows[n3].x, rows[n3].z, rows[n3].y, half2, road);
  return Float32Array.from(out);
}, "footingOf");
var bridgesOf = /* @__PURE__ */ __name((piece, { i, j, wide: wide2, radius, decks }) => {
  const b = lot();
  for (const [{ kind }, { rows, half: half2, road }] of decks) {
    const last = rows.length - 1, end = rows[last].u, turned = rows.map((row6, n3) => {
      const p = rows[Math.max(0, n3 - 1)], q = rows[Math.min(last, n3 + 1)], l = Math.hypot(p.dx + q.dx, p.dz + q.dz) || 1;
      return [-(p.dz + q.dz) / l, (p.dx + q.dx) / l];
    });
    for (let n3 = 1; n3 <= last; n3 += 1) {
      const p = rows[n3 - 1], q = rows[n3];
      if (!q.is) continue;
      const strip = /* @__PURE__ */ __name((s0, y0, s1, y1, kind_, colour, luck2, v0, v1) => {
        const c = [[p, turned[n3 - 1], s0, y0, v0], [q, turned[n3], s0, y0, v0], [q, turned[n3], s1, y1, v1], [p, turned[n3 - 1], s1, y1, v1]], w = c.map(([o, t, s, y]) => [o.x + t[0] * s, o.y + y, o.z + t[1] * s]), e = w[1].map((v, k) => v - w[0][k]), f2 = w[3].map((v, k) => v - w[0][k]);
        let nn = [e[1] * f2[2] - e[2] * f2[1], e[2] * f2[0] - e[0] * f2[2], e[0] * f2[1] - e[1] * f2[0]];
        const l = Math.hypot(...nn) || 1, up = y0 === y1 ? y0 > -0.5 ? 1 : -1 : 0;
        nn = nn.map((v) => v / l);
        if (up && nn[1] * up < 0) nn = nn.map((v) => -v);
        if (!up) {
          const way = Math.sign(s0) * (Math.abs(s0) >= half2 - 0.01 ? 1 : -1) || 1;
          if ((nn[0] * turned[n3][0] + nn[2] * turned[n3][1]) * way < 0) nn = nn.map((v) => -v);
        }
        const id = w.map((o, k) => b.point(...o, ...nn, colour, kind_, luck2, c[k][0].u, c[k][4]));
        b.three(id[0], id[1], id[2]);
        b.three(id[0], id[2], id[3]);
        b.three(id[0], id[2], id[1]);
        b.three(id[0], id[3], id[2]);
      }, "strip");
      if (road) strip(-road, 0, road, 0, kind === "rail" ? MADE.rails : MADE.road, STONE, isDriven(kind) ? road * 2 / 32 : 0, -road, road);
      const kerb = road ? KERB : 0;
      for (const s of [-1, 1]) {
        strip(s * road, kerb, s * half2, kerb, MADE.paved, STONE, 0.4, 0, half2 - road);
        if (road) strip(s * road, 0, s * road, kerb, MADE.stone, STONE, 0.4, 0, kerb);
        strip(s * half2, -1.5, s * half2, 1.1, MADE.stone, kind === "rail" ? DARK : STONE, 0.4, -1.5, 1.1);
        strip(s * (half2 - 0.3), kerb, s * (half2 - 0.3), 1.1, MADE.stone, STONE, 0.4, kerb, 1.1);
        strip(s * (half2 - 0.33), 1.1, s * (half2 + 0.03), 1.1, MADE.stone, STONE, 0.4, 0, 0.3);
      }
      strip(-half2, -1.5, half2, -1.5, MADE.stone, STONE, 0.4, -half2, half2);
    }
    for (let u = PIER / 2; u < end; u += PIER) {
      const row6 = rows.reduce((best, o) => Math.abs(o.u - u) < Math.abs(best.u - u) ? o : best);
      if (row6.wet) block(b, row6.x, row6.z, 1.7, half2 * 1.04, row6.water - 4, row6.y - 1.4, Math.atan2(row6.dz, row6.dx), MADE.stone, STONE, 0.4);
    }
  }
  return b.points ? b.done(i, j, wide2, radius) : null;
}, "bridgesOf");

// src/Game/Space/streets/customs.js
var BRITAIN = [[-5.9, 49.8, 0.5, 61], [-8.7, 55.5, -5.9, 60], [0.5, 50.65, 1.5, 61], [1.4, 51.05, 1.85, 61]];
var LONDON = [[-0.52, 51.28, 0.34, 51.7]];
var LEFT = [...BRITAIN, [-10.7, 51.3, -5.4, 55.5], [129.4, 30.9, 146, 45.6], [112, -44, 180, -10], [68, 5.8, 89, 32], [95, -11, 141, 7], [97.5, 7, 105.6, 20.4], [113.8, 22.1, 114.5, 22.56], [11.7, -35, 41, -8.2], [29.5, -8.2, 42, 4.5], [32.2, 34.5, 34.6, 35.75], [-78.4, 17.7, -76.2, 18.6]];
var inside = /* @__PURE__ */ __name((list, lng, lat) => list.some(([w, s, e, n3]) => lng > w && lng < e && lat > s && lat < n3), "inside");
var customsAt = /* @__PURE__ */ __name((i, j) => {
  const lng = ((i + 0.5) / MANY2 - 0.5) * 360, lat = Math.asin(Math.tanh((0.5 - (j + 0.5) / MANY2) * 2 * Math.PI)) * 180 / Math.PI;
  return { left: inside(LEFT, lng, lat), british: inside(BRITAIN, lng, lat), london: inside(LONDON, lng, lat) };
}, "customsAt");

// src/Game/Space/streets/written.js
var frontsOf = /* @__PURE__ */ __name((piece, wide2) => {
  const n3 = 1024, k = n3 / wide2, built = filled(piece.houses.filter(({ low, high }) => low < 3 && high > 4).map(({ rings }) => [rings[0]]), n3, wide2), out = [], shut = /* @__PURE__ */ __name((x, z) => {
    const i = Math.floor(x * k), j = Math.floor(z * k);
    return i < 0 || j < 0 || i >= n3 || j >= n3 || built[j * n3 + i] > 0;
  }, "shut");
  return {
    take(one2, its2, foot) {
      const eaves = its2.eaves ?? one2.high;
      if (its2.kind !== MADE.wall || its2.modern || its2.slim || one2.low > 0 || eaves < 5.2) return;
      const first = out.length;
      let best = -1, most = 5;
      frontsIn(one2.rings[0], (a, b, long2, dx, dz, number, begin, whole3, front) => {
        if (whole3 < 2.6) return;
        let free = 0;
        for (const t of [0.2, 0.5, 0.8]) if (!shut(a[0] + dx * long2 * t + dz * 2.2, a[1] + dz * long2 * t - dx * 2.2)) free += 1;
        if (free < 2) return;
        if (long2 > most && whole3 === long2) {
          most = long2;
          best = out.length;
        }
        out.push(...a, ...b, foot, eaves, its2.id, front, ...its2.colour, 0, begin, whole3);
      });
      if (best >= first) out[best + 11] = 1;
    },
    done: /* @__PURE__ */ __name(() => Float32Array.from(out), "done")
  };
}, "frontsOf");
var THINGS = Object.freeze(["lamp", "post", "beacon", "phone", "box"]);
var LAMPS = 12;
var standingOf = /* @__PURE__ */ __name((piece, { i, j, wide: wide2, ground, kerb }) => {
  const { british } = customsAt(i, j), n3 = 1024, k = n3 / wide2, built = filled(piece.houses.filter(({ low }) => low < 4).map(({ rings }) => rings), n3, wide2), out = [], taken = /* @__PURE__ */ new Set();
  const put = /* @__PURE__ */ __name((what, x, z, turn, room = 5, clear = 0.45) => {
    if (x < 1 || z < 1 || x >= wide2 - 1 || z >= wide2 - 1 || kerb(x, z) < clear) return false;
    for (const [a2, b2] of [[0, 0], [0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9]]) if (built[Math.min(n3 - 1, Math.floor((z + b2) * k)) * n3 + Math.min(n3 - 1, Math.floor((x + a2) * k))]) return false;
    const a = Math.round(x / room), b = Math.round(z / room);
    for (let q = -1; q <= 1; q += 1) for (let r = -1; r <= 1; r += 1) if (taken.has((a + q) * 65536 + b + r)) return false;
    taken.add(a * 65536 + b);
    out.push(THINGS.indexOf(what), x, z, ground(x, z), turn);
    return true;
  }, "put");
  if (british) {
    const big = piece.roads.filter(({ kind, one: one2, bridge }) => isDriven(kind) && !bridge && ROADS[kind][one2 ? "one" : "wide"] / 2 > 4.9);
    for (const [x, z, r] of crossings(piece.roads)) for (const { kind, one: one2, line: line2 } of big) {
      const half2 = ROADS[kind][one2 ? "one" : "wide"] / 2;
      for (let m = 0; m < line2.length; m += 2) {
        if (Math.hypot(line2[m] - x, line2[m + 1] - z) > 0.6) continue;
        for (const to of [m - 2, m + 2]) {
          if (to < 0 || to >= line2.length) continue;
          const dx = line2[to] - x, dz = line2[to + 1] - z, l = Math.hypot(dx, dz);
          if (l < r + 7) continue;
          for (const [side, along] of [[1, r + 0.9], [-1, r + 4.6]]) put("beacon", x + (dx * along - side * dz * (half2 + 0.7)) / l, z + (dz * along + side * dx * (half2 + 0.7)) / l, 0, 1.6, 0.3);
        }
      }
    }
  }
  for (const { kind, one: one2, line: line2, bridge } of piece.roads) {
    if (!isDriven(kind) || bridge || kind === "motorway") continue;
    const half2 = ROADS[kind][one2 ? "one" : "wide"] / 2, big = kind !== "minor";
    const gap = big ? LAMPS : LAMPS * 2;
    let gone = gap, side = 1, number = 0;
    for (let m = 2; m < line2.length; m += 2) {
      const x0 = line2[m - 2], z0 = line2[m - 1], dx = line2[m] - x0, dz = line2[m + 1] - z0, long2 = Math.hypot(dx, dz);
      if (long2 < 0.01) continue;
      const turn = Math.atan2(dz, dx), at = /* @__PURE__ */ __name((t, s, off) => [x0 + (dx * t - s * dz * off) / long2, z0 + (dz * t + s * dx * off) / long2], "at");
      while (gone < long2) {
        const [x, z] = at(gone, side, half2 + 0.75), luck2 = hash2(Math.round(x), Math.round(z), 71);
        put(big ? "lamp" : "post", x, z, turn);
        number += 1;
        if (british && big && luck2 < 0.16) {
          const [px, pz] = at(gone + 9, side, half2 + 0.85), [qx, qz] = at(gone + 10.4, side, half2 + 0.85);
          put("phone", px, pz, turn, 1.2, 0.7);
          put("phone", qx, qz, turn, 1.2, 0.7);
        } else if (british && luck2 > 0.86) {
          const [px, pz] = at(gone + 7, side, half2 + 0.9);
          put("box", px, pz, turn, 3, 0.6);
        }
        side = -side;
        gone += gap;
      }
      gone -= long2;
    }
  }
  return Float32Array.from(out);
}, "standingOf");
var waysOf = /* @__PURE__ */ __name((piece, wide2, ground, decks = /* @__PURE__ */ new Map()) => {
  const points = [], starts = [0], kinds = [], inside2 = /* @__PURE__ */ __name((x, z) => x >= 0 && z >= 0 && x <= wide2 && z <= wide2, "inside"), cut = /* @__PURE__ */ __name((x0, z0, x1, z1) => {
    let a = 0, b = 1;
    for (const [p, d] of [[x0, x1 - x0], [z0, z1 - z0]]) {
      if (Math.abs(d) < 1e-9) continue;
      const s = -p / d, t = (wide2 - p) / d;
      a = Math.max(a, Math.min(s, t));
      b = Math.min(b, Math.max(s, t));
    }
    return [a, b];
  }, "cut");
  for (const road of piece.roads) {
    const { kind, one: one2, bridge, line: line2 } = road, deck = decks.get(road), high = deck ? (x, z) => Math.max(ground(x, z), onDeck(deck.rows, x, z)) : ground;
    if (!isDriven(kind) || bridge && kind === "service") continue;
    const end = /* @__PURE__ */ __name(() => {
      if (points.length / 3 - starts[starts.length - 1] > 1) {
        starts.push(points.length / 3);
        kinds.push(ROADS[kind][one2 ? "one" : "wide"] / 2, one2 ? 1 : 0, kind === "minor" ? 0 : 1);
      } else points.length = starts[starts.length - 1] * 3;
    }, "end"), put = /* @__PURE__ */ __name((x, z) => points.push(x, z, high(x, z)), "put");
    if (inside2(line2[0], line2[1])) put(line2[0], line2[1]);
    for (let n3 = 2; n3 < line2.length; n3 += 2) {
      const [x0, z0, x1, z1] = [line2[n3 - 2], line2[n3 - 1], line2[n3], line2[n3 + 1]], [a, b] = cut(x0, z0, x1, z1);
      if (a >= b) {
        end();
        continue;
      }
      if (a > 0) {
        end();
        put(x0 + (x1 - x0) * a, z0 + (z1 - z0) * a);
      }
      const parts = Math.ceil(Math.hypot(x1 - x0, z1 - z0) * (b - a) / 14);
      for (let m = 1; m <= parts; m += 1) {
        const t = a + (b - a) * m / parts;
        put(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t);
      }
      if (b < 1) end();
    }
    end();
  }
  return { points: Float32Array.from(points), starts: Uint32Array.from(starts), kinds: Float32Array.from(kinds) };
}, "waysOf");

// src/Game/Space/streets/houses.js
var MADE = Object.freeze({ glass: 3, wall: 4, paint: 14, lead: 300, slate: 301, plain: 302, stone: 303, paved: 304, road: 305, rails: 306, leaf: 307, gothic: 308, gloss: 309, dark: 310, lit: 311, dial: 312, iron: 313 });
var BAY = 3.1;
var FLOOR2 = 3.4;
var FIRST2 = 4.6;
var DEEP2 = 2.5;
var lin2 = /* @__PURE__ */ __name((hex3) => {
  const n3 = parseInt(hex3.slice(1), 16);
  return [n3 >> 16, n3 >> 8 & 255, n3 & 255].map((v) => {
    const s = v / 255;
    return 255 * (s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4);
  });
}, "lin");
var BRICK = ["#a8906a", "#9a8262", "#b09a78", "#93593f", "#84503c", "#a26a4c", "#8d7a62"].map(lin2);
var PALE = ["#e4dccb", "#d9cfba", "#e9e3d6"].map(lin2);
var STONE2 = ["#cbc2ae", "#bfb59f", "#d2cab8", "#b5ab97", "#a99e8a"].map(lin2);
var GREY2 = ["#a8a59c", "#96948d", "#8b8f92"].map(lin2);
var GLASS2 = ["#5d6f7c", "#6d7d86", "#4d5e6a", "#7c878b"].map(lin2);
var SLATE = ["#5e6063", "#505357", "#686866", "#6d5a4e"].map(lin2);
var LEAD = ["#8b8a86", "#726f6a", "#9d978c", "#7e776d", "#b0a898", "#5d5b58", "#8f7f6d"].map(lin2);
var LEAF = [16, 24, 7];
var NAMED = { white: "#e8e6e0", grey: "#8c8c8a", gray: "#8c8c8a", black: "#2c2c2e", silver: "#b4b8ba", brown: "#7a5a42", red: "#9a4a3a", beige: "#d8cbb0", yellow: "#cdb679", maroon: "#6e3530", green: "#6d7f66", blue: "#5d7690", orange: "#b87a4c", lightbrown: "#b59a78", light_brown: "#b59a78", cream: "#eadfc6", "yellow-brown": "#b3965f", darkbrown: "#6b4f3a", dark_brown: "#6b4f3a", lightblue: "#a9bcc8", lightgrey: "#c2c1bc", lightgray: "#c2c1bc", light_grey: "#c2c1bc", darkgrey: "#5e6062", dark_grey: "#5e6062", tan: "#c0a57e", pink: "#d3aaa0", peach: "#dcb394" };
var from2 = /* @__PURE__ */ __name((list, r) => list[Math.floor(r * 0.9999 * list.length)], "from");
var mixed4 = /* @__PURE__ */ __name((a, b, k) => a.map((v, n3) => v + (b[n3] - v) * k), "mixed");
var shade = /* @__PURE__ */ __name((c, k) => c.map((v) => Math.min(255, v * k)), "shade");
var ownColour = /* @__PURE__ */ __name((said) => {
  const hex3 = NAMED[said.toLowerCase()] || (/^#[0-9a-f]{6}$/i.test(said) ? said : /^#[0-9a-f]{3}$/i.test(said) ? `#${[...said.slice(1)].map((v) => v + v).join("")}` : null);
  if (!hex3) return null;
  const c = lin2(hex3);
  if (Math.min(...c) > 253) return null;
  const grey2 = c[0] * 0.35 + c[1] * 0.5 + c[2] * 0.15;
  return mixed4(mixed4(c, [grey2, grey2, grey2], c[0] - c[2] > 110 ? 0.7 : 0.45), STONE2[0], 0.3);
}, "ownColour");
var madeOf = /* @__PURE__ */ __name(({ high, low, colour, rings, as = null, kin = null, stands = false }) => {
  const [mx, mz] = middleOf3(rings[0]), area2 = Math.abs(areaOf(rings[0])), id = Math.round(mx * 3 + mz * 7), r1 = hash2(id, 1, 5), r2 = hash2(id, 2, 5), r3 = hash2(id, 3, 5), tall = high - low, slim = tall < 2.6 || area2 < 14;
  let kind = MADE.wall, c;
  if (high > 48 && low < 5 && r1 > 0.22 && !colour) {
    kind = MADE.glass;
    c = from2(GLASS2, r2);
  } else if (area2 > 900 && r1 < 0.45 && high > 16) {
    c = r2 < 0.25 ? from2(GREY2, r1 * 2) : from2(STONE2, r1 / 0.45);
    if (r2 > 0.72) {
      kind = MADE.glass;
      c = from2(GLASS2, r3);
    }
  } else c = r1 < 0.5 ? from2(BRICK, r2) : r1 < 0.86 ? from2(STONE2, r2) : from2(PALE, r2);
  if (colour) {
    const own = ownColour(colour);
    if (own) {
      c = own;
      if (kind === MADE.glass && high < 48) kind = MADE.wall;
    }
  }
  if (stands) {
    c = STONE2[0];
  }
  if (slim || stands) kind = stands ? MADE.stone : tall > 8 ? MADE.plain : MADE.paint;
  if (kin) {
    const its2 = madeOf(kin);
    return { ...its2, kind: slim ? tall > 8 ? MADE.plain : MADE.paint : its2.slim ? MADE.wall : its2.kind, slim, id, area: area2, middle: [mx, mz], r: [r1, r2, r3] };
  }
  const modern = kind === MADE.wall && area2 > 420 && high > 14 && hash2(id, 6, 5) < 0.42;
  if (as) {
    kind = low < 1 && tall < 7 ? MADE.stone : MADE.gothic;
    c = as;
  }
  const pale = (c[0] * 0.35 + c[1] * 0.5 + c[2] * 0.15) / 255;
  if (kind !== MADE.glass) c = shade(c, 0.98 - 0.42 * pale).map((v, n3) => v * [1.03, 0.985, 0.88][n3]);
  return { kind, colour: shade(c, 0.86 + 0.24 * r3), lead: shade(from2(LEAD, hash2(id, 4, 5)), 0.42 + 0.55 * r1), slate: shade(from2(SLATE, r3), 0.8 + 0.4 * r1), slim, luck: (Math.floor(r3 * 2e3) + (modern ? 2048 : 0)) / 4096, modern, r: [r1, r2, r3], id, area: area2, middle: [mx, mz] };
}, "madeOf");
var patched = /* @__PURE__ */ __name((net, m, pos, position, wide2, parts) => {
  const all = parts * parts, sizes = new Uint32Array(all + 1), of2 = new Uint16Array(m / 3), cell = /* @__PURE__ */ __name((v) => Math.min(parts - 1, Math.max(0, Math.floor(v / wide2 * parts))), "cell");
  for (let t = 0; t < of2.length; t += 1) {
    const [a, b, c] = [net[t * 3] * 3, net[t * 3 + 1] * 3, net[t * 3 + 2] * 3];
    of2[t] = cell((pos[a + 2] + pos[b + 2] + pos[c + 2]) / 3) * parts + cell((pos[a] + pos[b] + pos[c]) / 3);
    sizes[of2[t] + 1] += 3;
  }
  for (let k = 0; k < all; k += 1) sizes[k + 1] += sizes[k];
  const at = sizes.slice(), index = new Uint32Array(m), patches = [];
  for (let t = 0; t < of2.length; t += 1) {
    const o = at[of2[t]];
    at[of2[t]] += 3;
    for (let q = 0; q < 3; q += 1) index[o + q] = net[t * 3 + q];
  }
  for (let k = 0; k < all; k += 1) {
    const first = sizes[k], many2 = sizes[k + 1] - first;
    if (!many2) continue;
    const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
    for (let o = first; o < first + many2; o += 1) for (let q = 0; q < 3; q += 1) {
      const v = position[index[o] * 3 + q];
      if (v < low[q]) low[q] = v;
      if (v > high[q]) high[q] = v;
    }
    patches.push([first, many2, low.map((v, q) => (v + high[q]) / 2), Math.hypot(...low.map((v, q) => high[q] - v)) / 2]);
  }
  return { index, patches };
}, "patched");
var lot = /* @__PURE__ */ __name(() => {
  let room = 1 << 14, n3 = 0, m = 0, pos = new Float32Array(room * 3), nor = new Int8Array(room * 4), tint = new Uint8Array(room * 4), stuff = new Float32Array(room * 4), net = new Uint32Array(room * 2);
  const twice = /* @__PURE__ */ __name((a) => {
    const b = new a.constructor(a.length * 2);
    b.set(a);
    return b;
  }, "twice");
  return {
    point(x, y, z, nx, ny, nz, c, kind, luck2, u, v) {
      if (n3 === room) {
        room *= 2;
        pos = twice(pos);
        nor = twice(nor);
        tint = twice(tint);
        stuff = twice(stuff);
      }
      const a = n3 * 3, b = n3 * 4;
      pos[a] = x;
      pos[a + 1] = y;
      pos[a + 2] = z;
      nor[b] = nx * 127;
      nor[b + 1] = ny * 127;
      nor[b + 2] = nz * 127;
      tint[b] = c[0];
      tint[b + 1] = c[1];
      tint[b + 2] = c[2];
      stuff[b] = kind;
      stuff[b + 1] = luck2;
      stuff[b + 2] = u;
      stuff[b + 3] = v;
      return n3++;
    },
    three(a, b, c) {
      if (m + 3 > net.length) net = twice(net);
      net[m] = a;
      net[m + 1] = b;
      net[m + 2] = c;
      m += 3;
    },
    get points() {
      return n3;
    },
    /** Set onto the globe: `i`, `j`: the piece, `wide`: its metres, `radius` of the globe. Its places are counted from `middle`. `parts`: into so many by so many patches, each [first, how many, its middle and reach], so that only those in the picture have to be drawn. */
    done(i, j, wide2, radius, parts = 0) {
      const p = [0, 0, 0], up = offNet(i + 0.5, j + 0.5), a = Math.atan2(up[0], up[2]), east = [Math.cos(a), 0, -Math.sin(a)], south = [up[1] * Math.sin(a), -Math.hypot(up[0], up[2]), up[1] * Math.cos(a)], middle = up.map((v) => v * radius), position = new Float32Array(n3 * 3), normal = new Int8Array(n3 * 4);
      for (let k = 0; k < n3; k += 1) {
        offNet(i + pos[k * 3] / wide2, j + pos[k * 3 + 2] / wide2, p);
        const r = radius + pos[k * 3 + 1], x = nor[k * 4], y = nor[k * 4 + 1], z = nor[k * 4 + 2];
        for (let q = 0; q < 3; q += 1) {
          position[k * 3 + q] = p[q] * r - middle[q];
          normal[k * 4 + q] = east[q] * x + up[q] * y + south[q] * z;
        }
      }
      return { middle, position, normal, tint: tint.slice(0, n3 * 4), stuff: stuff.slice(0, n3 * 4), index: net.slice(0, m), ...parts ? patched(net, m, pos, position, wide2, parts) : null };
    }
  };
}, "lot");
var lentBy = /* @__PURE__ */ __name((shape) => [shape.position, shape.normal, shape.tint, shape.stuff, shape.index].map((one2) => one2.buffer), "lentBy");
var quad = /* @__PURE__ */ __name((b, p, n3, c, kind, luck2, uv) => {
  const at = p.map((o, k) => b.point(o[0], o[1], o[2], n3[0], n3[1], n3[2], c, kind, luck2, uv[k][0], uv[k][1]));
  b.three(at[0], at[2], at[1]);
  b.three(at[0], at[3], at[2]);
}, "quad");
var sides = /* @__PURE__ */ __name((ring, take, hole = false) => {
  const many2 = ring.length / 2, on = areaOf(ring) > 0 !== hole;
  for (let k = 0; k < many2; k += 1) {
    const i = on ? k : many2 - 1 - k, j = on ? (k + 1) % many2 : (2 * many2 - 2 - k) % many2, a = [ring[i * 2], ring[i * 2 + 1]], c = [ring[j * 2], ring[j * 2 + 1]], long2 = Math.hypot(c[0] - a[0], c[1] - a[1]);
    if (long2 > 0.05) take(a, c, long2, (c[0] - a[0]) / long2, (c[1] - a[1]) / long2, k);
  }
}, "sides");
var windowsOf = /* @__PURE__ */ __name((long2, tall) => {
  const across = Math.floor((long2 - 0.5) / BAY);
  return { across, start: (long2 - across * BAY) / 2, floors: Math.max(0, Math.floor((tall - FIRST2 - 0.5) / FLOOR2)) };
}, "windowsOf");
var frontsIn = /* @__PURE__ */ __name((ring, take, hole = false) => {
  const rows = [];
  sides(ring, (...one2) => rows.push(one2), hole);
  const many2 = rows.length, bent2 = /* @__PURE__ */ __name((n3) => {
    const [, , l0, x0, z0] = rows[(n3 + many2 - 1) % many2], [, , l1, x1, z1] = rows[n3];
    return Math.min(l0, l1) < 7 && Math.max(l0, l1) < 16 && x0 * x1 + z0 * z1 > 0.93;
  }, "bent");
  let first = 0;
  while (first < many2 && bent2(first)) first += 1;
  if (first === many2) first = 0;
  for (let n3 = 0; n3 < many2; ) {
    let m = n3 + 1, whole3 = rows[(first + n3) % many2][2];
    while (m < many2 && bent2((first + m) % many2)) {
      whole3 += rows[(first + m) % many2][2];
      m += 1;
    }
    let from3 = 0;
    const number = rows[(first + n3) % many2][5];
    for (; n3 < m; n3 += 1) {
      const row6 = rows[(first + n3) % many2];
      take(...row6, from3, whole3, number);
      from3 += row6[2];
    }
  }
}, "frontsIn");
var walls = /* @__PURE__ */ __name((b, ring, foot, y0, y1, its2, { hole = false, full = false, down = 0 } = {}) => {
  let u = 0;
  const { kind, colour: c, luck: luck2 } = its2;
  (full && kind === MADE.wall ? frontsIn : sides)(ring, (p, q, long2, dx, dz, k, begin = 0, whole3 = long2, front = k) => {
    const n3 = [dz, 0, -dx], at = /* @__PURE__ */ __name((s) => [p[0] + dx * s, p[1] + dz * s], "at"), put = /* @__PURE__ */ __name((s02, s12, v0, v1, what, from_) => {
      if (s12 - s02 < 0.01 || v1 - v0 < 0.01) return;
      const [ax, az] = at(s02), [bx, bz] = at(s12);
      quad(b, [[ax, foot + v0, az], [bx, foot + v0, bz], [bx, foot + v1, bz], [ax, foot + v1, az]], n3, c, what, luck2, [[-from_, v0], [-(from_ + s12 - s02), v0], [-(from_ + s12 - s02), v1], [-from_, v1]]);
    }, "put");
    const tall = y1;
    if (!full || kind !== MADE.wall) {
      put(0, long2, y0 - down, y1, kind, u);
      u += long2;
      return;
    }
    const { across, start, floors } = windowsOf(whole3, tall), end = floors ? FIRST2 + floors * FLOOR2 : tall > 3.9 ? FIRST2 : 0, top = Math.min(tall, end), low = Math.max(y0, 0);
    if (across < 1 || top <= low) {
      put(0, long2, y0 - down, y1, MADE.plain, u);
      u += long2;
      return;
    }
    const s0 = Math.max(0, Math.min(long2, start - begin)), s1 = Math.max(s0, Math.min(long2, whole3 - start - begin)), base = Math.floor(hash2(its2.id, front, 31) * 40) * BAY + begin + s0 - start;
    put(0, s0, y0 - down, y1, MADE.plain, u);
    put(s1, long2, y0 - down, y1, MADE.plain, u + s1);
    put(s0, s1, y0 - down, low, MADE.plain, u + s0);
    put(s0, s1, low, top, kind, base);
    put(s0, s1, top, y1, MADE.plain, u + s0);
    u += long2;
  }, hole);
}, "walls");
var kinIn = /* @__PURE__ */ __name((houses) => {
  const cells = /* @__PURE__ */ new Map(), size = 40, wide2 = houses.map(({ rings }) => Math.abs(areaOf(rings[0])));
  houses.forEach(({ rings: [ring], low }, n3) => {
    if (low > 1 || wide2[n3] < 60) return;
    let [x0, z0, x1, z1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (let k = 0; k < ring.length; k += 2) {
      x0 = Math.min(x0, ring[k]);
      x1 = Math.max(x1, ring[k]);
      z0 = Math.min(z0, ring[k + 1]);
      z1 = Math.max(z1, ring[k + 1]);
    }
    for (let a = Math.floor(x0 / size); a <= x1 / size; a += 1) for (let b = Math.floor(z0 / size); b <= z1 / size; b += 1) {
      const key = `${a}/${b}`;
      cells.set(key, [...cells.get(key) || [], n3]);
    }
  });
  houses.forEach((one2, n3) => {
    const [x, z] = middleOf3(one2.rings[0]);
    let best = -1;
    for (const m of cells.get(`${Math.floor(x / size)}/${Math.floor(z / size)}`) || []) if (m !== n3 && wide2[m] > wide2[n3] * 1.3 && (best < 0 || wide2[m] > wide2[best]) && within(houses[m].rings[0], x, z)) best = m;
    if (best < 0) return;
    const base = houses[best];
    if (base.high < 3 && one2.high > base.high && wide2[n3] < wide2[best] / 4) one2.stands = base.stands = true;
    else if (!one2.colour && !one2.as && !base.as) one2.kin = base;
  });
  for (const one2 of houses) if (one2.kin) {
    let { kin } = one2, n3 = 0;
    while (kin.kin && n3 < 9) {
      kin = kin.kin;
      n3 += 1;
    }
    one2.kin = kin.kin || kin.stands ? null : kin;
  }
  return houses;
}, "kinIn");
var sidesUp = /* @__PURE__ */ __name((b, ring, y0, y1, kind, colour, hole = false) => walls(b, ring, 0, y0, y1, { kind, colour, luck: 0.3 }, { hole }), "sidesUp");
var lid = /* @__PURE__ */ __name((b, rings, y, kind, c, luck2) => {
  const flat = [], holes = [];
  for (const ring of rings) {
    if (flat.length) holes.push(flat.length / 2);
    for (const v of ring) flat.push(v);
  }
  const net = earcut(flat, holes.length ? holes : null), first = b.points;
  for (let n3 = 0; n3 < flat.length; n3 += 2) b.point(flat[n3], y, flat[n3 + 1], 0, 1, 0, c, kind, luck2, flat[n3], flat[n3 + 1]);
  for (let n3 = 0; n3 < net.length; n3 += 3) {
    const [i, j, k] = [net[n3], net[n3 + 1], net[n3 + 2]], s = (flat[j * 2] - flat[i * 2]) * (flat[k * 2 + 1] - flat[i * 2 + 1]) - (flat[j * 2 + 1] - flat[i * 2 + 1]) * (flat[k * 2] - flat[i * 2]);
    if (s > 0) b.three(first + i, first + k, first + j);
    else b.three(first + i, first + j, first + k);
  }
}, "lid");
var face = /* @__PURE__ */ __name((b, p, c, kind, luck2) => {
  const [a, d, e] = p, u = d.map((v2, k) => v2 - a[k]), v = e.map((w2, k) => w2 - a[k]);
  let n3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const l = Math.hypot(...n3) || 1, s = n3[1] < 0 ? -1 : 1;
  n3 = n3.map((w2) => w2 / l * s);
  const long2 = Math.hypot(...u) || 1, w = u.map((k) => k / long2), rise = [n3[1] * w[2] - n3[2] * w[1], n3[2] * w[0] - n3[0] * w[2], n3[0] * w[1] - n3[1] * w[0]], at = p.map((o) => {
    const r = o.map((q, k) => q - a[k]);
    return b.point(...o, ...n3, c, kind, luck2, r[0] * w[0] + r[1] * w[1] + r[2] * w[2], Math.abs(r[0] * rise[0] + r[1] * rise[1] + r[2] * rise[2]));
  });
  for (let k = 1; k < p.length - 1; k += 1) if (s > 0) b.three(at[0], at[k], at[k + 1]);
  else b.three(at[0], at[k + 1], at[k]);
}, "face");
var block = /* @__PURE__ */ __name((b, x, z, w, d, y0, y1, turn, kind, c, luck2 = 0) => {
  const k = Math.cos(turn), s = Math.sin(turn), ring = [[w, d], [-w, d], [-w, -d], [w, -d]].flatMap(([p, r]) => [x + p * k - r * s, z + p * s + r * k]);
  walls(b, ring, 0, y0, y1, { kind, colour: c, luck: luck2 });
  lid(b, [ring], y1, kind, c, luck2);
}, "block");
var inset = /* @__PURE__ */ __name((ring, by) => {
  const many2 = ring.length / 2, sign = areaOf(ring) > 0 ? 1 : -1, out = new Float32Array(ring.length), way = /* @__PURE__ */ __name((n3) => {
    const a = (n3 % many2 + many2) % many2, c = (a + 1) % many2, dx = ring[c * 2] - ring[a * 2], dz = ring[c * 2 + 1] - ring[a * 2 + 1], l = Math.hypot(dx, dz) || 1;
    return [dx / l, dz / l, l];
  }, "way");
  for (let n3 = 0; n3 < many2; n3 += 1) {
    const [ax, az, al] = way(n3 - 1), [bx, bz, bl] = way(n3), dot = ax * bx + az * bz;
    if (al < 0.05 || bl < 0.05 || dot < -0.7) return null;
    const nx = (-az - bz) * sign, nz = (ax + bx) * sign, k = by / (1 + dot);
    out[n3 * 2] = ring[n3 * 2] + nx * k;
    out[n3 * 2 + 1] = ring[n3 * 2 + 1] + nz * k;
  }
  for (let n3 = 0; n3 < many2; n3 += 1) {
    const [ax, az] = way(n3), c = (n3 + 1) % many2;
    if ((out[c * 2] - out[n3 * 2]) * ax + (out[c * 2 + 1] - out[n3 * 2 + 1]) * az < 0.15) return null;
  }
  return areaOf(out) * sign > 4 ? out : null;
}, "inset");
var house = /* @__PURE__ */ __name((b, one2, foot, full) => {
  const { high, low, rings } = one2, its2 = madeOf(one2), { kind, colour: c, lead, slate, slim, luck: luck2, r: [r1, r2, r3], id, area: area2, middle: [mx, mz] } = its2, [ring] = rings, tall = high - low, down = low < 1 ? DEEP2 : 0;
  if (area2 < 0.4) return its2;
  const deck = slim ? MADE.paint : MADE.lead, cover = slim ? c : lead;
  if (!full) {
    walls(b, ring, foot, low, high, its2, { down });
    lid(b, [ring], foot + high, deck, cover, luck2);
    return its2;
  }
  const stack = /* @__PURE__ */ __name((x, z, turn, half2) => block(b, x, z, 0.45, half2, foot + high - 1.5, foot + high + 1.5 + half2, turn, MADE.paint, shade(from2(BRICK, r1), 0.8), luck2), "stack");
  if (kind === MADE.wall && !its2.modern && low === 0 && rings.length === 1 && high < 32 && area2 > 22) {
    const four = ring.length === 8 && area2 < 620;
    if (four && r2 < 0.55 && high <= 12.5) {
      const p = [0, 1, 2, 3].map((n3) => [ring[n3 * 2], ring[n3 * 2 + 1]]), L = /* @__PURE__ */ __name((i, j) => Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]), "L"), on = L(0, 1) + L(2, 3) > L(1, 2) + L(3, 0) ? 0 : 1, [A, B, C, D2] = [0, 1, 2, 3].map((n3) => p[(n3 + on) % 4]), wide2 = (Math.hypot(B[0] - C[0], B[1] - C[1]) + Math.hypot(D2[0] - A[0], D2[1] - A[1])) / 2, mid = /* @__PURE__ */ __name((u, v, k = 0.5) => [u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k], "mid");
      if (wide2 < 17) {
        const rise = wide2 * (0.26 + 0.14 * r1), e = high - rise * 0.55, y = foot + e + rise, E = foot + e, hip = r3 < 0.35 ? Math.min(0.4, wide2 * 0.45 / (Math.hypot(B[0] - A[0], B[1] - A[1]) || 1)) : 0, s1 = mid(A, D2), s2 = mid(B, C), m1 = mid(s1, s2, hip), m2 = mid(s1, s2, 1 - hip), up = /* @__PURE__ */ __name((o, h) => [o[0], h, o[1]], "up"), turn = Math.atan2(B[1] - A[1], B[0] - A[0]);
        walls(b, ring, foot, 0, e, its2, { full, down });
        its2.eaves = e;
        face(b, [up(A, E), up(B, E), up(m2, y), up(m1, y)], slate, MADE.slate, luck2);
        face(b, [up(C, E), up(D2, E), up(m1, y), up(m2, y)], slate, MADE.slate, luck2);
        for (const [P, Q3, m] of [[D2, A, m1], [B, C, m2]]) face(b, [up(P, E), up(Q3, E), up(m, y)], hip ? slate : c, hip ? MADE.slate : MADE.paint, luck2);
        const at = mid(A, D2, 0.42), to = mid(B, C, 0.58), half2 = Math.min(1.6, wide2 * 0.18);
        stack(mid(at, to, 0.03)[0], mid(at, to, 0.03)[1], turn, half2);
        if (r3 > 0.5) stack(mid(at, to, 0.97)[0], mid(at, to, 0.97)[1], turn, half2);
        return its2;
      }
    }
    if (high > 7 && r2 < 0.62 && area2 < 1500) {
      const by = 1.7, inner = inset(ring, by);
      if (inner) {
        const e = high - 2.7, n3 = ring.length / 2;
        walls(b, ring, foot, 0, e + 0.35, its2, { full, down });
        its2.eaves = e + 0.35;
        lid(b, [ring], foot + e + 0.05, MADE.lead, lead, luck2);
        for (let k = 0; k < n3; k += 1) {
          const m = (k + 1) % n3;
          face(b, [[ring[k * 2], foot + e, ring[k * 2 + 1]], [ring[m * 2], foot + e, ring[m * 2 + 1]], [inner[m * 2], foot + high, inner[m * 2 + 1]], [inner[k * 2], foot + high, inner[k * 2 + 1]]].map(([x, y, z]) => [x + (mx - x) * 2e-3, y, z + (mz - z) * 2e-3]), slate, MADE.slate, luck2);
        }
        lid(b, [inner], foot + high, MADE.lead, lead, luck2);
        if (r1 < 0.75) for (const k of [0, Math.floor(n3 / 2)]) {
          const m = (k + 1) % n3, turn = Math.atan2(ring[m * 2 + 1] - ring[k * 2 + 1], ring[m * 2] - ring[k * 2]);
          stack(inner[k * 2] * 0.75 + inner[m * 2] * 0.25, inner[k * 2 + 1] * 0.75 + inner[m * 2 + 1] * 0.25, turn + Math.PI / 2, 0.9);
        }
        return its2;
      }
    }
  }
  const rim = area2 > 60 && tall > 6 && !slim ? 0.6 : 0;
  walls(b, ring, foot, low, high, its2, { full, down });
  for (const hole of rings.slice(1)) walls(b, hole, foot, low, high, its2, { hole: true, full, down });
  if (rim) for (const [k, one_] of rings.entries()) walls(b, one_, foot, high - rim, high, { ...its2, kind: MADE.plain }, { hole: k === 0 });
  lid(b, rings, foot + high - rim, deck, cover, luck2);
  if (low > 5) under(b, ring, foot + low, c, luck2);
  if (area2 > 260 && tall > 7 && high < 200 && !slim) {
    const many2 = Math.min(9, 1 + Math.floor(area2 / 380)), turn = Math.atan2(ring[3] - ring[1], ring[2] - ring[0]);
    for (let n3 = 0; n3 < many2; n3 += 1) {
      const i = Math.floor(hash2(id, n3, 8) * (ring.length / 2)) * 2, t = 0.25 + 0.5 * hash2(id, n3, 9), x = ring[i] + (mx - ring[i]) * t, z = ring[i + 1] + (mz - ring[i + 1]) * t, s = 1 + 3.2 * hash2(id, n3, 10);
      if (within(ring, x, z)) block(b, x, z, s, s * (0.5 + 0.5 * hash2(id, n3, 11)), foot + high - 0.7, foot + high + 0.8 + 2.2 * hash2(id, n3, 12), turn, MADE.paint, shade(from2(LEAD, hash2(id, n3, 13)), 0.9), luck2);
    }
  }
  return its2;
}, "house");
var under = /* @__PURE__ */ __name((b, ring, y, c, luck2) => {
  const net = earcut(ring), first = b.points;
  for (let n3 = 0; n3 < ring.length; n3 += 2) b.point(ring[n3], y, ring[n3 + 1], 0, -1, 0, c, MADE.plain, luck2, ring[n3], ring[n3 + 1]);
  for (let n3 = 0; n3 < net.length; n3 += 3) {
    const [i, j, k] = [net[n3], net[n3 + 1], net[n3 + 2]], s = (ring[j * 2] - ring[i * 2]) * (ring[k * 2 + 1] - ring[i * 2 + 1]) - (ring[j * 2 + 1] - ring[i * 2 + 1]) * (ring[k * 2] - ring[i * 2]);
    if (s > 0) b.three(first + i, first + j, first + k);
    else b.three(first + i, first + k, first + j);
  }
}, "under");
var within = /* @__PURE__ */ __name((ring, x, z) => {
  let is = false;
  for (let a = 0, b = ring.length - 2; a < ring.length; b = a, a += 2) if (ring[a + 1] > z !== ring[b + 1] > z && x < (ring[b] - ring[a]) * (z - ring[a + 1]) / (ring[b + 1] - ring[a + 1]) + ring[a]) is = !is;
  return is;
}, "within");
var plainer = /* @__PURE__ */ __name((ring, by) => {
  const keep = [];
  for (let n3 = 0; n3 < ring.length; n3 += 2) {
    const m = keep.length, x = ring[n3], z = ring[n3 + 1];
    if (m && Math.hypot(x - keep[m - 2], z - keep[m - 1]) < by) continue;
    keep.push(x, z);
  }
  if (keep.length < 6) return ring;
  const out = [];
  for (let n3 = 0, many2 = keep.length / 2; n3 < many2; n3 += 1) {
    const a = (n3 + many2 - 1) % many2, c = (n3 + 1) % many2, x = keep[c * 2] - keep[a * 2], z = keep[c * 2 + 1] - keep[a * 2 + 1], off = Math.abs((keep[n3 * 2] - keep[a * 2]) * z - (keep[n3 * 2 + 1] - keep[a * 2 + 1]) * x) / (Math.hypot(x, z) || 1);
    if (off > 0.4) out.push(keep[n3 * 2], keep[n3 * 2 + 1]);
  }
  return out.length >= 6 ? Float32Array.from(out) : ring;
}, "plainer");
var housesOf = /* @__PURE__ */ __name((piece, { i, j, wide: wide2, radius, full, ground, trees = null, marks = [] }) => {
  const b = lot(), rings = [], starts = [0], tops = [], feet = [], fronts = full ? frontsOf(piece, wide2) : null, holds = /* @__PURE__ */ __name((ring, top, foot) => {
    for (const v of ring) rings.push(v);
    starts.push(rings.length / 2);
    tops.push(top);
    feet.push(foot);
  }, "holds");
  for (const one2 of piece.houses) {
    const [ring] = one2.rings, step2 = Math.max(2, Math.floor(ring.length / 16) * 2);
    let foot = Infinity;
    for (let n3 = 0; n3 < ring.length; n3 += step2) foot = Math.min(foot, ground(ring[n3], ring[n3 + 1]));
    if (!Number.isFinite(foot)) continue;
    if (full) {
      fronts.take(one2, house(b, one2, foot, true), foot);
      holds(ring, foot + one2.high, foot + one2.low);
    } else {
      const area2 = Math.abs(areaOf(ring));
      if (area2 < 25 || area2 < 60 && one2.low > 3) continue;
      house(b, { ...one2, rings: [plainer(ring, 2.5)] }, foot, false);
    }
  }
  for (const mark of marks) {
    const foot = ground(mark.x, mark.z), round2 = mark.build(b, mark.x, foot, mark.z, full);
    if (full) for (const ring of Array.isArray(round2[0]) ? round2 : [round2]) holds(ring, foot + mark.high, foot);
  }
  if (trees) for (let n3 = 0; n3 < trees.length; n3 += 10) {
    const [x, z, y, r, id] = trees.subarray(n3, n3 + 5), w = r * 1.2, c = shade(LEAF, 0.7 + 0.6 * hash2(id, 3, 48)), at = [[x + w, z], [x, z + w], [x - w, z], [x, z - w]], high = y + r * 3.1, mid = y + r * 1.7, low = y + r * 0.5;
    for (let k = 0; k < 4; k += 1) {
      const [px, pz] = at[k], [qx, qz] = at[(k + 1) % 4];
      for (const [tip, up] of [[high, 0.75], [low, -0.4]]) {
        const nx = (px + qx) / 2 - x, nz = (pz + qz) / 2 - z, l = Math.hypot(nx, nz) || 1, id_ = [[px, mid, pz], [qx, mid, qz], [x, tip, z]].map((o) => b.point(...o, nx / l * 0.6, up, nz / l * 0.6, c, MADE.leaf, 0, 0, 0));
        if (up > 0) b.three(id_[0], id_[2], id_[1]);
        else b.three(id_[0], id_[1], id_[2]);
      }
    }
  }
  return { shape: b.done(i, j, wide2, radius, full ? 7 : 0), plans: full ? { rings: Float32Array.from(rings), starts: Uint32Array.from(starts), tops: Float32Array.from(tops), feet: Float32Array.from(feet) } : null, fronts: fronts?.done() || null };
}, "housesOf");

// src/Game/Space/streets/quays.js
var STONE3 = [128, 116, 92];
var TOP4 = [150, 138, 112];
var HIGH3 = 1.05;
var THICK2 = 0.55;
var STEP4 = 9;
var quaysOf = /* @__PURE__ */ __name((piece, { i, j, wide: wide2, radius, at }) => {
  const b = lot();
  for (const { rings } of piece.waters) for (const [n3, ring] of rings.entries()) {
    if (Math.abs(areaOf(ring)) < 2500) continue;
    const many2 = ring.length / 2, on = areaOf(ring) > 0 === (n3 === 0);
    let gone = 0;
    for (let k = 0; k < many2; k += 1) {
      const a = on ? k : many2 - 1 - k, c = on ? (k + 1) % many2 : (2 * many2 - 2 - k) % many2, x0 = ring[a * 2], z0 = ring[a * 2 + 1], dx = ring[c * 2] - x0, dz = ring[c * 2 + 1] - z0, long2 = Math.hypot(dx, dz);
      if (long2 < 0.05) continue;
      const past = /* @__PURE__ */ __name((v) => v <= 0.5 || v >= wide2 - 0.5, "past");
      if (past(x0) && past(x0 + dx) && Math.abs(dx) < 0.5 || past(z0) && past(z0 + dz) && Math.abs(dz) < 0.5) continue;
      const nx = -dz / long2, nz = dx / long2, parts = Math.ceil(long2 / STEP4);
      let was = null;
      for (let m = 0; m <= parts; m += 1) {
        const t = m / parts, x = x0 + dx * t, z = z0 + dz * t;
        if (x < -1 || z < -1 || x > wide2 + 1 || z > wide2 + 1) {
          was = null;
          continue;
        }
        const { high, water } = at(x - nx * 3.2, z - nz * 3.2), now = high - water > 1.2 && water > -1e8 ? { x, z, top: high, low: water - 2.5, u: gone + long2 * t } : null;
        if (was && now) {
          const put = /* @__PURE__ */ __name((p, q, kind, colour, facing) => {
            const id = [p, q].flatMap((o, s) => {
              const one2 = s ? now : was;
              return [b.point(...o[0], ...facing, colour, kind, 0.3, one2.u, o[0][1]), b.point(...o[1], ...facing, colour, kind, 0.3, one2.u, o[1][1])];
            });
            b.three(id[0], id[2], id[1]);
            b.three(id[1], id[2], id[3]);
            b.three(id[0], id[1], id[2]);
            b.three(id[1], id[3], id[2]);
          }, "put"), up = /* @__PURE__ */ __name((o, s, y) => [o.x - nx * s, y, o.z - nz * s], "up");
          put([up(was, 0, was.low), up(was, 0, was.top + 0.02)], [up(now, 0, now.low), up(now, 0, now.top + 0.02)], MADE.stone, STONE3, [nx, 0, nz]);
          put([up(was, 0, was.top), up(was, 0, was.top + HIGH3)], [up(now, 0, now.top), up(now, 0, now.top + HIGH3)], MADE.stone, TOP4, [nx, 0, nz]);
          put([up(was, THICK2, was.top - 1.5), up(was, THICK2, was.top + HIGH3)], [up(now, THICK2, now.top - 1.5), up(now, THICK2, now.top + HIGH3)], MADE.stone, TOP4, [-nx, 0, -nz]);
          put([up(was, -0.06, was.top + HIGH3), up(was, THICK2 + 0.06, was.top + HIGH3)], [up(now, -0.06, now.top + HIGH3), up(now, THICK2 + 0.06, now.top + HIGH3)], MADE.stone, TOP4, [0, 1, 0]);
          put([up(was, THICK2, was.top + 0.03), up(was, 3.4, was.top + 0.03)], [up(now, THICK2, now.top + 0.03), up(now, 3.4, now.top + 0.03)], MADE.paved, TOP4, [0, 1, 0]);
        }
        was = now;
      }
      gone += long2;
    }
  }
  for (const { rings: [ring] } of piece.basins) {
    const inner = inset(ring, 0.45);
    if (!inner) continue;
    let foot = Infinity;
    for (let n3 = 0; n3 < ring.length; n3 += 2) foot = Math.min(foot, at(ring[n3], ring[n3 + 1]).high);
    if (!Number.isFinite(foot)) continue;
    sidesUp(b, ring, foot - 1, foot + 0.55, MADE.stone, TOP4);
    sidesUp(b, inner, foot, foot + 0.55, MADE.stone, TOP4, true);
    lid(b, [ring, inner], foot + 0.55, MADE.stone, TOP4, 0.3);
    lid(b, [inner], foot + 0.38, 10, TOP4, 0.3);
  }
  return b.points ? b.done(i, j, wide2, radius) : null;
}, "quaysOf");

// src/Game/Space/streets/plants.js
var ROWS = { trunk: 1, primary: 1, secondary: 1, tertiary: 1, minor: 0.55 };
var treesOf = /* @__PURE__ */ __name((piece, wide2, ground, taken) => {
  const n3 = 512, k = n3 / wide2, at = /* @__PURE__ */ __name((list, x, z) => list[Math.min(n3 - 1, Math.max(0, Math.floor(z * k))) * n3 + Math.min(n3 - 1, Math.max(0, Math.floor(x * k)))], "at"), rings = /* @__PURE__ */ __name((list) => list.map(({ rings: r }) => r), "rings"), green = filled(rings(piece.greens.filter(({ field }) => !field)), n3, wide2), wood = filled(rings(piece.greens.filter(({ wood: is }) => is)), n3, wide2), wet = filled(rings(piece.waters), n3, wide2), built = filled(rings(piece.houses), n3, wide2), out = [], cells = /* @__PURE__ */ new Set();
  const free = /* @__PURE__ */ __name((x, z, r) => {
    for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) {
      const X = x + a, Z = z + b;
      if (at(built, X, Z) || at(wet, X, Z)) return false;
    }
    return true;
  }, "free");
  const put = /* @__PURE__ */ __name((x, z, r, gap) => {
    if (x < 0 || z < 0 || x >= wide2 || z >= wide2) return;
    const a = Math.round(x / gap), b = Math.round(z / gap), key = a * 4096 + b;
    if (cells.has(key)) return;
    cells.add(key);
    out.push(x, z, ground(x, z), r, (Math.imul(a, 73856093) ^ Math.imul(b, 19349663)) & 65535);
  }, "put");
  for (const { kind, one: one2, line: line2, bridge } of piece.roads) {
    const much = ROWS[kind];
    if (!much || bridge) continue;
    const half2 = ROADS[kind][one2 ? "one" : "wide"] / 2 + 1.4;
    for (let m = 2; m < line2.length; m += 2) {
      const x0 = line2[m - 2], z0 = line2[m - 1], dx = line2[m] - x0, dz = line2[m + 1] - z0, long2 = Math.hypot(dx, dz);
      if (long2 < 14) continue;
      if (hash2(Math.floor(x0 / 170), Math.floor(z0 / 170), 41) > much * 0.82) continue;
      for (const s of [-1, 1]) for (let t = 8; t < long2 - 6; t += 13) {
        const x = x0 + dx * t / long2 - s * dz * half2 / long2, z = z0 + dz * t / long2 + s * dx * half2 / long2;
        if (free(x, z, 2.6) && taken(x, z) > 0.8) put(x, z, 2.7 + 1.5 * hash2(Math.round(x), Math.round(z), 42), 7);
      }
    }
  }
  for (let z = 4; z < wide2; z += 8) for (let x = 4; x < wide2; x += 8) {
    const i = Math.round(x), j = Math.round(z), X = x + 7 * (hash2(i, j, 43) - 0.5), Z = z + 7 * (hash2(i, j, 44) - 0.5), luck2 = hash2(i, j, 45), much = at(wood, X, Z) ? 0.85 : at(green, X, Z) ? 0.09 + 0.33 * (hash2(Math.floor(X / 55), Math.floor(Z / 55), 46) > 0.62 ? 1 : 0) : 0.02;
    if (luck2 < much && free(X, Z, 3.4) && taken(X, Z) > 1.4) put(X, Z, 3.4 + 3 * hash2(i, j, 47), 6);
  }
  return Float32Array.from(out);
}, "treesOf");

// src/Game/Space/streets/landmarks.js
var METAL = 2;
var SAND2 = lin2("#cdb793");
var WEATHERED = lin2("#a8936c");
var GOLD = lin2("#b98a2c");
var IRON = lin2("#343b43");
var DARK2 = lin2("#0c0e10");
var BLUE = lin2("#1a2f55");
var DIAL = lin2("#e6e0cd");
var PALE2 = lin2("#d3c9b6");
var STEEL = lin2("#c9d2d6");
var plate = /* @__PURE__ */ __name((b, p, n3, c, kind, uv) => {
  const u = p[2].map((v, k) => v - p[0][k]), w = p[1].map((v, k) => v - p[0][k]), over = (u[1] * w[2] - u[2] * w[1]) * n3[0] + (u[2] * w[0] - u[0] * w[2]) * n3[1] + (u[0] * w[1] - u[1] * w[0]) * n3[2];
  if (over < 0) quad(b, [...p].reverse(), n3, c, kind, 0.2, [...uv].reverse());
  else quad(b, p, n3, c, kind, 0.2, uv);
}, "plate");
var kit = /* @__PURE__ */ __name((b, X, foot, Z, turn) => {
  const c = Math.cos(turn), s = Math.sin(turn), at = /* @__PURE__ */ __name((a, d) => [X + a * c - d * s, Z + a * s + d * c], "at");
  const me = {
    at,
    box: /* @__PURE__ */ __name((a, d, hw, hd, y0, y1, kind, colour, luck2 = 0.2) => {
      const [x, z] = at(a, d);
      block(b, x, z, hw, hd, foot + y0, foot + y1, turn, kind, colour, luck2);
      return me;
    }, "box"),
    /** Four leaning sides, from half as wide as `h0` at y0 to `h1` at y1. */
    lean(h0, y0, h1, y1, kind, colour, luck2 = 0.2) {
      const ring = /* @__PURE__ */ __name((h, y) => [[h, h], [-h, h], [-h, -h], [h, -h]].map(([p, q]) => {
        const [x, z] = at(p, q);
        return [x, foot + y, z];
      }), "ring"), low = ring(h0, y0), top = ring(h1, y1);
      for (let n3 = 0; n3 < 4; n3 += 1) {
        const m = (n3 + 1) % 4;
        face(b, [low[n3], low[m], top[m], top[n3]], colour, kind, luck2);
      }
      return me;
    },
    /** Something round, its width going with its height: [[y, r], …], about `a`, `d`. */
    lathe(a, d, rows, kind, colour, sides2 = 12, luck2 = 0.2) {
      const [x, z] = at(a, d);
      for (let n3 = 1; n3 < rows.length; n3 += 1) {
        const [y0, r0] = rows[n3 - 1], [y1, r1] = rows[n3], k = Math.hypot(y1 - y0, r0 - r1) || 1, up = (r0 - r1) / k, out = (y1 - y0) / k;
        let was = null;
        for (let q = 0; q <= sides2; q += 1) {
          const t = q / sides2 * Math.PI * 2, cx = Math.cos(t), cz = Math.sin(t), row6 = [[r0, y0], [r1, y1]].map(([r, y]) => b.point(x + cx * r, foot + y, z + cz * r, cx * out, up, cz * out, colour, kind, luck2, -t * Math.max(r0, r1), y));
          if (was) {
            b.three(was[0], was[1], row6[1]);
            b.three(was[0], row6[1], row6[0]);
          }
          was = row6;
        }
      }
      return me;
    },
    /** A bar from one point to another, four-sided. */
    bar(from3, to, r, kind, colour) {
      const w = [from3, to].map(([a, y, d]) => {
        const [x, z] = at(a, d);
        return [x, foot + y, z];
      }), v = w[1].map((q, n3) => q - w[0][n3]), l = Math.hypot(...v) || 1, u = v.map((q) => q / l), side = Math.abs(u[1]) < 0.9 ? [u[2], 0, -u[0]] : [1, 0, 0], sl = Math.hypot(...side), p = side.map((q) => q / sl), o = [u[1] * p[2] - u[2] * p[1], u[2] * p[0] - u[0] * p[2], u[0] * p[1] - u[1] * p[0]], ends = [p, o, p.map((q) => -q), o.map((q) => -q)];
      for (let n3 = 0; n3 < 4; n3 += 1) {
        const f2 = ends[n3], g = ends[(n3 + 1) % 4], normal = f2.map((q, k) => (q + g[k]) * Math.SQRT1_2);
        plate(b, [w[0].map((q, k) => q + f2[k] * r), w[0].map((q, k) => q + g[k] * r), w[1].map((q, k) => q + g[k] * r), w[1].map((q, k) => q + f2[k] * r)], normal, colour, kind, [[0, 0], [r, 0], [r, l], [0, l]]);
      }
      return me;
    },
    /** What is laid on a wall: `side` 0 to 3, `out` from the middle; corners [across, up] in turn as one stands before it. */
    laid(side, out, corners, kind, colour) {
      const t = side * Math.PI / 2, p = corners.map(([u, y]) => {
        const [x, z] = at(Math.cos(t) * out + Math.sin(t) * u, Math.sin(t) * out - Math.cos(t) * u);
        return [x, foot + y, z];
      }), [ox, oz] = at(Math.cos(t), Math.sin(t));
      plate(b, p, [ox - X, 0, oz - Z], colour, kind, corners);
      return me;
    },
    round: /* @__PURE__ */ __name((h) => [[h, h], [-h, h], [-h, -h], [h, -h]].flatMap(([p, q]) => at(p, q)), "round")
  };
  return me;
}, "kit");
var STROKES = { I: [[0, 0]], V: [[0, -0.24], [0, 0.24]], X: [[-0.24, 0.24], [0.24, -0.24]] };
var WIDTH = { I: 0.24, V: 0.6, X: 0.62 };
var HOURS = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
var clock = /* @__PURE__ */ __name((k, out, y, r) => {
  const spin = /* @__PURE__ */ __name((a, u, v) => [Math.cos(a) * u + Math.sin(a) * v, y - Math.sin(a) * u + Math.cos(a) * v], "spin"), bar = /* @__PURE__ */ __name((side, over, a, u0, v0, u1, v1, w, kind, colour) => {
    const l = Math.hypot(u1 - u0, v1 - v0) || 1, nx = (v1 - v0) / l * w * 0.5, ny = -(u1 - u0) / l * w * 0.5;
    k.laid(side, out + over, [[u0 - nx, v0 - ny], [u0 + nx, v0 + ny], [u1 + nx, v1 + ny], [u1 - nx, v1 - ny]].map(([p, q]) => spin(a, p, q)), kind, colour);
  }, "bar"), disc = /* @__PURE__ */ __name((side, over, rr, colour, kind) => {
    for (let n3 = 0; n3 < 20; n3 += 1) {
      const [a, m, c] = [n3, n3 + 0.5, n3 + 1].map((q) => q * Math.PI / 10);
      k.laid(side, out + over, [spin(0, 0, 0), spin(a, 0, rr), spin(m, 0, rr), spin(c, 0, rr)], kind, colour);
    }
  }, "disc");
  const ring = /* @__PURE__ */ __name((side, over, rr, w, colour) => {
    for (let n3 = 0; n3 < 60; n3 += 1) {
      const a = n3 * Math.PI / 30, c = (n3 + 1) * Math.PI / 30;
      k.laid(side, out + over, [spin(a, 0, rr - w), spin(a, 0, rr), spin(c, 0, rr), spin(c, 0, rr - w)], MADE.plain, colour);
    }
  }, "ring");
  for (let side = 0; side < 4; side += 1) {
    disc(side, 0.02, r, GOLD, METAL);
    disc(side, 0.05, r * 0.955, BLUE, MADE.plain);
    disc(side, 0.08, r * 0.915, DIAL, MADE.dial);
    ring(side, 0.1, r * 0.775, r * 0.014, BLUE);
    ring(side, 0.1, r * 0.575, r * 0.014, BLUE);
    ring(side, 0.1, r * 0.3, r * 0.01, BLUE);
    for (let n3 = 0; n3 < 60; n3 += 1) bar(side, 0.1, n3 * Math.PI / 30, 0, r * (n3 % 5 ? 0.85 : 0.79), 0, r * 0.905, r * (n3 % 5 ? 0.012 : 0.03), MADE.plain, BLUE);
    for (let n3 = 0; n3 < 24; n3 += 1) bar(side, 0.095, n3 * Math.PI / 12, 0, r * 0.3, 0, r * 0.57, r * 7e-3, MADE.plain, BLUE);
    HOURS.forEach((text, n3) => {
      const tall = r * 0.165, all = [...text].reduce((sum, one2) => sum + WIDTH[one2], 0);
      let u = -all / 2;
      for (const one2 of text) {
        for (const [foot, top] of STROKES[one2]) bar(side, 0.1, n3 * Math.PI / 6, (u + WIDTH[one2] / 2 + foot) * tall, r * 0.675 - tall / 2, (u + WIDTH[one2] / 2 + top) * tall, r * 0.675 + tall / 2, r * 0.024, MADE.plain, BLUE);
        u += WIDTH[one2];
      }
    });
    bar(side, 0.14, (6 + 40 / 60) * Math.PI / 6, 0, -r * 0.13, 0, r * 0.5, r * 0.06, MADE.plain, BLUE);
    bar(side, 0.18, 40 * Math.PI / 30, 0, -r * 0.18, 0, r * 0.86, r * 0.035, MADE.plain, BLUE);
  }
}, "clock");
var elizabethTower = /* @__PURE__ */ __name((b, x, foot, z, full) => {
  const k = kit(b, x, foot, z, Math.atan2(1, 13.2)), S = MADE.stone;
  k.box(0, 0, 6, 6, -2, 49, MADE.gothic, SAND2);
  for (const a of [-6, 6]) for (const d of [-6, 6]) k.box(a, d, 0.85, 0.85, -2, 65, S, SAND2).lathe(a, d, [[65, 0.85], [66.2, 0.6], [70, 0.06]], S, SAND2, 8);
  if (full) for (let n3 = -4; n3 <= 4; n3 += 1) for (const f2 of [-1, 1]) k.box(n3 * 1.2, f2 * 6.05, 0.13, 0.2, 4, 48, S, SAND2).box(f2 * 6.05, n3 * 1.2, 0.2, 0.13, 4, 48, S, SAND2);
  for (let y = 6; y < 48; y += 8.2) k.box(0, 0, 6.35, 6.35, y, y + 0.42, S, WEATHERED);
  k.box(0, 0, 6.6, 6.6, 47.6, 48.6, S, WEATHERED).box(0, 0, 6.95, 6.95, 48.6, 50, S, SAND2).box(0, 0, 6.7, 6.7, 50, 62.2, S, SAND2).box(0, 0, 7.05, 7.05, 62.2, 63, S, GOLD);
  if (full) {
    for (const f2 of [-1, 1]) for (const e of [-1, 1]) {
      const y = e < 0 ? 51.5 : 60.8;
      k.box(e * 4.05, f2 * 6.75, 0.2, 0.14, 51.6, 60.9, METAL, GOLD).box(f2 * 6.75, e * 4.05, 0.14, 0.2, 51.6, 60.9, METAL, GOLD).box(0, f2 * 6.75, 4.25, 0.14, y, y + 0.35, METAL, GOLD).box(f2 * 6.75, 0, 0.14, 4.25, y, y + 0.35, METAL, GOLD);
    }
    clock(k, 6.7, 56.2, 3.75);
  } else for (let side = 0; side < 4; side += 1) k.laid(side, 6.8, [[-3.6, 52.6], [3.6, 52.6], [3.6, 59.8], [-3.6, 59.8]], 14, DIAL);
  k.box(0, 0, 5.6, 5.6, 63, 67.4, 14, DARK2);
  for (let n3 = -5; n3 <= 5; n3 += full ? 1 : 2) for (const f2 of [-1, 1]) k.box(n3 * 1.18, f2 * 6.1, 0.2, 0.3, 63, 67, S, SAND2).box(f2 * 6.1, n3 * 1.18, 0.3, 0.2, 63, 67, S, SAND2);
  k.box(0, 0, 6.8, 6.8, 67, 67.9, S, GOLD).lean(6.6, 67.9, 3.5, 77.5, MADE.slate, IRON);
  if (full) for (const y of [70, 73]) for (const n3 of [-1, 0, 1]) for (const f2 of [-1, 1]) {
    const h = 6.6 - (y - 67.9) / 9.6 * 3.1;
    k.box(n3 * 2.1, f2 * (h - 0.25), 0.42, 0.45, y, y + 1.3, METAL, GOLD).box(f2 * (h - 0.25), n3 * 2.1, 0.45, 0.42, y, y + 1.3, METAL, GOLD);
  }
  k.box(0, 0, 3.75, 3.75, 77.3, 77.9, S, GOLD).box(0, 0, 2.7, 2.7, 77.9, 82, 14, DARK2);
  for (let n3 = -3; n3 <= 3; n3 += full ? 1 : 2) for (const f2 of [-1, 1]) k.box(n3 * 1.02, f2 * 3.1, 0.15, 0.2, 77.9, 81.8, S, GOLD).box(f2 * 3.1, n3 * 1.02, 0.2, 0.15, 77.9, 81.8, S, GOLD);
  k.box(0, 0, 3.6, 3.6, 81.8, 82.4, S, GOLD).lean(3.4, 82.4, 0.25, 93, MADE.slate, IRON).lathe(0, 0, [[92.6, 0.3], [93.4, 0.5], [94, 0.2], [96.3, 0.05]], METAL, GOLD, 10);
  return k.round(6.9);
}, "elizabethTower");
var shard = /* @__PURE__ */ __name((b, x, foot, z) => {
  const k = kit(b, x, foot, z, 0.5), glass = lin2("#7f96a1");
  for (let n3 = 0; n3 < 24; n3 += 1) {
    const y = n3 * 12.6, h = (33 - n3 * 1.22) * Math.SQRT1_2;
    k.box(0, 0, h, h, n3 ? y : -3, y + 12.6, MADE.glass, glass, 0.31);
  }
  k.bar([-2, 300, 0], [-0.5, 309.6, 0], 0.7, METAL, STEEL).bar([2, 300, 1], [1, 305, 0.5], 0.7, METAL, STEEL);
  return k.round(23);
}, "shard");
var gherkin = /* @__PURE__ */ __name((b, x, foot, z) => {
  const k = kit(b, x, foot, z, 0), rows = Array.from({ length: 19 }, (_, n3) => {
    const t = n3 / 18;
    return [t * 180, 28.5 * Math.sin(Math.PI * (0.31 + 0.69 * t)) ** 0.72 + 0.01];
  });
  k.lathe(0, 0, [[-3, rows[0][1]], ...rows], MADE.glass, lin2("#4d666c"), 36, 0.4);
  return Array.from({ length: 12 }, (_, n3) => [x + Math.cos(n3 * Math.PI / 6) * 23, z + Math.sin(n3 * Math.PI / 6) * 23]).flat();
}, "gherkin");
var eye = /* @__PURE__ */ __name((b, x, foot, z, full) => {
  const k = kit(b, x, foot, z, -1.446), R = 60, MID = 73, spot2 = /* @__PURE__ */ __name((a, r, d) => [Math.cos(a) * r, MID + Math.sin(a) * r, d], "spot"), N3 = full ? 64 : 32;
  for (let n3 = 0; n3 < N3; n3 += 1) {
    const a = n3 / N3 * Math.PI * 2, c = (n3 + 1) / N3 * Math.PI * 2;
    for (const d of [-1.4, 1.4]) k.bar(spot2(a, R, d), spot2(c, R, d), 0.38, METAL, STEEL);
    k.bar(spot2(a, R - 3, 0), spot2(c, R - 3, 0), 0.32, METAL, STEEL);
    if (full) k.bar(spot2(a, R, -1.4), spot2(c, R - 3, 0), 0.14, METAL, STEEL).bar(spot2(a, R, 1.4), spot2(c, R - 3, 0), 0.14, METAL, STEEL).bar(spot2(a, R, -1.4), spot2(a, R, 1.4), 0.16, METAL, STEEL);
    k.bar(spot2(a, 1.6, n3 % 2 ? 5 : -5), spot2(a, R - 3, 0), 0.055, METAL, STEEL);
  }
  for (let n3 = 0; n3 < 32; n3 += 1) {
    const a = n3 / 32 * Math.PI * 2, [p, y] = spot2(a, R + 2.6, 0);
    k.lathe(p, 0, [[y - 1.9, 0.2], [y - 1.5, 1.3], [y - 0.6, 1.9], [y + 0.6, 1.9], [y + 1.5, 1.3], [y + 1.9, 0.2]], MADE.glass, lin2("#9fb2ba"), full ? 12 : 6, 0.3);
  }
  k.bar([0, MID, -7], [0, MID, 9], 1.7, METAL, STEEL);
  for (const s of [-1, 1]) k.bar([s * 11, 0, 26], [s * 0.8, MID, 8.5], 1.25, METAL, STEEL);
  return k.round(6);
}, "eye");
var eiffelTower = /* @__PURE__ */ __name((b, x, foot, z, full) => {
  const k = kit(b, x, foot, z, Math.PI / 4), I = MADE.iron, C = lin2("#7a624a"), D2 = lin2("#5f4b39"), S = MADE.stone, mix11 = /* @__PURE__ */ __name((rows, y) => {
    let n3 = 1;
    while (n3 < rows.length - 1 && rows[n3][0] < y) n3 += 1;
    const [y0, a, c] = rows[n3 - 1], [y1, d, e] = rows[n3], t = (y - y0) / (y1 - y0);
    return [a + (d - a) * t, c + (e - c) * t];
  }, "mix");
  const LEG = [[0, 62.5, 37.5], [15, 54.4, 31.6], [30, 47.2, 26.4], [45, 40.6, 21.8], [57.6, 35.4, 18.4], [75, 29.6, 14.8], [95, 24.2, 11.4], [115.7, 19.6, 8.6]], UP = [[115.7, 18.4, 8], [135, 15.4, 5.4], [155, 12.9, 3], [175, 11, 1], [195, 9.4, 0.2], [235, 7, 0.1], [276, 5.1, 0]], step2 = full ? 7.2 : 14.4, thick = full ? 0.62 : 0.85, thin = full ? 0.26 : 0.5;
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    const at = /* @__PURE__ */ __name((y, n3) => {
      const [o, i] = mix11(LEG, y), [u, v] = [[o, o], [i, o], [i, i], [o, i]][n3];
      return [u * s, y, v * t];
    }, "at");
    for (const [u, v] of [[60.5, 60.5], [39.5, 60.5], [39.5, 39.5], [60.5, 39.5]]) k.box(u * s, v * t, 3.6, 3.6, -2, 3.4, S, PALE2);
    for (let y = 1; y < 115; y += step2) {
      const top = Math.min(115.7, y + step2);
      for (let n3 = 0; n3 < 4; n3 += 1) {
        const m = (n3 + 1) % 4;
        k.bar(at(y, n3), at(top, n3), thick, I, C).bar(at(y, n3), at(top, m), thin, I, C).bar(at(y, m), at(top, n3), thin, I, C).bar(at(top, n3), at(top, m), thin, I, D2);
      }
    }
  }
  for (let y = 115.7; y < 275; y += step2 * 1.12) {
    const top = Math.min(276, y + step2 * 1.12), [o0, i0] = mix11(UP, y), [o1, i1] = mix11(UP, top);
    for (const s of [-1, 1]) for (const t of [-1, 1]) {
      k.bar([o0 * s, y, o0 * t], [o1 * s, top, o1 * t], thick * 0.9, I, C);
      if (i0 > 0.5) k.bar([i0 * s, y, o0 * t], [i1 * s, top, o1 * t], thin * 1.3, I, C).bar([o0 * s, y, i0 * t], [o1 * s, top, i1 * t], thin * 1.3, I, C);
    }
    for (const s of [-1, 1]) for (const [p, q] of [[(u, v, w) => [u, v, w], 1], [(u, v, w) => [w, v, u], 1]]) k.bar(p(-o0 * q, y, o0 * s), p(o1, top, o1 * s), thin, I, C).bar(p(o0, y, o0 * s), p(-o1, top, o1 * s), thin, I, C).bar(p(-o1, top, o1 * s), p(o1, top, o1 * s), thin, I, D2);
  }
  const floor = /* @__PURE__ */ __name((y, h, w, high) => {
    for (const f2 of [-1, 1]) k.box(0, f2 * (h - w / 2), h, w / 2, y, y + high, I, C).box(f2 * (h - w / 2), 0, w / 2, h - w, y, y + high, I, C);
    for (const f2 of [-1, 1]) k.box(0, f2 * h, h + 0.7, 0.35, y + high, y + high + 1.2, I, D2).box(f2 * h, 0, 0.35, h + 0.7, y + high, y + high + 1.2, I, D2);
    if (full) for (let u = -h + 1.5; u < h; u += 2.4) for (const f2 of [-1, 1]) k.box(u, f2 * (h + 0.12), 0.2, 0.2, y - 1.6, y + high, I, D2).box(f2 * (h + 0.12), u, 0.2, 0.2, y - 1.6, y + high, I, D2);
  }, "floor");
  floor(55.6, 36.2, 14, 4.2);
  floor(113.6, 20.6, 9, 3.6);
  k.box(0, 0, 14, 0.1, 58, 58.2, I, D2).box(0, 0, 8.4, 8.4, 274.5, 279.5, I, C).box(0, 0, 9, 9, 279.5, 280.3, I, D2).box(0, 0, 5.2, 5.2, 280.3, 287, I, C).lathe(0, 0, [[287, 4.6], [290, 3.8], [293, 2], [296, 1.4], [301, 1.2]], I, C, 12).bar([0, 300, 0], [0, 330, 0], 0.55, I, D2);
  const N3 = full ? 28 : 14;
  for (const f2 of [-1, 1]) for (const turned of [false, true]) {
    const p = /* @__PURE__ */ __name((a, r) => {
      const u = Math.cos(a) * r, y = 13 + Math.sin(a) * r * 0.99, d = f2 * (mix11(LEG, Math.max(0, y))[0] - 0.8);
      return turned ? [d, y, u] : [u, y, d];
    }, "p");
    for (let n3 = 0; n3 < N3; n3 += 1) {
      const a = 0.05 + n3 / N3 * (Math.PI - 0.1), c = 0.05 + (n3 + 1) / N3 * (Math.PI - 0.1);
      k.bar(p(a, 37), p(c, 37), 0.5, I, C).bar(p(a, 41), p(c, 41), 0.42, I, C).bar(p(a, 37), p(c, 41), 0.2, I, D2).bar(p(a, 41), p(a, 37), 0.2, I, D2);
    }
  }
  return [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([s, t]) => [[64, 64], [36, 64], [36, 36], [64, 36]].flatMap(([u, v]) => k.at(u * s, v * t)));
}, "eiffelTower");
var LANDMARKS = Object.freeze([
  { name: "Elizabeth Tower", at: [-0.12458, 51.500695], clears: 8.6, high: 96, build: elizabethTower },
  { name: "The Shard", at: [-0.0865, 51.5045], clears: 31, high: 300, build: shard },
  { name: "30 St Mary Axe", at: [-0.0803, 51.5145], clears: 27, high: 180, build: gherkin },
  { name: "London Eye", at: [-0.11968, 51.50334], clears: 0, along: { half: 72, wide: 36, turn: -1.446, over: 5 }, high: 135, build: eye },
  { name: "Eiffel Tower", at: [2.2945, 48.85826], clears: 78, high: 300, build: eiffelTower }
]);
var POINTED = Object.freeze([{ name: "Palace of Westminster", in: [-0.12625, 51.4975, -0.1222, 51.50085], as: SAND2 }, { name: "Westminster Abbey", in: [-0.129, 51.49875, -0.12625, 51.50015], as: PALE2 }]);
var RAD6 = Math.PI / 180;
var spotOf3 = /* @__PURE__ */ __name(([lng, lat]) => {
  const c = Math.cos(lat * RAD6);
  return onNet(Math.sin(lng * RAD6) * c, Math.sin(lat * RAD6), Math.cos(lng * RAD6) * c);
}, "spotOf");
var marksIn = /* @__PURE__ */ __name((piece, i, j, wide2) => {
  const found = [];
  for (const { at, clears, along, build, high } of LANDMARKS) {
    const [a, b] = spotOf3(at), x = (a - i) * wide2, z = (b - j) * wide2;
    if (x < -100 || z < -100 || x > wide2 + 100 || z > wide2 + 100) continue;
    if (x >= 0 && z >= 0 && x < wide2 && z < wide2) found.push({ x, z, build, high });
    piece.houses = piece.houses.filter(({ rings, low, high: tall }) => {
      const [mx, mz] = middleOf3(rings[0]), dx = mx - x, dz = mz - z;
      if (Math.hypot(dx, dz) < clears) return false;
      if (!along) return true;
      const c = Math.cos(along.turn), s = Math.sin(along.turn);
      return !(Math.abs(dx * c + dz * s) < along.half && Math.abs(-dx * s + dz * c) < along.wide && low > along.over && tall > along.over + 1);
    });
  }
  for (const { in: [west, south, east, north], as } of POINTED) {
    const [a, b] = spotOf3([west, north]), [c, d] = spotOf3([east, south]);
    if (c < i || a > i + 1 || d < j || b > j + 1) continue;
    for (const one2 of piece.houses) {
      const [mx, mz] = middleOf3(one2.rings[0]), u = i + mx / wide2, v = j + mz / wide2;
      if (u > a && u < c && v > b && v < d) one2.as = as;
    }
  }
  return found;
}, "marksIn");

// src/Game/Space/streets/make.js
var isTown = /* @__PURE__ */ __name((name) => name.startsWith("town/"), "isTown");
var FINE = 1024;
var WIDE2 = 256;
var clamp15 = /* @__PURE__ */ __name((v, low, high) => v < low ? low : v > high ? high : v, "clamp");
var whole2 = new Float32Array(1);
var bits = new Uint32Array(whole2.buffer);
var half = /* @__PURE__ */ __name((v) => {
  whole2[0] = v;
  const b = bits[0], s = b >>> 16 & 32768, e = (b >>> 23 & 255) - 112;
  if (e <= 0) return s;
  return e > 30 ? s | 31743 : s | e << 10 | b >>> 13 & 1023;
}, "half");
var floorOf = /* @__PURE__ */ __name((piece, wide2, n3 = FINE) => {
  const { data } = roadsIn(piece.roads.filter(({ bridge, kind }) => !bridge && kind !== "path" && kind !== "service"), n3, wide2), small = roadsIn(piece.roads.filter(({ bridge, kind }) => !bridge && (kind === "path" || kind === "service")), n3, wide2, 8), lines = new Uint16Array(data.length);
  for (let o = 0; o < data.length; o += 1) lines[o] = half(data[o]);
  const green = edges(piece.greens.filter(({ field }) => !field).map(({ rings }) => rings), n3, wide2, 8), soft4 = new Uint8Array(n3 * n3 * 4), k = n3 / wide2, near = new Float32Array(n3 * n3).fill(16);
  for (const [x, z, r] of crossings(piece.roads)) {
    const all = r + 17;
    for (let j = Math.max(0, Math.floor((z - all) * k)); j <= Math.min(n3 - 1, (z + all) * k); j += 1) for (let i = Math.max(0, Math.floor((x - all) * k)); i <= Math.min(n3 - 1, (x + all) * k); i += 1) {
      const d = Math.hypot((i + 0.5) / k - x, (j + 0.5) / k - z) - r;
      if (d < near[j * n3 + i]) near[j * n3 + i] = d;
    }
  }
  const m = 256, step2 = n3 / m, hard = filled(piece.houses.map(({ rings }) => rings), m, wide2), built = softened(hard, m, 3);
  for (let j = 0; j < n3; j += 1) for (let i = 0; i < n3; i += 1) {
    const o = j * n3 + i, b = built[Math.floor(j / step2) * m + Math.floor(i / step2)];
    soft4[o * 4] = clamp15(128 + green[o] * 15.9, 0, 255);
    soft4[o * 4 + 1] = clamp15(128 + small.edge[o] * 15.9, 0, 255);
    soft4[o * 4 + 2] = clamp15(128 + near[o] * 7.9, 0, 255);
    soft4[o * 4 + 3] = clamp15(b * 5 * 255, 0, 255);
  }
  return { n: n3, lines, soft: soft4 };
}, "floorOf");
var ROAD = [0.105, 0.105, 0.108];
var PAVED = [0.2, 0.19, 0.172];
var LAWN = [0.075, 0.105, 0.036];
var WOOD2 = [0.034, 0.05, 0.018];
var RAIL = [0.13, 0.115, 0.1];
var RIVER = [0.047, 0.05, 0.034];
var TREES = [0.05, 0.07, 0.026];
var aboveOf = /* @__PURE__ */ __name((piece, wide2) => {
  const n3 = WIDE2, m = n3 * 2, cell = new Uint8Array(m * m), roofs = [[0, 0, 0]];
  filled(piece.greens.filter(({ wood, field }) => !wood && !field).map(({ rings }) => rings), m, wide2, cell, 1);
  filled(piece.greens.filter(({ wood }) => wood).map(({ rings }) => rings), m, wide2, cell, 2);
  filled(piece.waters.filter(({ sea }) => !sea).map(({ rings }) => rings), m, wide2, cell, 5);
  const { data, edge } = roadsIn(piece.roads.filter(({ bridge, kind }) => !bridge && kind !== "path"), m, wide2, 4);
  for (let o = 0; o < cell.length; o += 1) if (edge[o] < 0) cell[o] = KINDS3[data[o * 4 + 3] & 15] === "rail" ? 4 : 3;
  const tops = new Uint16Array(m * m);
  for (const one2 of piece.houses) {
    if (roofs.length > 65e3) break;
    const its2 = madeOf(one2);
    roofs.push(its2.lead.map((v) => v / 255));
    filled([one2.rings], m, wide2, tops, roofs.length - 1);
  }
  const hard = new Float32Array(m * m);
  for (let o = 0; o < hard.length; o += 1) hard[o] = tops[o] || cell[o] === 3 ? 1 : 0;
  const town = softened(hard, m, 8), out = new Uint8Array(n3 * n3 * 4), sum = [0, 0, 0];
  for (let j = 0; j < n3; j += 1) for (let i = 0; i < n3; i += 1) {
    sum[0] = sum[1] = sum[2] = 0;
    let much = 0;
    for (let k = 0; k < 4; k += 1) {
      const o2 = (j * 2 + (k >> 1)) * m + i * 2 + (k & 1), kind = cell[o2], luck2 = (Math.imul(o2, 2654435761) >>> 16 & 255) / 255, c = tops[o2] ? roofs[tops[o2]] : kind === 5 ? RIVER : kind === 4 ? RAIL : kind === 3 ? ROAD : kind === 2 ? WOOD2 : kind === 1 ? luck2 < 0.2 ? TREES : LAWN : luck2 < 0.22 ? TREES : PAVED;
      for (let q = 0; q < 3; q += 1) sum[q] += c[q];
      much += town[o2] > 0 ? Math.min(1, town[o2] * 5) : 0;
      if (kind === 1 || kind === 2 || kind === 4 || kind === 5) much += 1 - Math.min(1, town[o2] * 5);
    }
    const o = (j * n3 + i) * 4;
    for (let q = 0; q < 3; q += 1) out[o + q] = 255 * Math.sqrt(sum[q] / 4);
    out[o + 3] = 255 * Math.min(1, much / 4);
  }
  return out;
}, "aboveOf");
var makeTown = /* @__PURE__ */ __name(async (name, { lying, heights: heights2 }) => {
  const [, a, b, how] = name.split("/"), i = Number(a), j = Number(b), { radius } = heights2, wide2 = wideOf(j, radius), p = [0, 0, 0], places = [];
  for (let y = -1; y <= 1; y += 1) for (let x = -1; x <= 1; x += 1) {
    offNet(i + 0.5 + x * 0.56, j + 0.5 + y * 0.56, p);
    places.push(...p);
  }
  await heights2.ready(places, 30);
  const piece = await lying.read(i, j), at = /* @__PURE__ */ __name((x, z) => {
    offNet(i + x / wide2, j + z / wide2, p);
    return heights2.at(p[0], p[1], p[2], 1.3);
  }, "at"), ground = /* @__PURE__ */ __name((x, z) => at(x, z).high, "ground"), full = how === "near", marks = marksIn(piece, i, j, wide2);
  kinIn(piece.houses);
  const decks = decksOf(piece, at), by = 768, { edge } = roadsIn(piece.roads.filter(({ bridge }) => !bridge), by, wide2, 3), kerb = /* @__PURE__ */ __name((x, z) => edge[Math.min(by - 1, Math.max(0, Math.floor(z / wide2 * by))) * by + Math.min(by - 1, Math.max(0, Math.floor(x / wide2 * by)))], "kerb"), trees = treesOf(piece, wide2, ground, kerb), { shape, plans, fronts } = housesOf(piece, { i, j, wide: wide2, radius, full, ground, marks, trees: full ? null : trees }), lent = lentBy(shape), out = { name, i, j, near: full, wide: wide2, radius, shape, lying: lying.kept(i, j) || null, houses: piece.houses.length, empty: !piece.houses.length && !piece.roads.length };
  if (full) {
    out.floor = floorOf(piece, wide2);
    out.plans = plans;
    out.trees = trees;
    out.fronts = fronts;
    out.standing = standingOf(piece, { i, j, wide: wide2, ground, kerb });
    out.ways = waysOf(piece, wide2, ground, decks);
    out.footing = footingOf(decks);
    lent.push(out.footing.buffer);
    lent.push(fronts.buffer, out.standing.buffer, out.ways.points.buffer, out.ways.starts.buffer, out.ways.kinds.buffer, out.floor.lines.buffer, out.floor.soft.buffer, plans.rings.buffer, plans.starts.buffer, plans.tops.buffer, plans.feet.buffer, trees.buffer);
  } else {
    out.above = aboveOf(piece, wide2);
    lent.push(out.above.buffer);
  }
  const works = { i, j, wide: wide2, radius, at, decks };
  for (const [key, made] of [["quays", quaysOf(piece, works)], ["bridges", bridgesOf(piece, works)]]) if (made) {
    out[key] = made;
    lent.push(...lentBy(made));
  }
  if (out.lying) out.lying = { town: out.lying.town.slice(), shore: out.lying.shore?.slice() || null, level: out.lying.level?.slice() || null };
  return { out, lent };
}, "makeTown");

// src/Game/Space/open/worker.js
var heights = null;
var begun = null;
var done = /* @__PURE__ */ __name((work) => {
  let now;
  do
    now = work.next();
  while (!now.done);
  return now.value;
}, "done");
self.onmessage = async ({ data }) => {
  if (data.world) {
    const { towns, ...world } = data.world;
    heights = groundOfWorld({ ...world, towns: towns.map((one2) => done(townOn(one2))) });
    begun = heights.begin?.();
    return;
  }
  if (isTown(data.name)) {
    const [, i, j] = data.name.split("/");
    try {
      await begun;
      const { out, lent: lent2 } = await makeTown(data.name, { lying: heights.lying, heights });
      self.postMessage(out, lent2);
    } catch {
      self.postMessage({ name: data.name, i: Number(i), j: Number(j), failed: true });
    }
    return;
  }
  if (heights.ready) {
    await begun;
    const { places, step: step2 } = pointsIn(data.name, heights.radius);
    await heights.ready(places, step2);
  }
  const piece = makePiece(heights, data.name), lent = [piece.position, piece.normal, piece.hue, piece.spot, piece.low, piece.dry, piece.patch];
  if (piece.water) lent.push(piece.water.position, piece.water.over);
  self.postMessage(piece, lent.map((one2) => one2.buffer));
};
/*! Open Historia — the named places a base can stand at on the Moon or Mars © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the world of glass © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the red world with the blue seas © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the world of rose salt lakes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the world of hot springs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the reef world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the shape of the galaxy: its arms, its 480 regions and the great places in it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — how high the ground of a made-up world is © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — which worlds round other stars are exotic © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the stars like no other © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the stars he can pick in every region of the galaxy © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — Nova Prime, as it is © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the forty near stars, and the worlds round them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the places he can go in space, and what is needed to get there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the planets as globes, drawn in sums © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — how the clouds of a giant with a picture of its own move © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the maps a world turning green is drawn from © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — a moon of sulphur, and the lakes of lava sunk into it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — a sea that is drying up: brine, salt, and what stands in it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — a line of a drawing program put in the place of another © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — a shore of black rock that the sea has cut flat © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — a tableland of flat layers of rock, and the canyons cut down through it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the plots of a colony © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the sea of giant lilies © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the world of living light © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the frozen world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the machine world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the molten world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the home world of the Kessari © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the home worlds of the young peoples whose ground is their own © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the home of the Ordin © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the home of the Ouranth © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the home world of the Hurn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the sulphur moon © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the swamp planet © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the home world of the Velune © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — one theme for each living world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — what lies beside a colony: ice, a crater, a canyon, a mountain, a shore, or open land © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the land round a colony, in sums © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the houses outside the round city's wall © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — seas of sand, and the hard pale ground between their dunes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — a still lake with a level shore, and quiet hills round it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — a world's ground in square pieces, each cut into four where he is near © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the shell round a star that nobody finished, to stand on © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — a drowned land: steps of still water with hummocks between © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — a frozen sea: plates of ice, the cracks between them and the walls where they press together © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — a land of hot springs: pools in steps of pale stone © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — hills cut into steps from top to bottom, with still water standing on them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — ice that is wound like a shell © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — how high the ground of a whole world is, anywhere on it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the measured ground of a real world: its heights, its waters and its colours © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the great seas of sand on the Earth, and the dunes in them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the streets, houses and waters of the real Earth, a piece of the map at a time © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — which cities of the real Earth have streets to walk in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — how the ground lies where a town stands on it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — how his space port on the Earth is laid out © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the land round a space port on the Earth: only that, and nothing of the rest of the Earth © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — how high the ground of a measured world is, anywhere on it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — how the homes of the thirty young peoples are drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — how the exotic worlds round other stars look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — how the world of glass is drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the many looks of worlds round other stars © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the colours of a made-up world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the shores of Nova Prime, in sums © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the colours of each world's ground © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — which districts are under glass, and which are dug © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — how a plot of homes lies on a world that has grown green: a few white houses round a stream, among trees © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the blue glass towers in the middle of a grown city, and where they stand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — which house stands where on a plot of homes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the city as somebody walks through it, laid out from its plots © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the shapes a city is built from, at the size somebody walks through it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — what stands in the way of somebody walking through a city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the land a city stands on, set into the ground of its world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the bridges of the real Earth © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — what is different in the streets from country to country © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — what is written down of a town's streets for those who dress them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the houses of the real Earth, built from their outlines on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — the walls a town has along its rivers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — where the trees of a real town stand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — buildings everybody knows, which the map has only as plain blocks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — makes one piece of a town: its houses, and the picture its streets are drawn by © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
/*! Open Historia — makes the pieces of a world's ground beside the picture, so that it never waits © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
