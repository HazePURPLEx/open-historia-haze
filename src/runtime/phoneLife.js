/*! Open Historia — what his phone's apps read and do © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "every app … just shows you things, and you can't do anything in them" (the phone plan, HazePURPLEx, 2026-12-16). What
// the Calendar, Bank, Maps, News, Business, Gifts and Memories apps (GameUI/phone*.jsx) work out and change, from the
// records the rest of the game keeps: nothing here is a record of its own, and nothing here asks the AI.
//
// Pure, and runs in bare node.

import { spaceAYear } from "./space/program.js";
import { allowancesFor } from "./affairs.js";
import { aiTakings } from "./ais.js";
import { giftRoyaltiesFor } from "./paragonsLedger.js";
import { ageOn, bornFromAge, hasStopped, isAgeless, normalizeBorn } from "./ages.js";
import { CIRCLE_MOST, STAGES, isStranger, knowsAge, normalizeCircle, withPerson } from "./circle.js";
import { researchAYear } from "./science.js";
import { seatsAYear } from "./seatPay.js";
import { fileCharacterReply, fortuneOf, normalizeCharacter, purseOf, withMoneyOut, yearlyMoney } from "./character.js";
import { pressOfficerOf } from "./press.js";
import { provinceOfBranch } from "./ventureAbroad.js";
import { turfPaymentsFor } from "./warlordsLedger.js";
import { tradeMonth } from "./turf/trade.js";
import { firmSays } from "./firmSays.js";
import { keepAYear, keepPart } from "./units.js";
import { familyDays } from "./expecting.js";
import { addGameDays, diffGameDays, formatGameDateReadable, isGameDate } from "./gameDates.js";
import { normalizeHousehold, withGifts, withRecord } from "./household.js";
import { normalizeSchedule, weeksPlan, whenInDay } from "./schedule.js";
import { datingMatch, withDateSeen } from "./phoneGroups.js";
import { mirrorNamed, mirrorsOf } from "./mirrors.js";
import { saidUnderAge, underAges } from "./sceneGate.js";
import { followersYear } from "./religions/says.js";
import { normalizePhone, strangerToHim, textThreadWith, withText } from "./phoneTexts.js";
import { GROWING_STAGES, VENTURE_KINDS, boostOf, stageNow, hisOwnBusinesses, capacityOf, expectedMonthly, isClientWork, isPlace, monthInAll, normalizeVentures, payerOf, priceOver, reachOf, routinesOf, shareOf, staffCover, staffNeeded, unitOf, venturesOwners, withAiStaff } from "./ventures.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 400) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const fold = (value) => clean(value, 200).toLocaleLowerCase();
const cents = (value) => Math.round((Number(value) || 0) * 100) / 100;

// --- Calendar -------------------------------------------------------------------------------------------

// Whether he has no number of hers: nothing between them, no match on the dating app, and not one of the Mirrors, who know him from before.
export const noNumberOf = (world, person) => isStranger(person) && strangerToHim(world, person.name) && !datingMatch(world?.phone, person.name) && !mirrorNamed(mirrorsOf(world), person.name);
// The birthdays of the living on his cards in the `days` from `today`, soonest first: [{ name, date, turns, days }].
// Only those whose day is known: a year alone has none.
// (Of those he knows well enough to know it: circle.js knowsAge.)
export const birthdaysAhead = (circle, today, days = 60) => {
  if (!isGameDate(today)) return [];
  const year = Number(today.match(/^-?\d+/)[0]);
  return normalizeCircle(circle).people.filter((person) => person.status !== "dead" && knowsAge(person)).map((person) => {
    const born = normalizeBorn(person.born).match(/^-?\d+-(\d{2})-(\d{2})$/);
    if (!born) return null;
    // (One born on 29 February keeps it on the 28th where the year has no 29th.)
    const day = [year, year + 1].map((on) => `${on}-${born[1]}-${born[2]}`).map((date) => (isGameDate(date) ? date : date.replace(/\d\d$/, "28"))).find((date) => isGameDate(date) && diffGameDays(today, date) >= 0);
    const away = day ? diffGameDays(today, day) : Infinity;
    return away <= days ? { name: person.name, date: day, turns: hasStopped(person, day) || isAgeless(person) ? null : ageOn(person.born, day), days: away } : null;
  }).filter(Boolean).sort((a, b) => a.days - b.days);
};
// The next fourteen days he has something on, and what comes round every day said once: { every: [what], days: [{ date,
// where (only where it is not his usual place), plans, items, birthdays, family (only where there is any) }] }.
export const CALENDAR_DAYS = 14;
// `votes`: what is voted on (votes.js voteDays): each on its day, and those after the fortnight in `later`.
export const calendarOf = (world, today, days = CALENDAR_DAYS, votes = []) => {
  if (!isGameDate(today)) return { every: [], days: [], later: [] };
  const span = weeksPlan(world, today, Math.ceil(days / 7)).slice(0, days);
  const seen = new Map();
  for (const day of span) for (const item of day.items) if (item.kind !== "plan") seen.set(item.id, (seen.get(item.id) || 0) + 1);
  const daily = new Set([...seen].filter(([, count]) => count >= span.filter((day) => !day.away).length && count > 1).map(([id]) => id));
  const usual = normalizeSchedule(world?.schedule).settings.home || span[0]?.where || "";
  const birthdays = birthdaysAhead(world?.circle, today, days - 1);
  // Scans, a baby due, his children's birthdays (expecting.js).
  const family = familyDays(world, today, days);
  const plans = new Map(normalizeSchedule(world?.schedule).plans.map((plan) => [plan.id, plan]));
  return {
    every: [...new Set(span.flatMap((day) => day.items.filter((item) => daily.has(item.id)).map((item) => item.what)))],
    days: span.map((day, index) => ({
      date: day.date, index,
      where: day.away ? clean(day.away.where) || clean(day.away.why) : day.where && fold(day.where) !== fold(usual) ? day.where : "", away: Boolean(day.away),
      plans: day.items.filter((item) => item.kind === "plan").map((item) => plans.get(item.id)).filter(Boolean),
      items: day.items.filter((item) => item.kind !== "plan" && !daily.has(item.id)),
      birthdays: birthdays.filter((entry) => entry.date === day.date),
      votes: votes.filter((vote) => vote.date === day.date),
      ...(family.some((entry) => entry.date === day.date) ? { family: family.filter((entry) => entry.date === day.date) } : {}),
    })).filter((day) => day.index === 0 || day.where || day.away || day.plans.length || day.items.length || day.birthdays.length || day.votes.length || day.family),
    later: votes.filter((vote) => diffGameDays(today, vote.date) >= span.length),
  };
};
// The next plan of his still to come, today's too; null for none.
export const nextUp = (schedule, today) => (isGameDate(today)
  ? normalizeSchedule(schedule).plans.find((plan) => plan.status === "planned" && diffGameDays(today, plan.date) >= 0) || null : null);
// How a day reads from today: "Today", "Tomorrow", "Friday", else "" (the caller says its date).
const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const dayWord = (date, today) => {
  const away = diffGameDays(today, date);
  return away === 0 ? "Today" : away === 1 ? "Tomorrow" : away > 1 && away < 7 ? WEEKDAYS[((diffGameDays("2001-01-01", date) % 7) + 7) % 7] : "";
};

// --- Money and gifts ------------------------------------------------------------------------------------

// What his turf and what he runs on it bring in a year as they stand, in cash, but for turf that one of his identities runs (turf/trade.js).
const streetsAYear = (world, date) => {
  const to = isGameDate(date) ? addGameDays(date, 365) : "";
  return Math.round((to ? turfPaymentsFor(world?.character, date, to).filter((one) => !one.to).reduce((sum, one) => sum + one.amount, 0) : 0) + tradeMonth(world, "", { his: true }) * 12);
};
// What comes in untaxed and by the day, for him and not for one of his identities: royalties on his gifts and what a lover pays him (GitHub report 249).
const paidByTheDay = (world, date) => {
  const to = isGameDate(date) ? addGameDays(date, 365) : "";
  return to ? [...giftRoyaltiesFor(world?.character, date, to), ...allowancesFor(world?.household, date, to)].filter((one) => !one.to).reduce((sum, one) => sum + one.amount, 0) : 0;
};
// What a year brings him and costs him, by the whole of his records: { in, out, tax, own }. The one sum for the Overview, the Wealth page and
// the phone's Bank, which each left something else out (BUGS.md B-64).
export const moneyAYear = (world, player = "", { date = "" } = {}) => {
  const own = hisOwnBusinesses(world, player, { date }), streets = streetsAYear(world, date), sums = yearlyMoney(world?.character, player, { press: pressOfficerOf(world)?.salary || 0, units: keepAYear(world?.hisUnits, date, keepPart(world)), own, space: spaceAYear(world, date), seats: seatsAYear(world, date), given: followersYear(world, date) + paidByTheDay(world, date), trading: aiTakings(world?.character, 365).reduce((sum, one) => sum + one.amount, 0), date });
  const research = researchAYear(world?.science, normalizeCharacter(world?.character).settings.fortuneStat);
  return { ...sums, in: sums.in + streets, out: sums.out + research, own, streets, research };
};
// Whom he can send something to: the living on his cards he has met or texts, by name.
export const reachablePeople = (world) => normalizeCircle(world?.circle).people
  .filter((person) => person.status !== "dead" && (person.stage || person.group !== "people"))
  .sort((a, b) => String(b.lastSeen || "").localeCompare(String(a.lastSeen || "")) || a.name.localeCompare(b.name));
const withDeed = (world, name, text, date) => {
  const circle = normalizeCircle(world?.circle);
  const card = circle.people.find((person) => fold(person.name) === fold(name));
  return card ? { ...world, circle: withPerson(circle, { ...card, deeds: [...card.deeds, { date, text }].slice(-CIRCLE_MOST.deeds) }) } : world;
};
// Money sent from his bank to someone: out of his Fortune, on his statement, and in their conversation, where whoever
// answers next reads it. Never more than he has. { world, paid, problem }
export const sendMoney = (world, player, { to = "", amount = 0, note = "", date = "", round = 0, role = "", prefix = "", suffix = "" } = {}) => {
  const name = clean(to, 60);
  const sum = cents(amount);
  if (!name || !(sum > 0)) return { world, paid: 0, problem: "Say who it's for and how much." };
  const { name: payer, bank: has } = purseOf(world, player);
  if (has === null || !(Number(has) >= sum)) return { world, paid: 0, problem: "You don't have that much." };
  const why = clean(note, 120);
  const out = withMoneyOut(world, player, { amount: sum, text: `Sent to ${name}${why ? `: ${why}` : ""}`, date, from: payer });
  if (!(out.paid > 0)) return { world, paid: 0, problem: "Your bank couldn't send it." };
  const said = `${prefix}${out.paid.toLocaleString("en-GB", { maximumFractionDigits: 2 })}${suffix}`;
  const phone = withText(out.world.phone, { author: name, role }, { from: "player", text: why || `Sent ${said}`, date, round, sent: said });
  return { world: { ...out.world, phone }, paid: out.paid, problem: "" };
};
// Cash out of the bank into his pocket, his own or that of the identity he wears (HazePURPLEx, 2026-12-25), as the Advisor's own line files it.
// Never more than the bank holds. { world, taken, problem }
export const takeOutCash = (world, player, { amount = 0, date = "" } = {}) => {
  const sum = cents(amount), { bank, cash } = purseOf(world, player);
  if (!(sum > 0)) return { world, taken: 0, problem: "Say how much." };
  if (bank === null || !(Number(bank) >= sum)) return { world, taken: 0, problem: "You don't have that much in the bank." };
  const next = fileCharacterReply(world, `[CHARACTER] cash withdraw | amount: ${sum}`, { player, date }).world;
  return { world: next, taken: cents(purseOf(next, player).cash - cash), problem: "" };
};
// And back: the cash he has on him paid into his bank, which only the Advisor could do (BUGS.md B-547). { world, paid, problem }
export const payInCash = (world, player, { amount = 0, date = "" } = {}) => {
  const sum = cents(amount), { bank, cash } = purseOf(world, player);
  if (!(sum > 0)) return { world, paid: 0, problem: "Say how much." };
  if (bank === null || !(Number(cash) >= sum)) return { world, paid: 0, problem: "You don't have that much in cash." };
  const next = fileCharacterReply(world, `[CHARACTER] cash deposit | amount: ${sum}`, { player, date }).world;
  return { world: next, paid: cents(cash - purseOf(next, player).cash), problem: "" };
};
// What the Gifts app offers, with what each costs; anything else he names himself at his own price.
export const GIFTS = Object.freeze([
  { item: "Bunch of flowers", price: 45 }, { item: "Box of chocolates", price: 25 }, { item: "Book", price: 15 }, { item: "Bottle of champagne", price: 55 },
  { item: "Perfume", price: 85 }, { item: "Spa day", price: 140 }, { item: "Silver necklace", price: 220 }, { item: "Designer handbag", price: 1400 }, { item: "Gold watch", price: 3200 },
]);
// A gift bought and sent: paid from his bank, on her profile and the chronicle where the household knows her, among what
// has happened on their card, and in their conversation for them to answer. { world, paid, problem }
export const sendGift = (world, player, { to = "", item = "", price = 0, note = "", date = "", round = 0, role = "" } = {}) => {
  const name = clean(to, 60);
  const what = clean(item, 120);
  const sum = cents(price);
  if (!name || !what || !(sum > 0)) return { world, paid: 0, problem: "Pick who it's for, what it is and what it costs." };
  const { name: payer, bank: has } = purseOf(world, player);
  if (has === null || !(Number(has) >= sum)) return { world, paid: 0, problem: "You don't have that much." };
  const out = withMoneyOut(world, player, { amount: sum, text: `Gift for ${name}: ${what}`, date, from: payer });
  if (!(out.paid > 0)) return { world, paid: 0, problem: "Your bank couldn't pay for it." };
  const kept = out.world.household ? withGifts(out.world.household, [{ item: what, to: name, date }], { date, under: underAges(out.world, date) }) : null;
  const next = withDeed(kept?.given.length ? { ...out.world, household: kept.household } : out.world, name, `was sent a gift: ${what}`, date);
  const said = clean(note, 300);
  return { world: { ...next, phone: withText(next.phone, { author: name, role }, { from: "player", text: said || what, date, round, gift: what, waits: true }) }, paid: out.paid, problem: "" };
};

// --- Maps and News --------------------------------------------------------------------------------------

// His places, each once: home, his properties, where his businesses are based, what his schedule takes him to, and where
// he is meeting people in the next fortnight. [{ name, what, kind, near, province }], the last two for a province: its country, and its id on the map.
export const placesOf = (world, { home = "", today = "" } = {}) => {
  const character = normalizeCharacter(world?.character);
  const schedule = normalizeSchedule(world?.schedule);
  const places = [];
  const add = (kind, name, what, more = {}) => { const place = clean(name, 120); if (place && !places.some((entry) => entry.kind === kind && fold(entry.name) === fold(place) && entry.what === what)) places.push({ kind, name: place, what, ...more }); };
  for (const plan of schedule.plans) {
    const away = isGameDate(today) ? diffGameDays(today, plan.date) : -1;
    if (plan.status === "planned" && plan.where && away >= 0 && away <= CALENDAR_DAYS) add("plan", plan.where, [plan.what, [dayWord(plan.date, today) || formatGameDateReadable(plan.date, "D MMM"), whenInDay(plan)].filter(Boolean).join(", "), plan.with].filter(Boolean).join(" · "));
  }
  if (home) add("home", home, "Home");
  for (const item of character.possessions.filter((entry) => entry.category === "Properties" && !entry.secret)) add("property", item.location || item.name, item.location ? item.name : "Yours");
  for (const firm of character.businesses.filter((entry) => entry.location && !["closed", "sold"].includes(entry.status))) add("business", firm.location, firm.name);
  // (And those he owns himself, in the province the Political map has them in: BUGS.md B-70.)
  for (const venture of normalizeVentures(world?.ventures).ventures.filter((one) => one.stage !== "closed")) { const province = provinceOfBranch(venture), [country, name] = province.split("|"); if (name) add("business", name, venture.name, { near: country, province }); }
  for (const entry of schedule.entries.filter((row) => row.active)) {
    if (entry.kind === "place") add("regular", entry.what, entry.every);
    else if (entry.where) add("regular", entry.where, `${entry.what} (${entry.every})`);
  }
  return places;
};
// The public events that are about him: marked his, or naming him or one of his companies or ventures in full.
export const storiesAboutHim = (events, world, player = "") => {
  const names = [player, ...normalizeCharacter(world?.character).businesses.filter((firm) => !firm.secret).map((firm) => firm.name), ...normalizeVentures(world?.ventures).ventures.map((venture) => venture.name)].map((name) => clean(name, 120)).filter((name) => name.length > 2);
  const says = (event) => { const text = ` ${event?.title ?? ""} ${event?.description ?? ""} `; return names.some((name) => text.includes(name)); };
  return list(events).filter((event) => event?.playerRelated === true || says(event));
};

// --- Business -------------------------------------------------------------------------------------------

// Each of his ventures as the Business app tells it, biggest first, with what wants his attention in plain words:
// [{ venture, people, unit, month, share, account, gained, alerts: [text] }]. The figures are the Ventures screen's own.
export const businessesOf = (world, player = "") => {
  const owners = venturesOwners(world, player);
  const character = normalizeCharacter(world?.character);
  const routines = routinesOf(world);
  return normalizeVentures(world?.ventures).ventures.filter((venture) => venture.stage !== "closed").map((saved) => {
    const venture = withAiStaff(saved, routines);
    const boost = boostOf(venture, owners);
    const share = shareOf(venture, owners);
    const payer = payerOf(venture, owners);
    const month = monthInAll(venture, boost) * share;
    const growing = GROWING_STAGES.includes(venture.stage) || venture.stage === "fading";
    const grows = growing ? expectedMonthly(venture, { boost, routines }) : 0;
    const needed = staffNeeded(venture, boost);
    const alerts = [];
    if (venture.last?.short > 0) alerts.push("It couldn't pay all its bills last time.");
    // (A new player's first studio paid a wage every week for three weeks and never opened, and nothing told him: 24 December 2026.)
    if (venture.stage === "building" && !venture.launch && venture.staff > 0) alerts.push("It isn't open yet. It pays its staff and earns nothing until you launch it.");
    const holds = payer.company ? character.businesses.find((firm) => fold(firm.name) === fold(payer.company))?.bank ?? 0 : payer.identity ? null : fortuneOf(world, player);
    if (growing && month < 0) alerts.push(firmSays(venture, { owners, routines, held: holds })?.says || "It's losing money.");
    const short = needed > 0 && staffCover(venture, boost) < 1 ? `Short of staff: it has ${Number(venture.staff) || 0} and needs ${needed}.` : "";
    if (short) alerts.push(short);
    // (One that grows past what its people can look after stops there, and falls back, month after month: said before it does.)
    const soon = grows > 0 && !short ? staffNeeded({ ...venture, audience: venture.audience + grows }, boost) : 0;
    if (soon > (Number(venture.staff) || 0)) alerts.push(`It's about to outgrow its people. With ${soon} on its staff it would keep growing.`);
    if (growing && venture.quality < 40) alerts.push(grows > 0 ? "Its quality is low, so fewer people stay." : "Its quality is low, so people are leaving.");
    if ((isPlace(venture) || isClientWork(venture)) && priceOver(venture) > 1.05) alerts.push("It charges more than people think it's worth.");
    // (One this full gains and loses a few from count to count, with no room for more: that is not shrinking.)
    const full = (isPlace(venture) || isClientWork(venture)) && venture.audience >= reachOf(venture) * 0.95;
    if (full) alerts.push(isPlace(venture) ? "It's full. A new location would let it grow." : "It's full. More staff would let it take on clients.");
    const held = capacityOf(venture, boost);
    if (Number.isFinite(held) && held > 0 && venture.last?.lost > 0) alerts.push("It turned orders away last time.");
    const shrinks = grows < 0 && !(full && venture.stage !== "fading");
    if (growing && shrinks) alerts.push("It's shrinking.");
    return {
      venture, stage: stageNow(venture, shrinks ? grows : 0), people: venture.audience, unit: unitOf(venture) || VENTURE_KINDS[venture.kind]?.unit || "customers", month: cents(month), grows: Math.round(grows), share, gained: Number(venture.last?.gained) || 0, alerts, short,
      account: payer.company ? { name: payer.company, bank: character.businesses.find((firm) => fold(firm.name) === fold(payer.company))?.bank ?? 0 } : null,
    };
  }).sort((a, b) => b.month - a.month);
};
// His companies that keep their own account: [{ name, bank, books (newest first) }].
export const companyAccounts = (world) => normalizeCharacter(world?.character).businesses.filter((firm) => firm.account && !firm.secret && !["closed", "sold"].includes(firm.status))
  .map((firm) => ({ name: firm.name, bank: firm.bank || 0, books: [...list(firm.books)].reverse() }));

// --- Memories -------------------------------------------------------------------------------------------

// Him and one person, oldest first, from what the records date: when they met, each thing they have been to each other,
// what has happened (their card's deeds), gifts, plans that came off, and the household's chronicle where it names her.
// [{ date, kind, text }]; what has no day stands first.
const STAGE_MEMORY = { met: "You met", known: "You got to know each other", talking: "You started talking", dating: "You started dating", girlfriend: "She became your girlfriend", wife: "You married", ex: "It ended", friend: "You became friends", family: "" };
// (`memoriesIn` reads the world once for everyone asked about: the phone asks for all of them together.)
export const memoriesIn = (world) => {
  const { people } = normalizeCircle(world?.circle), h = normalizeHousehold(world?.household), { threads } = normalizePhone(world?.phone);
  const done = normalizeSchedule(world?.schedule).plans.filter((plan) => plan.status === "done");
  const chronicle = h.chronicle.map((entry) => ({ ...entry, folded: ` ${fold(entry.text)} ` }));
  return (name) => memoriesWith({ card: people.find((person) => fold(person.name) === fold(name)), h, threads, done, chronicle }, name);
};
export const memoriesOf = (world, name) => memoriesIn(world)(name);
const memoriesWith = ({ card, h, threads, done, chronicle }, name) => {
  if (!card) return [];
  const rows = [];
  const add = (date, kind, text) => { const said = clean(text, 600); if (said && !rows.some((row) => row.text === said && row.date === date)) rows.push({ date: isGameDate(date) ? date : "", kind, text: said }); };
  if (card.met) add(card.since, "met", `You met: ${card.met}`);
  for (const entry of card.stages) if (STAGES.includes(entry.stage) && entry.date && !(entry.stage === "met" && card.met)) add(entry.date, "stage", STAGE_MEMORY[entry.stage]);
  const gifts = list(h.profiles.find((profile) => fold(profile.name) === fold(name))?.gifts);
  for (const gift of gifts) add(gift.date, "gift", `You gave them ${gift.quantity > 1 ? `${gift.quantity}× ` : ""}${gift.item}`);
  for (const deed of card.deeds) if (!/^was sent a gift: /.test(deed.text) || !gifts.some((gift) => deed.text === `was sent a gift: ${gift.item}`)) add(deed.date, "deed", `${card.name.split(/\s+/)[0]} ${deed.text}`);
  for (const plan of done) if (plan.with.split(/\s*(?:,|&|\band\b)\s*/i).some((who) => fold(who) === fold(name))) add(plan.date, "plan", plan.outcome ? `${plan.what}: ${plan.outcome}` : plan.what);
  for (const entry of chronicle) if (entry.folded.includes(` ${fold(name)}`) && !/^he gave /i.test(entry.text)) add(entry.date, "chronicle", entry.text);
  const first = list(threads.find((thread) => fold(thread.author) === fold(name))?.messages).find((message) => isGameDate(message.date));
  if (first) add(first.date, "text", "Your first texts");
  return rows.map((row, index) => ({ ...row, index })).sort((a, b) => (a.date && b.date ? diffGameDays(b.date, a.date) : a.date ? 1 : b.date ? -1 : 0) || a.index - b.index).map(({ index: _index, ...row }) => row);
};

