/*! Open Historia — what changed in a time skip, a few lines for each part of his life © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "One 'what changed' page. Three lines at most each for your business, people, politics, the country and wars. What touches you
// comes first. Nothing changed, nothing shown." (docs/integration/THE-PLAN.md; HazePURPLEx said yes to it, 2026-12-22.)
//
// Each system says its own by comparing the world before the skip with the world after it: a row in SYSTEMS, whose `lines` is
// (before, after, { from, to, player }) => ["…", …], what matters most first. Written once, as the turn is saved, so it says what
// the turn did and not what he has done since; undoing the turn takes it back with the rest.
//
//   whatChanged  { from, to, round, parts: [{ system, lines }], was: { <country>: { growth, … } } }
//
// `was`: a country's numbers as the skip found them, for the changes its page shows. Shown at the end of the skip's events
// (GameUI/whatChanged.jsx). The AI is sent none of it. Pure.
import { businessChanged } from "./businessDays.js";
import { PART_KEYS } from "./countryParts.js";
import { normalizeSums } from "./countrySums.js";
import { countryChanged } from "./countryTold.js";
import { politicsChanged } from "./politicsTold.js";
import { peopleChanged } from "./wants.js";
import { warsChanged } from "./warsTold.js";

const LINES_MOST = 3;
// In the order he reads them: what touches him first.
export const SYSTEMS = Object.freeze([
  { system: "business", title: "Your business", lines: businessChanged },
  { system: "people", title: "People", lines: peopleChanged },
  { system: "politics", title: "Politics", lines: politicsChanged },
  { system: "country", title: "The country", lines: countryChanged },
  { system: "wars", title: "Wars", lines: warsChanged },
]);
const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, 240);

export const withWhatChanged = (before, after, { from = "", to = "", round = 0, player = "" } = {}) => {
  const parts = SYSTEMS.map(({ system, lines }) => ({ system, lines: [...new Set(list(lines(before, after, { from, to, player })).map(clean).filter(Boolean))].slice(0, LINES_MOST) })).filter((part) => part.lines.length);
  // (A country first counted in this skip was at its start before it, as countryChanged reads it.)
  const had = normalizeSums(before?.countrySums), first = normalizeSums(after?.countrySums).filter(({ country }) => !had.some((entry) => entry.country === country));
  const was = Object.fromEntries([...had.map((entry) => [entry.country, entry.now]), ...first.map((entry) => [entry.country, entry.start])]
    .map(([country, now]) => [country, Object.fromEntries(PART_KEYS.map((part) => [part, Math.round(now[part] * 10) / 10]))]));
  if (!parts.length && !Object.keys(was).length) {
    const { whatChanged: _old, ...rest } = after;
    return _old === undefined ? after : rest;
  }
  return { ...after, whatChanged: { from, to, round, parts, was } };
};
// The page for the turn that ended on `date`: [{ system, title, lines }], empty for one with nothing to say.
export const whatChangedOn = (world, date) => (world?.whatChanged?.to && world.whatChanged.to === date
  ? SYSTEMS.flatMap(({ system, title }) => { const part = list(world.whatChanged.parts).find((one) => one?.system === system); return part && list(part.lines).length ? [{ system, title, lines: list(part.lines).map(clean).slice(0, LINES_MOST) }] : []; }) : []);
