/*! Open Historia — somebody else wants his land © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// An owner with a book of its own (books.js) who has run out of the ground it wants looks at what the player has. What comes of it goes by what it thinks of him, and that is the one opinion there is:
// for a nation the one it has of him on the Earth, for a company its own (rows.js).
//
//   it likes him        it asks for the land, and names what it would pay. He sells, or says no, and nothing comes of a no
//   it doesn't          it sends its warships, and says so months ahead: which land, why, what it takes to be left alone, and the day they are there
//       pay             they turn round that day
//       bluff           he says he has more than they can see. Believed, they turn round; if not, they come all the same. Once for each time they come
//       win             with a power that makes peoples like him: they turn round, and whoever wanted land offers to buy it instead
//       fight           his own warships at the Sun meet them on that day. Whoever wins has the land from then on, and those who live there live on under them
//                       (no answer by then is this one)
//
//   world.spaceShared.quarrels   [{ id, by, place, land, name, how: "asks" | "comes" | "tribute", why: "kind" | "room", good, since, due, leaves, price, offer, ships, answer, called, over, end, won, lost }]
// A PEOPLE OF THE STARS can want something too. Somebody with a colony out there, years after it began, hears from one house of the Hurn: a price, named a year ahead (how: "tribute"). Paid, that house leaves him alone for years.
// Bluffed, the same as above. Fought, his warships at that star meet them: beaten, they think the better of him, and if he loses they take twice the price. No world is taken, and nobody who lives there is harmed. None of it ever happens round the Sun.
//
//       house     which of the five houses; `place` the star's world he holds there          ships     its warships that come          leaves, due     the day they leave the Earth, and the day they are there          called   the bluff that wasn't believed
//       over      the day it ended          end   "sold" | "kept" | "paid" | "believed" | "won" | "held" | "taken" | "robbed"          lost   { you, they }: the warships each side is without until they are mended
//
// Only in a game that began with rivals (begin.js). Every number is on the Rules & AI page, in the words the owner of the game approved (rules/numbers.js SPACE_RIVALS). Nothing here is told to the AI. Pure.
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { withThe } from "../../withThe.js";
import { spacePower } from "../../powerSpace.js";
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { normalizeSpace } from "../atWork.js";
import { wholeSaid } from "../coins.js";
import { placeSaid } from "../places.js";
import { pay, priceOf } from "../program.js";
import { fortuneOf, withMoneyIn } from "../purse.js";
import { bySum, forceOf, forceSaid, starAt, warshipsIn, withDropped, worthOf } from "../age/battles.js";
import { colonyOn } from "../age/colony.js";
import { fleetsOf, flying } from "../age/aloft.js";
import { landAt } from "../age/lands.js";
import { hasMet, monthsOn as onFirst, withMark } from "../age/others.js";
import { partShips, withPartShips } from "../age/powers.js";
import { partyThinks, YOU } from "../age/parties.js";
import { ageOf, newAgeId, told, withAge, withAgeOn } from "../age/record.js";
import { roadOn } from "../age/roads.js";
import { throwOf } from "../age/rule.js";
import { bookLands, claimKey, homesOn } from "../age/settled.js";
import { GOODS } from "../age/spots.js";
import { freeBest } from "../age/spread.js";
import { coloniesOf } from "../age/standing.js";
import { HOUSES } from "../age/throneHurn.js";
import { emptied } from "../age/weapons.js";
import { closeBook, openBook, ownersOf } from "./books.js";
import { ownerRow } from "./rows.js";
import { lissBeside, withLissLost } from "./seat.js";

const n = ruleNumber;
/** The first of the month so many months on, of a number that may have a part of one. */
export const monthsOn = (date, many) => onFirst(date, Math.round(many));

