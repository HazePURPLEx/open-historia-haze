/*! Open Historia — the superweapons he builds in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Two of them came first (HazePURPLEx, 2026-12-27): the Sunderer, a satellite whose beam breaks a world apart, and the Errant Moon, a moon of steel he flies, with people living in it. Then (2026-12-28)
// the Rookery, a carrier that counts as so many Cruisers wherever it stands (aloft.js, raids.js), and the Long Winter, a shade that freezes the world it hangs before (green.js).
// He begins one at a star where people of his live and pays a part of it on the first of each month; a month he hasn't the money it stands still. Finished, it goes
// from star to star with the best engine his fleets have.
//
//   age.weapons   [{ id, kind, name, at, since, price, months, paid, still, on, leg, aim, over, colony }]
//      at       the star it stands at ("sun" is ours), or left last          on     the day it was finished
//      by       the world of that star it stands at ("orbit" is the Earth), or nothing where it lies beside the star itself
//      leg      { from, to, left, due, engine }, stars, while it is on its way; { by, place } the worlds it goes between, and `then` what it does as it comes: { land }
//      aim      (the Sunderer) { place, since, fires }: the world it will destroy, on a first of a month
//      over     (the Long Winter) the world it hangs before, which has `shade` in its own row for as long (green.js)
//      work, drop, flared   what those of 2026-12-28 are doing (below)
//      colony   (the Errant Moon) the id of the colony that lives in it: a colony like any other, whose place is `m:<star>` (stars.js) and goes along with it
//   age.gone      the worlds that are no more (gone.js)
//   age.swept, eaten    the ground that was emptied, and the moons and fields that are no more (gone.js)
//
// Everybody gets out of a world before it is destroyed, unless he takes that rule away (`n-sunderer-out`). There is one Errant Moon, or more without `n-moon-one`; no two are ever at one star, since the star
// is what their place goes by. What it costs and takes are numbers he changes on the Rules & AI page (rules/numbers.js), and so is whether
// there is such a thing at all; the rest is dials.js WEAPON_DIALS. Building and firing happen on the first of a month and a ship arrives on its own day, so a year in
// one skip and in 365 is the same. In Dev mode (devMode.js) each is there for nothing at any star, and what it is told to do is done that day. Nothing is told to the AI. Pure.
import { creditsWhole } from "../coins.js";
import { devModeOn } from "../../devMode.js";
import { addGameDays } from "../../gameDates.js";
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { normalizeSpace } from "../atWork.js";
import { groundName, moonOf, placeAt, placeSaid } from "../places.js";
import { withColony } from "./colony.js";
import { spaceHolds, withCreditsPaid } from "./credits.js";
import { WEAPON_DIALS as DIALS } from "./dials.js";
import { regionsOf } from "./galaxy.js";
import { fieldNamed } from "./fields.js";
import { withCruisers } from "./fleets.js";
import { isEaten, isGone, isHole, withEaten } from "./gone.js";
import { isHollow, withComets, withHollow, withShade } from "./green.js";
import { polityDisplayName } from "../../polityNames.js";
import { againstHim, isTold } from "./aloft.js";
import { metalNeed, withMore } from "./economy.js";
import { beatenFar, takenFar } from "./farPirates.js";
import { landAt, landSaid, landsOn, standsAt } from "./lands.js";
import { beaten, monthsIn, taken } from "./pirates.js";
import { himOn, withHimHome } from "./him.js";
import { knows } from "./knows.js";
import { NOVA } from "./novaWorld.js";
import { flownShip, shipAt } from "./pilot.js";
import { withPost } from "./governed.js";
import { ageOf, newAgeId, told, withAge, withAgeOn } from "./record.js";
import { engineByHand, roadOn } from "./roads.js";
import { coloniesOf } from "./standing.js";
import { seenOn } from "./starMap.js";
import { lightYears, moonPlace, starNamed, starOf, worldsRound } from "./stars.js";
import { leftWith } from "./theirs.js";
import { vaultSince } from "./vault.js";
import { withChoices } from "./waits.js";
import { worldOf } from "./whereHe.js";
import { yearOfSpace } from "./works.js";

export const WEAPONS = Object.freeze([
  { key: "sunderer", name: "The Sunderer", tech: "Star Lances", many: true, says: "A satellite of four dark blades. They open round a burning core, and its beam cuts through the ground until the world comes apart.", brings: "It can destroy any world but the Earth. {out} What is left is a field of asteroids, for good." },
  { key: "moon", name: "The Errant Moon", tech: "Worldships", many: false, says: "A moon built of steel, with a trench round its middle and one great dish. Towns, woods and lakes lie on the decks under its plates.", brings: "A colony that moves. It feeds itself, builds ships, and no pirate comes near where it stands. In a war on the Earth it counts as {n} Cruisers while it is at the Sun." },
  { key: "rookery", name: "The Rookery", tech: "Fleet Mind", many: true, says: "A carrier as long as a country. Two dark hulls with one hangar between them, and a million small robot craft that come and go.", brings: "It counts as {n} Cruisers: in a war on the Earth while it is at the Sun, and against pirates wherever it stands." },
  { key: "winter", name: "The Long Winter", tech: "Cool Skies", many: true, billions: true, says: "A shade as wide as a world, of black leaves on a net of masts. It hangs before a world and takes its star away.", brings: "The world behind it freezes: it stops turning green, and has no more room and food than a dead one. Take the shade away, and all of it is back." },
  { key: "legion", name: "The Falling Legion", tech: "Star Metal", many: true, billions: true, says: "A long rack of pods with a robot soldier in each. Over a country it lets them all go, and they come down burning.", brings: "Drop it into a war on the Earth, and it fights on your side. It counts for {n} soldiers. It comes back up when the war is over, or when you say so." },
  { key: "comets", name: "The Comet Rain", tech: "Ice Steering", many: true, billions: true, says: "Tugs that take hold of comets far out in the dark, and steer them in.", brings: "Comets come down on a world for {months}, and it becomes a sea world: full of water, with air and warmth enough for rain." },
  { key: "stone", name: "The Long Stone", tech: "Antimatter Engine", many: true, billions: true, says: "A mountain of metal with an engine at its back. It is thrown, once.", brings: "It empties one region of a world and leaves a crater you can see from space. {out} It is used up. You can settle there again." },
  { key: "flare", name: "The Flare Hook", tech: "Sun Swarm", many: true, says: "A long line of hoops that lies close to a star, takes hold of its fire and pulls a piece of it out.", brings: "Pirates who live at that star burn, found or not, and what is left in their stores is yours. The worlds there aren't touched." },
  { key: "dark", name: "The Listening Dark", tech: "Far Laboratories", many: true, billions: true, says: "A black dish, wider than a world, that gives off nothing and hears everything.", brings: "You see each raid {ahead} before it comes, and where the pirates live, from the day they are first seen. It hears the whole galaxy from where it is." },
  { key: "thief", name: "The Core Thief", tech: "Star Harvest", many: true, says: "A great ring that stands over a world and draws its melted heart out through a hole in the ground.", brings: "As much metal as all your colonies use in {years} years. It takes {months}. The world is dead for good, and nothing will ever grow there; those who live there stay, under their domes." },
  { key: "shore", name: "The Mirror Shore", tech: "Shields", also: "Bending Space", many: true, fixed: true, says: "A shell of mirrors round a whole star, far out, that turns away whatever comes.", brings: "No pirate and no storm gets to a load that comes from that star or goes there. It stays at the star you build it round." },
  { key: "seed", name: "The Black Seed", tech: "Star Harvest", many: true, says: "A thing no larger than a hill that weighs as much as a star, held in three rings that never stop.", brings: "It folds a star into a black hole, for good, and is used up. Your worlds there are never short of power again. It can't be used on the Sun." },
  { key: "storm", name: "The Storm Crown", tech: "Weather Making", many: true, billions: true, says: "It winds up a storm over a country.", brings: "It counts for {n} soldiers against the country it hangs over, in a war that is on. It works only on the Earth, and leaves when the war is over, or when you say so." },
  { key: "scythe", name: "The Scythe", tech: "Star Lances", many: true, says: "It burns a trench through a planet's ground.", brings: "It empties {wide} regions of a planet that lie side by side, in {months}. {out} You can settle there again. It can't be used on the Earth." },
  { key: "maw", name: "The Maw", tech: "World Factories", many: true, says: "It eats moons and builds ships from them.", brings: "It eats a planet's moons, a field of asteroids, or the pirates who live at its star. Each meal takes {months} and gives you {n} Cruisers. What it eats is gone for good." },
  { key: "hush", name: "The Hush", tech: "Thinking Star", many: true, says: "It puts out every light and engine under it.", brings: "The army of the country it hangs over can't fight while it is there. Pirates who live at its star can't raid." },
  { key: "knell", name: "The Knell", tech: "Bending Space", many: true, says: "It shakes a planet until everything on it falls.", brings: "It flattens everything on the ground of a planet, in {months}. {out} The planet stays as green as it was, and you can settle there again. It can't be used on the Earth." },
  { key: "grasp", name: "The Grasp", tech: "Moved Worlds", many: true, says: "A hand that closes round a moon.", brings: "It carries a planet's moon off, for as much metal as all your colonies use in {years} years. Or it drops the moon, and the planet is dead rock again. {out} It takes {months}, and can't be used on the Earth." },
].map(Object.freeze));
const WAR = Object.freeze({ moon: "n-moon-war", rookery: "n-rookery-war", legion: "n-legion-soldiers", storm: "n-storm-soldiers", maw: "n-maw-ships" }), manySaid = (n) => (n === 1 ? "a month" : n === 12 ? "a year" : `${n} months`);
export const weaponNamed = (key) => WEAPONS.find((one) => one.key === key) || null;
const midway = (name) => name.replace(/^The /, "the "), first = (date) => `${date.slice(0, -2)}01`, monthsOn = (date, many) => { let day = first(date); for (let n = 0; n < many; n += 1) day = first(addGameDays(day, 32)); return day; };
const round = (value) => { const by = 10 ** Math.max(0, Math.floor(Math.log10(value || 1)) - 1); return Math.round(value / by) * by; };
const starOn = (place) => starOf(place) || "sun";
/** A world or a field of asteroids, in the middle of a sentence. */
export const atSaid = (place) => fieldNamed(place)?.name.replace(/^The /, "the ") || placeSaid(place);
// (Those that belong to a star lie beside it; the Errant Moon is a world itself.)
const BESIDE = new Set(["moon", "shore"]), near = (place) => (place === "earth" ? "orbit" : place || ""), port = (place) => (place === "orbit" ? "earth" : place);
// Whether `to` is a world (true) or a star.
const isWorld = (to) => to === "orbit" || to === "earth" || Boolean(placeAt(to));
export const legSaid = ({ to, place }) => (place ? placeSaid(place) : starSaid(to));
export const starSaid = (key) => (key === "sun" ? "the Sun" : starNamed(key)?.name || key);

