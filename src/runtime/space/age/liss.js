/*! Open Historia — what he has to do with the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// From the day they first spoke (meetings.js) he can trade with them, give them presents and, once he holds a region of the galaxy, sign a treaty; and they tell him of
// themselves. Everything he does leaves a mark on what they think of him (others.js), and every one of those is shown to him with its number.
//
//   age.others.liss  { …, traded, gave, treaty, news }
//      traded, gave   the day of the last trade, and of the last present
//      treaty         the day it was signed, for as long as it stands
//      news           how many things they have told him
//
//   a trade     they bring what he picks to his star that is shortest of it, and take less of something else for it: out of store round the Sun, or from the Earth
//   a treaty    they trade twice as often, and like him better for as long as it stands. It ends only when he ends it, and they remember that
//
// He loses nothing by leaving them alone, and they never ask, attack or take. What they tell comes on its own day, so a year in one skip and in 365 is the same.
// Every number: dials.js LISS_DIALS. Nothing of it is told to the AI. Pure.
import { addGameDays } from "../../gameDates.js";
import { pay } from "../program.js";
import { LISS_DIALS as DIALS } from "./dials.js";
import { coverAt, flowOf, goodsFor, lineStage, starAt, withGoods, withGoodsBrought } from "./economy.js";
import { goodAt, LINES } from "./lines.js";
import { hasMet, monthsOn, moodOf, otherBy, withMark, withOther } from "./others.js";
import { ageOf, told, withAge } from "./record.js";
import { coloniesOf } from "./standing.js";
import { leftWith } from "./theirs.js";

export const LISS = "liss";
const day = (value) => (typeof value === "string" ? value : ""), goes = () => LINES.filter((line) => line.from && !line.stays), lineOf = (key) => goes().find((line) => line.key === key);
const regionsOfHis = (world) => Object.keys(ageOf(world).regions).filter((n) => !leftWith(world, `r${n}`)).length;
const noneYet = "You haven't met them yet.", count = (value) => Math.round(value).toLocaleString("en-GB");

// --- What stands between them ----------------------------------------------------------------------------------------------------------------------------
/** All of it on a day, or null before they have met: { mood, reasons, met, treaty, tradeFrom, giftFrom }. `…From`: the day from which he can again, or "" where he can now. */
export const lissOn = (world, date) => {
  const now = moodOf(world, LISS, date); if (!now) return null;
  const { met, traded, gave, treaty } = otherBy(world, LISS), from = (last, months) => { const next = last && monthsOn(last, months); return next && next > date ? next : ""; };
  return { ...now, met, treaty: day(treaty), tradeFrom: from(day(traded), treaty ? DIALS.everyTreaty : DIALS.every), giftFrom: from(day(gave), DIALS.presents) };
};
/** The goods there are to trade: [{ key, name }], as he makes them today. */
export const goodsOfTrade = (world, date) => goes().map((line) => ({ key: line.key, name: goodAt(line, lineStage(world, line, date)) }));

// --- Trade ---------------------------------------------------------------------------------------------------------------------------------------------------
const homes = (world, date) => coloniesOf(world, date).filter(({ id }) => !leftWith(world, id));
// How much of a line they bring: by what his people out there need of it.
const bringsOf = (world, line, date) => Number(Math.max(DIALS.least, homes(world, date).reduce((sum, one) => sum + flowOf(world, one, date)[line].need, 0) * DIALS.months).toPrecision(2));
// Where to: whoever of his gets least of what they need of it, the Sun's own first.
const goesTo = (world, line, date) => [...new Set(["sun", ...homes(world, date).map(({ place }) => starAt(place))])].reduce((least, star) => (coverAt(world, star, line, date) < coverAt(world, least, line, date) ? star : least));
/** One trade: { gets, gives, to, has, price }. `gets` loads of `want` for `gives` loads of `give`, `has` of them out of store round the Sun and the rest from the Earth for `price`. Null where there is no such trade. */
export const tradeOf = (world, want, give, date) => {
  if (!lineOf(want) || !lineOf(give) || want === give) return null;
  const gets = bringsOf(world, want, date), gives = Math.ceil(gets / DIALS.more), { has, price } = goodsFor(world, "sun", give, gives, date);
  return { gets, gives, to: goesTo(world, want, date), has, price };
};
const row = (date, says) => (age) => told(age, { on: date, what: "liss", id: LISS, says });
/** { world } or { world, problem }. */
export const withLissTrade = (world, player, { want = "", give = "" } = {}, { date }) => {
  const now = lissOn(world, date), trade = tradeOf(world, want, give, date); if (!now) return { world, problem: noneYet };
  if (!trade) return { world, problem: "Choose what they bring, and something else to give for it." };
  if (now.tradeFrom) return { world, problem: `They have traded with you not long ago, and come again from ${dayIn(now.tradeFrom)}.` };
  const good = (key) => goodAt(lineOf(key), lineStage(world, lineOf(key), date)).toLowerCase(), paid = trade.price ? pay(world, player, trade.price, `${count(trade.gives - trade.has)} loads of ${good(give)}, for the Liss`, date) : { world };
  if (paid.problem) return { world, problem: paid.problem };
  const next = withGoodsBrought(withGoods(paid.world, "sun", give, trade.gives, date), trade.to, want, trade.gets, date);
  return { world: withAge(withMark(withOther(next, LISS, () => ({ traded: date })), LISS, "trade", DIALS.trade[0], date, DIALS.trade[1]), row(date, `The Liss brought you ${count(trade.gets)} loads of ${good(want)}, for ${count(trade.gives)} of ${good(give)}`)) };
};

