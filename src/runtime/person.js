/*! Open Historia — the person the player plays: where he lives, and his own stats © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "can we bypass the nation issue by creating our own panel here for person stats", "nation stats are for the country
// your based in", "can it be changed where they move" (HazePURPLEx, 2026-12-11). In a game played as one person ("Play
// as a person", runtime/groups.js), the national stat sheet is a country's, and his own polity has none worth the
// name. So the person keeps his own record, world.person, apart from every country's sheet:
//
//   { home, moves: [{ date, from, to, note }], stats: [definition], values: { key: number } }
//
//   home    the country he lives in: his card's National tab shows that country's figures, and every task is told it.
//           It changes only when he really moves (moves keeps where he lived before, newest last): a trip, a holiday
//           or nights away are his schedule's days away (runtime/schedule.js), never a move.
//   stats   his personal stats as the scenario defines them (a stat sheet row each: key, label, kind, range, how it is
//           written, what moves it), never on any country's sheet; values what they stand at.
//
// The scenario ships it (its definitions, his starting values and a home), the new-game form sets the home, and the
// Advisor and a time skip change it with lines (readPersonLines): the Advisor's tagged ([HOME], [STATS]), a skip's
// among its characterUpdates (home | …, stat | …). The game files them and does the sums. Pure, and runs in bare node.

import { toldOnce } from "./toldOnce.js";
import COUNTRY_NAMES from "./generated/countryNames.js";
import { normalizeStatDefinition } from "../../server/statIndexDefinitions.js";
import { lineBody, taggedLine, wordLine } from "./recordLine.js";
import { addGameDays, diffGameDays, isGameDate } from "./gameDates.js";
import { whereInstead } from "./upThere.js";
import { placeNamed } from "./regions/provinces.js";
import { withPowerEffects } from "./powerEffects.js";
import { techFade, withTechOnStat } from "./techAtWork.js";
import { BARS, barValue, CHOSE, counted as countedBar, formOf, formWords, hasYourStats, isYourBar, levelOf, levelWords, LIVES, normalizeYours, POWER_CONTROL, statsAtWork, TOLD, toNextLevel, withReason } from "./yourStats.js";

export const PERSON_MOVES_MOST = 40;
export const PERSON_STATS_MOST = 25;
const NOTE_MOST = 200;

const isRecord = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const clean = (value, most = 120) => String(value ?? "").replace(/\s{2,}|[^\S ]/g, " ").trim().slice(0, most);
const fold = (value) => clean(value).toLocaleLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const DATE = /^-?\d{4,6}-\d{2}-\d{2}$/;

// A row of his stats: a stat sheet row (statIndexDefinitions.js) without what binds a country's sheet (a native
// metric, a growth rule, colour bands, a composition), which a person's own figures have none of.
const normalizePersonStat = (raw, used) => {
  if (!isRecord(raw)) return null;
  const { nativeMetric: _native, compoundGrowth: _growth, colorBands: _bands, composition: _composition, ...plain } = raw;
  if (String(plain.kind || "").toLowerCase() === "composition") return null;
  try {
    return normalizeStatDefinition(plain, { used, fallbackKind: "number" });
  } catch {
    return null;
  }
};

// A value held to its row's range and decimals; NaN for none.
const held = (stat, value) => {
  const number = typeof value === "string" ? Number(value.replace(/[,\s$£€]/g, "")) : Number(value);
  if (!Number.isFinite(number)) return NaN;
  let next = number;
  if (Number.isFinite(stat?.minimum)) next = Math.max(stat.minimum, next);
  if (Number.isFinite(stat?.maximum)) next = Math.min(stat.maximum, next);
  return Number(next.toFixed(Number.isInteger(stat?.decimals) ? stat.decimals : 2));
};

// How the game moves a stat of his itself, every time skip, without a line ("the game moves Stress, Suspicion and
// Public Profile", HazePURPLEx, 2026-12-11): toward a resting value by so much a month (stress eases, suspicion
// fades, he drops out of the news), and up by `unpaid` in a period whose bills he could not pay. The story's lines
// move it further, on top. { [stat key]: { toward, perMonth, unpaid } }
const driftOf = (raw, stats) => {
  if (!isRecord(raw)) return {};
  const keys = new Set(stats.map((stat) => stat.key));
  return Object.fromEntries(Object.entries(raw).filter(([key, rule]) => keys.has(key) && isRecord(rule)).map(([key, rule]) => {
    const toward = Number(rule.toward);
    const perMonth = Math.max(0, Math.min(1e12, Number(rule.perMonth) || 0));
    const unpaid = Math.max(0, Math.min(1e12, Number(rule.unpaid) || 0));
    return [key, { ...(Number.isFinite(toward) ? { toward } : {}), perMonth, unpaid }];
  }).filter(([, rule]) => (Number.isFinite(rule.toward) && rule.perMonth > 0) || rule.unpaid > 0));
};
// Optional scenario hooks. Only show a lead once its prerequisites are on the player's
// records. A lead is context for the narrator, never a booked appointment or a decision.
const leadsOf = (raw, stats) => (Array.isArray(raw) ? raw : []).slice(0, 32).flatMap((row) => {
  if (!isRecord(row)) return [];
  const text = clean(row.text, 220);
  const stat = clean(row.stat, 80);
  const discovery = clean(row.discovery, 100);
  const venture = row.venture === true;
  if (!text || (!stat && !discovery && !venture)) return [];
  if (stat && (!stats.some((s) => s.key === stat) || !Number.isFinite(row.min))) return [];
  return [{ text, ...(stat ? { stat, min: row.min } : {}), ...(discovery ? { discovery } : {}), ...(venture ? { venture } : {}) }];
});

const personalLeads = (world, person) => {
  if (!person.leads?.length) return [];
  const known = new Set((Array.isArray(world?.science?.discoveries) ? world.science.discoveries : []).map((d) => fold(d?.name)));
  const trading = Array.isArray(world?.ventures?.ventures) && world.ventures.ventures.some((v) => ["launched", "growing", "big", "fading"].includes(v?.stage));
  const eligible = person.leads.filter((lead) =>
    (!lead.stat || person.values[lead.stat] >= lead.min) &&
    (!lead.discovery || known.has(fold(lead.discovery))) && (!lead.venture || trading));
  if (!eligible.length) return [];
  return ["Possible opportunities only. Follow his recent interests. Use at most one when relevant, never repeat a declined offer or accept for him.",
    ...eligible.map((lead) => "- " + lead.text)];
};

export const normalizePerson = (raw) => {
  const source = isRecord(raw) ? raw : {};
  const used = new Set();
  const stats = (Array.isArray(source.stats) ? source.stats : [])
    .map((row) => normalizePersonStat(row, used)).filter(Boolean).slice(0, PERSON_STATS_MOST);
  const values = {};
  for (const stat of stats) {
    const value = held(stat, source.values?.[stat.key]);
    if (Number.isFinite(value)) values[stat.key] = value;
  }
  const moves = (Array.isArray(source.moves) ? source.moves : []).map((move) => (isRecord(move) && clean(move.to)
    ? { date: DATE.test(String(move.date ?? "")) ? move.date : "", from: clean(move.from), ...(clean(move.fromAt, 120) ? { fromAt: clean(move.fromAt, 120) } : {}), to: clean(move.to), note: clean(move.note, NOTE_MOST) }
    : null)).filter(Boolean).slice(-PERSON_MOVES_MOST);
  const drift = driftOf(source.drift, stats);
  const leads = leadsOf(source.leads, stats);
  // Since when each drifting stat's days have been adding up toward a whole step (settlePersonDrift).
  const driftFrom = Object.fromEntries(Object.entries(isRecord(source.driftFrom) ? source.driftFrom : {})
    .filter(([key, date]) => Object.hasOwn(drift, key) && isGameDate(date)));
  // Whole days stay in driftFrom for old saves. Retain the part of a day a step did not use.
  const driftFraction = Object.fromEntries(Object.entries(isRecord(source.driftFraction) ? source.driftFraction : {})
    .filter(([key, part]) => Object.hasOwn(drift, key) && Number.isFinite(part) && part > 0 && part < 1));
  // What his discoveries added that is less than a step of the stat (movePersonStat).
  const owed = Object.fromEntries(Object.entries(isRecord(source.owed) ? source.owed : {}).filter(([key, part]) => stats.some((stat) => stat.key === key) && Number.isFinite(part) && part && Math.abs(part) <= 1));
  // A game with the new bars keeps what built each of them (yourStats.js).
  const yours = normalizeYours(source.yours);
  // `at`: where his schedule had him living when his country was last set, so a move knows whether he has a place there.
  return { home: clean(source.home), ...(clean(source.at, 120) ? { at: clean(source.at, 120) } : {}), moves, stats, values, drift, ...(leads.length ? { leads } : {}), ...(Object.keys(driftFrom).length ? { driftFrom } : {}), ...(Object.keys(driftFraction).length ? { driftFraction } : {}), ...(Object.keys(owed).length ? { owed } : {}), ...(yours ? { yours } : {}) };
};

// Whether a world keeps a record of the person at all (a home or stats of his).
export const keepsPerson = (world) => {
  const person = normalizePerson(world?.person);
  return Boolean(person.home || person.stats.length);
};

// A home kept as no more than a country ("United Kingdom") gives way to the place his schedule calls home ("London";
// HazePURPLEx, 2026-12-16).
const COUNTRIES = new Set(Object.values(COUNTRY_NAMES).map((name) => String(name).toLowerCase()));
export const homeOf = (world) => {
  const home = normalizePerson(world?.person).home;
  const settled = String(world?.schedule?.settings?.home ?? "").trim();
  return settled && COUNTRIES.has(home.toLowerCase()) ? settled : home;
};

// Where he lived as far as he has read: a move made in the latest time skip (after its first day, up to its last),
// while that skip's events are still unread, is not shown yet; the home before the first such move is ("the header
// revealed Paris before the relocation event was read", the politics QA, 2026-12-20). `turn`: the latest skip's
// { fromDate, date }; `unread`: whether its events are unread. Null when nothing is withheld.
export const homeBeforeUnread = (world, turn, unread) => {
  if (!unread || !DATE.test(String(turn?.fromDate ?? ""))) return null;
  const end = DATE.test(String(turn?.date ?? "")) ? turn.date : "9999-12-31";
  const first = normalizePerson(world?.person).moves.find((move) => move.date && move.date > turn.fromDate && move.date <= end);
  return first ? (first.fromAt || first.from || "") : null;
};

// A record that withPersonStat has just made is read already, and isn't read over again to find one figure in it or to set one: what he holds is asked and
// set a few times on each day that a long skip in space stops at (space/age/money.js), and that was a third of the skip.
const made = new WeakSet(), named = new WeakMap();
const readPerson = (raw) => (made.has(raw) ? raw : normalizePerson(raw));
const rowIn = ({ stats }, name) => {
  let rows = named.get(stats); if (!rows) named.set(stats, rows = new Map());
  if (!rows.has(name)) { const wanted = fold(name).replace(/[^a-z0-9]+/g, ""); rows.set(name, wanted ? stats.find((stat) => [stat.key, stat.label].some((text) => fold(text).replace(/[^a-z0-9]+/g, "") === wanted)) ?? null : null); }
  return rows.get(name);
};
// A row of his stats by its key or its label, any case.
export const personStatRow = (person, name) => rowIn(readPerson(person), name);

// The value of one of his stats, by key or label; null where he has no such stat or no value for it.
export const personStatValue = (world, name) => {
  const person = readPerson(world?.person);
  const stat = rowIn(person, name);
  return stat && Object.hasOwn(person.values, stat.key) ? person.values[stat.key] : null;
};

// The world with one of his stats set (held to its range). { world, stat, before, after }; the world as it was where he
// has no such stat.
export const withPersonStat = (world, name, value) => {
  const person = readPerson(world?.person);
  const stat = rowIn(person, name);
  const after = stat ? held(stat, value) : NaN;
  if (!stat || !Number.isFinite(after)) return { world, stat: null, before: null, after: null };
  const before = Object.hasOwn(person.values, stat.key) ? person.values[stat.key] : null;
  const next = { ...person, values: { ...person.values, [stat.key]: after } };
  made.add(next);
  return { world: { ...world, person: next }, stat, before, after };
};
// One of his stats moved by `delta`, as his discoveries have it (techAtWork.js): { world, stat, before, after } as withPersonStat. What
// that adds is often less than one, so what is left over is kept on his person (`owed`) and counted the next time.
export const movePersonStat = (world, name, delta) => {
  const person = normalizePerson(world?.person), stat = personStatRow(person, name), now = stat ? Number(person.values[stat.key]) || 0 : 0;
  const more = stat ? withTechOnStat(world, stat, delta) : delta;
  if (!stat || more === delta) return withPersonStat(world, name, now + delta);
  const step = 10 ** -(Number.isInteger(stat.decimals) ? stat.decimals : 2), all = more + (person.owed?.[stat.key] || 0), whole = Math.round(all / step) * step, left = Math.round((all - whole) * 10000) / 10000;
  const done = withPersonStat(world, stat.key, now + whole), { [stat.key]: _had, ...others } = person.owed || {}, owed = { ...others, ...(left ? { [stat.key]: left } : {}) }, { owed: _owed, ...rest } = done.world.person;
  return { ...done, world: { ...done.world, person: { ...rest, ...(Object.keys(owed).length ? { owed } : {}) } } };
};

// The stat his Fortune is kept in (runtime/character.js settings, "fortune" unless the scenario says): moved by the
// character sheet's purchases, sales and income, never by a [STATS] line.
export const fortuneStatOf = (world) => {
  const named = world?.character?.settings?.fortuneStat;
  return named === undefined || named === null ? "fortune" : clean(named, 40);
};

// The country a name is, among `countries` (the world's polities), any case; "" for none.
const countryNamed = (name, countries) => {
  const wanted = fold(name).replace(/^the\s+/, "");
  if (!wanted) return "";
  return (Array.isArray(countries) ? countries : []).find((country) => fold(country).replace(/^the\s+/, "") === wanted) ?? "";
};

// The world's polities, as a home may be named: its playable owners, its polities and its sheets.
export const homeCountriesOf = (world) => [...new Set([
  ...(Array.isArray(world?.ownerCodes) ? world.ownerCodes : []),
  ...Object.keys(isRecord(world?.polityOverrides) ? world.polityOverrides : {}),
  ...Object.keys(isRecord(world?.countryStats) ? world.countryStats : {}),
].map((name) => clean(name)).filter(Boolean))].sort((a, b) => a.localeCompare(b));

// A business at home has no country of its own: it trades where he lives (ventureAbroad.js landOf). When he moves, it stays where it
// stands: in the country he leaves, in his town of till now where that is one of the map's.
const staysBehind = (record, country, before) => {
  if (!country || !Array.isArray(record?.ventures)) return record;
  const place = before.split(",").map((part) => clean(part, 60)).find((part) => placeNamed(part, country)) || "";
  return { ...record, ventures: record.ventures.map((one) => (!isRecord(one) || clean(one.country) || one.stage === "closed" ? one : { ...one, country, ...(place ? { place } : {}) })) };
};

// The world with his home moved to `country` (one of the world's polities, `countries`), the move logged. { world,
// moved, note }; `moved` false where it is no country of the world's, or where he already lives there. `player` is
// never a home: he is no country to live in.
// Where he lives from day to day goes with him ("[HOME] United States" alone left him in his Hackney room, with
// Britain's news: HazePURPLEx, 2026-12-17): the `place` given; else the one his schedule was moved to by a new home
// there (`keepPlace`, or its home changed since his country was last set); else no more than the country, his old home
// his own still but no longer where he lives. His sheet is told the country, for its tax (countryLife.js).
export const withHome = (world, country, { date = "", note = "", countries = null, player = "", place = "", keepPlace = false } = {}) => {
  const person = normalizePerson(world?.person);
  const known = countries ?? homeCountriesOf(world).filter((name) => fold(name) !== fold(player));
  const to = countryNamed(country, known);
  if (!to) return { world, moved: false, note: `no country called "${clean(country)}" to live in` };
  if (fold(to) === fold(person.home)) return { world, moved: false, note: `already lives in ${to}` };
  const settled = clean(world?.schedule?.settings?.home, 120);
  // `fromAt`: where he lived day to day before it (his town, not only its country), for the home shown while the move
  // is in events he has not read yet (homeBeforeUnread).
  const before = clean(person.at, 120) || settled;
  const move = { date: DATE.test(String(date)) ? date : "", from: person.home, ...(before ? { fromAt: before } : {}), to, note: clean(note, NOTE_MOST) };
  const there = keepPlace || Boolean(settled && person.at && fold(settled) !== fold(person.at));
  const at = clean(place, 120) || (there ? settled : to);
  const sheet = isRecord(world?.character) ? world.character : null;
  return {
    world: {
      ...world,
      person: { ...person, home: to, at, moves: [...person.moves, move].slice(-PERSON_MOVES_MOST) },
      // (A game a few days old keeps no schedule yet: one that says no more than where he lives.)
      schedule: { ...(isRecord(world?.schedule) ? world.schedule : {}), settings: { ...world?.schedule?.settings, home: at } },
      ...(world?.ventures ? { ventures: staysBehind(world.ventures, person.home, before) } : {}),
      ...(sheet ? { character: { ...sheet, settings: { ...sheet.settings, country: to }, ...(there ? {} : { possessions: (Array.isArray(sheet.possessions) ? sheet.possessions : []).map((item) => (item?.home && !item.heldBy ? { ...item, home: false } : item)) }) } } : {}),
    },
    moved: true,
    note: person.home ? `moved from ${person.home} to ${to}` : `lives in ${to}`,
  };
};

// His country brought into line with where he lives, after a time skip: `located`, the country the map finds his home
// in. A home he moved to in another country is a move there, though nobody wrote it; a move written with no place to go
// with it, from before withHome took his place along, is finished. { world, note }
export const withHomeSettled = (world, located, { date = "", player = "" } = {}) => {
  const person = normalizePerson(world?.person);
  const settled = clean(world?.schedule?.settings?.home, 120);
  let next = world;
  let note = "";
  if (person.home && located && fold(located) !== fold(person.home)) {
    const halfway = !person.at && person.moves.at(-1)?.to === person.home;
    if (halfway) {
      next = withHome({ ...world, person: { ...person, home: person.moves.at(-1).from } }, person.home, { date, player }).world;
      next = { ...next, person: { ...next.person, moves: person.moves } };
      note = `his move to ${person.home} finished`;
    } else if (!person.at || fold(settled) !== fold(person.at)) {
      const done = withHome(world, located, { date, player, keepPlace: true });
      if (done.moved) { next = done.world; note = done.note; }
    }
  }
  // His sheet told the country he started in, for its tax.
  const country = normalizePerson(next.person).home;
  if (country && isRecord(next.character) && !next.character.settings?.country) next = { ...next, character: { ...next.character, settings: { ...next.character.settings, country } } };
  return { world: next, note };
};

// --- Lines -----------------------------------------------------------------------------------------------------------

const ADVISOR_HOME = taggedLine("HOME");
const ADVISOR_STATS = taggedLine("STATS?");
// (A bar in between, or it is somebody speaking: "[You] …".)
const ADVISOR_YOU = taggedLine("YOU(?=\\][^\\n]*\\|)");
const SKIP_YOU = wordLine("you(?=\\s*\\|)");
const SKIP_HOME = wordLine("home");
const SKIP_STAT = wordLine("stats?");

// "35", "+5", "-3", "+2.5", "£40,000", "1.2m", "3 bn" → { delta, value }; null for none.
const readAmount = (text) => {
  const raw = clean(text).toLowerCase().replace(/^(?:to|now|at|=)\s*/, "");
  const match = raw.match(/^([+-]?)\s*[$£€]?\s*(\d[\d,]*(?:\.\d+)?)\s*(k|thousand|m|mn|million|bn|b|billion)?\b/);
  if (!match) return null;
  const scale = { k: 1e3, thousand: 1e3, m: 1e6, mn: 1e6, million: 1e6, bn: 1e9, b: 1e9, billion: 1e9 }[match[3]] ?? 1;
  const number = Number(match[2].replace(/,/g, "")) * scale;
  if (!Number.isFinite(number)) return null;
  return match[1] ? { delta: match[1] === "-" ? -number : number } : { value: number };
};

