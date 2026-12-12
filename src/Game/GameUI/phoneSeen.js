/*! Open Historia — what is new on the phone since he last looked © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
const text = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
// What marks one message, a ledger line or an event, so "what came since he last looked" holds when old ones are archived
// or trimmed (a time skip puts old conversations away; the ledger keeps its newest lines): counting alone stopped
// counting once a list was full.
export const markOf = (time, words) => `${text(time).slice(0, 25)}|${text(words).slice(0, 80)}`;
// How many of `marks` came after the one he last saw (`seen`: { n, last }, or a bare count from before).
export const newSince = (marks, seen) => {
  if (seen && typeof seen === "object" && seen.last) {
    const at = marks.lastIndexOf(seen.last);
    if (at >= 0) return marks.length - at - 1;
    return Math.max(0, marks.length - (Number(seen.n) || 0));
  }
  return Math.max(0, marks.length - (Number(seen) || 0));
};
export const seenOf = (marks) => ({ n: marks.length, last: marks.at(-1) || "" });