// --- Dating ---------------------------------------------------------------------------------------------

// Someone he has matched with, on his cards: who they are, how they met, their looks and who they are kept on their
// profile, and their first message in a conversation of their own.
// (Never over the card of somebody of that name who is under 18: passed by.)
export const withMatch = (world, entry, { date, round }) => {
  if (saidUnderAge(world, entry.name, date)) return { ...world, phone: withDateSeen(normalizePhone(world?.phone), entry.id, "passed") };
  const circle = normalizeCircle(world?.circle);
  const card = { name: entry.name, group: "people", role: entry.job, born: bornFromAge(entry.age, date), standing: "warm", feels: "liked your profile", notes: `Matched with him on a dating app on ${date}.${entry.bio ? ` Their profile says: ${entry.bio}` : ""}`, status: "active" };
  let phone = withDateSeen(normalizePhone(world?.phone), entry.id, "liked");
  if (entry.opener) phone = withText(phone, { author: entry.name, role: entry.job }, { from: "them", text: entry.opener, date, round });
  return {
    ...world, phone,
    circle: circle.people.some((person) => person.name.toLowerCase() === entry.name.toLowerCase()) ? circle : withPerson(circle, card),
    household: withRecord(normalizeHousehold(world?.household), "profiles", { name: entry.name, age: String(entry.age), job: entry.job, looks: entry.looks, personality: entry.personality }),
  };
};
