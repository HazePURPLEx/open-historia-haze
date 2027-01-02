/*! Open Historia — which card comes on which day, and what he chose © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The small things that happen to him, each a card with a few choices. No AI has a hand in any of it, and nothing here is told to one. In a life played
// without the AI (aiSwitch.js) they come however time passes; with it, only while the clock runs, and none about the people it speaks for (cards.js WITHOUT_AI).
// One card a week at the most, none a second time within a year, and one left alone costs nothing: it is gone two weeks after he could first see it.
//
// Day after day, by a lot drawn from the game and the day, so that a month skipped at once and thirty days of one bring the same cards wherever his
// records stood the same. (Within one long skip his records are those of its last day: life.js.)
//
// world.lifeCards:
//   seed     what the lots are drawn by
//   last     the day the last card came
//   given    [{ card, on }]                       which has come and when, for a year; one that comes once in a life, for good
//   open     [{ id, card, on, seen, facts }]      waiting for him, `seen` the day the skip that brought it was over
//   done     [{ id, card, on, at, option, facts, gains }]   the last he answered, `at` the day he did: shown till that day is over
//   later    [{ card, on, facts }]                what follows from a choice
//   pays     [{ on, amount, text, by }]           money on its way to him (`by`, here and in `facts`: the card whose answer it comes of)
//   since    { "home:<id>": date }                since when something has been so that has no day of its own
//   double   { from, on, why }                        his next gym session counts double
//
// `landLifeCards` after days have passed, `chooseLifeCard` when he presses, `lifeCardsShown` for the screen. Pure.
import { fortuneOf, livingHomeOf, normalizeCharacter, withMoneyIn } from "../character.js";
import { addGameDays, compareGameDates, diffGameDays, formatGameDateReadable, isGameDate, parseGameDate } from "../gameDates.js";
import { normalizeCircle } from "../circle.js";
import { playerIsPerson } from "../groups.js";
import { personStatRow } from "../person.js";
import { withRecordChange } from "../recordChanges.js";
import { BARS, barValue, BUILDS, counted, LIVES, POWER_CONTROL } from "../yourStats.js";
import { orderOf } from "../freight.js";
import { cardOf, CARDS, comesWith } from "./cards.js";
import { lot, pay } from "./effects.js";
import { cardsRead, DONE_MOST } from "./kept.js";
import { gymSince, lifeOf } from "./life.js";
import { LIFE_CARD_NOTE_TEXTS as NOTE, LIFE_CARD_TEXTS } from "./texts.js";

// A card a week at the most; after that, one day in four brings the next, and one in two while he has had fewer than two: a new life has some at once. How long it waits for him, and one of a day of its own or that follows from
// another. How many wait at once: after a skip of a year, the newest. How long until the same one may come again. What comes of something he did, against the rest.
export const APART = 7, CHANCE = 1 / 4, FIRST = 2, CHANCE_FIRST = 1 / 2, KEEPS = 14, KEEPS_LONG = 45, AGAIN = 365, YOURS = 3, OPEN_MOST = 5, SOON = 2;
// (The people on them have phones, a television and a bus to catch.)
const FROM = 2005, UNTIL = 2080;

const list = (value) => (Array.isArray(value) ? value : []);
const later = (a, b) => compareGameDates(a, b) > 0;
// (A card the game no longer has is let go.)
export const lifeCardsOf = (world) => { const kept = cardsRead(world?.lifeCards), ours = (one) => cardOf(one.card); return { ...kept, given: kept.given.filter(ours), open: kept.open.filter(ours), done: kept.done.filter(ours), later: kept.later.filter(ours) }; };
const keepsFor = (card) => (card.follows ? KEEPS_LONG : card.keeps || KEEPS);
const modern = (date) => { const { year } = parseGameDate(date); return year >= FROM && year <= UNTIL; };
// Whether what a card is about is still his: the home and the job it came of, and a delivery nobody has sent yet (`facts`; `came`: it is over).
const stillSo = (world, { facts = {} }) => { const c = facts.home || facts.job ? normalizeCharacter(world?.character) : null; return !(facts.home && livingHomeOf(c)?.id !== facts.home) && !(facts.job && !facts.came && !c.jobs.some((one) => one.id === facts.job && one.status === "working")) && !(facts.order && !facts.came && orderOf(world, facts.order)?.state !== "ordered"); };
const openTo = (card, given, date) => !given.some((one) => one.card === card.key && (card.once || diffGameDays(one.on, date) < AGAIN));

// What something without a day of its own has been so since: the home he lives in.
const withSince = (state, world, before, from, to) => {
  const homeOf = (one) => list(one?.character?.possessions).find((item) => item?.home === true && !item.heldBy)?.id, now = homeOf(world), key = `home:${now}`;
  return { ...state, since: now ? { [key]: state.since[key] || (homeOf(before) === now ? from : to) } : {} };
};
// The session after the one with Harriet counts double.
const withDoubled = (world, state, date) => {
  if (!state.double) return { world, state };
  if (!gymSince(world, state.double)) return { world, state };
  const { double: _done, ...rest } = state;
  return { world: counted(world, { stat: "fitness", by: BUILDS.training.fitness, date, why: `What ${state.double.why} showed you` }).world, state: rest };
};

/** The first day after `from` and up to `to` on which a card comes that he has only days to answer (cards.js `soon`), or "": time running by itself stops there (liveDays.js). */
export const soonDay = (world, { from, to }) => {
  const kept = lifeCardsOf(world), free = kept.last ? addGameDays(kept.last, APART) : "";
  return kept.later.filter((one) => cardOf(one.card).soon).map((one) => (free && later(free, one.on) ? free : one.on)).filter((day) => later(day, from) && !later(day, to)).sort(compareGameDates)[0] || "";
};

