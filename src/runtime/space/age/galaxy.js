/*! Open Historia — his galaxy: the regions that fill, and spread by themselves © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `age.regions`: { <n>: { begun, at, sent, by, name } }, only those his people have come to; `age.towards`: where he has pointed them; and `age.galaxy`:
// { grown, pace, wait, to, brings }. The first begins where he first settled another star, once his people live at enough of them (deeds.js). Any other begins the day he opens it, by a door or from a
// colony of his that stands there, and each costs more than the one before; or the day one beside it sends people on. From then it fills by itself, slowly,
// then fast, then slowly to the end, and with Seed Ships it sends on once, when it is a tenth full, the way he has pointed. To hold all of it is the work of
// many centuries, and what another people holds is closed to them (theirSpace.js): "colonising everything must not be easy" (HazePURPLEx, 2026-12-27). Every size is dials.js's.
// All of them fill at the same pace, by the best he has found, so there is one clock for them all: `grown`, whole millionths, and `at` is what it stood
// at as a region began. How full one is comes from the two, and is kept nowhere. What the money comes to: numbers.md. Nothing up there is ever lost. Nothing here is told to the AI. Pure.
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { clean } from "../atWork.js";
import { ruleNumber } from "../../rules/numbers.js";
import { payCredits } from "./credits.js";
import { deedSaid, firstRegionAt, starsLived } from "./deeds.js";
import { GALAXY_DIALS as DIALS } from "./dials.js";
import { coloniesOf } from "./standing.js";
import { GREAT_PLACES, REGION_COUNT, REGION_WORLDS, REGIONS, regionAt } from "./galaxyShape.js";
import { moreBy } from "./gains.js";
import { knows } from "./knows.js";
import { sold, shareSold } from "./market.js";
import { postOf, sectorPost } from "./governed.js";
import { ageOf, told, withAge, withAgeOn } from "./record.js";
import { regionOfStar, starOf } from "./stars.js";
import { bringsAt, heldBack, leftWith } from "./theirs.js";
import { closedTo, noRegion } from "./theirSpace.js";
import { workDone } from "./workDone.js";

export { GREAT_PLACES, REGION_COUNT, REGIONS };
const MILLION = 1e6, YEAR = 365.25;
const regionNamed = (n) => REGIONS[Number(n) - 1] || null;
// What one is called: as he has named it, or as it is on every map of the galaxy.
export const regionName = (world, n) => clean(world?.hisSpace?.age?.regions?.[n]?.name, 40) || regionNamed(n)?.name || "";

// --- How full one is -------------------------------------------------------------------------------------------------------------------------------------
// The curve of plan.md 5: from one world in eight thousand to nearly all of them. `u`: how far along it, 0 as it begins and FULL at the end.
const FULL = 12, TENTH = 9 - Math.log(9), bend = (u) => 1 / (1 + Math.exp(9 - u)), LOW = bend(0), HIGH = bend(FULL);
export const shareAt = (u) => (u >= FULL ? 1 : u <= 0 ? 0 : (bend(u) - LOW) / (HIGH - LOW));

// --- What makes it quicker -----------------------------------------------------------------------------------------------------------------------------
// What there is only one of, each a prize for whoever's people get to its region first: his.
export const PRIZES = Object.freeze({
  centre: "Everything the galaxy brings you is doubled.",
  eagle: "Stars are being born here. Every region fills a quarter faster.",
  carina: "The largest stars there are. All your space research goes a quarter faster.",
  perseus: "The way to the outer arms. Every door costs you a quarter less.",
  crab: "A star that turns thirty times a second, the best clock there is. All your space research goes a quarter faster.",
});
const PLACE_REGION = Object.freeze(Object.fromEntries(GREAT_PLACES.filter(({ key }) => PRIZES[key]).map(({ key, x, y }) => [key, regionAt(x, y).n])));
export const greatIn = (n) => GREAT_PLACES.filter(({ key }) => PLACE_REGION[key] === Number(n));
// The day his people came to one, or "".
export const reached = (world, key, date = "") => { const on = ageOf(world).regions[PLACE_REGION[key]]?.begun || ""; return on && (!date || on <= date) ? on : ""; };
// How much faster all his space research goes for what he holds up there (tree.js).
export const galaxyLearns = (world, date) => (reached(world, "carina", date) ? DIALS.carina : 1) * (reached(world, "crab", date) ? DIALS.crab : 1);
// How far along that curve a region gets in a day, and so on: { pace: millionths a day, wait: how many till one sends on, to: how many it sends to, again: how far `grown` was as the Crown was finished (works.js): one that is full after that sends on to one more }.
const speedOf = (world, date) => {
  const seeds = knows(world, "Seed Ships", date), a_year = DIALS.fills.find(([tech]) => !tech || knows(world, tech, date))[1] * (seeds ? DIALS.seedShips : 1) * (reached(world, "eagle", date) ? DIALS.eagle : 1) * moreBy(world, "fills", date);
  return { pace: Math.round((a_year * MILLION) / YEAR), wait: Math.round(TENTH * MILLION), to: seeds ? DIALS.sendsWithSeeds : DIALS.sends };
};
// Whether his people go on from region to region by themselves yet: then he can point the way.
export const sendsOn = (world, date = "") => speedOf(world, date).to > 0;

// --- As it stands ------------------------------------------------------------------------------------------------------------------------------------------
const clockOf = (age) => ({ grown: 0, pace: 0, wait: 0, to: 0, brings: 0, ...age.galaxy });
const uOf = (row, grown) => Math.max(0, grown - (row.at || 0)) / MILLION;
// Galaxy mode is there from his first colony round another star, or from the day a door can be opened anywhere in it. (Asked as every map is drawn.)
export const galaxyOpen = (world) => { const age = world?.hisSpace?.age; return Boolean(age) && (Object.keys(age.regions || {}).length > 0 || (age.colonies || []).some((one) => starOf(one?.place)) || knows(world, "The Far Door")); };
// Every region he is in: [{ n, name, begun, share, full, worlds, run, by, sent }].
export const regionsOf = (world) => { const age = ageOf(world), { grown } = clockOf(age); return Object.entries(age.regions).map(([n, row]) => { const share = shareAt(uOf(row, grown)); return { n: Number(n), name: clean(row.name, 40) || regionNamed(n)?.name || "", begun: row.begun, by: row.by || "", run: postOf(world, sectorPost(n)).run || "", sent: row.sent || 0, share, full: share >= 1, worlds: Math.max(1, Math.round(share * REGION_WORLDS)) }; }); };
/** The world with its regions as full on `day` as they get since `from`, when they were last worked out. */
export const filledTo = (world, from, day) => { const was = clockOf(ageOf(world)), days = Math.max(0, diffGameDays(from, day)); return was.pace && days ? withAge(world, () => ({ galaxy: { ...was, grown: was.grown + was.pace * days } })) : world; };
export const regionOf = (world, n) => regionsOf(world).find((one) => one.n === Number(n)) || null;
// All of it in one line: { begun, full, worlds, share: of the whole galaxy, brings: a month }.
export const galaxySum = (world) => { const all = regionsOf(world); return { begun: all.length, full: all.filter((one) => one.full).length, worlds: all.reduce((sum, one) => sum + one.worlds, 0), share: all.reduce((sum, one) => sum + one.share, 0) / REGION_COUNT, brings: clockOf(ageOf(world)).brings }; };
/** How many regions are nobody's yet: neither his nor another people's. */
export const freeRegions = (world, date) => REGION_COUNT - Object.keys({ ...ageOf(world).regions, ...closedTo(world, date) }).length;
// How many of them rule themselves now.
export const goneRegions = (world) => regionsOf(world).filter((one) => leftWith(world, `r${one.n}`)).length;
// The days till a region is full, at the pace of today; null where nothing moves it.
export const daysToFull = (world, n) => { const age = ageOf(world), row = age.regions[n], { grown, pace } = clockOf(age); return row && pace ? Math.max(0, Math.ceil((FULL * MILLION - (grown - (row.at || 0))) / pace)) : null; };

