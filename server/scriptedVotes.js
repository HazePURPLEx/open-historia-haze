/*! Open Historia — a vote among a scenario's scripted events © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A scripted event may be a vote: it is counted on its day, and what the player did for a side decides which of its outcomes comes, where an ordinary
// event's outcomes go by chance. (HazePURPLEx's yes to "Brexit you can change", 28 December 2026: the events are the scenario's, the counting the game's.)
// Shared by the stores (normalizeScriptedEvents) and the game (src/runtime/scenarioVotes.js), so it lives under server/ and imports nothing.
//
//   vote       { name, held, country, of, opens }
//     name     what its card is headed; `held` the vote in a sentence ("the vote on Article 50")
//     country  where it is held
//     of       "MPs": those who sit in its parliament vote, and its outcomes' weights are how many of them. Without it the country votes, and they are percentages
//     opens    the day it is called: nobody knows of it, and nothing can be done for a side, before that
//   and of each outcome, beside its id, title, text and weight (where that side stands if nobody steps in):
//     side     the side whose winning it is: "Leave", "Against"
//     means    what follows from it in a line, for its card: "Britain leaves on 29 March without one."
//     moves    what it does to the country's numbers: [{ stat, way: "up" | "down", size: "small" to "huge", kind: "lasts" | "heals" | "fades", share }],
//              `share` how much of that size (1, or left out: all of it)
//     leaves   { institution, on }: the day the country leaves it; with no day, it stays after all
//
// In `text`, {<side>} is that side's percentage or its number of votes. A later event hangs on it by the ordinary conditions
// scripted_outcome_selected and scripted_outcome_not_selected.
const text = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const day = (value) => (/^-?\d{1,4}-\d{2}-\d{2}$/.test(text(value, 12)) ? text(value, 12) : "");
const record = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const SIZES = ["small", "medium", "large", "huge"], KINDS = ["lasts", "heals", "fades"];

// { vote } for an event that is one, {} for any other: one that names no vote or no country is none.
export const scriptedVoteFields = (entry) => {
  const source = record(entry?.vote) ? entry.vote : {}, name = text(source.name, 80), country = text(source.country, 160);
  if (!name || !country) return {};
  return { vote: { name, country, held: text(source.held, 160) || name, ...(source.of === "MPs" ? { of: "MPs" } : {}), ...(day(source.opens) ? { opens: day(source.opens) } : {}) } };
};
const moveOf = (raw) => {
  const stat = text(raw?.stat, 40), share = Number(raw?.share);
  if (!stat || !["up", "down"].includes(raw.way) || !SIZES.includes(raw.size)) return [];
  return [{ stat, way: raw.way, size: raw.size, kind: KINDS.includes(raw.kind) ? raw.kind : "heals", ...(share > 0 && share < 1 ? { share } : {}) }];
};
// What an outcome of a vote carries beside what every outcome does.
export const votedOutcomeFields = (outcome) => {
  const side = text(outcome?.side, 40), means = side ? text(outcome?.means, 160) : "", moves = (Array.isArray(outcome?.moves) ? outcome.moves : []).flatMap(moveOf).slice(0, 12), institution = text(outcome?.leaves?.institution, 160);
  return { ...(side ? { side } : {}), ...(means ? { means } : {}), ...(moves.length ? { moves } : {}), ...(institution ? { leaves: { institution, on: day(outcome.leaves.on) } } : {}) };
};