// What one line does to the world. { world, note }.
const applyLine = (world, kind, body, { date, countries, player }) => {
  const [first = "", second = "", third = "", ...more] = lineBody(body).replace(/^[\s|:–-]+/, "").split("|").map((part) => part.trim());
  if (kind === "home") {
    // ("[HOME] United States | in: New York | a fresh start": the city in a field of its own, anywhere after the country.)
    const said = [second, third, ...more].filter(Boolean);
    const city = said.find((part) => /^(in|city|place|where)\s*:/i.test(part));
    const done = withHome(world, first, { date, note: said.filter((part) => part !== city).join("; "), countries, player, place: city ? city.replace(/^[^:]*:\s*/, "") : "" });
    return { world: done.world, note: done.moved ? done.note : `home not changed: ${done.note}` };
  }
  const person = normalizePerson(world?.person);
  const stat = personStatRow(person, first);
  if (!stat) return { world, note: `no personal stat called "${clean(first)}"` };
  // A stat the Household counts (its Brides, Children and Partners stats, runtime/household.js withHouseholdStats) is
  // never set by a line: a [STATS] partners +1 disagreed with the count until the next filing put it back.
  const settings = world?.household?.settings || {};
  const counted = [settings.bridesStat ?? "brides", settings.childrenStat ?? "children", settings.partnersStat ?? ""].filter(Boolean).map((key) => fold(key));
  if (counted.includes(fold(stat.key))) return { world, note: `${stat.label} is counted by the game from his Household, never set by a line` };
  const amount = readAmount(second);
  // His Fortune is the game's to keep (what he buys, sells and earns), with one exception: his starting money, set
  // once while it has never moved (no value yet, or 0, and nothing in his ledger) — a game whose start form chooses
  // it ("Fate", 2026-12-11) had no way to set it at all. Cash on him is not his Fortune: a start's cash line, filed
  // first, leaves it untouched ("The started does Not update the wealth after choice", HazePURPLEx, 2026-12-14).
  if (stat.key === fortuneStatOf(world)) {
    const now = Object.hasOwn(person.values, stat.key) ? person.values[stat.key] : 0;
    const moved = (Array.isArray(world?.character?.ledger) ? world.character.ledger : []).some((line) => Number(line?.amount));
    const untouched = !now && !moved;
    if (!untouched || !amount || amount.value === undefined) return { world, note: `${stat.label} is moved only by what he buys, sells and earns (his character sheet)` };
  }
  if (!amount) return { world, note: `${stat.label}: no number in "${clean(second)}"` };
  const before = Object.hasOwn(person.values, stat.key) ? person.values[stat.key] : 0;
  // A change by so much is as his powers have it ("stress rises ×0.5", runtime/powerEffects.js); a value set is not.
  const done = amount.value === undefined ? movePersonStat(world, stat.key, withPowerEffects(world?.character, stat, amount.delta, { stronger: statsAtWork(world).powers })) : withPersonStat(world, stat.key, amount.value);
  if (done.after === null) return { world, note: `${stat.label}: not changed` };
  const why = clean(third, NOTE_MOST);
  return { world: withReason(world, done.world, stat.key, { date, why: why || "The story" }), note: `${stat.label} ${before ?? "—"} → ${done.after}${why ? ` (${why})` : ""}` };
};

