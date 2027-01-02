/*! Open Historia — the days of people with plans of their own © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Once a week everybody's plans move: families come into the player's life, friends begin something, somebody who can't stand the player tries something, and
// what the player has under way comes off or doesn't. By a lot drawn from the game and the day, so that a month skipped at once and thirty days of one bring
// the same wherever the records stood the same. It works with the AI and without it; no AI is asked anything. Every number is on the Rules & AI page
// (rules/numbers.js SCHEMES).
//
// `landSchemes` after days have passed, `chooseScheme` for a card, `beginScheme` and `dropScheme` for the player's own, `schemeCardsShown` for the screen. Pure.
import { fortuneOf } from "../character.js";
import { normalizeCircle, withPerson } from "../circle.js";
import { addGameDays, compareGameDates, diffGameDays, formatGameDateReadable, gameDateDayNumber, isGameDate, parseGameDate } from "../gameDates.js";
import { playerIsPerson } from "../groups.js";
import { lot, pay } from "../lifeCards/effects.js";
import { personStatRow } from "../person.js";
import { withRecordChange } from "../recordChanges.js";
import { ruleHolds, ruleNumber } from "../rules/numbers.js";
import { drawnAs, nameBy } from "../space/age/locals.js";
import { hisCrew } from "../space/age/crewed.js";
import { ownShips } from "../space/age/pilot.js";
import { takenNames } from "../takenNames.js";
import { barValue } from "../yourStats.js";
import { pairAboard, troubleAboard, withFriendAboard, wouldCome } from "./aboard.js";
import { COMES, SCHEME_CARDS, withFamiliesInLine, withRow, withSchemes } from "./cards.js";
import { DONE_MOST } from "./kept.js";
import { earIn, familyOf, feelOf, first, friendsOf, holdOn, isSo, mindOf, peopleWithPlans, schemesOf, whoIs, YOU } from "./minds.js";
import { SCHEME_CARD_TEXTS, SCHEME_NOTE_TEXTS as NOTE, SCHEME_WORD_TEXTS as WORD } from "./texts.js";

export const STEPS = 4, KEEPS = 30, OPEN_MOST = 6;
export const AGAINST = Object.freeze(["name", "money", "friend", "crew"]), OWN = Object.freeze(["shop", "job", "ship"]), YOURS = Object.freeze(["win", "dig", "turn", "break"]);
const ABOUT = ["car", "birthday", "dog", "loan", "song", "chair"], GOES_FOR = { street: "money", seat: "friend", name: "name" };
const TRADES = ["builders", "haulage", "pubs", "paper", "garages"], SHOPS = ["cafe", "bookshop", "bakery", "workshop", "bar", "flowers"];
export const FAMILY_WANTS = Object.freeze(["street", "seat", "name", "peace"]);
const two = (n) => String(n).padStart(2, "0"), cap = (word) => word[0].toUpperCase() + word.slice(1), capped = (value, low = 5, high = 95) => Math.max(low, Math.min(high, Math.round(value)));
const moneyOf = (world, player) => { const has = fortuneOf(world, player); return Number.isFinite(has) ? has : null; };
// A round sum, as somebody would say it.
const round = (sum) => { const size = 10 ** Math.max(1, Math.floor(Math.log10(Math.max(10, sum))) - 1); return Math.max(20, Math.round(sum / size) * size); };
// (Everyday sums stay everyday ones, however rich the player is; the rules page says so for the one that is taken.)
const SUM_MOST = 1e6, SHOP_MOST = 15e4;
const shareOf = (world, player, part, most = SUM_MOST) => round(Math.min(most, Math.max(200, moneyOf(world, player) || 0) * part / 100));
const draws = (world, what) => lot(`${schemesOf(world).seed}|${what}`), among = (world, what, all) => all[Math.floor(draws(world, what) * all.length)];
// (The families have names, phones and lunch with customers.)
const modern = (date) => parseGameDate(date).year >= 1900;

// --- A card ------------------------------------------------------------------------------------------------------------------------------------------------
const named = (world, key, id) => { const one = id && whoIs(world, id), crew = !one && id ? hisCrew(world).find((each) => each.id === id) : null, name = one?.name || crew?.name || ""; return name ? { [`${key}Id`]: id, [key === "who" ? "name" : key]: first(name) } : {}; };
const familyNamed = (world, id) => { const family = familyOf(world, id); return family ? { family: family.name, familyId: family.id, trade: WORD[family.trade] } : {}; };
const deal = (world, card, on, seen, { who = "", other = "", helper = "", ...facts }, player) => {
  const all = { ...named(world, "who", who), ...familyNamed(world, who), ...named(world, "other", other), ...named(world, "helper", helper), ...facts };
  const next = withRow(world, "open", { card, on, seen, facts: all }, "scheme");
  return COMES[card] ? COMES[card](next, { date: on, player, facts: all, why: titleOf(card, all) }) : next;
};
const titleOf = (card, facts) => SCHEME_CARD_TEXTS[card].title.replace(/\{\{(\w+)\}\}/g, (_, key) => (/^(sum|half|share)$/.test(key) ? Number(facts[key]).toLocaleString("en-GB") : facts[key] ?? ""));
const gapOver = (world, date) => { const { last } = schemesOf(world); return !last || diffGameDays(last, date) >= ruleNumber(world, "sc-apart"); };
// A card that isn't the end of something: the day is kept, and for `key` too, where the same one shouldn't come again soon.
const counts = (world, date, key = "") => withSchemes(world, (kept) => ({ last: date, ...(key ? { given: { ...kept.given, [key]: date } } : {}) }));
const OWN_REST = 150, AGAINST_REST = 100;
const rested = (world, key, date, days) => { const on = schemesOf(world).given[key]; return !on || diffGameDays(on, date) >= days; };

// --- A family comes -----------------------------------------------------------------------------------------------------------------------------------------
const bornAt = (world, what, date, from, to) => { const age = from + Math.floor(draws(world, `${what}|age`) * (to - from + 1)), day = `${two(1 + Math.floor(draws(world, `${what}|month`) * 12))}-${two(1 + Math.floor(draws(world, `${what}|day`) * 28))}`; return `${Number(date.slice(0, -6)) - age - (day > date.slice(-5) ? 1 : 0)}-${day}`; };
export const withFamily = (world, date, player) => {
  const { families, ids } = schemesOf(world), at = `family|${families.length}`, id = `family-${ids + 1}`, taken = new Set([...takenNames(world, { player }), player, ...families.flatMap((one) => one.members.map((each) => each.name))].map((name) => name.toLowerCase()));
  // (A surname nobody here has.)
  const surnames = new Set([...taken].map((name) => name.split(" ").at(-1))); let surname = ""; for (let n = 0; !surname || (surnames.has(surname.toLowerCase()) && n < 40); n += 1) surname = nameBy([0, draws(world, `${at}|name|${n}`)]).split(" ").at(-1);
  const one = (n, is, from, to) => { const name = `${first(nameBy([draws(world, `${at}|${n}`), 0], "", taken))} ${surname}`; taken.add(name.toLowerCase()); return { id: `${id}:${n}`, name, drawn: drawnAs(name), is, born: bornAt(world, `${at}|${n}`, date, from, to) }; };
  const members = [one(0, "head", 50, 66), one(1, "child", 25, 29), one(2, "child", 30, 32), one(3, "sibling", 47, 63)], head = members[0];
  const trade = among(world, `${at}|trade`, [...TRADES, ...(ownShips(world).length || world.hisSpace?.age ? ["freight"] : [])].filter((key) => !families.some((each) => each.trade === key))), want = among(world, `${at}|want`, FAMILY_WANTS);
  const feel = ["kind", "loyal"].reduce((sum, key) => sum + (isSo(world, head.name, key) ? 10 : 0), 0) - ["ruthless", "greedy", "suspicious", "hotheaded"].reduce((sum, key) => sum + (isSo(world, head.name, key) ? 10 : 0), 0);
  const circle = withPerson(world.circle, { name: head.name, group: "people", stage: "known", title: `Head of the ${surname} family`, role: `Runs ${WORD[trade]}`, met: "They bought the building on your corner", since: date, lastSeen: date, born: head.born, drawn: head.drawn, standing: "neutral", noWants: true });
  const card = normalizeCircle(circle).people.find((each) => each.name === head.name);
  return withSchemes({ ...world, circle }, (kept) => ({ ids: kept.ids + 1, families: [...kept.families, { id, name: surname, trade, want, force: 40 + Math.floor(draws(world, `${at}|force`) * 21), feel, since: date, members: members.map((each, n) => (n || !card ? each : { ...each, card: card.id })) }] }));
};

// --- Theirs --------------------------------------------------------------------------------------------------------------------------------------------------
export const alive = (world) => schemesOf(world).families.filter((one) => !one.gone);
// Who could begin something this week, each with a weight.
const couldBegin = (world, date, player) => {
  const { running } = schemesOf(world), busy = new Set(running.map((one) => one.by)), friends = friendsOf(world, date), has = moneyOf(world, player), crew = hisCrew(world).filter((one) => one.ship), out = [];
  const against = (by, name, weight, want = "") => {
    const at = out.length;
    const sore = ["ruthless", "greedy", "hotheaded", "ambitious"].some((key) => isSo(world, name, key)) ? 1.5 : 1;
    if (friends.some((one) => one.id !== by)) { out.push([weight * sore, by, "name"]); out.push([weight * sore, by, "friend"]); }
    if (has !== null && has >= 200) out.push([weight * sore * (isSo(world, name, "greedy") ? 2 : 1), by, "money"]);
    if (crew.length) out.push([weight * sore, by, "crew"]);
    // (Nor are two people after the same thing of the player's in the same season.)
    out.push(...out.splice(at).filter(([, , kind]) => rested(world, `own-${kind}`, date, AGAINST_REST)));
    for (const row of out.slice(at)) row[0] *= GOES_FOR[want] === row[2] ? 3 : 1;
  };
  for (const family of alive(world)) {
    if (running.some((one) => familyOf(world, one.by)?.id === family.id)) continue;
    const feel = feelOf(world, family.id, date), by = among(world, `who|${family.id}|${date}`, family.members.filter((one) => !one.yours)); if (!by) continue;
    // (Whoever only wants peace begins half as often.)
    if (feel < 0 && ruleHolds(world, "sc-against") && !(family.want === "peace" && draws(world, `peace|${family.id}|${date}`) < 0.5)) against(by.id, by.name, 1 + -feel / 25, family.want);
  }
  for (const one of peopleWithPlans(world, date)) {
    if (busy.has(one.id)) continue; const feel = feelOf(world, one.id, date);
    if (feel <= -25 && ruleHolds(world, "sc-against")) against(one.id, one.name, 1 + -feel / 40);
    // (Somebody whose story has given them something to be after keeps to that.)
    if (feel >= 25 && !one.wants && !one.noWants && !one.deeds.some((deed) => diffGameDays(deed.date, date) < 365 && /^(Opened a|Got the better job)/.test(deed.text))) {
      const keen = isSo(world, one.name, "ambitious") ? 2 : 1;
      const fresh = (kind) => rested(world, `own-${kind}`, date, OWN_REST); // (Two friends aren't after the same thing in the same season.)
      if (has !== null && fresh("shop")) out.push([keen, one.id, "shop"]); if (fresh("job")) out.push([keen, one.id, "job"]);
      if (wouldCome(world, date).some((each) => each.id === one.id) && fresh("ship") && !schemesOf(world).given[`askShip:${one.id}`]) out.push([isSo(world, one.name, "brave") ? 3 : 1.5, one.id, "ship"]);
    }
  }
  return out;
};
const picked = (world, what, rows) => { let left = draws(world, what) * rows.reduce((sum, [weight]) => sum + weight, 0); return rows.find(([weight]) => (left -= weight) < 0) || rows.at(-1); };
const begun = (world, date, seen, player) => {
  const rows = couldBegin(world, date, player); if (!rows.length) return world;
  const [, by, kind] = picked(world, `begins|${date}`, rows), days = Math.max(7, ruleNumber(world, "sc-step") * 7), friends = friendsOf(world, date).filter((one) => one.id !== by), crew = hisCrew(world).filter((one) => one.ship);
  const other = kind === "friend" || kind === "name" ? among(world, `other|${date}`, friends)?.id : kind === "crew" ? [...crew].sort((a, b) => a.loyal - b.loyal)[0]?.id : "", title = kind === "shop" ? among(world, `shop|${by}|${date}`, SHOPS) : "";
  const sum = kind === "money" ? shareOf(world, player, ruleNumber(world, "sc-money")) : kind === "shop" ? shareOf(world, player, 10, SHOP_MOST) : 0, id = `plan-${schemesOf(world).ids + 1}`;
  const next = withRow(withSchemes(world, (kept) => ({ given: { ...kept.given, [`own-${kind}`]: date } })), "running", { by, to: AGAINST.includes(kind) ? YOU : by, kind, since: date, next: addGameDays(date, days), step: 0, known: !AGAINST.includes(kind), help: 0, ...(other ? { other } : {}), ...(sum ? { sum } : {}), ...(title ? { title } : {}) }, "plan");
  if (AGAINST.includes(kind)) { const ear = earIn(familyOf(next, by)); return ear ? heard(next, id, date, seen, player) : next; }
  return counts(deal(next, { shop: "askShop", job: "askJob", ship: "askShip" }[kind], date, seen, { who: by, scheme: id, ...(sum ? { sum } : {}), ...(title ? { shop: WORD[title] } : {}) }, player), date, kind === "ship" ? `askShip:${by}` : "");
};
// The player hears of a plan against them: from a family's own who talks, a friend, or in the street.
const heard = (world, id, date, seen, player) => {
  const plan = schemesOf(world).running.find((one) => one.id === id), family = familyOf(world, plan.by), ear = earIn(family), friends = friendsOf(world, date).filter((one) => one.id !== plan.other), helper = friends.length ? among(world, `hears|${id}`, friends) : null;
  const teller = ear ? WORD.earSaid.replace("{{helper}}", first(ear.name)).replace("{{family}}", family.name) : helper ? WORD.friendSaid.replace("{{helper}}", first(helper.name)) : WORD.streetSaid, sum = plan.sum || (plan.kind === "crew" ? round(hisCrew(world).find((one) => one.id === plan.other)?.pay || 500) : shareOf(world, player, 3));
  const next = withSchemes(world, (kept) => ({ running: kept.running.map((one) => (one.id === id ? { ...one, known: true } : one)) }));
  return deal(next, `heard${cap(plan.kind)}`, date, seen, { who: plan.by, other: plan.other, helper: helper?.id || "", teller, scheme: id, sum, half: round(sum / 2) }, player);
};
const noticed = (world, plan, date) => Math.min(100, ruleNumber(world, "sc-notice") + ruleNumber(world, "sc-friends") * Math.min(2, friendsOf(world, date).filter((one) => one.id !== plan.other && ["loyal", "suspicious"].some((key) => isSo(world, one.name, key))).length));
const moved = (world, plan, date, seen, player) => {
  const drop = (from) => withSchemes(from, (kept) => ({ running: kept.running.filter((one) => one.id !== plan.id) })), who = whoIs(world, plan.by), theirs = AGAINST.includes(plan.kind);
  // (Whoever is dead, gone or no longer about has no plans.)
  const crew = plan.kind === "crew" ? hisCrew(world).find((one) => one.id === plan.other) : null;
  if (!who || (who.card && who.card.status !== "active") || familyOf(world, plan.by)?.gone || (plan.kind === "crew" && !crew) || (["name", "friend"].includes(plan.kind) && !whoIs(world, plan.other)?.card)) return drop(world);
  const step = plan.step + 1;
  if (step < STEPS) {
    const next = withSchemes(world, (kept) => ({ running: kept.running.map((one) => (one.id === plan.id ? { ...one, step, next: addGameDays(date, Math.max(7, ruleNumber(world, "sc-step") * 7)) } : one)) }));
    return theirs && !plan.known && draws(world, `notice|${plan.id}|${step}`) * 100 < noticed(world, plan, date) ? heard(next, plan.id, date, seen, player) : next;
  }
  const next = withSchemes(drop(world), (kept) => ({ open: kept.open.filter((one) => one.facts.scheme !== plan.id) }));
  if (theirs) {
    const sum = plan.kind === "money" ? Math.min(plan.sum, Math.max(0, Math.floor(moneyOf(world, player) || 0))) : round(crew?.pay || 500); if (plan.kind === "money" && !sum) return next;
    return deal(next, `end${cap(plan.kind)}`, date, seen, { who: plan.by, other: plan.other, sum }, player);
  }
  if (plan.kind === "ship") return next;
  const won = draws(world, `ends|${plan.id}`) * 100 < capped((plan.kind === "shop" ? 45 : 40) + mindOf(world, who.name) * 8 + plan.help);
  const lent = plan.help === 25 && plan.sum; return deal(next, plan.kind === "shop" ? (won ? "wonShop" : "lostShop") : won ? "gotJob" : "missedJob", date, seen, { who: plan.by, ...(plan.title ? { shop: WORD[plan.title] } : {}), share: lent ? round(plan.sum * 1.3) : round((plan.sum || 200) * 0.1) }, player);
};

// --- The player's own ------------------------------------------------------------------------------------------------------------------------------------------
const GOOD_AT = Object.freeze({ win: "kind", dig: "suspicious", turn: "ruthless", break: "ambitious" }), BASE = Object.freeze({ win: 55, dig: 45, turn: 30, break: 35 });
/** How likely a plan of the player's is to come off: { n, why: [[words, by]] }. */
export const chanceOf = (world, { kind, who, with: friends = [] }, date) => {
  const one = whoIs(world, who); if (!one) return { n: 0, why: [] };
  const why = [["To begin with", BASE[kind]]], add = (said, by) => { if (Math.round(by)) why.push([said, Math.round(by)]); }, is = (key) => isSo(world, one.name, key), feel = feelOf(world, who, date);
  for (const id of friends) { const helper = whoIs(world, id); if (helper) add(`${first(helper.name)} helps`, 8 + 4 * mindOf(world, helper.name) + (isSo(world, helper.name, GOOD_AT[kind]) ? 10 : 0)); }
  if (kind === "win" || kind === "turn") add("What they think of you", feel / 4);
  if (is("suspicious")) add("Suspicious", -15); if (kind !== "break") add("How clever they are", -5 * mindOf(world, one.name));
  if (kind === "turn") { if (is("loyal")) add("Loyal", -20); if (is("greedy") || is("ambitious")) add(is("greedy") ? "Greedy" : "Ambitious", 15); }
  if (kind === "win" && is("kind")) add("Kind", 10);
  if (kind === "break") add("How strong the family is", (50 - (one.family?.force || 50)) / 2);
  add("Your Connections", (barValue(world, "connections") || 0) / 10);
  return { n: capped(why.reduce((sum, [, by]) => sum + by, 0)), why };
};
export const weeksOf = (world, friends) => Math.max(2, Math.round(ruleNumber(world, "sc-weeks")) - friends.length);
/** Whom a kind of plan can be about: cards and members of families, each { id, name }. */
export const targetsFor = (world, kind, date) => {
  const heads = alive(world).map((family) => ({ id: family.id, name: family.members[0].name, family })), members = alive(world).flatMap((family) => family.members.slice(1).filter((one) => !one.yours).map((one) => ({ id: one.id, name: one.name, family }))), people = peopleWithPlans(world, date);
  return kind === "turn" ? members : kind === "break" ? heads : kind === "dig" ? [...heads, ...people].filter((one) => !holdOn(world, one.id)) : [...heads, ...people.filter((one) => feelOf(world, one.id, date) < 60)];
};
export const SCHEME_PROBLEM_TEXTS = Object.freeze({ gone: "This card is gone.", cannot: "You can't do that right now.", most: "You have enough under way.", busy: "You are at that already." });
const withYours = (world, { kind, who, with: friends = [], date }) => {
  const helpers = friends.slice(0, 2), { n } = chanceOf(world, { kind, who, with: helpers }, date);
  return withRow(world, "yours", { kind, who, with: helpers, since: date, ends: addGameDays(date, weeksOf(world, helpers) * 7), chance: n }, "yours");
};
// (`file` false: whoever writes the change files it, as the People screen does.)
const filed = (world, next, { file, ...when }) => (file ? withRecordChange(world, next, { source: "Plans", ...when }) : next);
/** The player begins something: { world } or { world, problem }. */
export const beginScheme = (world, { kind = "", who = "", with: friends = [] } = {}, { player = "", date = "", round: at = 0, file = true } = {}) => {
  const mine = schemesOf(world).yours, can = new Set(friendsOf(world, date).map((one) => one.id));
  if (!YOURS.includes(kind) || !isGameDate(date) || !targetsFor(world, kind, date).some((one) => one.id === who) || friends.some((id) => !can.has(id) || id === who)) return { world, problem: SCHEME_PROBLEM_TEXTS.cannot };
  if (mine.some((one) => one.who === who && one.kind === kind)) return { world, problem: SCHEME_PROBLEM_TEXTS.busy };
  if (mine.length >= ruleNumber(world, "sc-yours")) return { world, problem: SCHEME_PROBLEM_TEXTS.most };
  return { world: filed(world, withYours(world, { kind, who, with: [...new Set(friends)], date }), { date, round: at, player, file }) };
};
export const dropScheme = (world, id, { player = "", date = "", round: at = 0, file = true } = {}) => (schemesOf(world).yours.some((one) => one.id === id) ? { world: filed(world, withSchemes(world, (kept) => ({ yours: kept.yours.filter((one) => one.id !== id) })), { date, round: at, player, file }) } : { world, problem: SCHEME_PROBLEM_TEXTS.cannot });
/** A friend comes to work on the player's ship: { world } or { world, problem }. */
export const friendAboard = (world, id, { ship = "", job = "", player = "", date = "", round: at = 0, file = true } = {}) => { const done = withFriendAboard(world, id, { ship, job, date }); return done.problem ? done : { world: filed(world, done.world, { date, round: at, player, file }) }; };
const finished = (world, mine, date, seen, player) => {
  const next = withSchemes(world, (kept) => ({ yours: kept.yours.filter((one) => one.id !== mine.id) })), one = whoIs(world, mine.who); if (!one || one.family?.gone || (one.card && one.card.status !== "active")) return next;
  const won = draws(world, `yours|${mine.id}|${mine.ends}`) * 100 < mine.chance, head = mine.kind === "break" ? one.family?.id || mine.who : mine.who;
  return deal(next, `${mine.kind}${won ? "Done" : "Lost"}`, date, seen, { who: head, ...(mine.kind === "break" ? { sum: shareOf(world, player, 8) } : {}) }, player);
};

