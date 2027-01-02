/*! Open Historia — a book for everybody who owns something in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the player has stays where it always was (`world.hisSpace`). Everybody else with something of their own has the same kind of record, in a book of theirs, and the game's own sums work it out:
// the book is opened, which makes a world in which it is the one that is played, the days go by, and it is closed again. So nobody's colony or fleet carries an owner with it: it is in its owner's book.
//
//   world.spaceOwners   { <party>: { name, kind, tag, colour, since, science, space } }         party: parties.js, "country:China", or "other:1" for a company (`kind` "firm")
//                         science   what it has found among the nine old technologies, and its laboratories, as world.science            space   as world.hisSpace
//   world.spaceShared   { on, seed, claims, lands, powers, gone … }     what is one and the same for all of them
//                         on       the first of the month up to which everybody has had their turn (months.js)
//                         seed     the dice of this galaxy, from the day it began
//                         claims   { "moon:<land>": { by, on } }: who asked for a land first, and when. It is theirs from the day somebody of theirs works there, as long as nobody was quicker
//                         rivals   true where they may want what is the player's (quarrels.js), and `quarrels`, what came of it, and `loans`, what the Kessari lent to whom (loans.js)
//                         lands    { "moon:<land>": { by, on } }: whose a land became by a war, whoever was there first
//                         powers, gone, were, craters, holes, swept, eaten: as in `age` (age/record.js SHARED), which reads and writes them here
//
// A game has neither unless it was begun with others in it (withOwners), and then nothing in it is another than it was. Nothing here is told to the AI. Pure.
import { toDisplayCurrency } from "../../../../server/economicDisplayCurrency.js";
import { isGameDate } from "../../gameDates.js";
import { monthlyProjectBudget } from "../../projectEngine.js";
import { normalizeSpace } from "../atWork.js";
import { OWNER_ROWS, ownerRow } from "./rows.js";

/** What a pound of space is to a nation that really pays for it: what things cost up there is a hundredth of what they really do, so that one person can have some of it. */
export const DEARER = 100;
const KEEP = ["countryStats", "builtInRules", "polityOverrides", "markers", "spaceShared"];
const only = (world, keys) => Object.fromEntries(keys.filter((key) => world?.[key] !== undefined).map((key) => [key, world[key]]));

export const hasOwners = (world) => Boolean(world?.spaceOwners);
export const ownersOf = (world) => Object.entries(world?.spaceOwners || {}).map(([ref, one]) => ({ ref, ...one }));
export const ownerBy = (world, ref) => world?.spaceOwners?.[ref] || null;

/** What one of them has for space in a month, in the prices of this game: a nation's share of its economy as it is now, a company's own. */
export const monthFor = (world, ref) => {
  const row = ownerRow(ref), sheet = row?.kind === "country" ? world?.countryStats?.[row.name] : null, gdp = Number(sheet?.economy?.gdp);
  const budget = gdp > 0 ? toDisplayCurrency(monthlyProjectBudget({ ...sheet, economy: { ...sheet.economy, gdp: gdp * row.share } }), "GBP") : (row?.year || 0) / 12 / DEARER;
  return Math.round(budget * 100) / 100;
};

/** A new game with others in it from its first day: `refs` of rows.js, all but the country that is played. `seed`: this game's own dice. */
export const withOwners = (world, { refs = OWNER_ROWS.map(({ ref }) => ref), player = "", date, seed, rivals = false }) => {
  if (hasOwners(world) || !isGameDate(date)) return world;
  const first = date.endsWith("-01") ? date : `${date.slice(0, -2)}01`;
  const begun = (row) => [row.ref, { name: row.name, kind: row.kind, tag: row.tag, colour: row.colour, since: date, science: { discoveries: ["Rocketry", "Life Support"].map((name) => ({ name, date })), labs: [{ name: `The laboratories of ${row.name}`, quality: 70, focus: "Engineering" }] }, space: { on: date } }];
  return { ...world, spaceOwners: Object.fromEntries(refs.map(ownerRow).filter((row) => row && row.ref !== `country:${player}`).map(begun)), spaceShared: { on: first, seed: String(seed || world?.nature?.seed || date), ...(rivals ? { rivals: true } : {}) } };
};

/** The world as one of them has it: theirs is the record everything reads, and the player's stands among the others. */
export const openBook = (world, ref) => {
  const { [ref]: book, ...others } = world.spaceOwners;
  return { ...only(world, KEEP), science: book.science, hisSpace: book.space, spaceOwners: { you: { name: "You", kind: "you", space: world.hisSpace }, ...others }, spaceBook: { party: ref, tag: book.tag, month: monthFor(world, ref) } };
};
/** What was done while it was open, written into it, and into what all of them share. */
export const closeBook = (world, ref, open) => ({ ...world, spaceShared: open.spaceShared, spaceOwners: { ...world.spaceOwners, [ref]: { ...world.spaceOwners[ref], science: open.science, space: open.hisSpace } } });
/** The last day one of them was worked out to. */
export const bookOn = (book) => normalizeSpace(book?.space).on || book?.since || "";
