/*! Open Historia — what the great peoples think of each other, and how each decides © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What one thinks of another is never kept: it is where they start and every reason that counts on the day, from 0 to 100, as it is with him (others.js). Some reasons are worked out afresh (a trade, a
// border, hunger), the others are marks with an end.
//
// They decide by their own government (rule.js): of the Liss each of the seven Tidemothers votes, and among the Hurn it is for whoever has the throne.
// The numbers: rules/numbers.js SPACE_OTHERS, "o-far-…". Nothing is told to the AI. Pure.
import { TIDEMOTHERS } from "./councilLiss.js";
import { POWER_ROWS, regionsApart } from "./powerRows.js";
import { regionsOfPower } from "./powerGoods.js";
import { throwOf, votesOf } from "./rule.js";

export const pairOf = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
export const treatyOf = (state, a, b) => state.deals.find((one) => one.between === pairOf(a, b)) || null;
export const warOf = (state, a, b) => state.wars.find((one) => pairOf(one.by, one.on) === pairOf(a, b)) || null;
export const atWar = (state, id) => state.wars.some((one) => one.by === id || one.on === id);
const isBeside = (state, a, b) => { const other = regionsOfPower(state.who[b]); return regionsOfPower(state.who[a]).some((n) => other.some((m) => regionsApart(n, m) === 1)); };

/** What `a` thinks of `b` on a day: { mood, reasons: [{ kind, worth, till, good }] }. */
export const mindOf = (state, a, b, date, dials) => {
  const row = POWER_ROWS[a], now = state.who[a], sent = state.sent[`${b}>${a}`] || {}, reasons = [{ kind: "start", worth: row.starts[b] ?? 50 }];
  if (treatyOf(state, a, b)) reasons.push({ kind: "treaty", worth: dials.treaty });
  if (Object.values(sent).some((many) => many > 0)) reasons.push({ kind: "trade", worth: dials.trades });
  // (Whoever goes short looks at who has plenty of it.)
  for (const good of Object.keys(now.short)) if (now.short[good] >= 6 && !state.who[b].short[good]) reasons.push({ kind: "short", good, worth: -dials.hungry });
  if (isBeside(state, a, b)) reasons.push({ kind: "border", worth: -dials.border });
  const sums = new Map(); for (const one of state.marks) if (one.from === a && one.to === b && one.on <= date && one.till > date) { const had = sums.get(one.kind); sums.set(one.kind, { kind: one.kind, worth: (had?.worth || 0) + one.worth, till: [had?.till, one.till].filter(Boolean).sort().at(-1) }); }
  const all = [...reasons, ...sums.values()].filter(({ worth }) => worth); return { toward: POWER_ROWS[b].name, mood: Math.max(0, Math.min(100, Math.round(all.reduce((sum, { worth }) => sum + worth, 0)))), reasons: all };
};

// What each of the seven cares for (councilLiss.js), in the affairs of peoples: how much nearer to a treaty, or to a war, it brings her.
const LEANS = Object.freeze({ trade: Object.freeze({ treaty: 12, war: -6 }), peace: Object.freeze({ treaty: 8, war: -20 }), young: Object.freeze({ treaty: 0, war: 0 }), living: Object.freeze({ treaty: -4, war: -4 }), "": Object.freeze({ treaty: 0, war: 0 }) });
/**
 * What a people answers when a thing is put to it: { yes, voices: [{ id, name, lean, yes }], takes }. `what`: "treaty" or "war"; `mind`: what mindOf gives of the other.
 * `year`: the vote is the same whenever it is asked for in that year.
 */
export const answerOf = (state, id, what, mind, year, dials) => {
  const short = Object.keys(state.who[id].short).length > 0;
  if (POWER_ROWS[id].way === "council") {
    const wants = what === "war" ? 100 - mind.mood : mind.mood + (short ? dials.wants : 0);
    const voices = TIDEMOTHERS.map(({ id: who, name, cares }) => ({ id: who, name, lean: Math.max(0, Math.min(100, Math.round(wants + LEANS[cares][what] + (throwOf(state.seed, id, what, who, year) * 2 - 1) * dials.minds))) }));
    const all = votesOf(voices, { from: dials.from, takes: what === "war" ? dials.warVotes : dials.votes }); return { yes: all.passes, voices: all.voices, votes: all.yes, takes: all.takes };
  }
  // (Everybody else by their own government: `asks` of powers.js.)
  if (POWER_ROWS[id].way === "own") { const all = dials.asks(id, { what, mood: mind.mood, short, toward: mind.toward }, year); return { yes: all.yes, voices: all.voices, votes: 0, takes: 0 }; }
  // (Whoever has the throne asks nobody.)
  return { yes: what === "war" ? mind.mood < POWER_ROWS[id].warns : mind.mood + (short ? dials.wants : 0) >= dials.sworn, voices: [], votes: 0, takes: 0 };
};
