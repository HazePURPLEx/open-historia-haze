/*! Open Historia — what lives on the worlds of other stars: a trial © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A TRIAL FOR A DESIGN. Nothing in the game uses this file. What it is for: docs/integration/space-age/next/life.md.
//
// lifeOf(world) gives everything that lives on one world, from the world alone (stars.js worldsRound), so it is the same each time he comes back and nothing
// of it has to be kept. Pure: no AI, no clock, no chance that isn't thrown from the world's key.
//
// What makes it hang together, in this order:
//   1. the world says how much can live there (its kind, its warmth, its air) and what it is like (how heavy he is there, the colour of its star)
//   2. all animals of a world are cousins: they share a number of limbs, a number of eyes and a skin, as ours have four limbs and two eyes
//   3. every animal eats something that is really there, by name
import { sameDice } from "../../../src/runtime/space/age/galaxyShape.js";
import { starNamed } from "../../../src/runtime/space/age/stars.js";

// --- The numbers -------------------------------------------------------------------------------------------------------------------------------------------
export const LIFE_DIALS = Object.freeze({
  // Of a hundred worlds of a kind: how many have anything living, and how many have animals.
  green: { lives: 100, animals: 100 }, sea: { lives: 90, animals: 70 }, ice: { lives: 50, animals: 30 }, giant: { lives: 40, animals: 20 }, lava: { lives: 5, animals: 0 },
  mild: { lives: 55, animals: 25 }, // rock from `from` to `to` degrees (kelvin, with no air)
  harsh: { lives: 12, animals: 2 }, // rock that is hotter or colder
  from: 200, to: 330,
  // How many kinds are worth finding on one: from, to. (There are always more that nobody would stop for.)
  kinds: { green: [8, 12], sea: [6, 10], ice: [2, 5], giant: [2, 4], lava: [1, 2], mild: [2, 5], harsh: [1, 2] },
  // Of a hundred kinds: how many give something that is of use.
  useful: 18,
});

// --- Dice ----------------------------------------------------------------------------------------------------------------------------------------------------
const seedOf = (text) => { let n = 2166136261; for (let at = 0; at < text.length; at += 1) n = Math.imul(n ^ text.charCodeAt(at), 16777619); n = Math.imul(n ^ (n >>> 15), 2246822507); return (n ^ (n >>> 13)) >>> 0; };
export const diceFor = (text) => {
  const roll = sameDice(seedOf(text));
  const pick = (list) => list[Math.floor(roll() * list.length)];
  // One of { key: weight }.
  const weigh = (weights) => { const all = Object.entries(weights).filter(([, w]) => w > 0); let at = roll() * all.reduce((sum, [, w]) => sum + w, 0); for (const [key, w] of all) if ((at -= w) < 0) return key; return all[all.length - 1][0]; };
  const between = (a, b) => a + (b - a) * roll(), whole = (a, b) => a + Math.floor(roll() * (b - a + 1)), hundred = (n) => roll() * 100 < n;
  return { roll, pick, weigh, between, whole, hundred };
};

// --- The world, as life finds it -----------------------------------------------------------------------------------------------------------------------------
// What a plant looks like is mostly its star's light: under a dim red star it has to be dark to live, under a white one it throws light away.
const LEAF = Object.freeze({ red: ["black", "dark brown", "deep red"], orange: ["dark olive", "rust brown", "deep green"], yellow: ["green", "yellow green", "ochre", "blue green"], white: ["silver grey", "pale blue green", "straw"], giant: ["dark olive", "rust brown", "ochre"], dead: ["black", "ash grey"] });
export const worldFor = (world, exotic = "") => {
  const { kind, warm } = world, star = starNamed(world.star), sort = kind === "rock" ? (warm >= LIFE_DIALS.from && warm <= LIFE_DIALS.to ? "mild" : "harsh") : kind;
  return { sort, pull: kind === "giant" ? 0.15 : Math.max(0.3, world.heavy ** 0.46), star: star?.look || "yellow", leaf: LEAF[star?.look] || LEAF.yellow, dark: ["ice", "giant"].includes(kind) || exotic === "living", exotic };
};
const NONE = new Set(["diamond", "broken", "tail"]); // of the exotic worlds, those nothing lives on
const PLACES = Object.freeze({
  green: { land: ["on the open plains", "at the forest edge", "on the river banks", "on the high ground", "in the deep forest", "in the marshes"], water: ["in the shallow sea", "in the rivers", "in the open sea"], air: ["over the forest", "along the sea cliffs"] },
  sea: { land: ["on the islands", "on the black beaches"], water: ["in the open water", "in the shallows round the islands", "among the floating mats"], air: ["round the island cliffs"] },
  mild: { land: ["in the old river beds", "on the salt flats", "in the mouths of caves", "on the canyon floors"], water: ["in the last pools"], air: [] },
  harsh: { land: ["in the cracks, out of the wind", "in the shade of the cliffs"], water: [], air: [] },
  ice: { land: [], water: ["in the sea under the ice", "by the warm springs on the sea floor", "on the underside of the ice"], air: [] },
  giant: { land: [], water: ["in the sea under the ice of its largest moon", "by the warm springs of its largest moon"], air: [] },
  lava: { land: ["on the dark side"], water: [], air: [] },
});

// --- What there is to be --------------------------------------------------------------------------------------------------------------------------------------
// `say`: how it is told; `nouns`: what settlers call it; `big`: its usual length in metres, from and to.
const PLANTS = Object.freeze({
  crown: { on: "land", big: [6, 40], say: "a tall trunk under one wide crown", nouns: ["parasol", "crownwood", "shadewood", "canopy"] },
  fan: { on: "land", big: [2, 18], say: "flat fans that turn with the sun", nouns: ["fan", "sailwood", "turnleaf", "bannerleaf"] },
  spire: { on: "land", big: [5, 60], say: "one bare spire with a skirt of leaves", nouns: ["spire", "mastwood", "needlewood", "pole"] },
  ball: { on: "land", big: [0.5, 5], say: "a ball full of water on a short foot", nouns: ["cask", "waterball", "jugplant", "swellroot"] },
  feather: { on: "land", big: [0.5, 9], say: "plumes that close when anything touches them", nouns: ["plume", "featherbrush", "closeleaf", "quillgrass"] },
  arch: { on: "land", big: [2, 15], say: "stems that bend over and root again, arch after arch", nouns: ["archwood", "hoopvine", "bridgeroot", "walking vine"] },
  mat: { on: "any", big: [0.02, 0.3], say: "a thick mat that covers the ground", nouns: ["carpet", "crust", "moss-felt", "rug"] },
  ribbon: { on: "water", big: [3, 80], say: "ribbons that reach up to the light", nouns: ["ribbonweed", "streamer", "tidewood", "longweed"] },
  reef: { on: "water", big: [0.5, 30], say: "a hard reef that it builds itself", nouns: ["reefstone", "stackreef", "shelfreef", "towerreef"] },
  tube: { on: "water", big: [0.5, 12], say: "tubes that drink the warm water", nouns: ["pipewood", "chimney reed", "organpipe", "springtube"] },
});
// `legs`: which numbers of limbs it can be made with.
const ANIMALS = Object.freeze({
  walker: { on: "land", big: [0.4, 14], legs: [4, 6, 8], say: "walks on {legs} long legs", nouns: ["strider", "longshank", "plodder", "ambler", "treader"] },
  runner: { on: "land", big: [0.5, 5], legs: [2, 4, 3], say: "runs on {legs} legs", nouns: ["courser", "bolter", "racer", "darter"] },
  low: { on: "land", big: [0.2, 7], legs: [6, 8, 4, 10], say: "goes low to the ground on {legs} short legs", nouns: ["creeper", "bellyback", "trundler", "groundling"] },
  shell: { on: "land", big: [0.1, 6], legs: [6, 5, 8, 4, 10], say: "carries a domed shell on {legs} legs", nouns: ["domeback", "shieldback", "kettleback", "roofback"] },
  round: { on: "land", big: [0.2, 9], legs: [3, 5, 6], say: "has no front or back, only {legs} legs round a middle", nouns: ["tripod", "wheelstep", "tablefoot", "turnabout"] },
  foot: { on: "land", big: [0.1, 4], legs: [0], skins: ["slick", "hide"], say: "glides on one broad foot", nouns: ["slider", "smoothfoot", "polisher", "flowback"] },
  burrow: { on: "land", big: [0.2, 12], legs: [0, 6, 8], say: "lives in tunnels of its own", nouns: ["borer", "delver", "underminer", "sandthreader"] },
  spindle: { on: "water", big: [0.2, 30], legs: [2, 4, 6], say: "swims with {legs} fins", nouns: ["finner", "lancer", "keelback", "drifter"] },
  sheet: { on: "water", big: [0.4, 24], legs: [0], skins: ["slick", "scales", "hide"], say: "flies through the water like a sheet in the wind", nouns: ["mantle", "sheet", "blanketfin", "underkite"] },
  bell: { on: "water", big: [0.1, 15], legs: [0], skins: ["slick"], say: "opens and shuts like a bell", nouns: ["bell", "lampshade", "pulser", "bonnet"] },
  ribbonfish: { on: "water", big: [0.5, 40], legs: [0], skins: ["slick", "scales"], say: "is long and flat, and swims in slow bends", nouns: ["ribbon", "windler", "loopfin", "slowbend"] },
  arms: { on: "water", big: [0.2, 12], legs: [5, 6, 8, 10], say: "pulls itself along with {legs} arms", nouns: ["grasper", "knotarm", "climber", "handler"] },
  wing: { on: "air", big: [0.1, 6], legs: [2, 4], skins: ["hide", "down", "scales"], say: "flies on {legs} wings of skin", nouns: ["skinwing", "gustwing", "flitter", "cliffwing"] },
  bag: { on: "air", big: [0.3, 25], legs: [0], skins: ["hide", "slick", "down"], say: "hangs in the air from a bag of its own gas", nouns: ["floater", "skybladder", "lantern", "cloudback"] },
});
const SKINS = Object.freeze({ hide: { say: "bare hide", words: ["wrinkled", "leather", "bald"] }, plates: { say: "overlapping plates", words: ["plated", "tiled", "slate"] }, scales: { say: "fine scales", words: ["scaled", "polished", "glint"] }, down: { say: "short down", words: ["woolly", "soft", "velvet"] }, quills: { say: "quills that lie flat", words: ["quilled", "bristle", "thorn"] }, slick: { say: "wet, smooth skin", words: ["slick", "glass", "oiled"] } });
const COLOURS = Object.freeze(["sand", "slate", "rust", "bone", "ash", "olive", "umber", "chalk", "soot", "clay", "moss", "copper", "ink", "pale", "straw", "flint"]);
// Told only of those it can be true of.
const HABITS = Object.freeze([
  { on: ["land"], group: ["herd"], say: "The herd walks the same road every year, and has worn it a metre deep", words: ["roadmaking", "wandering"] },
  { on: ["land"], group: ["herd", "family"], say: "At night they stand in a ring with the small ones inside", words: ["ringing", "watchful"] },
  { on: ["land", "air"], group: ["pair"], say: "Pairs stay together for life, and answer each other over miles", words: ["calling", "twosome"] },
  { on: ["land"], group: ["alone"], say: "It stands so still that plants grow on its back", words: ["standing", "mossback"] },
  { on: ["land", "water"], group: ["alone", "pair"], say: "It buries what it kills and comes back for it in the cold season", words: ["hoarding", "burying"], role: ["hunter", "scavenger"] },
  { on: ["land"], group: ["family", "herd"], say: "They build walls of mud against the wind and mend them every spring", words: ["walling", "mason"] },
  { on: ["land", "water", "air"], group: ["herd", "swarm"], say: "Thousands of them turn at the same moment, and nobody knows which one begins", words: ["turning", "thousandfold"] },
  { on: ["land", "water"], group: ["alone", "family"], say: "It follows people about, and has never been known to harm one", words: ["curious", "following"], role: ["grazer", "sifter", "scavenger"] },
  { on: ["land"], group: ["alone", "pair", "family"], say: "It sleeps for eight years and is awake for one", words: ["sleeping", "eighth-year"] },
  { on: ["water"], group: ["herd", "swarm", "family"], say: "They sing, very low, and the sound goes half way round the world", words: ["singing", "humming"] },
  { on: ["water"], group: ["alone", "pair"], say: "Its back is so broad that other things live on it", words: ["island", "harbour"], big: 6 },
  { on: ["water"], dark: true, group: ["alone", "pair", "family", "herd", "swarm"], say: "It makes light of its own, and each one has its own pattern", words: ["lamplit", "signal"] },
  { on: ["land", "air"], dark: true, group: ["alone", "pair", "family", "herd", "swarm"], say: "At night it glows where it has been hurt or is afraid", words: ["glowing", "ember"] },
  { on: ["air"], group: ["herd", "swarm", "family"], say: "They never land. They sleep and give birth up there", words: ["neverland", "endless"] },
  { on: ["land", "air"], group: ["alone", "pair"], say: "It copies any sound it hears, engines too", words: ["mocking", "echo"] },
  { on: ["water", "land"], group: ["alone"], say: "It is older than anything else that lives there: some have two thousand rings in their shell", words: ["ancient", "elder"], plan: ["shell", "low", "spindle"] },
  { on: ["land"], group: ["swarm"], say: "Alone it is nothing. A hundred thousand together strip a valley in a night", words: ["stripping", "valley"], role: ["grazer"] },
  { on: ["land"], group: ["family", "pair", "herd"], say: "The old ones feed the sick", words: ["gentle", "kindly"], role: ["grazer", "sifter"] },
  { on: ["land", "water", "air"], group: ["pair", "alone"], say: "It changes its colour with the weather, a day before the weather comes", words: ["weather", "forecast"] },
  { on: ["land", "water"], group: ["family", "alone"], say: "It carries stones about, and always the same ones", words: ["stonebearing", "pebble"] },
]);
const PLANT_HABITS = Object.freeze([
  { say: "All of them flower on one day, every eleven years", words: ["eleventh-year", "one-day"] }, { say: "It moves a hand's width a day, towards water", words: ["walking", "thirsting"] }, { say: "It rings like glass in the wind", words: ["ringing", "chime"], on: "land" },
  { say: "A whole forest of it is one plant, joined below the ground", words: ["one-root", "joined"], on: "land" }, { say: "It eats what comes to drink from it", words: ["drinking", "hungry"], on: "land" }, { say: "It stores the day's heat, and small things gather round it at night", words: ["warm", "hearth"], on: "land" },
  { say: "Its seeds are carried by the wind for a thousand kilometres", words: ["windborne", "drifting"], on: "land" }, { say: "It shines at night when something walks through it", words: ["night", "lantern"], dark: true }, { say: "It grows only on the bones of what died there", words: ["bone", "grave"] },
  { say: "It opens at dusk and is shut before the first light", words: ["dusk", "evening"], on: "land" }, { say: "Every one of them leans the same way, and nobody knows why", words: ["leaning", "bowing"] }, { say: "It grows over anything left standing for a month", words: ["smothering", "covering"] },
]);
const USES = Object.freeze({ medicine: "Something in it stops infections", thread: "Its thread is stronger than steel", dye: "It gives a colour that never fades", food: "People can eat it, and like it", scent: "Its scent keeps people calm", stone: "It lays down a stone that jewellers want" });
const ROLES = Object.freeze({ grazer: "eats", sifter: "sifts the ground and the water for scraps of", hunter: "hunts", scavenger: "eats the dead of" });
const MANY = Object.freeze({ alone: "lives alone", pair: "lives in pairs", family: "lives in families of ten or so", herd: "lives in herds of hundreds", swarm: "comes in swarms" });
const COUNT = Object.freeze({ 2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 8: "eight", 10: "ten" });
const EYES = Object.freeze({ 0: "no eyes", 2: "two eyes", 3: "three eyes", 4: "four eyes", 6: "six eyes" });
const upper = (text) => text[0].toUpperCase() + text.slice(1);
export const longSaid = (m) => (m < 0.1 ? `${Math.max(1, Math.round(m * 100))} cm` : m < 1 ? `${Math.round(m * 20) * 5} cm` : m < 10 ? `${Math.round(m * 2) / 2} m` : `${Math.round(m)} m`);

// --- All that lives on one ------------------------------------------------------------------------------------------------------------------------------------
// { level: 0 nothing, 1 plants or crusts, 2 animals; world; stock; kinds: [{ id, name, plan, … }] }
export const lifeOf = (world, exotic = "") => {
  const about = worldFor(world, exotic), dials = LIFE_DIALS[about.sort], nothing = Object.freeze({ level: 0, about, stock: null, kinds: Object.freeze([]) });
  if (NONE.has(exotic)) return nothing;
  const say = diceFor(`${world.key}/life`), thrown = say.roll() * 100; if (thrown >= dials.lives) return nothing;
  const animals = thrown < dials.animals, many = say.whole(...LIFE_DIALS.kinds[about.sort]), places = PLACES[about.sort];
  // (What all the animals here have from one ancestor.)
  const skinOdds = about.sort === "green" || about.sort === "mild" ? { hide: 4, plates: 2, scales: 3, down: 3, quills: 2 } : { slick: 5, plates: 2, scales: 3, hide: 1 };
  const stock = Object.freeze({ legs: say.pick([4, 6, 6, 8, 3, 5]), eyes: Number(say.weigh(about.sort === "ice" || about.sort === "giant" ? { 0: 5, 2: 2, 4: 1 } : { 2: 3, 3: 2, 4: 3, 6: 1, 0: 0.5 })), skin: say.weigh(skinOdds), colours: Object.freeze([say.pick(COLOURS), say.pick(COLOURS), say.pick(COLOURS)]) });
  const kinds = [], used = new Set(), plansUsed = {}, habitsUsed = new Set();
  const named = (dice, words, nouns) => { let name = ""; for (let tries = 0; tries < 30; tries += 1) { name = `${dice.pick(words)} ${dice.pick(nouns)}`; const [a, b] = [name.split(" ")[0], name.split(" ").slice(1).join(" ")]; if (!used.has(name) && (tries > 20 || (!used.has(a) && !used.has(b)))) { used.add(a); used.add(b); break; } } used.add(name); return upper(name); };
  // (A plan already there twice comes up less and less.)
  const plan = (dice, from, medium) => dice.weigh(Object.fromEntries(Object.entries(from).filter(([, one]) => one.on === medium || one.on === "any").map(([key]) => [key, 1 / (1 + 6 * (plansUsed[key] || 0))])));
  const habit = (dice, all, fits) => { const left = all.filter((one) => !habitsUsed.has(one.say) && fits(one)); if (!left.length) return null; const one = dice.pick(left); habitsUsed.add(one.say); return one; };
  const size = (dice, [from, to], times) => Math.exp(dice.between(Math.log(from), Math.log(to))) * times;
  const use = (dice) => (dice.hundred(LIFE_DIALS.useful) ? dice.pick(Object.keys(USES)) : "");
  const plants = animals ? Math.max(1, Math.round(many * 0.35)) : many;
  for (let n = 1; n <= many; n += 1) {
    const dice = diceFor(`${world.key}/life/${n}`), rooted = n <= plants, media = Object.keys(places).filter((key) => places[key].length && !(rooted && key === "air"));
    const medium = dice.weigh(Object.fromEntries(media.map((key) => [key, about.sort === "sea" ? { land: 1, water: 5, air: 1 }[key] : { land: 5, water: 2, air: 1.2 }[key]]))), place = dice.pick(places[medium]);
    if (rooted) {
      const key = ["harsh", "lava"].includes(about.sort) ? "mat" : plan(dice, PLANTS, medium), is = PLANTS[key], does = habit(dice, PLANT_HABITS, (one) => (!one.on || one.on === medium) && (!one.dark || about.dark)), long = size(dice, is.big, key === "mat" || medium === "water" ? 1 : Math.min(2, about.pull ** -0.8)), colour = medium === "water" && about.dark ? "white" : dice.pick(about.leaf); plansUsed[key] = (plansUsed[key] || 0) + 1;
      const name = named(dice, [...(does?.words || []), colour.split(" ").at(-1)], is.nouns), good = use(dice);
      kinds.push(Object.freeze({ id: n, name, rooted: true, plan: key, medium, place, long, colour, habit: does?.say || "", use: good, says: `${upper(key === "ribbon" && ["ice", "giant"].includes(about.sort) ? "ribbons that sway over the warm springs" : is.say)}, ${colour}, up to ${longSaid(long)}, ${place}.${does ? ` ${does.say}.` : ""}${good ? ` ${USES[good]}.` : ""}` })); continue;
    }
    const key = plan(dice, ANIMALS, medium), is = ANIMALS[key]; plansUsed[key] = (plansUsed[key] || 0) + 1;
    // (What it can get at: in the water or out of it, as it is; and nothing far bigger than itself, unless that is dead.)
    const most = is.big[1], near = kinds.filter((one) => (one.medium === "water") === (medium === "water")), eaten = near.filter((one) => !one.rooted && one.long < most), role = eaten.length && dice.hundred(34) ? (dice.hundred(75) ? "hunter" : "scavenger") : dice.hundred(72) ? "grazer" : "sifter", food = dice.pick(["hunter", "scavenger"].includes(role) ? eaten : near.some((one) => one.rooted) ? near.filter((one) => one.rooted) : kinds.filter((one) => one.rooted));
    const legs = is.legs.includes(stock.legs) ? stock.legs : is.legs.reduce((best, one) => (Math.abs(one - stock.legs) < Math.abs(best - stock.legs) ? one : best)), own = size(dice, is.big, medium === "land" ? Math.min(1.8, about.pull ** -0.8) : place === "in the last pools" ? 0.15 : 1), long = role === "hunter" ? Math.max(own, food.long * dice.between(0.45, 1.3)) : own;
    const group = dice.weigh(role === "hunter" ? { alone: 4, pair: 3, family: 3 } : long > 6 ? { alone: 2, pair: 2, family: 3, herd: 2 } : long < 0.4 ? { family: 1, herd: 3, swarm: 4 } : { alone: 1, pair: 1, family: 3, herd: 4 });
    const wears = dice.hundred(85) ? stock.skin : dice.weigh(skinOdds), skin = !is.skins || is.skins.includes(wears) ? wears : is.skins[0], colour = dice.pick(stock.colours), does = habit(dice, HABITS, (one) => one.on.includes(medium) && one.group.includes(group) && (!one.dark || about.dark) && (!one.role || one.role.includes(role)) && (!one.plan || one.plan.includes(key)) && (!one.big || long >= one.big));
    const name = named(dice, [...(does?.words || []), dice.pick(SKINS[skin].words), colour], is.nouns), good = use(dice);
    kinds.push(Object.freeze({ id: n, name, rooted: false, plan: key, medium, place, long, legs, eyes: stock.eyes, skin, colour, group, role, food: food.id, habit: does?.say || "", use: good, says: `It ${is.say.replace("{legs}", COUNT[legs])}, is ${longSaid(long)} long, and has ${EYES[stock.eyes]} and ${SKINS[skin].say}, ${colour === "pale" ? "very pale" : `the colour of ${colour}`}. It ${MANY[group]} ${place} and ${ROLES[role]} the ${food.name.toLowerCase()}.${does ? ` ${does.say}.` : ""}${good ? ` ${USES[good]}.` : ""}` }));
  }
  return Object.freeze({ level: animals ? 2 : 1, about, stock: animals ? stock : null, kinds: Object.freeze(kinds) });
};
