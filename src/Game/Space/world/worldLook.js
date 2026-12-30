/*! Open Historia — how a world looks from its four numbers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The sums that globeGl.js (the graphics card) and worldSkin.js (without one) share, where a place on the ball is on the screen, and the way from the
// numbers he last saw to those of today. `bars` here are 0 to 1. Without air there is no sea: what water there is lies frozen in the ground. Pure.
import { placeAt } from "../../../runtime/space/places.js";
import { landsOn } from "../../../runtime/space/age/lands.js";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { seaLevel } from "./worldMaps.js";

const RAD = Math.PI / 180;
export const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
export const smooth = (from, to, value) => { const t = clamp((value - from) / (to - from), 0, 1); return t * t * (3 - 2 * t); };
export const barsNow = (raw) => ({ air: raw[0] / 100, warmth: raw[1] / 100, water: raw[2] / 100, life: raw[3] / 100, frost: (raw[4] || 0) / 100 });
export const barsBetween = (from, to, part) => Object.fromEntries(Object.keys(to).map((key) => [key, from[key] + (to[key] - from[key]) * part]));
export const sameBars = (a, b) => Object.keys(b).every((key) => Math.abs(a[key] - b[key]) < 1e-4);

// Venus hides under its own cloud until it has cooled, and Titan under its haze until it is warm. A world too small to hold air has a roof.
// (`TORN`: whose cloud is torn, so that the hot ground shines through: Venus, whose maps are the owner's own golden planet, public/venus/.)
const VEILS = Object.freeze({ venus: [0.88, 0.55, 0.19], saturn: [0.72, 0.42, 0.14] }), OPEN = new Set(["mars", "venus", "saturn"]), TORN = new Set(["venus"]);
/** Its islands: one at every place where ships come down, each turned its own way but the first. */
const isleOf = (place, bars) => { const isle = themeOf(place, bars)?.isle; return isle ? { ...isle, places: landsOn(place).map(({ lng, lat }, n) => [lng, lat, n * 2.39996]) } : null; };
export const worldLook = (place, bars) => ({ bars, /** Wet all over, in steps of still water: the swamp planet (open/bog.js). */ mud: themeOf(place, bars)?.bog && !themeOf(place, bars).bog.lava && !themeOf(place).bog.ice ? 1 : 0, bog: themeOf(place, bars)?.bog || null, /** What covers it, where that isn't our green. */ grows: themeOf(place, bars)?.grows || null, tinge: themeOf(place, bars)?.tinge || null, sea: seaLevel(bars.water * smooth(0.04, 0.2, bars.air)), veil: VEILS[place] ? 0.96 * (1 - smooth(0.12, 0.62, bars.warmth)) * (1 - (bars.frost || 0)) : 0, veilColour: VEILS[place] || [0, 0, 0], torn: TORN.has(place) ? 1 : 0, /** Its beaches, where they aren't like ours. */ shore: themeOf(place, bars)?.soil.beach || null, /** It is of glass (walk/glass.js). */ glass: Boolean(themeOf(place, bars)?.glass), /** A moon of sulphur (open/sulphur.js). */ sulphur: Boolean(themeOf(place, bars)?.sulphur), /** Still brine and towers of salt (open/brine.js). */ brine: Boolean(themeOf(place, bars)?.brine), /** Its land is columns of basalt (open/columns.js). */ columns: Boolean(themeOf(place, bars)?.columns), /** Hot springs all over it (open/springs.js). */ springs: Boolean(themeOf(place, bars)?.springs), /** A shore cut flat by the sea (open/skerries.js). */ skerries: Boolean(themeOf(place, bars)?.skerries), /** Its table mountains (open/height.js). */ tables: themeOf(place, bars)?.tables || null, /** Its canyons (open/canyons.js). */ canyons: themeOf(place, bars)?.canyons || null, /** Its seas of sand (open/dunes.js). */ dunes: themeOf(place, bars)?.dunes ? { ...themeOf(place, bars).dunes, town: themeOf(place, bars).town || null } : null, /** Its still lake (open/mere.js), and that moss covers it (open/mossy.js). */ mere: themeOf(place, bars)?.mere || null, isle: isleOf(place, bars), /** Its hills, cut into steps (open/steps.js), and where ships come down among them. */ steps: themeOf(place, bars)?.steps ? { ...themeOf(place, bars).steps, places: landsOn(place).map(({ lng, lat }) => [lng, lat]) } : null, /** Its ice, wound like a shell (open/whorls.js). */ whorls: themeOf(place, bars)?.whorls ? { ...themeOf(place, bars).whorls, places: landsOn(place).map(({ lng, lat }) => [lng, lat]) } : null, moss: Boolean(themeOf(place, bars)?.moss), /** The unfinished shell it is (open/shell.js). */ streets: themeOf(place, bars)?.streets || null, shell: themeOf(place, bars)?.shell || null, /** How much of the ice and snow it could have it has. */ iced: themeOf(place, bars)?.ice ?? 1, roof: OPEN.has(place) || placeAt(place)?.roof === false ? 0 : smooth(0.05, 0.3, bars.air) });
/** What covers it as the graphics card wants it, in twelve numbers: dry, open, thick, shore. All 0 where it is our green. */
export const growsOf = (grows) => (grows ? [grows.dry, grows.open, grows.thick, grows.shore].flatMap((text) => [1, 3, 5].map((at) => (parseInt(text.slice(at, at + 2), 16) / 255) ** 2.2)) : new Array(12).fill(0));
// The colour of its rim, 0 to 255: dust while the air is thin, blue once it is thick; null for none.
export const rimOf = (bars) => { const t = smooth(0.12, 0.62, bars.air), k = Math.min(1, bars.air * 2.4); return bars.air < 0.005 ? null : [226 - 90 * t, 164 + 26 * t, 124 + 126 * t].map((one) => one * (0.55 + 0.45 * k)); };

// Where a place stands on the ball as it is turned: { x right, y up, z toward him }, each -1 to 1. `lon` and `tilt` in radians.
export const onBall = (lng, lat, lon, tilt) => { const b = lat * RAD, a = lng * RAD - lon, x = Math.cos(b) * Math.sin(a), up = Math.sin(b), out = Math.cos(b) * Math.cos(a), c = Math.cos(tilt), s = Math.sin(tilt); return { x, y: up * c - out * s, z: up * s + out * c }; };
// The same as the maps have it, for its lights: [x, y, z, how far they reach].
export const townOf = ({ lng, lat }, people) => { const b = lat * RAD, a = lng * RAD; return [Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a), 0.018 + 0.03 * Math.max(0, Math.log10(Math.max(1, people) / 100))]; };
// How long a change takes to go by: a little for a small one, never so long that he waits for it.
export const playMs = (from, to) => { const most = Math.max(...Object.keys(to).map((key) => Math.abs(to[key] - from[key]))); return most < 1e-4 ? 0 : 2500 + 11500 * Math.min(1, most / 0.8); };