// "you | Charm | large | the speech landed", "you | Warlord | chose | he took it by force" and, from his Advisor when he says so himself, "[YOU]
// Fitness | set 80" (in a skip, where an Action of his says so): what no record of the game shows, by a word for its size, for whichever of his bars it is (yourStats.js). Never a number but
// one he set.
const applyYou = (world, body, { date }) => {
  const [first = "", second = "", third = ""] = lineBody(body).replace(/^[\s|:–-]+/, "").split("|").map((part) => part.trim());
  const stat = personStatRow(world?.person, first), said = fold(second), set = said.match(/^set\s*(?:to\s*)?:?\s*(\d+(?:\.\d+)?)$/), why = clean(third, NOTE_MOST);
  if (!hasYourStats(world) || !stat || !isYourBar(stat.key)) return { world, note: `no bar called "${clean(first)}"` };
  const life = LIVES.some((one) => one.key === stat.key), by = said === "chose" && life ? CHOSE : Object.hasOwn(TOLD, said) ? TOLD[said] : 0, was = barValue(world, stat.key);
  if (!set && !by) return { world, note: `${stat.label}: "${clean(second)}" is no size` };
  const next = set ? withReason(world, withPersonStat(world, stat.key, Number(set[1])).world, stat.key, { date, why: why || "As you said" }) : countedBar(world, { stat: stat.key, by, date, why: why || "The story" }).world;
  return { world: next, note: `${stat.label} ${was} → ${barValue(next, stat.key)}${why ? ` (${why})` : ""}` };
};

