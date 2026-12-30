/*! Open Historia — the places to come down on every world, and what each is good for © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Several on every world with solid ground, and always the same ones: { id, name, good, near, named, lng, lat }. They are the middles of its
// lands wherever a world has no map of them cut beforehand: ask lands.js, and not this. The Moon's are the game's own named sites (spaceSites.js), each good for what is
// known of it: ice at the poles, light that hardly ever goes at the rims of the south pole. The Sun's other worlds have places that are really there too, of the
// giants on the moon he lands on. A world round another star is looked over for them (madeGround.js). Pure.
import { GLASS, GLASS_LANDS } from "./glassWorld.js";
import { SPACE_SITES } from "../../spaceSites.js";
import { placeAt } from "../places.js";
import { LAND_DIALS } from "./dials.js";
import { sameDice } from "./galaxyShape.js";
import { HOME_LANDINGS } from "./homeLandings.js";
import { LILY_COAST, LILY_SEA } from "./lilyWorld.js";
import { madeGround, seaLevel, seedOf } from "./madeGround.js";
import { NOVA } from "./novaWorld.js";
import { SPRINGS, SPRINGS_LANDS } from "./springsWorld.js";
import { BASALT, BASALT_LANDS } from "./basaltWorld.js";
import { ROSE, ROSE_LANDS } from "./roseWorld.js";
import { SULPHUR, SULPHUR_LANDS } from "./sulphurMoon.js";
import { REEF, REEF_SHORE } from "./reefWorld.js";

// `what`: the district that does a quarter more there.
export const GOODS = Object.freeze({
  ice: Object.freeze({ name: "Ice", what: "water", says: "ice in the ground" }),
  cloud: Object.freeze({ name: "Water from the clouds", what: "water", says: "water to be had from the clouds" }),
  metal: Object.freeze({ name: "Metal", what: "mine", says: "metal in the ground" }),
  sun: Object.freeze({ name: "Sun", what: "power", says: "the strongest sun" }),
  flat: Object.freeze({ name: "Flat land", what: "farm", says: "flat land" }),
  view: Object.freeze({ name: "A view", what: "park", says: "a view" }),
});
export const NEAR = Object.freeze(["ice", "crater", "canyon", "mountain", "shore", "plain"]);

// --- Real places ---------------------------------------------------------------------------------------------------------------------------------
// (What is beside each is asked of the Moon's only: Mars has lands of its own, and these are where older colonies stand in them.)
const KNOWN = Object.freeze({
  "Shackleton Crater": ["ice", "crater"], "Malapert Massif": ["sun", "mountain"], "de Gerlache Rim": ["sun", "crater"], "South Pole-Aitken Basin": ["metal", "crater"], "Peary Crater": ["ice", "crater"], "Tranquility Base": ["flat", "plain"], "Mare Imbrium": ["flat", "plain"], "Mare Serenitatis": ["flat", "plain"], "Mare Crisium": ["flat", "plain"], "Oceanus Procellarum": ["metal", "plain"], "Copernicus Crater": ["view", "crater"], "Tycho Crater": ["view", "crater"], "Aristarchus Plateau": ["metal", "canyon"], "Marius Hills": ["view", "mountain"],
  "Jezero Crater": ["flat"], "Gale Crater": ["view"], "Olympus Mons": ["view"], "Arsia Mons": ["view"], "Valles Marineris": ["view"], "Hellas Planitia": ["flat"], "Utopia Planitia": ["ice"], "Arcadia Planitia": ["ice"], "Elysium Planitia": ["sun"], "Meridiani Planum": ["metal"], "Gusev Crater": ["metal"], "Acidalia Planitia": ["flat"], "Chryse Planitia": ["flat"], "Korolev Crater": ["ice"],
});
// [name, east, north, good, near], the first where a ship comes down that was told no more than the world. The names are
// real ones. Where most of them are was looked up, and the rest is only near enough for a map. Of Venus it is what lies under a city in the clouds; of Nova Prime they are made up, on its own map.
const PLACED = Object.freeze({
  [GLASS]: GLASS_LANDS,
  [SPRINGS]: SPRINGS_LANDS,
  [SULPHUR]: SULPHUR_LANDS,
  [ROSE]: ROSE_LANDS,
  [BASALT]: BASALT_LANDS,
  mercury: [["Prokofiev", 63.7, 86, "ice", "crater"], ["Caloris", 162, 31.7, "metal", "plain"], ["Suisei", -147.8, 60.9, "flat", "plain"], ["Borealis", 32.6, 64, "flat", "ice"], ["Kuiper", -31.2, -11.3, "sun", "crater"], ["Beagle", 100.8, -3.2, "sun", "canyon"], ["Discovery", -37.2, -54.7, "view", "canyon"], ["Rembrandt", 87.8, -32.9, "metal", "crater"], ["Beethoven", -123.9, -20.8, "sun", "crater"], ["Tolstoj", -163.5, -16.3, "flat", "crater"], ["Raditladi", 119, 27, "view", "mountain"], ["Rachmaninoff", 57.6, 27.6, "metal", "crater"], ["Debussy", 12.5, -33.9, "view", "crater"], ["Vivaldi", -85.9, 13.8, "flat", "crater"], ["Chao Meng-Fu", -132, -86, "ice", "ice"]],
  venus: [["Aphrodite", 104.8, -5.8, "sun", "mountain"], ["Ishtar", 3.3, 67, "view", "mountain"], ["Atla", -159.9, 9.2, "metal", "mountain"], ["Beta", -77.2, 25.3, "metal", "mountain"], ["Phoebe", -77.2, -6, "view", "canyon"], ["Themis", -75.8, -37.4, "sun", "mountain"], ["Eistla", 21.5, 10.5, "sun", "mountain"], ["Alpha", 1.3, -25.5, "cloud", "mountain"], ["Lada", 20, -60, "metal", "canyon"], ["Guinevere", -35, 21.9, "flat", "plain"], ["Niobe", 112.3, 21, "flat", "plain"], ["Atalanta", 165.8, 45.6, "flat", "plain"], ["Aino", 94.5, -40.5, "cloud", "plain"], ["Kawelu", -113.5, 32.8, "view", "canyon"], ["Helen", -96.1, -60, "cloud", "plain"]],
  ceres: [["Occator", -120.7, 19.8, "metal", "crater"], ["Ahuna", -43.8, -10.5, "view", "mountain"], ["Juling", 168.5, -35.9, "ice", "ice"], ["Kerwan", 124, -10.8, "flat", "plain"], ["Haulani", 10.8, 5.8, "sun", "crater"]],
  jupiter: [["Valhalla", -56, 14.7, "flat", "crater"], ["Asgard", -139.9, 32.2, "metal", "crater"], ["Lofn", -22.3, -56.5, "ice", "ice"], ["Heimdall", 3, -63.5, "sun", "crater"], ["Gipul", -48.2, 68.5, "view", "canyon"], ["Bran", 152.2, -24.3, "metal", "crater"]],
  saturn: [["Shangri-La", -165, -10, "flat", "plain"], ["Kraken", 50, 60, "view", "shore"], ["Xanadu", -100, -15, "metal", "mountain"], ["Doom Mountain", -40.4, -14.7, "sun", "mountain"], ["Selk", 161, 7, "ice", "crater"], ["Ontario", 177, -72, "flat", "shore"]],
  uranus: [["Messina", -25, -33.3, "view", "canyon"], ["Gertrude", -72.9, -15.8, "ice", "crater"], ["Ursula", 45.2, -12.4, "flat", "crater"], ["Calphurnia", -68.6, -42.4, "sun", "crater"], ["The unseen north", 150, 45, "metal", "ice"]],
  neptune: [["Leviathan", 28.5, 17, "sun", "mountain"], ["Cipango", 60, 2, "metal", "plain"], ["Bubembe", -25, 18, "ice", "canyon"], ["Uhlanga", -3, -37, "view", "ice"], ["The unseen side", -160, 10, "flat", "plain"]],
  // (Turned so that its heart is where its picture has it.)
  pluto: [["Sputnik", 0, 14, "flat", "ice"], ["Wright", -5, -40, "view", "mountain"], ["Burney", -55, 48, "metal", "crater"], ["Belton", -75, -8, "metal", "plain"], ["Tartarus", 70, 8, "ice", "mountain"], ["The far side", 170, 0, "sun", "plain"]],
  // (One of a kind, so it has as many as such a world may: each on dry ground of its own map.)
  [NOVA]: [["The warm coast", -29, -39, "flat", "shore"], ["The west shore", -71, -42, "view", "shore"], ["The iron hills", -62, -52, "metal", "mountain"], ["The green valley", -42, -48, "view", "canyon"], ["The red cliffs", -52, -28, "sun", "canyon"], ["The land bridge", -5, -43, "flat", "shore"], ["The morning cape", -42, 32, "sun", "shore"], ["The river lands", -72, 38, "flat", "plain"], ["The white peak", -50, 50, "ice", "mountain"], ["The north woods", -76, 54, "flat", "plain"],
    ["The scattered islands", -118, 50, "view", "shore"], ["The twin islands", -116, 28, "sun", "shore"], ["The high lakes", 58, 31, "ice", "mountain"], ["The long coast", 82, -12, "sun", "shore"], ["The great forest", 50, -57, "flat", "plain"], ["The roof of the world", 57, -40, "ice", "mountain"], ["The long ridge", 58, -12, "metal", "mountain"], ["The sunset cape", 36, 15, "sun", "shore"], ["The wide plain", 85, 50, "flat", "plain"], ["The copper hills", 98, 33, "metal", "mountain"],
    ["The cold coast", 122, 55, "view", "shore"], ["The long arm", 127, 36, "sun", "shore"], ["The thousand bays", 62, 12, "flat", "shore"], ["The southern arm", 95, -36, "view", "shore"], ["The low hills", 22, -42, "metal", "plain"], ["The sleeping giant", -168, -52, "ice", "mountain"], ["The far coast", 177, -35, "flat", "shore"], ["The sunrise hills", -172, -12, "sun", "mountain"], ["The quiet land", -143, -40, "view", "shore"], ["The lone isle", 160, 10, "metal", "shore"]],
});
/** The id of a place by its name. */
export const slug = (name) => name.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const spot = (name, lng, lat, good, near, named) => Object.freeze({ id: slug(name), name, good, near, named, lng, lat });