// --- Spreading ----------------------------------------------------------------------------------------------------------------------------------------------
// Where he can point it: everywhere (""), a great place, a region ("r12"), or nowhere at all ("stop").
export const aimOf = (towards) => { const place = GREAT_PLACES.find(({ key }) => key === towards); return place || regionNamed(/^r(\d+)$/.exec(towards || "")?.[1]) || null; };
// (As it stands in a sentence: the centre, the Eagle Nebula; a region by its own name.)
export const greatSaid = ({ name }) => `the ${name.replace(/^The /, "")}`;
export const towardsSaid = (towards) => { const one = aimOf(towards); return towards === "stop" ? "nowhere: they stay where they are" : !one ? "everywhere" : one.key ? greatSaid(one) : one.name; };
// The next one people go on to from a region: near it, and near where he has pointed them.
export const nextFrom = (from, had, aim) => {
  let best = null, least = Infinity;
  for (const one of REGIONS) { if (had[one.n]) continue; const far = Math.round(Math.hypot(one.x - from.x, one.y - from.y) + (aim ? 2 * Math.hypot(one.x - aim.x, one.y - aim.y) : 0)); if (far < least) { least = far; best = one; } }
  return best;
};
const MILESTONES = Object.freeze([10, 50, 100, 240]);
// What is told of one that began, and of what is in it; and how many there are now, at some of them.
const toldOf = (n, by, how, many, day, last) => {
  const { name } = regionNamed(n), great = greatIn(n), rows = [];
  if (great.length) rows.push({ on: day, what: "great", id: great[0].key, place: `r${n}`, says: `Your people are at ${greatSaid(great[0])}. ${PRIZES[great[0].key].replace(/\.$/, "")}` });
  // (Those a great work begins are told of with it.)
  else if (how !== "bridge") rows.push({ on: day, what: "region", id: `r${n}`, place: `r${n}`, says: many === 1 ? `Your people begin to fill ${name === "The Sun's own region" ? "the Sun's own region of the galaxy" : name}: the first of ${REGION_COUNT}` : how === "door" || how === "lantern" ? `A door is open to ${name}, and people are going through` : how === "ark" ? `Your people go out from their colony to fill ${name}` : `${name} has its first people` });
  if (MILESTONES.includes(many)) rows.push({ on: day, what: "galaxy", id: String(many), says: `Your people are in ${many} of the galaxy's ${REGION_COUNT} regions` });
  if (last) rows.push({ on: day, what: "galaxy", id: "all", says: many === REGION_COUNT ? "There are people of yours in every region of the galaxy" : "There are people of yours in every region of the galaxy that no other people holds" });
  return rows;
};
// Some regions begun on a day: [[n, how]], `how` "ark" | "door" | "spread".
export const withBegun = (world, list, day) => {
  const { regions } = ageOf(world), { grown } = clockOf(ageOf(world)), next = { ...regions }, rows = []; let many = Object.keys(regions).length, free = freeRegions(world, day);
  for (const [n, how, by] of list) { if (next[n] || !regionNamed(n)) continue; next[n] = { begun: day, at: grown, ...(how === "spread" ? {} : { by: how }) }; many += 1; free -= 1; rows.push(...toldOf(n, by, how, many, day, !free)); }
  return many === Object.keys(regions).length ? { world, happened: [] } : { world: withAge(world, (age) => ({ regions: next, ...(rows.length ? told(age, ...rows) : {}) })), happened: rows };
};
const oneMore = (row, again) => Boolean(again) && (row.at || 0) + FULL * MILLION >= again;
const spread = (world, day) => {
  const age = ageOf(world), { grown, wait, to, again = 0 } = clockOf(age); if (age.towards === "stop") return { world, happened: [] };
  const aim = aimOf(age.towards), had = { ...age.regions, ...closedTo(world, day) }, on = [], sent = {}; let left = REGION_COUNT - Object.keys(had).length;
  // (Those that began first go first.)
  for (const [n, row] of Object.entries(age.regions).sort(([a, x], [b, y]) => (x.at || 0) - (y.at || 0) || a - b)) {
    if (left <= 0) break; const old = grown - (row.at || 0), more = (old >= wait ? to : 0) + (old >= FULL * MILLION && oneMore(row, again) ? 1 : 0) - (row.sent || 0); if (more <= 0) continue;
    let went = 0; for (; went < more && left > 0; went += 1, left -= 1) { const one = nextFrom(regionNamed(n), had, aim); had[one.n] = true; on.push([one.n, "spread", Number(n)]); }
    sent[n] = (row.sent || 0) + went;
  }
  if (!on.length) return { world, happened: [] };
  return withBegun(withAge(world, ({ regions }) => ({ regions: Object.fromEntries(Object.entries(regions).map(([n, row]) => [n, sent[n] ? { ...row, sent: sent[n] } : row])) })), on, day);
};