// --- A present -------------------------------------------------------------------------------------------------------------------------------------------------
export const lissPresent = (world) => DIALS.present * (1 + regionsOfHis(world));
export const withLissPresent = (world, player, { date }) => {
  const now = lissOn(world, date); if (!now) return { world, problem: noneYet };
  if (now.giftFrom) return { world, problem: `They had a present of you not long ago. From ${dayIn(now.giftFrom)} you can give another.` };
  const paid = pay(world, player, lissPresent(world), "A present for the Liss", date); if (paid.problem) return { world, problem: paid.problem };
  return { world: withMark(withOther(paid.world, LISS, () => ({ gave: date })), LISS, "gift", DIALS.gift[0], date, DIALS.gift[1]) };
};

// --- A treaty ------------------------------------------------------------------------------------------------------------------------------------------------
/** What a treaty still takes: { regions, mood }, each true once it is so. */
export const treatyTakes = (world, date) => ({ regions: regionsOfHis(world) >= DIALS.regions, mood: (lissOn(world, date)?.mood || 0) >= DIALS.friends });
export const withLissTreaty = (world, { date }) => {
  const now = lissOn(world, date), takes = treatyTakes(world, date); if (!now) return { world, problem: noneYet };
  if (now.treaty) return { world, problem: "You have a treaty with them." };
  if (!takes.regions) return { world, problem: "They sign with whoever holds a region of the galaxy." };
  if (!takes.mood) return { world, problem: `They sign once they think ${DIALS.friends} of 100 of you.` };
  return { world: withAge(withMark(withOther(world, LISS, () => ({ treaty: date })), LISS, "treaty", DIALS.treaty, date), row(date, "You and the Liss signed a treaty")) };
};
export const withoutLissTreaty = (world, { date }) => {
  const now = lissOn(world, date); if (!now?.treaty) return { world, problem: "You have no treaty with them." };
  const next = withOther(world, LISS, ({ marks }) => ({ treaty: "", marks: marks.filter(({ kind }) => kind !== "treaty") }));
  return { world: withAge(withMark(next, LISS, "ended", DIALS.ended[0], date, DIALS.ended[1]), row(date, "You ended the treaty with the Liss")) };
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
/** What they have told him so far, the last first: [{ on, says }]. */
export const lissTold = (world) => { const one = otherBy(world, LISS); return one?.met ? LISS_TELL.slice(0, one.news || 0).map((says, n) => ({ on: newsOn(one.met, n), says })).reverse() : []; };
const newsOn = (met, n) => monthsOn(met, DIALS.news + n * DIALS.newsEvery);

export const lissPart = Object.freeze({
  key: "liss",
  nextDay: ({ others }, from) => { const { met, news = 0 } = others[LISS] || {}; if (!met || news >= LISS_TELL.length) return ""; const next = newsOn(met, news); return next > from ? next : addGameDays(from, 1); },
  onDay: (world, date) => {
    const one = otherBy(world, LISS), n = one?.news || 0; if (!hasMet(world, LISS, date) || n >= LISS_TELL.length || newsOn(one.met, n) > date) return { world };
    const said = { on: date, what: "liss", id: LISS, says: `The Liss tell you that ${LISS_TELL[n]}` };
    return { world: withAge(withOther(world, LISS, () => ({ news: n + 1 })), (age) => told(age, said)), happened: [said] };
  },
  // (What he did, for the history of changes.)
  moved: ({ others: was }, { others: now }) => {
    const before = was[LISS] || {}, after = now[LISS] || {}, moved = (key) => after[key] && after[key] !== before[key];
    return [moved("traded") ? "The Liss: a trade" : "", moved("gave") ? "The Liss: a present" : "", moved("treaty") ? "The Liss: a treaty signed" : before.treaty && !after.treaty ? "The Liss: the treaty ended" : ""].filter(Boolean);
  },
});