const shared = (world, change) => ({ ...world, spaceShared: { ...world.spaceShared, ...change } });
export const quarrelsOf = (world) => world?.spaceShared?.quarrels || [];
export const quarrelOpen = (world) => quarrelsOf(world).find(({ over }) => !over) || null;
const put = (world, id, change) => shared(world, { quarrels: quarrelsOf(world).map((one) => (one.id === id ? { ...one, ...change } : one)) });
const line = (world, date, id, says) => withAge(world, (age) => told(age, { on: date, what: "owner", id, says }));
const houseName = ({ house }) => HOUSES.find(({ id }) => id === house)?.name || "";
/** Whoever it is with, as a sentence begins. */
// (Inside a sentence: "the United States".)
const midway = (name) => name.replace(/^The /, "the ");
const whoOf = (one) => houseName(one) || nameOf(one.by);
/** "China", "The United States", "Orrery Works", as a sentence begins. */
const nameOf = (ref) => { const { kind, name } = ownerRow(ref); return kind === "country" ? withThe(name).replace(/^the /, "The ") : name; };
/** What it thinks of him, of a hundred. */
export const moodOfOwner = (world, ref, date, player = "") => { const row = ownerRow(ref); return row.kind === "firm" ? row.mood : partyThinks(world, ref, date, player)?.mood ?? 50; };

// --- Who could fight ------------------------------------------------------------------------------------------------------------------------------------------
// Warships at a star that aren't on their way anywhere.
const readyIn = (world, date, star = "sun") => fleetsOf(world).filter((one) => !flying(one, date) && one.at && starAt(one.at) === star && Object.keys(warshipsIn(one.ships)).length);
const sum = (fleets) => fleets.reduce((all, { ships }) => { for (const [kind, many] of Object.entries(warshipsIn(ships))) all[kind] = (all[kind] || 0) + many; return all; }, {});
/** Somebody's warships at a star, as a side of a battle. */
export const sideAt = (open, party, name, date, star) => { const fleets = readyIn(open, date, star), force = forceOf(open, fleets, date); return { party, name, ids: fleets.map(({ id }) => id), mends: true, lead: sum(fleets).flagship ? "flagship" : "cruiser", ...force, worth: worthOf(force) }; };
// (With a seat at their table, ships of the Liss stand beside his: seat.js.)
const withLiss = (world, side, date) => { const beside = lissBeside(world, date); if (!beside) return side; const both = { ...side, beside, ships: { ...side.ships, cruiser: (side.ships.cruiser || 0) + beside } }; return { ...both, worth: worthOf(both) }; };
/** The two sides as they stand on a day: { yours, theirs }, each { party, name, ids, ships, worth, … } as battles.js has a side. */
export const sidesOf = (world, one, date) => {
  const star = starAt(one.place || "earth");
  if (one.how === "tribute") { const force = { ships: one.ships, guns: 1, shield: 1 }; return { yours: withLiss(world, sideAt(world, YOU, "You", date, star), date), theirs: { party: one.by, name: houseName(one), ids: [], mends: false, lead: "cruiser", ...force, worth: worthOf(force) } }; }
  return { yours: withLiss(world, sideAt(world, YOU, "You", date, star), date), theirs: sideAt(openBook(world, one.by), one.by, ownerRow(one.by).name, date, star) };
};
/** What the Kessari have lent, to whom (loans.js). */
export const loansOf = (world) => world?.spaceShared?.loans || [];
/** The power of his that makes a bluff believed, and the one that wins them over, each or null. */
export const luckyBluff = (world) => (ruleHolds(world, "h-bluff") ? spacePower(world, "luck") : null);
export const winsOver = (world, one) => (one.how !== "asks" && ruleHolds(world, "h-wins") ? spacePower(world, "liked") : null);
/** How often of a hundred he would be believed: always with that power, and otherwise never while he is late with the Kessari. */
export const bluffWorks = (world, one, date) => { if (luckyBluff(world)) return 100; if (loansOf(world).some(({ of, over, comes }) => of === YOU && !over && comes)) return 0; const { yours, theirs } = sidesOf(world, one, date), share = theirs.worth ? yours.worth / theirs.worth : 2; return Math.max(5, Math.min(90, Math.round(n(world, "q-bluff") * (0.5 + share / 2)))); };