// The region of one that is full from this day on, however far it had come (the Cradle, works.js).
export const withFull = (world, n) => withAge(world, (age) => ({ regions: { ...age.regions, [n]: { ...age.regions[n], at: clockOf(age).grown - FULL * MILLION } } }));

// --- Money ----------------------------------------------------------------------------------------------------------------------------------------------------
// What a full region brings in a month at its full price, in thousandths of a credit. Looked over on the first of each month. One that somebody runs for him brings a quarter
// more. All of them sell to the one market (market.js), so that each more brings more, and less than the one before it; the centre doubles what comes of it.
// (And what whoever lives there leaves him of it: theirs.js.)
const goodsOf = (world, one, date) => one.share * (one.run ? DIALS.run : 1) * DIALS.brings * bringsAt(world, `r${one.n}`, date), goodsOfAll = (world, date) => regionsOf(world).reduce((sum, one) => sum + goodsOf(world, one, date), 0), doubled = (world) => (reached(world, "centre") ? DIALS.centre : 1) * moreBy(world, "galaxy");
const bringsOf = (world, date) => Math.round(sold(goodsOfAll(world, date), "galaxy") * doubled(world));
// One region's part of that.
export const regionBrings = (world, one, date = ageOf(world).on) => Math.round(goodsOf(world, one, date) * shareSold(goodsOfAll(world, date), "galaxy") * doubled(world));
const firstAfter = (day) => { const [year, month] = day.split("-").map(Number); return `${month === 12 ? year + 1 : year}-${String(month === 12 ? 1 : month + 1).padStart(2, "0")}-01`; };

