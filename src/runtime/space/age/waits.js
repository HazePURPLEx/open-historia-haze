/*! Open Historia — what up there waits for him to decide © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `age.choices`, as it is kept (choices.js has what each is and what comes of it):
//
//   open    [{ id, kind, on, about, name, finds }]     waits for him: "sea" (about: a world), "runner" (a world), "dig" (a base or a colony), "wish" (a world, with `what`: governors.js),
//                                                        "rich" (a colony, and `other`, who wants the same: surprises.js),
//                                                      "faction" (people up there, theirs.js: `want`, `says`). `stops`: a skip of space alone stops for it
//                                                      "ship" (the white ship that watches: meetings.js)
//                                                      "leader" (a fleet nobody leads), "person" (an admiral or a governor, with `want` and `says`: names.js)
//                                                      "stands" (somebody wants his job, with `says`; `stops` as well: stands.js)
//                                                      "raid" (a star that pirates are making for, with `band`, `by` and `where`; `stops` as well: bands.js)
//   done    [{ id, on }]                               what he has decided, so that it isn't asked again (`self`: decided for him, by what he always answers or by a governor on Automatic; `yes`: a wish he said yes to)
//   later   [{ on, about, name, find }]                the find he left for later, and the day it is dug
//   dug     the day two finds were last made
//
// By itself, because the count of what waits (waiting.js) is asked for by files these days are made of. Pure.
import { diffGameDays, isGameDate } from "../../gameDates.js";
import { countsNow } from "./countsNow.js";
import { governedIn } from "./governed.js";
import { ageOf, withAge } from "./record.js";

const list = (value) => (Array.isArray(value) ? value : []);
export const CHOICE_KINDS = Object.freeze(["sea", "runner", "dig", "wish", "rich", "faction", "ship", "leader", "person", "stands", "raid"]);
const DONE_MOST = 200, NONE = Object.freeze({ open: [], done: [], later: [], dug: "" }), read = new WeakMap();
export const choicesIn = (age) => {
  const raw = age?.choices; if (!raw || typeof raw !== "object") return NONE;
  if (!read.has(raw)) read.set(raw, { open: list(raw.open).filter((one) => one?.id && one.about && CHOICE_KINDS.includes(one.kind) && isGameDate(one.on)), done: list(raw.done).filter((one) => one?.id && isGameDate(one.on)), later: list(raw.later).filter((one) => one?.about && one.find && isGameDate(one.on)), dug: isGameDate(raw.dug) ? raw.dug : "" });
  const asks = (one) => list(age.factions).some(({ id, wants }) => id === one.about && wants === one.want);
  // (A sea he has named on its own page, a colony somebody runs by now, or a find where one of the two colonies is gone, waits for nothing.)
  const kept = read.get(raw), lives = (id) => list(age.colonies).some((one) => one?.id === id), waits = (one) => (one.kind === "faction" ? asks(one) : one.kind === "rich" ? lives(one.about) && lives(one.other?.id) : one.kind === "leader" ? list(age.fleets).some(({ id, lead }) => id === one.about && !lead) : one.kind === "stands" ? age.stands?.id === one.about : one.kind === "raid" ? Boolean(age[one.band]?.meet) && !age[one.band].meet.sure && age[one.band].meet.by === one.by : one.kind === "person" ? list(age.names).some(({ id, left }) => id === one.about && !left) : stillOpen(one)), stillOpen = ({ kind, about }) => (kind === "sea" ? !age.worlds?.[about]?.named?.sea : kind !== "runner" || !governedIn(age, about));
  return kept.open.every(waits) ? kept : { ...kept, open: kept.open.filter(waits) };
};
export const choicesOf = (world) => choicesIn(ageOf(world));
export const withChoices = (world, change) => withAge(world, (age) => {
  const now = choicesIn(age), next = { ...now, ...change(now) }, kept = Object.fromEntries(Object.entries({ ...next, done: next.done.slice(-DONE_MOST) }).filter(([, value]) => value.length));
  return { choices: Object.keys(kept).length ? kept : null };
});
// What one says, in a line: "The first sea on Mars wants a name".
export const choiceSaid = (one) => ({ sea: `The first sea on ${one.name} wants a name`, runner: `${one.name} has grown up, and asks who will govern it`, wish: one.says || "A governor of yours asks you for something", dig: `Two finds were made at ${one.name}, and you choose which is dug first`, rich: `People of ${one.other?.name} found something precious at ${one.name}, and both want it`, ship: "A white ship stands at the edge of the solar system, and doesn't answer", faction: one.says, person: one.says, stands: one.says, raid: one.says, leader: `${one.name} needs somebody to lead it` })[one.kind];
// For the count of two a month (waiting.js): what is open and not left for long, and what he was asked in the last thirty days.
export const choicesWaiting = (world, { date = "" } = {}) => {
  if (!world?.hisSpace?.age?.choices) return [];
  const { open, done } = choicesOf(world), lately = (one) => { const gone = date ? diffGameDays(one.asked || one.on, date) : null; return gone !== null && gone >= 0 && gone < 30; };
  return [...open.filter((one) => countsNow(one.on, date)).map((one) => ({ id: one.id, what: choiceSaid(one) })), ...done.filter((one) => !one.self && lately(one)).map((one) => ({ id: one.id, what: "Decided this month" }))];
};

// The one day of each month on which news comes down from where people of his live, and on which he may be asked something: the fourteenth, so that no
// month of his is without it (what a country asks comes on the twelfth, programmes.js).
const hash = (text) => { let sum = 2166136261; for (const letter of text) sum = Math.imul(sum ^ letter.codePointAt(0), 16777619); return (sum ^ (sum >>> 13)) >>> 0; };
export const pickOf = (text, many) => hash(text) % many;
const inMonth = (month) => `${month}-14`;
const after = (month) => { const [year, one] = month.split("-").map(Number); return `${String(one === 12 ? year + 1 : year).padStart(4, "0")}-${String((one % 12) + 1).padStart(2, "0")}`; };
export const isNewsDay = (day) => inMonth(day.slice(0, 7)) === day;
export const nextNewsDay = (from) => { const month = from.slice(0, 7), on = inMonth(month); return on > from ? on : inMonth(after(month)); };
