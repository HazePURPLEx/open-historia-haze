/*! Open Historia — the countries' own space programmes, and what they want of him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only he is far ahead. What a country really did it does here too, on its day (programmeRows.js). After that one with a programme of its own goes a
// step further about every twelve years, and never before he himself could; the rest come as far as satellites. One he gives a technology
// goes a step further within the year, whoever it is. How far one has come is worked out from those days each time and never kept.
//
// `age.countries` keeps what is between them and him:
//   given   [{ country, name, on, till }]           a technology of his that they have; `till`: the day he stopped helping them with it
//   asks    [{ id, country, kind, on, base }]       what one has asked him for, and waits for
//   deals   [{ id, country, kind, since, free, base, till }]
//   no      [{ country, kind, on }]                 what he has said no to: not asked again for three years
//   backs   [{ country, sends, since, off }]        who backs him, and with what (backing.js, backers.js)
//
// Nothing here is told to the AI, and nothing of it is ever a rival, a threat or a loss. EVERY SUM OF MONEY IS A FIRST GUESS. Pure.
import { addGameDays, diffGameDays, isGameDate } from "../../gameDates.js";
import { withThe } from "../../withThe.js";
import { baseOn, normalizeSpace } from "../atWork.js";
import { spaceTechNamed } from "../places.js";
import { here, metalFreighters } from "./aloft.js";
import { byFinds, keptBy } from "./kept.js";
import { foundOn, knows } from "./knows.js";
import { CHECKED_TO, FIRSTS, PLANS, ROWS } from "./programmeRows.js";
import { normalizeBacks } from "./backing.js";
import { ageOf, told, withAge } from "./record.js";
import { SALES } from "./salesKinds.js";
import { techNamed } from "./techs.js";
import { isGone } from "./gone.js";
import { countsNow } from "./countsNow.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const same = (a, b) => fold(a) === fold(b);
// (A number of its own for a name, always the same.)
const hash = (text) => { let sum = 2166136261; for (const letter of text) sum = Math.imul(sum ^ letter.codePointAt(0), 16777619); return (sum ^ (sum >>> 13)) >>> 0; };

export const PROGRAMME_STEPS = Object.freeze(["Nothing up there", "Satellites on others' rockets", "Rockets of its own", "People in orbit", "People on the Moon", "A base on the Moon", "People on Mars"]);
const SAYS = ["Has nothing in space.", "Has satellites, on others' rockets.", "Flies its own rockets.", "Takes its own people into orbit.", "Has put people on the Moon.", "Its people live on the Moon.", "Has put people on Mars."];
const NEWS = ["", "has its first satellite", "has reached orbit with its own rocket", "has taken its own people into orbit", "has put people on the Moon", "has a base on the Moon", "has put people on Mars"];
// What he must have found himself before any of them takes the step by itself.
const TAKES = ["", "", "Rocketry", "Life Support", "Life Support", "Living off the Land", "Living off the Land"];
const WAITS = 365, LAST = 6, YEARS = 12, ALONE = 1, GIFT_DAYS = 300;

const OWN = new Map([...FIRSTS.map(([country, on]) => [country, [[on, 1, SAYS[1]]]]), ...ROWS.map(([country, ...rows]) => [country, rows])].map(([country, rows]) => [fold(country), { country, rows, programme: ROWS.some(([name]) => name === country) }]));
export const PROGRAMME_COUNTRIES = Object.freeze(ROWS.map(([country]) => country));

// As a sentence begins: "The United States", "Japan".
export const theCountry = (country) => withThe(country).replace(/^the /, "The ");

// --- The record --------------------------------------------------------------------------------------------------------------------------------
const day = (value) => (isGameDate(value) ? value : ""), NONE = Object.freeze({ given: [], asks: [], deals: [], no: [], backs: [] });
const read = new WeakMap();
export const normalizeCountries = (raw) => {
  if (!raw || typeof raw !== "object") return NONE;
  if (read.has(raw)) return read.get(raw);
  const till = (one) => (day(one.till) ? { till: one.till } : {}), base = (one) => (one.base ? { base: String(one.base) } : {});
  const made = {
    given: list(raw.given).map((one) => { const tech = techNamed(one?.name); return tech && one.country && day(one.on) ? { country: String(one.country), name: tech.name, on: one.on, ...till(one) } : null; }).filter(Boolean),
    asks: list(raw.asks).filter((one) => one?.id && one.country && KINDS[one.kind] && day(one.on)).map((one) => ({ id: one.id, country: one.country, kind: one.kind, on: one.on, ...base(one) })),
    deals: list(raw.deals).filter((one) => one?.id && one.country && KINDS[one.kind] && day(one.since)).map((one) => ({ id: one.id, country: one.country, kind: one.kind, since: one.since, ...(one.free ? { free: true } : {}), ...(one.self ? { self: true } : {}), ...base(one), ...till(one) })),
    no: list(raw.no).filter((one) => one?.country && KINDS[one.kind] && day(one.on)).map(({ country, kind, on }) => ({ country, kind, on })),
    backs: normalizeBacks(raw.backs),
  };
  read.set(raw, made); read.set(made, made);
  return made;
};
const countriesIn = (age) => normalizeCountries(age?.countries);
export const countriesOf = (world) => countriesIn(ageOf(world));
const put = (world, change) => withAge(world, (age) => { const now = countriesIn(age), next = { ...now, ...change(now) }, kept = Object.fromEntries(Object.entries(next).filter(([, rows]) => rows.length)); return { countries: Object.keys(kept).length ? kept : null }; });
// (For backers.js, which asks for his grip, and that asks for this file.)
export const withBacks = (world, change) => put(world, ({ backs }) => ({ backs: change(backs) }));
const stands = (one, date, from = "on") => !(date && one[from] > date) && !(one.till && (!date || one.till <= date));

// --- How far each has come -----------------------------------------------------------------------------------------------------------------------
// What he has given a country, wherever he gave it: here, or (one of the nine) on his Science screen.
const giftsTo = (world, country) => [...countriesOf(world).given.filter((one) => same(one.country, country) && techNamed(one.name)?.side === "space").map(({ on }) => on), ...list(world?.science?.shared).filter((one) => same(one?.country, country) && spaceTechNamed(one?.name) && day(one.date)).map((one) => one.date)].sort();
const roads = new Map();
// The days he found what each step takes: read once for one state of his finds.
let lastFinds = { found: null, own: null, finds: [] };
// (Where the nations have books of their own nobody waits for him any more.)
const FREE = Object.freeze(TAKES.map(() => "0"));
const findsOf = (world) => {
  if (world?.spaceOwners) return FREE;
  const found = world?.hisSpace?.age?.tree?.found, own = world?.science?.discoveries;
  if (!lastFinds.finds.length || lastFinds.found !== found || lastFinds.own !== own) lastFinds = { found, own, finds: TAKES.map((name) => (name ? foundOn(world, name) || (knows(world, name) ? CHECKED_TO : "") : "0")) };
  return lastFinds.finds;
};
// Every step a country takes, by the day: [{ step, on, says }]. It ends where he himself has still to find what it takes.
// A nation with a book of its own (owners/books.js) did what it really did, and from then on what its book says: people on the Moon and Mars from the day they live there.
const bookOf = (world, country) => (world?.spaceOwners ? Object.values(world.spaceOwners).find((one) => one.kind === "country" && same(one.name, country)) || null : null);
const bookRoads = new WeakMap();
const roadByBook = (book, own) => {
  if (bookRoads.has(book)) return bookRoads.get(book);
  const road = []; for (const [on, step, says] of own.rows) road.push({ step: Math.max(step, road.at(-1)?.step || 0), on, says, ...(road.length && step <= road.at(-1).step ? { more: true } : {}) });
  const { bases, age } = normalizeSpace(book.space), since = (place) => [...bases, ...list(age?.colonies)].filter((one) => one.place === place).map((one) => one.since).sort()[0] || "";
  for (const [step, place] of [[5, "moon"], [6, "mars"]]) { const on = since(place); if (on) road.push({ step, on, says: SAYS[step] }); }
  road.sort((a, b) => (a.on < b.on ? -1 : a.on > b.on ? 1 : a.step - b.step)); bookRoads.set(book, road); return road;
};
const roadOf = (world, country) => {
  const book = bookOf(world, country); if (book) return roadByBook(book, OWN.get(fold(country)) || { rows: [] });
  const own = OWN.get(fold(country)) || { country, rows: [], programme: false }, gifts = giftsTo(world, country), finds = findsOf(world), key = [fold(country), ...gifts, "/", ...finds].join("|");
  if (roads.has(key)) return roads.get(key);
  const road = [], real = [...own.rows], pace = Math.round((YEARS - 2 + (hash(`${own.country} pace`) % 5)) * 365.25), left = [...gifts];
  let step = 0, since = "";
  for (let turn = 0; turn < 60; turn += 1) {
    const ahead = real.find(([, to]) => to > step), next = step + 1, limit = ahead || step === 0 || own.programme ? LAST : ALONE;
    // By itself: what really happened, then what it plans, then about twelve years for each. (The first of those is anywhere in the twelve.)
    let alone = "";
    if (!ahead && next <= limit) {
      const plan = PLANS[own.country]?.[next], start = since > CHECKED_TO ? addGameDays(since, pace) : addGameDays(CHECKED_TO, 365 + (hash(`${own.country} ${next}`) % pace));
      alone = plan && plan > since ? plan : start;
      if (!finds[next] && next > 1) alone = ""; else if (finds[next] > alone) alone = finds[next];
    }
    const gift = left[0] && next <= LAST ? addGameDays(left[0] > since ? left[0] : since, GIFT_DAYS) : "", help = gift && (next === 1 || finds[next]) ? (finds[next] > gift ? finds[next] : gift) : "";
    const row = real[0], own_day = row ? row[0] : alone;
    if (help && (!own_day || help < own_day)) { left.shift(); step = next; since = help; road.push({ step, on: since, says: SAYS[step] }); continue; }
    if (row) { real.shift(); if (row[1] > step) { step = row[1]; since = row[0]; road.push({ step, on: since, says: row[2] }); } else if (row[1] === step) road.push({ step, on: row[0], says: row[2], more: true }); continue; }
    if (!alone) break;
    step = next; since = alone; road.push({ step, on: since, says: SAYS[step] });
  }
  if (roads.size > 4000) roads.clear();
  roads.set(key, road);
  return road;
};
// How far a country has come on a day: { step, says, since }, and `next`, the day of its next step as things stand.
export const programmeOf = (world, country, date) => {
  const road = roadOf(world, country), done = road.filter((one) => one.on <= date), last = done.at(-1), first = last && done.find((one) => one.step === last.step), next = road.find((one) => one.on > date && one.step > (last?.step || 0));
  return { step: last?.step || 0, says: last?.says || SAYS[0], since: first?.on || "", ...(next ? { next: { step: next.step, on: next.on } } : {}) };
};
// Who has people living on a world of their own programme's, and since when, the first there first: [{ country, on, name }].
const LIVES = Object.freeze({ moon: [5, "base"], mars: [6, "camp"] });
export const programmeBases = (world, place, date) => {
  const [step, what] = isGone(world, place, date) ? [] : LIVES[place] || [];
  return !step ? [] : programmesOn(world, date).filter((one) => one.step >= step && !bookOf(world, one.country)).map(({ country }) => ({ country, on: roadOf(world, country).find((one) => one.step >= step).on, name: `${what === "base" ? "Moon base" : "Mars camp"} of ${withThe(country)}` })).sort((a, b) => a.on.localeCompare(b.on) || a.country.localeCompare(b.country));
};
// Everybody with something up there, the furthest first; those he has given something among them.
export const programmesOn = (world, date) => {
  const names = new Map([...OWN.values()].map(({ country }) => [fold(country), country]));
  for (const { country } of [...countriesOf(world).given, ...countriesOf(world).deals]) if (!names.has(fold(country))) names.set(fold(country), country);
  if (date >= "1991-12-26") names.delete("soviet union"); else names.delete("russia");
  return [...names.values()].map((country) => ({ country, programme: PROGRAMME_COUNTRIES.includes(country), ...programmeOf(world, country, date) })).filter((one) => one.step > 0).sort((a, b) => b.step - a.step || Number(b.programme) - Number(a.programme) || (a.programme ? PROGRAMME_COUNTRIES.indexOf(a.country) - PROGRAMME_COUNTRIES.indexOf(b.country) : a.country.localeCompare(b.country)));
};

// --- What he gives them ---------------------------------------------------------------------------------------------------------------------------
export const withGiven = (world, country, name, when) => {
  const tech = techNamed(name);
  if (!tech || !knows(world, tech.name, when.date)) return { world, problem: "You have to find it yourself first." };
  if (tech.step) return { world, problem: "A step can't be given: give what the line has found." };
  if (!country) return { world, problem: "Choose a country." };
  if (countriesOf(world).given.some((one) => same(one.country, country) && one.name === tech.name && !one.till)) return { world, problem: `${country} has ${tech.name} already.` };
  return { world: put(world, ({ given }) => ({ given: [...given, { country, name: tech.name, on: when.date }] })) };
};
// He stops helping them with it. What they have done by it stays done.
export const withoutGiven = (world, country, name, when) => ({ world: put(world, ({ given }) => ({ given: given.flatMap((one) => (same(one.country, country) && one.name === name && !one.till ? (one.on === when.date ? [] : [{ ...one, till: when.date }]) : [one])) })) });
const WORKS_AS = Object.freeze({ Medicine: "body", "Food and land": "body" });
// What they have of his on a day: [{ country, name, date, tier, works }], for what a shared technology does (techAtWork.js).
export const givenInSpace = (world, date = "") => (world?.hisSpace?.age?.countries ? countriesOf(world).given.filter((one) => stands(one, date)).map(({ country, name, on }) => ({ country, name, date: on, tier: techNamed(name).level, works: WORKS_AS[techNamed(name).line] || "craft" })) : []);

// --- What they ask of him ---------------------------------------------------------------------------------------------------------------------------
// (Gates come with the stars, and join this list with the job that builds them.)
// `month`: pounds a month, when they pay. `needs`: how much they come to need him for it, of a hundred (grip.js). `can`: whether he has it to give.
// `sale`: sold by sales.js, which has its own record, price and buttons (`withAskAnswered`, asks.js). No deal here is ever one of those.
const kind = (label, asks, need, month, needs, can) => Object.freeze({ label, asks, need, month, needs, can });
// (Where people of his live: a base, one that has grown into a colony, or a colony that was one from the start.)
const settled = (world, date) => normalizeSpace(world?.hisSpace).bases.find((one) => { const now = baseOn(one, date); return now && now.people > 0; }) || list(ageOf(world).colonies).find((one) => day(one?.since) && one.since <= date && one.people > 0) || null;
const has = (...names) => (world, date) => names.every((name) => knows(world, name, date));
export const KINDS = Object.freeze({
  ride: kind("Places on your rockets", "wants its people carried into orbit on your rockets", "rides", 4e6, 3, has("Rocketry", "Life Support")),
  power: Object.freeze({ ...kind(SALES.power.label, "wants a power station of yours over it, sending down power from the Sun", "power", 0, 0, has(SALES.power.tech)), sale: true }),
  metal: Object.freeze({ ...kind(SALES.metal.label, "wants the metal your Freighters bring from the asteroids", "metal", 0, 0, (world, date) => metalFreighters(world, date) > 0), sale: true }),
  seat: kind("Room at your base", "wants a few of its people to live at your base", "place at your base", 9e6, 3, (world, date) => Boolean(settled(world, date))),
});
export const KIND_KEYS = Object.freeze(Object.keys(KINDS));
const OPEN_MOST = 2, AGAIN = 3 * 365, HALF_WORTH = 1.5;
export const dealsOf = (world, country = "", date = "") => countriesOf(world).deals.filter((one) => (!country || same(one.country, country)) && stands(one, date, "since"));
export const asksOf = (world) => countriesOf(world).asks;
// What one says: "Japan wants its power sent down from the Sun by you, and pays for the station".
export const askSaid = (one) => `${theCountry(one.country)} ${KINDS[one.kind].asks}`;
// Who might ask for what on a day: those with a programme of their own, and those he has helped.
// (Never the country that is played: it asks nothing of itself.)
const askers = (world, date, player) => {
  const { given, deals, asks, no } = countriesOf(world), { sells } = ageOf(world), names = new Set([...PROGRAMME_COUNTRIES.filter((name) => name !== "Soviet Union"), ...given.map((one) => one.country)]);
  return KIND_KEYS.filter((key) => KINDS[key].can(world, date)).flatMap((key) => [...names].filter((country) => {
    if (same(country, player) || fold(world?.polityOverrides?.[country]?.status) === "dissolved" || deals.some((one) => same(one.country, country) && one.kind === key) || sells.some((one) => one.what === key && here(one, country)) || asks.some((one) => same(one.country, country)) || no.some((one) => same(one.country, country) && one.kind === key && diffGameDays(one.on, date) < AGAIN)) return false;
    const { step } = programmeOf(world, country, date);
    // (Who can go by itself doesn't ask for a ride; who has nothing up there yet doesn't ask for more than one.)
    return key === "ride" ? step < 3 : step > 0;
  }).map((country) => ({ country, kind: key })));
};
// The next day somebody may ask: the twelfth of every third month, where he has not two things waiting for him already.
const nextAsking = (from) => { const [year, month] = from.split("-").map(Number); for (let ahead = 0; ahead < 5; ahead += 1) { const at = month + ahead, on = `${String(year + Math.floor((at - 1) / 12)).padStart(4, "0")}-${String(((at - 1) % 12) + 1).padStart(2, "0")}-12`; if (at % 3 === 0 && on > from) return on; } return ""; };
const asked = (world, date, player) => {
  const { asks } = countriesOf(world), all = asks.length < OPEN_MOST ? askers(world, date, player) : [];
  if (!all.length) return null;
  // (The kind he has been asked for least first, so that every one comes up; then one country of those, always the same for a day.)
  const { deals, no } = countriesOf(world), { sells } = ageOf(world), times = (key) => [...asks, ...deals, ...no].filter((one) => one.kind === key).length + sells.filter((one) => one.what === key).length, least = Math.min(...all.map((one) => times(one.kind)));
  const one = all.filter((each) => times(each.kind) === least).sort((a, b) => hash(`${date} ${a.country} ${a.kind}`) - hash(`${date} ${b.country} ${b.kind}`))[0], base = one.kind === "seat" ? settled(world, date)?.id : "";
  return { id: `ask:${date}:${one.kind}:${one.country}`, ...one, on: date, ...(base ? { base } : {}) };
};
// (`when.self`: it is what he always answers, always.js, and so not one of the two he is asked in a month.)
// His answer: "sell", "give" (for nothing: they need him half as much again for it) or "no".
export const withAnswer = (world, id, answer, when) => {
  const one = asksOf(world).find((each) => each.id === id);
  if (!one) return { world, problem: "That has been answered already." };
  const rest = (asks) => asks.filter((each) => each.id !== id), { on: _on, ...what } = one;
  if (answer !== "no" && KINDS[one.kind].sale) return { world, problem: "That is sold from the page of what countries buy." };
  if (answer === "no") return { world: put(world, ({ asks, no }) => ({ asks: rest(asks), no: [...no.filter((each) => !(same(each.country, one.country) && each.kind === one.kind)), { country: one.country, kind: one.kind, on: when.date }] })) };
  return { world: put(world, ({ asks, deals }) => ({ asks: rest(asks), deals: [...deals, { ...what, id: `deal:${id.slice(4)}`, since: when.date, ...(answer === "give" ? { free: true } : {}), ...(when.self ? { self: true } : {}) }] })) };
};
// All a country has from him by these, ended: what he said he would do (standoff.js).
export const withDealsCut = (world, country, date) => dealsOf(world, country, date).reduce((next, one) => withDealEnded(next, one.id, { date }).world, world);
// One that has been met another way: it waits no more.
export const withoutAsk = (world, id) => ({ world: put(world, ({ asks }) => ({ asks: asks.filter((one) => one.id !== id) })) });
export const withDealEnded = (world, id, when) => ({ world: put(world, ({ deals }) => ({ deals: deals.map((one) => (one.id === id && !one.till ? { ...one, till: when.date } : one)) })) });
// What a country needs him for up there: [{ what, worth }], as grip.js counts the rest.
export const spaceNeeds = (world, country, date = "") => (world?.hisSpace?.age?.countries ? dealsOf(world, country, date).map((one) => ({ what: one.kind === "seat" ? "Their people live at your base" : one.kind === "ride" ? "Their people go up on your rockets" : `They depend on your ${KINDS[one.kind].need} from space`, worth: Math.round(KINDS[one.kind].needs * (one.free ? HALF_WORTH : 1)) })).sort((a, b) => b.worth - a.worth) : []);
// For the count of what waits for him (waiting.js): what is open and not left for long (waits.js), and what he was asked in the last thirty days.
export const spaceWaiting = (world, { date = "" } = {}) => (world?.hisSpace?.age?.countries ? countriesOf(world).asks.filter((one) => countsNow(one.on, date)).map((one) => ({ id: one.id, what: askSaid(one) })) : []).concat(world?.hisSpace?.age?.countries && date ? countriesOf(world).deals.filter((one) => { if (one.self) return false; const gone = diffGameDays(one.since, date); return gone >= 0 && gone < 30; }).map((one) => ({ id: `ask:${one.id.slice(5)}`, what: askSaid(one) })) : []);

// --- The part (parts.js) -----------------------------------------------------------------------------------------------------------------------------
// What is news: people going up, or further, from a country with a programme; and any step of one he has helped.
const newsOf = (world) => [...new Set([...PROGRAMME_COUNTRIES.filter((name) => name !== "Soviet Union"), ...countriesOf(world).given.map((one) => one.country)])];
const news = keptBy("countries' steps", (world) => [ageOf(world).countries, world?.spaceOwners, ...byFinds(world, "9999-12-31")], (world) => newsOf(world).flatMap((country) => roadOf(world, country).filter((one) => !one.more && (one.step > 2 || giftsTo(world, country).length)).map((one) => ({ country, ...one }))).sort((a, b) => a.on.localeCompare(b.on) || a.country.localeCompare(b.country)));
const stepsIn = (world, from, to) => news(world, "").filter((one) => one.on > from && one.on <= to);
const FAR = "9999-12-31";
export const countriesPart = {
  key: "countries",
  begin: (world) => ({ world }),
  nextDay: (age, from, { world }) => {
    const now = { ...world, hisSpace: { ...world.hisSpace, age } }, step = stepsIn(now, from, FAR)[0]?.on || "", ask = KIND_KEYS.some((key) => KINDS[key].can(now, FAR)) ? nextAsking(from) : "";
    return step && ask ? (step < ask ? step : ask) : step || ask;
  },
  onDay: (world, date, { from, room, player }) => {
    const happened = stepsIn(world, from, date).filter((one) => one.step < 5 || !bookOf(world, one.country)).map(({ country, step, on }) => ({ on, what: "country", id: country, step, says: `${theCountry(country)} ${NEWS[step]}` })), asking = nextAsking(addGameDays(date, -1)) === date;
    // (What he never answered is asked no more after a year.)
    const fresh = asking && asksOf(world).some((each) => diffGameDays(each.on, date) >= WAITS) ? put(world, ({ asks }) => ({ asks: asks.filter((each) => diffGameDays(each.on, date) < WAITS) })) : world;
    const one = asking && room?.(fresh) > 0 ? asked(fresh, date, player) : null;
    let next = one ? put(fresh, ({ asks }) => ({ asks: [...asks, one] })) : fresh;
    if (one) happened.push({ on: date, what: "ask", id: one.id, says: askSaid(one) });
    if (happened.length) next = withAge(next, (age) => told(age, ...happened));
    return { world: next, happened };
  },
  month: (world, date) => (world?.hisSpace?.age?.countries ? dealsOf(world, "", date).filter((one) => !one.free).map((one) => ({ key: `deal:${one.kind}`, name: `${one.country}: ${KINDS[one.kind].label.toLowerCase()}`, amount: KINDS[one.kind].month, home: true })) : []),
  moved: (was, now) => {
    const before = countriesIn(was), after = countriesIn(now), rows = [], key = (one) => `${one.country}:${one.name || one.kind}:${one.on || one.since}`, had = (all) => new Map(all.map((one) => [key(one), one]));
    const given = had(before.given), deals = had(before.deals), no = had(before.no);
    for (const one of after.given) if (!given.has(key(one))) rows.push(`${one.name} given to ${withThe(one.country)}`); else if (one.till && !given.get(key(one)).till) rows.push(`${one.name}: ${withThe(one.country)} has no more help with it`);
    for (const one of before.given) if (!had(after.given).has(key(one))) rows.push(`${one.name} not given to ${withThe(one.country)} after all`);
    for (const one of after.deals) if (!deals.has(key(one))) rows.push(`${one.country}: ${KINDS[one.kind].label.toLowerCase()}, ${one.free ? "for nothing" : "for money"}`); else if (one.till && !deals.get(key(one)).till) rows.push(`${one.country}: no more ${KINDS[one.kind].label.toLowerCase()}`);
    for (const one of after.no) if (!no.has(key(one))) rows.push(`${one.country}: no to ${KINDS[one.kind].label.toLowerCase()}`);
    return rows;
  },
};