// --- What it takes ------------------------------------------------------------------------------------------------------------------------------------------
// What it does for him, with his own number in it.
export const weaponBrings = (world, key) => weaponNamed(key).brings.replace("{n}", (WAR[key] ? ruleNumber(world, WAR[key]) : 0).toLocaleString("en-GB")).replace("{out}", outSaid(world, key)).replace("{months}", manySaid(monthsFor(world, key))).replace("{ahead}", manySaid(ruleNumber(world, "n-dark-months"))).replace("{years}", ruleNumber(world, `n-${key === "grasp" ? key : "thief"}-years`).toLocaleString("en-GB")).replace("{wide}", ruleNumber(world, "n-scythe-wide").toLocaleString("en-GB"));
// Whether everybody gets out of a world before it is destroyed, and how that is said.
const OUT = new Set(["stone", "scythe", "knell", "grasp"]);
export const allGetOut = (world, key = "sunderer") => ruleHolds(world, `n-${OUT.has(key) ? key : "sunderer"}-out`);
export const outSaid = (world, key) => (allGetOut(world, key) ? "Everybody gets out first." : OUT.has(key) && key !== "stone" ? "Those who live there die." : "Those who live there die with it.");
const onlyOne = (world, one) => !one.many && (one.key !== "moon" || ruleHolds(world, "n-moon-one"));
// (Another Errant Moon that is at a star, or on its way there or from there, or being built at it.)
const moonIn = (world, star, but = "") => weaponsIn(world).some(({ id, kind, at, leg }) => kind === "moon" && id !== but && (at === star || leg?.to === star));
const shoreIn = (world, star) => weaponsIn(world).some(({ kind, at }) => kind === "shore" && at === star);
export const weaponAllowed = (world, key) => ruleHolds(world, `n-${key}`);
export const monthsToFire = (world) => (devModeOn(world) ? 0 : Math.max(1, ruleNumber(world, "n-sunderer-aim")));
export const weaponMonths = (world, key) => (devModeOn(world) ? 0 : Math.max(1, 12 * ruleNumber(world, `n-${key}-build`)));
export const weaponPrice = (world, key, date) => (devModeOn(world) ? 0 : round(ruleNumber(world, `n-${key}-price`) * (weaponNamed(key).billions ? 1e9 : Math.max(DIALS.least, yearOfSpace(world, date)))));
// What it costs to destroy one world, in fuel.
export const firePrice = (world, date) => (devModeOn(world) ? 0 : round((ruleNumber(world, "n-sunderer-fuel") * Math.max(DIALS.least, yearOfSpace(world, date))) / 12));
// (Those that need regions of the galaxy.)
const REGIONS = new Set(["sunderer", "moon", "seed", "knell", "grasp"]);
export const weaponsIn = (world) => ageOf(world).weapons;
// Each kind as it stands: [{ ...kind, status: "shut" | "open" | "had", lacks: { tech, regions } }]. "had": there can be only one, and it is begun.
export const weaponKinds = (world, date) => WEAPONS.filter(({ key }) => weaponAllowed(world, key)).map((one) => {
  if (devModeOn(world)) return { ...one, regions: 0, brings: weaponBrings(world, one.key), status: "open", lacks: { tech: "", regions: 0 } };
  const tech = [one.tech, one.also].filter((name) => name && !knows(world, name, date)).join(" and "), needs = REGIONS.has(one.key) ? ruleNumber(world, `n-${one.key}-regions`) : 0, regions = Math.max(0, needs - regionsOf(world).filter(({ n }) => !leftWith(world, `r${n}`)).length), had = onlyOne(world, one) && weaponsIn(world).some(({ kind }) => kind === one.key);
  return { ...one, regions: needs, brings: weaponBrings(world, one.key), status: had ? "had" : tech || regions ? "shut" : "open", lacks: { tech, regions } };
});
const livesAt = (world, star, date) => coloniesOf(world, date).some((one) => starOn(one.place) === star && !one.moon && !leftWith(world, one.id));
// Those he could begin at a star now, with what each costs.
export const weaponsFor = (world, star, date) => (devModeOn(world) || livesAt(world, star, date) ? weaponKinds(world, date).filter(({ key, status }) => status === "open" && !(key === "moon" && moonIn(world, star)) && !(key === "shore" && shoreIn(world, star))).map((one) => { const price = weaponPrice(world, one.key, date), months = weaponMonths(world, one.key); return { ...one, price, months, month: months ? Math.round(price / months) : 0 }; }) : []);
export const weaponsAt = (world, star) => weaponsIn(world).filter((one) => one.at === star);