// --- The days -------------------------------------------------------------------------------------------------------------------------------------------------
const week = (given, date, seen, player) => {
  let world = given;
  for (const mine of schemesOf(world).yours.filter((one) => compareGameDates(one.ends, date) <= 0)) world = finished(world, mine, date, seen, player);
  for (const plan of schemesOf(world).running.filter((one) => compareGameDates(one.next, date) <= 0)) if (schemesOf(world).running.some((one) => one.id === plan.id)) world = moved(world, plan, date, seen, player);
  // A family with nothing left goes.
  for (const family of alive(world).filter((one) => one.force <= 0)) world = withSchemes(deal(world, "gone", date, seen, { who: family.id, sum: shareOf(world, player, 5) }, player), (kept) => ({ families: kept.families.map((one) => (one.id === family.id ? { ...one, gone: date } : one)), running: kept.running.filter((one) => familyOf(world, one.by)?.id !== family.id), yours: kept.yours.filter((one) => familyOf(world, one.who)?.id !== family.id) }));
  if (gapOver(world, date)) {
    const kept = schemesOf(world), due = Math.round(ruleNumber(world, "sc-families")), strong = alive(world);
    if (modern(date) && kept.families.length < due && diffGameDays(kept.began, date) >= 28 + 75 * kept.families.length) { world = withFamily(world, date, player); return counts(deal(world, kept.families.length ? "arrivesToo" : "arrives", date, seen, { who: schemesOf(world).families.at(-1).id }, player), date); }
    const trouble = troubleAboard(world), pair = pairAboard(world), lots = draws(world, `week|${date}`) * 100;
    if (trouble && rested(world, "aboardWarn", date, 90)) return counts(deal(world, "aboardWarn", date, seen, { who: trouble.who.circle, other: trouble.other.id, sum: round(trouble.other.pay || 500) }, player), date, "aboardWarn");
    if (pair && lots < 5 && rested(world, "aboardQuarrel", date, 120)) return counts(deal(world, "aboardQuarrel", date, seen, { who: pair.who.id, other: pair.other.id }, player), date, "aboardQuarrel");
    if (strong.length > 1 && lots < 9 && rested(world, "between", date, 240)) return counts(deal(world, "between", date, seen, { who: strong[0].id, other: strong[1].id }, player), date, "between");
    const fond = strong.find((one) => feelOf(world, one.id, date) >= 20); if (fond && lots < 14 && moneyOf(world, player) !== null && rested(world, "offer", date, 180)) return counts(deal(world, "offer", date, seen, { who: fond.id, sum: shareOf(world, player, 10) }, player), date, "offer");
    const friends = friendsOf(world, date), devoted = friends.filter((one) => feelOf(world, one.id, date) >= 45 && ["loyal", "brave", "kind"].some((key) => isSo(world, one.name, key)));
    if (devoted.length && lots < 19 && rested(world, "forYou", date, 300)) return counts(deal(world, "forYou", date, seen, { who: among(world, `true|${date}`, devoted).id }, player), date, "forYou");
    if (friends.length > 1 && lots < 23 && rested(world, "quarrel", date, 200)) { const one = among(world, `row|${date}`, friends), other = among(world, `row2|${date}`, friends.filter((each) => each !== one)); return counts(deal(world, "quarrel", date, seen, { who: one.id, other: other.id, about: WORD[among(world, `about|${date}`, ABOUT)] }, player), date, "quarrel"); }
  }
  const open = schemesOf(world).running;
  if (gapOver(world, date) && open.length < ruleNumber(world, "sc-most") && draws(world, `start|${date}`) * 100 < ruleNumber(world, "sc-start")) world = begun(world, date, seen, player);
  return world;
};
/** The days from `from` to `to` have passed. The same world where the player isn't a person. */
export const landSchemes = (given, { player = "", from = "", to = "", seed = "" } = {}) => {
  if (![from, to].every(isGameDate) || compareGameDates(to, from) <= 0 || !playerIsPerson(given, player)) return given;
  const was = schemesOf(given); let world = { ...given, schemes: { ...was, seed: was.seed || String(Math.floor(lot(`${seed}|${player}|${from}|plans`) * 1e9)), began: was.began || from } };
  for (let day = gameDateDayNumber(from) + 1, date = addGameDays(from, 1); compareGameDates(date, to) <= 0; day += 1, date = addGameDays(date, 1)) if (((day % 7) + 7) % 7 === 0) world = week(world, date, to, player);
  world = withSchemes(world, (kept) => ({ open: kept.open.filter((one) => diffGameDays(isGameDate(one.seen) ? one.seen : one.on, to) <= KEEPS).slice(-OPEN_MOST) }));
  return withFamiliesInLine(world, to);
};