// --- Those of a made world ----------------------------------------------------------------------------------------------------------------------------
// What each kind of ground is called, and what it is good for: the first of a kind, the second of it, and so on.
const CALLED = Object.freeze({
  ice: ["The north ice", "The south ice", "The long glacier", "The ice cliffs", "The blue ice", "The frozen lake", "The white shelf", "The silent ice", "The cold crown", "The glass fields"],
  crater: ["The great crater", "The old crater", "The deep crater", "The twin craters", "The ringed crater", "The broken crater", "The bright crater", "The wide crater", "The dark crater", "The high rim"],
  canyon: ["The long canyon", "The deep valley", "The winding canyon", "The broken valley", "The high cliffs", "The narrow pass", "The red gorge", "The sunken road", "The long cliffs", "The hidden valley"],
  mountain: ["The high peaks", "The lone mountain", "The long ridge", "The old volcano", "The iron hills", "The stone crown", "The grey teeth", "The far range", "The sleeping hills", "The broken tower"],
  shore: ["The quiet bay", "The long beach", "The stone shore", "The river mouth", "The far cape", "The inlet", "The warm coast", "The long spit", "The calm water", "The windy cape"],
  plain: ["The wide plain", "The stone fields", "The dust plain", "The high plain", "The still land", "The long flats", "The open land", "The golden plain", "The low ground", "The silent fields"],
});
const GOOD_FOR = Object.freeze({ ice: ["ice", "view"], crater: ["metal", "ice", "view"], canyon: ["view", "metal"], mountain: ["sun", "metal", "view"], shore: ["flat", "view", "sun"], plain: ["flat", "sun", "metal"] });
// The ground a ship comes down on by itself (stars.js KINDS `lands`), by the kind of world.
const FIRST = Object.freeze({ green: "shore", sea: "shore", rock: "plain", lava: "plain", ice: "plain", giant: "plain" });
const BALL = 700, ROUND = 0.07, ROOM = 0.3, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// More on a larger world; and the rare one that was green before he came has far more (dials.js LAND_DIALS).
const manyOn = ({ heavy, kind }) => { const { small, star, rare } = LAND_DIALS, [least, most] = kind === "giant" ? small : kind === "green" ? rare : star; return Math.round(least + (most - least) * (kind === "giant" ? 0.5 : kind === "green" ? clamp((heavy - 0.9) / 0.6, 0, 1) : clamp((Math.cbrt(heavy) - 0.6) / 1.1, 0, 1))); };
const lookedOver = (place) => {
  const ground = madeGround({ key: place.key, kind: place.kind === "giant" ? "ice" : place.kind }), dice = sameDice(seedOf(place.key) + 9), sea = seaLevel(place.bars[2] / 100), wet = seaLevel(1) + 200, high = (x, y, z) => ground.at(x, y, z).metres;
  const all = Array.from({ length: BALL }, (_, n) => {
    const y = 1 - (2 * (n + 0.5)) / BALL, r = Math.sqrt(1 - y * y), turn = n * 2.399963, x = r * Math.cos(turn), z = r * Math.sin(turn), own = high(x, y, z), lat = (Math.asin(y) * 180) / Math.PI, round = [];
    for (let k = 0; k < 8; k += 1) { const a = (k * Math.PI) / 4, e = Math.cos(a) * ROUND, u = Math.sin(a) * ROUND, X = x - (z / r) * e - x * (y / r) * u, Y = y + r * u, Z = z + (x / r) * e - z * (y / r) * u, size = Math.hypot(X, Y, Z); round.push(high(X / size, Y / size, Z / size)); }
    const least = Math.min(...round), most = Math.max(...round), mean = round.reduce((sum, one) => sum + one, 0) / 8, pit = ground.pits.some(([a, b, c, wide]) => wide > 0.045 && Math.hypot(x - a, y - b, z - c) < wide * 0.75);
    const near = pit ? "crater" : least < sea && place.bars[1] > 25 ? "shore" : Math.abs(lat) > 62 && place.kind !== "lava" ? "ice" : most - least < 2300 ? "plain" : own < mean ? "canyon" : "mountain";
    return { x, y, z, own, lat, lng: (Math.atan2(z, x) * 180) / Math.PI, near, luck: dice() };
  }).filter((one) => Math.abs(one.lat) < 80);
  // (A sea that is frozen through has no shore; and never where one will be, once he has made one: the highest ground there is, where hardly any stands above it.)
  const many = manyOn(place), dry = all.filter((one) => one.own > Math.max(wet, sea + 60)), from = dry.length >= many * 3 ? dry : [...all].sort((a, b) => b.own - a.own).slice(0, Math.max(dry.length, many * 3)), taken = [], had = Object.fromEntries(NEAR.map((key) => [key, 0])), order = [...NEAR].map((key) => [dice(), key]).sort((a, b) => a[0] - b[0]).map(([, key]) => key);
  const apart = (one) => taken.reduce((least, two) => Math.min(least, Math.hypot(one.x - two.x, one.y - two.y, one.z - two.z)), 2), best = (rows) => rows.reduce((was, one) => { const room = apart(one) + one.luck * 0.25; return !was || room > was.room ? { one, room } : was; }, null)?.one;
  for (let room = ROOM; taken.length < many && room > 0.01; ) {
    // (A little of everything it has: the kind there are fewest of so far, wherever there is room for it. Ten of a kind at the most.)
    const free = from.filter((one) => had[one.near] < 10 && !taken.includes(one) && apart(one) > room), kind = taken.length ? [...order].sort((a, b) => had[a] - had[b]).find((key) => free.some((one) => one.near === key)) : free.some((one) => one.near === FIRST[place.kind]) ? FIRST[place.kind] : free[0]?.near;
    if (!kind) { room *= 0.7; continue; } had[kind] += 1; taken.push(best(free.filter((one) => one.near === kind)));
  }
  const names = Object.fromEntries(NEAR.map((key) => [key, key === "ice" ? [...CALLED.ice] : CALLED[key].map((name) => [dice(), name]).sort((a, b) => a[0] - b[0]).map(([, name]) => name)])), met = Object.fromEntries(NEAR.map((key) => [key, 0]));
  const all_ = taken.map(({ near, lng, lat }, at) => {
    const left = names[near], name = !at ? place.lands : near === "ice" ? left.splice(Math.max(0, left.indexOf(lat > 0 ? "The north ice" : "The south ice")), 1)[0] : left.shift(), goods = GOOD_FOR[near].filter((key) => place.kind !== "lava" || (key !== "flat" && key !== "ice")), good = !at ? place.good : goods[met[near] % goods.length]; if (at || good === goods[0]) met[near] += 1;
    if (!at && place.key === LILY_SEA) return spot(name, ...LILY_COAST, good, near, false);
    return spot(name, Math.round(lng * 10) / 10, Math.round(lat * 10) / 10, good, near, false);
  }), moved = HOME_LANDINGS[place.key]; if (moved) return all_.map((one) => (moved[one.id] ? Object.freeze({ ...one, lng: moved[one.id][0], lat: moved[one.id][1], was: Object.freeze([one.lng, one.lat]) }) : one));
  return place.key === REEF ? all_.map((one, at) => (at ? one : Object.freeze({ ...one, id: REEF_SHORE }))) : all_;
};

// --- What the others ask --------------------------------------------------------------------------------------------------------------------------------
const NONE = Object.freeze([]), found = new Map();
export const spotsOn = (place) => {
  if (found.has(place)) return found.get(place);
  const it = place === "orbit" ? null : placeAt(place); if (!it) return NONE;
  const all = Object.freeze(SPACE_SITES[place] ? SPACE_SITES[place].map(({ name, lng, lat }) => spot(name, lng, lat, ...KNOWN[name], true)) : PLACED[place] ? PLACED[place].map((one) => spot(...one, place !== NOVA && place !== GLASS && place !== SPRINGS && place !== SULPHUR && place !== ROSE && place !== BASALT)) : lookedOver(it));
  if (found.size > 600) found.clear(); found.set(place, all); return all;
};
/** What the ground of a base or a colony is good for: as it was chosen, or as its site is known for. */
export const goodOf = (one) => (GOODS[one?.good] ? one.good : KNOWN[one?.site]?.[0] || "");
