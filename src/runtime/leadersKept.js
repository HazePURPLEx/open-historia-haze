/*! Open Historia — who leads abroad because of him, against history © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He saves Renzi's referendum and the story tells it, and Gentiloni came on 12 December all the same: history abroad (leadersAbroad.js) passes
// an office on from whoever really held it, and nothing said that Renzi stayed by his doing (docs/integration/leaders-abroad/README.md, "A
// limit"; HazePURPLEx, 2026-12-25: "Yes to all"). So a skip's answer says it, by a line of its own (powerLines.js `leads`) that names the
// Action of his that did it: who leads there now, and from when where they take over later.
//
//   world.leadersKept  [{ country, office, who, from? }]. With `from` still ahead: they take over that day. Else they have the office,
//                      and it says nothing any more the day somebody else does.
//
// While one stands, history passes that office to nobody. The four countries whose votes the game counts are left to those votes
// (votes.js, votesLater.js): there he pushes a side. Never by the story's words. Pure.
import { compareGameDates, isGameDate } from "./gameDates.js";
import { frontedFor, leaderOf, samePerson } from "./leadersChanged.js";
import { officeChangeOps } from "./officeChanges.js";
import { applyPoliticalActorOperation } from "./politicalActorOps.js";
import { getPoliticalProfile } from "./politicalActors.js";
import { resolveScriptedPolityIdentity } from "./polityIdentity.js";
import { LATER_COUNTRIES, isAbout, isGone } from "./votesLater.js";
import { takenByHim } from "./wars.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 80) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const OFFICES = ["headOfState", "headOfGovernment"], KEPT_MOST = 60;
const same = (a, b) => samePerson(a, b) || samePerson(b, a);
const holderIn = (world, country, office) => clean(getPoliticalProfile(world, country)?.government?.[office]?.name ?? getPoliticalProfile(world, country)?.government?.[office]);
const normalize = (raw) => list(raw).map((row) => ({ country: clean(row?.country), office: OFFICES.includes(row?.office) ? row.office : "", who: clean(row?.who), ...(isGameDate(row?.from) ? { from: row.from } : {}) })).filter((row) => row.country && row.office && row.who).slice(-KEPT_MOST);
const his = (world, country) => takenByHim(world, country) || frontedFor(world).some((one) => one.country === country);

// A line read: { row: { country, office, who, from } } or { problem }. `date`: the day his Action was carried out.
export const keptOf = (world, line, { date = "", home = "" } = {}) => {
  const said = clean(line?.country), who = clean(line?.leader), country = said ? resolveScriptedPolityIdentity(world, said) : "";
  if (!country || !getPoliticalProfile(world, country)?.government) return { problem: `Who leads "${said || "?"}" couldn't be kept: the game has no government on record there.` };
  if (!who) return { problem: `Who leads ${country} now wasn't said, so nothing changed there.` };
  if (country === home || LATER_COUNTRIES.includes(country)) return { problem: `Who leads ${country} is counted by its votes, so this line moved nothing.` };
  if (isGone(world, country) || his(world, country)) return { problem: `${country} is no longer led by its own, so nothing changed there.` };
  // The office they already have; else the one that leads.
  const office = OFFICES.find((one) => same(holderIn(world, country, one), who)) || leaderOf(world, country).office || "headOfGovernment";
  const later = isGameDate(line?.from) && isGameDate(date) && compareGameDates(line.from, date) > 0 && !same(holderIn(world, country, office), who);
  return { row: { country, office, who, ...(later ? { from: line.from } : {}) } };
};

// Whether history leaves this office alone on this day.
export const isKept = (world, country, office) => normalize(world?.leadersKept).some((row) => row.country === country && row.office === office && (row.from || same(holderIn(world, country, office), row.who)));

const withOffice = (world, { country, office, who }) => {
  if (same(holderIn(world, country, office), who)) return world;
  const next = { ...world, politicalActors: structuredClone(world.politicalActors) };
  for (const packed of officeChangeOps(world, [{ polityKey: country, office, name: who }]).ops) if (!applyPoliticalActorOperation(next, { ...JSON.parse(packed.argsJson), op: packed.op, polityKey: packed.polityKey }).applied) return world;
  return next;
};
// One day of the loop (countryDays.js), before history has its turn: what his Actions did that day (`given.kept`), and whoever takes over on it.
export const keptDay = (state, { date, given }) => {
  const had = normalize(state.world?.leadersKept), today = list(given?.kept);
  if (!had.length && !today.length) return state;
  let world = state.world;
  // (The newest word on an office is the one that counts.)
  let rows = [...had.filter((row) => !today.some((one) => one.country === row.country && one.office === row.office)), ...normalize(today)];
  rows = rows.filter((row) => {
    if (row.from && compareGameDates(row.from, date) > 0) return true;
    const fresh = Boolean(row.from) || today.some((one) => one.country === row.country && one.office === row.office);
    if (fresh && !isGone(world, row.country) && !his(world, row.country) && isAbout(world, row.country, row.who)) world = withOffice(world, row);
    return same(holderIn(world, row.country, row.office), row.who);
  }).map((row) => (row.from && compareGameDates(row.from, date) <= 0 ? { country: row.country, office: row.office, who: row.who } : row));
  if (world === state.world && JSON.stringify(rows) === JSON.stringify(had)) return state;
  const { leadersKept: _was, ...rest } = world;
  return { ...state, world: rows.length ? { ...rest, leadersKept: rows } : rest };
};