// The world with a reply's (or a time skip's) lines about where he lives and his stats applied, the lines taken out of
// what is shown. `tagged`: the Advisor's [HOME] and [STATS] lines; otherwise a skip's untagged home | … and stat | ….
// { world, changed, notes, reply }.
export const readPersonLines = (world, text, { date = "", tagged = true, player = "" } = {}) => {
  const countries = homeCountriesOf(world).filter((name) => fold(name) !== fold(player));
  const lines = String(text ?? "").split("\n");
  const kept = [];
  const notes = [];
  let next = world;
  let changed = false;
  for (const line of lines) {
    // A skip's untagged line is its word and then a "|" or ":" ("home | Japan | …"), never prose that starts with it.
    const own = (match) => (match && (tagged || /^[|:]/.test(String(match[1]).trim())) ? match : null);
    const home = own((tagged ? ADVISOR_HOME : SKIP_HOME).exec(line));
    const stat = home ? null : own((tagged ? ADVISOR_STATS : SKIP_STAT).exec(line));
    const you = home || stat ? null : (tagged ? ADVISOR_YOU : SKIP_YOU).exec(line);
    if (!home && !stat && !you) {
      kept.push(line);
      continue;
    }
    const done = you ? applyYou(next, you[1], { date }) : applyLine(next, home ? "home" : "stat", (home || stat)[1], { date, countries, player });
    if (done.world !== next) changed = true;
    next = done.world;
    notes.push(done.note);
  }
  return { world: next, changed, notes, reply: changed || notes.length ? kept.join("\n").replace(/\n{3,}/g, "\n\n").trim() : String(text ?? "") };
};

