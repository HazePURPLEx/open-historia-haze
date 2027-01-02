/*! Open Historia — what he has to do with the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// From the day they first spoke (meetings.js) he can trade with them, give them presents and, once he holds a region of the galaxy, sign a treaty; and they tell him of
// themselves. Everything he does leaves a mark on what they think of him (others.js), and every one of those is shown to him with its number.
//
//   age.others.liss  { …, traded, gave, treaty, news }
//      traded, gave   the day of the last trade, and of the last present
//      treaty         the day it was signed, for as long as it stands
//      news           the days on which they told him something: one thing each, in the order of LISS_TELL
//
//   a trade     they bring what he picks to his star that is shortest of it, and take less of something else for it: out of store round the Sun, or from the Earth
//   a treaty    he asks, and their seven Tidemothers vote on it some days later (councilLiss.js); a present to one of them can turn her vote. They trade twice as often, and like him better for as long as it stands. It ends only when he ends it, and they remember that
//
// He loses nothing by leaving them alone, and they never ask, attack or take. What they tell comes on its own day, so a year in one skip and in 365 is the same.
// Every number is on the Rules & AI page (rules/numbers.js SPACE_OTHERS, "o-liss-…"). What stood on a day stays as it was when he changes one. Nothing of it is told to the AI. Pure.
import { ruleNumber } from "../../rules/numbers.js";
import { payCredits } from "./credits.js";
import { coverAt, flowOf, goodsFor, lineStage, starAt, withGoods, withGoodsBrought } from "./economy.js";
import { goodAt, LINES } from "./lines.js";
import { addGameDays } from "../../gameDates.js";
import { councilOn, TIDEMOTHERS } from "./councilLiss.js";
import { hasMet, monthsOn, moodOf, otherBy, withMark, withOther } from "./others.js";
import { powerPrice } from "./powers.js";
import { ageOf, told, withAge } from "./record.js";
import { marksOf, ruleOf, withRule, withVoiceMark } from "./rule.js";
import { coloniesOf } from "./standing.js";
import { leftWith } from "./theirs.js";
import { lissShut } from "../owners/seat.js";

export const LISS = "liss";
const day = (value) => (typeof value === "string" ? value : ""), goes = () => LINES.filter((line) => line.from && !line.stays), lineOf = (key) => goes().find((line) => line.key === key);
/** One of his numbers for them, by the last part of its id. */
export const lissRule = (world, id) => ruleNumber(world, `o-liss-${id}`);
const monthsOf = (world, id) => Math.round(lissRule(world, id));
// A thing they remember for its years. (No points or no years: nothing.)
const minded = (world, kind, worth, years, date) => { const months = Math.round(years * 12); return worth && months ? withMark(world, LISS, kind, worth, date, months) : world; };
const regionsOfHis = (world) => Object.keys(ageOf(world).regions).filter((n) => !leftWith(world, `r${n}`)).length;
const noneYet = "You haven't met them yet.", count = (value) => Math.round(value).toLocaleString("en-GB");

// --- What stands between them ----------------------------------------------------------------------------------------------------------------------------
/** All of it on a day, or null before they have met: { mood, reasons, met, treaty, shut, tradeFrom, giftFrom }. `shut`: the day their door opens again, or "" (owners/seat.js). `…From`: the day from which he can again, or "" where he can now. */
export const lissOn = (world, date) => {
  const now = moodOf(world, LISS, date); if (!now) return null;
  const { met, traded, gave, treaty } = otherBy(world, LISS), shut = lissShut(world, date), from = (last, months) => { const next = last && monthsOn(last, months); return next && next > date ? next : ""; };
  return { ...now, met, treaty: day(treaty), shut, tradeFrom: [from(day(traded), monthsOf(world, treaty ? "trade-treaty" : "trade")), shut].sort().at(-1), giftFrom: from(day(gave), monthsOf(world, "gift-every")) };
};
/** The goods there are to trade: [{ key, name }], as he makes them today. */
export const goodsOfTrade = (world, date) => goes().map((line) => ({ key: line.key, name: goodAt(line, lineStage(world, line, date)) }));