// --- It begins ------------------------------------------------------------------------------------------------------------------------------------------------------
// What the land brings in so many years, and never less than two bases there.
const worthOfLand = (world, place, home, date) => {
  const colony = home.colony ? coloniesOf(world, date).find(({ id }) => id === home.id) : null, now = colony ? colonyOn(world, colony, date) : null;
  return Number(Math.max(2 * priceOf.base(world, place, 6, date), now ? (now.made - now.costs) * 12 * n(world, "q-years") : 0).toPrecision(2));
};
// The land of his it would want: on a world where it lives, of the kind it is after where none of those is free, or any at all where nothing is.
const wantedBy = (world, ref, date) => {
  const row = ownerRow(ref), open = openBook(world, ref);
  for (const place of row.goes) {
    const his = homesOn(world, place, date).filter((one) => one.land && !one.left && one.since <= monthsOn(date, -12)); if (!his.length || !bookLands(world, place).some(({ party, from }) => party === ref && from <= date)) continue;
    const free = freeBest(open, place, date), good = free.some((land) => land.good === row.covets) ? null : his.find(({ land }) => landAt(place, land)?.good === row.covets), home = good || (free.length ? null : his[0]);
    if (home) return { place, home, why: good ? "kind" : "room" };
  }
  return null;
};
// A house names its price: to whoever has had a colony among the stars for some years, and has met them.
const tributeOf = (world, date) => {
  if (!hasMet(world, "hurn", date) || !ruleHolds(world, "q-hurn-first")) return null;
  const out = coloniesOf(world, date).filter((one) => starAt(one.place) !== "sun"); if (!out.some(({ since }) => since <= monthsOn(date, -12 * n(world, "q-hurn-first")))) return null;
  const seed = world.spaceShared.seed, all = quarrelsOf(world), free = HOUSES.filter(({ id }) => !all.some(({ house, over }) => house === id && over > monthsOn(date, -12 * n(world, "q-hurn-again")))); if (!free.length) return null;
  const house = free[Math.floor(throwOf(seed, "house", date) * free.length)], best = [...out].sort((a, b) => b.people - a.people || (a.id < b.id ? -1 : 1))[0], many = Math.floor((partShips(world, "hurn", house.id, date) * n(world, "q-hurn-part")) / 100); if (many < 1) return null;
  const brings = out.reduce((sum, one) => { const now = colonyOn(world, one, date); return sum + now.made - now.costs; }, 0) * 12 * n(world, "q-hurn-price");
  return { id: `quarrel-${all.length + 1}`, by: "other:hurn", house: house.id, how: "tribute", place: best.place, name: best.name, since: date, due: monthsOn(date, n(world, "q-hurn-warns")), price: Number(Math.max(1e9, brings).toPrecision(2)), ships: { cruiser: many } };
};
/** One of them, on a first of the month: { world, happened }. */
export const withWanted = (start, date, player) => {
  const all = quarrelsOf(start), since = (years) => monthsOn(date, -12 * years); if (quarrelOpen(start) || all.some(({ over }) => over > since(n(start, "q-between")))) return { world: start, happened: [] };
  const price = tributeOf(start, date); if (price) { const row = { on: date, what: "owner", id: price.id, place: price.place, says: quarrelSaid(price) }; return { world: withAge(shared(start, { quarrels: [...all, price] }), (age) => told(age, row)), happened: [row] }; }
  if (!ruleHolds(start, "q-friend")) return { world: start, happened: [] };
  for (const { ref } of ownersOf(start).sort((a, b) => throwOf(start.spaceShared.seed, "wants", date, a.ref) - throwOf(start.spaceShared.seed, "wants", date, b.ref))) {
    if (all.some(({ by, over }) => by === ref && over > since(n(start, "q-again")))) continue;
    const wants = wantedBy(start, ref, date); if (!wants) continue;
    const { place, home, why } = wants, land = landAt(place, home.land), likes = ownerRow(ref).peaceful || moodOfOwner(start, ref, date, player) >= n(start, "q-friend"), base = { id: `quarrel-${all.length + 1}`, by: ref, place, land: land.id, name: home.name, why, good: land.good, since: date, price: worthOfLand(start, place, home, date) };
    let one;
    if (likes) one = { ...base, how: "asks", due: monthsOn(date, n(start, "q-months")) };
    else {
      // (Nobody comes with nothing: one without warships builds them first, decide.js.)
      const { theirs } = sidesOf(start, { by: ref }, date), ships = sum(readyIn(openBook(start, ref), date)); if (!theirs.worth) continue;
      const days = diffGameDays(date, roadOn(openBook(start, ref), "earth", place, date)?.arrives || date) || 1; let due = monthsOn(date, n(start, "q-months")); while (diffGameDays(date, due) < days + 30) due = monthsOn(due, 1);
      one = { ...base, how: "comes", due, leaves: addGameDays(due, -days), ships };
    }
    const row = { on: date, what: "owner", id: one.id, place, says: quarrelSaid(one) }; return { world: withAge(shared(start, { quarrels: [...all, one] }), (age) => told(age, row)), happened: [row] };
  }
  return { world: start, happened: [] };
};
/** Why it wants it, in a sentence of its own. */
export const whySaid = ({ why, good, place, by, how }) => (how === "tribute" ? "Whoever has worlds among the stars pays them, or shows that they needn't" : why === "kind" ? `There is no land with ${GOODS[good].says} left on ${placeSaid(place)}, and ${ownerRow(by).aim.replace(/^To /, "it means to ")}` : `There is no free land left on ${placeSaid(place)}, and it still wants more there`);
/** What it is about, in a line. */
export const quarrelSaid = (one) => { if (one.how === "tribute") return `${houseName(one)} of the Hurn names a price for leaving your worlds alone: ${wholeSaid(one.price)}. ${forceSaid(one.ships)} come for it at ${one.name} on ${dayIn(one.due)}`; const land = landAt(one.place, one.land)?.name || one.name, on = placeSaid(one.place); return one.how === "asks" ? `${nameOf(one.by)} would like to have ${land} on ${on}, and offers ${wholeSaid(one.price)} for it` : `${nameOf(one.by)} wants ${land} on ${on}. ${forceSaid(one.ships)} will be there on ${dayIn(one.due)}, unless you pay ${wholeSaid(one.price)}`; };
/** "1 August 2040" */
export const dayIn = (date) => dayOf(date);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], dayOf = (date) => { const [year, month, day] = date.split("-").map(Number); return `${day} ${MONTHS[month - 1]} ${year}`; };