/** The days from `from` to `to` have passed: { world, came }, `came` the keys of the cards they brought. `before`: the world as it was on `from`. `ai`: the game is
 * played with the AI. `deals` false: no new ones, and only those that have waited too long go. */
export const landLifeCards = (given, { player = "", from = "", to = "", seed = "", before = given, beats = [], ai = false, deals = true } = {}) => {
  if (![from, to].every(isGameDate) || !later(to, from) || !playerIsPerson(given, player)) return { world: given, came: [] };
  const was = lifeCardsOf(given);
  let state = withSince({ ...was, seed: was.seed || String(Math.floor(lot(`${seed}|${player}|${from}`) * 1e9)) }, given, before, from, to), world = given, he = null;
  const came = [], see = () => (he ||= lifeOf(world, player, beats)), draw = (what, date) => lot(`${state.seed}|${what}|${date}`);
  ({ world, state } = withDoubled(world, state, to));
  const fits = (card, date, facts = {}) => { const told = openTo(card, state.given, date) ? card.when({ ...see().on(date) }, facts, state.since) : null; return told ? { ...told, seed: state.seed } : null; };
  // (One he has only days to answer comes in the last days of what has passed, never so long ago that it is over before he sees it; after a longer skip, not at all.)
  const waits = (one, date) => cardOf(one.card).soon && diffGameDays(date, to) > SOON;
  state = { ...state, later: state.later.filter((one) => !cardOf(one.card).soon || diffGameDays(one.on, to) <= KEEPS_LONG) };
  const deal = (card, date, facts) => {
    const id = `${card.key}-${date}`;
    if (card.comes) { world = card.comes(world, { date, player, facts, why: titleOf(card) }); he = null; }
    state = { ...state, last: date, given: [...state.given, { card: card.key, on: date }], open: [...state.open, { id, card: card.key, on: date, seen: to, facts }] };
    came.push(card.key);
  };
  for (let date = addGameDays(from, 1); !later(date, to); date = addGameDays(date, 1)) {
    for (const one of state.pays.filter((each) => !later(each.on, date))) { world = withMoneyIn(world, player, { amount: one.amount, text: one.text, date }).world; he = null; }
    state = { ...state, pays: state.pays.filter((each) => later(each.on, date)) };
    if (!deals || !modern(date) || (state.last && diffGameDays(state.last, date) < APART)) continue;
    // What follows from a choice, on its day or as soon as a week has gone by; what no longer fits doesn't come.
    let dealt = false;
    for (const due of state.later.filter((one) => !later(one.on, date) && !waits(one, date))) {
      state = { ...state, later: state.later.filter((one) => one !== due) };
      const card = cardOf(due.card), facts = comesWith(due.card, ai) && diffGameDays(due.on, date) <= KEEPS_LONG ? card.when({ ...see().on(date) }, due.facts, state.since) : null;
      if (facts) { deal(card, date, facts); dealt = true; break; }
    }
    if (dealt) continue;
    const dated = CARDS.filter((card) => card.day && comesWith(card.key, ai)), today = dated.map((card) => [card, fits(card, date)]).find(([, facts]) => facts);
    if (today) { deal(today[0], date, today[1]); continue; }
    if (!(draw("comes", date) < (state.given.filter((one) => diffGameDays(one.on, date) < AGAIN).length < FIRST ? CHANCE_FIRST : CHANCE))) continue;
    // (The week before one that has its own day, and before one that follows, stays free for it.)
    if (state.later.some((one) => diffGameDays(date, one.on) < APART)) continue;
    if (Array.from({ length: APART - 1 }, (_, n) => addGameDays(date, n + 1)).some((day) => dated.some((card) => fits(card, day)))) continue;
    const able = CARDS.filter((card) => !card.follows && !card.day && comesWith(card.key, ai)).map((card) => [card, fits(card, date)]).filter(([, facts]) => facts);
    if (!able.length) continue;
    // (Each by a lot of its own, so that one more that fits doesn't change all the rest.)
    const [card, facts] = able.map((one) => [one, draw(one[0].key, date) ** (1 / (one[0].yours ? YOURS : 1))]).reduce((best, one) => (one[1] > best[1] ? one : best))[0];
    deal(card, date, facts);
  }
  state = { ...state, given: state.given.filter((one) => cardOf(one.card).once || diffGameDays(one.on, to) < AGAIN), open: state.open.filter((one) => stillSo(world, one) && diffGameDays(isGameDate(one.seen) ? one.seen : one.on, to) <= keepsFor(cardOf(one.card))).slice(-OPEN_MOST) };
  return { world: { ...world, lifeCards: state }, came };
};