// --- What he presses ----------------------------------------------------------------------------------------------------------------------------------------
const change = (world, id, make, date) => withAgeOn(world, date, ({ weapons }) => ({ weapons: weapons.map((one) => (one.id === id ? make(one) : one)) }));
const without = (key) => ({ [key]: _gone, ...row }) => row, idle = ({ aim: _aim, work: _work, drop: _drop, ...row }) => row;
export const withWeapon = (world, key, star, when) => {
  const { date } = when, one = weaponKinds(world, date).find((each) => each.key === key); if (!one) return { world, problem: "There is no such thing in this game." };
  if (one.status === "had") return { world, problem: "There is only ever one." };
  if (one.status === "shut") return { world, problem: one.lacks.tech ? `You need ${one.lacks.tech} first.` : `You need ${one.regions} regions of the galaxy first.` };
  const now = weaponsFor(world, star, date).find((each) => each.key === key); if (!now) return { world, problem: key === "shore" && shoreIn(world, star) ? "There is a Mirror Shore round that star already." : key === "moon" && moonIn(world, star) ? "There is an Errant Moon at that star already." : "Choose a star where people of yours live." };
  const same = weaponsIn(world).filter(({ kind }) => kind === key).length, id = newAgeId(world, "weapon"), row = { id, kind: key, name: same ? `${one.name} ${same + 1}` : one.name, at: star, since: date, price: now.price, months: now.months };
  const next = withAgeOn(world, date, ({ weapons }) => ({ weapons: [...weapons, row] })); return { world: devModeOn(world) ? withAllFinished(next, date) : next, id };
};
// All that are being built, finished on a day and nothing more paid for them (Dev mode).
export const withAllFinished = (world, day) => weaponsIn(world).filter(({ on }) => !on).reduce((next, { id }) => { const all = put(next, id, { on: day }); return finished(withAge(all, ({ weapons }) => ({ weapons: weapons.map((one) => (one.id === id ? without("still")(one) : one)) })), weaponsIn(all).find((one) => one.id === id), day).world; }, world);
// How long it would take to another star, or to a world: { left, due, engine }, or null.
export const roadFor = (world, one, to, date) => {
  const place = isWorld(to) && !BESIDE.has(one.kind) ? near(to) : "", star = isWorld(to) ? starOn(to) : to; if (one.at === star && (!place || one.by === place)) return null;
  if (devModeOn(world)) return { left: date, due: date, engine: "" };
  // (From beside the star itself it is as from here to Mars; in our own system the planets stand where they stand.)
  const road = one.at === star ? roadOn(world, port(one.by) || (star !== "sun" ? moonPlace(star) : place === "orbit" ? "mars" : "earth"), port(place), date) : roadOn(world, moonPlace(one.at), moonPlace(star), date);
  return road && { left: road.leaves, due: road.arrives, engine: road.engine };
};
// `to`: a star, or a world. `then`: it does what it is for as soon as it is there ({ land } for a Long Stone).
export const withWeaponSent = (world, id, to, when, { then = null, player = "" } = {}) => {
  const { date } = when, one = weaponsIn(world).find((each) => each.id === id); if (!one?.on) return { world, problem: "It isn't finished yet." };
  if (one.leg) return { world, problem: "It is on its way already." };
  if (weaponNamed(one.kind).fixed) return { world, problem: "It stays at the star you built it round." };
  const star = isWorld(to) ? starOn(to) : to, place = isWorld(to) && !BESIDE.has(one.kind) ? near(to) : "";
  if (star !== "sun" && !devModeOn(world) && star !== one.at && !seenOn(world, star, date)) return { world, problem: "Nobody of yours has been to that star yet." };
  if (one.kind === "moon" && moonIn(world, star, id)) return { world, problem: "There is an Errant Moon at that star already." };
  const road = roadFor(world, one, to, date); if (!road) return one.at === star && (!place || one.by === place) ? (then ? withDone(world, player, id, { star, place: isWorld(to) ? to : "", ...then }, when) : { world, problem: "It is there already." }) : { world, problem: "Nothing you have can reach it." };
  const next = change(withVeilOff(world, id, when).world, id, ({ by, ...row }) => ({ ...idle(row), leg: { from: one.at, to: star, ...(by ? { by } : {}), ...(place ? { place } : {}), ...(then ? { then: { ...then, ...(isWorld(to) ? { place: near(to) } : {}) } } : {}), ...road } }), date);
  return road.due <= date ? arrived(next, date, player) : { world: next, due: road.due };
};
// What it is for, done where it stands: over a world, on a region of one, or to the star.
export const withDone = (world, player, id, { place = "", land = "", how = "" }, when) => {
  const kind = weaponsIn(world).find((each) => each.id === id)?.kind;
  if (kind === "sunderer") return withAim(world, player, id, place, when);
  if (kind === "winter") return withVeil(world, id, place, when);
  if (LONG[kind]) return withWork(world, id, place, when, land, { how, player });
  if (kind === "flare") return withFlare(world, player, id, when);
  if (kind === "seed") return withFold(world, id, when);
  return { world, problem: "It has nothing to do there." };
};
// What can be told to one for a place on the map ({ star, place, land }): [{ key: "go" | "do", says, note, quiet }], or a `no` why nothing can.
const DOES = Object.freeze({ sunderer: "Destroy it", winter: "Freeze it", comets: "Bring comets down on it", thief: "Take its heart", stone: "Strike it", flare: "Pull a flare out of it", seed: "Make it a black hole", scythe: "Burn a trench through it", maw: "Eat its moons", knell: "Flatten it", grasp: "Carry its moon off" });
const doesSaid = (world, { kind }, place) => (kind !== "maw" ? DOES[kind] : !place ? "Eat the pirates there" : isField(world, place) ? "Eat the asteroids" : DOES.maw);
export const weaponOrders = (world, id, { star, place = "", land = "" }, date) => {
  const one = weaponsIn(world).find((each) => each.id === id); if (!one?.on) return { no: "It isn't finished yet.", orders: [] };
  if (one.leg) return { no: `It is on its way to ${legSaid(one.leg)}.`, orders: [] };
  const field = fieldNamed(place), to = field ? field.star : place || star, at = field ? field.star : place ? starOn(place) : star; if (weaponNamed(one.kind).fixed) return { no: "It stays at the star you built it round.", orders: [] };
  if (at !== "sun" && !devModeOn(world) && at !== one.at && !seenOn(world, at, date)) return { no: "Nobody of yours has been to that star yet.", orders: [] };
  if (one.kind === "moon" && moonIn(world, at, id)) return { no: "There is an Errant Moon at that star already.", orders: [] };
  const road = roadFor(world, one, to, date), there = one.at === at && (!place || field || BESIDE.has(one.kind) || one.by === near(place)); if (!road && !there) return { no: "Nothing you have can reach it.", orders: [] };
  if (there && one.work && (one.work.place || "") === place && (one.work.land || "") === land) return { no: "It is at work already.", orders: [] };
  const not = one.kind === "sunderer" ? (place ? spared(world, place, date) : "-") : one.kind === "winter" ? (place ? unshaded(world, place, date) : "-") : LONG[one.kind] ? (place || one.kind === "maw" ? untouched(world, one.kind, place, date, { star: at }) || (CUTS.has(one.kind) && !land ? "-" : "") : "-") : one.kind === "seed" ? unfolded(world, at) : one.kind === "flare" && !place ? "" : "-";
  // (The Grasp has two things to do with a moon; the second is the world's to bear.)
  const drops = one.kind === "grasp" && !not && !groundless(place), orders = [...(not ? [] : [{ key: "do", says: doesSaid(world, one, place), due: road?.due || date }]), ...(drops ? [{ key: "drop", says: "Drop its moon on it", due: road?.due || date }] : []), ...(road ? [{ key: "go", says: "Only fly there", due: road.due }] : [])];
  return { no: not && not !== "-" ? not : orders.length ? "" : "It is there already.", stands: !orders.length && (!not || not === "-"), orders: not ? orders.map((each) => ({ ...each, says: "Fly there" })) : orders };
};
// The world a Long Winter hangs before: "" where it can, or why not. It is there the same day, and so is everything once it is gone again.
export const unshaded = (world, place, date) => (place === "earth" || place === "orbit" ? "It can't hang before the Earth." : place === "ceres" ? "There are only asteroids there." : !placeAt(place) || placeAt(place).moonship || (place === NOVA && !vaultSince(world, date)) ? "There is no such world." : isGone(world, place) ? "That world is gone." : "");
export const withVeil = (world, id, place, when) => {
  const { date } = when, one = weaponsIn(world).find((each) => each.id === id && each.kind === "winter"); if (!one?.on) return { world, problem: "It isn't finished yet." };
  const no = unshaded(world, place, date); if (no) return { world, problem: no };
  if (one.leg || one.at !== starOn(place)) return { world, problem: `Send it to ${starSaid(starOn(place))} first.` };
  if (weaponsIn(world).some(({ over }) => over === place)) return { world, problem: "One hangs before it already." };
  const said = { on: date, what: "weaponat", id, place, says: `${one.name} hangs before ${placeSaid(place)}, and it freezes` };
  return { world: withAge(withShade(change(withVeilOff(world, id, when).world, id, (row) => ({ ...row, over: place, by: near(place) }), date), place, true), (age) => told(age, said)) };
};
export const withVeilOff = (world, id, when) => { const { over } = weaponsIn(world).find((one) => one.id === id) || {}; return { world: over ? withShade(change(world, id, without("over"), when.date), over, false) : world }; };
// Whether a world can be destroyed: "" where it can, or why not.
export const spared = (world, place, date) => (place === "earth" || place === "orbit" ? "The Earth can't be destroyed." : place === "ceres" ? "There are only asteroids there already." : !placeAt(place) || placeAt(place).moonship || (place === NOVA && !vaultSince(world, date)) ? "There is no such world." : isGone(world, place) ? "It is gone already." : "");
export const withAim = (world, player, id, place, when) => {
  const { date } = when, one = weaponsIn(world).find((each) => each.id === id && each.kind === "sunderer"); if (!one?.on) return { world, problem: "It isn't finished yet." };
  const no = spared(world, place, date); if (no) return { world, problem: no };
  if (one.leg || one.at !== starOn(place)) return { world, problem: `Send it to ${starSaid(starOn(place))} first.` };
  if (weaponsIn(world).some(({ aim }) => aim?.place === place)) return { world, problem: "One is aimed at it already." };
  const amount = firePrice(world, date), has = spaceHolds(world, player); if (Number.isFinite(has) && has !== null && has < amount) return { world, problem: `Its fuel costs ${creditsWhole(amount)}, and you have ${creditsWhole(has)}.` };
  if (devModeOn(world)) return { world: change(withGone(world, place, date, one.name).world, id, (row) => ({ ...row, by: near(place) }), date), fires: date };
  const fires = monthsOn(date, monthsToFire(world)), next = withCreditsPaid(world, player, { amount, text: `Fuel for ${midway(one.name)}`, date }).world;
  return { world: change(next, id, (row) => ({ ...row, by: near(place), aim: { place, since: date, fires } }), date), fires };
};
export const withAimOff = (world, id, when) => ({ world: change(world, id, without("aim"), when.date) });

