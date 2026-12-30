/*! Open Historia — the people up there who come to want something of their own © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Five kinds, one after another, each out of something he did himself:
//
//   company     carries for others on his rockets, once those have flown for others for a year
//   countries   up to four whose own programmes have come as far as a base on the Moon (programmes.js)
//   city        the people of a colony that has become a city
//   stars       people whose colony or region is older than sixty years: nobody there has ever seen the Earth
//   governor    whoever stands behind the governor of a sector, once that one has heard nothing from him for years: the region and every colony of his round its stars, but never the Sun's own worlds
//
// And a sixth, "person": whoever left with somebody of his who wanted his job (stands.js). They come about there, already gone, and are only won back here.
//
// Each has a mood, and wants one thing at a time: loads of one of the four lines (lines.js), now and again, and a few things that are for good. A wish comes to him as a choice (choices.js) with three answers, and every one says what it does before he
// presses. Happy, they bring him more; unhappy, they stop work for a season, their goods with it, and at the worst say that they will go. They say so at least a year before, never
// in their first years, and it is a choice that stops a skip of space alone (`stops`). What went stands where it stood and is theirs: it brings him some trade,
// and can be won back. THEY NEVER ATTACK, SINK, TAKE WHAT IS HIS OR HURT ANYBODY, and nobody is made up to speak for them.
//
// Every number is in dials.js, how it is kept and what it does to money in theirs.js. What the AI is told: factionsTold.js. Pure.
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { settlersMood } from "../../religions/settlers.js";
import { normalizeSpace } from "../atWork.js";
import { placeAt, placeSaid } from "../places.js";
import { two } from "../program.js";
import { colonyBy, coloniesOf, moneyOf } from "./colony.js";
import { payCredits, withCreditsFor } from "./credits.js";
import { FACTION_DIALS as DIAL } from "./dials.js";
import { coverFor, flowOf, goodsFor, lineStage, starAt, withGoods } from "./economy.js";
import { regionBrings, regionName, regionOf } from "./galaxy.js";
import { REGIONS } from "./galaxyShape.js";
import { governorAt, holderOfPost, postsOf, rankOf, sectorPost } from "./governed.js";
import { feelsForgotten, presentFor, withOneOfTheirs, withThanks } from "./governors.js";
import { himOn } from "./him.js";
import { knows } from "./knows.js";
import { legendMood } from "./legendKept.js";
import { goodAt, LINES } from "./lines.js";
import { dealsOf, programmeOf, programmesOn } from "./programmes.js";
import { ageOf, newAgeId, told, withAge, withAgeOn } from "./record.js";
import { STAGES } from "./standing.js";
import { withFollowersBack } from "./stands.js";
import { regionOfStar, starOf } from "./stars.js";
import { TREE } from "./techs.js";
import { bringsNow, factionBy, factionsIn, factionsOf, factionAt, onStrike, PEOPLE_KINDS, shareOfAll, tidyFaction, WANTS } from "./theirs.js";
import { choicesOf, withChoices } from "./waits.js";
import { hearsHim } from "./workDone.js";
import { heIsOn } from "./whereHe.js";

export { factionBy, factionsOf, factionAt, leftWith, WANTS } from "./theirs.js";
const list = (value) => (Array.isArray(value) ? value : []), peopleOf = (stage) => STAGES.find(({ key }) => key === stage).people, CITY = peopleOf("city"), TOWN_OF = peopleOf("town");
const count = (value) => Math.round(value).toLocaleString("en-GB"), isRegion = (key) => /^r\d+$/.test(key), numberOf = (key) => Number(key.slice(1));
const since = (from, day) => (from ? diffGameDays(from, day) : null), within = (from, day, days) => { const gone = since(from, day); return gone !== null && gone >= 0 && gone < days; };

// --- Who they are ---------------------------------------------------------------------------------------------------------------------------
// (People are called by where they live, whatever that is called today.)
const homeName = (world, key) => (isRegion(key) ? regionName(world, numberOf(key)).replace(/^The /, "the ") : colonyBy(world, key)?.name || "");
export const factionName = (world, one) => (one.kind === "company" || one.kind === "countries" ? one.name : ["governor", "person"].includes(one.kind) ? `The followers of ${one.name}` : `The people of ${homeName(world, one.of[0]) || one.name}`);
const COMPANY_NAMES = Object.freeze({ orbit: "The High Orbit Carriers", moon: "The Moon Carriers", mars: "The Mars Traders" });
const companyName = (place) => COMPANY_NAMES[place] || `The ${placeAt(place).name.replace(/^The /, "")} Traders`;
// (By craters and seas of the Moon, which is where the base of every one of them stands.)
const GROUP_NAMES = Object.freeze(["The Shackleton League", "The Tycho Pact", "The Copernicus Circle"]);
export const MOODS = Object.freeze([[DIAL.happy, "Happy with you"], [50, "Content"], [DIAL.strikes, "Restless"], [DIAL.warns, "Unhappy"], [0, "Ready to go"]].map(Object.freeze));
export const moodSaid = (one) => (one.left ? "Gone their own way" : MOODS.find(([from]) => one.mood >= from)[1]);
// How large it is: what `of` comes to. { people, worlds, countries, places }.
export const sizeOf = (world, one) => one.of.reduce((all, key) => (one.kind === "countries" ? { ...all, countries: all.countries + 1 } : one.kind === "company" ? { ...all, places: all.places + 1 } : isRegion(key) ? { ...all, worlds: all.worlds + (regionOf(world, numberOf(key))?.worlds || 0) } : { ...all, people: all.people + (colonyBy(world, key)?.people || 0) }), { people: 0, worlds: 0, countries: 0, places: 0 });

// --- What they bring ------------------------------------------------------------------------------------------------------------------------
// (Whole years on their own day of the month, the last there was by a day: a skip stops there, so that the sum is the same however it is cut.)
const DAY_OF = 20, yearsOf = (from, date) => { const [year, month, day] = date.split("-").map(Number), before = year * 12 + month - (day < DAY_OF ? 1 : 0), [began, since, on] = from.split("-").map(Number); return Math.floor(Math.max(0, before - (began * 12 + since + (on > DAY_OF ? 1 : 0))) / 12); };
// Pounds a month, by themselves (a company, a group), before what they keep.
const ownMonth = (one, date) => (one.kind === "company" ? DIAL.companyMonth * Math.min(DIAL.companyMost, 1 + DIAL.companyGrows * yearsOf(one.since, date)) : one.kind === "countries" ? DIAL.countryMonth * one.of.length : 0);
// (What comes of their colonies and regions is paid as that, colony.js and galaxy.js: here it is only added up.)
const homesMonth = (world, one, date) => one.of.reduce((sum, key) => { if (isRegion(key)) { const row = regionOf(world, numberOf(key)); return sum + (row ? regionBrings(world, row, date) : 0); } const colony = colonyBy(world, key); return sum + (colony ? moneyOf(world, colony, date).makes : 0); }, 0);
export const monthOfFaction = (world, one, date) => (one.kind === "company" || one.kind === "countries" ? ownMonth(one, date) * bringsNow(one, date) : homesMonth(world, one, date));
// The same as it is when they are at work and with him: what every price is set by.
const fullMonth = (world, one, date) => { const now = bringsNow(one, date), full = shareOfAll(one); return one.kind === "company" || one.kind === "countries" ? ownMonth(one, date) * full : now > 0 ? (homesMonth(world, one, date) / now) * full : homesMonth({ ...world, hisSpace: { ...world.hisSpace, age: { ...world.hisSpace.age, factions: factionsOf(world).filter(({ id }) => id !== one.id) } } }, one, date) * full; };
const months = (world, one, many, date) => two(Math.round(Math.max(DIAL.leastMonth, fullMonth(world, one, date)) * many));

// --- The goods they ask for ---------------------------------------------------------------------------------------------------------------------------
const homesOfTheirs = (world, one) => (one.kind === "company" || one.kind === "countries" ? [] : one.of.map((key) => colonyBy(world, key)).filter(Boolean)), goes = () => LINES.filter((line) => line.from && !line.stays), lineOf = (key) => LINES.find((line) => line.key === key) || LINES[0];
// Which line, and how many loads of it: what goes shortest where they live, by the size of what is theirs. { line, loads }.
const goodsWanted = (world, one, date) => {
  const homes = homesOfTheirs(world, one), wanted = WANTS[one.kind].goods.goods, flows = homes.map((home) => [home, flowOf(world, home, date)]), sum = (key, part) => flows.reduce((all, [, flow]) => all + flow[key][part], 0);
  const has = (key) => (homes.length ? Math.min(...homes.map((home) => coverFor(world, home, key, date))) + Math.min(1, sum(key, "made") / (sum(key, "need") || 1)) / 10 : 1), line = wanted === "short" ? goes().reduce((worst, each) => (has(each.key) < has(worst.key) ? each : worst)).key : wanted;
  const loads = one.kind === "company" ? DIAL.goods.company * (ownMonth(one, date) / DIAL.companyMonth) : one.kind === "countries" ? DIAL.goods.country * one.of.length : homes.length ? sum(line, "need") * DIAL.goods.months : fullMonth(world, one, date) * DIAL.goods.region;
  return { line, loads: Number(Math.max(DIAL.goods.least, Math.round(loads)).toPrecision(2)) };
};
// Out of which of his stores: near the Sun for a company and for countries, and else where they live.
const storeOf = (world, one) => { const home = homesOfTheirs(world, one)[0] || coloniesOf(world).find(({ place }) => one.of.includes(`r${regionOfStar(starOf(place)) || 1}`)); return home && one.kind !== "company" && one.kind !== "countries" ? starAt(home.place) : "sun"; };
const goodsSaid = (world, one, date) => `${count(one.loads)} loads of ${goodAt(lineOf(one.line), lineStage(world, lineOf(one.line), date)).toLowerCase()}`;
/** What they ask for, by itself: "a council of their own", "360 loads of crops". */
export const thingSaid = (world, one, key = one.wants, date = ageOf(world).on) => (WANTS[one.kind][key].goods ? goodsSaid(world, one, date) : WANTS[one.kind][key].thing);
/** What they ask for, after their name: "want a council of their own", "want 360 loads of crops". */
export const asksSaid = (world, one, key = one.wants, date = ageOf(world).on) => (key === "go" ? "say they will leave you" : WANTS[one.kind][key].goods ? `want ${goodsSaid(world, one, date)}` : WANTS[one.kind][key].asks);
/** What they will want next, and from when on at the soonest: { key, on }, or null where they are going or gone. Goods come again; everything else once. */
export const nextWish = (world, one, date) => {
  if (one.left || one.goes || one.has.includes("go")) return null;
  const key = Object.keys(WANTS[one.kind]).find((each) => each !== "go" && !(each === "lead" && leaderOf(world, one) === "own") && !one.has.includes(each) && !one.no.some(({ what }) => what === each) && !(WANTS[one.kind][each].goods && within(one.fed, date, DIAL.goods.again))); if (!key) return null;
  return { key, on: [addGameDays(one.since, DIAL.first), one.asked ? addGameDays(one.asked, DIAL.asks) : "", date].sort().at(-1) };
};

