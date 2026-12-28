/*! Open Historia — who holds what up there, and what that makes of it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `age.factions`, as it is kept (factions.js has how they come about, what they want and how they go):
//
//   id, kind    "company" | "countries" | "city" | "stars" | "governor" | "person"
//   who         of "person": the id of whoever they followed (named.js), and `name` that one's name
//   post        the sector whose governor they stand behind ("r12", governed.js), and `name` whoever that was
//   name        of a company or a group of countries; people are called by where they live, whatever that is called today
//   since, of   the day it began, and what is theirs: places of a company, countries, a colony's id, or regions ("r12") and colonies
//   mood        0 to 100, whole
//   has, no     what they have had of him: [keys]; what he refused: [{ what, on }], a row for each kind of thing
//   wants, on   what they ask for now, and since when          asked   the day of their last wish
//   line, loads the goods they ask for, where that is what they want (lines.js)      fed     the day they last had goods of him
//   strike, struck      the day a strike ends; the day the last one began
//   goes, left  the day they say they will go; the day they went
//   gift, saw   the days of his last present and of his last visit
//
// By itself, because colonies and regions ask it what they bring, and are asked themselves by factions.js. It asks no file that asks it back. Pure.
import { isGameDate } from "../../gameDates.js";
import { FACTION_DIALS as DIAL } from "./dials.js";
import { ageOf } from "./record.js";
import { hearsHim } from "./workDone.js";

const list = (value) => (Array.isArray(value) ? value : []), day = (value) => (isGameDate(value) ? value : ""), NONE = Object.freeze([]);
export const FACTION_KINDS = Object.freeze(["company", "countries", "city", "stars", "governor", "person"]);

// --- What they ask for ---------------------------------------------------------------------------------------------------------------------
// `asks`: after "The people of Ares". `thing`: by itself. `cut`: the part of what they bring him that stays with them for it. `more`, `grows`: how much more
// they bring, and how much faster a colony of theirs grows. `months`: it has to be built, for so many months of what they bring. In the order they ask.
// `goods`: loads of one of the four lines, the one named here or whatever they go shortest of ("short"). They come to want it again and again.
const want = (thing, asks, does = {}) => Object.freeze({ thing, asks, cut: 0, more: 0, grows: 0, months: 0, goods: "", ...does });
export const WANTS = Object.freeze({
  company: Object.freeze({
    goods: want("goods", "", { goods: "ships" }),
    prices: want("lower prices", "want to pay less for every flight", { cut: 0.2 }),
    dock: want("a dock of their own", "want a dock of their own", { months: 10, more: 0.3 }),
    name: want("their name on your rockets", "want their name on your rockets"),
    go: want("a business of their own", "want to go their own way", { cut: 0.4 }),
  }),
  countries: Object.freeze({
    goods: want("goods", "", { goods: "building" }),
    land: want("ground of their own beside yours", "want ground of their own beside yours", { months: 8, more: 0.2 }),
    say: want("a say in the rules out there", "want a say in the rules out there"),
    rides: want("cheaper places on your rockets", "want cheaper places on your rockets", { cut: 0.2 }),
    go: want("a programme without you", "want to go on without you", { cut: 0.4 }),
  }),
  city: Object.freeze({
    goods: want("goods", "", { goods: "short" }),
    council: want("a council of their own", "want a council of their own", { cut: 0.05, grows: 0.1 }),
    trade: want("ships of their own to trade with", "want ships of their own to trade with", { months: 10, more: 0.2 }),
    taxes: want("taxes of their own", "want to set their own taxes", { cut: 0.2, grows: 0.25 }),
    go: want("their own rule", "want to rule themselves", { cut: 0.5 }),
  }),
  stars: Object.freeze({
    goods: want("goods", "", { goods: "short" }),
    earth: want("a journey to the Earth", "want to see the Earth, which none of them ever has", { months: 6, more: 0.1 }),
    laws: want("laws of their own", "want laws of their own"),
    alone: want("to be left alone", "want to be left alone", { cut: 0.15 }),
    lead: want("a leader from among them", "want to be led by one of their own", { cut: 0.1 }),
    go: want("their own rule", "want to rule themselves", { cut: 0.5 }),
  }),
  governor: Object.freeze({
    goods: want("goods", "", { goods: "short" }),
    seat: want("a seat beside you", "want a seat beside you when you decide about them"),
    yard: want("shipyards of their own", "want shipyards of their own", { months: 8, more: 0.1 }),
    go: want("their own rule", "want to rule themselves", { cut: 0.5 }),
  }),
  // (Those who left with somebody, stands.js: they are only ever gone, and are his again or not.)
  person: Object.freeze({ go: want("their own rule", "want to rule themselves", { cut: 0.5 }) }),
});

// --- As it is read --------------------------------------------------------------------------------------------------------------------------
const read = new WeakMap(), rows = new WeakMap();
const rowOf = (raw) => {
  if (read.has(raw)) return read.get(raw);
  const kinds = WANTS[raw.kind], made = { ...raw, name: String(raw.name || ""), ...(raw.kind === "governor" ? { post: String(raw.post || "") } : {}), of: list(raw.of).filter((one) => typeof one === "string" && one), mood: Math.max(0, Math.min(100, Math.round(Number(raw.mood)) || 0)), has: list(raw.has).filter((key) => kinds[key] && !kinds[key].goods), no: list(raw.no).filter((one) => kinds[one?.what] && day(one.on)), wants: kinds[raw.wants] ? raw.wants : "", on: day(raw.on), asked: day(raw.asked), strike: day(raw.strike), struck: day(raw.struck), goes: day(raw.goes), left: day(raw.left), gift: day(raw.gift), saw: day(raw.saw), fed: day(raw.fed), line: String(raw.line || ""), loads: Math.max(0, Math.round(Number(raw.loads)) || 0) };
  read.set(raw, made); return made;
};
export const factionsIn = (age) => { const raw = age?.factions; if (!Array.isArray(raw) || !raw.length) return NONE; if (!rows.has(raw)) rows.set(raw, raw.filter((one) => FACTION_KINDS.includes(one?.kind) && day(one.since)).map(rowOf)); return rows.get(raw); };
export const factionsOf = (world) => factionsIn(ageOf(world));
export const factionBy = (world, id) => factionsOf(world).find((one) => one.id === id) || null;
// (A row keeps nothing that says nothing.)
export const tidyFaction = (one) => Object.fromEntries(Object.entries(one).filter(([key, value]) => key === "mood" || (value !== "" && value !== null && value !== undefined && !(Array.isArray(value) && !value.length))));

// --- Whose a colony or a region is ------------------------------------------------------------------------------------------------------------
const holders = new WeakMap(), PEOPLE = new Set(["city", "stars", "governor", "person"]);
export const PEOPLE_KINDS = PEOPLE;
const holdersOf = (world) => { const all = factionsOf(world); if (!holders.has(all)) holders.set(all, new Map(all.filter(({ kind }) => PEOPLE.has(kind)).flatMap((one) => one.of.map((key) => [key, one])))); return holders.get(all); };
// The people whose colony ("colony-3") or region ("r12") it is, or null.
export const factionAt = (world, key) => (factionsOf(world).length ? holdersOf(world).get(key) || null : null);
// The same where they have left him: it is theirs alone.
export const leftWith = (world, key) => { const one = factionAt(world, key); return one?.left ? one : null; };
// Why he can't build there, or choose who runs it: "" where he can.
export const heldBack = (world, key) => (leftWith(world, key) ? "They rule themselves now. Win them back first." : "");

const sumOf = (one, what) => one.has.reduce((sum, key) => sum + WANTS[one.kind][key][what], 0);
// What they bring against what it would be without them, 1 for the same; and how much faster a colony of theirs grows.
export const shareOfAll = (one) => one.has.reduce((all, key) => all * (1 - WANTS[one.kind][key].cut), 1) * (1 + sumOf(one, "more")) * (one.mood >= DIAL.happy ? 1 + DIAL.more : 1);
export const onStrike = (one, date) => Boolean(one.strike) && one.strike > date;
export const bringsNow = (one, date) => (one.left ? DIAL.left : onStrike(one, date) ? 0 : shareOfAll(one));
export const growsNow = (one) => 1 + sumOf(one, "grows") + (!one.left && one.mood >= DIAL.happy ? DIAL.more : 0);
// (Whoever is in reach of the Voice goes on working: works.js.)
export const bringsAt = (world, key, date) => { const one = factionAt(world, key); return one ? (!one.left && onStrike(one, date) && hearsHim(world, key, date) ? shareOfAll(one) : bringsNow(one, date)) : 1; };
export const growsAt = (world, key) => { const one = factionAt(world, key); return one ? growsNow(one) : 1; };
// How much of what a colony has to spare still goes to the others: all of it, none while they stop work, and a part of it as trade once they have left.
export const sendsAt = (world, key, date) => { const one = factionAt(world, key); return !one ? 1 : one.left ? DIAL.left : onStrike(one, date) && !hearsHim(world, key, date) ? 0 : 1; };