// --- What the others do (2026-12-28) ------------------------------------------------------------------------------------------------------------------------
// The Comet Rain, the Core Thief and the Long Stone take their time over a world, or a region of one:  work { place, land, since, ends }, both days the first of a month but the first of them
//   (and so do the Scythe, the Maw, the Knell and the Grasp of 2026-12-29; `how`: "drop" where the Grasp drops the moon; no `place` where the Maw eats the pirates at its star)
// The Falling Legion goes into a war on the Earth, and the Storm Crown and the Hush hang over a country: drop { country, on }
// The Flare Hook and the Black Seed do it the day he says so.                                           flared: the day it last pulled one
const LONG = Object.freeze({ comets: "n-comets-months", thief: "n-thief-months", stone: "n-stone-months", scythe: "n-scythe-months", maw: "n-maw-months", knell: "n-knell-months", grasp: "n-grasp-months" }), CUTS = new Set(["stone", "scythe"]), LATER = new Set(["scythe", "maw", "knell", "grasp"]);
/** The day what it does there is done, begun on a day: always the first of a month. */
export const endsOn = (world, key, date) => monthsOn(date, monthsFor(world, key));
export const monthsFor = (world, key) => (LONG[key] ? Math.max(1, ruleNumber(world, LONG[key])) : 0);
const ready = (world, id, kind) => { const one = weaponsIn(world).find((each) => each.id === id && each.kind === kind); return !one?.on ? { problem: "It isn't finished yet." } : one.leg ? { problem: "It is on its way." } : { one }; };
// Whether one of the three can go to work on a world: "" where it can, or why not.
// (Those of 2026-12-29: each has what it can't be used on.)
const groundless = (place) => !landsOn(place).length, isField = (world, place) => place === "ceres" || Boolean(fieldNamed(place)) || isGone(world, place);
// Those with no moon to take; the Earth's is never taken.
const MOONLESS = new Set(["mercury", "venus", "moon"]), noWorld = (world, place, date) => !placeAt(place) || placeAt(place).moonship || (place === NOVA && !vaultSince(world, date));
const moonless = (world, place, date) => (MOONLESS.has(place) ? "It has no moons." : isEaten(world, place) ? "Its moons are gone already." : noWorld(world, place, date) ? "There is no such world." : "");
const unmarked = (world, kind, place, date, star) => {
  if (kind === "maw" && !place) return star === "sun" ? "No pirates live at the Sun." : "";
  if (place === "earth" || place === "orbit") return kind === "maw" || kind === "grasp" ? "The Earth's Moon is never taken." : "It can't be used on the Earth.";
  if (kind === "maw") return isField(world, place) ? (isEaten(world, place) ? "Nothing is left of that field." : "") : moonless(world, place, date);
  if (isGone(world, place)) return "That world is gone."; if (place === "ceres" || fieldNamed(place)) return "There are only asteroids there."; if (noWorld(world, place, date)) return "There is no such world.";
  return kind === "grasp" ? moonless(world, place, date) : groundless(place) ? "There is no ground there." : "";
};
export const untouched = (world, kind, place, date, { star = "" } = {}) => (LATER.has(kind) ? unmarked(world, kind, place, date, star || starOn(place)) : place === "earth" || place === "orbit" ? "It can't be used on the Earth." : place === "ceres" ? "There are only asteroids there." : !placeAt(place) || placeAt(place).moonship || (place === NOVA && !vaultSince(world, date)) ? "There is no such world." : isGone(world, place) ? "That world is gone."
  : kind === "stone" ? "" : !landsOn(place).length ? "There is no ground there." : isHollow(world, place) ? "Its heart is gone, and nothing can be made of it." : "");