// --- What they think of him -------------------------------------------------------------------------------------------------------------------
let techs = null; const livingTechs = () => (techs ??= TREE.filter(({ line }) => line === "Living together").map(({ name }) => name));
const placesOf = (world, one) => (one.kind === "company" ? one.of : one.of.map((key) => colonyBy(world, key)?.place).filter(Boolean));
const farOf = (world, one, date) => {
  if (one.kind === "company" || one.kind === "countries") return 0;
  const far = one.of.some(isRegion) ? "regions" : placesOf(world, one).some((place) => starOf(place)) ? "stars" : placesOf(world, one).every((place) => ["orbit", "moon"].includes(place)) ? "near" : "planets";
  return Math.round(DIAL.far[far] * (knows(world, "The Far Door", date) ? 0.5 : 1));
};
// Who governs what is theirs: "own" one of them, "known" somebody he knows, or "".
const governs = (world, key) => (isRegion(key) ? holderOfPost(world, sectorPost(numberOf(key))) : governorAt(world, colonyBy(world, key)?.place || "earth"));
const leaderOf = (world, one) => { if (!["city", "stars"].includes(one.kind)) return ""; const all = one.of.map((key) => governs(world, key)).filter((each) => each && !each.ai); return one.has.includes("lead") || all.some(({ run }) => run.startsWith("local:")) ? "own" : all.length ? "known" : ""; };
// Whether he is with them on a day.
const isThere = (world, one, date) => {
  const now = himOn(world, date); if (now?.state !== "there") return false;
  if (one.of.includes(now.at)) return true; const place = heIsOn(world, date);
  return one.kind !== "countries" && Boolean(place) && place !== "earth" && (placesOf(world, one).includes(place) || (starOf(place) ? one.of.includes(`r${regionOfStar(starOf(place))}`) : false));
};
// How much they get of what they get least of, 0 to 1.
const shortest = (world, one, date) => homesOfTheirs(world, one).reduce((least, home) => goes().reduce((worst, { key }) => Math.min(worst, coverFor(world, home, key, date)), least), 1);
// How whoever governs them feels about him. (Somebody new, or an AI, has nothing against him.)
const loyalTo = (world, one) => { const now = holderOfPost(world, one.post); return now && !now.ai ? now.loyal : 50; };
const behind = (world, one) => { const worth = Math.round((loyalTo(world, one) - 50) * DIAL.governor.leads); return { says: worth < 0 ? "Whoever governs them feels forgotten" : "Whoever governs them stands by you", worth }; };
// (What they have of him, their governor has.)
const thanked = (world, one, date, more) => (one.kind === "governor" ? withThanks(world, one.post, date, more) : world);
// (Out of his legend: the best any of their homes has of it.)
const remembered = (world, one, date) => (one.kind === "company" || one.kind === "countries" ? { days: 0, stones: 0 } : one.of.map((key) => legendMood(world, isRegion(key) ? "" : key, date)).reduce((most, each) => ({ days: Math.max(most.days, each.days), stones: Math.max(most.stones, each.stones) }), { days: 0, stones: 0 }));
// Each thing that counts, for and against: [{ says, worth }]; and what they all come to, which the mood goes towards a step a month.
export const reasonsOf = (world, one, date) => {
  const living = livingTechs().filter((name) => knows(world, name, date)).length, refused = one.no.filter(({ on }) => within(on, date, DIAL.forgets)).length, others = factionsOf(world).filter((each) => !each.left).length - DIAL.manyFrom;
  return [
    { says: "What they have had of you", worth: Math.min(DIAL.hadMost, one.has.length * DIAL.had) },
    { says: "What you refused them", worth: -refused * DIAL.refused },
    { says: "The goods they had of you", worth: within(one.fed, date, DIAL.fedLasts) ? DIAL.fed : 0 },
    { says: "What they go short of", worth: one.left ? 0 : -Math.round(DIAL.short * (1 - shortest(world, one, date))) },
    { says: "Living together", worth: Math.min(DIAL.livingMost, living * DIAL.living) },
    { says: leaderOf(world, one) === "own" ? "One of their own leads them" : "Somebody you know governs them", worth: leaderOf(world, one) ? DIAL.leader : 0 },
    ...(one.kind === "governor" ? [behind(world, one)] : []),
    { says: "You came to see them", worth: within(one.saw, date, DIAL.visitLasts) ? DIAL.visit : 0 },
    { says: "Many of them follow a religion you founded", worth: one.kind === "company" || one.kind === "countries" ? 0 : settlersMood(world, date) },
    { says: "The days they keep", worth: remembered(world, one, date).days },
    { says: "What you put up for them", worth: remembered(world, one, date).stones },
    { says: "How far away they are", worth: -farOf(world, one, date) },
    { says: "How many you have to share yourself between", worth: -Math.max(0, Math.min(DIAL.manyMost, others * DIAL.many)) },
  ].filter(({ worth }) => worth);
};
export const headsFor = (world, one, date) => Math.max(0, Math.min(100, reasonsOf(world, one, date).reduce((sum, { worth }) => sum + worth, DIAL.thinks)));