// --- As the readings are told it -----------------------------------------------------------------------------------

const shownValue = (stat, value) => {
  if (value === null || value === undefined) return "not yet set";
  const number = Number(value).toLocaleString("en-GB", { maximumFractionDigits: stat.decimals ?? 2 });
  if (stat.kind === "index") return `${number}/100`;
  if (stat.kind === "percentage") return `${number}%`;
  return `${stat.prefix || ""}${number}${stat.suffix ? ` ${stat.suffix}` : ""}`;
};

// His stats as one line each, with what moves them.
// What the game itself moves a stat by, so the AI neither writes a line for it nor counts it twice ("see if links
// between stats work", HazePURPLEx, 2026-12-12): the Household's counts, a Science field's research, the routines on
// his Schedule that build it.
// `brief`: as a time skip is told it, which says once, after the stats, what the two words mean (skipPersonBlock).
const movedByTheGame = (world, stat, brief = false) => {
  const key = fold(stat.key);
  const names = [key, fold(stat.label)];
  const settings = world?.household?.settings || {};
  if ([settings.bridesStat ?? "brides", settings.childrenStat ?? "children", settings.partnersStat ?? ""].filter(Boolean).map(fold).includes(key)) return brief ? "counted by the game" : "counted by the game from his Household: never write a line for it";
  const parts = [];
  if ((Array.isArray(world?.science?.settings?.fields) ? world.science.settings.fields : []).some((field) => field?.stat && names.includes(fold(field.stat)))) parts.push("his research raises it");
  const built = (Array.isArray(world?.schedule?.entries) ? world.schedule.entries : []).filter((entry) => entry?.active !== false && String(entry?.builds || "").split(/[,;\n]/).some((part) => names.includes(fold(part.replace(/[+-]\s*\d+(?:\.\d+)?.*$/, "")))));
  if (built.length) parts.push(`his routines build it (${built.map((entry) => entry.what).filter(Boolean).slice(0, 3).join(", ")})`);
  return parts.length ? `the game moves it as ${parts.join(" and ")}${brief ? "" : ": write a line only for anything else"}` : "";
};
// `bars` off: without those of the new bars, which are told by themselves (youText).
export const personStatsText = (world, { reasons = true, brief = false, bars = true } = {}) => {
  const person = normalizePerson(world?.person);
  return person.stats.filter((stat) => bars || !isYourBar(stat.key)).map((stat) => {
    const value = Object.hasOwn(person.values, stat.key) ? person.values[stat.key] : null;
    const about = stat.key === fortuneStatOf(world) ? brief ? " (kept by the game)" : " (kept by the game: what he buys, sells and earns moves it)"
      : reasons && stat.description ? `: ${stat.description}` : "";
    // What it decides in play (the stat's own simulationInfluence), which the AI was never shown for his stats.
    const decides = reasons && stat.simulationInfluence && stat.key !== fortuneStatOf(world) ? ` ${/^decides\b/i.test(stat.simulationInfluence) ? "" : "It decides: "}${stat.simulationInfluence}` : "";
    const moved = stat.key === fortuneStatOf(world) ? "" : movedByTheGame(world, stat, brief);
    return `- ${stat.label} (${stat.key}) ${shownValue(stat, value)}${about}${decides}${moved ? ` (${moved})` : ""}`;
  }).join("\n");
};

