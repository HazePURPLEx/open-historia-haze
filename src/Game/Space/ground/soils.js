/*! Open Historia — the colours of each world's ground © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One set for each place he can settle, as its own pictures show it. `airless`: a black sky and white sunlight until there is air. The greens, the
// beach and the sea are the Earth's, a little changed: they are what he brings.
import { NOVA } from "../../../runtime/space/age/novaWorld.js";
import { LILY_SEA } from "../../../runtime/space/age/lilyWorld.js";
import { GLASS } from "../../../runtime/space/age/glassWorld.js";
import { FROZEN_SEA } from "../../../runtime/space/age/frozenWorld.js";
import { GLADE } from "../../../runtime/space/age/gladeWorld.js";
import { MACHINE } from "../../../runtime/space/age/machineWorld.js";
import { MOLTEN } from "../../../runtime/space/age/moltenWorld.js";
import { RED_SEA } from "../../../runtime/space/age/redSea.js";
import { KESSARI_HOME } from "../../../runtime/space/age/kessariHome.js";
import { REEF } from "../../../runtime/space/age/reefWorld.js";
import { NAIUN_HOME } from "../../../runtime/space/age/naiunHome.js";
import { ORDIN_HOME } from "../../../runtime/space/age/ordinHome.js";
import { OURANTH_HOME } from "../../../runtime/space/age/ouranthHome.js";
import { HURN_HOME } from "../../../runtime/space/age/hurnHome.js";
import { ROSE } from "../../../runtime/space/age/roseWorld.js";
import { BASALT } from "../../../runtime/space/age/basaltWorld.js";
import { SPRINGS } from "../../../runtime/space/age/springsWorld.js";
import { SULPHUR } from "../../../runtime/space/age/sulphurMoon.js";
import { SWAMP } from "../../../runtime/space/age/swampWorld.js";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { placeAt } from "../../../runtime/space/places.js";
import { paintOf } from "../world/worldPaint.js";
import { landAt } from "./land.js";
import { shoreAt } from "./novaLand.js";

// How the rock of its hills is built (walk/groundLook.js `beds` and `worn` say what the numbers are). Without air there are no beds and no water ever ran: dust has buried all but the steepest rock.
const HILLS = Object.freeze({ buried: [[0, 1, 0, 0], [0.32, 0.6, 1, 0]], buttes: [[0.9, 0.55, 0.05, -0.03], [0.75, 0.85, 0, 0.13]], shelves: [[1, 1.3, 0, 0], [0.3, 0.5, 0, 0]], leaning: [[0.95, 0.75, 0.42, 0.24], [0.35, 0.5, 0, 0]], upended: [[0.9, 0.6, -1.1, 0.7], [0.3, 0.45, 0, 0]], massif: [[0.08, 1, 0, 0], [0.7, 0.6, 0, 0]] });
const hills = (kind, luck = null) => { const [beds, worn] = HILLS[kind]; return { hills: { beds, worn: luck === null ? worn : [...worn.slice(0, 3), luck] } }; };
const ROCKS = ["shelves", "leaning", "massif", "buttes", "upended"], luckOf = (text) => { let n = 7; for (const one of text) n = ((n + one.charCodeAt(0)) * 7919) % 9973; return n / 9973; };
const LIVING = { moss: "#77713a", olive: "#858b48", leaf: "#55753a", beach: "#d8c08e", rime: "#e6ecf4", shoal: "#3fa3a0", deep: "#0b3f63" };
const soil = (dust, sand, rust, cliff, more = {}) => Object.freeze({ ...LIVING, dust, sand, rust, cliff, ...more });
const SOILS = Object.freeze({
  // (Only where his ship stands on it and he looks out of its windows: aboard/ground.js.)
  earth: soil("#5f5a38", "#857c52", "#564a34", "#6f6a5e", { moss: "#5c7034", olive: "#6f823f", leaf: "#44632c", beach: "#6f7842" }),
  mars: soil("#9c4a28", "#c67a48", "#5a3226", "#6e4433", hills("buttes")),
  moon: soil("#77757a", "#a3a09c", "#55555a", "#67666a", { airless: true, ...hills("buried") }),
  mercury: soil("#75695f", "#a4978a", "#544a43", "#695e55", { airless: true, ...hills("buried") }),
  venus: Object.freeze({ ...LIVING, ...themeOf("venus").soil, ...hills("massif") }),
  ceres: soil("#5f5b56", "#837e77", "#46433f", "#56524e", { airless: true, ...hills("buried") }),
  jupiter: soil("#685c50", "#8f8274", "#463e37", "#5c5248", { airless: true, ...hills("buried") }),
  saturn: soil("#a06c2c", "#c89448", "#6c4820", "#7e5830", hills("massif")),
  uranus: soil("#86888e", "#b4b8c0", "#62656c", "#767980", { airless: true, ...hills("buried") }),
  neptune: soil("#a89890", "#d4c4ba", "#7c6e68", "#948680", { airless: true, ...hills("buried") }),
  pluto: soil("#8e6c54", "#cdb49a", "#5e4434", "#7a5e4a", { airless: true, ...hills("buried") }),
  [NOVA]: soil("#6f7040", "#8f9252", "#5a5636", "#757560", { moss: "#6d8a3c", olive: "#7f9b45", leaf: "#477236", beach: "#ead9a8", shoal: "#3fc0b8", deep: "#0d4a86" }),
  // (The silver moon of the violet giant: world/worldTypes.js VIOLET.)
  "p:r165-8:5": soil("#4d687c", "#93b2c6", "#1c3040", "#3a5264", { airless: true, ...hills("buried") }),
  // (And those of the thunder world, the violet storm, whose moon is of sulphur, the blue giant and the copper one.)
  "p:barnards-star:5": soil("#3c4b5c", "#7a8ea2", "#18212c", "#303d4b", { airless: true, ...hills("buried") }),
  [SULPHUR]: Object.freeze({ ...LIVING, ...themeOf(SULPHUR).soil }),
  "p:epsilon-indi:3": soil("#a08474", "#e0c4b0", "#54403a", "#846a5e", { airless: true, ...hills("buried") }),
  "p:kapteyns-star:4": soil("#6c705f", "#a4b29f", "#4a3527", "#575a4c", { airless: true, ...hills("buried") }),
  [RED_SEA]: Object.freeze({ ...LIVING, ...themeOf(RED_SEA).soil }),
  [LILY_SEA]: Object.freeze({ ...LIVING, ...themeOf(LILY_SEA).soil }),
  [MOLTEN]: Object.freeze({ ...LIVING, ...themeOf(MOLTEN).soil }),
  [NAIUN_HOME]: Object.freeze({ ...LIVING, ...themeOf(NAIUN_HOME).soil }),
  [ORDIN_HOME]: Object.freeze({ ...LIVING, ...themeOf(ORDIN_HOME).soil }),
  [OURANTH_HOME]: Object.freeze({ ...LIVING, ...themeOf(OURANTH_HOME).soil }),
  [KESSARI_HOME]: Object.freeze({ ...LIVING, ...themeOf(KESSARI_HOME).soil }),
  [FROZEN_SEA]: Object.freeze({ ...LIVING, ...themeOf(FROZEN_SEA).soil }),
  [REEF]: Object.freeze({ ...LIVING, ...themeOf(REEF).soil }),
  [GLADE]: Object.freeze({ ...LIVING, ...themeOf(GLADE).soil }),
  [MACHINE]: Object.freeze({ ...LIVING, ...themeOf(MACHINE).soil }),
  [HURN_HOME]: Object.freeze({ ...LIVING, ...themeOf(HURN_HOME).soil }),
  [ROSE]: Object.freeze({ ...LIVING, ...themeOf(ROSE).soil }),
  [BASALT]: Object.freeze({ ...LIVING, ...themeOf(BASALT).soil }),
  [SPRINGS]: Object.freeze({ ...LIVING, ...themeOf(SPRINGS).soil }),
  [SWAMP]: Object.freeze({ ...LIVING, ...themeOf(SWAMP).soil }),
  [GLASS]: Object.freeze({ ...LIVING, ...themeOf(GLASS).soil }),
});
const LEVEL = 0.16; // (How much of its hills is left on the world of glass: it was poured, and lies in long low swells.)
const shaped = (place, at) => (place === GLASS ? (...where) => at(...where) * LEVEL : at);
// The land of a place, for landNet: one of Nova Prime's three shores, or its own ground, which nothing has ever fallen on; else the plan's. `near`: what lies beside it (near.js).
export const landOf = (place, shore = "", near = "", rings = 2) => shaped(place, shore ? (x, y) => shoreAt(shore, x, y) : place === NOVA || near || rings > 2 ? (x, y, seed) => landAt(x, y, seed, place === NOVA, near, rings) : landAt);
// Round another star it is what its globe is painted with, and a little darker, as the others are beside their pictures; the moon of a giant there wears the skin of one of ours.
const made = new Map(), darker = (hex, much = 0.82) => `#${[1, 3, 5].map((at) => Math.round(parseInt(hex.slice(at, at + 2), 16) * much).toString(16).padStart(2, "0")).join("")}`, MOONS = Object.freeze({ callisto: SOILS.jupiter, ganymede: soil("#6e6358", "#9a8c7d", "#4c443c", "#625850", { airless: true }), titan: SOILS.saturn });
const madeSoil = (one) => { const [low, mid, high, patch] = paintOf(one).map((hex) => darker(hex)); return soil(mid, high, one.kind === "lava" ? low : patch, darker(mid, 0.8), one.bars[0] < 5 ? { airless: true, ...hills("buried") } : hills(one.kind === "lava" ? "massif" : ROCKS[Math.floor(luckOf(one.place) * ROCKS.length)], luckOf(`${one.place} beds`))); };
// (`home`: the look it has as the home of some people, or "".)
export const soilOf = (place, home = "") => {
  if (place.startsWith("m:")) return SOILS.moon; // (The Errant Moon.)
  const key = `${place}${home}`; if (SOILS[place]) return SOILS[place]; if (made.has(key)) return made.get(key); const one = placeAt(place); if (!one?.star) return SOILS.mars;
  if (made.size > 200) made.clear(); made.set(key, one.kind === "giant" ? MOONS[one.skin] || SOILS.jupiter : madeSoil({ ...one, home, place })); return made.get(key);
};