/** Two of his colonies wanted the same find (surprises.js): what the people of one think of him for it, where they speak for themselves: "given" it, "shared" it or "lost" it. */
export const withArgued = (world, key, how, date) => { const one = factionAt(world, key); return one && !one.left ? put(world, one.id, ({ mood }) => ({ mood: Math.max(0, Math.min(100, mood + DIAL.argued[how])) }), date) : world; };

/** Something he did there that they hold against him (onFoot.js), at once. */
export const withHeldAgainst = (world, key, points, date) => { const one = factionAt(world, key); return one && !one.left && points > 0 ? put(world, one.id, ({ mood }) => ({ mood: Math.max(0, mood - points) }), date) : world; };

// --- What they ask for, and his answers -------------------------------------------------------------------------------------------------------------
const percent = (part) => `${Math.round(part * 100)}%`, bound = (mood) => Math.max(0, Math.min(100, mood));
const put = (world, id, change, pressed = "") => (pressed ? withAgeOn : (now, _date, how) => withAge(now, how))(world, pressed, (age) => ({ factions: list(age.factions).map((raw) => { const one = raw?.id === id && factionsIn(age).find((each) => each.id === id); return one ? tidyFaction({ ...one, ...change(one) }) : raw; }) }));
// What a thing does once they have it, as he reads it.
const doesSaid = (one, key) => {
  const { cut, more, grows } = WANTS[one.kind][key];
  return [cut ? `They keep ${percent(cut)} of what they bring you` : "", more ? `They bring you ${percent(more)} more from then on` : "", grows ? `Their numbers grow ${percent(grows)} faster` : "", key === "lead" ? "One of those who grew up there governs it for you" : ""].filter(Boolean).join(". ");
};
// The three answers to what they ask: { give, trade, no }, each { does, costs, gets }. `costs` what he pays, `gets` what he is paid, in thousandths of a credit.
export const answersOf = (world, one, key, date) => {
  const { cut, months: takes } = WANTS[one.kind][key], does = doesSaid(one, key), said = (...parts) => parts.filter(Boolean).join(". ");
  if (key === "go") return {
    give: { costs: 0, gets: 0, does: said("They stay with you for good, and are happy with you", does) },
    trade: { costs: months(world, one, DIAL.stayMonths, date), gets: 0, does: "They stay, and nothing else changes" },
    no: { costs: 0, gets: 0, does: one.goes ? `They go on ${dayIn(one.goes)}, unless they think better of you by then` : "They go, unless they think better of you" },
  };
  if (WANTS[one.kind][key].goods) {
    const { has, price } = goodsFor(world, storeOf(world, one), one.line, one.loads, date), pays = one.loads * DIAL.goods.pays, from = has >= one.loads ? "It comes out of what you have in store" : has >= 1 ? `${count(has)} loads come out of what you have in store, and the rest from the Earth` : "It comes from the Earth";
    return {
      give: { costs: two(price), gets: 0, does: said(from, "They think much better of you, and remember it for five years") },
      trade: { costs: two(Math.max(0, price - pays)), gets: two(Math.max(0, pays - price)), does: said(from, price > pays ? "They pay their part of it, and think a little better of you" : "They pay you well for it, and think a little better of you") },
      no: { costs: 0, gets: 0, does: "Nothing changes. They think worse of you, for ten years" },
    };
  }
  return {
    give: { costs: takes ? months(world, one, takes, date) : 0, gets: 0, does: said("They think much better of you", does) },
    trade: { costs: 0, gets: takes ? 0 : months(world, one, cut ? DIAL.tradeMonths : DIAL.sayMonths, date), does: said(takes ? "They build it themselves, and think a little better of you" : "They pay you for it, and think a little better of you", does) },
    no: { costs: 0, gets: 0, does: "Nothing changes. They think worse of you, for ten years" },
  };
};
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const dayIn = (date) => { const [year, month, day] = date.split("-").map(Number); return `${day} ${MONTHS[month - 1]} ${year}`; };
export const wantSaid = (world, one, key, date) => `${factionName(world, one)} ${asksSaid(world, one, key, date)}`;
const lower = (text) => text.slice(0, 1).toLowerCase() + text.slice(1);
// What a wish of theirs is as a choice that waits for him (waits.js).
const asChoice = (world, one, key, day) => ({ id: `faction:${one.id}:${key}:${day}`, kind: "faction", on: day, about: one.id, name: factionName(world, one), want: key, says: wantSaid(world, one, key, day), ...(key === "go" ? { stops: true } : {}) });
// (Kept for the count of the month alone, so those of theirs go again after a year: the save doesn't grow with them.)
const closed = (world, one, date) => withChoices(world, ({ open, done }) => ({ open: open.filter(({ about, kind }) => kind !== "faction" || about !== one.id), done: [...done.filter(({ id, on }) => !id.startsWith("faction:") || diffGameDays(on, date) < 366), ...open.filter(({ about, kind }) => kind === "faction" && about === one.id).map(({ id, on }) => ({ id, on: date, asked: on }))] }));