// --- Trade ---------------------------------------------------------------------------------------------------------------------------------------------------
const homes = (world, date) => coloniesOf(world, date).filter(({ id }) => !leftWith(world, id));
// How much of a line they bring: by what his people out there need of it.
const bringsOf = (world, line, date) => Number(Math.max(lissRule(world, "trade-least"), homes(world, date).reduce((sum, one) => sum + flowOf(world, one, date)[line].need, 0) * lissRule(world, "trade-months")).toPrecision(2));
// Where to: whoever of his gets least of what they need of it, the Sun's own first.
const goesTo = (world, line, date) => [...new Set(["sun", ...homes(world, date).map(({ place }) => starAt(place))])].reduce((least, star) => (coverAt(world, star, line, date) < coverAt(world, least, line, date) ? star : least));
// How many times as much as usual they ask, by what each of the two costs among themselves that day (powers.js).
const dearer = (world, want, give, date) => { const most = Math.max(1, ruleNumber(world, "o-far-dear")); return Math.max(1 / most, Math.min(most, powerPrice(world, LISS, want, date) / powerPrice(world, LISS, give, date))); };
/** One trade: { gets, gives, to, has, price }. `gets` loads of `want` for `gives` loads of `give`, `has` of them out of store round the Sun and the rest from the Earth for `price`. Null where there is no such trade. */
export const tradeOf = (world, want, give, date) => {
  if (!lineOf(want) || !lineOf(give) || want === give) return null;
  const gets = bringsOf(world, want, date), each = lissRule(world, "trade-for"), dear = dearer(world, want, give, date), gives = each ? Math.ceil((gets * dear) / each) : 0, { has, price } = goodsFor(world, "sun", give, gives, date);
  return { gets, gives, to: goesTo(world, want, date), has, price };
};
/** What the page begins with: { want, give }, the two that cost him the least from the Earth, for the one his star is shortest of where several cost the same. */
export const cheapestTrade = (world, date) => {
  const short = (line) => coverAt(world, goesTo(world, line, date), line, date), all = goes().flatMap(({ key: want }) => goes().filter(({ key }) => key !== want).map(({ key: give }) => ({ want, give, price: tradeOf(world, want, give, date).price, short: short(want) })));
  const { want, give } = all.sort((a, b) => a.price - b.price || a.short - b.short)[0]; return { want, give };
};
const row = (date, says) => (age) => told(age, { on: date, what: "liss", id: LISS, says });
/** { world } or { world, problem }. */
export const withLissTrade = (world, player, { want = "", give = "" } = {}, { date }) => {
  const now = lissOn(world, date), trade = tradeOf(world, want, give, date); if (!now) return { world, problem: noneYet };
  if (!trade) return { world, problem: "Choose what they bring, and something else to give for it." };
  if (now.shut) return { world, problem: `They have shut their door until ${dayIn(now.shut)}.` };
  if (now.tradeFrom) return { world, problem: `They have traded with you not long ago, and come again from ${dayIn(now.tradeFrom)}.` };
  const good = (key) => goodAt(lineOf(key), lineStage(world, lineOf(key), date)).toLowerCase(), paid = trade.price ? payCredits(world, player, trade.price, `${count(trade.gives - trade.has)} loads of ${good(give)}, for the Liss`, date) : { world };
  if (paid.problem) return { world, problem: paid.problem };
  const next = withGoodsBrought(withGoods(paid.world, "sun", give, trade.gives, date), trade.to, want, trade.gets, date);
  return { world: withAge(minded(withOther(next, LISS, () => ({ traded: date })), "trade", lissRule(world, "trade-mood"), lissRule(world, "trade-years"), date), row(date, `The Liss brought you ${count(trade.gets)} loads of ${good(want)}${trade.gives ? `, for ${count(trade.gives)} of ${good(give)}` : ""}`)) };
};

