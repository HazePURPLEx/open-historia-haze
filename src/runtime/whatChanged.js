/*! Open Historia — what changed in a time skip, a few lines for each part of his life © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "One 'what changed' page. Three lines at most each for your business, people, politics, the country and wars. What touches you
// comes first. Nothing changed, nothing shown." (docs/integration/THE-PLAN.md; HazePURPLEx said yes to it, 2026-12-22.)
//
// Each system says its own by comparing the world before the skip with the world after it: a row in SYSTEMS, whose `lines` is
// (before, after, { from, to, player }) => ["…", …], what matters most first. Written once, as the turn is saved, so it says what
// the turn did and not what he has done since; undoing the turn takes it back with the rest.
//
//   whatChanged  { from, to, round, parts: [{ system, lines }], was: { <country>: { growth, … } }, end: [a country's sums] }
//   away: { since, to, parts: [{ title, lines }] } where he came home from space in it (space/age/homecoming.js awayPage)
//
// `was`: a country's numbers as the last skip left them, for the changes its page shows. `end`: how this one leaves them, for the
// next to be compared with: what he does in a chat between two skips moves them there and then, and no card told him of a Prime
// Minister shot (BUGS.md B-56, his own game, 2026-12-23). Shown at the end of the skip's events
// (GameUI/whatChanged.jsx). The AI is sent none of it. Pure.
import { rivalsChanged } from "./space/owners/changed.js";
import { businessChanged } from "./businessDays.js";
import { PART_KEYS } from "./countryParts.js";
import { normalizeSums } from "./countrySums.js";
import { countryChanged } from "./countryTold.js";
import { familyChanged } from "./expecting.js";
import { politicsChanged } from "./politicsTold.js";
import { plotsChanged } from "./plots.js";
import { regionsChanged } from "./regions/view.js";
import { netChanged } from "./net/told.js";
import { peopleChanged } from "./wants.js";
import { AWAY } from "./space/age/dials.js";
import { reportSaid, reportsOf } from "./space/age/reports.js";
import { foundChanged, spaceChanged } from "./space/age/whatHappened.js";
import { warsChanged } from "./warsTold.js";

const LINES_MOST = 3;
// In the order he reads them: what touches him first.
export const SYSTEMS = Object.freeze([
  // (First of all: a land of his may be gone.)
  { system: "rivals", title: "Rivals in space", lines: rivalsChanged },
  { system: "business", title: "Your business", lines: businessChanged },
  { system: "plots", title: "Your plots", lines: plotsChanged },
  // (High up: a country that has caught him waits for his answer, by a day.)
  { system: "net", title: "The Net", lines: netChanged },
  { system: "family", title: "Family", lines: familyChanged },
  { system: "people", title: "People", lines: peopleChanged },
  { system: "politics", title: "Politics", lines: politicsChanged },
  { system: "country", title: "The country", lines: countryChanged },
  { system: "places", title: "Places", lines: regionsChanged },
  { system: "wars", title: "Wars", lines: warsChanged },
  { system: "found", title: "What you found", lines: foundChanged },
  { system: "space", title: "Space", lines: spaceChanged },
]);
const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, 240);
const tenths = (values) => Object.fromEntries(PART_KEYS.map((part) => [part, Math.round(values[part] * 10) / 10]));
// The countries as a skip leaves them. (Of what happened to one, only that day's: it is told from what comes after on it.)
const endOf = (world) => normalizeSums(world?.countrySums).map(({ real: _real, ...entry }) => ({ ...entry, now: tenths(entry.now), log: entry.log.filter((row) => row.date === entry.on) }));
// The world the last skip left, as far as countries go. One counted for the first time since, in a chat, stood at its start.
const lastLeft = (before, from) => {
  // (Days of space only leave the countries as they were: `earth`, the day the last skip that touched them ended.)
  const last = before?.whatChanged, kept = (last?.earth || last?.to) === from ? last : null;
  if (Array.isArray(kept?.end)) return { ...before, countrySums: kept.end };
  const begun = (entry) => !kept?.was?.[entry?.country] && Boolean(entry?.led || entry?.healed);
  return { ...before, countrySums: list(before?.countrySums).filter((entry) => !begun(entry)) };
};

export const withWhatChanged = (before, after, { from = "", to = "", round = 0, player = "", away = null } = {}) => {
  const left = lastLeft(before, from);
  // (Home from space, the page of those years says who won and who leads.)
  const parts = SYSTEMS.filter(({ system }) => !away || system !== "politics").map(({ system, lines }) => ({ system, lines: [...new Set(list(lines(system === "country" ? left : before, after, { from, to, player })).map(clean).filter(Boolean))].slice(0, LINES_MOST) })).filter((part) => part.lines.length);
  // (A country first counted in this skip was at its start before it, as countryChanged reads it.)
  const had = normalizeSums(left.countrySums), first = normalizeSums(after?.countrySums).filter(({ country }) => !had.some((entry) => entry.country === country));
  // (Somebody new leads it: the leader's own is counted from where theirs began.)
  const ledNow = (country) => { const then = had.find((entry) => entry.country === country), now = normalizeSums(after?.countrySums).find((entry) => entry.country === country); return now?.led && JSON.stringify(now.led) !== JSON.stringify(then?.led) ? { leader: now.start.leader } : {}; };
  const was = Object.fromEntries([...had.map((entry) => [entry.country, entry.now]), ...first.map((entry) => [entry.country, entry.start])]
    .map(([country, now]) => [country, tenths({ ...now, ...ledNow(country) })]));
  const end = endOf(after);
  if (!parts.length && !Object.keys(was).length && !away) {
    const { whatChanged: _old, ...rest } = after;
    return _old === undefined ? after : rest;
  }
  return { ...after, whatChanged: { from, to, round, parts, was, ...(end.length ? { end } : {}), ...(away ? { away } : {}) } };
};
// After a skip of space only (space/age/stopped.js): what each of his places reports (space/age/reports.js), what rivals did, and whoever was born to somebody who is with him. The countries' own stay as
// the last skip on Earth left them, whose day `earth` is.
const bornSaid = ({ mother, children }) => `${mother} had ${children.length > 1 ? (children.length === 2 ? "twins" : `${children.length} children`) : { female: "a daughter", male: "a son" }[children[0]?.life?.sex] || "a child"}.`;
export const withSpaceChanged = (before, after, { from = "", to = "", round = 0, births = [], ofAge = [] } = {}) => {
  const last = before?.whatChanged, lines = [...new Set(births.map((birth) => clean(`${bornSaid(birth).slice(0, -1)} on ${birth.born}.`)))].slice(0, AWAY.lines), reports = reportsOf(before, after, { from, to, ofAge });
  const rivals = [...new Set(rivalsChanged(before, after, { from, to }).map(clean))].slice(0, AWAY.lines), parts = [...(rivals.length ? [{ system: "rivals", lines: rivals }] : []), ...(lines.length ? [{ system: "family", lines }] : []), ...(reports.length ? [{ system: "space", lines: [], reports }] : [])];
  return { ...after, whatChanged: { from, to, round, parts, was: last?.was || {}, ...(last?.end ? { end: last.end } : {}), earth: last?.earth || last?.to || from } };
};
// The page for the turn that ended on `date`: [{ system, title, lines, reports }], empty for one with nothing to say. `reports`: after a skip of space, and the
// same in words in `lines`.
export const whatChangedOn = (world, date) => (world?.whatChanged?.to && world.whatChanged.to === date
  ? SYSTEMS.flatMap(({ system, title }) => {
    const part = list(world.whatChanged.parts).find((one) => one?.system === system), reports = list(part?.reports).filter((one) => one?.name && one.says);
    if (reports.length) return [{ system, title: "Reports from space", lines: reports.map((one) => clean(reportSaid(one))), reports }];
    return part && list(part.lines).length ? [{ system, title, lines: list(part.lines).map(clean).slice(0, world.whatChanged.earth ? AWAY.lines : LINES_MOST) }] : [];
  }) : []);

// "While you were away", for the turn that ended on `date`, or null.
export const awayPageOn = (world, date) => (world?.whatChanged?.away && world.whatChanged.to === date ? world.whatChanged.away : null);
