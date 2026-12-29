/*! Open Historia — who can run a thing of his in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A colony, a fleet or a region is run by somebody he already knows (an id in his circle), by "robots", or by nobody (""). Never by a made-up
// person, by the dead, or by anybody who is a child: a child of his once grown can, and one whose age his records leave open can't. Nor by a stranger: one of
// his People he has never met or written to. Pure.
import { ageOn } from "../../ages.js";
import { normalizeCircle } from "../../circle.js";
import { adultByRecords } from "../../household.js";
import { strangerToHim } from "../../phoneTexts.js";

import { nameBy, namesNow } from "./named.js";

const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const rowsOf = (value) => (Array.isArray(value) ? value : []);
// (Asked of whoever governs each world, on every day a skip stops at: so one circle is read once.)
const read = new WeakMap(), peopleOf = (circle) => { if (!circle || typeof circle !== "object") return normalizeCircle(circle).people; if (!read.has(circle)) read.set(circle, normalizeCircle(circle).people); return read.get(circle); };
// (An admiral or a governor who matters (named.js) goes by an id of their own, met or not; whoever he has met of them is in his circle too.)
const localAs = (one) => (one ? { id: one.id, name: one.name, born: one.born, status: "active", named: true } : null);
export const personOf = (world, id) => (id && id !== "robots" ? peopleOf(world?.circle).find((one) => one.id === id) || localAs(nameBy(world, id)) : null);
export const canRun = (world, person, date) => {
  if (person?.named) return ageOn(person.born, date) >= 18;
  if (!person || person.status === "dead" || strangerToHim(world, person.name)) return false;
  const child = [...rowsOf(world?.household?.children), ...rowsOf(world?.household?.family)].find((one) => one?.name && fold(one.name) === fold(person.name)), age = ageOn(child?.born || person.born, date);
  if (age !== null && age < 18) return false;
  return child ? age !== null : adultByRecords(world?.household, person.name);
};
// What `run` or `lead` may be set to: "" | "robots" | an id. Or null, where it can't be.
export const runnerOf = (world, id, date) => (!id ? "" : id === "robots" ? "robots" : canRun(world, personOf(world, id), date) ? id : null);
// Everybody he could ask, by name: [{ id, name }]. Only whom he knows: a new Rise to Power has a dozen in it he has yet to meet, his enemies among them
// (canRun).
export const whoHeKnows = (world, date) => peopleOf(world?.circle).filter((one) => canRun(world, one, date)).map(({ id, name }) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
// The same with his admirals and governors, once each.
export const whoCanRun = (world, date) => { const named = namesNow(world).filter(({ away }) => !away), met = new Set(named.map(({ circle }) => circle).filter(Boolean)), known = whoHeKnows(world, date); return named.length ? [...known.filter(({ id }) => !met.has(id)), ...named.map(({ id, name }) => ({ id, name }))].sort((a, b) => a.name.localeCompare(b.name)) : known; };
// Who runs it, to read: "Mia Reed", "your robots", or "".
export const runnerSaid = (world, id) => (id === "robots" ? "your robots" : personOf(world, id)?.name || "");