// --- A present -------------------------------------------------------------------------------------------------------------------------------------------------
export const lissPresent = (world) => 1e6 * (lissRule(world, "gift") + lissRule(world, "gift-region") * regionsOfHis(world));
export const withLissPresent = (world, player, { date }) => {
  const now = lissOn(world, date); if (!now) return { world, problem: noneYet };
  if (now.giftFrom) return { world, problem: `They had a present of you not long ago. From ${dayIn(now.giftFrom)} you can give another.` };
  const price = lissPresent(world), paid = price ? payCredits(world, player, price, "A present for the Liss", date) : { world }; if (paid.problem) return { world, problem: paid.problem };
  return { world: minded(withOther(paid.world, LISS, () => ({ gave: date })), "gift", lissRule(world, "gift-mood"), lissRule(world, "gift-years"), date) };
};

// --- A treaty ------------------------------------------------------------------------------------------------------------------------------------------------
export const regionsSaid = (many) => (many === 1 ? "a region of the galaxy" : `${many} regions of the galaxy`);
/** What a treaty still takes: { regions, votes }, each true once it is so; and `asked`: the day they answer, `again`: the day from which he can ask once more, each "" where there is none. */
export const treatyTakes = (world, date) => {
  const { asked, no } = ruleOf(world, LISS), last = no?.treaty, again = last ? monthsOn(last, monthsOf(world, "again")) : "";
  return { regions: regionsOfHis(world) >= lissRule(world, "treaty-regions"), votes: Boolean(councilOn(world, date)?.passes), asked: asked?.what === "treaty" ? asked.due : "", again: monthsOf(world, "again") && again > date ? again : "" };
};
export const withLissTreaty = (world, { date }) => {
  const now = lissOn(world, date), takes = treatyTakes(world, date); if (!now) return { world, problem: noneYet };
  if (now.treaty) return { world, problem: "You have a treaty with them." };
  if (now.shut) return { world, problem: `They have shut their door until ${dayIn(now.shut)}.` };
  if (takes.asked) return { world, problem: `They answer on ${dayIn(takes.asked)}.` };
  if (!takes.regions) return { world, problem: `You can ask once you hold ${regionsSaid(lissRule(world, "treaty-regions"))}.` };
  if (takes.again) return { world, problem: `They said no not long ago. You can ask again from ${dayIn(takes.again)}.` };
  const due = addGameDays(date, Math.round(lissRule(world, "answer"))), next = withRule(world, LISS, () => ({ asked: { what: "treaty", on: date, due } }));
  return { world: due > date ? withAge(next, row(date, "You asked the Tidemothers of the Liss for a treaty")) : answered(next, date).world };
};
// Their answer, on its day: { world, says }.
const answered = (world, date) => {
  const { yes, passes: most, voices } = councilOn(world, date), shut = lissShut(world, date), passes = most && !shut, done = withRule(world, LISS, ({ no }) => ({ asked: undefined, no: passes ? undefined : { ...no, treaty: date } })), of = `${yes} of ${voices.length}`, worth = lissRule(world, "treaty-mood");
  const says = shut ? `The Liss sign no treaty while their door is shut, until ${dayIn(shut)}` : passes ? `You and the Liss signed a treaty: ${of} Tidemothers voted for it` : `The Liss won't sign a treaty yet: ${of} Tidemothers voted for it`, signed = passes ? withOther(done, LISS, () => ({ treaty: date })) : done;
  return { world: withAge(passes && worth ? withMark(signed, LISS, "treaty", worth, date) : signed, row(date, says)), says };
};
/** What a present for one Tidemother costs; and the day until which she takes no other, "" where she takes one now. */
export const turnPrice = (world) => 1e6 * lissRule(world, "turn-price");
export const turnedTill = (world, id, date) => marksOf(world, LISS, id, date).find(({ kind }) => kind === "gift")?.till || "";
export const withTidemotherPresent = (world, player, id, { date }) => {
  if (!lissOn(world, date)) return { world, problem: noneYet }; const who = TIDEMOTHERS.find((one) => one.id === id); if (!who) return { world, problem: "Choose one of them." };
  const till = turnedTill(world, id, date), price = turnPrice(world); if (till) return { world, problem: `She remembers your last one until ${dayIn(till)}.` };
  const paid = price ? payCredits(world, player, price, `A present for ${who.name}`, date) : { world }; if (paid.problem) return { world, problem: paid.problem };
  return { world: withVoiceMark(paid.world, LISS, id, "gift", lissRule(world, "turn"), date, Math.round(lissRule(world, "turn-years") * 12)) };
};
export const withoutLissTreaty = (world, { date }) => {
  const now = lissOn(world, date); if (!now?.treaty) return { world, problem: "You have no treaty with them." };
  const next = withOther(world, LISS, ({ marks }) => ({ treaty: "", marks: marks.filter(({ kind }) => kind !== "treaty") }));
  return { world: withAge(minded(next, "ended", -lissRule(world, "ended"), lissRule(world, "ended-years"), date), row(date, "You ended the treaty with the Liss")) };
};
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const dayIn = (date) => { const [year, month, on] = date.split("-").map(Number); return `${on} ${MONTHS[month - 1]} ${year}`; };

