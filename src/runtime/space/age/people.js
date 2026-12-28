/*! Open Historia — who can run a thing of his in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A colony, a fleet or a region is run by somebody he already knows (an id in his circle), by "robots", or by nobody (""). Never by a made-up
// person or by the dead. Nor by a stranger: one of his People he has never met or written to. What is asked of their age stands in addedLimits.js. Pure.
import { mayRunInSpace } from "../../addedLimitsInUse.js";
import { normalizeCircle } from "../../circle.js";
import { strangerToHim } from "../../phoneTexts.js";

// (Asked of whoever governs each world, on every day a skip stops at: so one circle is read once.)
const read = new WeakMap(), peopleOf = (circle) => { if (!circle || typeof circle !== "object") return normalizeCircle(circle).people; if (!read.has(circle)) read.set(circle, normalizeCircle(circle).people); return read.get(circle); };
export const personOf = (world, id) => (id && id !== "robots" ? peopleOf(world?.circle).find((one) => one.id === id) || null : null);
export const canRun = (world, person, date) => Boolean(person) && person.status !== "dead" && !strangerToHim(world, person.name) && mayRunInSpace(world, person, date);
// What `run` or `lead` may be set to: "" | "robots" | an id. Or null, where it can't be.
export const runnerOf = (world, id, date) => (!id ? "" : id === "robots" ? "robots" : canRun(world, personOf(world, id), date) ? id : null);
// Everybody he could ask, by name: [{ id, name }]. Only whom he knows: a new Rise to Power has a dozen in it he has yet to meet, his enemies among them
// (canRun).
export const whoCanRun = (world, date) => peopleOf(world?.circle).filter((one) => canRun(world, one, date)).map(({ id, name }) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
// Who runs it, to read: "Mia Reed", "your robots", or "".
export const runnerSaid = (world, id) => (id === "robots" ? "your robots" : personOf(world, id)?.name || "");
