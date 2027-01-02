// What the trial page plays with: the game's own sums, and three beginnings. Build: npx esbuild docs/integration/space-owners/trial/engine.js --bundle --format=iife --global-name=Trial --minify-syntax --outfile=<folder>/engine.js
import { withRule } from "../../../../src/runtime/rules/builtIn.js";
import { settleSpace } from "../../../../src/runtime/space/program.js";
import { fortuneOf } from "../../../../src/runtime/space/purse.js";
import { wholeSaid } from "../../../../src/runtime/space/coins.js";
import { monthsOn, withKnown } from "../../../../src/runtime/space/age/others.js";
import { ageOf } from "../../../../src/runtime/space/age/record.js";
import { bookLands, homesOn } from "../../../../src/runtime/space/age/settled.js";
import { landAt, landsOn } from "../../../../src/runtime/space/age/lands.js";
import { fleetsOf } from "../../../../src/runtime/space/age/aloft.js";
import { closeBook, openBook, ownersOf, withOwners } from "../../../../src/runtime/space/owners/books.js";
import { ANSWERS, bluffWorks, moodOfOwner, QUARREL_NUMBERS, quarrelOpen, quarrelSaid, quarrelsOf, sidesOf, whySaid, withQuarrelAnswer } from "../../../../src/runtime/space/owners/quarrels.js";
import { canBorrow, collectorSides, LOAN_NUMBERS, loanAnswers, loanOpen, withLoan, withLoanAnswer } from "../../../../src/runtime/space/owners/loans.js";
import { OWNER_ROWS, PEOPLE_ROWS, ownerRow } from "../../../../src/runtime/space/owners/rows.js";