// "give", "trade" or "no". { world } or { world, problem }.
export const withFactionAnswer = (world, player, id, answer, when) => {
  const one = factionBy(world, id), key = one?.wants, { date } = when;
  if (!key) return { world, problem: "They ask for nothing now." };
  const how = answersOf(world, one, key, date)[answer]; if (!how) return { world, problem: "Choose what to answer." };
  const { thing, goods } = WANTS[one.kind][key], name = factionName(world, one), paid = how.costs ? payCredits(world, player, how.costs, `${name}: ${key === "go" ? "to keep them" : thing}`, date) : { world };
  if (paid.problem) return { world, problem: paid.problem };
  let next = how.gets ? withCreditsFor(paid.world, player, { amount: how.gets, text: `${name}, for ${thing}`, date, taxable: true }).world : paid.world;
  const asked = { wants: "", on: "", line: "", loads: null }, has = goods ? one.has : [...one.has, key];
  if (goods && answer !== "no") next = withGoods(next, storeOf(world, one), one.line, one.loads, date);
  if (key === "go") next = put(next, id, (now) => (answer === "give" ? { ...asked, has, no: [], goes: "", mood: Math.max(now.mood, DIAL.ruleMood) } : answer === "trade" ? { ...asked, no: [], goes: "", mood: Math.max(now.mood, DIAL.stayMood) } : asked), date);
  else next = put(next, id, (now) => (answer === "no" ? { ...asked, no: [...now.no.filter(({ what }) => what !== key), { what: key, on: date }], mood: bound(now.mood - DIAL.refuses) } : { ...asked, has, ...(goods ? { fed: date } : {}), mood: bound(now.mood + (answer === "give" ? DIAL.gives : DIAL.trades)) }), date);
  if (answer !== "no") next = thanked(next, one, date);
  if (key === "lead" && answer !== "no") for (const each of one.of) next = withOneOfTheirs(next, isRegion(each) ? sectorPost(numberOf(each)) : colonyBy(next, each)?.place, date);
  return { world: closed(next, one, date) };
};

