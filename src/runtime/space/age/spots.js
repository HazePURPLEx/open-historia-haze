/*! Open Historia — the places to come down on every world, and what each is good for © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Several on every world with solid ground, and always the same ones: { id, name, good, near, named, lng, lat }. They are its lands wherever a world has no map of
// lands yet: ask lands.js, which says what each part of one is, and not this. The Moon's are the game's own named sites (spaceSites.js), each good for what is
// known of it: ice at the poles, light that hardly ever goes at the rims of the south pole. The Sun's other worlds have places that are really there too, of the
// giants on the moon he lands on. A world round another star is looked over for them (madeGround.js). Pure.
import { SPACE_SITES } from "../../spaceSites.js";
import { placeAt } from "../places.js";
import { sameDice } from "./galaxyShape.js";
import { madeGround, seaLevel, seedOf } from "./madeGround.js";
import { NOVA } from "./novaWorld.js";

// `what`: the district that does a quarter more there.
export const GOODS = Object.freeze({
  ice: Object.freeze({ name: "Ice", what: "water", says: "ice in the ground" }),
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
  mercury: [["Prokofiev Crater", 63.7, 86, "ice", "crater"], ["Caloris Plain", 162, 31.7, "metal", "plain"], ["Suisei Plain", -147.8, 60.9, "flat", "plain"], ["Borealis Plain", 32.6, 67.3, "flat", "ice"], ["Kuiper Crater", -31.2, -11.3, "sun", "crater"], ["Beagle Cliffs", 100.8, -3.2, "sun", "canyon"], ["Discovery Cliffs", -37.2, -54.7, "view", "canyon"], ["Enterprise Cliffs", 76.5, -36.5, "metal", "canyon"]],
  venus: [["High in the clouds", 104.8, 5.8, "sun", "plain"], ["Over the Maxwell Mountains", 3.3, 65.2, "view", "mountain"], ["Over Lakshmi Plain", -20.7, 68.7, "flat", "plain"], ["Over Maat Mountain", -165.4, 0.5, "metal", "mountain"], ["Over the Diana Canyon", 154.8, -14.8, "view", "canyon"], ["Over Alpha", 1.3, -25.5, "ice", "plain"]],
  ceres: [["Occator Crater", -120.7, 19.8, "metal", "crater"], ["Ahuna Mountain", -43.8, -10.5, "view", "mountain"], ["Juling Crater", 168.5, -35.9, "ice", "ice"], ["Kerwan Crater", 124, -10.8, "flat", "plain"], ["Haulani Crater", 10.8, 5.8, "sun", "crater"]],
  jupiter: [["Valhalla", -56, 14.7, "flat", "crater"], ["Asgard", -139.9, 32.2, "metal", "crater"], ["Lofn Crater", -22.3, -56.5, "ice", "ice"], ["Heimdall Crater", 3, -63.5, "sun", "crater"], ["Gipul Chain", -48.2, 68.5, "view", "canyon"]],
  saturn: [["Shangri-La", -165, -10, "flat", "plain"], ["The Kraken shore", 50, 60, "view", "shore"], ["Xanadu", -100, -15, "metal", "mountain"], ["Doom Mountain", -40.4, -14.7, "sun", "mountain"], ["Selk Crater", 161, 7, "ice", "crater"], ["Menrva Crater", -87.2, 20.1, "view", "crater"], ["Adiri", 150, -10, "sun", "mountain"]],
  uranus: [["Messina Canyon", -25, -33.3, "view", "canyon"], ["Gertrude Crater", -72.9, -15.8, "ice", "crater"], ["Ursula Crater", 45.2, -12.4, "flat", "crater"], ["Rousillon Cliffs", 26.5, -14.7, "metal", "canyon"], ["Calphurnia Crater", -68.6, -42.4, "sun", "crater"]],
  neptune: [["Leviathan", 28.5, 17, "sun", "mountain"], ["Ruach Plain", 24, 28, "flat", "plain"], ["Cipango Plain", 34, 11.5, "metal", "plain"], ["Bubembe", -25, 18, "ice", "canyon"], ["Uhlanga", -3, -37, "view", "ice"]],
  pluto: [["Sputnik Plain", 178, 25, "flat", "ice"], ["Wright Mountain", 173.2, -21.4, "view", "mountain"], ["Burney Crater", 133.8, 45.7, "metal", "crater"], ["Tenzing Mountains", 176, -16, "ice", "mountain"], ["Elliot Crater", 139, 12, "sun", "crater"]],
  [NOVA]: [["The warm coast", -29, -39, "flat", "shore"], ["The west shore", -71, -42, "view", "shore"], ["The high lakes", 58, 31, "ice", "mountain"], ["The long coast", 82, -12, "sun", "shore"], ["The great forest", 57, -48, "flat", "plain"], ["The iron hills", -62, -52, "metal", "mountain"], ["The green valley", -40, -48, "view", "canyon"]],
});
const slug = (name) => name.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const spot = (name, lng, lat, good, near, named) => Object.freeze({ id: slug(name), name, good, near, named, lng, lat });

// --- Those of a made world ----------------------------------------------------------------------------------------------------------------------------
// What each kind of ground is called, and what it is good for: the first of a kind, the second of it, and so on.
const CALLED = Object.freeze({
  ice: ["The north ice", "The south ice", "The long glacier", "The ice cliffs", "The blue ice", "The frozen lake"],
  crater: ["The great crater", "The old crater", "The deep crater", "The twin craters", "The ringed crater", "The broken crater"],
  canyon: ["The long canyon", "The deep valley", "The winding canyon", "The broken valley", "The high cliffs", "The narrow pass"],
  mountain: ["The high peaks", "The lone mountain", "The long ridge", "The old volcano", "The iron hills", "The stone crown"],
  shore: ["The quiet bay", "The long beach", "The stone shore", "The river mouth", "The far cape", "The inlet"],
  plain: ["The wide plain", "The stone fields", "The dust plain", "The high plain", "The still land", "The long flats"],
});
const GOOD_FOR = Object.freeze({ ice: ["ice", "view"], crater: ["metal", "ice", "view"], canyon: ["view", "metal"], mountain: ["sun", "metal", "view"], shore: ["flat", "view", "sun"], plain: ["flat", "sun", "metal"] });
// The ground a ship comes down on by itself (stars.js KINDS `lands`), by the kind of world.
const FIRST = Object.freeze({ green: "shore", sea: "shore", rock: "plain", lava: "plain", ice: "plain", giant: "plain" });
const BALL = 700, ROUND = 0.07, ROOM = 0.3, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// More on a larger world: four on one as heavy as Pluto, nine on one like the Earth, fourteen at the most.
const manyOn = ({ heavy, kind }) => (kind === "giant" ? 5 : clamp(Math.round(2 + 6.6 * Math.cbrt(heavy)), 4, 14));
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
    // (A little of everything it has: the kind there are fewest of so far, wherever there is room for it. Six of a kind at the most.)
    const free = from.filter((one) => had[one.near] < 6 && !taken.includes(one) && apart(one) > room), kind = taken.length ? [...order].sort((a, b) => had[a] - had[b]).find((key) => free.some((one) => one.near === key)) : free.some((one) => one.near === FIRST[place.kind]) ? FIRST[place.kind] : free[0]?.near;
    if (!kind) { room *= 0.7; continue; } had[kind] += 1; taken.push(best(free.filter((one) => one.near === kind)));
  }
  const names = Object.fromEntries(NEAR.map((key) => [key, key === "ice" ? [...CALLED.ice] : CALLED[key].map((name) => [dice(), name]).sort((a, b) => a[0] - b[0]).map(([, name]) => name)])), met = Object.fromEntries(NEAR.map((key) => [key, 0]));
  return taken.map(({ near, lng, lat }, at) => {
    const left = names[near], name = !at ? place.lands : near === "ice" ? left.splice(Math.max(0, left.indexOf(lat > 0 ? "The north ice" : "The south ice")), 1)[0] : left.shift(), goods = GOOD_FOR[near].filter((key) => place.kind !== "lava" || (key !== "flat" && key !== "ice")), good = !at ? place.good : goods[met[near] % goods.length]; if (at || good === goods[0]) met[near] += 1;
    return spot(name, Math.round(lng * 10) / 10, Math.round(lat * 10) / 10, good, near, false);
  });
};

// --- What the others ask --------------------------------------------------------------------------------------------------------------------------------
const NONE = Object.freeze([]), found = new Map();
export const spotsOn = (place) => {
  if (found.has(place)) return found.get(place);
  const it = place === "orbit" ? null : placeAt(place); if (!it) return NONE;
  const all = Object.freeze(SPACE_SITES[place] ? SPACE_SITES[place].map(({ name, lng, lat }) => spot(name, lng, lat, ...KNOWN[name], true)) : PLACED[place] ? PLACED[place].map((one) => spot(...one, place !== NOVA)) : lookedOver(it));
  if (found.size > 600) found.clear(); found.set(place, all); return all;
};
/** What the ground of a base or a colony is good for: as it was chosen, or as its site is known for. */
export const goodOf = (one) => (GOODS[one?.good] ? one.good : KNOWN[one?.site]?.[0] || "");