// --- What he does himself -------------------------------------------------------------------------------------------------------------------------------------
// Whether a colony of his stands in a region already, round any star of it.
export const settledIn = (world, n, date = "") => coloniesOf(world, date).some((one) => starOf(one.place) && regionOfStar(starOf(one.place)) === Number(n));
// What it costs him to open one: more for each he holds.
export const doorPrice = (world, n = 0, date = "") => Math.round(ruleNumber(world, "c-door") * 1e9 * (Object.keys(ageOf(world).regions).length + 1) ** 2 * (knows(world, "A Thousand Doors", date) ? DIALS.thousandDoors : 1) * (reached(world, "perseus", date) ? DIALS.perseus : 1) * (n && settledIn(world, n, date) ? DIALS.fromColony : 1));
// What his first region of all still waits for: { says, has, need }, or null where one has begun, or can.
export const firstWaits = (world, date = "") => { const need = firstRegionAt(world), has = Object.keys(ageOf(world).regions).length ? need : starsLived(world, date); return has >= need ? null : { says: `people at ${need} other star${need === 1 ? "" : "s"}`, has, need }; };
// The Far Door: a door to a region, open the same day, with nobody there yet to open it from the other side. Where a colony of his stands already it needs no
// door: people go out from there, for half the price.
export const withDoor = (world, player, n, when) => {
  const { date } = when, one = regionNamed(n), settled = Boolean(one) && settledIn(world, one.n, date);
  if (!one) return { world, problem: "Choose a region." };
  if (ageOf(world).regions[one.n]) return { world, problem: "Your people are there already." };
  const shut = noRegion(world, one.n, date); if (shut) return { world, problem: shut };
  if (!settled && !knows(world, "The Far Door", date)) return { world, problem: "You need The Far Door first, or a colony there." };
  const waits = firstWaits(world, date); if (waits && !knows(world, "The Far Door", date)) return { world, problem: `Your first region needs ${deedSaid(waits)}` };
  const paid = payCredits(world, player, doorPrice(world, one.n, date), settled ? `Filling ${one.name}` : `The door to ${one.name}`, date);
  return paid.problem ? { world, problem: paid.problem } : { world: withSpeed(withBegun(withAgeOn(paid.world, date, () => ({})), [[one.n, settled ? "ark" : "door"]], date).world, date) };
};
export const withTowards = (world, towards, when) => (towards && towards !== "stop" && !aimOf(towards) ? { world, problem: "Choose where to." } : { world: withAgeOn(world, when.date, () => ({ towards: towards || "" })) });
// "" gives it its own name back.
export const withRegionName = (world, n, name, when) => (ageOf(world).regions[n] ? { world: withAgeOn(world, when.date, ({ regions }) => { const { name: _was, ...row } = regions[n], said = clean(name, 40); return { regions: { ...regions, [n]: { ...row, ...(said && said !== regionNamed(n).name ? { name: said } : {}) } } }; }) } : { world, problem: "Your people aren't there yet." });
export const withSpeed = (world, day) => { const was = clockOf(ageOf(world)), now = { ...speedOf(world, day), ...(workDone(world, "crown", day) ? { again: was.again || was.grown || 1 } : {}) }; return Object.keys(now).every((key) => was[key] === now[key]) ? world : withAge(world, () => ({ galaxy: { ...was, ...now } })); };