// --- What else he can do ------------------------------------------------------------------------------------------------------------------------------
// A present, once a year: { costs, from } where he can give one again only from a day on.
// (Those behind a governor: what their governor gets, governors.js.)
export const giftFor = (world, one, date) => (one.kind === "governor" && presentFor(world, one.post, date)) || ({ costs: months(world, one, DIAL.giftMonths, date), from: one.gift && within(one.gift, date, DIAL.giftEvery) ? addGameDays(one.gift, DIAL.giftEvery) : "" });
export const withGift = (world, player, id, when) => {
  const one = factionBy(world, id); if (!one || one.left) return { world, problem: "They are with you no more." };
  const { costs, from } = giftFor(world, one, when.date); if (from) return { world, problem: `They had a present of you not long ago. From ${dayIn(from)} you can give another.` };
  const paid = payCredits(world, player, costs, `A present for ${lower(factionName(world, one))}`, when.date);
  return paid.problem ? { world, problem: paid.problem } : { world: put(thanked(paid.world, one, when.date, { gift: when.date }), id, (now) => ({ gift: when.date, mood: bound(now.mood + DIAL.gift) }), when.date) };
};
// Better thought of at once, by so much of a hundred (the feast food of spareGoods.js).
export const withCheered = (world, id, by, date) => { const one = factionBy(world, id); return !one || one.left ? { world, problem: "They are with you no more." } : one.mood >= 100 ? { world, problem: "They couldn't be happier with you." } : { world: put(world, id, (now) => ({ mood: bound(now.mood + by) }), date) }; };
// Those who left, won back: { costs, from }.
export const winBack = (world, one, date) => ({ costs: one.mood >= DIAL.back.free ? 0 : months(world, one, DIAL.back.months, date), from: within(one.left, date, DIAL.back.after) ? addGameDays(one.left, DIAL.back.after) : "" });
export const withWonBack = (world, player, id, when) => {
  const one = factionBy(world, id); if (!one?.left) return { world, problem: "They are with you." };
  const { costs, from } = winBack(world, one, when.date); if (from) return { world, problem: `Give them time. From ${dayIn(from)} they will talk to you.` };
  const name = factionName(world, one), paid = payCredits(world, player, costs, `Winning back ${lower(name)}`, when.date); if (paid.problem) return { world, problem: paid.problem };
  if (one.kind === "person") return { world: withAge(withFollowersBack(paid.world, one, when.date), (age) => told(age, { on: when.date, what: "returned", id, says: `${name} are with you again` })) };
  return { world: withAge(put(thanked(paid.world, one, when.date), id, (now) => ({ left: "", goes: "", no: [], asked: when.date, mood: Math.max(now.mood, DIAL.back.mood) }), when.date), (age) => told(age, { on: when.date, what: "returned", id, says: `${name} are with you again` })) };
};