// (A home he has moved to since his country was last set is where he lives, its country the game's to find.)
// (Up in space, in a game that keeps no schedule to say it: where he is, in its place.)
const homeLine = (world, person, name, date) => (whereInstead(world, date)
  ? `${name} is at ${whereInstead(world, date)}.`
  : person.home && person.at && clean(world?.schedule?.settings?.home, 120) && fold(world.schedule.settings.home) !== fold(person.at)
  ? `${name} lives in ${clean(world.schedule.settings.home, 120)}.`
  : person.home
  ? `${name} lives in ${fold(homeOf(world)) !== fold(person.home) ? `${homeOf(world)}, ` : ""}${person.home}${person.moves.length ? ` (before that: ${person.moves.slice(-3).map((move) => move.from).filter(Boolean).join(", ") || "nowhere recorded"})` : ""}.`
  : `Where ${name} lives is not recorded yet.`);

// i18n-ignore: the model's instructions, never shown.
const MOVED_NOTES = [
  { long: "counted by the game from his Household: never write a line for it", short: "counted by the game", once: "One counted by the game comes from his Household: never write a line for it." },
  { long: ": write a line only for anything else)", short: ")", once: "One the game moves gets a line only for anything else." },
];
// The ten bars, his form, his lives and his powers, in a game that has them (docs/integration/your-stats/told.txt, the wording he approved with
// the plan): what each stands at, its level in words, and the one line for what no record shows. A level says how strong a bar is and nothing
// else; a high one shows, and a low one never stops him.
// i18n-ignore: the model's instructions, never shown.
const youText = (world, { date = "", skip = false } = {}) => {
  const has = new Set(normalizePerson(world?.person).stats.map((stat) => stat.key)), whole = (key) => Math.floor(barValue(world, key)), CLOSE = 3, form = formOf(world, date);
  const lives = LIVES.filter((one) => has.has(one.key)), power = has.has(POWER_CONTROL.key) && Boolean(world?.character?.powers?.length);
  const FITS = "one of his lives (Warlord takes, Architect arranges, Paragon looks good doing it and hides the rest)";
  return [
    "[What He Is Like, Kept by the Game]",
    "The game moves these from what he does and uses them in its own sums. Each is out of 100 and has a level, 1 to 5. A high one shows: what he tries that way goes further, and people treat him so. A low one never stops him, and nothing he orders is made smaller by it.",
    ...BARS.filter((one) => has.has(one.key)).map(({ key, label }) => { const next = Math.ceil(toNextLevel(barValue(world, key))); return `- ${label} ${whole(key)}, level ${levelOf(barValue(world, key))}${next && next <= CLOSE ? `, ${next} from the next` : ""}: ${levelWords(barValue(world, key))}`; }),
    `Form: ${formWords(form)}.${lives.length ? ` Three lives: ${lives.map((one) => `${one.label} ${whole(one.key)}`).join(", ")}.` : ""}${power ? ` ${POWER_CONTROL.label} ${whole(POWER_CONTROL.key)}.` : ""}`,
    skip
      ? `Something an event has him do that no record of the game would show (a speech that lands, a rescue, a feat, a favour for somebody who matters): characterUpdates line you | <which of the ten> | small, medium, large or huge | <why, in a few words>. At most three. A choice of his that clearly fits ${FITS}: you | <that life> | chose | <why>, once a scene. Where an Action of his says what he becomes: you | <which> | set <number> | <why>. Never one the game has counted: training, study, fights for streets, deals, sales, staff, votes, seats, press, people met.`
      : `Use them when you advise him: play to the high ones, and say what would bring a low one up when it is in the way of what he wants. When one is close to its next level, say what that gives him, once. When he does something in this chat that no record shows: [YOU] <which of the ten> | small, medium, large or huge | <why>. When the way he takes clearly fits ${FITS}: [YOU] <that life> | chose | <why>, once a scene. If he tells you to set one himself: [YOU] <which> | set <number>.`,
  ].join("\n");
};
// Whether any stat besides those is the story's to move: his Fortune and what the Household counts are the game's.
const movesOthers = (world, person) => { const settings = world?.household?.settings || {}, kept = [fortuneStatOf(world), settings.bridesStat ?? "brides", settings.childrenStat ?? "children", settings.partnersStat ?? ""].map(fold); return person.stats.some((stat) => !isYourBar(stat.key) && !kept.includes(fold(stat.key))); };

