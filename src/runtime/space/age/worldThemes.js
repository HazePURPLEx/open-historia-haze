/*! Open Historia — one theme for each living world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Whatever is drawn of a world with a theme takes its colours from here, so that sky, light, haze, ground, water, plants, animals and the ball from space belong together.
// themeOf(place, bars): its row, or null for a world that has none yet (that one looks as it always did), and for one that has cooled past its `until`, how warm it is of 1 (green.js; `bars` 0 to 1), or whose air is thinner than its `least`: the home of a people has the air it is drawn with (exotic.js HOME_LOOKS) only once he has met them, and until then it is a world like any other. The same with `most`, for a home without air. Data only: no AI, no clock, nothing kept in a save.
//   colours  main, second, light (the only one that glows), dark, pale: what plants and animals are recoloured to (Game/Space/life/wild/)
//   sky      low and high: the air near the ground and overhead; sun: its light; lit and dim: the two sides of a cloud; cover: how much cloud, 0 to 1; haze: how much thicker than ours; mist: how much of it lies on the ground (walk/mist.js); blown: how much dust the wind drives over it (walk/dust.js), where there is no mist; through: how plainly one sees through it what hangs there; halo: the light round the sun, where the air is thin; glow: what a low sun leaves along the horizon there; ring: how plain the ring is that ice in the air makes round it; dusk: its light as the sun goes down, gold where nothing is said; thin: so even where there is hardly any air; stars: its night: the two colours of the gas behind the stars, and what the band of the galaxy is tinted; veils: its clouds are long and thin; soot: what its clouds are of, seen from near by, where that isn't water; near: how many times as wide its sun looks, for a world so close to it that it never cools; stands: on a world whose sun does not move, how high it stands over the first landing place, and which way, in degrees from the north round by the east; gas: the two colours of the cloud of gas among its stars
//   over     what hangs there: [skin, half its width in degrees, how far up, its rings or null, its tint, a picture of its own (in public/), whose middle is the side it turns to its world, how far round from the first]
//   soil     the ground (Game/Space/ground/soils.js); grows: what covers it from space: dry, open, thick, shore; tinge: its clouds and the rim of its air from up there; paint: its bare ground there; sea: its sea against ours; air: the colour of its thin air from a ship (red, green, blue, 0 to 1), dust where nothing is said; ice: how much there is of the snow and ice that its cold would bring, 1 where nothing is said
//   soon     from how far off its ground begins to have the colour it has from space, and where it has it, in metres: where what grows is not green, and stands too far apart to colour the land by itself
//   water    shallow, deep, and what swims on it; `bog`: terraces of pools and hummocks: how high a step is, how much of it is dry (metres), how deep the pools are (null: none); `lava`: it is lava that lies in them, between plates of crust; `ember`: the colour of that lava, dull and at its hottest, and `wide`: how much of the width that its map gives its rivers they have, 0 to 1; `ice`: they are frozen over, and one can walk there
//   veins    the ground is lit by night, in threads: the colours of the threads, of the web between them and of its points (Game/Space/open/veins.js)
//   lost     robots run it, and nobody runs the robots (Game/Space/open/lost); unlit: nothing that grows there shines; roots: the colour its grass goes over into at the ground
//   springs  hot springs all over it: pools in steps of pale stone, and steam over them (Game/Space/open/springs.js, walk/springs.js)
//   tables   table mountains and pillars of rock with steep sides: how far apart about, and how high, in metres
//   skerries a shore cut flat by the sea (Game/Space/open/skerries.js); surf: the sea breaks on it, and how clear it is: how far down one sees, in metres; lilies: the giants that stand in it (Game/Space/walk/lilies.js)
//   glass    its ground is glass that one sees down into, and what stands on it are blades of it (Game/Space/walk/glass.js, world/glassGl.js); no stones lie there
//   steps    hills cut into level fields with water on them (Game/Space/open/steps.js): how high one step is, and how high the hills are, in metres
//   whorls   ice wound like a shell (Game/Space/open/whorls.js): how high its ridges are, in metres
//   canyons  a tableland of flat layers of rock with canyons cut into it (Game/Space/open/canyons.js): how far apart the great ones lie about, and how deep they are, in metres
//   brine    a sea that is drying up: still rose brine a hand deep between rims of salt, and towers of salt (Game/Space/open/brine.js, walk/brine.js, walk/saltTowers.js)
//   dunes    seas of sand on a hard pale floor (Game/Space/open/dunes.js): how far apart the great dunes are about, and how high, in metres
//   sulphur  a moon of sulphur with lakes of lava sunk into it (Game/Space/open/sulphur.js, walk/sulphur.js)
//   columns  its land is made of columns of basalt: a pavement in steps along the sea, cliffs behind it (Game/Space/open/columns.js, open/columnShapes.js)
//   shell    the plates of an unfinished shell round a star in place of land (Game/Space/open/shell.js): how far under them the inner deck lies, in metres; masts: whether what was to carry the rest of it stands there (walk/masts.js); stones: false where none lie about, or how steep the steepest ground is that they lie on
//   streets  a city covers the whole world (Game/Space/open/streets.js, walk/blocks.js): where the middle of its first square lies
//   town     where a city stands that is seen from the desert (Game/Space/walk/roundCity.js), and round which no dune comes near; road: the way that leads to it, and camps: where caravans rest (walk/caravanWay.js), in metres east and south of its middle; scrub: how thick sagebrush grows on the hard floor, 0 to 1, with rocks between (walk/scrub.js)
//   thorns   how thick ironthorn stands there (Game/Space/walk/thorn.js), 0 to 1
//   weepers  how thick trees with hanging flowers stand there (Game/Space/walk/weepers.js), 0 to 1; meadow: silver grass and flowers in patches (walk/meadow.js); mere: a still lake (open/mere.js); float: the town that hangs over it (walk/floatTown.js); moss: its ground (open/mossy.js); rock: the one colour of its stones
//   blades   the colours of what stands on the ground like grass; woods, bushes: how many of the ordinary trees and bushes stand there, 0 to 1
//   plants, beasts   who lives there, by lifeWild.js's keys, the commonest first
import { LILY_SEA } from "./lilyWorld.js";
import { GLADE } from "./gladeWorld.js";
import { GLASS } from "./glassWorld.js";
import { FROZEN_SEA } from "./frozenWorld.js";
import { MACHINE } from "./machineWorld.js";
import { MOLTEN } from "./moltenWorld.js";
import { RED_SEA } from "./redSea.js";
import { KESSARI_HOME } from "./kessariHome.js";
import { REEF } from "./reefWorld.js";
import { NAIUN_HOME } from "./naiunHome.js";
import { STEPPED_HILLS, WOUND_ICE } from "./youngGrounds.js";
import { ORDIN_HOME } from "./ordinHome.js";
import { OURANTH_HOME } from "./ouranthHome.js";
import { HURN_HOME } from "./hurnHome.js";
import { ROSE } from "./roseWorld.js";
import { SPRINGS } from "./springsWorld.js";
import { SULPHUR } from "./sulphurMoon.js";
import { SWAMP } from "./swampWorld.js";
import { BASALT } from "./basaltWorld.js";
import { VELUNE_HOME } from "./veluneHome.js";

const deep = (row) => { for (const one of Object.values(row)) if (one && typeof one === "object") deep(one); return Object.freeze(row); };
const THEMES = new Map([
  // One idea: a drowned wood under violet mist. Everything is teal or violet and wet, and only what is alive shines, in cyan.
  [SWAMP, deep({
    key: "swamp",
    colours: { main: "#0f5f5c", second: "#6d3fa6", light: "#45e0e6", dark: "#0b1720", pale: "#a99ad6" },
    sky: { low: "#c6a6ea", high: "#1a6f94", sun: [1, 0.88, 0.86], lit: "#d9b8dc", dim: "#4a4a80", cover: 0.72, haze: 7, mist: 1, through: 1.7, stars: [[0.42, 0.28, 0.85], [0.16, 0.62, 0.70], [0.7, 0.75, 1.8]] },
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
  // One idea: a sea frozen over under a dim red sun. Everything is white or blue, and only the light of what lives under the ice shines, in pale cyan.
  [FROZEN_SEA, deep({
    key: "frozen",
    colours: { main: "#dbe8f2", second: "#3f86ad", light: "#7fe6ff", dark: "#0a2536", pale: "#eef5fa" },
    sky: { low: "#8fc4e6", high: "#0f2444", sun: [0.7, 0.97, 1.24], lit: "#c2e2ff", dim: "#5b8fc2", cover: 0.18, haze: 1, mist: 0.35, through: 1.3, halo: "#cfe6ff", dusk: [1, 0.76, 0.78], soot: "#d2e9ff", veils: true, thin: true, stars: [[0.16, 0.48, 0.80], [0.30, 0.62, 0.86], [0.42, 0.95, 1.9]] },
    over: [],
    soil: { dust: "#c4d6e4", sand: "#e8f1f7", rust: "#a9c4d8", cliff: "#4f97bf", moss: "#c4d6e4", olive: "#a9c4d8", leaf: "#3f9cc6", beach: "#0c3550", shoal: "#3f9cc6", deep: "#0a2536" },
    grows: { dry: "#c4d6e4", open: "#d6e4ee", thick: "#c4d6e4", shore: "#8fb8d2" }, tinge: [0.96, 1, 1.06], paint: ["#2f7fa8", "#c4d6e4", "#f2f7fb", "#1c5f88"], sea: [1, 1, 1],
    water: { shallow: "#1c5f88", deep: "#0a2536", film: "#c4d6e4" }, bog: { step: 5, dry: 0, deep: 0, ice: true },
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
  // One idea: a sea with giants in it. Black rock, dark clear water and one low, warm sun; whatever is alive is sea glass, blue green with a pale gold edge, from the flowers in the pools to the lilies that stand out of the sea as high as towers.
  [LILY_SEA, deep({
    key: "lilies",
    colours: { main: "#1d5a62", second: "#3b3350", light: "#8fe8d8", dark: "#0c1216", pale: "#d8c79a" },
    sky: { low: "#e2b48c", high: "#3a6478", sun: [1.25, 0.86, 0.56], lit: "#f3d2ae", dim: "#5b6470", cover: 0.42, haze: 1.7, mist: 0, through: 1.1, halo: "#ffcf96" },
    // (Three of its sister worlds, which pass close by. The real ones look as large as our Moon; here they are drawn up to eight times that.)
    over: [["ganymede", 2.3, 31, null, [1.05, 0.92, 0.82]], ["callisto", 1.2, 41, null, [1.0, 0.8, 0.66], null, 13], ["europa", 0.8, 23, null, [0.9, 0.98, 1.05], null, -10]],
    soil: { dust: "#3a4146", sand: "#5b6265", rust: "#5e3a50", cliff: "#2b3136", moss: "#2c6158", olive: "#3a4a3a", leaf: "#2a6a66", beach: "#1b2024", shoal: "#1f6f74", deep: "#062430" },
    grows: { dry: "#3a4146", open: "#2c6158", thick: "#1f4a48", shore: "#4a3040" }, tinge: [1.04, 0.94, 0.86], ice: 0, paint: ["#23292d", "#3a4146", "#5b6265", "#2c2a34"], sea: [0.55, 0.95, 1.05],
    skerries: true, surf: 4.5, lilies: true, blades: null, woods: 0, bushes: 0,
    plants: ["bloom", "amethyst"], beasts: ["glowcrab", "hermit", "slug"],
  })],
  // One idea: a reef that lives in the open air. The sea drew back and the corals went on growing. Everything is bone white or coral red, under a pale green sky, and nothing shines.
  [REEF, deep({
    key: "reef", unlit: true,
    colours: { main: "#a8281c", second: "#eadcc4", light: "#f6ead2", dark: "#5e1610", pale: "#f6ead2" },
    sky: { low: "#ffebc4", high: "#a6c6ba", sun: [1, 0.93, 0.80], lit: "#fff6e4", dim: "#a9b5a4", cover: 0.4, haze: 2.2, mist: 0.25, through: 1.2, halo: "#fff1d0", dusk: [1, 0.66, 0.44], stars: [[0.55, 0.30, 0.22], [0.42, 0.52, 0.44], [1.4, 1.3, 1.1]] },
    over: [],
    soil: { dust: "#c4b195", sand: "#e6d9c0", rust: "#b98d74", cliff: "#a58f78", moss: "#a8604a", olive: "#c98f74", leaf: "#8c3a2c", beach: "#efe4cd", shoal: "#8fc7b4", deep: "#2e6a62" },
    grows: { dry: "#cdbb9e", open: "#c08a70", thick: "#a4553f", shore: "#efe4cd" }, soon: [50, 900], tinge: [1.04, 1.02, 0.92], paint: ["#a58f78", "#c4b195", "#e6d9c0", "#b98d74"], sea: [1.25, 1.02, 0.78],
    blades: ["#a8382a", "#c9694c", "#e0a488"], roots: "#c39a80", woods: 0, bushes: 0,
    plants: ["rtable", "rfan", "rhorn", "rpipes", "rdome", "ember", "inferno"], beasts: [],
  })],
  // One idea: living light. By day a quiet land of dark moss and silver threads; after dusk all that lives there shines, in a soft yellow green, and the ground with it.
  [GLADE, deep({
    key: "glade",
    colours: { main: "#3d5240", second: "#b9c4ae", light: "#d6f59a", dark: "#1f2b22", pale: "#c9d2bd" },
    sky: { low: "#e9d9b4", high: "#5f7f86", sun: [1, 0.92, 0.78], lit: "#f4e8cc", dim: "#7c8a86", cover: 0.5, haze: 3, mist: 0.6, through: 1.3, halo: "#ffe9b8", dusk: [1, 0.70, 0.42], stars: [[0.16, 0.42, 0.30], [0.46, 0.44, 0.18], [0.9, 1.3, 1.1]] },
    over: [["moon", 5.5, 27, null, undefined, "space/moons/lakes.webp"]],
    soil: { dust: "#556248", sand: "#7f8a6a", rust: "#5c6645", cliff: "#5b6358", moss: "#4d6d48", olive: "#8b9b66", leaf: "#3e6040", beach: "#6d745e", shoal: "#4f8074", deep: "#12302e" },
    grows: { dry: "#66734f", open: "#52704a", thick: "#304a34", shore: "#7f8a6a" }, tinge: [0.98, 1.02, 0.94], paint: ["#3e4a3c", "#556248", "#7f8a6a", "#5c6645"], sea: [0.7, 0.8, 0.62],
    veins: ["#c8ff7a", "#5fe0a0", "#ffd27a"], blades: ["#5d7a52", "#93a680", "#c3cfb2"], roots: "#34482f", woods: 0, bushes: 0,
    plants: ["lglobe", "lcrook", "lmoss", "lily", "quantum"], beasts: [],
  })],
  // One idea: work without a reason. Robots run this world and nobody runs the robots: they build, take apart and build again, paint what is painted and carry parts in circles. (Its machines: Game/Space/open/lost.)
  [MACHINE, deep({
    key: "machine", unlit: true, lost: true,
    colours: { main: "#8b8170", second: "#5e7f72", light: "#ffcf8a", dark: "#2a2622", pale: "#b9b19c" },
    sky: { low: "#f0cd92", high: "#9c927c", sun: [1.75, 1.40, 0.96], lit: "#e4d0aa", dim: "#76777a", cover: 0.55, haze: 4.2, mist: 0, through: 1.2, halo: "#ffdca0", thin: true, dusk: [1, 0.68, 0.42], stars: [[0.30, 0.24, 0.16], [0.20, 0.24, 0.26], [0.9, 0.9, 0.9]] },
    over: [],
    soil: { dust: "#7d7364", sand: "#968a76", rust: "#6b5442", cliff: "#5f5a52", moss: "#7d7364", olive: "#968a76", leaf: "#7d7364", beach: "#968a76", shoal: "#5f5a52", deep: "#2a2622" },
    grows: null, tinge: null, air: [0.72, 0.64, 0.52], ice: 0, paint: ["#5f5a52", "#7d7364", "#968a76", "#6b5442"], sea: [1, 1, 1],
    blades: null, woods: 0, bushes: 0,
    plants: [], beasts: [],
  })],
  // One idea: the whole world is one piece of banded glass, poured in layers and struck. Everything is blue, dark blue or violet, and only where light catches a broken edge is it pale.
  [GLASS, deep({
    key: "glass", glass: true,
    colours: { main: "#3b4bb8", second: "#8a45d0", light: "#b9c4ff", dark: "#0b1238", pale: "#c9d0ff" },
    sky: { low: "#7f86d8", high: "#1c2a78", sun: [0.93, 0.94, 1], lit: "#d4d8ff", dim: "#4a4f96", cover: 0.3, haze: 0.4, mist: 0, through: 1.3, halo: "#d8dcff", gas: [[0.26, 0.3, 0.86], [0.42, 0.22, 0.74]] },
    over: [],
    soil: { dust: "#26358f", sand: "#3b4bb8", rust: "#5a2f9c", cliff: "#123a8c", beach: "#8f9ae6", shoal: "#4a63d8", deep: "#0b1c5c", airless: true },
    grows: null, tinge: null, ice: 0.3, paint: ["#123a8c", "#26358f", "#3b4bb8", "#5a2f9c"], sea: [0.8, 0.8, 1.5],
    blades: null, woods: 1, bushes: 1,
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
  // One idea: hot water that has built the land. Everything is ivory stone or turquoise water, and only where living films lie along the water is it amber and rust.
  [SPRINGS, deep({
    key: "springs", springs: true,
    colours: { main: "#d8cbb2", second: "#2fa6a4", light: "#7fe0d8", dark: "#5a3014", pale: "#f0e8d8" },
    sky: { low: "#dce6e4", high: "#4b8fbd", sun: [1, 0.96, 0.88], lit: "#fbf4ea", dim: "#93a0a8", cover: 0.42, haze: 0.8, mist: 0, through: 0.9, halo: "#fff2dc", veils: true },
    over: [],
    soil: { dust: "#d2c3a6", sand: "#e8dfca", rust: "#a8602a", cliff: "#b9a688", beach: "#d9b878", shoal: "#39b5b0", deep: "#0a4a66" },
    grows: null, tinge: [1.02, 1, 0.97], air: [0.5, 0.64, 0.7], ice: 0.1, paint: ["#b08a52", "#d2c3a6", "#ece4d2", "#a8602a"], sea: [0.8, 1.55, 1.1],
    blades: null, woods: 0, bushes: 0,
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
  // One idea: the inside of a shell, made of ice. Everything is white, pearl or the blue of old ice, in long lines that all run round one middle, under a pale cold sky.
  [WOUND_ICE, deep({
    key: "whorls", least: 0.4,
    colours: { main: "#cfdde4", second: "#e6d3d6", light: "#bfe9f2", dark: "#2b5668", pale: "#f2f5f6" },
    sky: { low: "#e6e9ee", high: "#74a6c8", sun: [1, 0.93, 0.86], lit: "#ffffff", dim: "#a3b4c4", cover: 0.3, haze: 0.9, mist: 0, blown: 0.35, through: 1, halo: "#ffe9dc", dusk: [1, 0.66, 0.62], veils: true, ring: 1 },
    over: [],
    soil: { dust: "#c3d2da", sand: "#e4ebee", rust: "#9fb9c6", cliff: "#5e8ca0", moss: "#c3d2da", olive: "#c3d2da", leaf: "#c3d2da", beach: "#dbe5e9", shoal: "#3f8aa0", deep: "#0f3a4c" },
    grows: null, tinge: null, ice: 0, paint: ["#b9ccd6", "#d8e2e7", "#f2f5f6", "#8fb4c4"], sea: [0.8, 1, 1.1], air: [0.8, 0.86, 0.92],
    whorls: { high: 150 }, stones: false,
    blades: null, woods: 0, bushes: 0,
    plants: [], beasts: [],
  })],
  // One idea: whole hills laid out as fields, one step above the next, and every one of them holds a piece of the sky. A clear early morning, green, straw and brown stone, and no light but the sun's.
  [STEPPED_HILLS, deep({
    key: "steps", least: 0.6,
    colours: { main: "#6f7f3a", second: "#8a7350", light: "#ffd58a", dark: "#26361f", pale: "#d8cda6" },
    sky: { low: "#e6d6b2", high: "#5c8c9c", sun: [1, 0.86, 0.64], lit: "#fff0d2", dim: "#8a97a0", cover: 0.35, haze: 1.15, mist: 0, through: 1, halo: "#ffe2a8", dusk: [1, 0.62, 0.34], veils: true },
    over: [],
    soil: { dust: "#8a7350", sand: "#b39a6c", rust: "#6e5236", cliff: "#5c4e3a", moss: "#5d7034", olive: "#7f8440", leaf: "#8aa045", beach: "#a89468", shoal: "#3f7a6c", deep: "#0f3a44" },
    grows: { dry: "#8f8a4c", open: "#6f7f3a", thick: "#3d5228", shore: "#a89468" }, tinge: null, ice: 0, paint: ["#5a6636", "#75824a", "#a39c80", "#2f4a30"], sea: [0.8, 1.05, 0.95],
    steps: { rise: 2.2, high: 340 }, stones: false,
    blades: null, woods: 1, bushes: 0,
    plants: [], beasts: [],
  })],
  // One idea: a night at sea. A low island of dark rock under a great pale moon, and the only lights far and wide are those of the towns at the bottom of the water.
  [NAIUN_HOME, deep({
    key: "undersea", least: 0.6,
    colours: { main: "#2f6fa8", second: "#7a6796", light: "#7cd8f5", dark: "#0e1c33", pale: "#a9d3e6" },
    sky: { low: "#4a6a86", high: "#101c30", sun: [0.46, 0.74, 1.06], lit: "#9fb8cc", dim: "#1c2838", cover: 0.3, haze: 0.8, mist: 0, through: 1.5, halo: "#a9d3e6", dusk: [0.42, 0.80, 1.30], veils: true, stars: [[0.10, 0.22, 0.40], [0.26, 0.20, 0.40], [0.9, 1.05, 1.3]], stands: [-5, 290] },
    over: [["europa", 3.4, 24, null, [0.86, 0.98, 1.12]]],
    soil: { dust: "#343d4c", sand: "#566074", rust: "#5e4a6a", cliff: "#222936", moss: "#1f4e58", olive: "#38445a", leaf: "#2a5a66", beach: "#1a212c", shoal: "#2f7f86", deep: "#061428" },
    grows: { dry: "#343d4c", open: "#2f4a58", thick: "#1f3e4c", shore: "#4a4260" }, tinge: [0.86, 0.96, 1.1], ice: 0, paint: ["#0e1c33", "#1d4468", "#2f6fa8", "#3a3a5c"], sea: [0.35, 0.8, 1.4],
    surf: 42, blades: null, woods: 0, bushes: 0,
    isle: { lobes: [[115, 0, 190], [420, -230, 330], [330, 280, 270], [860, 40, 520]], cone: [980, 60, 230, 170], town: [-262, 36], floor: 86 },
    plants: [], beasts: [],
  })],
  // One idea: one city from pole to pole, kept by machines. Everything is black stone and dark metal under a high grey cover of cloud, and only thin straight lines of cold light shine.
  [ORDIN_HOME, deep({
    key: "streets", least: 0.2,
    colours: { main: "#3b4047", second: "#4a525c", light: "#dcecff", dark: "#0e1216", pale: "#8a97a3" },
    sky: { low: "#7c96aa", high: "#1a2430", sun: [0.36, 0.46, 0.60], lit: "#8fa3b3", dim: "#1a2128", soot: "#586773", cover: 0.9, haze: 2.6, mist: 0, through: 1, veils: true, dusk: [0.74, 0.90, 1.08], halo: "#a9c4dc", stands: [9, 141] },
    over: [],
    soil: { dust: "#3b4047", sand: "#4a525c", rust: "#2a2f36", cliff: "#2a2f36", moss: "#3b4047", olive: "#3b4047", leaf: "#3b4047", beach: "#2a2f36", shoal: "#1b2026", deep: "#0e1216" },
    grows: null, tinge: null, air: [0.5, 0.58, 0.66], ice: 0, paint: ["#1b2026", "#2a2f36", "#3b4047", "#dcecff"], sea: [1, 1, 1],
    water: { shallow: "#1b2026", deep: "#0e1216", film: "#0e1216" }, streets: { lng: 143.4, lat: 43 }, stones: false,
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
  // One idea: it is always dusk. Everything is lilac, slate or cream under a sky that goes from amber to violet and never darker, a still lake shows all of it once more, and the only things that shine are the lamps of the floating town.
  [VELUNE_HOME, deep({
    key: "dusk", most: 0.8, least: 0.2,
    colours: { main: "#7d6e8c", second: "#4a3d5c", light: "#f0a63c", dark: "#3a4a5c", pale: "#cdbfa8" },
    sky: { low: "#c98a5a", high: "#4a3d5c", sun: [1, 0.62, 0.36], lit: "#d9a48a", dim: "#4a3d5c", cover: 0, haze: 0.62, mist: 0, through: 1, halo: "#ffb070", evening: 0.25, stands: [3, 229] },
    over: [],
    soil: { dust: "#7d6e8c", sand: "#cdbfa8", rust: "#4a3d5c", cliff: "#5c5a70", moss: "#7d6e8c", olive: "#8f82a0", leaf: "#6d5f86", beach: "#b8aa9c", shoal: "#3a4a5c", deep: "#2a3444" },
    grows: { dry: "#8f82a0", open: "#7d6e8c", thick: "#6d5f86", shore: "#cdbfa8" }, tinge: null, ice: 0, paint: ["#4a3d5c", "#7d6e8c", "#cdbfa8", "#3a4a5c"], sea: [0.7, 0.62, 0.85],
    water: { shallow: "#3a4a5c", deep: "#141a26", film: "#cdbfa8" }, moss: true, float: { lng: 92.39259, lat: -53.00227, over: 92 },
    mere: { lng: 92.39259, lat: -53.00227, lobes: [[0, 0, 592], [-900, 520, 760], [-420, -560, 430], [180, 900, 420]], isles: [[250, -300, 26, 3.2], [140, -420, 15, 1.7], [-700, 60, 60, 7], [420, 300, 20, 2.2]], shore: [552, -281] },
    blades: ["#d2c9da", "#a9a0b8", "#cfc6b8"], roots: "#5a6468", tips: "#f0e6da", unlit: true, weepers: 0.5, meadow: true, rock: [1.0, 0.96, 1.16], woods: 0, bushes: 0,
    plants: [], beasts: [],
  })],
  // One idea: a sea that dries up without a wave. Everything is white salt or rose brine, under a low red star, and the whole sky lies in it a second time.
  [ROSE, deep({
    key: "rose", brine: true,
    colours: { main: "#c4566a", second: "#f0ebe6", light: "#ffd9b8", dark: "#3a1822", pale: "#f3eeea" },
    sky: { low: "#f3b9ae", high: "#6d84ac", sun: [1.25, 0.80, 0.52], lit: "#ffd0a6", dim: "#7b5a68", cover: 0.46, haze: 1.3, mist: 0, through: 1.3, halo: "#ffb070", glow: "#ffa26e", veils: true, dusk: [1, 0.60, 0.36], stars: [[0.42, 0.24, 0.26], [0.26, 0.32, 0.44], [1.3, 1.1, 1.1]] },
    over: [["callisto", 3.1, 24, null, [1.05, 0.92, 0.86], null, 96]],
    soil: { dust: "#cfc6c0", sand: "#e6dfda", rust: "#c08078", cliff: "#b8aca6", moss: "#a9696c", olive: "#b98a80", leaf: "#96565c", beach: "#d8b4ac", shoal: "#cf6a74", deep: "#5a1424" },
    grows: { dry: "#c9bdb6", open: "#a9696c", thick: "#7f444e", shore: "#d8b4ac" }, tinge: [1.10, 0.92, 0.88], ice: 0, paint: ["#b0485c", "#cfc6c0", "#e6dfda", "#5a1424"], sea: [9.2, 0.46, 0.62],
    stones: false, blades: null, woods: 0, bushes: 0,
    plants: [], beasts: [],
  })],
  // One idea: a moon that is kneaded until it melts. Everything is sulphur, yellow or rust, or lava, black with fire in its cracks; there is no air, and the frost its fountains throw up falls back as snow. (Until it has air.)
  [SULPHUR, deep({
    key: "sulphur", sulphur: true, most: 0.05,
    colours: { main: "#c99a35", second: "#8a4a18", light: "#ff8a30", dark: "#17120f", pale: "#e8dcae" },
    sky: { low: "#17120f", high: "#07070a", sun: [1, 0.95, 0.86], lit: "#e8dcae", dim: "#17120f", cover: 0, haze: 0, mist: 0, through: 1 },
    over: [],
    soil: { dust: "#c39a3c", sand: "#e4d49a", rust: "#8a3c14", cliff: "#6b4a28", moss: "#c39a3c", olive: "#a8923e", leaf: "#a8923e", beach: "#e4d49a", shoal: "#8a3c14", deep: "#17120f", airless: true },
    grows: null, tinge: null, ice: 0, paint: ["#8a4a18", "#c99a35", "#e8dcae", "#17120f"], sea: [1, 1, 1],
    stones: false, blades: null, woods: 0, bushes: 0,
    plants: [], beasts: [],
  })],
  // One idea: islands that cooled slowly. Everything is black stone in columns, stained by the tide, in a jade sea under a warm pale sky; nothing shines, and the other of the two worlds stands large over it.
  [BASALT, deep({
    key: "basalt", unlit: true, columns: true,
    colours: { main: "#34383a", second: "#2f7f6e", light: "#ffd9a8", dark: "#15181a", pale: "#a8a297" },
    sky: { low: "#e8d5bc", high: "#7399ab", sun: [1.22, 0.94, 0.64], lit: "#fbe6c8", dim: "#7f8890", cover: 0.34, haze: 1.5, mist: 0, through: 1.05, halo: "#ffd9a0", veils: true, dusk: [1, 0.66, 0.40], stars: [[0.34, 0.26, 0.20], [0.20, 0.32, 0.36], [1.2, 1.15, 1.05]] },
    over: [["mars", 8, 22, null, undefined, "space/worlds/basalt/twin.webp"]],
    soil: { dust: "#4a4a47", sand: "#6b6861", rust: "#6a4427", cliff: "#33363a", moss: "#4a4a47", olive: "#5a564c", leaf: "#4a4a47", beach: "#2a2d30", shoal: "#3f9c86", deep: "#0a3a3a" },
    grows: null, tinge: [1.02, 0.98, 0.92], air: [0.56, 0.62, 0.62], ice: 0, paint: ["#25282b", "#4a4a47", "#6b6861", "#6a4427"], sea: [1.05, 1.30, 0.86],
    surf: 6, stones: false, blades: null, woods: 0, bushes: 0,
    plants: [], beasts: [],
  })],
]);
export const themeOf = (place, bars = null) => { const row = THEMES.get(place) || null; return row && bars && ((row.until && bars.warmth > row.until) || (row.least && bars.air < row.least) || (row.most && bars.air > row.most)) ? null : row; };
