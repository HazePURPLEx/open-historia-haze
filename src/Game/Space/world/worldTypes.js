/*! Open Historia — the many looks of worlds round other stars © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What kind a world is (rock, lava, ice, sea, green or a giant: runtime/space/age/stars.js) decides what it is worth, and stays as it is. Here is only how
// one of a kind looks and what that is called: which of these a world is comes from its name, so it is the same one each time and nothing of it is kept. Pure.
import { madeGround, seedOf } from "../../../runtime/space/age/madeGround.js";
import { EXOTIC, exoticOf, HOME_LOOKS } from "./exotic.js";
import { GLASSY } from "./glassGl.js";
import { GLASS } from "../../../runtime/space/age/glassWorld.js";
import { FROZEN_SEA } from "../../../runtime/space/age/frozenWorld.js";
import { GLADE } from "../../../runtime/space/age/gladeWorld.js";
import { MACHINE } from "../../../runtime/space/age/machineWorld.js";
import { MOLTEN } from "../../../runtime/space/age/moltenWorld.js";
import { LILY_SEA } from "../../../runtime/space/age/lilyWorld.js";
import { RED_SEA } from "../../../runtime/space/age/redSea.js";
import { REEF } from "../../../runtime/space/age/reefWorld.js";
import { ROSE } from "../../../runtime/space/age/roseWorld.js";
import { BASALT } from "../../../runtime/space/age/basaltWorld.js";
import { lissOpen } from "../../../runtime/space/madeSwitch.js";
import { SPRINGS } from "../../../runtime/space/age/springsWorld.js";
import { SWAMP } from "../../../runtime/space/age/swampWorld.js";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { NOVA } from "../../../runtime/space/age/novaWorld.js";

// `paint`: low ground, middle, high, and what lies on it in patches. `style`: how that is laid (zoom/madeMaps.js). `sea`: the colour of its water against ours.
const one = (name, paint, style = "", sea = [1, 1, 1]) => Object.freeze({ name, paint: Object.freeze(paint), style, sea: Object.freeze(sea) });
export const TYPES = Object.freeze({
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
    one("grey-blue slate", ["#28343c", "#566872", "#a4b2b6", "#3a2f2a"], "strata"),
  ],
  lava: [
    // (Until the Liss are open it keeps its darker ground: runtime/space/madeSwitch.js.)
    one("rivers of fire", lissOpen() ? ["#1b1412", "#3a2c27", "#6a564b", "#ff6a1a"] : ["#0f0a09", "#241917", "#4a3a34", "#ff6a1a"], "fire"),
    one("a black crust", ["#0b0a0b", "#191618", "#37302f", "#ff4a12"], "crust"),
    one("sulphur", ["#5a3a12", "#c79a2c", "#f3e08a", "#ff7a22"], "sulphur"),
    one("half melted", ["#3a1009", "#4a1d12", "#5c4238", "#ff8a2a"], "melted"),
  ],
  ice: [
    one("snowball", ["#b8c8d4", "#e4ecf1", "#fbfdfe", "#90a8ba"], "smooth"),
    one("blue glaciers", ["#1f5878", "#6fb0cc", "#e2f2f7", "#123c58"], "cracks"),
    one("cracked shell", ["#b7a88e", "#e6dcc8", "#faf6ec", "#8a3f22"], "veins"),
    one("frozen plains", ["#8a5a3e", "#d8b694", "#f8ecd8", "#5a3424"], "patches"),
    one("dirty ice", ["#4a4c50", "#8e9294", "#d4d8d8", "#5c4c3e"], "craters"),
  ],
  sea: [
    one("deep blue", ["#5c5a48", "#8a8264", "#b8ae90", "#4c5a48"], "", [0.8, 0.95, 1.35]),
    one("turquoise", ["#7a6a4c", "#c0a878", "#ead8ac", "#6a7a4c"], "", [0.75, 1.75, 1.35]),
    one("green water", ["#3e4430", "#6c7450", "#a0a47c", "#38502c"], "", [1.5, 1.45, 0.6]),
    one("dark water", ["#2c2a2a", "#54504c", "#8c8680", "#3a3634"], "", [0.75, 0.62, 0.55]),
  ],
  green: [
    one("mild", ["#7a6a48", "#9a8658", "#b8a888", "#86603c"]),
    one("red soil", ["#7c3a22", "#b0623a", "#d8a278", "#8a4a2c"], "", [0.9, 1.25, 1.1]),
    one("dry plains", ["#8a7238", "#c0a258", "#e4d09a", "#94703a"], "dunes", [0.8, 1.3, 1.25]),
    one("dark shores", ["#3a3836", "#66605a", "#9c948a", "#4a3e34"], "", [0.85, 0.9, 1.2]),
  ],
  giant: [["wide belts", "jove"], ["pale gold", "cream"], ["rust belts", "rust"], ["deep blue", "deep"], ["sea green", "teal"], ["white storms", "storm"], ["amber", "amber"], ["slate", "slate"], ["pale green", "jade"], ["night blue", "ink"], ["salmon", "salmon"]].map(([name, globe]) => Object.freeze({ name, globe })),
});
const HOT = Object.freeze([["glowing hot", "ember"], ["scorched", "scorched"]].map(([name, globe]) => Object.freeze({ name, globe }))), HOT_FROM = 480;
// (Nova Prime has maps of its own, and is like no other. The swamp planet is wet all over, in the colours of worldThemes.js: its animals are lifeWild.js's.)
// (`face`: which side of it he sees first, in radians: there the red world shows land and sea, and the thunder world the heart of its lightning.)
// The one giant with a picture of its own, and winds of its own (windsGl.js): it is like no other either. `moon`: what the moon of it that he lands on looks like (worldMaps.js); `bare`: no rings; `lean`: how it leans on the map, and `side` where its light comes from near by (exotic.js), so that its eyes are seen; `finds`: what its card says is to be seen there, which speaks of no rings.
export const VIOLET = "p:r165-8:5";
const violet = Object.freeze({ name: "", globe: "violet", moon: "silver", bare: true, lean: -1, side: [-0.62, 0.1, 0.78], finds: Object.freeze(["Moons of its own, dozens of them.", "A storm that would swallow the Earth."]) });
// Three giants from the owner's own models: a thunder world with lightning all through its clouds, a violet one with ghosts of light in it, and a blue one with peach coloured cloud. And one like old copper, round the oldest star near the Sun. (Their colours and their lightning: globes.js.)
const storm = (globe, seed, moon, ...finds) => Object.freeze({ name: "", globe: `${globe}:${seed}`, moon, bare: true, finds: Object.freeze(finds) });
const OWN = [["p:barnards-star:5", Object.freeze({ ...storm("thunder", 21, "slate", "Lightning that never stops, all through its clouds.", "One heart of white light, wider than the Earth."), face: 1.95 })], ["p:wolf-359:5", storm("wraith", 8, "sulphur", "A yellow moon with lakes of lava, sunk deep into its crust.", "Fountains of frost, kilometres high.")], ["p:kapteyns-star:4", storm("copper", 11, "patina", "Cloud in the green and brown of old copper.", "Storms that were turning before there was an Earth.")], ["p:epsilon-indi:3", storm("azure", 5, "cream", "Blue cloud all the way down, with peach coloured banks on it.", "Storms as wide as the Earth.")]];
const kept = new Map([...OWN, [NOVA, Object.freeze({ ...TYPES.green[0], name: "" })], [SWAMP, one("one great swamp", themeOf(SWAMP).paint, "", themeOf(SWAMP).sea)], [ROSE, one("rose salt lakes", themeOf(ROSE).paint, "", themeOf(ROSE).sea)], [BASALT, Object.freeze({ ...EXOTIC.twins, paint: themeOf(BASALT).paint, sea: themeOf(BASALT).sea })], [SPRINGS, one("hot springs", themeOf(SPRINGS).paint, "", themeOf(SPRINGS).sea)], [LILY_SEA, one("a sea of lilies", themeOf(LILY_SEA).paint, "", themeOf(LILY_SEA).sea)], [MOLTEN, one("a molten crust", themeOf(MOLTEN).paint, "crust")], [FROZEN_SEA, one("a frozen sea", themeOf(FROZEN_SEA).paint, "cracks")], [REEF, one("a coral land", themeOf(REEF).paint, "patches", themeOf(REEF).sea)], [GLADE, Object.freeze({ ...EXOTIC.living, paint: themeOf(GLADE).paint, sea: themeOf(GLADE).sea })], [MACHINE, one("a lost works", themeOf(MACHINE).paint, "patches")], [RED_SEA, Object.freeze({ ...one("red land", themeOf(RED_SEA).paint, "", themeOf(RED_SEA).sea), face: 1.95 })], [GLASS, Object.freeze({ ...one("glass", themeOf(GLASS).paint, "", themeOf(GLASS).sea), odd: GLASSY, side: [0.62, 0.3, 0.72], face: -1.2 })]]), ALWAYS = kept.size;
/** How a world that is the home of some people looks: the numbers its ball is drawn with, near by and as a small one, or null for any other world. As worldLook.js barsNow has them. */
const part = ([air, warmth, water, life]) => Object.freeze({ air: air / 100, warmth: warmth / 100, water: water / 100, life: life / 100 }), worn = new Map(Object.entries(HOME_LOOKS).map(([name, { air, water, haze }]) => [name, Object.freeze({ near: part(air), far: part([Math.max(haze, water ? 24 : 0), 78, water, 0]) })]));
export const homeBars = (home) => worn.get(home) || null;
/** Which of its kind a world is, or how the home of some people looks (`home`: a name of HOME_LOOKS): { key, kind, warm, twinOf } in, a row of TYPES out; for a giant with `globe`, what its skin is called in globes.js. */
export const typeOf = ({ key, kind, warm = 0, twinOf = "", home = "" }) => {
  if (HOME_LOOKS[home]) return HOME_LOOKS[home];
  if (key === VIOLET) return violet; if (kept.has(key)) return kept.get(key); const all = kind === "giant" && warm > HOT_FROM ? HOT : TYPES[kind] || TYPES.rock, it = exoticOf({ key, kind, warm, twinOf }) || all[Math.floor(madeGround({ key, kind }).paint * all.length)];
  const own = kind === "giant" ? Object.freeze({ ...it, globe: `${it.globe}:${seedOf(key) % 9973}` }) : it; if (kept.size > 3000) kept.delete([...kept.keys()][ALWAYS]); kept.set(key, own); return own;
};