// --- How they come about ---------------------------------------------------------------------------------------------------------------------------------
const carried = (world, day) => { const { business } = normalizeSpace(world?.hisSpace), first = [business?.since, ...dealsOf(world).filter(({ kind }) => kind === "ride").map((one) => one.since)].filter(Boolean).sort()[0]; return knows(world, "Reusable Rockets", day) && first && since(first, day) >= DIAL.company.after; };
// Where people of his have lived long enough for somebody to carry to them, the nearest first.
const settledAt = (world, day) => { const all = [...coloniesOf(world, day), ...normalizeSpace(world?.hisSpace).bases.filter((one) => !one.closed && !one.colony)].filter((one) => one.place !== "orbit" && !starOf(one.place) && since(one.since, day) >= DIAL.company.settled); return [...new Set(all.map(({ place }) => place))].sort((a, b) => placeAt(a).hard - placeAt(b).hard || a.localeCompare(b)); };
const dissolved = (world, country) => String(world?.polityOverrides?.[country]?.status || "").toLowerCase() === "dissolved";
const farFrom = (a, b) => { const one = REGIONS[a - 1], other = REGIONS[b - 1]; return Math.hypot(one.x - other.x, one.y - other.y); };
// Who joins one there is already, and who would begin one: { joins: [[id, key]], begins: [{ kind, name, of, says }] }, in the order of the four kinds.
// (`player`: the country that is played joins no group of others.)
const comingUp = (world, day, player) => {
  const all = factionsOf(world).filter(({ kind }) => kind !== "person"), of = (kind) => all.filter((one) => one.kind === kind), room = (kind) => of(kind).length < DIAL.mostOf[kind], joins = [], begins = [];
  if (room("company") && carried(world, day)) { const had = new Set(of("company").flatMap((one) => one.of)), place = ["orbit", ...settledAt(world, day)].find((one) => !had.has(one)); if (place) begins.push({ kind: "company", name: companyName(place), of: [place], says: place === "orbit" ? "a company that carries for others on your rockets" : `a company that carries to ${placeSaid(place)} on your rockets` }); }
  const inOne = new Set(of("countries").flatMap((one) => one.of)), free = programmesOn(world, day).filter((one) => one.step >= DIAL.countries.step && !inOne.has(one.country) && one.country.toLowerCase() !== String(player || "").toLowerCase() && !dissolved(world, one.country)).map(({ country }) => country).sort(), group = of("countries").find((one) => !one.left && one.of.length < DIAL.countries.together);
  if (free.length && group) joins.push(...free.slice(0, DIAL.countries.together - group.of.length).map((country) => [group.id, country]));
  // (One country by itself is no group: the first begins with two.)
  else if (free.length > 1 && room("countries")) { const name = GROUP_NAMES.find((one) => !all.some((each) => each.name === one)); if (name) begins.push({ kind: "countries", name, of: free.slice(0, DIAL.countries.together), says: "countries with a base on the Moon who speak with one voice" }); }
  // (His own capital, nova.js, is nobody else's.)
  const old = (from) => since(from, day) >= DIAL.stars.after, colonies = coloniesOf(world, day).filter((one) => !factionAt(world, one.id) && one.place !== ageOf(world).capital?.place), speaks = (one) => one.people >= CITY || (one.people >= TOWN_OF && one.hungry >= DIAL.city.hungry), city = room("city") && colonies.filter((one) => speaks(one) && !(starOf(one.place) && old(one.since))).sort((a, b) => b.people - a.people || a.id.localeCompare(b.id))[0];
  if (city) begins.push({ kind: "city", name: city.name, of: [city.id], says: city.people >= CITY ? `a city of ${count(city.people)}, and they have begun to speak for themselves` : "a town that has gone hungry for a year, and they have begun to speak for themselves" });
  const born = [...Object.entries(ageOf(world).regions).filter(([n, row]) => old(row.begun) && !factionAt(world, `r${n}`)).sort(([a, x], [b, y]) => (x.begun < y.begun ? -1 : x.begun > y.begun ? 1 : a - b)).map(([n]) => `r${n}`), ...colonies.filter((one) => starOf(one.place) && old(one.since)).map(({ id }) => id)];
  const where = (key) => (isRegion(key) ? numberOf(key) : regionOfStar(starOf(colonyBy(world, key)?.place)) || 1), groups = of("stars").filter((one) => !one.left && one.of.length < DIAL.stars.together);
  // (Whoever is near enough to some there are already goes with them. Others begin their own, and where there is no room for that go with the nearest.)
  const nearest = (key) => groups.map((one) => [one.id, farFrom(where(one.of[0]), where(key))]).sort(([a, x], [b, y]) => x - y || a.localeCompare(b))[0] || null, own = [];
  for (const key of born) { const near = nearest(key); if (near && (near[1] <= DIAL.stars.near || !room("stars") || all.length >= DIAL.most)) { if (!joins.some(([id]) => id === near[0])) joins.push([near[0], key]); } else own.push(key); }
  if (own.length && room("stars")) begins.push({ kind: "stars", name: homeName(world, own[0]), of: [own[0]], says: "sixty years on, nobody who lives there has ever seen the Earth" });
  // (First of all: whoever governs a sector has waited longest.)
  for (const { key, run: who, loyal } of postsOf(world)) {
    if (rankOf(key) !== "sector" || !who || who === "robots") continue;
    const theirs = of("governor").find((one) => one.post === key), free = [key, ...coloniesOf(world, day).filter((one) => starOf(one.place) && sectorPost(regionOfStar(starOf(one.place))) === key && one.place !== ageOf(world).capital?.place).map(({ id }) => id)].filter((each) => (isRegion(each) ? ageOf(world).regions[numberOf(each)] : true) && !factionAt(world, each));
    if (theirs) { if (!theirs.left) joins.push(...free.map((each) => [theirs.id, each])); } else if (loyal < DIAL.governor.below && feelsForgotten(world, key, day) && free.length && room("governor")) begins.unshift({ kind: "governor", post: key, name: holderOfPost(world, key).name, of: free, says: `they govern ${regionName(world, numberOf(key)).replace(/^The /, "the ")}, have long heard nothing from you, and those who live there stand behind them` });
  }
  return { joins, begins };
};