// --- What they tell him ------------------------------------------------------------------------------------------------------------------------------------------
// One after another, each once. (Of themselves, and nothing of anybody he hasn't met.)
export const LISS_TELL = Object.freeze([
  "their home is a shallow sea with a thousand islands, in the Perseus Arm",
  "they first heard your radio a century ago, and some of them know your old songs by heart",
  "women lead them: every ship, every city and every house. The one who speaks for all of them is called the First Light",
  "they don't age. Some of the crew that came to you were already sailing when your people built in stone",
  "they talk with light in their skin as much as with words, and learned your words from the radio",
  "their men keep the gardens by the sea, heal and make music, and find it odd that yours do anything else",
  "their ships carry gardens under glass, so that nobody aboard is ever far from the sea",
  "when two of them bond, each takes on a part of the other's pattern of light. It stays for good, and everybody can see it",
  "after some centuries a few of them choose to go back into the sea, and nobody mourns it",
]);
const newsOf = (one) => (Array.isArray(one?.news) ? one.news : []);
/** What they have told him so far, the last first: [{ on, says }]. */
export const lissTold = (world) => newsOf(otherBy(world, LISS)).slice(0, LISS_TELL.length).map((on, n) => ({ on, says: LISS_TELL[n] })).reverse();
// The day of the next one, or "" where there is none.
const nextNews = (world, { met, news }) => { const had = newsOf({ news }), months = monthsOf(world, had.length ? "news-every" : "news"); return had.length < LISS_TELL.length && Number.isFinite(months) ? monthsOn(had.at(-1) || met, months) : ""; };

export const lissPart = Object.freeze({
  key: "liss",
  // (Looked at on the first of every month, for as long as there is something left to tell.)
  nextDay: ({ others }, from) => { const one = others[LISS], due = one?.rule?.asked?.due || ""; return [one?.met && newsOf(one).length < LISS_TELL.length ? monthsOn(from, 1) : "", due > from ? due : ""].filter(Boolean).sort()[0] || ""; },
  onDay: (was, date) => {
    const due = ruleOf(was, LISS).asked?.due, answer = due && due <= date ? answered(was, date) : null, world = answer?.world || was, voted = answer ? [{ on: date, what: "liss", id: LISS, says: answer.says }] : [];
    const one = otherBy(world, LISS), next = date.endsWith("-01") && hasMet(world, LISS, date) ? nextNews(world, one) : ""; if (!next || next > date || date === one.met) return { world, happened: voted };
    const had = newsOf(one), said = { on: date, what: "liss", id: LISS, says: `The Liss tell you that ${LISS_TELL[had.length]}` };
    return { world: withAge(withOther(world, LISS, () => ({ news: [...had, date] })), (age) => told(age, said)), happened: [...voted, said] };
  },
  // (What he did, for the history of changes.)
  moved: ({ others: was }, { others: now }) => {
    const before = was[LISS] || {}, after = now[LISS] || {}, moved = (key) => after[key] && after[key] !== before[key];
    return [moved("traded") ? "The Liss: a trade" : "", moved("gave") ? "The Liss: a present" : "", moved("treaty") ? "The Liss: a treaty signed" : before.treaty && !after.treaty ? "The Liss: the treaty ended" : "", after.rule?.asked && !before.rule?.asked ? "The Liss: asked for a treaty" : "", (after.rule?.marks || []).length > (before.rule?.marks || []).length ? "The Liss: a present for a Tidemother" : ""].filter(Boolean);
  },
});
