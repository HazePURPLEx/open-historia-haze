/*! Open Historia — who can run a thing of his in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A colony, a fleet or a region is run by somebody he already knows (an id in his circle), by "robots", or by nobody (""). Never by a made-up
// person, by the dead, or by anybody who is a child: a child of his once grown can, and one whose age his records leave open can't. Nor by a stranger: one of
// his People he has never met or written to. Pure.
import { ageOn } from "../../ages.js";
import { normalizeCircle } from "../../circle.js";
import { adultByRecords } from "../../household.js";
import { strangerToHim } from "../../phoneTexts.js";

const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const rowsOf = (value) => (Array.isArray(value) ? value : []);
export const personOf = (world, id) => (id && id !== "robots" ? normalizeCircle(world?.circle).people.find((one) => one.id === id) || null : null);
export const canRun = (world, person, date) => {
  if (!person || person.status === "dead" || strangerToHim(world, person.name)) return false;
  const child = rowsOf(world?.household?.children).find((one) => one?.name && fold(one.name) === fold(person.name)), age = ageOn(child?.born || person.born, date);
  if (age !== null && age < 18) return false;
  return child ? age !== null : adultByRecords(world?.household, person.name);
};
// What `run` or `lead` may be set to: "" | "robots" | an id. Or null, where it can't be.
export const runnerOf = (world, id, date) => (!id ? "" : id === "robots" ? "robots" : canRun(world, personOf(world, id), date) ? id : null);
// Everybody he could ask, by name: [{ id, name }]. Only whom he knows: a new Rise to Power has a dozen in it he has yet to meet, his enemies among them
// (as on his phone, phoneLife.js reachablePeople).
export const whoCanRun = (world, date) => normalizeCircle(world?.circle).people.filter((one) => (one.stage || one.group !== "people") && canRun(world, one, date)).map(({ id, name }) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
// Who runs it, to read: "Mia Reed", "your robots", or "".
export const runnerSaid = (world, id) => (id === "robots" ? "your robots" : personOf(world, id)?.name || "");
