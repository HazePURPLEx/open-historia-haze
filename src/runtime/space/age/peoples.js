/*! Open Historia — the young peoples of the galaxy: who they are, and how they climb © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// PEOPLES: thirty of them, each on one world of its own, the same ones in every game. Who they are is dealt like cards and not thrown like dice, so that each
// way of living, body, wish and fear is had by a few and no two peoples share more than a little. What he does with them is young.js's.
//
// How they climb: `points` go up every day by what they are (`pace`) times what he does (`goes`), both whole numbers in hundredths, so a year in one
// skip and in 365 comes to the same to the last digit. Once a year, on 1 January, something may set them back. So how one stands on any day is worked out from
// what was last done with it, and kept nowhere (`stateOn`); of one nobody has touched, from 1 January of the year the scenario says (o-young-year). How fast they go,
// and what his help does to them, is his to change (`climbOf`, rules/numbers.js SPACE_OTHERS); the rest is YOUNG_DIALS. Nothing is told to the AI. Pure.
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { ruleNumber } from "../../rules/numbers.js";
import { YOUNG_DIALS as DIALS } from "./dials.js";
import { starsIn } from "./farStars.js";
import { besideRegion, MIDDLE, REGIONS, sameDice, SUN } from "./galaxyShape.js";
import { diceFor } from "./life.js";
import { worldsRound } from "./stars.js";

export const PEOPLE_COUNT = DIALS.begin.reduce((sum, many) => sum + many, 0);
export const YOUNG_STEPS = Object.freeze(["tools", "cities", "machines", "first flight", "the stars"]);

// --- Who they are ------------------------------------------------------------------------------------------------------------------------------------------------
// Most of them stand upright on two legs, with two arms and a face anybody can read (jj, 28 December 2026); each of the `odd` ones is had by one people only.
// They are good-looking, and each has a mark of beauty of its own (jj, the same evening). None has the body of one of the great powers. `wet`: at home in the water.
const BODIES = Object.freeze({
  // (The first he meets.)
  stroller: { on: [], say: "Upright, tall and handsome, with skin like polished grey stone, dark hair and eyes ringed with gold. Veins of real gold run through the skin, and the finer they are at the temples, the more beautiful somebody is thought. A row of small bright stones goes from the brow back over the head. Their legs have no knees, so they walk slowly, swaying, and their towns have ramps and no stairs" },
  bigeye: { on: ["green", "rock"], say: "Tall and slender, with smooth silver skin, high cheekbones and wide dark eyes with a star in each. Rows of tiny points of light on their shoulders shine when they are glad, and are what they are admired for" },
  scaled: { on: ["green", "rock"], say: "Tall and lean, with a fine-boned face and small copper and green scales that catch the light like silk. They are proud of the band of gold scales across the cheeks. They turn darker when they lie" },
  cat: { on: ["green", "rock"], say: "Lithe and tawny, quick on their feet, with bright green eyes, a mane of thick hair and ears that give away every mood. The dark stripes along the cheekbones are their beauty, and no two are the same" },
  horned: { on: ["green", "rock"], say: "Broad-shouldered and soft-spoken, with warm brown skin, strong faces and two dark horns that curl back behind the ears. They polish them, and inlay a ring of silver for every house they have built" },
  hangear: { on: ["green", "rock"], say: "Sturdy and well made, with honey-coloured skin, laughing eyes and long soft ears hung with rings. The freckles across the nose and shoulders are gold, and poems are written about them" },
  furred: { on: ["green"], say: "A head taller than you, with fine grey faces and long dark hair that grows down the back as well, worn in plaits. Each plait stands for somebody they have known, and the longest, with a white streak in it, is their pride" },
  pale: { on: ["green", "rock"], say: "Very tall and graceful, with skin as white as snow, long hands and pale gold eyes. Fine blue lines run from the eyes to the throat like frost on a window. They speak so low that you feel it first" },
  crested: { on: ["green", "rock"], say: "Upright and slim, with sharp, handsome faces, amber eyes and hair that is really feathers. The crest shines blue and copper, and goes up when they are pleased" },
  sail: { on: ["green", "rock"], say: "Slender and dark, with fine fox-like faces, large ears and skin from wrist to hip that they fold like a cloak. It is patterned like a moth's wing, and they open it for those they like. They live on cliffs" },
  digger: { on: ["green", "rock"], say: "Strong in the shoulder, with calm, well-cut faces and smooth bronze skin. They have no eyes, and wear a band of beaten metal there. They know you by your step and your voice, and find a deep voice the greatest beauty" },
  frog: { on: ["green", "sea"], wet: true, say: "Smooth-skinned and always a little damp, jade green with gold eyes and full mouths. Bright rings run round the throat, and light up before they speak" },
  finned: { on: ["sea", "ice"], wet: true, say: "Blue-green and smooth, with the build of swimmers, a fin like silk from the brow to the neck, and gills that flare when they are angry. Silver spots along the collarbones are their beauty. They walk on land as you do, and swim far better" },
  sleek: { on: ["sea", "ice"], wet: true, say: "Dark, sleek and strong, with round black eyes and warm smiles, in coats of woven weed. White markings curl over the brow and down the arms, different in every family. They walk upright on the ice and swim under it" },
  threes: { on: ["green", "rock"], odd: true, say: "Three legs and three arms round one middle, as slender as a dancer's, with skin like mother-of-pearl. They have no back, so nobody can come up behind them. The one with the clearest shine is thought the most beautiful" },
  manyhand: { on: ["rock", "green"], odd: true, say: "A long low body, as glossy as lacquer, red and black, with ten fine hands along it. They work lying down, and paint their hands for feasts" },
  arms: { on: ["sea", "ice"], odd: true, wet: true, say: "Eight arms, a soft body, and a skin on which slow colours move and show what they feel. They can't lie, and find it strange that others can. The calmest colours are the ones they fall in love with" },
  shellhouse: { on: ["sea", "ice"], odd: true, wet: true, say: "They grow one shell all their lives and live in it, and carve what they have done into it. Inside it is lined with every colour there is, and to be shown that is an honour" },
});
const WAYS = ["Every family has one trade and teaches it to nobody else", "Their cities vote on everything, and it takes them years", "The oldest one alive rules, whoever that is", "Half of them are awake by day and half by night, with a council for each", "Their cities move: every spring they pack up and go on", "Whoever teaches, leads. Their rulers are all schoolmasters", "They have no leaders. Whoever speaks best that day is followed that day", "All of them owe each other something, and it is written down", "Mothers' houses hold the land, and sons are sent out to other houses", "Everybody changes trade every ten years, rulers too"];
// `likes`: the deed that counts double with them.
const PRIZES = [["a promise kept", "trade"], ["a good question", "watch"], ["patience", "leave"], ["a gift nobody asked for", "help"], ["work done by hand", "trade"], ["standing by somebody weaker", "guard"], ["remembering the dead", "leave"], ["a song", "visit"], ["a fair price", "trade"], ["coming when you are called", "guard"]];
const FEARS = ["fire that falls from the sky", "being counted", "the dark between the stars", "deep water", "the sound of engines", "their own old ruins", "being alone", "a door that is shut", "winter", "anybody who smiles with teeth"];
// How they are born, when they count as grown, and how they end: in stages of their own and never in years of ours. Everybody he can meet or talk to is grown, in body
// and mind; their young are never characters and never drawn.
const BORN = ["Born two at a time, and each knows all its life where the other is", "Budded from the back of an elder, and carried there", "Laid as one egg by a whole village, which guards it in turns", "Born in the first frost, all in one night", "Grown from a cutting that two families give", "Born asleep, in a case that opens to a certain song", "Spun in silk by six parents, and none is told whose it is", "Born in the water, and called ashore by name", "Split from one into two, and both remember what the one knew", "Hatched by the heat of a hill of leaves, never of a body", "Born in tens, and the ten count as one person", "Woken from seeds that can lie dry for centuries", "Born blind, and led by hand", "Shaped from clay and spit by an elder, and alive by morning", "Born only when somebody has died, and given that one's place"];
const GROWN = ["Grown once the second skin has been shed and burned", "Grown on the day they have built their own door", "Grown when the first body is left behind and the last one comes", "Grown when their voice has broken into two, and they can sing with themselves", "Grown after one winter spent asleep under the ice", "Grown when they stop moving about and take root for good", "Grown once they have walked to the sea and back alone", "Grown when all their colours have come in", "Grown when they have chosen what they are, for there are three kinds to be", "Grown once their hands have hardened", "Grown when an elder gives up half of its memories to them", "Grown when they have forgotten everything once, and learned it again", "Grown when they can no longer fit through the door they were born behind", "Grown once they have carried somebody else", "Grown when the soft place on their back has closed"];
const ENDS = ["In the end they turn to stone, sitting, and the town is built round them", "In the end they get smaller, and are kept in a jar by the fire", "In the end they walk into the forest, and a tree of a kind of its own grows there", "They don't die of age, only of being forgotten", "In the end they split up among their friends, who each carry a piece", "In the end they fall asleep and are woken when there is something to decide", "In the end they burn, quite gently, over a summer", "In the end they swim out, and nobody has ever followed", "They end on a day they choose, at a feast", "In the end their light goes out from the feet up, and they use the time to say goodbye", "In the end they are eaten by their family, with honour", "In the end they sink into the ground, and wheat is never sown there", "All who were born together end together", "In the end they grow wings, and one flight is all they get", "In the end they become the wall of a house, and are talked to"];
// What they make better than anybody, and sell while he trades with them.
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
export const peoplesOf = (game = DIALS.deal, without = DIALS.without) => {
  const dice = sameDice(90001 + game * 7919), pack = (all) => packOf(dice, all), shut = new Set(without);
  const own = REGIONS.find(({ x, y }) => x === SUN.x && y === SUN.y), beside = besideRegion(own), open = REGIONS.filter((one) => one !== own && !shut.has(one.n));
  // (Whoever would have come to live in the middle goes on to the next that fits, and stays who they are: `was`, `first`.)
  // (Where: the first beside the Sun's own region, two more within three regions of it, the others anywhere, and never two within 5,500 light years.)
  const spots = [], homes = pack(HOMES), take = (from, kind) => {
    const all = packOf(dice, from, from.length); let was = null, first = null;
    for (const region of all) { if (spots.some((one) => far(one.region, region) < 5500 || far(one.first, region) < 5500)) continue; for (const star of starsIn(region.n)) { const world = worldsRound(star.key).find((one) => fits(kind, one)); if (world) { was ||= world; first ||= region; if (region.n <= MIDDLE) break; spots.push({ region, star, world, kind, was, first }); return; } } }
  };
  // (The first has air and seas: somebody he can walk up to.)
  [homes[homes.indexOf("green")], homes[0]] = [homes[0], "green"]; take(beside, "green");
  homes.slice(1).forEach((kind, n) => take(n < 2 ? open.filter((one) => one.fromSun < 14000) : open, kind));
  const ways = pack(WAYS), prizes = pack(PRIZES), fears = pack(FEARS), gifts = pack(Object.keys(GIFTS)), born = pack(BORN), grown = pack(GROWN), ends = pack(ENDS), tongues = pack(TONGUES), steps = packOf(dice, [0], 0).concat(...DIALS.begin.map((many, step) => Array(many).fill(step))), order = packOf(dice, steps, steps.length), paces = pack(Array.from({ length: 15 }, (_, n) => DIALS.pace[0] + n * 5));
  const bodies = {}, names = new Set();
  return Object.freeze(spots.map(({ region, star, world: ball, kind, was }, n) => {
    const own_ = diceFor(`${was.key}/people/${game}`), left = (n ? Object.keys(BODIES).filter((key) => BODIES[key].on.includes(kind) && !(BODIES[key].odd && bodies[key])) : ["stroller"]).sort((a, b) => (bodies[a] || 0) - (bodies[b] || 0)), least = bodies[left[0]] || 0, body = own_.pick(left.filter((key) => (bodies[key] || 0) === least)); bodies[body] = least + 1;
    let name = ""; for (let tries = 0; tries < 60; tries += 1) { const [a, b, c] = tongues[n]; name = own_.pick(a) + own_.pick(b) + own_.pick(c); if (!names.has(name)) break; } names.add(name);
    // (The first he meets has cities: somebody to talk to.)
    const step = n === 0 ? 1 : order[n], [prizes_, likes] = prizes[n];
    return Object.freeze({ n: n + 1, name, region: region.n, star: star.key, world: ball.key, home: ball.name, kind, fromSun: Math.round(region.fromSun), body, looks: BODIES[body].say, way: ways[n], prizes: prizes_, likes, fears: fears[n] === "deep water" && BODIES[body].wet ? "dry land" : fears[n], gift: gifts[n], life: Object.freeze([born[n], grown[n], ends[n]]), begins: step, pace: paces[n], from: pointsAt(step) + Math.floor(own_.roll() * DIALS.years[step] * YEAR * 0.75), sign: Object.fromEntries(YOUNG_STEPS.map((one) => [one, own_.pick(SIGNS[kind === "ice" ? "ice" : kind === "sea" && BODIES[body].wet ? "wet" : "dry"][one])])) });
  }));
};

// (Worked out once, as somebody first asks.)
let all = null;
export const peoples = () => (all ||= peoplesOf());
export const peopleNamed = (id) => peoples().find((one) => youngId(one) === id) || null;
export const youngId = ({ n }) => `young-${n}`;
/** Who lives on a world, or round a star; null where nobody does. */
export const peopleOn = (place) => peoples().find(({ world }) => world === place) || null;
export const peopleRound = (star) => peoples().find((one) => one.star === star) || null;

