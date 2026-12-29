/*! Open Historia — what is met on foot on the living worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sixteen plants and nine animals have bodies of their own (Game/Space/life/wild/). wildOn(place) says which of them live on a world, from the world alone, so it is the same each time
// he comes back and nothing of it is kept:
//   plants   on every world with life out in the open: so many tall and so many low ones (PLANTS_ON), a mix of its own for each world. The snapper only where the air is good
//   beetles  on green worlds with animals, away from where the Thrum and the Ordin fight
//   the swamp animals   on SWAMP, and nowhere else (THEMES)
// They stand in the book of life like everything else there (lifeFound.js), and before the rest, for they are seen from above. None of them hurts anybody.
// firsOn(place, bars): how thick firs stand there, 0 to 1. They are brought from the Earth to a world he makes green, and something very like them grows on cold seas with life. Pure: no AI, no clock.
import { exoticKey } from "./exotic.js";
import { homeWorlds } from "./homes.js";
import { diceFor, lifeOf } from "./life.js";
import { regionOfStar, starOf, starWorld } from "./stars.js";
import { SWAMP } from "./swampWorld.js";

export { SWAMP };
const JUNGLE = "p:tau-ceti:3", WAR = new Set([2, 8, 14, 16]), PLANTS_ON = Object.freeze({ green: [3, 2], sea: [2, 2], rock: [0, 2] }), TALL = 6, COLD_SEA = 270;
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
  plant(7, "crystals", "Glassroot", 1.5, ["green", "sea", "rock"], "It draws salt out of the ground and lays it down in clear blades, which light up from below at night."),
  plant(8, "maw", "Snapper", 2.4, ["green"], "It is mostly mouth. Its head turns after whoever comes near, and it snaps at them. It has never been known to swallow anything as large as a person."),
  plant(18, "tshelf", "Terrace tree", 15, ["green", "sea"], "One trunk with five or six roofs, each below the last. Rain runs down from roof to roof, and what falls from the lowest feeds the roots."),
  plant(19, "tspike", "Quartzwood", 16, ["green", "sea"], "Its leaves are blades as hard as glass, in lilac and blue. When the wind turns, the whole tree rings."),
  plant(20, "tshell", "Barrel crown", 11, ["green", "sea"], "Its crown is rolled up like striped shells and keeps the rain of a whole year. Everything that lives near one comes there to drink."),
  plant(21, "tbulb", "Nightfruit tree", 14, ["green", "sea"], "Every fruit is as big as a person and nearly all water. They are dark blue by day, and by night one can read by them."),
  plant(22, "tcap", "Greencap", 13, ["green", "sea"], "A hundred stems grown into one trunk, under a green cap that never opens. The oldest are older than anything else alive there."),
  plant(23, "tplum", "Plum lantern", 13, ["green", "sea"], "It carries lilac globes on every branch. They come off in the first storm of the year and roll until they find wet ground."),
  plant(24, "tcrown", "Blue umbrella", 12, ["green", "sea"], "A flat crown of blue needles, wider than the tree is high. Its shade is the coolest place for miles."),
  plant(25, "tbud", "Emberbud", 14, ["green", "sea"], "Its buds never open. They are warm to the touch, and glow like coals from dusk on."),
  beast(9, "beetle", "Midnight stag beetle", 3, "A beetle as big as a horse, black as oil. It eats fallen wood, minds its own business, and walks away from anybody who comes too close.", { legs: 6 }),
  beast(10, "fly", "Marsh needler", 1.6, "It hangs over the wet ground on two pairs of wings and drinks sap through its long nose. It keeps its distance from people.", { legs: 4, medium: "air" }),
  beast(11, "giant", "Capwalker", 3.4, "A giant that grew out of the same stock as the mushrooms. It walks from wood to wood, very slowly, and new caps come up where it has stood."),
  beast(12, "croc", "Rootback", 5, "From above, its back can't be told from roots and moss. It lies still for days with its mouth open.", { legs: 4 }),
  beast(13, "worm", "Ringmaw", 4, "Most of it is under the mud. The end that shows is a ring of teeth, with which it grinds down dead wood."),
  beast(14, "spider", "Branchspinner", 2.6, "It looks like a fallen branch until it gets up. It never spun a web: it waits under a tree and passes for part of it.", { legs: 8 }),
  beast(15, "drifter", "Mire lantern", 2.2, "A jellyfish that lives in the air. It hangs over the swamp with its arms trailing, and lights it green at night.", { medium: "air" }),
  beast(16, "boar", "Mossback tusker", 2.8, "Moss grows on it because it never washes. It turns the mud over with its tusks for roots, and half of the plants there are sown that way.", { legs: 4 }),
  beast(17, "snail", "Shellwagon", 4.2, "A snail the size of a car. Its road stays shiny for a week, and smaller things follow it."),
]);
// One world, one theme: only what belongs together lives on a world, in that world's few colours. `plants` and `beasts`: which, by name; `dye`: what each colour of their files turns into there (Game/Space/life/wild/dye.js:
// a hue, 0 to 360, and what a half light point of it becomes); `light`: the one colour that shines there by night; `grows`: where a plant differs from how it grows elsewhere (life/wild/scene.js PLANTS).
const THEMES = Object.freeze({
  // The swamp: deep teal, violet, and one light, cyan. Everything else is dark and wet.
  [SWAMP]: { plants: ["tcap", "mushroom", "tplum", "orb", "maw"], beasts: ["croc", "giant", "boar", "snail", "spider", "drifter"], light: "#5ff0e6",
    dye: { turns: [[0, "#4b2f68"], [26, "#403c66"], [46, "#2c6b70"], [80, "#1f7a78"], [150, "#0f6462"], [185, "#3fc9c6"], [215, "#17606e"], [250, "#3b2f6c"], [285, "#442660"], [330, "#5e2f78"]], pale: "#7d6aa8" }, grows: { tplum: { tall: [4, 8], cell: 14 }, orb: { cell: 9 } } },
});
const NONE = Object.freeze({ plants: Object.freeze([]), beasts: Object.freeze([]) }), made = new Map(); let homes = null;
// (Asked for only once somebody asks: homes.js and this one wait for each other as they load.)
const isHome = (place) => (homes ||= new Set(homeWorlds())).has(place);
const work = (place) => {
  const ball = place && !isHome(place) ? starWorld(place) : null; if (!ball || !PLANTS_ON[ball.kind] || exoticKey(ball)) return NONE;
  const life = lifeOf(ball); if (!life.level || life.about.dark || life.about.sort === "harsh") return NONE;
  const theme = THEMES[place]; if (theme) return Object.freeze({ ...theme, plants: Object.freeze(WILD.filter(({ key }) => theme.plants.includes(key)).sort((a, b) => b.long - a.long)), beasts: Object.freeze(WILD.filter(({ key }) => theme.beasts.includes(key))) });
  const dice = diceFor(`${place}/wild`), left = WILD.filter((one) => one.on?.includes(ball.kind) && one.key !== "maw"), plants = ball.kind === "green" ? WILD.filter(({ key }) => key === "maw") : [];
  const tall = left.filter(({ long }) => long > TALL), low = left.filter(({ long }) => long <= TALL); [tall, low].forEach((from, n) => { for (let k = 0; k < PLANTS_ON[ball.kind][n] && from.length; k += 1) plants.push(...from.splice(Math.floor(dice.roll() * from.length), 1)); });
  const beasts = ball.kind === "green" && (place === JUNGLE || (life.level > 1 && !WAR.has(regionOfStar(starOf(place))))) ? WILD.filter(({ key }) => key === "beetle") : [];
  return Object.freeze({ plants: Object.freeze(plants.sort((a, b) => b.long - a.long)), beasts: Object.freeze(beasts) });
};
/** Which of WILD live on a world: { plants, beasts }, and in what colours: { dye, light, grows } (THEMES), if it has any of its own. */
export const wildOn = (place) => { let its = made.get(place); if (!its) { if (made.size > 2000) made.clear(); its = work(place); made.set(place, its); } return its; };
/** How thick firs stand on a world, 0 for none to 1. `bars`: its four, 0 to 1 (green.js). */
export const firsOn = (place, bars) => {
  const ball = starWorld(place); if (ball && wildOn(place).plants.length && ball.kind === "sea" && ball.warm < COLD_SEA) return 0.8;
  if ((ball?.bars[3] ?? 0) > 0 || !(bars.life > 0.25) || isHome(place)) return 0; return Math.min(1, 0.45 + (1 - Math.min(1, bars.warmth)) * 1.6);
};
