/*! Open Historia — personal Politics read model. AGPL-3.0-or-later. */
import { buildPublicPoliticalView } from "../../../runtime/politicalKnowledge.js";
import { seatInteger } from "../../../runtime/politicalLegislature.js";
import { personStatValue } from "../../../runtime/person.js";
import { lawsOf } from "../../../runtime/laws.js";
import { hisOffices } from "../../../runtime/leadersChanged.js";

export const POLITICS_TABS = [
  ["politics", "Political Overview"], ["country", "The country"], ["wars", "Wars"], ["career", "My Career"], ["network", "My Network"],
  ["parties", "Political Parties"], ["elections", "Elections"], ["parliament", "Parliament"],
  ["government", "Government"], ["legislation", "Legislation"],
];
export const POLITICS_GROUP = ["politics", "Politics", POLITICS_TABS.map(([id]) => id)];
export const list = value => Array.isArray(value) ? value.filter(item => item && typeof item === "object") : [];
export const campaigning = career => ["selection", "nomination", "candidate"].includes(career?.stage);
export const colour = (value, fallback = "#91b9df") => /^#[a-f0-9]{6}$/i.test(value) ? value : fallback;

// The simulation's actor may include private records. Only the public projection
// supplies party and cabinet details. Never infer the domestic country from a name.
export function politicsView(world, context, domestic) {
  const home = context?.polity;
  if (!home || !context.playerId || context.shared || home === context.player) return null;
  const profile = buildPublicPoliticalView(world, home);
  const local = domestic?.polity === home ? domestic : {};
  const careers = list(local.careers).filter(c => c.personId);
  return {
    polity: home, parties: profile?.parties ?? [], government: profile?.government ?? {},
    priorities: profile?.goals ?? [], chamber: local.chamber,
    careers, terms: list(local.terms), offices: list(local.offices), results: list(local.results),
    bills: [...list(local.bills), ...list(local.motions)], news: list(local.news),
    laws: lawsOf(world?.laws, home),
    institutions: list(world?.government?.institutions).filter(i => !i.polity || i.polity === home),
    influence: personStatValue(world, "Political influence"),
    // The offices he holds by the countries' own records, in any country (leadersChanged.js).
    held: hisOffices(world, context.player),
    approval: careers.find(c => c.personId === context.playerId)?.approval,
  };
}

// Require both engine coverage and an independently reconciled displayed list.
// A public roster may be shorter than the original. Never convert support to seats.
export function allocation({ chamber, parties }) {
  if (chamber?.status !== "accounted" || chamber.unknownPartyIds?.length ||
      !Number.isSafeInteger(chamber.capacity) || chamber.capacity <= 0) return [];
  const rows = parties.map(p => ({ name: p.name, seats: seatInteger(p.seats), color: colour(p.color) }));
  if (rows.some(r => r.seats === null)) return [];
  if (chamber.independentSeats) rows.push({ name: "Independents", seats: chamber.independentSeats, color: "#cad4da" });
  if (chamber.vacantSeats) rows.push({ name: "Vacant", seats: chamber.vacantSeats, color: "#818891" });
  if (rows.some(r => !Number.isSafeInteger(r.seats) || r.seats < 0)) return [];
  return rows.reduce((n, r) => n + r.seats, 0) === chamber.capacity ? rows.filter(r => r.seats) : [];
}

export function lawHistory(laws) {
  return laws.flatMap(law => [
    ["Enacted", law.enacted], ["Amended", law.amended], ["Repealed", law.repealed],
  ].filter(([, date]) => date).map(([action, date]) => ({ action, date, title: law.title })))
    .sort((a, b) => b.date.localeCompare(a.date));
}
