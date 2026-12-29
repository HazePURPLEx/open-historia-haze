/*! Open Historia — one theme for each living world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Whatever is drawn of a world with a theme takes its colours from here, so that sky, light, haze, ground, water, plants, animals and the ball from space belong together.
// themeOf(place): its row, or null for a world that has none yet (that one looks as it always did). Data only: no AI, no clock, nothing kept in a save.
//   colours  main, second, light (the only one that glows), dark, pale: what plants and animals are recoloured to (Game/Space/life/wild/)
//   sky      low and high: the air near the ground and overhead; sun: its light; lit and dim: the two sides of a cloud; cover: how much cloud, 0 to 1; haze: how much thicker than ours; mist: how much of it lies on the ground
//   over     what hangs there: [skin, half its width in degrees, how far up, its rings or null, its tint]
//   soil     the ground (Game/Space/ground/soils.js); grows: what covers it from space: dry, open, thick, shore; tinge: its clouds and the rim of its air from up there; paint: its bare ground there; sea: its sea against ours
//   water    shallow, deep, and what swims on it; `bog`: terraces of pools and hummocks: how high a step is, how much of it is dry (metres), how deep the pools are (null: none)
//   blades   the colours of what stands on the ground like grass; woods, bushes: how many of the ordinary trees and bushes stand there, 0 to 1
//   plants, beasts   who lives there, by lifeWild.js's keys, the commonest first
import { SWAMP } from "./swampWorld.js";

const deep = (row) => { for (const one of Object.values(row)) if (one && typeof one === "object") deep(one); return Object.freeze(row); };
const THEMES = new Map([
  // One idea: a drowned wood under violet mist. Everything is teal or violet and wet, and only what is alive shines, in cyan.
  [SWAMP, deep({
    key: "swamp",
    colours: { main: "#0f5f5c", second: "#6d3fa6", light: "#45e0e6", dark: "#0b1720", pale: "#a99ad6" },
    sky: { low: "#a78fd0", high: "#0f5a6c", sun: [1, 0.88, 0.86], lit: "#d9b8dc", dim: "#4a4a80", cover: 0.95, haze: 7, mist: 1 },
    over: [["ganymede", 7.5, 27, [[0.72, 0.62, 0.9], 1.45, 2.1, 0.7], [0.86, 0.66, 1.1]]],
    soil: { dust: "#14262a", sand: "#22383a", rust: "#2c2140", cliff: "#28303e", moss: "#12504c", olive: "#3d2a63", leaf: "#1a6e66", beach: "#101c20", shoal: "#1f6a6c", deep: "#07222c" },
    grows: { dry: "#2a3550", open: "#1d5a5c", thick: "#0f4648", shore: "#33285c" }, tinge: [1.05, 0.86, 1.12], paint: ["#122a2e", "#1a4448", "#3a5a6c", "#2f2350"], sea: [0.9, 1.1, 0.95],
    water: { shallow: "#123c40", deep: "#04131a", film: "#2f8a80" }, bog: { step: 7, dry: 0.35, deep: 0.48 },
    blades: ["#17686a", "#0f4f58", "#5a3a92"], woods: 0, bushes: 0,
    plants: ["tcap", "tshelf", "mushroom", "orb", "maw"], beasts: ["croc", "giant", "boar", "snail", "spider", "drifter"],
  })],
]);
export const themeOf = (place) => THEMES.get(place) || null;