const NAME = "You", FAR = "p:tau-ceti:1", found = (names) => names.map((name) => ({ name, on: "2029-01-02" })), TECHS = ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Domes", "Orbital Dock"], site = { name: "Kourou", lng: -52.77, lat: 5.24, own: true };
const colony = (id, name, place, land, people, since = "2032-01-01") => { const at = landAt(place, land); return { id, name, place, land, good: at.good, site: name, spot: { lng: at.lng, lat: at.lat }, since, people, plots: [], next: [], calling: "" }; };
const fleet = (id, name, at, many, on) => (many ? [{ id, name, ships: { cruiser: many }, at, since: on }] : []);
const person = (score, fortune) => ({ person: { home: "Ireland", name: NAME, stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune } }, character: { settings: { fortuneStat: "fortune" } }, relations: OWNER_ROWS.filter(({ kind }) => kind === "country").map(({ name }) => ({ a: NAME, b: name, score })) });
const book = (date, colonies, fleets, purse) => ({ on: date, site, craft: [], bases: [], ...(purse ? { purse } : {}), age: { on: date, tree: { found: found(TECHS) }, colonies, fleets } });
/** The three beginnings: { world, date, place }. */
export const START = {
  moon: ({ mood, yours, theirs, seed }) => {
    const date = "2040-01-10", his = { ...person(mood, 5e9), hisSpace: book(date, [colony("colony-1", "Halley", "moon", "shackleton", 900)], fleet("fleet-1", "First Fleet", "earth", yours, date)) };
    const world = withOwners(his, { refs: ["country:China"], player: NAME, date, seed, rivals: true });
    return { place: "moon", date, world: closeBook(world, "country:China", { ...openBook(world, "country:China"), hisSpace: book(date, [colony("colony-1-cn", "Yutu", "moon", "peary", 1200)], fleet("fleet-1-cn", "Yutu Fleet", "earth", theirs, date), 2e8) }) };
  },
  hurn: ({ yours, seed }) => {
    const date = "2061-01-10", land = landsOn(FAR)[0].id, his = { ...person(0, 9e9), hisSpace: book(date, [colony("colony-1", "Far Hill", FAR, land, 24000)], fleet("fleet-1", "First Fleet", FAR, yours, date)) };
    return { place: FAR, date, world: withKnown(withOwners(his, { refs: ["country:China"], player: NAME, date, seed, rivals: true }), "hurn", "met", date) };
  },
  loan: ({ mood, yours, theirs, seed }) => {
    const date = "2040-01-10", his = { ...person(mood, 6e7), hisSpace: book(date, [colony("colony-1", "Halley", "moon", "shackleton", 900)], fleet("fleet-1", "First Fleet", "earth", yours, date)) };
    const world = withOwners(his, { refs: ["country:China", "country:Brazil", "country:United Kingdom"], player: NAME, date, seed, rivals: true });
    return { place: "moon", date, world: withKnown(closeBook(world, "country:China", { ...openBook(world, "country:China"), hisSpace: book(date, [colony("colony-1-cn", "Yutu", "moon", "peary", 1200)], fleet("fleet-1-cn", "Yutu Fleet", "earth", theirs, date), 2e8) }), "kessari", "met", date) };
  },
  race: ({ mood, yours, seed }) => { const date = "2030-01-10"; return { place: "moon", date, world: withOwners({ ...person(mood, 5e10), hisSpace: book(date, [colony("colony-1", "Halley", "moon", "shackleton", 400, "2028-06-01")], fleet("fleet-1", "First Fleet", "earth", yours, date)) }, { player: NAME, date, seed, rivals: true }) }; },
};
export const on = (world, from, to) => settleSpace(world, NAME, from, to).world;
export const answer = (world, id, what, date) => withQuarrelAnswer(world, NAME, id, what, { date });
export const money = (world) => wholeSaid(Math.max(0, Math.round(fortuneOf(world, NAME) || 0)));
export const cruisers = (world) => fleetsOf(world).reduce((sum, { ships }) => sum + (ships.cruiser || 0), 0);
export const told = (world) => ageOf(world).told.filter(({ what }) => what === "owner").slice(-40).reverse();
/** Whose each land of a world is: [{ id, name, lng, lat, edge, by }], `by` "you", one of them, or "". */
export const lands = (world, place, date) => {
  const his = new Set(homesOn(world, place, date).filter(({ left }) => !left).map(({ land }) => land)), theirs = new Map(bookLands(world, place).filter(({ from }) => from <= date).map(({ land, party }) => [land, party]));
  return landsOn(place).map(({ id, name, good, lng, lat, edge }) => ({ id, name, good, lng, lat, edge, by: his.has(id) ? "you" : theirs.get(id) || "" }));
};
export const quarrel = (world, date) => { const one = quarrelOpen(world); return one && { ...one, says: quarrelSaid(one), whyIs: whySaid(one), answers: ANSWERS[one.how], bluffs: one.how === "asks" ? 0 : bluffWorks(world, one, date), sides: one.how === "asks" ? null : sidesOf(world, one, date), costs: wholeSaid(one.price), row: ownerRow(one.by) }; };
export const last = (world) => quarrelsOf(world).filter(({ over }) => over).at(-1);
export const mood = (world, ref, date) => moodOfOwner(world, ref, date, NAME);
export const withNumber = (world, id, value) => ({ ...world, builtInRules: withRule(world, id, value) });
export const loan = (world, date) => { const one = loanOpen(world); return one && { ...one, answers: loanAnswers(one), owes: wholeSaid(one.back), sides: one.comes ? collectorSides(world, one, date) : null }; };
export const lends = (world, date) => canBorrow(world, date);
export const borrow = (world, sum, date) => withLoan(world, NAME, sum, { date });
export const loanAnswer = (world, what, date) => withLoanAnswer(world, NAME, what, { date });
export const NUMBERS = [...QUARREL_NUMBERS, ...LOAN_NUMBERS];
export { wholeSaid, OWNER_ROWS, ownersOf, ownerRow, PEOPLE_ROWS, monthsOn };
