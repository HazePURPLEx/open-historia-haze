/*! Open Historia — somebody else wants his land © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// An owner with a book of its own (books.js) who has run out of the ground it wants looks at what the player has. What comes of it goes by what it thinks of him, and that is the one opinion there is:
// for a nation the one it has of him on the Earth, for a company its own (rows.js).
//
//   it likes him        it asks for the land, and names what it would pay. He sells, or says no, and nothing comes of a no
//   it doesn't          it sends its warships, and says so months ahead: which land, why, what it takes to be left alone, and the day they are there
//       pay             they turn round that day
//       bluff           he says he has more than they can see. Believed, they turn round; if not, they come all the same. Once for each time they come
//       fight           his own warships at the Sun meet them on that day. Whoever wins has the land from then on, and those who live there live on under them
//                       (no answer by then is this one)
//
//   world.spaceShared.quarrels   [{ id, by, place, land, name, how: "asks" | "comes", why: "kind" | "room", good, since, due, leaves, price, offer, ships, answer, called, over, end, won, lost }]
//       ships     its warships that come          leaves, due     the day they leave the Earth, and the day they are there          called   the bluff that wasn't believed
//       over      the day it ended          end   "sold" | "kept" | "paid" | "believed" | "held" | "taken"          lost   { you, they }: the warships each side is without until they are mended
//
// WAITS FOR THE OWNER OF THE GAME: nobody begins a quarrel unless the game was begun with them (`withOwners … rivals: true`). The numbers below go to the Rules & AI page with that yes. Nothing here is told to the AI. Pure.
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { withThe } from "../../withThe.js";
import { changesOf } from "../../rules/builtIn.js";
import { normalizeSpace } from "../atWork.js";
import { wholeSaid } from "../coins.js";
import { placeSaid } from "../places.js";
import { pay, priceOf } from "../program.js";
import { withMoneyIn } from "../purse.js";
import { bySum, forceOf, forceSaid, starAt, warshipsIn, withDropped, worthOf } from "../age/battles.js";
import { colonyOn } from "../age/colony.js";
import { fleetsOf, flying } from "../age/aloft.js";
import { landAt } from "../age/lands.js";
import { monthsOn } from "../age/others.js";
import { partyThinks, YOU } from "../age/parties.js";
import { ageOf, newAgeId, told, withAge, withAgeOn } from "../age/record.js";
import { roadOn } from "../age/roads.js";
import { throwOf } from "../age/rule.js";
import { bookLands, claimKey, homesOn } from "../age/settled.js";
import { GOODS } from "../age/spots.js";
import { freeBest } from "../age/spread.js";
import { coloniesOf } from "../age/standing.js";
import { emptied } from "../age/weapons.js";
import { closeBook, openBook, ownersOf } from "./books.js";
import { ownerRow } from "./rows.js";

/** What the Rules & AI page would say, and what each is worth there. */
export const QUARREL_NUMBERS = Object.freeze([
  { id: "q-friend", usual: 50, text: "A nation or company that thinks {n} or more of 100 of you asks for your land and offers money. One that thinks less sends its warships." },
  { id: "q-months", usual: 6, text: "Whoever comes for your land says so {n} months before they are there." },
  { id: "q-years", usual: 3, text: "To be left alone you pay what the land brings in {n} years, and at least twice what a base there costs. That is also what a friend offers you for it." },
  { id: "q-again", usual: 10, text: "Whoever wanted land of yours leaves you alone for {n} years." },
  { id: "q-between", usual: 3, text: "At least {n} years lie between two who want land of yours." },
  { id: "q-bluff", usual: 30, text: "A bluff is believed {n} times in 100 by somebody as strong as you, more the stronger you are, and never more than 90 times or less than 5." },
]);
const n = (world, id) => { const set = changesOf(world)[id], { usual } = QUARREL_NUMBERS.find((one) => one.id === id); return Number.isFinite(Number(set)) && set !== undefined && set !== "" ? Number(set) : usual; };