// For the Advisor: where he lives, his stats, and the lines that change them.
export const advisorPersonBlock = (world, { player = "", date = "" } = {}) => {
  const person = normalizePerson(world?.person);
  if (!person.home && !person.stats.length) return "";
  const name = clean(player) || "He";
  const yours = hasYourStats(world), others = !yours || movesOthers(world, person);
  const stats = toldOnce(personStatsText(world, { bars: !yours }).split("\n").filter(Boolean), MOVED_NOTES).join("\n");
  return [
    `[${name}'s Home and Personal Stats, Kept by the Game]`,
    homeLine(world, person, name, date),
    ...personalLeads(world, person),
    ...(stats ? ["His personal stats (his alone, never any country's):", stats] : []),
    "To change them, add a line at the end of the reply (the game files it and takes it out of what is shown):",
    "[HOME] <country> | in: <the city or town> | <why>: only when he really moves to live in another country (a new home, emigrating, fleeing abroad). A trip, a holiday or nights away are never a move. Where he buys or rents a home there, file that too, as his home ([CHARACTER] item add … | location: <the city> | home: yes).",
    ...(person.stats.length && others ? ["[STATS] <stat> | <new value, or +N / -N> | <why>: when something in the story clearly moves one of his stats. Never write the numbers in the story itself."] : []),
    ...(yours ? ["", youText(world, { date })] : []),
  ].join("\n");
};

// For a time skip: the same, and the untagged lines it writes among its characterUpdates.
export const skipPersonBlock = (world, { player = "", date = "" } = {}) => {
  const person = normalizePerson(world?.person);
  if (!person.home && !person.stats.length) return "";
  const name = clean(player) || "The player";
  const yours = hasYourStats(world), others = !yours || movesOthers(world, person);
  const stats = personStatsText(world, { brief: true, bars: !yours });
  return [
    `[${name}'s Home and Personal Stats]`,
    homeLine(world, person, name, date),
    ...personalLeads(world, person),
    ...(stats ? [stats] : []),
    `Among characterUpdates: "home | <country> | <why>" only when an event has ${name} really move to live in another country (never a trip)${others ? `; and "stat | <stat> | <new value, or +N / -N> | <why>" for each of his personal stats an event clearly moved: none for one counted by the game, and for one the game moves, only for anything else.` : "."} Never put his personal stats on any country's sheet.`,
    ...(yours ? ["", youText(world, { date, skip: true })] : []),
  ].join("\n");
};