// --- His choice ---------------------------------------------------------------------------------------------------------------------------------------------
const titleOf = (card) => LIFE_CARD_TEXTS[card.key].title;
const ALL_BARS = [...BARS, ...LIVES, POWER_CONTROL], labelOf = (key) => ALL_BARS.find((bar) => bar.key === key)?.label || key;
const optionsOf = (card) => card.options.map(([key, more]) => ({ key, ...more }));
const wrong = (world, player, option, facts) => {
  if (option.needs && barValue(world, option.needs[0]) < option.needs[1]) return { key: NOTE.needs, words: { bar: labelOf(option.needs[0]) }, params: { value: String(option.needs[1]) } };
  if (option.firm && !facts.firm) return { key: NOTE.firm };
  const has = option.costs ? fortuneOf(world, player) : null;
  return option.costs && has !== null && has < option.costs ? { key: NOTE.short, sum: option.costs } : null;
};
export const CARD_PROBLEM_TEXTS = Object.freeze({ gone: "This card is gone.", cannot: "You can't do that right now." });

/** He chooses `option` on the card `id`: { world } with all it brings, filed as a change of his own that he can undo; or { world, problem }. */
export const chooseLifeCard = (given, { id = "", option = "" } = {}, { player = "", date = "", round = 0, ai = false } = {}) => {
  const state = lifeCardsOf(given), open = state.open.find((one) => one.id === id && comesWith(one.card, ai) && stillSo(given, one)), card = open && cardOf(open.card), chosen = card && optionsOf(card).find((one) => one.key === option);
  if (!chosen || !isGameDate(date)) return { world: given, problem: CARD_PROBLEM_TEXTS.gone };
  if (wrong(given, player, chosen, open.facts)) return { world: given, problem: CARD_PROBLEM_TEXTS.cannot };
  const why = titleOf(card), told = { date, player, facts: { ...open.facts, by: id }, why }, better = chosen.else && barValue(given, chosen.else[0]) >= chosen.else[1] ? chosen.else : null;
  const done = { id, card: card.key, on: open.on, at: date, option, ...(better ? { as: better[2] } : {}), facts: open.facts };
  const start = { ...given, lifeCards: { ...state, open: state.open.filter((one) => one !== open), done: [...state.done, done].slice(-DONE_MOST) } };
  const paid = chosen.costs ? pay(chosen.costs)(start, told) : start, brings = (better ? better[3] : chosen).does, after = brings ? brings(paid, told) : paid;
  // (Whom he has met and who owes him builds him as the change is filed: growing.js.)
  const filed = withRecordChange(given, after, { source: "Card", date, round, player });
  const got = Math.round((fortuneOf(filed, player) ?? 0) - (fortuneOf(given, player) ?? 0));
  const had = new Set(normalizeCircle(given.circle).people.map((one) => one.id)), gains = [
    ...(got > 0 ? [{ money: got }] : []),
    ...ALL_BARS.map(({ key }) => ({ bar: key, by: Math.round((barValue(filed, key) - barValue(given, key)) * 10) / 10 })).filter((one) => one.by > 0),
    ...normalizeCircle(filed.circle).people.filter((one) => !had.has(one.id)).map((one) => ({ who: one.name })),
  ];
  return { world: { ...filed, lifeCards: { ...filed.lifeCards, done: filed.lifeCards.done.map((one) => (one.id === id ? { ...one, gains } : one)) } } };
};

