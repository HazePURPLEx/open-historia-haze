/*! Open Historia — what is met on foot on the living worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Plants and animals here have bodies of their own (Game/Space/life/wild/). wildOn(place) says which of them live on a world: only those of its theme (THEMES), so that all that is met
// there belongs together. A world without a theme has none of them yet. It is the same each time he comes back, and nothing of it is kept.
// They stand in the book of life like everything else there (lifeFound.js), and before the rest, for they are seen from above. None of them hurts anybody.
// firsOn(place, bars): how thick firs stand there, 0 to 1. They are brought from the Earth to a world he makes green. Pure: no AI, no clock.
import { exoticKey } from "./exotic.js";
import { FROZEN_SEA } from "./frozenWorld.js";
import { GLADE } from "./gladeWorld.js";
import { homeWorlds } from "./homes.js";
import { lifeOf } from "./life.js";
import { LILY_SEA } from "./lilyWorld.js";
import { MOLTEN } from "./moltenWorld.js";
import { RED_SEA } from "./redSea.js";
import { REEF } from "./reefWorld.js";
import { starWorld } from "./stars.js";
import { SWAMP } from "./swampWorld.js";

export { SWAMP };
// `long`: how big it grows, in metres (a plant's height, an animal's length), for the book and for the picture; `on`: the kinds of world a plant can stand (stars.js KINDS).
const row = (id, key, name, long, says, more) => Object.freeze({ id: 100 + id, key, name, long, habit: "", use: "", medium: "land", place: "", says, wild: true, ...more });
const plant = (id, key, name, long, on, says) => row(id, key, name, long, says, { rooted: true, plan: "crown", on: Object.freeze(on) }), beast = (id, key, name, long, says, more = {}) => row(id, key, name, long, says, { rooted: false, plan: "low", ...more });
export const WILD = Object.freeze([
  plant(1, "mushroom", "Lantern cap", 14, ["green", "sea"], "A mushroom as tall as a house. The rim of its cap is alight all night, and whole woods of it can be seen from orbit."),
  plant(2, "cone", "Towerbud", 20, ["green", "sea"], "The tallest thing that grows there. It grows one orange bowl a year, each smaller than the last, and all of them shine after dark."),
  plant(3, "jelly", "Bellwood", 16, ["green", "sea"], "A trunk with a soft, clear bell on top that swells with rain. It sways in the least wind and shines when the sun is down."),
  plant(4, "egg", "Shellbloom", 3, ["green", "sea", "rock"], "Lilac petals round one pink bud. The bud lights up at dusk, and small things fly round it until dawn."),
  plant(5, "orb", "Lamp thistle", 2.5, ["green", "sea", "rock"], "A blue globe in a coat of thorns, with smaller ones on stalks above it. Each globe is a drop of water with something bright living in it."),
  plant(6, "fingers", "Reachweed", 2, ["green", "sea", "rock"], "Soft orange fingers that comb the wind for dust and eat what they catch. It grows on ground where nothing else will."),
  plant(7, "crystals", "Glassroot", 1.5, ["green", "sea", "rock", "ice"], "It draws salt out of the ground and lays it down in clear blades, which light up from below at night."),
  plant(8, "maw", "Snapper", 2.4, ["green"], "It is mostly mouth. Its head turns after whoever comes near, and it snaps at them. It has never been known to swallow anything as large as a person."),
  plant(18, "tshelf", "Terrace tree", 15, ["green", "sea"], "One trunk with five or six roofs, each below the last. Rain runs down from roof to roof, and what falls from the lowest feeds the roots."),
  plant(19, "tspike", "Quartzwood", 16, ["green", "sea"], "Its leaves are blades as hard as glass, in lilac and blue. When the wind turns, the whole tree rings."),
  plant(20, "tshell", "Barrel crown", 11, ["green", "sea"], "Its crown is rolled up like striped shells and keeps the rain of a whole year. Everything that lives near one comes there to drink."),
  plant(21, "tbulb", "Nightfruit tree", 14, ["green", "sea"], "Every fruit is as big as a person and nearly all water. They are dark blue by day, and by night one can read by them."),
  plant(22, "tcap", "Greencap", 13, ["green", "sea"], "A hundred stems grown into one trunk, under a green cap that never opens. The oldest are older than anything else alive there."),
  plant(23, "tplum", "Plum lantern", 13, ["green", "sea"], "It carries lilac globes on every branch. They come off in the first storm of the year and roll until they find wet ground."),
  plant(24, "tcrown", "Blue umbrella", 12, ["green", "sea"], "A flat crown of blue needles, wider than the tree is high. Its shade is the coolest place for miles."),
  plant(25, "tbud", "Emberbud", 14, ["green", "sea"], "Its buds never open. They are warm to the touch, and glow like coals from dusk on."),
  plant(46, "bloom", "Glass lily", 1.5, ["sea"], "Its petals are so thin that the sun shines through them. The giants out in the sea began as one of these."),
  plant(47, "amethyst", "Violet reef", 1.2, ["sea"], "A coral that lays down crystals in its own hollows. It keeps to the pools the sea leaves behind."),
  plant(32, "rtable", "Table coral", 14, ["green"], "It spreads its roofs flat to catch the light, one above another. The widest are as broad as a street of houses, and everything small lives in their shade."),
  plant(33, "rfan", "Red fan", 11, ["green"], "One great net, always set across the wind. It combs the air for what blows about in it, and by its fans one can tell where the wind comes from."),
  plant(34, "rhorn", "Bone thicket", 4, ["green"], "Pale branching horns, sharp at the ends. A thicket grows a finger's breadth a year, and some are older than any town on Earth."),
  plant(35, "rpipes", "Pipe sponge", 7, ["green"], "Open pipes that breathe in at the foot and out at the top. When the wind is right a whole field of them hums."),
  plant(36, "rdome", "Furrow dome", 3, ["green"], "A round stone that is alive on the outside. No two have the same furrows."),
  plant(37, "lglobe", "Lantern clock", 16, ["green"], "By day a ball of silver threads on a dark stem. At dusk a light comes on at the end of every thread, all of them within a minute."),
  plant(38, "lcrook", "Bell crook", 5, ["green"], "It bows until its lamps nearly touch the ground. Whoever walks by at night walks in its light."),
  plant(39, "lmoss", "Hearth moss", 1.4, ["green"], "Soft and dark, and warm to the touch. Its hairs are the first to light up in the evening and the last to go out."),
  plant(40, "ember", "Kindle bush", 2.6, ["green"], "It carries its buds shut for years, and the light inside them can be seen through the skin. They open all at once, for one day."),
  plant(41, "inferno", "Gaper", 4.2, ["green"], "It smells of nothing and moves for nobody. The teeth close on what falls in by itself, over a week or two."),
  plant(42, "lily", "Veil lily", 5, ["green"], "Its petals are thin enough to read through. At night the light gathers in its throat and runs out along the threads."),
  plant(43, "quantum", "Stair caps", 2.2, ["green"], "One root, a dozen caps, each a little higher than the one before. They light up from the lowest to the highest."),
  beast(9, "beetle", "Midnight stag beetle", 3, "A beetle as big as a horse, black as oil. It eats fallen wood, minds its own business, and walks away from anybody who comes too close.", { legs: 6 }),
  beast(10, "fly", "Marsh needler", 1.6, "It hangs over the wet ground on two pairs of wings and drinks sap through its long nose. It keeps its distance from people.", { legs: 4, medium: "air" }),
  beast(11, "giant", "Capwalker", 3.4, "A giant that grew out of the same stock as the mushrooms. It walks from wood to wood, very slowly, and new caps come up where it has stood."),
  beast(12, "croc", "Rootback", 5, "From above, its back can't be told from roots and moss. It lies still for days with its mouth open.", { legs: 4 }),
  beast(13, "worm", "Ringmaw", 4, "Most of it is under the mud. The end that shows is a ring of teeth, with which it grinds down dead wood."),
  beast(14, "spider", "Branchspinner", 2.6, "It looks like a fallen branch until it gets up. It never spun a web: it waits under a tree and passes for part of it.", { legs: 8 }),
  beast(15, "drifter", "Mire lantern", 2.2, "A jellyfish that lives in the air. It hangs over the swamp with its arms trailing, and lights it green at night.", { medium: "air" }),
  beast(16, "boar", "Mossback tusker", 2.8, "Moss grows on it because it never washes. It turns the mud over with its tusks for roots, and half of the plants there are sown that way.", { legs: 4 }),
  beast(17, "snail", "Shellwagon", 4.2, "A snail the size of a car. Its road stays shiny for a week, and smaller things follow it."),
  beast(27, "lava", "Cinderhorn", 5, "Its shell is black stone, and the fire in the cracks grows brighter with each breath. It lives on hot rock, which it scrapes off with its horn.", { legs: 6 }),
  beast(28, "wyvern", "Emberlance", 9, "Its wings are nine metres across. It circles high over the herds, and now and then comes down on them with its beak out. The herd closes up, horns outward, and it goes hungry again.", { legs: 4, medium: "air" }),
  beast(29, "rhino", "Rimehorn", 4.6, "Ice grows on its back all its life, and the oldest carry a whole ridge of it. They graze in herds on the frost that settles on bare stone, and scrape it off with the horn.", { legs: 4 }),
  beast(30, "wolf", "Hoarwolf", 2.2, "The fur along its back is frozen into feathers of ice, which ring softly when it runs. A pack goes round a herd for days and waits for one to fall behind.", { legs: 4 }),
  beast(31, "icespider", "Rift spider", 3.2, "It sits beside a crack in the ice for weeks, under its own frost, and waits for something to fall in. The lines on its back light up when it is cold enough to hunt.", { legs: 8 }),
  beast(44, "reaper", "Redscythe", 4, "Six legs, and two scythes it carries before it. It cuts open the red ground for the wet roots of the rock and wipes the blades clean on its jaws, first the one, then the other.", { legs: 6 }),
  beast(45, "dragon", "Mesa dragon", 9, "It sits on the highest rock it can find and watches a herd for half an hour. Then it comes down on it out of the Sun. The herd stands back to back with its scythes out, and it goes back to its rock.", { legs: 4 }),
  beast(48, "glowcrab", "Glow crab", 1.8, "It goes sideways, as crabs do anywhere, and picks at the rock with one claw after the other. Its green eyes shine by night.", { legs: 4 }),
  beast(49, "hermit", "House hermit", 3, "It pulls a stone shell along as its house, and swaps it when it finds a bigger one. It stops every few steps and feels about.", { legs: 4 }),
  beast(50, "slug", "Pool slug", 2.4, "It creeps from pool to pool while the tide is out, and tastes the way with the horns on its head."),
]);
// One world, one theme: only what belongs together lives on a world, in that world's few colours. `plants` and `beasts`: which, by name; `dye`: what each colour of their files turns into there (Game/Space/life/wild/dye.js:
// a hue, 0 to 360, and what a half light point of it becomes); `light`: the one colour that shines there by night; `grows`: where a plant differs from how it grows elsewhere (life/wild/scene.js PLANTS).
const THEMES = Object.freeze({
  // The swamp: deep teal, violet, and one light, cyan. Everything else is dark and wet.
  [SWAMP]: { plants: ["tcap", "mushroom", "tplum", "orb", "maw"], beasts: ["croc", "giant", "boar", "snail", "spider", "drifter"], light: "#5ff0e6",
    dye: { turns: [[0, "#4b2f68"], [26, "#403c66"], [46, "#2c6b70"], [80, "#1f7a78"], [150, "#0d5654"], [185, "#1f8a8c"], [215, "#17606e"], [250, "#3b2f6c"], [285, "#442660"], [330, "#5e2f78"]], pale: "#7d6aa8" }, grows: { tplum: { tall: [3, 9], cell: 17, part: 0.38, crooked: 0.24 }, orb: { cell: 10 }, mushroom: { glows: 0.35 } } },
  // The sea of lilies: what lives in the pools of its shore. They keep the colours of their files.
  [LILY_SEA]: { plants: ["bloom", "amethyst"], beasts: ["glowcrab", "hermit", "slug"], hot: true },
  // The molten world: black stone with fire in it, as the ground there is, and what hunts it. Nothing else could live on it (`hot`: though life.js may find nothing there), and nothing grows. They keep the colours of their files.
  [MOLTEN]: { plants: [], beasts: ["lava", "wyvern"], hot: true },
  // The reef: bone and coral red. They are made in these colours already (Game/Space/life/wild/reef.js; scripts/space-age/life/wild/pack.py).
  [REEF]: { plants: ["rtable", "rfan", "rhorn", "rpipes", "rdome", "ember", "inferno"], beasts: [] },
  // Living light: dark moss and silver by day, one soft yellow green by night. (`exotic`: it is one of exotic.js's, and has this life besides.)
  [GLADE]: { exotic: true, plants: ["lglobe", "lcrook", "lmoss", "lily", "quantum"], beasts: [], light: "#d6f59a" },
  // The frozen sea: white and blue, and one light, ice blue. `dark`: nearly all that lives there lives in the dark under the ice, and these on top of it. `owns`: the animals keep the colours of their files, which are this world's already; `skin`: how they take the light there (life/wild/stuff.js).
  [FROZEN_SEA]: { dark: true, plants: ["crystals"], beasts: ["rhino", "wolf", "icespider"], owns: true, skin: "cold", light: "#7fe6ff", dye: { turns: [[0, "#2f6f94"], [60, "#4f97bf"], [180, "#8fe2f6"], [220, "#5fb4dc"], [285, "#3f8fc0"], [320, "#3a86b8"]], pale: "#a9d4ea" },
    grows: { crystals: { tall: [1.6, 24], cell: 15, reach: 900, grove: 150, part: 0.62, crooked: 0.3, glows: 0.55, sunk: 0.27, varied: 1 } } },
  // The red desert by the blue sea: what lives there is red as the ground or brown as the rock. Nothing that has a body here grows on it.
  [RED_SEA]: { plants: [], beasts: ["reaper", "dragon"], owns: true, skin: "sand" },
});
const NONE = Object.freeze({ plants: Object.freeze([]), beasts: Object.freeze([]) }), made = new Map(); let homes = null;
// (Asked for only once somebody asks: homes.js and this one wait for each other as they load.)
const isHome = (place) => (homes ||= new Set(homeWorlds())).has(place);
const work = (place) => {
  const theme = THEMES[place], ball = theme && !isHome(place) ? starWorld(place) : null; if (!ball || (exoticKey(ball) && !theme.exotic)) return NONE; const life = lifeOf(ball); if ((!life.level && !theme.hot) || (life.about.dark && !theme.dark)) return NONE;
  return Object.freeze({ ...theme, plants: Object.freeze(WILD.filter(({ key }) => theme.plants.includes(key)).sort((a, b) => b.long - a.long)), beasts: Object.freeze(WILD.filter(({ key }) => theme.beasts.includes(key))) });
};
/** Which of WILD live on a world: { plants, beasts }, and in what colours: { dye, light, grows } (THEMES), if it has any of its own. */
export const wildOn = (place) => { if (!THEMES[place]) return NONE; if (!made.has(place)) made.set(place, work(place)); return made.get(place); };
/** How thick firs stand on a world, 0 for none to 1. `bars`: its four, 0 to 1 (green.js). */
export const firsOn = (place, bars) => {
  const ball = starWorld(place); if ((ball?.bars[3] ?? 0) > 0 || !(bars.life > 0.25) || isHome(place)) return 0; return Math.min(1, 0.45 + (1 - Math.min(1, bars.warmth)) * 1.6);
};