// For everyone else's readings (runtime/groups.js describePlayerGroupForPrompt): where he lives, nothing more.
export const homeSentence = (world, name) => {
  const home = homeOf(world);
  return home ? `${clean(name)} lives in ${home}.` : "";
};

// A time skip's drift of his stats (driftOf), from `from` to `to`, before the skip's own lines move them:
// { world, notes }. `unpaid`: how much of what he owed this period went unpaid, 0 to 1, or true for all of it; or, in `behind`, how many months
// of bills that was, as they are paid by the month (character.js settleCharacterPeriod).
// The drift runs from the day it last moved the stat (`driftFrom`, kept on his person): a whole-number stat drifting
// 2 a month never moved in weekly skips, each step rounding back to where it was (HazePURPLEx, 2026-12-15: Public
// profile never fell). Its days add up until they make a whole step.
export const settlePersonDrift = (world, { from = "", to = "", behind = 0, unpaid = behind > 0 } = {}) => {
  if (!isRecord(world?.person)) return { world, notes: [] };
  const person = normalizePerson(world.person);
  if (from === to && !unpaid) return { world, notes: [] };
  const kept = isRecord(world.person.driftFrom) ? world.person.driftFrom : {};
  const values = { ...person.values };
  const driftFrom = {};
  const driftFraction = {};
  // What unpaid bills do is so much a month as well (8, in his scenario): every skip added the whole of it, so a week of single days with nothing in
  // the bank was worth half a year of them. Less than a step of the stat waits in `owed`, as what a discovery adds does.
  const months = isGameDate(from) && isGameDate(to) ? Math.max(0, diffGameDays(from, to)) / 30 : 1, owed = { ...person.owed };
  const notes = [];
  for (const [key, rule] of Object.entries(person.drift)) {
    const stat = person.stats.find((row) => row.key === key);
    const was = values[key];
    if (!stat || !Number.isFinite(was)) continue;
    const since = isGameDate(kept[key]) && isGameDate(from) && diffGameDays(kept[key], from) > 0 ? kept[key] : from;
    const days = isGameDate(since) && isGameDate(to) ? Math.max(0, diffGameDays(since, to)) : 0;
    let now = was;
    if (Number.isFinite(rule.toward) && rule.perMonth > 0 && days > 0 && was !== rule.toward) {
      // Only whole steps of the stat's own precision; what is left over is kept as days for the next skip.
      const unit = 10 ** -(Number.isInteger(stat.decimals) ? stat.decimals : 2);
      const elapsed = days + (person.driftFraction?.[key] ?? 0);
      // (Suspicion fades faster with what he has found of staying hidden: techAtWork.js.)
      const perMonth = rule.perMonth * (was > rule.toward ? techFade(world, stat) : 1);
      const owed = (perMonth * elapsed) / 30;
      const step = Math.min(Math.abs(was - rule.toward), Math.floor(owed / unit + 1e-9) * unit);
      now = was > rule.toward ? was - step : was + step;
      if (Math.abs(now - rule.toward) > 1e-9) {
        const remaining = Math.max(0, elapsed - (step * 30) / perMonth);
        // A whole day can come back as 0.9999999999999998 after division.
        const whole = Math.floor(remaining + 1e-9);
        if (whole) driftFrom[key] = addGameDays(to, -whole);
        if (remaining - whole > 1e-9) driftFraction[key] = remaining - whole;
      }
    }
    if (unpaid && rule.unpaid > 0) {
      const unit = 10 ** -(Number.isInteger(stat.decimals) ? stat.decimals : 2);
      const all = withPowerEffects(world?.character, stat, rule.unpaid * (behind > 0 ? behind : months * Math.min(1, Number(unpaid)))) + (owed[key] || 0), whole = Math.floor(all / unit + 1e-9) * unit;
      now += whole;
      owed[key] = Math.round((all - whole) * 10000) / 10000;
    }
    now = held(stat, now);
    if (!Number.isFinite(now) || now === was) continue;
    values[key] = now;
    notes.push(`${stat.label || key} ${was} → ${now}${unpaid && rule.unpaid > 0 ? " (bills unpaid)" : ""}`);
  }
  const { driftFrom: _old, driftFraction: _fraction, owed: hadOwed, ...rest } = world.person;
  const carried = Object.keys(driftFrom).length ? { driftFrom } : {};
  if (Object.keys(driftFraction).length) carried.driftFraction = driftFraction;
  for (const [key, part] of Object.entries(owed)) if (part) (carried.owed ??= {})[key] = part;
  if (!notes.length && !Object.keys(driftFrom).length && !Object.keys(driftFraction).length && !Object.keys(kept).length && !_fraction && JSON.stringify(carried.owed ?? {}) === JSON.stringify(hadOwed ?? {})) return { world, notes };
  return { world: { ...world, person: { ...rest, ...carried, values: { ...(world.person.values || {}), ...values } } }, notes };
};
