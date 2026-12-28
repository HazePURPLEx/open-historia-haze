/*! Open Historia — the young peoples of the galaxy: a trial © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A TRIAL FOR A DESIGN. Nothing in the game uses this file. What it is for: docs/integration/space-age/next/life.md.
//
// PEOPLES: thirty of them, each on one world of its own, always the same ones. Who they are is dealt like cards and not thrown like dice, so that each way of
// living, body, wish and fear is had by a few and no two peoples share more than a little.
//
// How they climb: `points` go up every day by what they are (`pace`) times how they are dealt with, both whole numbers in hundredths, so a year in one skip and
// in 365 comes to the same to the last digit. Once a year, on 1 January, something may set them back. A people nobody has touched is worked out from the date
// alone; only one that somebody deals with is kept (`stateOf`). Pure: no AI.
import { besideRegion, REGIONS, sameDice, SUN } from "../../../src/runtime/space/age/galaxyShape.js";
import { starsIn } from "../../../src/runtime/space/age/farStars.js";
import { worldsRound } from "../../../src/runtime/space/age/stars.js";
import { diceFor } from "./life.js";

// --- The numbers -----------------------------------------------------------------------------------------------------------------------------------------------
export const PEOPLE_COUNT = 30;
export const CLIMB = Object.freeze({
  steps: Object.freeze(["tools", "cities", "machines", "first flight", "the stars"]),
  // Years from each step to the next for a people of middling pace whom nobody helps.
  years: Object.freeze([500, 220, 90, 70]),
  // How many of the thirty stand at each on 1 January 2016.
  begin: Object.freeze([11, 9, 7, 3, 0]),
  pace: Object.freeze([70, 140]), // hundredths, the slowest and the quickest
  // How fast they climb, in hundredths, by how they are dealt with; and what the great powers make of it.
  deal: Object.freeze({ alone: 100, watch: 100, trade: 150, help: 300, guard: 100, rule: 50 }),
  under: Object.freeze({ none: 100, hurn: 70, liss: 130, ordin: 0 }),
  // Set back by themselves: one year in so many, and how many of their years are lost, from and to. Never below the step they are at.
  bad: 120, loses: Object.freeze([10, 40]),
  // Unrest, 0 to 100: what a year of help brings, and what a year without takes. At 100 they fight each other, and lose so much of the step they are at (hundredths).
  unrest: Object.freeze({ help: 4, rest: 2, warns: 60, war: 33 }),
});

// --- Who they are ------------------------------------------------------------------------------------------------------------------------------------------------
// None has the body of one of the great powers (tall thin waders, broad horned ones on four legs, tall dark mineral ones, insects, machines).
const BODIES = Object.freeze({
  threes: { on: ["green", "rock"], say: "Three legs and three arms round one middle. They have no back, so nobody can come up behind them" }, lowhand: { on: ["green", "sea", "rock"], say: "Low and wide under a smooth shell, with two long hands folded in front" },
  climber: { on: ["green"], say: "Small, with four arms and no legs to speak of. They live in the trees and hardly touch the ground" }, tailstand: { on: ["green", "rock"], say: "Two strong legs and a tail as thick as both, which they sit on when they talk" },
  manyhand: { on: ["green", "rock"], say: "A long low body with ten small hands along it. They work lying down" }, digger: { on: ["rock", "green"], say: "Blind, heavy in the shoulder, with hands like spades. They know each other by their steps" },
  glider: { on: ["green", "sea"], say: "As light as a child's kite, with skin from wrist to ankle. They live on cliffs" }, onefoot: { on: ["green", "sea"], say: "One broad foot, and a ring of fingers round the mouth. They are never in a hurry" },
  arms: { on: ["sea", "ice"], say: "Eight arms, a soft body, and a skin that shows what they feel. They can't lie, and find it strange that others can" }, longswim: { on: ["sea", "ice"], say: "Long flat swimmers with a pair of hands under the chin. They sleep in knots of twenty" },
  shellhouse: { on: ["sea", "ice"], say: "They grow one shell all their lives and live in it, and carve what they have done into it" }, downy: { on: ["green", "rock"], say: "Round, grey and downy, on two short legs, with a beak that is also their hand" },
});
const DRY = new Set(Object.keys(BODIES).filter((key) => !["arms", "longswim", "shellhouse"].includes(key)));
const WAYS = ["Every family has one trade and teaches it to nobody else", "Their cities vote on everything, and it takes them years", "The oldest one alive rules, whoever that is", "Half of them are awake by day and half by night, with a council for each", "Their cities move: every spring they pack up and go on", "Whoever teaches, leads. Their rulers are all schoolmasters", "They have no leaders. Whoever speaks best that day is followed that day", "All of them owe each other something, and it is written down", "Mothers' houses hold the land, and sons are sent out to other houses", "Everybody changes trade every ten years, rulers too"];
// `likes`: the deed that counts double with them.
const PRIZES = [["a promise kept", "trade"], ["a good question", "watch"], ["patience", "leave"], ["a gift nobody asked for", "help"], ["work done by hand", "trade"], ["standing by somebody weaker", "guard"], ["remembering the dead", "leave"], ["a song", "visit"], ["a fair price", "trade"], ["coming when you are called", "guard"]];
const FEARS = ["fire that falls from the sky", "being counted", "the dark between the stars", "deep water", "the sound of engines", "their own old ruins", "being alone", "a door that is shut", "winter", "anybody who smiles with teeth"];
// How they are born, when they count as grown, and how they end: in stages of their own and never in years of ours. Everybody he can meet or talk to is grown, in body
// and mind; their young are never characters and never drawn. (jj, 28 December: relationships are for others; the young peoples stay out of that.)
const BORN = ["Born two at a time, and each knows all its life where the other is", "Budded from the back of an elder, and carried there", "Laid as one egg by a whole village, which guards it in turns", "Born in the first frost, all in one night", "Grown from a cutting that two families give", "Born asleep, in a case that opens to a certain song", "Spun in silk by six parents, and none is told whose it is", "Born in the water, and called ashore by name", "Split from one into two, and both remember what the one knew", "Hatched by the heat of a hill of leaves, never of a body", "Born in tens, and the ten count as one person", "Woken from seeds that can lie dry for centuries", "Born blind, and led by hand", "Shaped from clay and spit by an elder, and alive by morning", "Born only when somebody has died, and given that one's place"];
const GROWN = ["Grown once the second skin has been shed and burned", "Grown on the day they have built their own door", "Grown when the first body is left behind and the last one comes", "Grown when their voice has broken into two, and they can sing with themselves", "Grown after one winter spent asleep under the ice", "Grown when they stop moving about and take root for good", "Grown once they have walked to the sea and back alone", "Grown when all their colours have come in", "Grown when they have chosen what they are, for there are three kinds to be", "Grown once their hands have hardened", "Grown when an elder gives up half of its memories to them", "Grown when they have forgotten everything once, and learned it again", "Grown when they can no longer fit through the door they were born behind", "Grown once they have carried somebody else", "Grown when the soft place on their back has closed"];
const ENDS = ["In the end they turn to stone, sitting, and the town is built round them", "In the end they get smaller, and are kept in a jar by the fire", "In the end they walk into the forest, and a tree of a kind of its own grows there", "They don't die of age, only of being forgotten", "In the end they split up among their friends, who each carry a piece", "In the end they fall asleep and are woken when there is something to decide", "In the end they burn, quite gently, over a summer", "In the end they swim out, and nobody has ever followed", "They end on a day they choose, at a feast", "In the end their light goes out from the feet up, and they use the time to say goodbye", "In the end they are eaten by their family, with honour", "In the end they sink into the ground, and wheat is never sown there", "All who were born together end together", "In the end they grow wings, and one flight is all they get", "In the end they become the wall of a house, and are talked to"];
// What they have that nobody else has, and what it does for him while they trade.
export const GIFTS = Object.freeze({ medicine: "medicines", glass: "glass that never breaks", song: "music", maps: "star watching", seeds: "seeds that grow anywhere", metal: "metalwork", cloth: "cloth", sums: "numbers", stone: "building in stone", ships: "ships" });
const LATER = { "first flight": ["small capsules in a low orbit", "the first radio voices", "one launch site, and a crowd round it"], "the stars": ["ships that come out to look at you", "a station as big as a town", "docks as long as a city street"] };
const SIGNS = { dry: { tools: ["smoke from a thousand small fires", "paths worn between the hills", "stones set up in rows"], cities: ["fields in rings", "roads, and a wall round every town", "harbours with pale sails"], machines: ["brown air over the valleys", "lights along the coasts at night", "one straight line across a whole continent: a railway"], ...LATER },
  wet: { tools: ["reefs cut into straight lines", "stones carried where no current would leave them", "weed that grows in squares"], cities: ["towers that stand up out of the shallows", "a road of lamps on the sea floor", "nets as wide as a bay"], machines: ["warm water where there should be none", "lights under the waves at night", "a hum in the water, on one note"], ...LATER },
  ice: { tools: ["scratches on the underside of the ice, all alike", "a knocking under the ice", "stones set round a warm spring"], cities: ["lights moving under the ice", "a hole kept open that ought to freeze", "songs under the ice, with an answer"], machines: ["steam from a crack that opens at the same hour every day", "a patch of thin ice in a perfect circle", "a mast through the ice"], ...LATER } };
// Each has the sounds of one of these: how a name of theirs begins, goes on and ends.
const TONGUES = [[["Osh", "Ush", "Eish"], ["e", "u"], ["lim", "vey", "ran"]], [["Tek", "Kett", "Tuk"], ["o", "e"], ["rrin", "vek", "dal"]], [["Omb", "Unm", "Engw"], ["u", "e"], ["lo", "rro", "wey"]], [["Vey", "Wey", "Yio"], ["l", "n"], ["ine", "ou", "esh"]], [["Quel", "Kwo", "Gwi"], ["d", "r"], ["im", "osk", "une"]], [["Sapp", "Semm", "Soph"], ["i", "o"], ["rane", "tte", "lun"]], [["Hro", "Hla", "Hne"], ["g", "v"], ["arn", "ild", "und"]], [["Berr", "Dol", "Pell"], ["o", "i"], ["van", "tur", "mey"]], [["Iyth", "Aez", "Ouz"], ["ee", "u"], ["n", "ma", "rr"]], [["Chup", "Zenk", "Tsal"], ["i", "e"], ["k", "ral", "nt"]]];

// A pack with each of `all` in it as often as the rest, shuffled.
const packOf = (dice, all, many = PEOPLE_COUNT) => { const pack = Array.from({ length: many }, (_, n) => all[n % all.length]); for (let at = many - 1; at > 0; at -= 1) { const to = Math.floor(dice() * (at + 1)); [pack[at], pack[to]] = [pack[to], pack[at]]; } return pack; };
const HOMES = [...Array(18).fill("green"), ...Array(5).fill("sea"), ...Array(3).fill("ice"), ...Array(4).fill("rock")];
const fits = (kind, one) => one.kind === kind && (kind !== "rock" || (one.warm > 200 && one.warm < 330)) && one.heavy < 6;
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// `without`: regions where none may live (the great powers' own). `game`: another number gives other peoples.
export const peoplesOf = (game = 0, without = []) => {
  const dice = sameDice(90001 + game * 7919), pack = (all) => packOf(dice, all), shut = new Set(without);
  const own = REGIONS.find(({ x, y }) => x === SUN.x && y === SUN.y), beside = besideRegion(own), open = REGIONS.filter((one) => one !== own && !shut.has(one.n));
  // (Where: the first beside the Sun's own region, two more within three regions of it, the others anywhere, and never two within 5,500 light years.)
  const spots = [], homes = pack(HOMES), take = (from, kind) => {
    const all = packOf(dice, from, from.length);
    for (const region of all) { if (spots.some((one) => far(one.region, region) < 5500)) continue; for (const star of starsIn(region.n)) { const world = worldsRound(star.key).find((one) => fits(kind, one)); if (world) { spots.push({ region, star, world, kind }); return; } } }
  };
  // (The first has air and seas: somebody he can walk up to.)
  [homes[homes.indexOf("green")], homes[0]] = [homes[0], "green"]; take(beside, "green");
  homes.slice(1).forEach((kind, n) => take(n < 2 ? open.filter((one) => one.fromSun < 14000) : open, kind));
  const ways = pack(WAYS), prizes = pack(PRIZES), fears = pack(FEARS), gifts = pack(Object.keys(GIFTS)), born = pack(BORN), grown = pack(GROWN), ends = pack(ENDS), tongues = pack(TONGUES), steps = packOf(dice, [0], 0).concat(...CLIMB.begin.map((many, step) => Array(many).fill(step))), order = packOf(dice, steps, steps.length), paces = pack(Array.from({ length: 15 }, (_, n) => CLIMB.pace[0] + n * 5));
  const bodies = {}, names = new Set();
  return Object.freeze(spots.map(({ region, star, world, kind }, n) => {
    const own_ = diceFor(`${world.key}/people/${game}`), left = Object.keys(BODIES).filter((key) => BODIES[key].on.includes(kind)).sort((a, b) => (bodies[a] || 0) - (bodies[b] || 0)), least = bodies[left[0]] || 0, body = own_.pick(left.filter((key) => (bodies[key] || 0) === least)); bodies[body] = least + 1;
    let name = ""; for (let tries = 0; tries < 60; tries += 1) { const [a, b, c] = tongues[n]; name = own_.pick(a) + own_.pick(b) + own_.pick(c); if (!names.has(name)) break; } names.add(name);
    // (The first he meets has cities: somebody to talk to.)
    const step = n === 0 ? 1 : order[n], [prizes_, likes] = prizes[n];
    return Object.freeze({ n: n + 1, name, region: region.n, star: star.key, world: world.key, home: world.name, kind, fromSun: Math.round(region.fromSun), body, looks: BODIES[body].say, way: ways[n], prizes: prizes_, likes, fears: fears[n] === "deep water" && !DRY.has(body) ? "dry land" : fears[n], gift: gifts[n], life: Object.freeze([born[n], grown[n], ends[n]]), begins: step, pace: paces[n], from: pointsAt(step) + Math.floor(own_.roll() * CLIMB.years[step] * YEAR * 0.75), sign: Object.fromEntries(CLIMB.steps.map((one) => [one, own_.pick(SIGNS[kind === "ice" ? "ice" : kind === "sea" && !DRY.has(body) ? "wet" : "dry"][one])])), many: own_.whole(2, 900) });
  }));
};

// --- How they climb -------------------------------------------------------------------------------------------------------------------------------------------------
// In whole points. A day brings pace × deal × under, each in hundredths; so a year of a middling people alone is 365 × 1,000,000.
const YEAR = 365 * 1e6;
export const pointsAt = (step) => CLIMB.years.slice(0, step).reduce((sum, years) => sum + years * YEAR, 0);
export const stepOf = (points) => { let step = 0; while (step < CLIMB.years.length && points >= pointsAt(step + 1)) step += 1; return step; };
// How far through its step, in hundredths.
export const wayOf = (points) => { const step = stepOf(points); return step >= 4 ? 100 : Math.floor(((points - pointsAt(step)) * 100) / (CLIMB.years[step] * YEAR)); };
export const beginsAs = (people) => Object.freeze({ day: 0, points: people.from, unrest: 0, deal: "alone", under: "none" });
// From one day to another, both counted from 1 January 2016 (years of 365 days here; the game's own calendar when it is built). `tell` gets what happens.
export const settled = (people, state, to, tell = () => {}) => {
  let { day, points, unrest } = state; const { deal, under } = state, a_day = people.pace * CLIMB.deal[deal] * CLIMB.under[under];
  while (day < to) {
    const next = Math.min(to, (Math.floor(day / 365) + 1) * 365), was = stepOf(points); points += (next - day) * a_day; day = next;
    if (stepOf(points) > was) tell({ day, what: "step", step: stepOf(points) });
    if (day % 365) continue; // (all else on 1 January)
    const step = stepOf(points), floor = pointsAt(step); if (step >= 4) { unrest = 0; continue; }
    const dice = diceFor(`${people.world}/${day / 365}`);
    unrest = Math.max(0, unrest + (deal === "help" ? CLIMB.unrest.help : -CLIMB.unrest.rest));
    if (unrest >= 100) { points = Math.max(floor, points - Math.floor((CLIMB.years[step] * YEAR * CLIMB.unrest.war) / 100)); unrest = 0; tell({ day, what: "war", step }); }
    else if (dice.roll() * CLIMB.bad < 1) { points = Math.max(floor, points - dice.whole(...CLIMB.loses) * YEAR); tell({ day, what: "set back", step }); }
  }
  return Object.freeze({ ...state, day, points, unrest });
};
export const dealtWith = (state, change) => Object.freeze({ ...state, ...change });