/** The regions the Scythe goes through from one: that and those nearest to it, each with a border to one it goes through already where the borders are known. [{ id, name }] */
export const trenchFrom = (world, place, land) => {
  const all = landsOn(place), from = landAt(place, land || "-"); if (!from) return []; const RAD = Math.PI / 180, on = ({ lng, lat }) => [Math.cos(lat * RAD) * Math.cos(lng * RAD), Math.cos(lat * RAD) * Math.sin(lng * RAD), Math.sin(lat * RAD)], mid = on(from);
  const far = (one) => { const at = on(one); return Math.hypot(at[0] - mid[0], at[1] - mid[1], at[2] - mid[2]); }, rest = all.filter((one) => one !== from).map((one) => ({ one, far: far(one) })).sort((a, b) => a.far - b.far || a.one.id.localeCompare(b.one.id)).map(({ one }) => one), cut = [from], wide = Math.max(1, ruleNumber(world, "n-scythe-wide"));
  while (cut.length < wide && rest.length) { const beside = rest.findIndex(({ id }) => cut.some((one) => one.beside.includes(id))), [next] = rest.splice(Math.max(0, beside), 1); cut.push(next); }
  return cut;
};
export const withWork = (world, id, place, when, land = "", { how = "", player = "" } = {}) => {
  const { date } = when, kind = weaponsIn(world).find((each) => each.id === id)?.kind; if (!LONG[kind]) return { world, problem: "There is no such thing." };
  const { one, problem } = ready(world, id, kind), no = problem || untouched(world, kind, place, date, { star: one?.at }) || (CUTS.has(kind) && !landAt(place, land || "-") ? "Choose a region of that world." : "") || (kind === "grasp" && how === "drop" && groundless(place) ? "There is no ground there." : ""); if (no) return { world, problem: no };
  const field = fieldNamed(place), star = field ? field.star : place ? starOn(place) : one.at; if (one.at !== star) return { world, problem: `Send it to ${starSaid(star)} first.` };
  if (one.work) return { world, problem: "It is at work already." };
  if (weaponsIn(world).some((each) => each.kind === kind && each.work && each.at === one.at && (each.work.place || "") === place && (kind !== "stone" || (each.work.land || "") === land))) return { world, problem: "One is at work there already." };
  if (devModeOn(world)) return { world: worked(place && !field ? put(world, id, { by: near(place) }) : world, { ...one, work: { place, land, how, since: date, ends: date } }, date, player).world, ends: date };
  const ends = endsOn(world, kind, date); return { world: change(world, id, (row) => ({ ...row, ...(place && !field ? { by: near(place) } : {}), work: { ...(place ? { place } : {}), ...(land ? { land } : {}), ...(how ? { how } : {}), since: date, ends } }), date), ends };
};
export const withWorkOff = (world, id, when) => ({ world: change(world, id, without("work"), when.date) });
// The countries the Falling Legion can be dropped on, and the Storm Crown hang over (the Hush only where the game works the war out: a movement's war has no army in it that could be stopped): those in a war the game works out, and those that fight a movement with no country of its own (a war that is only told, aloft.js isTold;
// `told`: which one). An army of his own is no country. Those at war with him first.
export const warsOn = (world) => { const names = new Set((world?.wars || []).filter((war) => ["active", "ceasefire"].includes(war?.status) && !isTold(war)).flatMap(({ sideA, sideB, own }) => [...(sideA || []).slice(own === true ? 1 : 0), ...(sideB || [])])), told_ = (world?.wars || []).filter((war) => ["active", "ceasefire"].includes(war?.status) && isTold(war)).flatMap((war) => (war.sideA || []).filter((country) => !names.has(country)).map((country) => [country, war])); return [...[...names].map((country) => ({ country })), ...[...new Map(told_.reverse())].map(([country, { id, title }]) => ({ country, told: { id, title } }))].map((row) => ({ ...row, his: againstHim(world, row.country) })).sort((a, b) => b.his - a.his || a.country.localeCompare(b.country)); };
const DROPS = new Set(["legion", "storm", "hush"]);
export const warsFor = (world, kind) => warsOn(world).filter(({ told: only }) => kind !== "hush" || !only);
/** Another of a kind that hangs over a country already: only one of the Storm Crowns does at a time, and of the Hushes. */
export const dropped = (world, kind, but = "") => weaponsIn(world).find((one) => one.kind === kind && one.id !== but && one.drop) || null;
export const withDrop = (world, id, country, when) => {
  const { date } = when, kind = weaponsIn(world).find((each) => each.id === id)?.kind, { one, problem } = ready(world, id, DROPS.has(kind) ? kind : "legion"); if (problem) return { world, problem };
  if (one.at !== "sun") return { world, problem: "Send it to the Sun first." };
  const to = warsFor(world, kind).find((each) => each.country === country); if (!to) return { world, problem: kind === "hush" ? "No war is on there." : "No war is on there that it can fight in." };
  if (kind !== "legion" && dropped(world, kind, id)) return { world, problem: "One hangs over the Earth already." };
  // (A movement has no army that could stand against it: that war is over the day it lands, and it is up again.)
  if (to.told) {
    const wars = world.wars.map((war) => (war.id === to.told.id ? { ...war, status: "ended", endedDate: date, lastUpdatedDate: date, note: kind === "storm" ? `${polityDisplayName(country)} won it` : `${one.name} came down and ended it`, outcome: { lost: [...(war.sideB || [])], dissolved: [], date } } : war)), over = { on: date, what: "weaponat", id, place: "sun", landed: country, says: `${one.name} ${kind === "storm" ? "hung over" : "came down on"} ${polityDisplayName(country)} and ended ${to.told.title.replace(/^The /, "the ")}` };
    return { world: withAge({ ...world, wars }, (age) => told(age, over)) };
  }
  // (Those that hang over a country stand by the Earth from then on.)
  const said = { on: date, what: "weaponat", id, place: "sun", says: `${one.name} ${kind === "legion" ? "came down on" : "hangs over"} ${polityDisplayName(country)}${kind === "hush" ? ", and its army can't fight" : ""}` };
  return { world: withAge(change(world, id, (row) => ({ ...row, ...(kind === "legion" ? {} : { by: "orbit" }), drop: { country, on: date } }), date), (age) => told(age, said)) };
};
export const withDropOff = (world, id, when) => ({ world: change(world, id, without("drop"), when.date) });
export const withFlare = (world, player, id, when) => {
  const { date } = when, { one, problem } = ready(world, id, "flare"); if (problem) return { world, problem };
  const { pirates, farPirates } = ageOf(world), at = (them) => Boolean(them?.base) && them.base === one.at, near = at(pirates) && beaten(world, player, date, one.name), far = at(farPirates) && beatenFar(near ? near.world : world, player, date, one.name), burnt = Boolean(near || far);
  const next = change(far ? far.world : near ? near.world : world, id, (row) => ({ ...row, flared: date }), date), said = { on: date, what: "weaponat", id, place: one.at, says: `${one.name} pulled a flare out of ${starSaid(one.at)}. Nobody was hiding there` };
  return { world: burnt ? next : withAge(next, (age) => told(age, said)), burnt };
};
export const unfolded = (world, star) => (star === "sun" ? "It can't be used on the Sun." : isHole(world, star) ? "It is a black hole already." : "");
export const withFold = (world, id, when) => {
  const { date } = when, { one, problem } = ready(world, id, "seed"), no = problem || unfolded(world, one.at); if (no) return { world, problem: no };
  const said = { on: date, what: "weaponat", id, place: one.at, says: `${starSaid(one.at)} is a black hole now. Your worlds there will never be short of power` };
  return { world: withAgeOn(world, date, (age) => ({ weapons: age.weapons.filter((each) => each.id !== id), holes: { ...age.holes, [one.at]: date }, ...told(age, said) })) };
};
// A fleet whose order has nothing left to go for: it waits where it is, and one on its way goes on to where that ends.
const stopped = ({ order: _order, round: _round, ...fleet }, day) => (fleet.leg?.left > day ? { ...fleet, leg: null } : fleet);
// Some regions of a world emptied (`lands`), or all of its ground (null): whoever lives there gets out first where `out`, to the nearest world of his or home to the Earth where he has no other, or dies, but for those
// still on their way, and him. Nothing of anybody's is left standing there. { world, homes, dead, says: what became of them }. (A world destroyed has more to it: withGone.)
export const emptied = (world, place, lands, out, day) => {
  const all = !lands, on = (one) => one.place === place && (all || lands.has(standsAt(one).land?.id)), here = ageOf(world).colonies.filter(on), ids = new Set(here.map(({ id }) => id)), touches = (key) => ids.has(key) || (all && key === place), lost = ({ order }) => [order?.from, order?.to].some(touches);
  // (With them, those on their way there in his ships.)
  const living = here.reduce((sum, one) => sum + (one.people || 0), 0), dead = out ? 0 : living, people = here.reduce((sum, one) => sum + (out ? one.people || 0 : 0) + (one.coming || []).reduce((sums, each) => sums + each.people, 0), 0) + ageOf(world).fleets.reduce((sum, one) => sum + (lost(one) ? one.aboard || 0 : 0), 0);
  // (He himself goes home, but for one who flies round it in a ship of his own: he stays, and sees it go.)
  const him = himOn(world, day), his = him && (all ? worldOf(world, him.at, day) === place : ids.has(him.at)), flies = all && his && him.state === "there" && him.at !== "flagship" && flownShip(world) && !shipAt(world, day)?.landed; let next = flies ? (him.at === place ? world : withAgeOn(world, day, (age) => ({ him: { ...age.him, at: place } }))) : his && ["there", "going"].includes(him.state) ? withHimHome(world, { date: day }).world : world;
  const near = nearestTo(next, place, ids);
  next = withAge(next, (age) => {
    const colonies = age.colonies.filter((one) => !ids.has(one.id)).map((one) => { const wide = lands && one.place === place && one.lands?.some(({ id }) => lands.has(id)) ? { ...one, lands: one.lands.filter(({ id }) => !lands.has(id)) } : one; return one.id === near?.id && people ? { ...wide, coming: [...(wide.coming || []), { people, on: day }] } : wide; }), stars = new Set(["sun", ...colonies.map((one) => starOn(one.place))]), { [place]: _post, ...posts } = age.posts;
    return {
      colonies, yards: age.yards.filter(({ at }) => !ids.has(at)), ...(all ? { posts, routes: (age.routes || []).filter(({ from, to }) => stars.has(from) && stars.has(to)), ...(age.capital?.place === place ? { capital: null } : {}) } : {}),
      // (A fleet with an order there waits for him; one that is on its way comes to what is left.)
      fleets: age.fleets.map((one) => { if (!lost(one)) return one; const { aboard: _aboard, ...rest } = one; return stopped(rest, day); }),
      factions: age.factions.map((one) => { const of = (one.of || []).filter((key) => !touches(key)); return { ...one, of, all: Boolean(one.of?.length) && !of.length }; }).filter(({ all: gone }) => !gone).map(({ all: _all, ...one }) => one),
    };
  });
  // (Nothing is asked of him any more about what isn't there, and no find he left there for later is dug.)
  const { bases } = normalizeSpace(next.hisSpace), struck = (one) => on(one) && !one.closed && !one.colony, about = new Set([...(all ? [place] : []), ...ids, ...bases.filter((one) => (all ? one.place === place : struck(one))).map(({ id }) => id)]), asks = ({ about: what, other }) => !about.has(what) && !about.has(other?.id);
  if (ageOf(next).choices) next = withChoices(next, ({ open, later }) => ({ open: open.filter(asks), later: later.filter(asks) }));
  if (bases.some(struck)) next = { ...next, hisSpace: { ...next.hisSpace, bases: bases.map((one) => (struck(one) ? { ...one, closed: day } : one)) } };
  return { world: next, homes: here.length, says: `${dead ? `${dead.toLocaleString("en-GB")} people died there. ` : ""}${people ? `${all && out ? "All " : ""}${people.toLocaleString("en-GB")} people ${out ? "got out first" : "were still on their way"}${near ? `, and went to ${near.name}` : " and came home"}. ` : ""}` };
};
const withStruck = (world, { place, land }, day, name) => {
  const done = emptied(world, place, new Set([land]), allGetOut(world, "stone"), day), said = { on: day, what: "weaponat", id: place, place, says: `${name} struck ${landSaid(landAt(place, land))}, on ${placeSaid(place)}. ${done.says}There is a crater you can see from space` };
  return { world: withAge(done.world, (age) => ({ craters: { ...age.craters, [place]: { ...age.craters[place], [land]: day } }, ...told(age, said) })), happened: [said] };
};
// The ground the others of his empty is written down, for what other people had there (settled.js, young.js).
const withSwept = (age, place, which, day) => ({ swept: { ...age.swept, [place]: which.has("all") ? { all: day } : { ...age.swept[place], ...Object.fromEntries([...which].map((land) => [land, day])) } } });
const listed = (all) => (all.length > 1 ? `${all.slice(0, -1).join(", ")} and ${all.at(-1)}` : all[0] || "");
// Where ships he is given at a field or a star wait: the giant a field goes with, the asteroids of the Sun, or the first world there is.
const berthAt = (world, star, field) => field?.by || (star === "sun" ? "ceres" : (worldsRound(star).find(({ key }) => !isGone(world, key)) || worldsRound(star)[0]).key);
// The Grasp with a world's moon, carried off or dropped; the Maw and what it eats.
const grasped = (world, { id, name, at, work: { place, how } }, day) => {
  if (how !== "drop") {
    const loads = Math.round(12 * ruleNumber(world, "n-grasp-years") * metalNeed(world, day)), next = withAge(world, (age) => withEaten(age, place, day));
    return { world: loads ? withMore(next, at, "building", loads, day) : next, id, says: `${name} carried ${moonOf(place) ? "a" : "the"} moon of ${placeSaid(place)} off: ${loads.toLocaleString("en-GB")} loads of metal, in store at ${starSaid(at)}` };
  }
  const done = emptied(world, place, null, allGetOut(world, "grasp"), day), next = withAge(done.world, (age) => { const { bars: _bars, first: _first, named: _named, ...row } = age.worlds[place] || {}; return { worlds: { ...age.worlds, [place]: { ...row, bars: [0, 0, 0, 0] } }, ...withEaten(age, place, day), ...withSwept(age, place, new Set(["all"]), day) }; });
  return { world: next, id: place, says: `${name} dropped the moon of ${placeSaid(place)}${moonOf(place) ? ` on ${groundName(place)}` : " on it"}. ${done.says}It is dead rock again, and you can settle there` };
};
const ate = (world, { id, name, at, work: { place = "" } }, day, player) => {
  const field = fieldNamed(place), stones = place && isField(world, place), many = ruleNumber(world, "n-maw-ships"), { pirates, farPirates } = ageOf(world), lives = (them) => !place && them?.base === at; let next = world; const rows = [];
  if (!place) {
    if (lives(pirates)) { const end = taken(next, player, day, { by: name, eaten: true }); next = end.world; rows.push(end.row); } if (lives(farPirates)) { const end = takenFar(next, player, day, { by: name, eaten: true }); next = end.world; rows.push(end.row); }
    if (!rows.length) return { world, id, rows, says: `There were no pirates at ${starSaid(at)} for ${midway(name)} to eat` };
  } else {
    // (Whoever fetched metal from a field waits for him. Ceres is a world, and stays; so does what is his there.)
    const lost = ({ order }) => isGone(world, place) && [order?.from, order?.to].includes(place);
    next = withAge(next, (age) => ({ ...withEaten(age, place, day), fleets: age.fleets.map((one) => { if (!lost(one)) return one; return stopped(one, day); }) }));
  }
  const made = withCruisers(next, field || !place ? berthAt(next, at, field) : place, many, day), keeps = place && !stones ? (moonOf(place) || (placeAt(place).kind === "giant" ? "the one where ships land" : "")) : "";
  const what = !place ? "the pirates" : field ? field.name.replace(/^The /, "the ") : place === "ceres" ? "the asteroid belt" : stones ? `the field that ${placeSaid(place)} left` : `the moons of ${placeSaid(place)}${keeps ? `, all but ${keeps},` : ""}`;
  return { world: made.world, id, rows, says: `${name} ate ${what}${made.fleet ? `${keeps ? "" : ","} and made ${many.toLocaleString("en-GB")} Cruisers of ${stones ? "it" : "them"}: the ${made.fleet.name}` : ""}` };
};
// A month of what one of them does: { world, happened }.
const worked = (world, one, day, player = "") => {
  const { id, kind, name, work, at } = one;
  const { place, land, ends } = work, left = Math.max(0, monthsIn(day, ends)), done = !left, over = (now) => withAge(now, ({ weapons }) => ({ weapons: weapons.map((each) => (each.id === id ? without("work")(each) : each)) })), tell = (now, says, more = {}) => { const said = { on: day, what: "weaponat", id, place: place || at, did: kind, ...more, says }; return { world: withAge(now, (age) => told(age, said)), happened: [said] }; };
  if (kind === "comets") { const next = withComets(world, place, 1 / (left + 1), done, day); return done ? tell(over(next), `The last comets came down on ${placeSaid(place)}. It is a sea world now`) : { world: next, happened: [] }; }
  if (!done) return { world, happened: [] };
  if (kind === "stone") return withStruck(withAge(world, ({ weapons }) => ({ weapons: weapons.filter((one) => one.id !== id) })), { place, land }, day, name);
  if (kind === "scythe") { const cut = trenchFrom(world, place, land), lands = new Set(cut.map((each) => each.id)), done = emptied(over(world), place, lands, allGetOut(world, kind), day); return tell(withAge(done.world, (age) => withSwept(age, place, lands, day)), `${name} burned a trench through ${listed(cut.map(landSaid))}, on ${groundName(place)}. ${done.says}You can settle there again`, { land }); }
  if (kind === "knell") { const done = emptied(over(world), place, null, allGetOut(world, kind), day); return tell(withAge(done.world, (age) => withSwept(age, place, new Set(["all"]), day)), `${name} flattened everything on ${groundName(place)}. ${done.says}You can settle there again`); }
  if (LATER.has(kind)) { const done = (kind === "maw" ? ate : grasped)(over(world), one, day, player), end = tell(done.world, done.says, one.work.how ? { how: one.work.how } : {}); return { ...end, happened: [...(done.rows || []), ...end.happened] }; }
  const loads = Math.round(12 * ruleNumber(world, "n-thief-years") * metalNeed(world, day)), next = withHollow(over(world), place, day);
  return tell(loads ? withMore(next, at, "building", loads, day) : next, `${name} has the heart of ${placeSaid(place)}: ${loads.toLocaleString("en-GB")} loads of metal, in store at ${starSaid(at)}. Nothing will ever grow there`);
};
// The nearest of his colonies to a world, but for those in `ids`: where those who leave it go.
const nearestTo = (world, place, ids) => { const star = starOn(place); return ageOf(world).colonies.filter((one) => !ids.has(one.id) && !leftWith(world, one.id)).map((one) => ({ one, far: starOn(one.place) === star ? (one.place === place ? -1 : 0) : lightYears(starOf(place), starOf(one.place)) ?? Infinity })).sort((a, b) => a.far - b.far || b.one.people - a.one.people || a.one.id.localeCompare(b.one.id))[0]?.one; };