// --- Whose it is from then on -------------------------------------------------------------------------------------------------------------------------------------------
/** A land with all that stands in it, from the player to one of them. Nobody has to leave: those who live there live on, under somebody else. */
export const withLandTo = (world, { place, land, by }, date) => {
  const space = normalizeSpace(world.hisSpace), bases = space.bases.filter((one) => one.place === place && one.land === land && !one.closed), colonies = ageOf(world).colonies.filter((one) => one.place === place && homesOn(world, place).some((home) => home.id === one.id && home.land === land));
  const left = emptied(world, place, new Set([land]), false, date).world; let open = openBook(left, by); const tag = open.spaceBook.tag;
  for (const { base: _base, ...one } of colonies) { const id = newAgeId(open, "colony"); open = withAge(open, (age) => ({ colonies: [...age.colonies, { ...one, id, calling: "" }] })); }
  const taken = bases.filter((one) => !one.colony).map((one) => { const { marker: _marker, ...rest } = one; return { ...rest, id: `${one.id}-${tag}` }; });
  if (taken.length) open = { ...open, hisSpace: { ...normalizeSpace(open.hisSpace), bases: [...normalizeSpace(open.hisSpace).bases, ...taken] } };
  // (Of his own record his bases there are gone with it, and not only shut.)
  const gone = new Set(bases.map(({ id }) => id)), closed = closeBook({ ...left, hisSpace: { ...normalizeSpace(left.hisSpace), bases: normalizeSpace(left.hisSpace).bases.filter(({ id }) => !gone.has(id)) } }, by, open);
  return withHeld(closed, { place, land, by }, date);
};
const withHeld = (world, { place, land, by }, date) => shared(world, { lands: { ...world.spaceShared.lands, [claimKey(place, land)]: { by, on: date } } });

