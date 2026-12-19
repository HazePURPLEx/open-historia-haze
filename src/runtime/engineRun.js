/*! Open Historia — the businesses the game itself runs, which a story never sets © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The event-intelligence rework (rework-event-intelligence): a time skip's story used to be invited to open a business
// "setting up" and to give it a yearly income, and a filed line did both, even for a robotics manufacturer whose stage,
// output and sales the firm engine settles (enterprise.js) and a company whose earnings are its ventures' (ventures.js).
// One invented line ("business update | name: Northgate Robotics | status: open | income: 5000000") turned a firm
// still waiting on its launch into a running one and paid £2.49m into its account over six months, beside an engine
// that had produced nothing. Here: which businesses an engine runs, so a story's line never sets their status or
// income, the period never pays them a story-set income, and the skip is never asked to.
//
// Read from the save only. Pure, and runs in bare node.
import { companyVentures, normalizeVentures } from "./ventures.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLocaleLowerCase();

// The fields of a business that its engine alone sets.
export const ENGINE_FIELDS = Object.freeze(["status", "income"]);

// { ids: Set, names: Set }: the robotics manufacturers of the firm engine (their business account's id is the firm's),
// and the companies whose earnings come from the ventures they own.
export const engineRunOf = (world) => {
  const record = normalizeVentures(world?.ventures);
  const firms = list(record.enterprise?.firms);
  const ids = new Set(firms.map((firm) => String(firm?.id ?? "")).filter(Boolean));
  const names = new Set(firms.map((firm) => fold(firm?.name)).filter(Boolean));
  for (const business of list(world?.character?.businesses)) {
    if (business?.account && companyVentures(record, business.name).length) names.add(fold(business.name));
  }
  return { ids, names };
};
export const isEngineRun = (run, business) => Boolean(business) && (run.ids.has(String(business.id ?? "")) || run.names.has(fold(business.name)));
// Which engine, for the line that says why a story's change was not taken.
export const engineOf = (world, business) => (list(normalizeVentures(world?.ventures).enterprise?.firms).some((firm) => firm?.id === business?.id || fold(firm?.name) === fold(business?.name))
  ? "its production engine" : "its ventures");