// --- A world destroyed --------------------------------------------------------------------------------------------------------------------------------------
// Who lives there goes to the nearest world of his, or home to the Earth where he has no other; without the rule `n-sunderer-out` they die, but for those still on their way, and him. Everything of his there is gone, and so is what others had. `out` false: whoever destroys it warns nobody, and they die whatever the rule says (ends.js).
export const withGone = (world, place, day, by = "", out = allGetOut(world)) => {
  const done = emptied(world, place, null, out, day), next = withAge(done.world, (age) => {
    const { [place]: green, ...worlds } = age.worlds, { [place]: _pits, ...craters } = age.craters, { [place]: _swept, ...swept } = age.swept, { [place]: _eaten, ...eaten } = age.eaten;
    return {
      gone: { ...age.gone, [place]: day }, weapons: age.weapons.map((one) => (one.over === place ? without("over")(one) : one.work?.place === place ? without("work")(one) : one)), ...(green?.bars ? { were: { ...age.were, [place]: green.bars } } : {}), worlds, craters, swept, eaten,
      factions: age.factions.map((one) => ({ ...one, mood: Math.max(0, (Number(one.mood) || 0) - ruleNumber(world, "n-sunderer-mood")) })),
    };
  });
  const said = { on: day, what: "gone", id: place, place, ...(done.homes ? { homes: done.homes } : {}), says: `${by || "The Sunderer"} destroyed ${placeSaid(place)}. ${done.says}A field of asteroids is left` };
  return { world: withAge(next, (age) => told(age, said)), happened: [said] };
};

