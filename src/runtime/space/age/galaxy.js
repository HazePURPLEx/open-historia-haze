/*! Open Historia — his galaxy, and any after it: the regions that fill, and spread by themselves © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `age.regions`: { <n>: { begun, at, sent, by, run, name } }, only those his people have come to; `age.towards`: where he has pointed them; and `age.galaxy`:
// { grown, pace, wait, to, brings }. The first begins with his first colony round another star. Any other begins the day he opens it, by a door or from a
// colony of his that stands there, and each costs more than the one before; or the day one beside it sends people on. From then it fills by itself, slowly,
// then fast, then slowly to the end, and with Seed Ships it sends on once, when it is a tenth full, the way he has pointed. To hold all of it is the work of
// many centuries: "colonising everything must not be easy" (HazePURPLEx, 2026-12-27). Every size is dials.js's.
// All of them fill at the same pace, by the best he has found, so there is one clock for them all: `grown`, whole millionths, and `at` is what it stood
// at as a region began. How full one is comes from the two, and is kept nowhere. What the money comes to: numbers.md. Nothing up there is ever lost.
// Every other galaxy (galaxies.js) goes by the same code, with the same three things kept under a key of its own (`age.andromeda`) beside { since, on }, the
// day its long door was begun and the day it opens. A region's number says whose it is; what is asked of a whole galaxy takes which one, ours where nobody says.
// Nothing here is told to the AI. Pure.
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { clean } from "../atWork.js";
import { pay } from "../program.js";
import { ANDROMEDA_DIALS, GALAXY_DIALS as DIALS } from "./dials.js";
import { ALL_REGIONS, ANDROMEDA, GALAXIES, galaxyOfRegion, MILKY, partOfAge, reachedGalaxy, regionNamed } from "./galaxies.js";
import { foundAt, FULL, giftOf, MILLION, visitorsPay } from "./gifts.js";
import { coloniesOf } from "./standing.js";
import { GREAT_PLACES, REGION_COUNT, REGION_WORLDS, REGIONS } from "./galaxyShape.js";
import { knows } from "./knows.js";
import { sold, shareSold } from "./market.js";
import { runnerOf } from "./people.js";
import { ageOf, told, withAge, withAgeOn } from "./record.js";
import { regionOfStar, starOf } from "./stars.js";
import { wondersIn } from "./wonders.js";

export { ALL_REGIONS, ANDROMEDA, GALAXIES, galaxyOfRegion, GREAT_PLACES, MILKY, regionNamed, REGION_COUNT, REGIONS };
const YEAR = 365.25;
// The part of the record one of them has, and how something of it is written there: for ours in the record itself.
const partOf = (world, of) => partOfAge(ageOf(world), of);
const put = (age, of, change) => (of.index ? { [of.key]: Object.fromEntries(Object.entries({ ...age[of.key], ...change }).filter(([, value]) => value !== "")) } : change);
// What one is called: as he has named it, or as it is on every map of its galaxy.
export const regionName = (world, n) => clean((galaxyOfRegion(n).index ? world?.hisSpace?.age?.[galaxyOfRegion(n).key] : world?.hisSpace?.age)?.regions?.[n]?.name, 40) || regionNamed(n)?.name || "";

// --- How full one is -------------------------------------------------------------------------------------------------------------------------------------
// The curve of plan.md 5: from one world in eight thousand to nearly all of them. `u`: how far along it, 0 as it begins and FULL at the end.
const TENTH = 9 - Math.log(9), bend = (u) => 1 / (1 + Math.exp(9 - u)), LOW = bend(0), HIGH = bend(FULL);
export const shareAt = (u) => (u >= FULL ? 1 : u <= 0 ? 0 : (bend(u) - LOW) / (HIGH - LOW));

// --- What makes it quicker -----------------------------------------------------------------------------------------------------------------------------
// What there is only one of, each a prize for whoever's people get to its region first: his.
export const PRIZES = Object.freeze({
  centre: "Everything the galaxy brings you is doubled.",
  eagle: "Stars are being born here. Every region fills a quarter faster.",
  carina: "The largest stars there are. All your space research goes a quarter faster.",
  perseus: "The way to the outer arms. Every door costs you a quarter less.",
  crab: "A star that turns thirty times a second, the best clock there is. All your space research goes a quarter faster.",
  heart: "A black hole of a hundred million suns, and nobody before you ever stood by it. Everything Andromeda brings you is doubled.",
  cloud: "Three hundred of the brightest stars there are, all of them young. Every region of Andromeda fills a quarter faster.",
  m32: "It left a way behind it when it went through. Every door in Andromeda costs you a quarter less.",
  m110: "Ten thousand million old stars, and hardly any dust between them. All your space research goes a quarter faster.",
});
const PLACE_REGION = Object.freeze(Object.fromEntries(GALAXIES.flatMap((of) => of.places.filter(({ key }) => PRIZES[key]).map(({ key, x, y }) => [key, of.regionAt(x, y).n]))));
export const greatIn = (n) => galaxyOfRegion(n).places.filter(({ key }) => PLACE_REGION[key] === Number(n));
// The day his people came to one, or "".
export const reached = (world, key, date = "") => { const n = PLACE_REGION[key], on = partOf(world, galaxyOfRegion(n)).regions[n]?.begun || ""; return on && (!date || on <= date) ? on : ""; };
// How much faster all his space research goes for what he holds up there (tree.js), and for the wonders he has found (gifts.js).
export const galaxyLearns = (world, date) => (reached(world, "carina", date) ? DIALS.carina : 1) * (reached(world, "crab", date) ? DIALS.crab : 1) * (reached(world, "m110", date) ? ANDROMEDA_DIALS.m110 : 1) * giftOf(world, "research");
// How far along that curve a region gets in a day, and so on: { pace: millionths a day, wait: how many till one sends on, to: how many it sends to }.
const speedOf = (world, date, of = MILKY) => {
  const seeds = knows(world, "Seed Ships", date), there = of.index ? ANDROMEDA_DIALS.slower * (reached(world, "cloud", date) ? ANDROMEDA_DIALS.cloud : 1) : 1;
  const a_year = DIALS.fills.find(([tech]) => !tech || knows(world, tech, date))[1] * (seeds ? DIALS.seedShips : 1) * (reached(world, "eagle", date) ? DIALS.eagle : 1) * there * giftOf(world, "filling");
  return { pace: Math.round((a_year * MILLION) / YEAR), wait: Math.round(TENTH * MILLION), to: seeds ? DIALS.sendsWithSeeds : DIALS.sends };
};
// Whether his people go on from region to region by themselves yet: then he can point the way.
export const sendsOn = (world, date = "") => speedOf(world, date).to > 0;

// --- As it stands ------------------------------------------------------------------------------------------------------------------------------------------
const clockOf = (part) => ({ grown: 0, pace: 0, wait: 0, to: 0, brings: 0, ...part.galaxy });
const uOf = (row, grown) => Math.max(0, grown - (row.at || 0)) / MILLION;
// Galaxy mode is there from his first colony round another star, or from the day a door can be opened anywhere in it. (Asked as every map is drawn.)
export const galaxyOpen = (world) => { const age = world?.hisSpace?.age; return Boolean(age) && (Object.keys(age.regions || {}).length > 0 || (age.colonies || []).some((one) => starOf(one?.place)) || knows(world, "The Far Door")); };
// Every region he is in: [{ n, name, begun, share, full, worlds, run, by, sent }].
export const regionsOf = (world, of = MILKY) => { const part = partOf(world, of), { grown } = clockOf(part); return Object.entries(part.regions).map(([n, row]) => { const share = shareAt(uOf(row, grown)); return { n: Number(n), name: clean(row.name, 40) || regionNamed(n)?.name || "", begun: row.begun, by: row.by || "", run: row.run || "", sent: row.sent || 0, share, full: share >= 1, worlds: Math.max(1, Math.round(share * REGION_WORLDS)) }; }); };
export const regionOf = (world, n) => regionsOf(world, galaxyOfRegion(n)).find((one) => one.n === Number(n)) || null;
// All of it in one line: { begun, full, worlds, share: of the whole galaxy, brings: a month }.
export const galaxySum = (world, of = MILKY) => { const all = regionsOf(world, of); return { begun: all.length, full: all.filter((one) => one.full).length, worlds: all.reduce((sum, one) => sum + one.worlds, 0), share: all.reduce((sum, one) => sum + one.share, 0) / of.count, brings: clockOf(partOf(world, of)).brings }; };
// The days till a region is full, at the pace of today; null where nothing moves it.
export const daysToFull = (world, n) => { const part = partOf(world, galaxyOfRegion(n)), row = part.regions[n], { grown, pace } = clockOf(part); return row && pace ? Math.max(0, Math.ceil((FULL * MILLION - (grown - (row.at || 0))) / pace)) : null; };

// --- Spreading ----------------------------------------------------------------------------------------------------------------------------------------------
// Where he can point it: everywhere (""), a great place, a region ("r12"), or nowhere at all ("stop").
const aimOf = (towards, of = MILKY) => { const place = of.places.find(({ key }) => key === towards), n = /^r(\d+)$/.exec(towards || "")?.[1]; return place || (n && galaxyOfRegion(n) === of ? regionNamed(n) : null); };
// (As it stands in a sentence: the centre, the Eagle Nebula, NGC 206; a region by its own name.)
export const greatSaid = ({ name }) => (/\d/.test(name) ? name : `the ${name.replace(/^The /, "")}`);
export const towardsSaid = (towards, of = MILKY) => { const one = aimOf(towards, of); return towards === "stop" ? "nowhere: they stay where they are" : !one ? "everywhere" : one.key ? greatSaid(one) : one.name; };
// The next one people go on to from a region: near it, and near where he has pointed them.
const nextFrom = (from, had, aim, of) => {
  let best = null, least = Infinity;
  for (const one of of.regions) { if (had[one.n]) continue; const far = Math.round(Math.hypot(one.x - from.x, one.y - from.y) + (aim ? 2 * Math.hypot(one.x - aim.x, one.y - aim.y) : 0)); if (far < least) { least = far; best = one; } }
  return best;
};
const MILESTONES = Object.freeze([10, 50, 100, 240, 480]), marksOf = (of) => MILESTONES.filter((many) => many < of.count);
// What is told of any galaxy but ours goes by a name of its own (`far-region`), so that nothing which reads the news of ours (spaceLine.js) has a word more for it.
const kindIn = (of, what) => (of.index ? `far-${what}` : what);
// What is told of one that began, and of what is in it; and how many there are now, at some of them.
const toldOf = (of, n, how, many, day) => {
  const { name } = regionNamed(n), great = greatIn(n), rows = [], all = of.index ? `${of.name}'s ${of.count} regions` : `the galaxy's ${of.count} regions`;
  if (how === "long") rows.push({ on: day, what: kindIn(of, "opens"), id: of.key, place: `r${n}`, says: `The long door is open. Your people stand in ${of.said}, and the whole of the galaxy they came from is one light in its sky` });
  else if (great.length) rows.push({ on: day, what: kindIn(of, "great"), id: great[0].key, place: `r${n}`, says: `Your people are at ${greatSaid(great[0])}. ${PRIZES[great[0].key].replace(/\.$/, "")}` });
  else rows.push({ on: day, what: kindIn(of, "region"), id: `r${n}`, place: `r${n}`, says: many === 1 ? `Your people begin to fill ${name === "The Sun's own region" ? "the Sun's own region of the galaxy" : name}: the first of ${REGION_COUNT}` : how === "door" ? `A door is open to ${name}, and people are going through` : how === "ark" ? `Your people go out from their colony to fill ${name}` : `${name} has its first people` });
  if (marksOf(of).includes(many)) rows.push({ on: day, what: kindIn(of, "galaxy"), id: String(many), says: `Your people are in ${many} of ${all}` });
  if (many === of.count) rows.push({ on: day, what: kindIn(of, "galaxy"), id: "all", says: `There are people of yours in every region of ${of.said}` });
  return rows;
};
// Some regions of one galaxy begun on a day: [[n, how]], `how` "ark" | "door" | "long" | "spread".
const withBegun = (world, list, day, of = MILKY) => {
  const { regions } = partOf(world, of), { grown } = clockOf(partOf(world, of)), next = { ...regions }, rows = []; let many = Object.keys(regions).length;
  for (const [n, how] of list) { if (next[n] || !regionNamed(n)) continue; next[n] = { begun: day, at: grown, ...(how === "spread" ? {} : { by: how }) }; many += 1; rows.push(...toldOf(of, n, how, many, day)); }
  return many === Object.keys(regions).length ? { world, happened: [] } : { world: withAge(world, (age) => ({ ...put(age, of, { regions: next }), ...(rows.length ? told(age, ...rows) : {}) })), happened: rows };
};
const spread = (world, day, of) => {
  const part = partOf(world, of), { grown, wait, to } = clockOf(part); if (part.towards === "stop") return { world, happened: [] };
  const aim = aimOf(part.towards, of), had = { ...part.regions }, on = [], sent = {}; let left = of.count - Object.keys(had).length;
  // (Those that began first go first.)
  for (const [n, row] of Object.entries(part.regions).sort(([a, x], [b, y]) => (x.at || 0) - (y.at || 0) || a - b)) {
    if (left <= 0) break; const more = to - (row.sent || 0); if (more <= 0 || grown - (row.at || 0) < wait) continue;
    let went = 0; for (; went < more && left > 0; went += 1, left -= 1) { const one = nextFrom(regionNamed(n), had, aim, of); had[one.n] = true; on.push([one.n, "spread"]); }
    sent[n] = (row.sent || 0) + went;
  }
  if (!on.length) return { world, happened: [] };
  return withBegun(withAge(world, (age) => put(age, of, { regions: Object.fromEntries(Object.entries(part.regions).map(([n, row]) => [n, sent[n] ? { ...row, sent: sent[n] } : row])) })), on, day, of);
};

// --- The wonders his people come upon (gifts.js) -----------------------------------------------------------------------------------------------------------------
// Told a line each, and the last two dozen of those lines kept, so that they never push out what is bigger.
const WONDERS_KEPT = 24;
export const withWondersTold = (world, rows) => (rows.length ? { world: withAge(world, (age) => { const all = [...age.told, ...rows], old = all.filter(({ what }) => what === "wonder").slice(0, -WONDERS_KEPT); return told({ told: all.filter((one) => !old.includes(one)) }); }), happened: rows } : { world, happened: [] });
export const wonderSaid = (one, who) => `${who} found ${one.name}: ${one.says.slice(0, 1).toLowerCase()}${one.says.slice(1, -1)}`;
// (`only`: one region that has just begun, and none that began the same day before it.)
const wondersCome = (world, day, from, of, only = 0) => {
  const { stars } = ageOf(world), part = partOf(world, of), { grown } = clockOf(part), rows = [];
  for (const [n, row] of Object.entries(part.regions)) {
    const at = row.at || 0; if (from - at >= FULL * MILLION || (only && Number(n) !== only)) continue;
    const all = wondersIn(Number(n)); all.forEach((one, k) => { const on = at + foundAt(k, all.length); if (on <= grown && (on > from || (!k && row.begun === day)) && !stars[one.key]?.seen) rows.push({ on: day, what: "wonder", id: one.key, place: one.key, says: wonderSaid(one, "Your people have") }); });
  }
  return withWondersTold(world, rows);
};

// --- Money ----------------------------------------------------------------------------------------------------------------------------------------------------
// What a full region brings in a month at its full price, in pounds. Looked over on the first of each month. One that somebody runs for him brings a quarter
// more. All of a galaxy sells to one market (market.js), so that each more brings more, and less than the one before it; and what is at its middle doubles
// what comes of it. Whoever comes to see a wonder pays there too.
const goodsOf = (one) => one.share * (one.run ? DIALS.run : 1) * DIALS.brings, goodsOfAll = (world, of) => regionsOf(world, of).reduce((sum, one) => sum + goodsOf(one), visitorsPay(world, of.index)), doubled = (world, of) => (of.index ? (reached(world, "heart") ? ANDROMEDA_DIALS.heart : 1) : reached(world, "centre") ? DIALS.centre : 1), marketOf = (of) => (of.index ? of.key : "galaxy");
const bringsOf = (world, of) => Math.round(sold(goodsOfAll(world, of), marketOf(of)) * doubled(world, of));
// One region's part of that.
export const regionBrings = (world, one) => { const of = galaxyOfRegion(one.n); return Math.round(goodsOf(one) * shareSold(goodsOfAll(world, of), marketOf(of)) * doubled(world, of)); };
const firstAfter = (day) => { const [year, month] = day.split("-").map(Number); return `${month === 12 ? year + 1 : year}-${String(month === 12 ? 1 : month + 1).padStart(2, "0")}-01`; };

// --- What he does himself -------------------------------------------------------------------------------------------------------------------------------------
// Whether a colony of his stands in a region already, round any star of it.
export const settledIn = (world, n, date = "") => coloniesOf(world, date).some((one) => starOf(one.place) && regionOfStar(starOf(one.place)) === Number(n));
// What it costs him to open one: more for each he holds in that galaxy.
export const doorPrice = (world, n = 0, date = "") => {
  const of = galaxyOfRegion(n), there = of.index ? ANDROMEDA_DIALS.door * (reached(world, "m32", date) ? ANDROMEDA_DIALS.m32 : 1) : DIALS.door;
  return Math.round((there * (Object.keys(partOf(world, of).regions).length + 1) ** 2 * (knows(world, "A Thousand Doors", date) ? DIALS.thousandDoors : 1) * (reached(world, "perseus", date) ? DIALS.perseus : 1) * (n && settledIn(world, n, date) ? DIALS.fromColony : 1)) / giftOf(world, "doors"));
};
// The Far Door: a door to a region, open the same day, with nobody there yet to open it from the other side. Where a colony of his stands already it needs no
// door: people go out from there, for half the price.
export const withDoor = (world, player, n, when) => {
  const { date } = when, one = regionNamed(n), of = galaxyOfRegion(n), settled = Boolean(one) && settledIn(world, one.n, date);
  if (!one) return { world, problem: "Choose a region." };
  if (partOf(world, of).regions[one.n]) return { world, problem: "Your people are there already." };
  if (!reachedGalaxy(ageOf(world), of)) return { world, problem: `The long door to ${of.said} has to open first.` };
  if (!settled && !knows(world, "The Far Door", date)) return { world, problem: "You need The Far Door first, or a colony there." };
  const paid = pay(world, player, doorPrice(world, one.n, date), settled ? `Filling ${one.name}` : `The door to ${one.name}`, date);
  if (paid.problem) return { world, problem: paid.problem };
  const begun = withBegun(withAgeOn(paid.world, date, () => ({})), [[one.n, settled ? "ark" : "door"]], date, of).world, { grown } = clockOf(partOf(begun, of));
  return { world: withSpeeds(wondersCome(begun, date, grown, of, one.n).world, date) };
};
// The long door: to another galaxy altogether. It is paid for on the day it is begun, takes its years, and opens on a region of its own there.
export const LONG_NEEDS = "A Thousand Doors";
export const longDoorOn = (world, of) => partOf(world, of).on || "";
export const withLongDoor = (world, player, of, when) => {
  const { date } = when, { opens, years } = ANDROMEDA_DIALS;
  if (!of?.index) return { world, problem: "Choose a galaxy." };
  if (longDoorOn(world, of)) return { world, problem: reachedGalaxy(ageOf(world), of) ? "It is open." : "It is being built." };
  if (!knows(world, LONG_NEEDS, date)) return { world, problem: `You need ${LONG_NEEDS} first.` };
  const paid = pay(world, player, opens, `The long door to ${of.said}`, date), on = addGameDays(date, Math.round(years * YEAR));
  return paid.problem ? { world, problem: paid.problem } : { world: withAgeOn(paid.world, date, (age) => put(age, of, { since: date, on })), on };
};
export const withTowards = (world, towards, when, of = MILKY) => (towards && towards !== "stop" && !aimOf(towards, of) ? { world, problem: "Choose where to." } : { world: withAgeOn(world, when.date, (age) => put(age, of, { towards: towards || "" })) });
const withRow = (world, n, when, change) => { const of = galaxyOfRegion(n); return withAgeOn(world, when.date, (age) => { const { regions } = partOfAge(age, of); return put(age, of, { regions: { ...regions, [n]: change(regions[n]) } }); }); };
export const withRegionRun = (world, n, id, when) => {
  const run = runnerOf(world, id, when.date);
  if (run === null || !partOf(world, galaxyOfRegion(n)).regions[n]) return { world, problem: "They can't go." };
  return { world: withRow(world, n, when, ({ run: _was, ...row }) => ({ ...row, ...(run ? { run } : {}) })) };
};
// "" gives it its own name back.
export const withRegionName = (world, n, name, when) => { const said = clean(name, 40); return partOf(world, galaxyOfRegion(n)).regions[n] ? { world: withRow(world, n, when, ({ name: _was, ...row }) => ({ ...row, ...(said && said !== regionNamed(n).name ? { name: said } : {}) })) } : { world, problem: "Your people aren't there yet." }; };
const withSpeed = (world, day, of) => { const was = clockOf(partOf(world, of)), now = speedOf(world, day, of); return Object.keys(now).every((key) => was[key] === now[key]) ? world : withAge(world, (age) => put(age, of, { galaxy: { ...was, ...now } })); };
// (What is found in one may move the others too.)
const withSpeeds = (world, day) => GALAXIES.reduce((next, of) => (Object.keys(partOf(next, of).regions).length ? withSpeed(next, day, of) : next), world);

// --- Its days (parts.js) ----------------------------------------------------------------------------------------------------------------------------------------
// The next day on which something of one galaxy happens, "" for none.
const nextIn = (part, of, from) => {
  const rows = Object.entries(part.regions), { grown, pace, wait, to } = clockOf(part), month = firstAfter(from); if (!pace) return addGameDays(from, 1);
  const inDays = (row, u) => Math.max(1, Math.ceil((u - (grown - (row.at || 0))) / pace)), some = [];
  if (rows.length < of.count && part.towards !== "stop") for (const [, row] of rows) if ((row.sent || 0) < to) some.push(inDays(row, wait));
  // (The next wonder in each that isn't full.)
  for (const [n, row] of rows) { const gone = grown - (row.at || 0); if (gone >= FULL * MILLION) continue; const many = wondersIn(Number(n)).length; for (let k = 1; k < many; k += 1) if (foundAt(k, many) > gone) { some.push(inDays(row, foundAt(k, many))); break; } }
  // (The first to be full, so many of them, and the last of all.)
  const at = rows.map(([, row]) => row.at || 0).sort((a, b) => a - b);
  for (const one of [1, ...marksOf(of), of.count].filter((many) => many <= at.length).map((many) => at[many - 1])) if (grown - one < FULL * MILLION) some.push(inDays({ at: one }, FULL * MILLION));
  const soon = some.length ? addGameDays(from, Math.min(...some)) : month; return soon < month ? soon : month;
};
// All that is due by a day in one of them; `from`: the last day worked out to. The world as it is for the next, and what happened.
const dayIn = (world, day, from, of) => {
  const part = partOf(world, of), none = !Object.keys(part.regions).length, begins = [];
  // (Ours begins with the first colony of his round another star, any other with its long door. All after it he opens himself.)
  if (none && of.index && part.on && part.on <= day) begins.push([of.regionAt(of.home.x, of.home.y).n, "long"]);
  if (none && !of.index) { const first = coloniesOf(world, day).filter((one) => starOf(one.place) && !galaxyOfRegion(regionOfStar(starOf(one.place))).index).sort((a, b) => (a.since < b.since ? -1 : a.since > b.since ? 1 : 0))[0]; if (first) begins.push([regionOfStar(starOf(first.place)), "ark"]); }
  if (none && !begins.length) return { world, happened: [] };
  const was = clockOf(part), grown = was.grown + was.pace * Math.max(0, diffGameDays(from, day)), happened = [];
  let next = withAge(world, (age) => put(age, of, { galaxy: { ...was, grown } }));
  const take = (done) => { next = done.world; happened.push(...done.happened); };
  if (begins.length) take(withBegun(next, begins, day, of));
  next = withSpeed(next, day, of);
  take(spread(next, day, of)); take(wondersCome(next, day, was.grown, of));
  // The first that is full, so many of them, and all.
  const rows = Object.entries(partOf(next, of).regions), end = (row, at) => at - (row.at || 0) >= FULL * MILLION, news = [], now = rows.filter(([, row]) => end(row, grown)).length, before = rows.filter(([, row]) => end(row, was.grown)).length, what = kindIn(of, "full");
  if (now && !before) { const [n] = rows.find(([, row]) => end(row, grown)); news.push({ on: day, what, id: `r${n}`, says: `${regionNamed(n).name.replace(/^The Sun's own region$/, "The Sun's own region of the galaxy")} is full: eight million worlds with people on them` }); }
  const many = marksOf(of).findLast((one) => one <= now && one > before); if (many) news.push({ on: day, what, id: String(many), says: `${many} of ${of.index ? `${of.name}'s` : "the galaxy's"} ${of.count} regions are full` });
  if (now === of.count && before < now) news.push({ on: day, what, id: "all", says: `${of.index ? `All of ${of.name}` : "The whole galaxy"} is yours: every world worth living on has people of yours on it` });
  if (news.length) { next = withAge(next, (age) => told(age, ...news)); happened.push(...news); }
  return { world: next, happened };
};
export const GALAXY = Object.freeze({
  key: "galaxy",
  // (A clock that stands at another pace than it should, as in a save from before a number was turned, is set right on the first day of a skip, however long that is.)
  begin: (world, _player, from) => ({ stale: withSpeeds(world, from) !== world }),
  nextDay: (age, from, kept) => {
    if (kept?.stale) { kept.stale = false; return addGameDays(from, 1); }
    const days = GALAXIES.map((of) => {
      const part = partOfAge(age, of); if (Object.keys(part.regions).length) return nextIn(part, of, from);
      if (of.index) return part.on ? (part.on > from ? part.on : addGameDays(from, 1)) : "";
      // (His first colony round another star, also in a save from before there was a galaxy: that is seen to at once.)
      return age.colonies.some((one) => one?.since <= from && starOf(one.place) && !galaxyOfRegion(regionOfStar(starOf(one.place))).index) ? addGameDays(from, 1) : "";
    }).filter(Boolean);
    return days.length > 1 ? days.reduce((a, b) => (a < b ? a : b)) : days[0] || "";
  },
  onDay: (world, day, { from }) => {
    const happened = [], fresh = GALAXIES.map((of) => !clockOf(partOf(world, of)).pace); let next = world;
    for (const of of GALAXIES) { const done = dayIn(next, day, from, of); next = done.world; happened.push(...done.happened); }
    next = withSpeeds(next, day);
    GALAXIES.forEach((of, n) => { if (!Object.keys(partOf(next, of).regions).length || !(day.endsWith("-01") || fresh[n])) return; const brings = bringsOf(next, of); next = withAge(next, (age) => put(age, of, { galaxy: { ...clockOf(partOfAge(age, of)), brings } })); });
    return { world: next, happened };
  },
  month: (world) => GALAXIES.flatMap((of) => { const { brings } = clockOf(partOf(world, of)); return brings ? [{ key: marketOf(of), name: of.name, amount: brings }] : []; }),
  moved: (before, after) => GALAXIES.flatMap((of) => { const was = partOfAge(before, of), now = partOfAge(after, of); return [
    ...(now.on && !was.on ? [`A long door begun, to ${of.said}`] : []),
    ...Object.entries(now.regions).filter(([n, row]) => was.regions[n] && (row.name || "") !== (was.regions[n].name || "")).map(([n, row]) => `${regionNamed(n)?.name} is called ${row.name || regionNamed(n)?.name}`),
    ...Object.entries(now.regions).filter(([n, row]) => row.by === "door" && !was.regions[n]).map(([n]) => `A door opened to ${regionNamed(n)?.name}`),
    ...Object.entries(now.regions).filter(([n, row]) => row.by === "ark" && !was.regions[n]).map(([n]) => `Your people go out from their colony to fill ${regionNamed(n)?.name}`),
    ...((was.towards || "") !== (now.towards || "") ? [`Your people spread towards ${towardsSaid(now.towards, of)}`] : []),
    ...Object.entries(now.regions).filter(([n, row]) => was.regions[n] && (row.run || "") !== (was.regions[n].run || "")).map(([n, row]) => (row.run ? `${regionNamed(n)?.name} has somebody to run it` : `Nobody runs ${regionNamed(n)?.name} now`)),
  ]; }),
});