// --- Its days (parts.js) -----------------------------------------------------------------------------------------------------------------------------------
// The twentieth of each month: after what countries ask (the twelfth) and what is told of life up there (the fourteenth).
const inMonth = (month) => `${month}-${DAY_OF}`, isTheirDay = (day) => day.endsWith(`-${DAY_OF}`);
const nextOf = (from) => { const on = inMonth(from.slice(0, -3)); if (on > from) return on; const [year, month] = from.split("-").map(Number); return inMonth(`${String(month === 12 ? year + 1 : year).padStart(4, "0")}-${String((month % 12) + 1).padStart(2, "0")}`); };
// What is no longer there at all (a colony undone back to a base, a country that is gone) is no longer theirs.
const stands = (world, one, key) => (one.kind === "company" ? true : one.kind === "countries" ? !dissolved(world, key) : isRegion(key) ? Boolean(ageOf(world).regions[numberOf(key)]) : Boolean(colonyBy(world, key)));
const looked = (world, day) => { let next = world; for (const one of factionsOf(world)) { const of = one.of.filter((key) => stands(world, one, key)); if (of.length === one.of.length) continue; next = of.length ? put(next, one.id, () => ({ of })) : closed(withAge(next, (age) => ({ factions: list(age.factions).filter((raw) => raw?.id !== one.id) })), one, day); } return next; };
const month = (world, day, player) => {
  const happened = []; let next = looked(world, day);
  const tell = (id, what, says) => { const row = { on: day, what, id, says }; happened.push(row); next = withAge(next, (age) => told(age, row)); };
  const { joins, begins } = comingUp(next, day, player);
  for (const [id, key] of joins) next = put(next, id, ({ of }) => ({ of: [...of, key] }));
  // (Those who left with somebody came about another way, and take nobody's place.)
  const own = factionsOf(next).filter(({ kind }) => kind !== "person"), last = own.map((one) => one.since).sort().at(-1);
  if (begins.length && own.length < DIAL.most && (!last || since(last, day) >= DIAL.apart)) {
    // (The kind there are fewest of first, so that one comes after another.)
    const many = (kind) => factionsOf(next).filter((one) => one.kind === kind).length, { kind, name, of, says, post } = begins.reduce((best, one) => (many(one.kind) < many(best.kind) ? one : best)), id = newAgeId(next, "faction");
    next = withAge(next, (age) => ({ factions: [...list(age.factions), { id, kind, name, ...(post ? { post } : {}), since: day, of, mood: post ? DIAL.governor.start : DIAL.start }] })); tell(id, "faction", `${factionName(next, factionBy(next, id))}: ${says}`);
  }
  // (One of them a month asks for something, whatever else waits for him: governors ask often, and would never leave them any room.)
  for (const { id } of factionsOf(next)) {
    const towards = headsFor(next, factionBy(next, id), day), here = isThere(next, factionBy(next, id), day);
    next = put(next, id, (one) => ({ mood: one.mood < towards ? Math.min(towards, one.mood + DIAL.step) : Math.max(towards, one.mood - DIAL.step), no: one.no.filter(({ on }) => within(on, day, DIAL.forgets)), ...(here ? { saw: day } : {}) }));
    const one = factionBy(next, id), name = factionName(next, one), old = since(one.since, day); if (one.left) continue;
    // (All of them in reach of the Voice: they neither stop work nor speak of leaving, works.js.)
    const hears = PEOPLE_KINDS.has(one.kind) && one.of.every((key) => hearsHim(next, key, day));
    if (one.kind === "governor" && !one.goes && !one.has.includes("go") && one.mood >= DIAL.governor.ends && loyalTo(next, one) >= DIAL.governor.ends) { next = closed(withAge(next, (age) => ({ factions: list(age.factions).filter((raw) => raw?.id !== id) })), one, day); tell(id, "stayed", `${name} are content, and want nothing of their own any more`); continue; }
    if (one.mood < DIAL.warns && !hears && one.struck && !one.strike && old >= (one.kind === "governor" ? DIAL.governor : DIAL).never && !one.goes && !one.has.includes("go")) {
      const goes = addGameDays(day, DIAL.notice); next = closed(put(next, id, () => ({ goes, wants: "go", on: day })), one, day);
      const now = factionBy(next, id); next = withChoices(next, ({ open }) => ({ open: [...open, asChoice(next, now, "go", day)] })); tell(id, "warned", `${name} say they will leave you on ${dayIn(goes)}, unless you win them round`); continue;
    }
    if (one.mood < DIAL.strikes && !one.strike && !hears && !one.has.includes("go") && old >= DIAL.first && !within(one.struck, day, DIAL.strikeEvery)) { next = put(next, id, () => ({ strike: addGameDays(day, DIAL.strikeDays), struck: day })); tell(id, "strike", `${name} have stopped work for a season`); }
    if (one.wants || one.goes || factionsOf(next).filter((each) => each.wants && each.wants !== "go").length >= DIAL.open || factionsOf(next).some((each) => each.asked === day)) continue;
    const { key, on } = nextWish(next, one, day) || {}; if (!key || on > day) continue;
    next = put(next, id, () => ({ wants: key, on: day, asked: day, ...(WANTS[one.kind][key].goods ? goodsWanted(next, one, day) : {}) })); const now = factionBy(next, id);
    next = withChoices(next, ({ open }) => ({ open: [...open, asChoice(next, now, key, day)] })); tell(id, "wish", wantSaid(next, now, key, day));
  }
  return { world: next, happened };
};
// Nothing of his is up there, so nobody has taken a side about it: no day counts, neither one a longer skip would stop on nor one it ends on.
const quiet = (age, all, kept) => !all.length && !kept?.any && !age.colonies.length && !age.fleets.length && !Object.keys(age.regions).length;
export const factionPart = Object.freeze({
  key: "factions",
  // (Who had said they will go before this skip began. Nobody goes in the same skip they say it in, however long that is: he has always had the chance to answer.)
  begin: (world) => { const { bases, business } = normalizeSpace(world?.hisSpace); return { any: Boolean(bases.length || business), said: new Set(factionsOf(world).filter((one) => one.goes).map((one) => `${one.id} ${one.goes}`)) }; },
  nextDay: (age, from, kept) => {
    const all = factionsIn(age); if (quiet(age, all, kept)) return "";
    return [nextOf(from), ...all.flatMap((one) => [one.strike, !one.left && kept?.said.has(`${one.id} ${one.goes}`) ? one.goes : ""])].filter(Boolean).sort()[0];
  },
  onDay: (world, day, { kept, player }) => {
    const happened = []; let next = world;
    const tell = (id, what, says) => { const row = { on: day, what, id, says }; happened.push(row); next = withAge(next, (age) => told(age, row)); };
    for (const one of factionsOf(world)) {
      const name = factionName(next, one);
      if (one.strike && one.strike <= day) { next = put(next, one.id, () => ({ strike: "" })); tell(one.id, "worked", `${name} are at work again`); }
      if (!one.goes || one.goes > day || one.left || !kept.said.has(`${one.id} ${one.goes}`)) continue;
      // (Those in reach of the Voice stay, whatever the others do: works.js.)
      const keeps = one.of.filter((key) => PEOPLE_KINDS.has(one.kind) && hearsHim(next, key, day)), stays = one.mood >= DIAL.stays || keeps.length === one.of.length;
      next = closed(put(next, one.id, () => ({ goes: "", wants: "", on: "", ...(stays ? {} : { left: day, strike: "", ...(keeps.length ? { of: one.of.filter((key) => !keeps.includes(key)) } : {}) }) })), one, day);
      if (stays) tell(one.id, "stayed", `${name} have thought better of it, and stay with you`); else tell(one.id, "left", `${name} have gone their own way, with what is theirs`);
    }
    if (isTheirDay(day) && !quiet(ageOf(next), factionsOf(next), kept)) { const done = month(next, day, player); next = done.world; happened.push(...done.happened); }
    return { world: next, happened };
  },
  month: (world, date) => factionsOf(world).filter(({ kind }) => kind === "company" || kind === "countries").map((one) => ({ key: one.id, faction: one.id, name: one.name, amount: monthOfFaction(world, one, date) })),
  moved: (was, now) => {
    const before = new Map(factionsIn(was).map((one) => [one.id, one])), world = { hisSpace: { age: now } };
    return factionsIn(now).flatMap((one) => {
      const old = before.get(one.id); if (!old || old === one) return []; const name = factionName(world, one), rows = [];
      for (const key of one.has) if (!old.has.includes(key)) rows.push(`${name}: ${WANTS[one.kind][key].thing}`);
      for (const { what } of one.no) if (!old.no.some((each) => each.what === what)) rows.push(`${name}: no to ${WANTS[one.kind][what].thing}`);
      if (old.wants === "go" && !one.wants && !one.has.includes("go")) rows.push(one.goes ? `${name}: let them go` : `${name}: they stay`);
      if (old.fed !== one.fed && one.fed) rows.push(`${name}: the goods they asked for`);
      if (old.gift !== one.gift && one.gift) rows.push(`${name}: a present`); if (old.left && !one.left) rows.push(`${name}: with you again`);
      return rows;
    });
  },
});
