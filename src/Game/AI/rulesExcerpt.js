/*! Open Historia — what the quick readings are told of a scenario's rules © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Several readings are told only the start of a scenario's rules: the spy
// report, the intercepts, the intelligence assessment, the political
// landscape and the stat sheets read the first 700 characters, a scenario's
// own stat sheet the first 1,800 and the background stats refresh the first
// 1,200. A scenario whose rules run to tens of thousands of characters had no
// say in what those readings knew: they got whatever its first lines were.
//
// World direction's rules summary is the author's answer: a short passage
// written for exactly these readings. With one, a reading of 700 characters or
// fewer is told the summary alone; a longer one is told the summary and then
// as much of the rules' opening as still fits. With none, every reading is
// told the start of the rules, exactly as before.
//
// Pure and import-free, so `node --test` loads it as it is.

// The longest summary: what the shortest readings can hold.
export const RULES_SUMMARY_MOST = 700;

const text = (value) => String(value ?? "").trim();

// `rules` the scenario's simulation rules; `summary` world direction's rules
// summary, or ""; `most` the characters this reading may be told.
export const scenarioRulesExcerpt = ({ rules = "", summary = "", most = RULES_SUMMARY_MOST } = {}) => {
  const limit = Math.max(0, Math.trunc(Number(most) || 0));
  const full = text(rules);
  const short = text(summary).slice(0, RULES_SUMMARY_MOST).trim();
  if (!short) return full.slice(0, limit);
  if (short.length >= limit || limit <= RULES_SUMMARY_MOST || !full) return short.slice(0, limit);
  const room = limit - short.length - 2;
  return room > 0 ? `${short}\n\n${full.slice(0, room)}` : short;
};