/** Those waiting that weren't among `had` (their ids), as what running time brought: { id, date, title } (live/liveChain.js). */
export const cardsCame = (world, had) => lifeCardsOf(world).open.filter((one) => !had.has(one.id)).map((one) => ({ id: one.id, date: one.on, title: LIFE_CARD_TEXTS[one.card].title }));

// --- For the screen ------------------------------------------------------------------------------------------------------------------------------------------
/** The cards as GameUI/nativeEvents/EventCard.jsx shows them: those waiting, and what he answered today. */
export const lifeCardsShown = (world, { player = "", date = "", ai = false } = {}) => {
  const state = lifeCardsOf(world), row = personStatRow(world?.person, world?.character?.settings?.fortuneStat || "fortune"), money = (sum) => `${row?.prefix ?? "£"}${sum.toLocaleString("en-GB")}${row?.suffix || ""}`;
  const say = (key, facts = {}) => { const params = Object.fromEntries([...key.matchAll(/\{\{(\w+)\}\}/g)].map(([, slot]) => [slot, /^money\d+$/.test(slot) ? money(Number(slot.slice(5))) : String(facts[slot] ?? "")])); return { key, params, english: key.replace(/\{\{(\w+)\}\}/g, (_, slot) => params[slot]) }; };
  // (A bar's own name is one of the interface's words, which the screen puts into his language: cards.js partText.)
  const bar = (key, words, params) => ({ key, params, fallbacks: Object.fromEntries(Object.entries(words || {}).map(([slot, text]) => [slot, { text }])) });
  const shown = (one, status) => {
    const card = cardOf(one.card), words = LIFE_CARD_TEXTS[one.card], said = (key) => words.options[key];
    return { occurrenceId: one.id, status, audience: "private", dateText: formatGameDateReadable(one.on), date: one.on, title: say(words.title), body: say(words.body, one.facts),
      options: status === "pending" ? optionsOf(card).map((option) => {
        const no = wrong(world, player, option, one.facts);
        return { id: option.key, label: say(said(option.key).label, one.facts), enabled: !no, ...(option.costs && !option.said ? { hint: say(NOTE.costs, { sum: money(option.costs) }) } : {}),
          ...(no ? { reasonText: no.sum ? say(no.key, { sum: money(no.sum) }) : bar(no.key, no.words, no.params) } : {}) };
      }) : [],
      ...(status === "resolved" ? { chosen: { label: say(said(one.option).label, one.facts), outcome: say(said(one.as || one.option).outcome, one.facts),
        gains: list(one.gains).map((gain) => (gain.money ? say(NOTE.money, { sum: money(gain.money) }) : gain.who ? say(NOTE.joins, { who: gain.who }) : bar(NOTE.gains, { bar: labelOf(gain.bar) }, { by: String(gain.by) }))) } } : {}) };
  };
  return [...state.open.filter((one) => comesWith(one.card, ai) && stillSo(world, one)).map((one) => shown(one, "pending")), ...state.done.filter((one) => one.at === date).reverse().map((one) => shown(one, "resolved"))];
};