const shared = (world, change) => ({ ...world, spaceShared: { ...world.spaceShared, ...change } });
export const quarrelsOf = (world) => world?.spaceShared?.quarrels || [];
export const quarrelOpen = (world) => quarrelsOf(world).find(({ over }) => !over) || null;
const put = (world, id, change) => shared(world, { quarrels: quarrelsOf(world).map((one) => (one.id === id ? { ...one, ...change } : one)) });
const line = (world, date, id, says) => withAge(world, (age) => told(age, { on: date, what: "owner", id, says }));
/** "China", "The United States", "Orrery Works", as a sentence begins. */
const nameOf = (ref) => { const { kind, name } = ownerRow(ref); return kind === "country" ? withThe(name).replace(/^the /, "The ") : name; };
/** What it thinks of him, of a hundred. */
export const moodOfOwner = (world, ref, date, player = "") => { const row = ownerRow(ref); return row.kind === "firm" ? row.mood : partyThinks(world, ref, date, player)?.mood ?? 50; };

// --- Who could fight ------------------------------------------------------------------------------------------------------------------------------------------
// Warships at the Sun that aren't on their way anywhere.
const readyIn = (world, date) => fleetsOf(world).filter((one) => !flying(one, date) && one.at && starAt(one.at) === "sun" && Object.keys(warshipsIn(one.ships)).length);
const sum = (fleets) => fleets.reduce((all, { ships }) => { for (const [kind, many] of Object.entries(warshipsIn(ships))) all[kind] = (all[kind] || 0) + many; return all; }, {});
/** The two sides as they stand on a day: { yours, theirs }, each { party, name, ids, ships, worth, … } as battles.js has a side. */
export const sidesOf = (world, one, date) => {
  const side = (open, party, name) => { const fleets = readyIn(open, date), force = forceOf(open, fleets, date); return { party, name, ids: fleets.map(({ id }) => id), mends: true, lead: sum(fleets).flagship ? "flagship" : "cruiser", ...force, worth: worthOf(force) }; };
  return { yours: side(world, YOU, "You"), theirs: side(openBook(world, one.by), one.by, ownerRow(one.by).name) };
};
/** How often of a hundred he would be believed. */
export const bluffWorks = (world, one, date) => { const { yours, theirs } = sidesOf(world, one, date), share = theirs.worth ? yours.worth / theirs.worth : 2; return Math.max(5, Math.min(90, Math.round(n(world, "q-bluff") * (0.5 + share / 2)))); };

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
/** One of them, on a first of the month: { world, happened }. */
export const withWanted = (start, date, player) => {
  const all = quarrelsOf(start), since = (years) => monthsOn(date, -12 * years); if (quarrelOpen(start) || all.some(({ over }) => over > since(n(start, "q-between")))) return { world: start, happened: [] };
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
export const whySaid = ({ why, good, place, by }) => (why === "kind" ? `There is no land with ${GOODS[good].says} left on ${placeSaid(place)}, and ${ownerRow(by).aim.replace(/^To /, "it means to ")}` : `There is no free land left on ${placeSaid(place)}, and it isn't done there`);
/** What it is about, in a line. */
export const quarrelSaid = (one) => { const land = landAt(one.place, one.land)?.name || one.name, on = placeSaid(one.place); return one.how === "asks" ? `${nameOf(one.by)} would like to have ${land} on ${on}, and offers ${wholeSaid(one.price)} for it` : `${nameOf(one.by)} wants ${land} on ${on}. ${forceSaid(one.ships)} will be there on ${dayIn(one.due)}, unless you pay ${wholeSaid(one.price)}`; };
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], dayIn = (date) => { const [year, month, day] = date.split("-").map(Number); return `${day} ${MONTHS[month - 1]} ${year}`; };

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
export const ANSWERS = Object.freeze({ asks: ["sell", "no"], comes: ["pay", "bluff", "fight"] });
const paidTo = (world, ref, amount, text, date) => { const open = openBook(world, ref); return closeBook(world, ref, withMoneyIn(open, ownerRow(ref).name, { amount, text, date }).world); };
/** { world, says } or { world, problem }. */
export const withQuarrelAnswer = (world, player, id, answer, { date }) => {
  const one = quarrelsOf(world).find((each) => each.id === id); if (!one || one.over) return { world, problem: "That is over already." };
  if (!ANSWERS[one.how].includes(answer)) return { world, problem: "Choose one of these." };
  const ends = (next, end, says, more = {}) => ({ world: withAgeOn(line(put(next, id, { ...more, answer, over: date, end }), date, id, says), date, () => ({})), says }), name = nameOf(one.by), land = landAt(one.place, one.land)?.name;
  if (answer === "no") return ends(world, "kept", `You keep ${land}, and ${name} lets it rest`);
  if (answer === "sell") { const sold = withLandTo(world, one, date); return ends(withMoneyIn(sold, player, { amount: one.price, text: `${land}, to ${ownerRow(one.by).name}`, date, taxable: true }).world, "sold", `${name} has ${land} now, and paid you ${wholeSaid(one.price)}`); }
  if (answer === "pay") { const paid = pay(world, player, one.price, `${ownerRow(one.by).name}, to leave ${land} alone`, date); return paid.problem ? { world, problem: paid.problem } : ends(paidTo(paid.world, one.by, one.price, `For leaving ${land} alone`, date), "paid", `You paid ${wholeSaid(one.price)}, and ${name} turned its ships round`); }
  if (answer === "bluff") {
    if (one.called) return { world, problem: "They didn't believe you the first time." };
    if (throwOf(world.spaceShared.seed, "bluff", id) * 100 < bluffWorks(world, one, date)) return ends(world, "believed", `${name} believed you, and turned its ships round`);
    const says = `${name} didn't believe you. They come all the same`; return { world: withAgeOn(line(put(world, id, { called: date }), date, id, says), date, () => ({})), says };
  }
  return { world: withAgeOn(put(world, id, { answer: "fight" }), date, () => ({})), says: `You meet them on ${dayIn(one.due)}` };
};
/** Two sides met over a land: what came of it in both their books. `result`: as battles.js bySum gives it, `sides` ours first. For whoever works the battle out (flown by hand, or by the sum). */
export const withFought = (start, one, { yours, theirs }, result, date) => {
  const won = result.won === YOU, land = landAt(one.place, one.land)?.name, name = nameOf(one.by), lost = { you: warshipsIn(result.sides[0].downed), they: warshipsIn(result.sides[1].downed) };
  let world = withDropped(start, yours.ids, result.sides[0].downed, date); world = closeBook(world, one.by, withDropped(openBook(world, one.by), theirs.ids, result.sides[1].downed, date));
  world = won ? withHeld(world, { ...one, by: YOU }, date) : withLandTo(world, one, date);
  const cost = (ships) => (Object.keys(ships).length ? forceSaid(ships) : "nothing"), says = won ? `You held ${land} against ${name}. You lost ${cost(lost.you)}, they lost ${cost(lost.they)}` : yours.worth ? `${name} won the battle for ${land}, and has it now. You lost ${cost(lost.you)}, they lost ${cost(lost.they)}` : `${name} took ${land}: no warship of yours was there`;
  const row = { on: date, what: "owner", id: one.id, place: one.place, says }; return { world: withAge(put(world, one.id, { over: date, end: won ? "held" : "taken", won: won ? YOU : one.by, lost }), (age) => told(age, row)), happened: [row] };
};
/** What is due on a first of the month: { world, happened }. */
export const withQuarrelDay = (world, date) => {
  const one = quarrelOpen(world); if (!one || one.due > date) return { world, happened: [] };
  if (one.how === "asks") return { world: put(world, one.id, { over: date, end: "kept" }), happened: [] };
  // (Gone by then, or left: there is nothing to come for.)
  if (!homesOn(world, one.place, date).some((home) => home.land === one.land && !home.left)) return { world: put(world, one.id, { over: date, end: "kept" }), happened: [] };
  const sides = sidesOf(world, one, date); return withFought(world, one, sides, bySum(world, [sides.yours, sides.theirs], `${world.spaceShared.seed} ${one.id}`), date);
};
