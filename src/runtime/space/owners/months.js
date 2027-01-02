/*! Open Historia — everybody else's months in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one place where anybody but the player gets older. On the first of each month, and on no other day, whatever it is that moves the days (a skip, live time, a clock that stands on the Earth):
//
//   1. every book is worked out to that day, one after another, in an order drawn anew each month, and each sees what the ones before it have just done;
//   2. all of them choose what to do from one and the same picture of who is where, with what is ordered and on its way in it;
//   3. two who ask for one land on the same day: the one who would be there first has it, then a draw. The other chooses again.
//
// So a year is the same in one skip and in 365, whoever is looked at first. The player needs nothing of it: whoever has nothing up there yet has the others' months all the same (program.js).
// Nothing here is told to the AI. Pure.
import { addGameDays } from "../../gameDates.js";
import { withThe } from "../../withThe.js";
import { PLACE_KEYS, placeSaid } from "../places.js";
import { settleSpace } from "../program.js";
import { withPowers } from "../age/powers.js";
import { ageOf } from "../age/record.js";
import { bookLands, claimKey, homesOn } from "../age/settled.js";
import { throwOf } from "../age/rule.js";
import { bookOn, closeBook, hasOwners, openBook, ownersOf } from "./books.js";
import { decide } from "./decide.js";
import { withLoanDay } from "./loans.js";
import { withQuarrelDay, withWanted } from "./quarrels.js";
import { withLissMonth } from "./wants.js";

const firstAfter = (date) => `${addGameDays(`${date.slice(0, -2)}01`, 32).slice(0, -2)}01`;
// (Every world round the Sun: nobody of them goes further yet.)
const WORLDS = PLACE_KEYS.filter((place) => place !== "orbit");
const landsOf = (world, ref) => WORLDS.flatMap((place) => bookLands(world, place).filter(({ party }) => party === ref).map((one) => ({ ...one, place, key: claimKey(place, one.land) }))).filter(({ land }) => land);
const claimsOf = (world) => world.spaceShared.claims || {};
// Who asked for what, from a day on: what nobody had asked for before.
const withClaims = (world, rows, on) => { const had = claimsOf(world), more = rows.filter(({ key }) => !had[key]); return more.length ? { ...world, spaceShared: { ...world.spaceShared, claims: { ...had, ...Object.fromEntries(more.map(({ key, party }) => [key, { by: party, on }])) } } } : world; };
const mine = (world) => WORLDS.flatMap((place) => homesOn(world, place).flatMap(({ land, also = [] }) => [land, ...also.map(({ id }) => id)]).filter(Boolean).map((land) => ({ key: claimKey(place, land), party: "you" })));

const draw = (world, date, ...words) => throwOf(world.spaceShared.seed, "owners", date, ...words);
// What each of them chose, from one picture, until no two ask for the same land.
const withChoices = (start, date) => {
  let world = start, open = ownersOf(start).map(({ ref }) => ref); const had = new Map(open.map((ref) => [ref, new Set(landsOf(start, ref).map(({ key }) => key))]));
  while (open.length) {
    const tried = open.map((ref) => { const made = closeBook(world, ref, decide(openBook(world, ref), ref, date)); return { ref, book: made.spaceOwners[ref], fresh: landsOf(made, ref).filter(({ key }) => !had.get(ref).has(key)) }; });
    const first = new Map(); for (const { ref, fresh } of tried) for (const { key, from } of fresh) { const now = { ref, from, draw: draw(world, date, key, ref) }, best = first.get(key); if (!best || from < best.from || (from === best.from && now.draw < best.draw)) first.set(key, now); }
    const done = tried.filter(({ ref, fresh }) => fresh.every(({ key }) => first.get(key).ref === ref)), sure = done.length ? done : tried.filter(({ ref }) => ref === [...first.values()].sort((a, b) => a.draw - b.draw)[0].ref);
    world = { ...world, spaceOwners: { ...world.spaceOwners, ...Object.fromEntries(sure.map(({ ref, book }) => [ref, book])) } };
    world = withClaims(world, sure.flatMap(({ fresh }) => fresh), date); open = open.filter((ref) => !sure.some((one) => one.ref === ref));
  }
  return world;
};
const met = (world) => Object.values(ageOf(world).others).some((one) => one?.met);
// One month of all of them: { world, happened }, `happened` the first of each of them on each world.
const withMonth = (start, date, player) => {
  let world = withClaims(start, mine(start), date); const order = ownersOf(start).map(({ ref }) => ref).sort((a, b) => draw(start, date, a) - draw(start, date, b) || (a < b ? -1 : 1)), was = bookOnAll(start);
  for (const ref of order) { const book = world.spaceOwners[ref], from = bookOn(book); if (!(from < date)) continue; const open = settleSpace(openBook(world, ref), book.name, from, date).world; world = closeBook(world, ref, met(open) ? withPowers(open, date) : open); world = withClaims(world, landsOf(world, ref), date); }
  const happened = ownersOf(world).flatMap(({ ref, name, kind }) => WORLDS.flatMap((place) => { const [one] = bookLands(world, place).filter(({ party }) => party === ref).sort((a, b) => (a.from < b.from ? -1 : 1)); return one && one.from > was && one.from <= date ? [{ on: one.from, what: "owner", id: `${ref}:${place}`, place, says: `${kind === "country" ? withThe(name).replace(/^the /, "The ") : name} has people living on ${placeSaid(place)}: ${one.name}` }] : []; }));
  // (Whoever wants something of his: only in a game begun with that.)
  world = withChoices(world, date); if (!world.spaceShared.rivals) return { world, happened };
  const due = withQuarrelDay(world, date, player), owed = withLoanDay(due.world, date, player), wants = withWanted(owed.world, date, player), liss = withLissMonth(wants.world, date, player); return { world: liss.world, happened: [...happened, ...due.happened, ...owed.happened, ...wants.happened, ...liss.happened] };
};
const bookOnAll = (world) => world.spaceShared.on;
/** Every first of a month up to a day that the others haven't had yet: { world, happened }. */
export const withOwnersTo = (start, day, player = "") => {
  let world = start; const happened = []; if (!hasOwners(world)) return { world, happened };
  for (let first = firstAfter(world.spaceShared.on); first <= day; first = firstAfter(first)) { const done = withMonth(world, first, player); world = { ...done.world, spaceShared: { ...done.world.spaceShared, on: first } }; happened.push(...done.happened); }
  return { world, happened };
};
/** The last of the player's own parts (age/parts.js), in a game with others in it. */
export const ownersPart = Object.freeze({
  key: "owners",
  nextDay: (_age, from) => firstAfter(from),
  onDay: (world, day, { player }) => withOwnersTo(world, day, player),
});
