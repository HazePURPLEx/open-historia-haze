/*! Open Historia — what rivals did to him in some days, for "What changed" © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The first part of that page (../../whatChanged.js): a land or ships he lost and a battle he won, before whoever only asks for something or is on the way. Read off what was told (age/record.js) and the records
// of it (quarrels.js, loans.js). Nothing is told to the AI. Pure.
import { ageOf } from "../age/record.js";
import { dayIn, loansOf, quarrelsOf } from "./quarrels.js";

/** [a sentence, …] of the days after `from` and by `to`, what was fought over first and then the newest. */
export const rivalsChanged = (_before, world, { from = "", to = "" } = {}) => {
  if (!world?.spaceShared?.rivals || !world.hisSpace?.age) return [];
  const records = new Map([...quarrelsOf(world), ...loansOf(world)].map((one) => [one.id, one])), rows = ageOf(world).told.filter((row) => row.what === "owner" && row.says && row.on > from && row.on <= to), last = new Map(rows.map((row) => [row.id, row]));
  const fought = (row) => Number(Boolean(records.get(row.id)?.lost) && last.get(row.id) === row);
  return [...rows].reverse().sort((a, b) => fought(b) - fought(a) || (a.on < b.on ? 1 : a.on > b.on ? -1 : 0)).map((row) => `${row.says}${fought(row) ? `, on ${dayIn(row.on)}` : ""}.`);
};