// --- Its days (parts.js) ------------------------------------------------------------------------------------------------------------------------------------
// (What the Errant Moon has the day it is finished: a town at once, with all it needs to live by.)
const TOWN = Object.freeze(["power", "homes", "homes", "homes", "farm", "farm", "water", "mine", "shipyard", "port"]);
const finished = (world, one, day) => {
  const said = { on: day, what: "weapon", id: one.id, place: one.kind === "moon" ? moonPlace(one.at) : one.at, says: `${one.name} is finished, at ${starSaid(one.at)}` };
  if (one.kind !== "moon") return { world: withAge(world, (age) => told(age, said)), happened: [said] };
  const place = moonPlace(one.at), made = withColony(world, { name: one.name, place, people: DIALS.people, exact: true }, day), next = withAge(made.world, (age) => ({ colonies: age.colonies.map((each) => (each.id === made.id ? { ...each, moon: true, plots: TOWN.map((what, at) => ({ at, what, since: day, on: day })) } : each)), weapons: age.weapons.map((each) => (each.id === one.id ? { ...each, colony: made.id } : each)) }));
  const post = withPost(next, place, (had) => (had.run ? {} : { run: "robots", since: day, mode: "auto" }), day);
  return { world: withAge(post, (age) => told(age, said)), happened: [said] };
};
// Those that are due come to their star, and the Moon's people with it.
const arrived = (world, day, player) => {
  let next = world; const happened = [];
  for (const { id, kind, name, leg, colony } of weaponsIn(world)) {
    if (!leg || leg.due > day) continue; const from = moonPlace(leg.from), to = moonPlace(leg.to);
    next = withAge(next, (age) => ({ weapons: age.weapons.map((one) => (one.id === id ? { ...without("leg")(one), at: leg.to, ...(leg.place ? { by: leg.place } : {}) } : one)) }));
    if (kind === "moon") next = withAge(next, (age) => { const { [from]: post, ...posts } = age.posts, { [from]: work, ...did } = age.did; return { did: work ? { ...did, [to]: work } : age.did, colonies: age.colonies.map((one) => (one.id === colony ? { ...one, place: to } : one)), posts: post ? { ...posts, [to]: post } : posts, fleets: age.fleets.map((one) => (one.at === from && !one.leg ? { ...one, at: to } : one)) }; });
    const said = { on: leg.due, what: "weaponat", id, place: kind === "moon" ? to : leg.to, says: `${name} has come to ${legSaid(leg)}` }; next = withAge(next, (age) => told(age, said)); happened.push(said);
    // (What it was sent for. Where that can't be done any more, it only stands there, and he is told why.)
    if (leg.then) { const before = ageOf(next).told.length, done = withDone(next, player, id, leg.then, { date: day }); if (done.problem) { const no = { on: day, what: "weaponat", id, place: leg.place || leg.to, says: `${name} is at ${legSaid(leg)}, and can't do it: ${done.problem}` }; next = withAge(next, (age) => told(age, no)); happened.push(no); } else { next = done.world; happened.push(...ageOf(next).told.slice(before)); } }
  }
  return { world: next, happened };
};
// He steers one himself (weaponHelm.js). It is bound for a world from now on, and there after `days`; `had`: how much of the way is behind it. What it was at work on it leaves alone, as when it is sent.
export const withWeaponSteered = (world, id, to, days, when, had = 0) => {
  const { date } = when, one = weaponsIn(world).find((each) => each.id === id), place = near(to), { leg } = one || {}; if (!one?.on) return { world, problem: "It isn't there any more." };
  if (!leg && one.by === place) return { world };
  const due = addGameDays(date, Math.max(1, Math.round(days))), same = leg?.place === place, gone = Math.min(0.98, Math.max(0, had)), engine = (same && leg.engine) || engineByHand(world, date);
  return { world: change(withVeilOff(world, id, when).world, id, ({ by, ...row }) => ({ ...idle(row), leg: { from: one.at, to: starOn(to), ...(leg ? (leg.by ? { by: leg.by } : {}) : by ? { by } : {}), place, ...(same && leg.then ? { then: leg.then } : {}), left: leg ? leg.left : date, due, engine, ...(leg || gone > 0 ? { had: gone, on: date } : {}) } }), date), due };
};
// He has brought it to a world himself, today.
export const withWeaponBrought = (world, id, to, when, player) => {
  const one = weaponsIn(world).find((each) => each.id === id), place = near(to); if (!one?.on) return { world, problem: "It isn't there any more." };
  if (!one.leg && one.by === place) return { world };
  const next = withWeaponSteered(world, id, to, 1, when).world; return arrived(change(next, id, (row) => ({ ...row, leg: { ...row.leg, due: when.date } }), when.date), when.date, player);
};
const put = (world, id, more) => withAge(world, ({ weapons }) => ({ weapons: weapons.map((one) => (one.id === id ? { ...one, ...more } : one)) }));
export const weaponsPart = Object.freeze({
  key: "weapons",
  nextDay: ({ weapons }, from) => [...(weapons.some(({ on, aim, work, drop }) => !on || aim || work || drop) ? [monthsOn(from, 1)] : []), ...weapons.map(({ leg }) => leg?.due || "").filter((day) => day > from)].sort()[0] || "",
  onDay: (world, day, { player }) => {
    if (!weaponsIn(world).length) return { world };
    const came = arrived(world, day, player), happened = [...came.happened]; let next = came.world; if (day !== first(day)) return { world: next, happened };
    for (const { id } of weaponsIn(next)) {
      const one = weaponsIn(next).find((each) => each.id === id); if (one.on || one.since >= day) continue;
      const month = Math.round(one.price / one.months), due = one.paid === one.months - 1 ? one.price - month * (one.months - 1) : month, has = spaceHolds(next, player);
      if (Number.isFinite(has) && has !== null && has < due) { if (!one.still) next = put(next, id, { still: day }); continue; }
      const paid = (one.paid || 0) + 1; if (due) next = withCreditsPaid(next, player, { amount: due, text: `Building ${midway(one.name)}`, date: day }).world;
      next = withAge(next, ({ weapons }) => ({ weapons: weapons.map((each) => (each.id === id ? { ...without("still")(each), paid, ...(paid === one.months ? { on: day } : {}) } : each)) }));
      if (paid === one.months) { const done = finished(next, weaponsIn(next).find((each) => each.id === id), day); next = done.world; happened.push(...done.happened); }
    }
    for (const { id } of weaponsIn(next)) { const one = weaponsIn(next).find((each) => each.id === id); if (one?.work && one.work.since < day) { const done = worked(next, one, day, player); next = done.world; happened.push(...done.happened); } }
    // (The Falling Legion comes back up once nobody fights there, and the Storm Crown and the Hush leave.)
    for (const { id, kind, name, drop } of weaponsIn(next)) if (drop && !warsOn(next).some(({ country, told: only }) => !only && country === drop.country)) { const said = { on: day, what: "weaponat", id, place: "sun", says: `The war is over, and ${midway(name)} ${kind === "legion" ? "came back up from" : "left"} ${polityDisplayName(drop.country)}` }; next = withAge(next, (age) => ({ weapons: age.weapons.map((one) => (one.id === id ? without("drop")(one) : one)), ...told(age, said) })); happened.push(said); }
    for (const { id, name, aim } of weaponsIn(next)) if (aim && aim.fires <= day) { const done = withGone(next, aim.place, day, name); next = withAge(done.world, ({ weapons }) => ({ weapons: weapons.map((each) => (each.id === id ? without("aim")(each) : each)) })); happened.push(...done.happened); }
    return { world: next, happened };
  },
  first: true,
  moved: (was, now) => {
    const had = new Map((was.weapons || []).map((one) => [one.id, one]));
    // (With Dev mode a strike is done the moment it is ordered: then it is what it did that he is told, not that it moved.)
    const didNow = (id) => (now.told || []).findLast((row) => row.id === id && (row.did || row.landed) && !(was.told || []).some((each) => each.id === id && each.on === row.on && each.says === row.says))?.says.split(". ")[0];
    // (A world he destroyed stands first: the line at the foot of its card says no more than the first of these, issue 204.)
    return [...Object.keys(now.gone || {}).filter((place) => !was.gone?.[place]).map((place) => `${placeAt(place)?.name || place} destroyed`), ...(now.weapons || []).flatMap((one) => { const old = had.get(one.id); return !old ? [`${one.name} ${one.on ? "built" : "begun"}, at ${starSaid(one.at)}`] : one.on && !old.on ? [`${one.name} finished`] : one.at !== old.at ? [`${one.name} moved to ${starSaid(one.at)}`] : one.leg && !old.leg ? [`${one.name} sent to ${legSaid(one.leg)}`] : one.aim?.place !== old.aim?.place ? [one.aim ? `${one.name} aimed at ${placeSaid(one.aim.place)}` : `${one.name} no longer aimed`] : one.over !== old.over ? [one.over ? `${one.name} hung before ${placeSaid(one.over)}` : `${one.name} taken away from ${placeSaid(old.over)}`] : Boolean(one.work) !== Boolean(old.work) || one.work?.place !== old.work?.place ? [one.work ? `${one.name} set to work ${one.work.place ? `on ${atSaid(one.work.place)}` : `at ${starSaid(one.at)}`}` : `${one.name} no longer at work`] : one.drop?.country !== old.drop?.country ? [one.drop ? `${one.name} ${one.kind === "legion" ? "dropped on" : "hung over"} ${polityDisplayName(one.drop.country)}` : `${one.name} ${one.kind === "legion" ? "came back up" : `left ${polityDisplayName(old.drop.country)}`}`] : didNow(one.id) ? [didNow(one.id)] : one.flared !== old.flared ? [`${one.name} pulled a flare`] : one.by !== old.by && one.by && !one.leg ? [`${one.name} moved to ${placeSaid(one.by)}`] : []; }), ...(was.weapons || []).filter(({ id }) => !(now.weapons || []).some((one) => one.id === id)).map(({ name, on }) => (on ? `${name} is used up` : `${name} is not being built`)), ...Object.keys(was.gone || {}).filter((place) => !now.gone?.[place]).map((place) => `${placeAt(place)?.name || place} is there again`)];
  },
});