// --- A choice ----------------------------------------------------------------------------------------------------------------------------------------------------
const optionsOf = (card) => SCHEME_CARDS[card].map(([key, more]) => ({ key, ...more }));
const wrong = (world, player, option, facts) => {
  if (option.needs === "helper" && !facts.helperId) return { key: NOTE.nobody }; if (option.needs === "hold" && !holdOn(world, facts.whoId)) return { key: NOTE.nothing }; if (option.needs === "ship" && !ownShips(world).length) return { key: NOTE.off };
  const has = option.costs ? moneyOf(world, player) : null; return option.costs && has !== null && has < facts[option.costs] ? { key: NOTE.short, sum: facts[option.costs] } : null;
};
/** The player answers a card: { world } with all it brings, filed as a change they can undo; or { world, problem }. */
export const chooseScheme = (given, { id = "", option = "" } = {}, { player = "", date = "", round: at = 0 } = {}) => {
  const state = schemesOf(given), open = state.open.find((one) => one.id === id), chosen = open && optionsOf(open.card).find((one) => one.key === option);
  if (!chosen || !isGameDate(date)) return { world: given, problem: SCHEME_PROBLEM_TEXTS.gone }; if (wrong(given, player, chosen, open.facts)) return { world: given, problem: SCHEME_PROBLEM_TEXTS.cannot };
  const told = { date, player, facts: { ...open.facts, by: id }, why: titleOf(open.card, open.facts), begin: (world, what) => (whoIs(world, what.who) && schemesOf(world).yours.length < ruleNumber(world, "sc-yours") ? withYours(world, what) : world) };
  const lost = Boolean(chosen.odds) && lot(`${state.seed}|${id}|${option}`) * 100 >= chosen.odds(given, told);
  const start = withSchemes(given, (kept) => ({ open: kept.open.filter((one) => one.id !== id), done: [...kept.done, { ...open, at: date, option, ...(lost ? { lost: true } : {}) }].slice(-DONE_MOST) }));
  const paid = chosen.costs && moneyOf(given, player) !== null ? pay(open.facts[chosen.costs])(start, told) : start;
  return { world: withRecordChange(given, withFamiliesInLine((lost ? chosen.lost : chosen.does)(paid, told), date), { source: "Card", date, round: at, player }) };
};

