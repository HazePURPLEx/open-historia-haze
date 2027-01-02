/*! Open Historia — made worlds: what is left of a world's theme once it has a description of its own © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A special world had its land and what stands on it from its theme (runtime/space/age/worldThemes.js). Now its description says that; its sky, its colours, its haze and its animals stay the theme's. Pure.
import { themeOf } from "../../../../runtime/space/age/worldThemes.js";

const GROUND = ["bog", "veins", "lost", "springs", "tables", "skerries", "lilies", "glass", "steps", "whorls", "canyons", "brine", "dunes", "sulphur", "columns", "shell", "masts", "scrub", "thorns", "weepers", "meadow", "mere", "moss"], known = new Map();
const without = (row) => { if (!row) return row; if (!known.has(row)) known.set(row, Object.fromEntries(Object.entries(row).filter(([name]) => !GROUND.includes(name)))); return known.get(row); };
/** The theme of a place as what draws its ground is to have it. `made`: join/which.js. */
export const themeFor = (place, bars, made) => (made?.special ? without(themeOf(place, bars)) : themeOf(place, bars));
/** The same of world/worldLook.js. */
export const lookFor = (look, made) => (made?.special ? { ...look, mud: 0, ...Object.fromEntries(GROUND.filter((name) => name in look).map((name) => [name, null])) } : look);
