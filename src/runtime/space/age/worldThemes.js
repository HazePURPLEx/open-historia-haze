/*! Open Historia — one theme for each living world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Whatever is drawn of a world with a theme takes its colours from here, so that sky, light, haze, ground, water, plants, animals and the ball from space belong together.
// themeOf(place, bars): its row, or null for a world that has none yet (that one looks as it always did), and for one that has cooled past its `until`, how warm it is of 1 (green.js; `bars` 0 to 1). Data only: no AI, no clock, nothing kept in a save.
//   colours  main, second, light (the only one that glows), dark, pale: what plants and animals are recoloured to (Game/Space/life/wild/)
//   sky      low and high: the air near the ground and overhead; sun: its light; lit and dim: the two sides of a cloud; cover: how much cloud, 0 to 1; haze: how much thicker than ours; mist: how much of it lies on the ground (walk/mist.js); through: how plainly one sees through it what hangs there; halo: the light round the sun, where the air is thin; dusk: its light as the sun goes down, gold where nothing is said; thin: so even where there is hardly any air; stars: its night: the two colours of the gas behind the stars, and what the band of the galaxy is tinted; veils: its clouds are long and thin; soot: what its clouds are of, seen from near by, where that isn't water
//   over     what hangs there: [skin, half its width in degrees, how far up, its rings or null, its tint]
//   soil     the ground (Game/Space/ground/soils.js); grows: what covers it from space: dry, open, thick, shore; tinge: its clouds and the rim of its air from up there; paint: its bare ground there; sea: its sea against ours; air: the colour of its thin air from a ship (red, green, blue, 0 to 1), dust where nothing is said; ice: how much there is of the snow and ice that its cold would bring, 1 where nothing is said
//   water    shallow, deep, and what swims on it; `bog`: terraces of pools and hummocks: how high a step is, how much of it is dry (metres), how deep the pools are (null: none); `lava`: it is lava that lies in them, between plates of crust; `ember`: the colour of that lava, dull and at its hottest, and `wide`: how much of the width that its map gives its rivers they have, 0 to 1; `ice`: they are frozen over, and one can walk there
//   veins    the ground is lit by night, in threads: the colours of the threads, of the web between them and of its points (Game/Space/open/veins.js)
//   slabs    machines have cut it into exact blocks: how high each kind of step on it is, in metres (Game/Space/open/slabs.js)
//   tables   table mountains and pillars of rock with steep sides: how far apart about, and how high, in metres
//   blades   the colours of what stands on the ground like grass; woods, bushes: how many of the ordinary trees and bushes stand there, 0 to 1
//   plants, beasts   who lives there, by lifeWild.js's keys, the commonest first
import { GLADE } from "./gladeWorld.js";
import { FROZEN_SEA } from "./frozenWorld.js";
import { MACHINE } from "./machineWorld.js";
import { MOLTEN } from "./moltenWorld.js";
import { RED_SEA } from "./redSea.js";
import { REEF } from "./reefWorld.js";
import { SWAMP } from "./swampWorld.js";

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
  // One idea: a reef that lives in the open air. The sea drew back and the corals went on growing. Everything is bone white or coral red, under a pale green sky, and nothing shines.
  [REEF, deep({
    key: "reef", unlit: true,
    colours: { main: "#a8281c", second: "#eadcc4", light: "#f6ead2", dark: "#5e1610", pale: "#f6ead2" },
    sky: { low: "#ffebc4", high: "#a6c6ba", sun: [1, 0.93, 0.80], lit: "#fff6e4", dim: "#a9b5a4", cover: 0.4, haze: 2.2, mist: 0.25, through: 1.2, halo: "#fff1d0", dusk: [1, 0.66, 0.44], stars: [[0.55, 0.30, 0.22], [0.42, 0.52, 0.44], [1.4, 1.3, 1.1]] },
    over: [],
    soil: { dust: "#c4b195", sand: "#e6d9c0", rust: "#b98d74", cliff: "#a58f78", moss: "#a8604a", olive: "#c98f74", leaf: "#8c3a2c", beach: "#efe4cd", shoal: "#8fc7b4", deep: "#2e6a62" },
    grows: { dry: "#cdbb9e", open: "#c08a70", thick: "#94402f", shore: "#efe4cd" }, tinge: [1.04, 1.02, 0.92], paint: ["#a58f78", "#c4b195", "#e6d9c0", "#b98d74"], sea: [1.25, 1.02, 0.78],
    blades: ["#a8382a", "#c9694c", "#e0a488"], roots: "#c39a80", woods: 0, bushes: 0,
    plants: ["rtable", "rfan", "rhorn", "rpipes", "rdome"], beasts: [],
  })],
  // One idea: living light. By day a quiet land of dark moss and silver threads; after dusk all that lives there shines, in a soft yellow green, and the ground with it.
  [GLADE, deep({
    key: "glade",
    colours: { main: "#3d5240", second: "#b9c4ae", light: "#d6f59a", dark: "#1f2b22", pale: "#c9d2bd" },
    sky: { low: "#e9d9b4", high: "#5f7f86", sun: [1, 0.92, 0.78], lit: "#f4e8cc", dim: "#7c8a86", cover: 0.5, haze: 3, mist: 0.6, through: 1.3, halo: "#ffe9b8", dusk: [1, 0.70, 0.42], stars: [[0.16, 0.42, 0.30], [0.46, 0.44, 0.18], [0.9, 1.3, 1.1]] },
    over: [],
    soil: { dust: "#556248", sand: "#7f8a6a", rust: "#5c6645", cliff: "#5b6358", moss: "#4d6d48", olive: "#8b9b66", leaf: "#3e6040", beach: "#6d745e", shoal: "#4f8074", deep: "#12302e" },
    grows: { dry: "#66734f", open: "#52704a", thick: "#304a34", shore: "#7f8a6a" }, tinge: [0.98, 1.02, 0.94], paint: ["#2c362c", "#3a4636", "#5e6a52", "#46503a"], sea: [0.7, 0.8, 0.62],
    veins: ["#c8ff7a", "#5fe0a0", "#ffd27a"], blades: ["#5d7a52", "#93a680", "#c3cfb2"], roots: "#34482f", woods: 0, bushes: 0,
    plants: ["lglobe", "lcrook", "lmoss"], beasts: [],
  })],
  // One idea: exact. Machines have cut the whole world into blocks of one grey, by one rule, and nothing on it moves, shines or makes a sound. Whoever built it isn't there.
  [MACHINE, deep({
    key: "machine",
    colours: { main: "#83868a", second: "#5c5f63", light: "#c9cdd1", dark: "#2c2e31", pale: "#b4b8bc" },
    sky: { low: "#c3c8cc", high: "#6f757b", sun: [1, 0.99, 0.97], lit: "#c9cdd1", dim: "#7f848a", cover: 0, haze: 1.6, mist: 0, through: 1, halo: "#e6eaee", dusk: [0.96, 0.97, 1], thin: true, stars: [[0.10, 0.11, 0.12], [0.10, 0.11, 0.12], [0.5, 0.52, 0.56]] },
    over: [],
    soil: { dust: "#7c7f83", sand: "#92969a", rust: "#6d7074", cliff: "#63666a", moss: "#7c7f83", olive: "#92969a", leaf: "#7c7f83", beach: "#7c7f83", shoal: "#7c7f83", deep: "#5c5f63" },
    grows: null, tinge: null, air: [0.62, 0.65, 0.68], ice: 0, paint: ["#5c5f63", "#7c7f83", "#92969a", "#6d7074"], sea: [1, 1, 1],
    slabs: [48, 6, 70, 9], blades: null, woods: 0, bushes: 0,
    plants: [], beasts: [],
  })],
]);
export const themeOf = (place, bars = null) => { const row = THEMES.get(place) || null; return row?.until && bars && bars.warmth > row.until ? null : row; };