// --- What he answers ------------------------------------------------------------------------------------------------------------------------------------------------------
export const ANSWERS = Object.freeze({ asks: ["sell", "no"], comes: ["pay", "bluff", "win", "fight"], tribute: ["pay", "bluff", "win", "fight"] });
const paidTo = (world, ref, amount, text, date) => { const open = openBook(world, ref); return closeBook(world, ref, withMoneyIn(open, ownerRow(ref).name, { amount, text, date }).world); };
/** { world, says } or { world, problem }. */
export const withQuarrelAnswer = (world, player, id, answer, { date }) => {
  const one = quarrelsOf(world).find((each) => each.id === id); if (!one || one.over) return { world, problem: "That is over already." };
  if (!ANSWERS[one.how].includes(answer)) return { world, problem: "Choose one of these." };
  const ends = (next, end, says, more = {}) => ({ world: withAgeOn(line(put(next, id, { ...more, answer, over: date, end }), date, id, says), date, () => ({})), says }), tribute = one.how === "tribute", name = whoOf(one), land = tribute ? "your worlds" : landAt(one.place, one.land)?.name;
  if (answer === "no") return ends(world, "kept", `You keep ${land}, and ${midway(name)} lets it rest`);
  if (answer === "sell") { const sold = withLandTo(world, one, date); return ends(withMoneyIn(sold, player, { amount: one.price, text: `${land}, to ${ownerRow(one.by).name}`, date, taxable: true }).world, "sold", `${name} has ${land} now, and paid you ${wholeSaid(one.price)}`); }
  if (answer === "pay") { const paid = pay(world, player, one.price, `${houseName(one) || ownerRow(one.by).name}, to leave ${land} alone`, date); return paid.problem ? { world, problem: paid.problem } : ends(tribute ? paid.world : paidTo(paid.world, one.by, one.price, `For leaving ${land} alone`, date), "paid", `You paid ${wholeSaid(one.price)}, and ${midway(name)} turned its ships round`); }
  if (answer === "win") {
    if (!winsOver(world, one)) return { world, problem: "You have no power that wins them over, or it is switched off." };
    if (tribute) return ends(world, "won", `You won ${midway(name)} over, and they leave you alone`);
    // (From then on it is as if they had liked him to begin with.)
    const { ships: _ships, leaves: _leaves, answer: _answer, called: _called, ...rest } = one, says = `You won ${midway(name)} over. Their ships turn round, and they offer you ${wholeSaid(one.price)} for ${land}`, next = shared(world, { quarrels: quarrelsOf(world).map((each) => (each.id === id ? { ...rest, how: "asks" } : each)) });
    return { world: withAgeOn(line(next, date, id, says), date, () => ({})), says };
  }
  if (answer === "bluff") {
    if (one.called) return { world, problem: "They didn't believe you the first time." };
    if (throwOf(world.spaceShared.seed, "bluff", id) * 100 < bluffWorks(world, one, date)) return ends(world, "believed", `${name} believed you, and turned its ships round`);
    const says = `${name} didn't believe you. They come all the same`; return { world: withAgeOn(line(put(world, id, { called: date }), date, id, says), date, () => ({})), says };
  }
  return { world: withAgeOn(put(world, id, { answer: "fight" }), date, () => ({})), says: `You meet them on ${dayIn(one.due)}` };
};
const lissLost = ({ liss }) => (liss ? `, and the Liss ${forceSaid({ cruiser: liss })} beside you` : "");
// Over a price: whoever lost a ship is without it, and nothing else changes hands but money.
const withPriceFought = (start, player, one, { yours }, result, date) => {
  const won = result.won === YOU, name = houseName(one), shared = withLissLost(start, yours, result.sides[0].downed, date), lost = { you: warshipsIn(shared.his), they: warshipsIn(result.sides[1].downed) }, cost = (ships) => (Object.keys(ships).length ? forceSaid(ships) : "nothing");
  let world = withDropped(shared.world, yours.ids, shared.his, date), takes = 0; if (lost.they.cruiser) world = withPartShips(world, "hurn", one.house, -lost.they.cruiser, date);
  if (won) world = withMark(world, "hurn", "beat", n(world, "q-hurn-won"), date, 120); else { takes = Math.min(2 * one.price, Math.max(0, Math.floor(fortuneOf(world, player) ?? 2 * one.price))); if (takes) world = pay(world, player, takes, `${name}, after the battle at ${one.name}`, date).world; }
  const says = won ? `You beat ${name} at ${one.name}, and they think the better of you. You lost ${cost(lost.you)}, they lost ${cost(lost.they)}${lissLost(shared)}` : `${name} won at ${one.name}${yours.worth ? "" : ", where no warship of yours was"}, and took ${wholeSaid(takes)}. You lost ${cost(lost.you)}, they lost ${cost(lost.they)}${lissLost(shared)}`;
  const row = { on: date, what: "owner", id: one.id, place: one.place, says }; return { world: withAge(put(world, one.id, { over: date, end: won ? "held" : "robbed", won: won ? YOU : one.by, lost, ...(takes ? { took: takes } : {}) }), (age) => told(age, row)), happened: [row] };
};
/** Two sides met over a land: what came of it in both their books. `result`: as battles.js bySum gives it, `sides` ours first. For whoever works the battle out (flown by hand, or by the sum). */
export const withFought = (start, player, one, { yours, theirs }, result, date) => {
  if (one.how === "tribute") return withPriceFought(start, player, one, { yours }, result, date);
  const won = result.won === YOU, land = landAt(one.place, one.land)?.name, name = nameOf(one.by), shared = withLissLost(start, yours, result.sides[0].downed, date), lost = { you: warshipsIn(shared.his), they: warshipsIn(result.sides[1].downed) };
  let world = withDropped(shared.world, yours.ids, shared.his, date); world = closeBook(world, one.by, withDropped(openBook(world, one.by), theirs.ids, result.sides[1].downed, date));
  world = won ? withHeld(world, { ...one, by: YOU }, date) : withLandTo(world, one, date);
  const cost = (ships) => (Object.keys(ships).length ? forceSaid(ships) : "nothing"), says = won ? `You held ${land} against ${midway(name)}. You lost ${cost(lost.you)}, they lost ${cost(lost.they)}${lissLost(shared)}` : yours.worth ? `${name} won the battle for ${land}, and has it now. You lost ${cost(lost.you)}, they lost ${cost(lost.they)}${lissLost(shared)}` : `${name} took ${land}: no warship of yours was there`;
  const row = { on: date, what: "owner", id: one.id, place: one.place, says }; return { world: withAge(put(world, one.id, { over: date, end: won ? "held" : "taken", won: won ? YOU : one.by, lost }), (age) => told(age, row)), happened: [row] };
};
/** What is due on a first of the month: { world, happened }. */
export const withQuarrelDay = (world, date, player) => {
  const one = quarrelOpen(world); if (!one || one.due > date) return { world, happened: [] };
  if (one.how === "asks") return { world: put(world, one.id, { over: date, end: "kept" }), happened: [] };
  // (Gone by then, or left: there is nothing to come for.)
  if (one.how === "tribute" ? !coloniesOf(world, date).some(({ place }) => starAt(place) !== "sun") : !homesOn(world, one.place, date).some((home) => home.land === one.land && !home.left)) return { world: put(world, one.id, { over: date, end: "kept" }), happened: [] };
  const sides = sidesOf(world, one, date); return withFought(world, player, one, sides, bySum(world, [sides.yours, sides.theirs], `${world.spaceShared.seed} ${one.id}`), date);
};
