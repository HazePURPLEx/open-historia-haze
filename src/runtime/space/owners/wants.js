/*! Open Historia — what the Liss want of him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Liss want peace, and young peoples left in peace (rows.js). They never threaten: they ask, and remember the answer. One thing at a time, and nothing while none of it is so:
//
//   young     he trades with or helps a young people (age/young.js): they ask him to leave it alone for some years. His yes ends the trade or the help that day
//   peace     somebody comes for his land or his money (quarrels.js): they ask him to pay and not to fight. Once he has, they give him a part of it back
//
//   yes       they think better of him once it is done, and the seven Tidemothers vote (age/councilLiss.js). Enough of them, and he has a seat at their Long Table: ships of theirs beside his (seat.js)
//   no        (no answer by the day is this one) they think worse of him, and vote too. Too few who stand by him, and they shut their door for some years: no trade, no treaty, no seat
//   broken    he may do what he likes after a yes. Then they think much worse of him, the seat is gone, and they vote as after a no
//
// All of it on the first of a month but his own answers, so a year in one skip and in 365 is the same. Only in a game that began with rivals (begin.js), and only where the Liss are open (../madeSwitch.js).
// Every number is on the Rules & AI page (rules/numbers.js SPACE_LISS). Nothing here is told to the AI. Pure.
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { wholeSaid } from "../coins.js";
import { lissOpen } from "../madeSwitch.js";
import { withMoneyIn } from "../purse.js";
import { councilOn } from "../age/councilLiss.js";
import { hasMet, moodOf, otherBy, withMark, withOther } from "../age/others.js";
import { told, withAge, withAgeOn } from "../age/record.js";
import { withDeal, youngMet, youngOn } from "../age/young.js";
import { dayIn, monthsOn, quarrelOpen, quarrelsOf } from "./quarrels.js";
import { hasSeat, LISS, wantsOf } from "./seat.js";

const n = ruleNumber, put = (world, change) => withOther(world, LISS, ({ wants }) => ({ wants: { ...wants, ...change } })), nameOf = (world, id, date) => youngOn(world, id, date)?.people.name || "";
const minded = (world, kind, worth, date) => { const months = Math.round(n(world, "w-years") * 12); return worth && months ? withMark(world, LISS, kind, worth, date, months) : world; };
const busy = ({ deal }) => deal === "trade" || deal === "help";
const say = ({ world, happened }, date, id, says, place = "") => { const row = { on: date, what: "owner", id, place, says }; return { world: withAge(world, (age) => told(age, row)), happened: [...happened, row] }; };
/** What they ask, and why, in a sentence each. */
export const askSaid = (world, one, date) => (one.what === "young" ? `The Liss ask you to leave the ${nameOf(world, one.about, date)} alone for ${n(world, "w-alone")} years` : "The Liss ask you to pay, and not to fight");
export const askWhy = (one) => (one.what === "young" ? "They say that a young people finds its own way to the stars, or none that is its own" : "They have seen too many wars that began over one piece of ground");

// --- The vote ------------------------------------------------------------------------------------------------------------------------------------------------------
const voices = (world, date) => councilOn(world, date).voices, takes = (world) => Math.min(7, n(world, "w-votes"));
/** How they would vote today: { yes, stand, of, takes }, `yes` for a seat and `stand` who would stand by him. */
export const votesToday = (world, date) => { const all = voices(world, date); return { yes: all.filter(({ lean }) => lean >= n(world, "o-liss-treaty-from")).length, stand: all.filter(({ lean }) => lean >= n(world, "w-stand")).length, of: all.length, takes: takes(world) }; };
const pleased = (start, date, id, says) => {
  const world = minded(put(start, { ask: null, last: date }), "wish", n(start, "w-yes"), date), had = hasSeat(world), { yes, of, takes: many } = votesToday(world, date), seat = !had && yes >= many;
  return say({ world: seat ? put(world, { seat: date }) : world, happened: [] }, date, id, `${says}${had ? "" : seat ? `. ${yes} of ${of} Tidemothers voted for you, and you have a seat at their Long Table` : `. ${yes} of ${of} Tidemothers voted to give you a seat. It takes ${many}`}`);
};
const hurt = (start, date, id, says, kind) => {
  const broken = kind === "wish-broken", world = minded(put(start, { ask: null, last: date, ...(broken ? { word: null, seat: "" } : {}) }), kind, -n(start, broken ? "w-broken" : "w-no"), date), { stand, of, takes: many } = votesToday(world, date), shuts = ruleHolds(world, "w-shut") && stand < many, shut = monthsOn(date, 12 * n(world, "w-shut"));
  return say({ world: shuts ? put(world, { shut, seat: "" }) : world, happened: [] }, date, id, `${says}. ${stand} of ${of} Tidemothers stand by you${shuts ? `, and they have shut their door until ${dayIn(shut)}` : ""}`);
};