// --- How they climb -------------------------------------------------------------------------------------------------------------------------------------------------
const climbs = new Map();
/** How they climb in this game: { goes, bad, help, calms, war, lost, shut, year: the one they begin in }. The same object for the same numbers. */
export const climbOf = (world) => {
  const n = (id) => ruleNumber(world, `o-young-${id}`), pace = Math.round(n("pace")), how = { goes: { alone: pace, watch: pace, trade: Math.round(pace * n("trade")), help: Math.round(pace * n("help")) }, bad: n("bad"), help: n("unrest"), calms: n("calms"), war: n("war"), lost: Math.min(100, n("lost")), shut: Math.round(n("shut")), year: Math.max(1, Math.floor(n("year"))) }, key = Object.values({ ...how, goes: Object.values(how.goes) }).join();
  if (!climbs.has(key)) climbs.set(key, Object.freeze(how)); return climbs.get(key);
};
const USUAL = climbOf({});
// In whole points. A day brings pace × what he does, each in hundredths; so a year of a middling people alone is 365 × 10,000.
const YEAR = 365 * 1e4;
export const pointsAt = (step) => DIALS.years.slice(0, step).reduce((sum, years) => sum + years * YEAR, 0);
export const stepOf = (points) => { let step = 0; while (step < DIALS.years.length && points >= pointsAt(step + 1)) step += 1; return step; };
/** How far through its step, in hundredths. */
export const wayOf = (points) => { const step = stepOf(points); return step >= DIALS.years.length ? 100 : Math.floor(((points - pointsAt(step)) * 100) / (DIALS.years[step] * YEAR)); };
export const beginsAs = (people, { year } = USUAL) => Object.freeze({ day: `${String(year).padStart(4, "0")}-01-01`, points: people.from, unrest: 0, deal: "alone", shut: "" });
const newYearAfter = (day) => `${Number(day.slice(0, 4)) + 1}-01-01`, yearsOn = (day, years) => `${Number(day.slice(0, 4)) + years}${day.slice(4)}`;
// The day it comes to its next step as it goes now, or "".
const stepDay = (people, { day, points, deal }, { goes }) => { const step = stepOf(points), days = Math.ceil((pointsAt(step + 1) - points) / (people.pace * goes[deal])); return step >= DIALS.years.length || !(days < 1e6) ? "" : addGameDays(day, days); };
// From one day to another. `tell` gets what happens, each on its day: { day, what: "step" | "war" | "back", step }.
export const settled = (people, state, to, tell = () => {}, how = USUAL) => {
  let { day, points, unrest, deal, shut } = state;
  while (day < to) {
    const year = newYearAfter(day), next = year < to ? year : to, up = stepDay(people, { day, points, deal }, how); points += diffGameDays(day, next) * people.pace * how.goes[deal];
    if (up && up <= next) tell({ day: up, what: "step", step: stepOf(points) }); if (stepOf(points) >= DIALS.years.length) { points = pointsAt(DIALS.years.length); if (deal === "help") deal = "alone"; } // (nowhere further to climb, and nobody to help)
    day = next; if (day !== year) continue; // (all else on 1 January)
    const step = stepOf(points), floor = pointsAt(step); if (step >= DIALS.years.length) { unrest = 0; continue; }
    const dice = diceFor(`${people.world}/${Number(day.slice(0, 4)) - 2016}`);
    unrest = Math.max(0, unrest + (deal === "help" ? how.help : -how.calms));
    if (unrest > 0 && unrest >= how.war) { points = Math.max(floor, points - Math.floor((DIALS.years[step] * YEAR * how.lost) / 100)); unrest = 0; deal = "alone"; shut = yearsOn(day, how.shut); tell({ day, what: "war", step }); }
    else if (dice.roll() * how.bad < 1) { points = Math.max(floor, points - dice.whole(...DIALS.loses) * YEAR); tell({ day, what: "back", step }); }
  }
  return Object.freeze({ day, points, unrest, deal, shut });
};
// How one stands on a day, from how it stood when something was last done with it (`from`, or nothing for one nobody has touched). What was worked out is kept by
// the year, so that a day a hundred years on costs no more than one of this year.
const years = new WeakMap(), starts = new WeakMap();
const startOf = (people, how) => { let all_ = starts.get(people); if (!all_) starts.set(people, (all_ = new Map())); if (!all_.has(how.year)) all_.set(how.year, beginsAs(people, how)); return all_.get(how.year); };
export const stateOn = (people, from, date, how = USUAL) => {
  const start = from || startOf(people, how); if (date <= start.day) return start;
  if (years.get(start)?.how !== how) years.set(start, { how, all: [start] });
  const had = years.get(start).all; while (newYearAfter(had.at(-1).day) <= date) had.push(settled(people, had.at(-1), newYearAfter(had.at(-1).day), undefined, how));
  return settled(people, had[Number(date.slice(0, 4)) - Number(start.day.slice(0, 4))], date, undefined, how);
};
/** The day it comes to its next step as it goes now, or "". */
export const nextStepOn = (people, from, date, how = USUAL) => stepDay(people, stateOn(people, from, date, how), how);
/** The next day after `date` on which something of it is another: 1 January, or the day of its next step. */
export const turnsNext = (people, from, date, how = USUAL) => { const year = newYearAfter(date), up = nextStepOn(people, from, date, how); return up && up > date && up < year ? up : year; };