// --- Its days (parts.js) ----------------------------------------------------------------------------------------------------------------------------------------
// (His first colony round another star that is in nobody else's space.)
const firstHome = (world, day) => { const theirs = closedTo(world, day); return coloniesOf(world, day).filter(({ place }) => starOf(place) && !theirs[regionOfStar(starOf(place))]).sort((a, b) => (a.since < b.since ? -1 : a.since > b.since ? 1 : 0))[0] || null; };
export const GALAXY = Object.freeze({
  key: "galaxy",
  begin: (world) => ({ world }),
  nextDay: (age, from, kept) => {
    // (The day after his people live at enough stars.)
    const rows = Object.values(age.regions), now = { ...kept?.world, hisSpace: { ...kept?.world?.hisSpace, age } }; if (!rows.length) return !age.colonies.some((one) => one?.since <= from && starOf(one.place)) || firstWaits(now, from) ? "" : firstHome(now, from) ? addGameDays(from, 1) : firstAfter(from);
    const { grown, pace, wait, to, again = 0 } = clockOf(age), month = firstAfter(from); if (!pace) return addGameDays(from, 1);
    const inDays = (row, u) => Math.max(1, Math.ceil((u - (grown - (row.at || 0))) / pace)), some = [];
    if (age.towards !== "stop" && freeRegions(now, from) > 0) for (const row of rows) { if ((row.sent || 0) < to) some.push(inDays(row, wait)); else if ((row.sent || 0) <= to && oneMore(row, again)) some.push(inDays(row, FULL * MILLION)); }
    // (The first to be full, so many of them, and the last of all.)
    const at = rows.map((row) => row.at || 0).sort((a, b) => a - b);
    for (const one of [1, ...MILESTONES, REGION_COUNT].filter((many) => many <= at.length).map((many) => at[many - 1])) if (grown - one < FULL * MILLION) some.push(inDays({ at: one }, FULL * MILLION));
    const soon = some.length ? addGameDays(from, Math.min(...some)) : month; return soon < month ? soon : month;
  },
  onDay: (world, day, { from }) => {
    // (The first of all, where his first colony round another star is, once his people live at enough of them: deeds.js. Any after it he opens himself.)
    const { regions } = ageOf(world), none = !Object.keys(regions).length, first = none && !firstWaits(world, from) ? firstHome(world, day) : null, arks = first ? [[regionOfStar(starOf(first.place)), "ark"]] : [];
    if (!arks.length && none) return { world };
    const was = clockOf(ageOf(world)), grown = was.grown + was.pace * Math.max(0, diffGameDays(from, day)), happened = [];
    let next = withAge(world, () => ({ galaxy: { ...was, grown } }));
    const take = (done) => { next = done.world; happened.push(...done.happened); };
    if (arks.length) take(withBegun(next, arks, day));
    next = withSpeed(next, day);
    take(spread(next, day)); next = withSpeed(next, day);
    // The first that is full, so many of them, and all.
    const rows = Object.entries(ageOf(next).regions), end = (row, at) => at - (row.at || 0) >= FULL * MILLION, news = [], now = rows.filter(([, row]) => end(row, grown)).length, before = rows.filter(([, row]) => end(row, was.grown)).length;
    if (now && !before) news.push({ on: day, what: "full", id: `r${rows.find(([, row]) => end(row, grown))[0]}`, says: `${regionNamed(rows.find(([, row]) => end(row, grown))[0]).name.replace(/^The Sun's own region$/, "The Sun's own region of the galaxy")} is full: eight million worlds with people on them` });
    const many = MILESTONES.findLast((one) => one <= now && one > before); if (many) news.push({ on: day, what: "full", id: String(many), says: `${many} of the galaxy's ${REGION_COUNT} regions are full` });
    if (now === rows.length && before < now && !freeRegions(next, day)) news.push({ on: day, what: "full", id: "all", says: now === REGION_COUNT ? "The whole galaxy is yours: every world worth living on has people of yours on it" : "Every region of the galaxy that no other people holds is full of your people" });
    if (news.length) { next = withAge(next, (age) => told(age, ...news)); happened.push(...news); }
    if (day.endsWith("-01") || !was.pace) { const brings = bringsOf(next, day); next = withAge(next, (age) => ({ galaxy: { ...clockOf(age), brings } })); }
    return { world: next, happened };
  },
  month: (world) => { const { brings } = clockOf(ageOf(world)); return brings ? [{ key: "galaxy", name: "The galaxy", amount: brings }] : []; },
  moved: (was, now) => [
    ...Object.entries(now.regions).filter(([n, row]) => was.regions[n] && (row.name || "") !== (was.regions[n].name || "")).map(([n, row]) => `${regionNamed(n)?.name} is called ${row.name || regionNamed(n)?.name}`),
    ...Object.entries(now.regions).filter(([n, row]) => row.by === "door" && !was.regions[n]).map(([n]) => `A door opened to ${regionNamed(n)?.name}`),
    ...Object.entries(now.regions).filter(([n, row]) => row.by === "ark" && !was.regions[n]).map(([n]) => `Your people go out from their colony to fill ${regionNamed(n)?.name}`),
    ...((was.towards || "") !== (now.towards || "") ? [`Your people spread towards ${towardsSaid(now.towards)}`] : []),
  ],
});
