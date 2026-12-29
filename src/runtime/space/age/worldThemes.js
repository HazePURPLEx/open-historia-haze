/*! Open Historia — one theme for each living world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Whatever is drawn of a world with a theme takes its colours from here, so that sky, light, haze, ground, water, plants, animals and the ball from space belong together.
// themeOf(place, bars): its row, or null for a world that has none yet (that one looks as it always did), and for one that has cooled past its `until`, how warm it is of 1 (green.js; `bars` 0 to 1), or whose air is thinner than its `least`: the home of a people has the air it is drawn with (exotic.js HOME_LOOKS) only once he has met them, and until then it is a world like any other. The same with `most`, for a home without air. Data only: no AI, no clock, nothing kept in a save.
//   colours  main, second, light (the only one that glows), dark, pale: what plants and animals are recoloured to (Game/Space/life/wild/)
//   sky      low and high: the air near the ground and overhead; sun: its light; lit and dim: the two sides of a cloud; cover: how much cloud, 0 to 1; haze: how much thicker than ours; mist: how much of it lies on the ground (walk/mist.js); blown: how much dust the wind drives over it (walk/dust.js), where there is no mist; through: how plainly one sees through it what hangs there; halo: the light round the sun, where the air is thin; soot: what its clouds are of, seen from near by, where that isn't water; near: how many times as wide its sun looks, for a world so close to it that it never cools; stands: on a world whose sun does not move, how high it stands over the first landing place, and which way, in degrees from the north round by the east
//   over     what hangs there: [skin, half its width in degrees, how far up, its rings or null, its tint]
//   soil     the ground (Game/Space/ground/soils.js); grows: what covers it from space: dry, open, thick, shore; tinge: its clouds and the rim of its air from up there; paint: its bare ground there; sea: its sea against ours; air: the colour of its thin air from a ship (red, green, blue, 0 to 1), dust where nothing is said; ice: how much there is of the snow and ice that its cold would bring, 1 where nothing is said
//   water    shallow, deep, and what swims on it; `bog`: terraces of pools and hummocks: how high a step is, how much of it is dry (metres), how deep the pools are (null: none); `lava`: it is lava that lies in them, between plates of crust; `ember`: the colour of that lava, dull and at its hottest, and `wide`: how much of the width that its map gives its rivers they have, 0 to 1
//   tables   table mountains and pillars of rock with steep sides: how far apart about, and how high, in metres
//   canyons  a tableland of flat layers of rock with canyons cut into it (Game/Space/open/canyons.js): how far apart the great ones lie about, and how deep they are, in metres
//   dunes    seas of sand on a hard pale floor (Game/Space/open/dunes.js): how far apart the great dunes are about, and how high, in metres
//   shell    the plates of an unfinished shell round a star in place of land (Game/Space/open/shell.js): how far under them the inner deck lies, in metres; masts: whether what was to carry the rest of it stands there (walk/masts.js); stones: false where none lie about, or how steep the steepest ground is that they lie on
//   town     where a city stands that is seen from the desert (Game/Space/walk/roundCity.js), and round which no dune comes near; road: the way that leads to it, and camps: where caravans rest (walk/caravanWay.js), in metres east and south of its middle; scrub: how thick sagebrush grows on the hard floor, 0 to 1, with rocks between (walk/scrub.js)
//   thorns   how thick ironthorn stands there (Game/Space/walk/thorn.js), 0 to 1
//   blades   the colours of what stands on the ground like grass; woods, bushes: how many of the ordinary trees and bushes stand there, 0 to 1
//   plants, beasts   who lives there, by lifeWild.js's keys, the commonest first
import { MOLTEN } from "./moltenWorld.js";
import { RED_SEA } from "./redSea.js";
import { KESSARI_HOME } from "./kessariHome.js";
import { HURN_HOME } from "./hurnHome.js";
import { OURANTH_HOME } from "./ouranthHome.js";
import { SWAMP } from "./swampWorld.js";

const deep = (row) => { for (const one of Object.values(row)) if (one && typeof one === "object") deep(one); return Object.freeze(row); };
const THEMES = new Map([
  // One idea: a drowned wood under violet mist. Everything is teal or violet and wet, and only what is alive shines, in cyan.
  [SWAMP, deep({
    key: "swamp",
    colours: { main: "#0f5f5c", second: "#6d3fa6", light: "#45e0e6", dark: "#0b1720", pale: "#a99ad6" },
    sky: { low: "#c6a6ea", high: "#1a6f94", sun: [1, 0.88, 0.86], lit: "#d9b8dc", dim: "#4a4a80", cover: 0.72, haze: 7, mist: 1, through: 1.7 },
    over: [["ganymede", 11, 21, [[0.85, 0.7, 1], 1.4, 2.15, 0.9], [0.8, 0.72, 1.3]]],
    soil: { dust: "#1d3a40", sand: "#2f5054", rust: "#2c2140", cliff: "#28303e", moss: "#1c7a72", olive: "#54398a", leaf: "#28a294", beach: "#101c20", shoal: "#1f6a6c", deep: "#07222c" },
    grows: { dry: "#2a3550", open: "#1d5a5c", thick: "#0f4648", shore: "#33285c" }, tinge: [1.05, 0.86, 1.12], paint: ["#122a2e", "#1d3a40", "#2f5054", "#2f2350"], sea: [0.9, 0.66, 0.5],
    water: { shallow: "#123c40", deep: "#04131a", film: "#2f8a80" }, bog: { step: 3.2, dry: -0.05, deep: 0.48 },
    blades: ["#1f8a88", "#16697a", "#7a52c4"], woods: 0, bushes: 0,
    plants: ["tcap", "tshelf", "mushroom", "orb", "maw"], beasts: ["croc", "giant", "boar", "snail", "spider", "drifter"],
  })],
  // One idea: a crust of black rock afloat on fire. Everything is black or ash brown, and only what is molten shines, in orange.
  [MOLTEN, deep({
    key: "molten",
    colours: { main: "#2a1d1a", second: "#7a2410", light: "#ff8a2a", dark: "#0d0908", pale: "#8a6a58" },
    sky: { low: "#b8481c", high: "#3a1814", sun: [1, 0.74, 0.5], lit: "#a8604a", dim: "#2a1614", cover: 0.6, haze: 1, mist: 0.7, through: 1.4, halo: "#ffb070", soot: "#5a352a" },
    over: [],
    soil: { dust: "#2a201e", sand: "#40302a", rust: "#4a2218", cliff: "#1e1716", moss: "#2a201e", olive: "#40302a", leaf: "#2a201e", beach: "#120c0b", shoal: "#ff6a1a", deep: "#7a1a04" },
    grows: { dry: "#2a201e", open: "#2a201e", thick: "#1e1716", shore: "#120c0b" }, tinge: [0.88, 0.54, 0.42], paint: ["#181110", "#2a201e", "#40302a", "#ff7a22"], sea: [1, 1, 1],
    water: { shallow: "#ff7a22", deep: "#7a1a04", film: "#120c0b" }, bog: { step: 5, dry: 0, deep: 1.6, lava: true },
    blades: null, woods: 0, bushes: 0,
    plants: [], beasts: [],
  })],
  // One idea: a world of burnt gold under a torn golden sky. Everything is gold or dark brown, and only its channels of lava shine. (Until it has cooled: green.js.)
  ["venus", deep({
    key: "golden", until: 0.35,
    colours: { main: "#8a5210", second: "#4a2a0e", light: "#ffc04a", dark: "#2a1608", pale: "#e0b468" },
    sky: { low: "#a5671e", high: "#6e4216", sun: [1, 0.84, 0.56], lit: "#f0c878", dim: "#6e441a", cover: 0.78, haze: 0.55, mist: 0.45, through: 1.4, halo: "#ffd890", soot: "#c08a3c" },
    over: [],
    soil: { dust: "#5c4014", sand: "#8e6824", rust: "#4a3010", cliff: "#2e1f0c", moss: "#5c4014", olive: "#8e6824", leaf: "#5c4014", beach: "#2a1608", shoal: "#ffb030", deep: "#8a4a08" },
    grows: null, tinge: null, ice: 0, paint: ["#2a1608", "#5c4014", "#8e6824", "#ffb030"], sea: [1, 1, 1],
    water: { shallow: "#ffb030", deep: "#8a4a08", film: "#2a1608" }, bog: { step: 5, dry: 0, deep: 1.6, lava: true, ember: [[0.55, 0.12, 0.006], [0.92, 0.4, 0.035]], wide: 0.28, rafts: 0.86 },
    blades: null, woods: 0, bushes: 0,
    plants: [], beasts: [],
  })],
  // One idea: a red desert that runs down into a warm blue sea. The land is red and bare, the water blue and clear, and the sky goes from the one to the other.
  [RED_SEA, deep({
    key: "redsea",
    colours: { main: "#9c6a4c", second: "#0b5f86", light: "#2fb3c4", dark: "#3a241c", pale: "#c9a284" },
    sky: { low: "#d8c2b0", high: "#3c7c9e", sun: [1, 0.95, 0.86], lit: "#f8ece0", dim: "#8f7f80", cover: 0.45, haze: 0.45, mist: 0, through: 0.9, halo: "#fff0dc" },
    over: [],
    soil: { dust: "#96512f", sand: "#c98a60", rust: "#76331f", cliff: "#5a3020", beach: "#e0ae8c", shoal: "#2fb3c4", deep: "#0b5f86" },
    grows: null, tinge: [0.84, 1.08, 1.02], air: [0.34, 0.6, 0.72], ice: 0.12, paint: ["#5a3020", "#96512f", "#c98a60", "#76331f"], sea: [0.66, 1.12, 1.1],
    tables: { apart: 1150, high: 210 }, blades: null, woods: 1, bushes: 1,
    plants: [], beasts: [],
  })],
  // One idea: a tableland of rust red rock, cut open by the wind. Everything is rust, blood red or black, the air is full of amber dust, and nothing out here shines: the only fires are those of whoever lives in the canyons.
  [HURN_HOME, deep({
    key: "canyons", least: 0.1,
    colours: { main: "#864429", second: "#522d24", light: "#cb936a", dark: "#1c0f0c", pale: "#c8976f" },
    sky: { low: "#ecb27a", high: "#96603a", sun: [1, 0.82, 0.6], lit: "#e0b080", dim: "#7a4a30", cover: 0, haze: 1.1, mist: 0, blown: 1, through: 0.6, halo: "#ffe2b0", soot: "#a8683e" },
    over: [],
    soil: { dust: "#864429", sand: "#b67146", rust: "#522d24", cliff: "#7c4d35", moss: "#864429", olive: "#b67146", leaf: "#864429", beach: "#522d24", shoal: "#7c4d35", deep: "#452921" },
    grows: null, tinge: null, ice: 0, paint: ["#5c2312", "#a04a24", "#c27a48", "#6e2c18"], sea: [1, 1, 1], air: [0.62, 0.32, 0.16],
    water: { shallow: "#7c4d35", deep: "#452921", film: "#1c0f0c" }, canyons: { apart: 5200, deep: 260 },
    thorns: 0.7, blades: null, woods: 0, bushes: 0,
    plants: [], beasts: [],
  })],
  // One idea: a shell of dark metal round a dim star, left unfinished. Everything is slate and black, there is no air, and the one light besides the Sun's comes from below, amber, through every seam and gap.
  [OURANTH_HOME, deep({
    key: "shell", most: 0.05,
    colours: { main: "#3a424c", second: "#5c6670", light: "#ffa040", dark: "#14181d", pale: "#8a939c" },
    sky: { low: "#14181d", high: "#0a0c10", sun: [0.95, 0.97, 1], lit: "#5c6670", dim: "#14181d", cover: 0, haze: 0, mist: 0, through: 1 },
    over: [],
    soil: { dust: "#5f5b56", sand: "#837e77", rust: "#3a424c", cliff: "#3a424c", moss: "#5f5b56", olive: "#5f5b56", leaf: "#5f5b56", beach: "#3a424c", shoal: "#3a424c", deep: "#14181d", airless: true },
    grows: null, tinge: null, ice: 0, paint: ["#14181d", "#3a424c", "#5c6670", "#ffa040"], sea: [1, 1, 1],
    water: { shallow: "#3a424c", deep: "#14181d", film: "#14181d" }, shell: { deep: 70 }, masts: true, stones: false,
    blades: null, woods: 0, bushes: 0,
    plants: [], beasts: [],
  })],
  // One idea: one long summer of sand. Everything is honey, bronze or cream under a high pale blue sky, and the only things that shine are the lamps of the one round city.
  [KESSARI_HOME, deep({
    key: "dunes", least: 0.2,
    colours: { main: "#c08a4a", second: "#7a5228", light: "#ffa347", dark: "#4d3420", pale: "#e2bd82" },
    sky: { low: "#f0a052", high: "#7d5644", sun: [1, 0.76, 0.46], lit: "#ffd9a0", dim: "#8a5a4c", cover: 0, haze: 1.25, mist: 0, blown: 0.8, through: 0.8, halo: "#ffcf86", soot: "#e6b47c", near: 2.6, stands: [12, 72] },
    over: [],
    soil: { dust: "#a87440", sand: "#d8a868", rust: "#8a5a30", cliff: "#6e4a2c", moss: "#a87440", olive: "#c08a4a", leaf: "#a87440", beach: "#d8b894", shoal: "#c08a4a", deep: "#7a5228" },
    grows: null, tinge: null, ice: 0, paint: ["#7a5228", "#c08a4a", "#e2bd82", "#4d3420"], sea: [1, 1, 1], air: [0.72, 0.62, 0.5],
    water: { shallow: "#c08a4a", deep: "#7a5228", film: "#4d3420" }, tables: { apart: 2300, high: 330 }, dunes: { apart: 620, high: 92 }, town: { lng: -101.69766, lat: -12.597488, road: [[0, 170], [-30, 250], [-120, 330], [-215, 400], [-330, 520], [-470, 760], [-560, 1080], [-820, 1480]], camps: [[62, 246], [-392, 700]] }, scrub: 0.8, stones: 0.09,
    blades: null, woods: 0, bushes: 0,
    plants: [], beasts: [],
  })],
]);
export const themeOf = (place, bars = null) => { const row = THEMES.get(place) || null; return row && bars && ((row.until && bars.warmth > row.until) || (row.least && bars.air < row.least) || (row.most && bars.air > row.most)) ? null : row; };