// --- What he answers ------------------------------------------------------------------------------------------------------------------------------------------------
/** { world, says } or { world, problem }. `answer`: "yes" | "no". */
export const withWishAnswer = (world, player, id, answer, when) => {
  const { date } = when, { ask } = wantsOf(world); if (!ask || ask.id !== id) return { world, problem: "That is over already." }; if (answer !== "yes" && answer !== "no") return { world, problem: "Choose one of these." };
  const shown = (done) => ({ world: withAgeOn(done.world, date, () => ({})), says: done.happened.at(-1).says });
  if (answer === "no") return shown(hurt(world, date, id, "You said no to the Liss", "wish-no"));
  if (ask.what === "young") {
    const left = busy(youngOn(world, ask.about, date) || {}) ? withDeal(world, ask.about, "alone", when) : { world }; if (left.problem) return left; const till = monthsOn(date, 12 * n(world, "w-alone"));
    return shown(pleased(put(left.world, { word: { id, what: "young", about: ask.about, since: date, till } }), date, id, `You leave the ${nameOf(world, ask.about, date)} alone until ${dayIn(till)}, as the Liss asked`));
  }
  const done = say({ world: put(world, { ask: null, word: { id, what: "peace", about: ask.about, since: date, till: "" } }), happened: [] }, date, id, "You gave the Liss your word not to fight"); return shown(done);
};

// --- Its months ------------------------------------------------------------------------------------------------------------------------------------------------------
// Whether he has kept his word: { world, happened }.
const withWord = (world, date, player) => {
  const { word } = wantsOf(world), same = { world, happened: [] }; if (!word) return same;
  if (word.what === "young") {
    const one = youngOn(world, word.about, date), name = one?.people.name; if (!one || word.till <= date) return { world: put(world, { word: null }), happened: [] };
    return busy(one) ? hurt(world, date, word.id, `You gave the Liss your word to leave the ${name} alone, and broke it`, "wish-broken") : same;
  }
  const over = quarrelsOf(world).find(({ id }) => id === word.about); if (over && !over.over) return same; const free = put(world, { word: null });
  if (["held", "taken", "robbed"].includes(over?.end)) return hurt(free, date, word.id, "You gave the Liss your word not to fight, and broke it", "wish-broken");
  const back = over?.end === "paid" ? Math.round((over.price * n(world, "w-peace")) / 100) : 0, paid = back ? withMoneyIn(free, player, { amount: back, text: "From the Liss, for keeping the peace", date }).world : free;
  return pleased(paid, date, word.id, back ? `You kept the peace. The Liss gave you ${wholeSaid(back)} of what it cost you` : "You kept the peace, as the Liss asked");
};
/** What they could ask of him on a day, or null: { what, about, due }. */
const askedOf = (world, date) => {
  const due = monthsOn(date, n(world, "w-answer")), one = ruleHolds(world, "w-peace") ? quarrelOpen(world) : null; if (one && one.how !== "asks" && one.answer !== "fight" && one.due > date) return { what: "peace", about: one.id, due: one.due < due ? one.due : due };
  const young = ruleHolds(world, "w-alone") ? youngMet(world, date).filter(busy)[0] : null; return young ? { what: "young", about: young.id, due } : null;
};
/** On a first of the month, after everybody else's: { world, happened }. `on`: whether the Liss are open. */
export const withLissMonth = (start, date, player, on = lissOpen()) => {
  if (!on || !start.spaceShared?.rivals || !hasMet(start, LISS, date) || !ruleHolds(start, "w-first")) return { world: start, happened: [] };
  const kept = withWord(start, date, player); let { world } = kept; const { happened } = kept, now = wantsOf(world), { ask } = now;
  if (ask) {
    // (What they asked about is over, or he has done it unasked: there is nothing more to ask.)
    const so = ask.what === "young" ? busy(youngOn(world, ask.about, date) || {}) : quarrelOpen(world)?.id === ask.about;
    if (!so) return { world: put(world, { ask: null, last: date }), happened };
    if (ask.due > date) return { world, happened }; const no = hurt(world, date, ask.id, "You gave the Liss no answer", "wish-no"); return { world: no.world, happened: [...happened, ...no.happened] };
  }
  if (now.word || now.shut > date || otherBy(world, LISS).met > monthsOn(date, -n(world, "w-first")) || (now.last && now.last > monthsOn(date, -n(world, "w-between")))) return { world, happened };
  const what = askedOf(world, date); if (!what) return { world, happened }; const one = { id: `wish-${now.n + 1}`, since: date, ...what }; world = put(world, { ask: one, n: now.n + 1 });
  const done = say({ world, happened }, date, one.id, askSaid(world, one, date)); return done;
};
/** What they ask now, or null. */
export const wishOpen = (world) => wantsOf(world).ask;
/** How things stand between him and their table, for their page: null where they never asked. */
export const tableOn = (world, date) => { const now = wantsOf(world); return now.n && moodOf(world, LISS, date) ? { ...now, shut: now.shut > date ? now.shut : "", ...votesToday(world, date) } : null; };
