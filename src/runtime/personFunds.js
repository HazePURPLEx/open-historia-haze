/*! Open Historia — a person's own money as what pays his projects © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Play as a person" (runtime/groups.js kind "person"): the player is one private person, with no economy of a state.
// A country's projects are paid from an allowance of its GDP (projectEngine.js monthlyProjectBudget), which a person
// does not have, so every project of his with a benefit was refused as "unassessed". His ventures are paid from his
// own money instead: the Fortune stat of his character sheet (runtime/character.js, the stat its settings name).
//
//   - his monthly project budget is PERSON_PROJECT_BUDGET_SHARE of his Fortune as it stands; with nothing left, he
//     has no budget, and his projects stall as a country's do when its money runs out;
//   - what his projects were paid over a time skip comes out of his Fortune at its end (personProjectSpending, which
//     gameplay.js books against it with a ledger line, runtime/character.js chargeProjectSpending).
//
// Countries, groups and a person whose scenario keeps no Fortune stat are left exactly as they were. Pure, and runs
// in bare node: it imports no engine, so the engine can import it.

import { isPersonGroup, normalizeGroups, playerGroupKey } from "./groups.js";
import { sameName } from "../../server/nameKey.js";
import { personStatRow, personStatValue } from "./person.js";

// The most of his Fortune his projects may take in a month, all together. One project may take at most half of
// that (projectEngine.js COST_SHARE_OF_BUDGET_MOST), as for a country.
export const PERSON_PROJECT_BUDGET_SHARE = 0.1;

const isRecord = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const finite = (value) => (typeof value === "number" && Number.isFinite(value) ? value : NaN);

// The stat his Fortune is kept in, as the character sheet's settings name it ("fortune" unless the scenario says).
export const fortuneStatKey = (world) => {
  const named = world?.character?.settings?.fortuneStat;
  return named === undefined || named === null ? "fortune" : String(named).trim();
};

// Whether `owner` is the one person the player plays.
export const isPersonOwner = (world, owner) => {
  const key = playerGroupKey(world, owner);
  return Boolean(key) && isPersonGroup(normalizeGroups(world?.groups)[key]);
};

// His Fortune as his stat sheet holds it, for `owner` the person; undefined for anyone else, or where the scenario
// keeps no Fortune stat (his projects are then left to the country rules, which give him no budget).
export const personFundsOf = (world, owner) => {
  if (!isPersonOwner(world, owner)) return undefined;
  const stat = fortuneStatKey(world);
  if (!stat) return undefined;
  // His own record first, where it keeps his Fortune (runtime/person.js); his polity's sheet otherwise.
  if (personStatRow(world?.person, stat)) return personStatValue(world, stat) ?? 0;
  const sheets = isRecord(world?.countryStats) ? world.countryStats : {};
  const name = Object.keys(sheets).find((entry) => sameName(entry, owner));
  const value = finite(Number(sheets[name]?.customStats?.[stat]));
  return Number.isFinite(value) ? value : undefined;
};

// How his money is written, { prefix, suffix }, where his projects are paid from his Fortune; null for anyone else. A project of his is priced in
// that money as it stands, its limit too: nothing about it is in dollars.
export const personMoneyOf = (world, owner) => {
  if (personFundsOf(world, owner) === undefined) return null;
  const row = personStatRow(world?.person, fortuneStatKey(world));
  return { prefix: row?.prefix || "", suffix: row?.suffix || "" };
};

// His monthly project budget from his funds: null (no money, no budget) at or below zero.
export const personMonthlyProjectBudget = (funds) => {
  const value = finite(funds);
  return value > 0 ? value * PERSON_PROJECT_BUDGET_SHARE : null;
};

// What his projects were paid between two boards, the board before a time skip and after it: for each of his
// projects, what it had spent after less what it had spent before (a project new to the board, all it spent).
// `host` is whose a project without an owner is (projectEngine.js projectOwnerOf). Never below zero.
export const personProjectSpending = (before, after, person, host = "") => {
  const ownerOf = (project) => String(project?.ownerCode ?? "").trim() || String(host ?? "").trim();
  const spentBefore = new Map((Array.isArray(before) ? before : [])
    .filter((project) => isRecord(project) && project.id)
    .map((project) => [project.id, Number(project.spent) || 0]));
  let total = 0;
  for (const project of Array.isArray(after) ? after : []) {
    if (!isRecord(project) || !sameName(ownerOf(project), person)) continue;
    const paid = (Number(project.spent) || 0) - (spentBefore.get(project.id) ?? 0);
    if (paid > 0) total += paid;
  }
  return Math.round(total * 100) / 100;
};