// --- For the screen -------------------------------------------------------------------------------------------------------------------------------------------------
/** The cards as GameUI/nativeEvents/EventCard.jsx shows them: those waiting, and what was answered today. */
export const schemeCardsShown = (world, { player = "", date = "" } = {}) => {
  const state = schemesOf(world), row = personStatRow(world?.person, world?.character?.settings?.fortuneStat || "fortune"), money = (sum) => `${row?.prefix ?? "£"}${Number(sum || 0).toLocaleString("en-GB")}${row?.suffix || ""}`;
  const say = (key, facts = {}) => { const params = Object.fromEntries([...key.matchAll(/\{\{(\w+)\}\}/g)].map(([, slot]) => [slot, ["sum", "half", "share"].includes(slot) ? money(facts[slot]) : String(facts[slot] ?? "")])); return { key, params, english: key.replace(/\{\{(\w+)\}\}/g, (_, slot) => params[slot]) }; };
  const shown = (one, status) => {
    const words = SCHEME_CARD_TEXTS[one.card], facts = one.card === "between" ? { ...one.facts, other: familyOf(world, one.facts.otherId)?.name } : one.facts;
    return { occurrenceId: one.id, status, audience: "private", dateText: formatGameDateReadable(one.on), date: one.on, title: say(words.title, facts), body: say(words.body, facts),
      options: status === "pending" ? optionsOf(one.card).map((option) => { const no = wrong(world, player, option, facts); return { id: option.key, label: say(words.options[option.key].label, facts), enabled: !no, ...(option.odds && !no ? { hint: say(NOTE.chance, { n: option.odds(world, { facts }) }) } : {}), ...(no ? { reasonText: no.sum ? say(no.key, { sum: no.sum }) : say(no.key) } : {}) }; }) : [],
      ...(status === "resolved" ? { chosen: { label: say(words.options[one.option].label, facts), outcome: say(words.options[one.option][one.lost ? "lost" : "outcome"], facts), gains: [] } } : {}) };
  };
  return [...state.open.map((one) => shown(one, "pending")), ...state.done.filter((one) => one.at === date).reverse().map((one) => shown(one, "resolved"))];
};
/** Those waiting that weren't among `had` (their ids), as what running time brought: { id, date, title } (live/liveChain.js). */
export const schemesCame = (world, had) => schemesOf(world).open.filter((one) => !had.has(one.id)).map((one) => ({ id: one.id, date: one.on, title: schemeCardsShown({ ...world, schemes: { ...schemesOf(world), open: [one], done: [] } })[0].title.english }));
