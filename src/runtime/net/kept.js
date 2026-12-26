/*! Open Historia — what he has on the Net, as it is kept © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Servers and an AI network" that get him into a country's six systems (HazePURPLEx, 2026-12-26; docs/integration/the-net/plan.md).
// `world.net` is there only once he has done something on the Net:
//
//   sites      his data centres, the oldest first: [{ id, name, town, country, lng, lat, since }]
//   ais        the ids of his AIs (ais.js) that are on it. They keep their other jobs
//   keeperOff  true once he has taken JAX off it, who is on it from the start (net/ais.js); else it isn't there
//   countries  [{ name, held: { <system>: "" | "control" | "siphon" | "chaos" }, coming: [{ system, from, done }], notice, caught }]
//                name     as it was when he first went in: who that is now is asked each time (countryNow.js)
//                coming   a break-in on its way, and the day it is done, which was fixed when he pressed
//                at       { <system>: [names] }: what one he uses is pointed at, by name (a person whose account is frozen, a city left dark), for a
//                         use that is pointed at something. A system with nothing there isn't in it, and `at` isn't there where none is
//                caught   null, or { system, since, on, how }: they have been after him since then, and on that day take that system back
//                         how   "" he has not answered   "hold" servers keep them out   "quiet" nothing of his runs there
//                claimed  true once he has said that what is done there is his, for as long as he holds anything there; else it isn't there
//                secrets  { days, used, over: [names] }: the days his cameras and phones there have been siphoned, added up, how many secrets of them he has
//                         used or sold, and whom he used one on (secrets.js). Not there where he has listened to nobody
//   on         the day all of it stands at
//   orders     only while a skip is worked out: what his Actions do on the Net, each on its day (byChat.js), which program.js netOn carries out
//              [{ date, do, country, systems, at, claimed, unseen }]
//
// Everything after `on` is worked out from it (program.js netOn), so one long skip and many short ones come to the same, and a record an
// undo has put back, which stands at an earlier day, catches up by itself. What the AI is told of it is forAi.js. Pure.
import { diffGameDays, formatGameDateReadable, isGameDate } from "../gameDates.js";
import { DATA_CENTRE, MONTH, NOTICE, SECRETS, SYSTEMS, USES } from "./numbers.js";

const list = (value) => (Array.isArray(value) ? value : []);
const record = (value) => (value && typeof value === "object" && !Array.isArray(value) ? value : {});
export const clean = (value, most = 80) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
export const fold = (value) => clean(value, 200).toLowerCase();
const day = (value) => (isGameDate(value) ? value : "");
const unique = (rows, idOf) => { const seen = new Set(); return rows.filter((one) => one && !seen.has(idOf(one)) && seen.add(idOf(one))); };

const degrees = (value, most) => { const number = value === null || value === "" ? NaN : Number(value); return Number.isFinite(number) && Math.abs(number) <= most ? Math.round(number * 1e4) / 1e4 : null; };
const siteOf = (raw) => {
  const id = clean(raw?.id), since = day(raw?.since), lng = degrees(raw?.lng, 180), lat = degrees(raw?.lat, 90);
  return id && since && lng !== null && lat !== null ? { id, name: clean(raw.name), town: clean(raw.town), country: clean(raw.country), lng, lat, since } : null;
};
const comingOf = (raw) => (SYSTEMS.includes(raw?.system) && day(raw.from) && day(raw.done) ? { system: raw.system, from: raw.from, done: raw.done } : null);
// What each of its systems that is in use is pointed at. (`held` as it is by now: one that is no longer used is pointed at nothing.)
export const pointed = (at, held) => {
  const kept = Object.fromEntries(SYSTEMS.map((system) => [system, held[system] ? unique(list(record(at)[system]).map((one) => clean(one)).filter(Boolean), fold) : []]).filter(([, names]) => names.length));
  return Object.keys(kept).length ? { at: kept } : {};
};
const caughtOf = (raw) => (SYSTEMS.includes(raw?.system) && day(raw.on) ? { system: raw.system, since: day(raw.since) || raw.on, on: raw.on, how: ["hold", "quiet"].includes(raw.how) ? raw.how : "" } : null);
const wholeOf = (value) => Math.max(0, Math.floor(Number(value) || 0));
const secretsOf = (raw) => { const days = wholeOf(raw?.days), over = unique(list(raw?.over).map((one) => clean(one)).filter(Boolean), fold); return days ? { secrets: { days, used: wholeOf(raw.used), ...(over.length ? { over } : {}) } } : {}; };
// How many he has of a country and hasn't used.
export const secretsIn = (one) => (one?.secrets ? Math.max(0, Math.floor((one.secrets.days * SECRETS.aMonth) / MONTH) - one.secrets.used) : 0);
const countryOf = (raw) => {
  const name = clean(raw?.name), kept = record(raw?.held);
  if (!name) return null;
  const held = Object.fromEntries(SYSTEMS.filter((system) => Object.hasOwn(kept, system)).map((system) => [system, USES.includes(kept[system]) ? kept[system] : ""]));
  const coming = unique(list(raw.coming).map(comingOf).filter((one) => one && !Object.hasOwn(held, one.system)), (one) => one.system);
  // (Notice as it is, parts and all: rounded here, a skip cut in two would come to something else.)
  return { name, held, coming, notice: Math.max(0, Math.min(NOTICE.most, Number(raw.notice) || 0)), ...pointed(raw.at, held), ...(raw.claimed === true && Object.keys(held).length ? { claimed: true } : {}), ...secretsOf(raw.secrets), caught: caughtOf(raw.caught) };
};
// Whether there is anything to keep of a country.
export const going = (one) => Object.keys(one.held).length > 0 || one.coming.length > 0 || one.notice > 0 || Boolean(one.caught) || Boolean(one.secrets);

const orderOf = (raw) => (day(raw?.date) && clean(raw.country) && clean(raw.do) ? { date: raw.date, do: clean(raw.do), country: clean(raw.country), systems: SYSTEMS.filter((system) => list(raw.systems).includes(system)), at: Array.isArray(raw.at) ? raw.at.map((one) => clean(one)).filter(Boolean) : null, claimed: raw.claimed === true, unseen: raw.unseen === true } : null);
const ordersOf = (raw) => { const orders = list(raw).map(orderOf).filter(Boolean); return orders.length ? { orders } : {}; };
// A world whose skip has his Actions in it, for all that goes by the Net's days (works.js netSteps, program.js settleNet).
export const withNetOrders = (world, orders, from) => (list(orders).length ? { ...world, net: { ...normalizeNet(world?.net), on: normalizeNet(world?.net).on || from, orders } } : world);

const seen = new WeakMap();
export const normalizeNet = (raw) => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { sites: [], ais: [], countries: [], on: "" };
  if (!seen.has(raw)) seen.set(raw, { sites: unique(list(raw.sites).map(siteOf), (one) => one.id), ais: [...new Set(list(raw.ais).map((id) => clean(id)).filter(Boolean))], ...(raw.keeperOff === true ? { keeperOff: true } : {}), countries: unique(list(raw.countries).map(countryOf), (one) => fold(one.name)).filter(going), on: day(raw.on), ...ordersOf(raw.orders) });
  return seen.get(raw);
};
export const hasNet = (world) => { const { sites, ais, keeperOff, countries, orders } = normalizeNet(world?.net); return Boolean(sites.length || ais.length || keeperOff || countries.length || orders); };
// What his data centres are worth, which is what they cost: a part of what he is worth in all ("yes", HazePURPLEx, 2026-12-26 20:08).
export const centresWorth = (world) => normalizeNet(world?.net).sites.length * DATA_CENTRE.price;
// An undo's: as it was, and no record at all where there was none before.
export const netBack = (was) => { const net = normalizeNet(was); return hasNet({ net }) ? net : undefined; };
// What a change to the records is told by: all but the day it stands at, which every skip moves.
export const netSaid = (raw) => { const { on: _on, orders: _orders, ...rest } = normalizeNet(raw); return rest; };

// --- As it is said, wherever it is said ------------------------------------------------------------------------------------------------
export const SYSTEM_NAMES = Object.freeze({ cameras: "Cameras", phones: "Phones", banks: "Banks", power: "Power", news: "News", military: "Military" });
export const and = (rows) => (rows.length > 1 ? `${rows.slice(0, -1).join(", ")} and ${rows.at(-1)}` : rows[0] || "");
// (The year only where it is another one.)
export const daySaid = (value, today) => formatGameDateReadable(value, value.slice(0, 4) === today.slice(0, 4) ? "D MMMM" : "D MMMM YYYY");
// How far along a break-in is on a day, 0 to 1.
export const shareOf = ({ from, done }, date) => Math.max(0, Math.min(1, (diffGameDays(from, date) || 0) / Math.max(1, diffGameDays(from, done))));

// What a press, a skip or an undo did, for the history of changes (recordChanges.js).
const USED = { "": "yours, and not in use", control: "under your control", siphon: "being siphoned", chaos: "in chaos" };
const systemSaid = (system) => (system === "news" || system === "military" ? `the ${system}` : system);
const some = (names) => and(names.length > 4 ? [...names.slice(0, 3), `${names.length - 3} more`] : names);
// (What one is pointed at now, in its own words where it has them.)
const POINTED = { banks: (names) => (names ? `${names} frozen` : "nobody frozen"), cameras: (names) => (names ? `blank in ${names}` : "blank in no city"), news: (names) => (names ? `now asking for: ${names}` : "now asking for nothing"), power: (names) => (names ? `no light in ${names}` : "light in every city") };
const pointedSaid = (system, names = []) => (POINTED[system] || ((said) => `now on ${said || "nothing"}`))(some(names));
const systemsSaid = (systems) => (systems.length === SYSTEMS.length ? "all six" : and(systems.map(systemSaid)));
export const netMoved = (before, after) => {
  const was = normalizeNet(before), now = normalizeNet(after), notes = [];
  const site = (one) => one.name || `A data centre in ${one.town || one.country}`;
  notes.push(...now.sites.filter((one) => !was.sites.some((old) => old.id === one.id)).map((one) => `${site(one)}: built`), ...was.sites.filter((one) => !now.sites.some((next) => next.id === one.id)).map((one) => `${site(one)}: gone`));
  // (By what came and went: how many are on it in all, JAX among them, isn't in the record.)
  const added = now.ais.filter((id) => !was.ais.includes(id)).length + (was.keeperOff && !now.keeperOff ? 1 : 0), gone = was.ais.filter((id) => !now.ais.includes(id)).length + (now.keeperOff && !was.keeperOff ? 1 : 0);
  if (added) notes.push(added === 1 ? "One of your AIs went on the Net" : `${added} of your AIs went on the Net`);
  if (gone) notes.push(gone === 1 ? "One of your AIs came off the Net" : `${gone} of your AIs came off the Net`);
  const none = { held: {}, coming: [], caught: null }, find = (net, name) => net.countries.find((one) => fold(one.name) === fold(name)) || none;
  for (const name of unique([...now.countries, ...was.countries].map((one) => one.name), fold)) {
    const old = find(was, name), next = find(now, name), say = (words) => notes.push(`${name}: ${words}`);
    // What the same thing happened to is said once: "breaking into all six, done on 4 January 2016".
    const alike = new Map(), tell = (system, wordsOf) => { const key = wordsOf("*"); if (alike.has(key)) alike.get(key).systems.push(system); else alike.set(key, { wordsOf, systems: [system] }); };
    for (const system of SYSTEMS) {
      const had = Object.hasOwn(old.held, system), has = Object.hasOwn(next.held, system), wasComing = old.coming.some((one) => one.system === system), comes = next.coming.find((one) => one.system === system);
      if (has && (!had || old.held[system] !== next.held[system])) tell(system, (what) => `${what}, ${USED[next.held[system]]}`);
      else if (had && !has) tell(system, (what) => `${what}, lost`);
      // (The same use, pointed at something else.)
      else if (has && String(old.at?.[system] || "") !== String(next.at?.[system] || "")) say(`${systemSaid(system)}, ${pointedSaid(system, next.at?.[system])}`);
      else if (comes && !wasComing) tell(system, (what) => `breaking into ${what}, done on ${formatGameDateReadable(comes.done, "D MMMM YYYY")}`);
      else if (wasComing && !comes && !has) tell(system, (what) => `the break-in on ${what} stopped`);
    }
    for (const { wordsOf, systems } of alike.values()) say(wordsOf(systemsSaid(systems)));
    if (next.claimed && !old.claimed) say("you said it was you");
    const more = secretsIn(next) - secretsIn(old), over = (next.secrets?.over || []).filter((who) => !(old.secrets?.over || []).includes(who));
    if (over.length) say(`a secret used on ${and(over)}`);
    else if ((next.secrets?.used || 0) > (old.secrets?.used || 0)) say("a secret sold");
    else if (more > 0) say(more === 1 ? "one more secret" : `${more} more secrets`);
    if (next.caught && !old.caught) say(`they caught you, and take ${systemSaid(next.caught.system)} back on ${formatGameDateReadable(next.caught.on, "D MMMM YYYY")}`);
    else if (next.caught && next.caught.how !== old.caught.how) say(next.caught.how === "hold" ? "your servers are holding them off" : next.caught.how === "quiet" ? "you went quiet" : "they are after you again");
    else if (old.caught && !next.caught) say("they are no longer after you");
  }
  return notes.length ? notes : ["Notice of you on the Net changed"];
};
