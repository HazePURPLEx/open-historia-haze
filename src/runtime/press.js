/*! Open Historia — his press, and showing off what he builds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Do 1/2/3 and 4" (HazePURPLEx, 2026-12-17). He pitches an outlet about one of his ventures, something he has built or
// himself; they say yes or no by how known he is and how much of a story it is, and what runs brings users and fame by
// the outlet's size, a bad one losing some. What he has built he may show in public or on a stage, each Mark news again.
// Kept with his deals (world.deals.press, deals.js):
//
//   (A party at his home, homeRise.js, and a big moment he is asked to, moments.js, are kept and settled the same way.)
//   { id, kind: interview | show | party | moment, outlet, size, build, mark, venture, angle, status, made, date, verdict, users, fame, headline }
//   status  asked (they want him: his to accept); waiting; out; refused; declined
//   date    the day it is answered and runs; `sure`: they asked him, so they will not refuse
//
// Only he pitches, shows or accepts, or his press officer for him (below). What comes of one is worked out by the game before the time skip that reaches its
// day, so the story tells what the numbers say. Pure.
import { keepLive } from "./keepLive.js";
import { lineBody, taggedLine, wordLine } from "./recordLine.js";
import { addGameDays, diffGameDays, isGameDate, normalizeGameDate } from "./gameDates.js";
import { movePersonStat, personStatValue } from "./person.js";
import { beforeLaunch, normalizeVentures } from "./ventures.js";
import { buildTitle, productOf } from "./workshopRecords.js";
import { canJoin, takeUp, withJoined } from "./ventureReach.js";
import { HOME_KINDS, homeKindOf } from "./homeRise.js";
import { mediaFor } from "./mediaDoor.js";
import { MOMENTS, momentDue, momentNamed, momentTitle, momentTold } from "./moments.js";
import { cityOf } from "./countryLife.js";
import { lustGain, statsAtWork, withReason } from "./yourStats.js";
import { yearlySum } from "./amounts.js";
import { fortuneOf, livingHomeOf, withMoneyIn, withMoneyOut, worthOf } from "./character.js";
import { doorSays } from "./doorsSay.js";

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most = 200) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => oneLine(value, 300).toLowerCase();
const dateOf = (value) => (isGameDate(oneLine(value, 20)) ? normalizeGameDate(oneLine(value, 20)) : "");
const count = (value) => Number(value || 0).toLocaleString("en-GB");
const PROFILE = "Public profile";

// `need`: how much of a story it takes; `days`: how long they take; what a good one brings: `users` (of a free app at
// quality 100), `fame` and `buzz`; `to`: as known as it can make him.
export const PRESS_SIZES = Object.freeze({
  local: { label: "Local paper or radio", need: 15, days: 2, users: 30, fame: 1, buzz: 0.1, to: 30 },
  online: { label: "Website, blog or podcast", need: 28, days: 3, users: 250, fame: 1, buzz: 0.25, to: 45 },
  national: { label: "National paper or TV", need: 55, days: 7, users: 1500, fame: 3, buzz: 0.6, to: 75 },
  global: { label: "Known all over the world", need: 80, days: 14, users: 6000, fame: 6, buzz: 1, to: 100 },
});
export const SHOW_PLACES = Object.freeze({
  street: { label: "Out in public", days: 1, users: 60, fame: 2, buzz: 0.3, to: 35 },
  stage: { label: "On stage", days: 3, users: 400, fame: 4, buzz: 0.7, to: 60 },
});
export const PRESS_VERDICTS = Object.freeze({ bad: "went badly", fine: "went fine", good: "went well", great: "everyone is talking about it" });
export const PRESS_MOST = 60;
const LIFT = { bad: -0.5, fine: 0.5, good: 1, great: 2 };
const LUCK = 30;
const OLD_NEWS_DAYS = 60;
const ORDER = [...Object.keys(PRESS_SIZES), ...Object.keys(SHOW_PLACES)];
const BUILD_WEIGHT = { gadget: 0.5, robot: 1, machine: 2, giant: 4, colossus: 8 };
const BUILD_STORY = { gadget: -4, robot: 0, machine: 10, giant: 25, colossus: 45 };
const KINDS = ["interview", "show", "party", "moment"];
const PARTY_DAYS = 3;
const STATUSES = ["asked", "waiting", "out", "refused", "declined"];
let made = 0;
const newId = () => `press-${globalThis.crypto?.randomUUID?.().slice(0, 8) || `${Date.now().toString(36)}${(made += 1)}`}`;
const chance = (text) => {
  let hash = 2166136261;
  for (const letter of String(text)) hash = Math.imul(hash ^ letter.codePointAt(0), 16777619);
  hash = Math.imul(hash ^ (hash >>> 15), 2246822507);
  return ((hash ^ (hash >>> 13)) >>> 0) / 4294967296;
};
const sizeOf = (value) => {
  const said = fold(value);
  if (Object.hasOwn(PRESS_SIZES, said)) return said;
  return /world|global|huge|giant|international/.test(said) ? "global" : /national|tv|big/.test(said) ? "national" : /local|small/.test(said) ? "local" : "online";
};
const placeOf = (value) => (/stage|event|show|conference|launch|expo|live/.test(fold(value)) ? "stage" : "street");
const weightOf = (entry) => ({ show: SHOW_PLACES, moment: MOMENTS }[entry.kind]?.[entry.size] || (entry.kind === "party" ? HOME_KINDS[entry.size].party : PRESS_SIZES[entry.size]));
const sizeIn = (kind, size) => (kind === "show" ? placeOf(size) : kind === "party" ? (Object.hasOwn(HOME_KINDS, size) ? size : "room") : kind === "moment" ? momentNamed(size) : sizeOf(size));

const normalizeEntry = (raw) => {
  const kind = KINDS.includes(raw?.kind) ? raw.kind : "interview";
  const outlet = oneLine(raw?.outlet, 80);
  const build = oneLine(raw?.build, 80);
  if (kind === "show" ? !build : kind === "interview" ? !outlet : kind === "moment" && !momentNamed(raw.size)) return null;
  const status = STATUSES.includes(raw.status) ? raw.status : "waiting";
  return {
    id: oneLine(raw.id, 60) || newId(), kind, outlet, size: sizeIn(kind, raw.size), build, mark: Math.max(0, Math.trunc(Number(raw.mark) || 0)), venture: oneLine(raw.venture, 80),
    angle: oneLine(raw.angle, 240), status, ...(raw.sure === true ? { sure: true } : {}), ...(raw.played === true ? { played: true } : {}), ...(Number(raw.cost) > 0 ? { cost: Math.round(Number(raw.cost)) } : {}), made: dateOf(raw.made), date: dateOf(raw.date),
    ...(status === "out" ? { verdict: Object.hasOwn(PRESS_VERDICTS, raw.verdict) ? raw.verdict : "fine", users: Math.round(Number(raw.users) || 0), fame: Math.round(Number(raw.fame) || 0) } : {}),
    ...(oneLine(raw.headline, 160) ? { headline: oneLine(raw.headline, 160) } : {}),
    // One the story ran by itself (a paper's piece about him that he never arranged here): kept so no later time skip
    // prints it again, and nothing added for it.
    ...(status === "out" && raw.told === true ? { told: true } : {}),
  };
};
export const normalizePress = (raw) => {
  const entries = [];
  for (const entry of list(raw)) {
    const one = normalizeEntry(entry);
    if (one && !entries.some((kept) => kept.id === one.id)) entries.push(one);
  }
  return keepLive(entries, PRESS_MOST, (entry) => (["asked", "waiting"].includes(entry.status) ? 2 : 1));
};
const pressOf = (world) => normalizePress(world?.deals?.press);
const withPress = (world, press) => ({ ...world, deals: { ...(world?.deals || {}), press: normalizePress(press) } });

// --- His press officer ------------------------------------------------------------------------------------
// "can you hire a press officer that automatically deals with press, make sure it deals with all press stuff
// automatically so u don't need to manually" (HazePURPLEx, 2026-12-21). Kept with his deals (world.deals.pressOfficer):
//   { name, salary (a year), since, paidThrough }
// Every interview he is asked for and every big moment he is invited to is accepted for him the day it comes; each time
// skip they may pitch one outlet for him, one likely to say yes; and the story sends the press to them, never to him.
// Paid from his Fortune at each time skip, for the days since last paid; one he cannot pay leaves.
export const PRESS_OFFICER_SALARY = 40000;
export const normalizePressOfficer = (raw) => {
  const name = oneLine(raw?.name, 60);
  if (!name) return null;
  const since = dateOf(raw.since);
  return { name, salary: Math.max(0, Math.round(Number(raw.salary) || 0)), since, paidThrough: dateOf(raw.paidThrough) || since };
};
export const pressOfficerOf = (world) => normalizePressOfficer(world?.deals?.pressOfficer);
// One who left because he could not pay them, and the day, so the period's summary says so (world.deals.pressOfficerLeft,
// recapBusiness.js; BUGS.md B-21). Gone once he hires another.
export const normalizeOfficerLeft = (raw) => (oneLine(raw?.name, 60) && dateOf(raw?.date) ? { name: oneLine(raw.name, 60), date: dateOf(raw.date) } : null);
// What he has been asked, answered yes by his officer. The world as it was where he has none or nothing is asked.
export const withOfficerAnswers = (world, { date = "", player = "" } = {}) => {
  if (!pressOfficerOf(world)) return world;
  return pressOf(world).filter((entry) => entry.status === "asked").reduce((next, entry) => answerPress(next, entry.id, true, { date, player }), world);
};
// Hired (or another in their place) the day `date`; `null` lets them go.
export const withPressOfficer = (world, officer, { date = "", player = "" } = {}) => {
  const { pressOfficer: _gone, pressOfficerLeft: _left, ...deals } = world?.deals || {};
  // (The one he has, written again, is a change of their pay: hired when they were, and owed since they were last paid.)
  const had = pressOfficerOf(world);
  const kept = officer && had && fold(officer.name) === fold(had.name) ? had : null;
  const hired = officer ? normalizePressOfficer({ ...officer, since: kept?.since || date, paidThrough: kept?.paidThrough || date }) : null;
  if (officer && !hired) return world;
  return withOfficerAnswers({ ...world, deals: hired ? { ...deals, pressOfficer: hired } : deals }, { date, player });
};
// Their pay to `to`, from his Fortune. { world, notes }
const payOfficer = (world, to, player) => {
  const officer = pressOfficerOf(world);
  if (!officer || !isGameDate(to) || !officer.paidThrough || diffGameDays(officer.paidThrough, to) <= 0) return { world, notes: [] };
  const owed = Math.round((officer.salary * diffGameDays(officer.paidThrough, to)) / 365);
  const paid = owed > 0 ? withMoneyOut(world, player, { amount: owed, text: `${officer.name}, press officer`, date: to }) : { world, paid: 0 };
  // (Where he keeps no Fortune the game moves, nothing is ever taken, and nobody goes unpaid.)
  const has = fortuneOf(world, player);
  if (owed > 0 && paid.paid < owed && has !== null && Number.isFinite(has)) {
    const { pressOfficer: _gone, ...deals } = paid.world.deals || {};
    return { world: { ...paid.world, deals: { ...deals, pressOfficerLeft: { name: officer.name, date: to } } }, notes: [`${officer.name} left: he could not pay them`] };
  }
  return { world: { ...paid.world, deals: { ...paid.world.deals, pressOfficer: { ...officer, paidThrough: to } } }, notes: paid.paid > 0 ? [`${officer.name} paid ${count(paid.paid)}`] : [] };
};

// --- How much of a story it is ---------------------------------------------------------------------------
const buildNamed = (world, name) => (name ? list(world?.character?.builds).find((build) => fold(build?.name) === fold(name)) : null) || null;
const ventureNamed = (world, name) => (name ? normalizeVentures(world?.ventures).ventures.find((venture) => fold(venture.name) === fold(name)) : null) || null;
export const fameOf = (world) => Number(personStatValue(world, PROFILE)) || 0;
export const storyOf = (world, { build = "", venture = "" } = {}) => {
  const thing = buildNamed(world, build);
  const app = ventureNamed(world, venture);
  const built = thing ? 10 + 5 * Math.min(6, Number(thing.mark) || 1) + (BUILD_STORY[thing.size] || 0) : 0;
  const sold = app ? Math.min(25, Math.log10(1 + app.audience) * 5) + Math.max(0, Number(app.buzz) || 0) * 8 + Math.max(0, app.quality - 50) / 5 : 0;
  return fameOf(world) + Math.max(built, sold) + (built && sold ? 5 : 0);
};
// The chance an outlet of this size says yes, 0 to 1, and in a word.
// (Who he knows opens a door: Connections, yourStats.js.)
// (And a woman of his in the media, where she is: mediaDoor.js.)
const needOf = (world, size, outlet = "") => { const { less, always } = mediaFor(world, sizeOf(size), outlet); return always ? -Infinity : PRESS_SIZES[sizeOf(size)].need - statsAtWork(world).press - less; };
export const pressOdds = (world, size, about = {}) => Math.max(0, Math.min(1, (storyOf(world, about) + LUCK - needOf(world, size, about.outlet)) / LUCK));
export const oddsWord = (odds) => (odds >= 0.85 ? "Very likely" : odds >= 0.5 ? "Likely" : odds >= 0.15 ? "They might" : odds > 0 ? "A long shot" : "Not yet: get better known first");
const biggestFor = (world, about) => Object.keys(PRESS_SIZES).filter((size) => pressOdds(world, size, about) > 0).at(-1) || "";

// --- What he does ----------------------------------------------------------------------------------------
const subject = (world, about, mention = "") => {
  const build = buildNamed(world, about);
  const venture = ventureNamed(world, build ? mention : about) || ventureNamed(world, mention);
  return { build: build?.name || "", mark: build ? Number(build.mark) || 1 : 0, venture: venture?.name || "" };
};
export const pitchPress = (world, { outlet, size, about = "", mention = "", angle = "" }, { date = "" } = {}) => {
  const press = pressOf(world);
  const sized = sizeOf(size);
  if (!oneLine(outlet) || press.some((entry) => entry.kind === "interview" && fold(entry.outlet) === fold(outlet) && ["waiting", "asked"].includes(entry.status))) return world;
  return withPress(world, [...press, { id: newId(), kind: "interview", outlet, size: sized, ...subject(world, about, mention), angle, status: "waiting", made: date, date: isGameDate(date) ? addGameDays(date, PRESS_SIZES[sized].days) : date }]);
};
export const showBuild = (world, { build, place, mention = "", where = "", angle = "" }, { date = "" } = {}) => {
  const thing = buildNamed(world, build);
  const press = pressOf(world);
  if (!thing || thing.status === "building" || press.some((entry) => entry.kind === "show" && fold(entry.build) === fold(build) && entry.status === "waiting")) return world;
  const size = placeOf(place);
  return withPress(world, [...press, { id: newId(), kind: "show", outlet: where, size, ...subject(world, build, mention), angle, status: "waiting", made: date, date: isGameDate(date) ? addGameDays(date, SHOW_PLACES[size].days) : date }]);
};
// One they asked him for: yes or no. One of his own, not yet answered: called off.
// (A party called off gives back what it cost.)
export const answerPress = (world, id, yes, { date = "", player = "" } = {}) => answered(yes ? world : refunded(world, pressOf(world).find((entry) => entry.id === id && entry.status === "waiting"), { date, player }), id, yes, { date });
const refunded = (world, entry, { date, player }) => (entry?.cost ? withMoneyIn(world, player, { amount: entry.cost, text: "Party called off", date }).world : world);
const answered = (world, id, yes, { date = "" } = {}) => withPress(world, pressOf(world).flatMap((entry) => {
  if (entry.id !== id) return [entry];
  if (entry.status === "asked") return [yes ? { ...entry, status: "waiting", sure: true, date: isGameDate(date) ? addGameDays(date, weightOf(entry).days) : entry.date } : { ...entry, status: "declined" }];
  return entry.status === "waiting" && !yes ? [] : [entry];
}));
// A party at the place he lives in: paid for as it is set, and only where he can pay. The world as it was where he cannot.
export const throwParty = (world, { mention = "", angle = "" } = {}, { date = "", player = "" } = {}) => {
  const press = pressOf(world);
  const size = homeKindOf(world?.character);
  const { cost } = HOME_KINDS[size].party;
  const has = fortuneOf(world, player);
  if (press.some((entry) => entry.kind === "party" && entry.status === "waiting") || (Number.isFinite(has) && has !== null && has < cost)) return world;
  const paid = withMoneyOut(world, player, { amount: cost, text: "A party at home", date });
  return withPress(paid.world, [...press, { id: newId(), kind: "party", outlet: livingHomeOf(world?.character)?.name || "", size, venture: ventureNamed(world, mention)?.name || "", angle, status: "waiting", made: date, date: isGameDate(date) ? addGameDays(date, PARTY_DAYS) : date, ...(paid.paid ? { cost: paid.paid } : {}) }]);
};
// He has played its night out himself, or given the interview in the chat ("If i accept these, can i do them manually?",
// HazePURPLEx, 2026-12-18): the time skip tells only what came after.
export const playedOut = (world, id) => withPress(world, pressOf(world).map((entry) => (entry.id === id ? { ...entry, played: true } : entry)));
// How he stands, for what he is asked to (moments.js); and the next he is asked to, as an entry, or null.
const standing = (world, player, date = "") => {
  const ventures = normalizeVentures(world?.ventures).ventures.filter(canJoin);
  const builds = list(world?.character?.builds).filter((build) => build?.status === "ready").sort((a, b) => storyOf(world, { build: b.name }) - storyOf(world, { build: a.name }));
  const best = [...ventures].sort((a, b) => storyOf(world, { venture: b.name }) - storyOf(world, { venture: a.name }))[0];
  return { best, build: builds[0], facts: { fame: fameOf(world), worth: worthOf(world, player, { date }).total, users: best?.audience || 0, quality: best?.quality || 0, built: builds.length > 0, mark: Number(builds[0]?.mark) || 0, size: builds[0]?.size || "" } };
};
const hadMoments = (world) => [...list(world?.deals?.moments), ...pressOf(world).filter((entry) => entry.kind === "moment").map((entry) => entry.size)];
export const momentComing = (world, { player = "", date = "" } = {}) => {
  if (!world?.person || pressOf(world).some((entry) => entry.kind === "moment" && entry.status === "asked")) return null;
  const { best, build, facts } = standing(world, player, date);
  const key = momentDue(facts, hadMoments(world));
  if (!key) return null;
  const { about } = MOMENTS[key];
  const country = world.person?.home || "";
  const title = momentTitle(key, { country, city: cityOf(world?.schedule?.settings?.home, country) });
  return { id: `moment-${key}`, kind: "moment", outlet: title, size: key, build: about === "build" ? build?.name || "" : "", mark: about === "build" && build ? Number(build.mark) || 1 : 0, venture: best?.name || "", status: "asked", made: date };
};
export const withoutPress = (world, id) => withPress(world, pressOf(world).filter((entry) => entry.id !== id));

// --- What comes of it ------------------------------------------------------------------------------------
// Each whose day falls by `to`, as it turns out in `world`, the game before the period: [{ entry, yes, verdict, users,
// fame, buzz }]. The story is told these, and the same ones are then settled.
// (`kindly`: the id of one that a woman of his has had printed for him, onceAMonth.js: it goes well.)
export const pressComing = (world, to, { kindly = "" } = {}) => {
  const press = pressOf(world);
  const due = press.filter((entry) => entry.status === "waiting" && entry.date && isGameDate(to) && diffGameDays(entry.date, to) >= 0).sort((a, b) => diffGameDays(b.date, a.date));
  // As known as each before it leaves him: one runs after another.
  let fame = fameOf(world);
  // (A woman of his in fame, where he lives: fourDoors.js.)
  const draws = doorSays("partyDraws", world);
  const ran = press.filter((entry) => entry.status === "out");
  return due.map((entry) => {
    const weight = weightOf(entry);
    const yes = entry.kind !== "interview" || entry.sure === true || storyOf(world, entry) + chance(`${entry.id}|answer`) * LUCK >= needOf(world, entry.size, entry.outlet);
    if (!yes) return { entry, yes };
    const thing = buildNamed(world, entry.build);
    const app = ventureNamed(world, entry.venture);
    const quality = entry.kind === "party" ? 70 : thing ? productOf(thing).quality : app ? app.quality : 60;
    const roll = chance(`${entry.id}|went`);
    const listed = MOMENTS[entry.size]?.sort === "list";
    const verdict = kindly && entry.id === kindly ? (roll < 0.85 ? "good" : "great") : !listed && roll < 0.25 - quality * 0.0018 ? (entry.kind === "interview" && mediaFor(world, entry.size, entry.outlet).fair ? "fine" : "bad") : roll < 0.45 ? "fine" : roll < 0.85 ? "good" : "great";
    // The same thing again is old news: the second time half, the third a third; a new Mark or a new release is fresh, and a
    // bigger name after a smaller one, or a piece after a showing, is no repeat.
    const released = app ? app.releases.filter((rel) => rel.status === "out" && rel.date && !rel.test).map((rel) => rel.date).sort((a, b) => diffGameDays(b, a)).at(0) || "" : "";
    const before = ran.filter((one) => one.kind === entry.kind && ORDER.indexOf(one.size) >= ORDER.indexOf(entry.size) && (entry.kind === "party" ? true : entry.kind === "moment" ? false : entry.build ? fold(one.build) === fold(entry.build) && one.mark === entry.mark : !one.build && fold(one.venture) === fold(entry.venture))
      && diffGameDays(one.date, entry.date) <= OLD_NEWS_DAYS && (entry.build || !released || diffGameDays(released, one.date) >= 0)).length;
    const share = 1 / (before + 1);
    // (How big the thing is counts where it is the thing people look at.)
    const size = thing && ["show", "interview"].includes(entry.kind) ? BUILD_WEIGHT[thing.size] || 1 : 1;
    const points = Math.round(weight.fame * size * share * (verdict === "bad" ? 0.5 : LIFT[verdict]));
    const after = Math.max(fame, Math.min(weight.to, fame + Math.max(verdict === "bad" ? 0 : share >= 0.5 ? 1 : 0, points)));
    const joins = app && canJoin(app);
    const users = !joins ? 0 : verdict === "bad" ? -Math.round(app.audience * 0.02 * share * (weight.buzz + 0.5)) : Math.round(weight.users * takeUp(app) * LIFT[verdict] * share * size * (entry.build && entry.kind !== "moment" ? 0.5 : 1));
    const done = { entry, yes, verdict, users, fame: Math.round(after - fame), buzz: joins ? Math.round(weight.buzz * LIFT[verdict] * share * (entry.build && entry.kind !== "moment" ? 0.7 : 1) * 100) / 100 : 0, guests: entry.kind === "party" ? Math.round(weight.guests * draws) : 0, connections: entry.kind === "party" ? Math.max(0, Math.round(weight.connections * draws * share * (verdict === "bad" ? 0 : LIFT[verdict]))) : 0 };
    fame = after;
    ran.push({ ...entry, status: "out" });
    return done;
  });
};
// What each of them that is due brings: { world, notes }.
const settled = (world, coming, to) => {
  const notes = [];
  let next = world;
  for (const { entry, yes, verdict, users, fame, buzz, connections } of coming) {
    if (!yes) {
      next = withPress(next, pressOf(next).map((one) => (one.id === entry.id ? { ...one, status: "refused" } : one)));
      notes.push(`${entry.outlet} said no`);
      continue;
    }
    const app = ventureNamed(next, entry.venture);
    const joined = app && (users || buzz) ? withJoined(next.ventures, app.id, users, { buzz, date: to }) : null;
    if (joined) next = { ...next, ventures: joined.ventures };
    const now = personStatValue(next, PROFILE);
    const raised = fame > 0 && now !== null ? movePersonStat(next, PROFILE, lustGain(next, "publicProfile", fame, { date: entry.date })) : null;
    if (raised?.stat) next = withReason(next, raised.world, raised.stat.key, { date: entry.date, why: pressTitle(entry) });
    const rose = raised?.stat ? Math.round(raised.after - raised.before) : 0;
    // A party brings him people to know, where his life keeps count of them.
    const knows = connections ? personStatValue(next, "Connections") : null;
    if (knows !== null) { const met = movePersonStat(next, "Connections", connections); if (met.stat) next = withReason(next, met.world, met.stat.key, { date: entry.date, why: pressTitle(entry) }); }
    next = withPress(next, pressOf(next).map((one) => (one.id === entry.id ? { ...one, status: "out", verdict, users: joined?.gained || 0, fame: rose } : one)));
    notes.push(`${pressTitle(entry)} ${wentSaid(entry, verdict)}${joined?.gained ? `, ${joined.gained > 0 ? "+" : ""}${count(joined.gained)} for ${app.name}` : ""}${rose ? `, ${PROFILE} +${rose}` : ""}`);
  }
  return { world: next, notes };
};
// A piece about him that a woman of his has had printed today, and what it brings him: { world, note }. Nothing else that is due is touched.
export const printedToday = (world, { id, outlet, size, about = "", mention = "" }, { date = "" } = {}) => {
  const others = pressOf(world), waiting = others.filter((entry) => entry.status === "waiting"), piece = { id, kind: "interview", outlet, size: sizeOf(size), ...subject(world, about, mention), status: "waiting", sure: true, made: date, date };
  const alone = withPress(world, [...others.filter((entry) => entry.status !== "waiting"), piece]), { world: next, notes } = settled(alone, pressComing(alone, date, { kindly: id }), date);
  return { world: waiting.length ? withPress(next, [...pressOf(next), ...waiting]) : next, note: notes[0] || "" };
};
// Onto the world after the period. `before`: the world the story was told from. { world, notes }
export const settlePress = (world, to, { before = world, player = "" } = {}) => {
  const { world: after, notes } = settled(world, pressComing({ ...before, deals: { ...(before?.deals || {}), press: pressOf(world) } }, to), to);
  let next = after;
  // A big moment he is asked to, by how he stood when its story was told.
  const asked = momentComing(before, { player, date: to });
  if (asked && !hadMoments(next).includes(asked.size)) {
    next = withPress({ ...next, deals: { ...next.deals, moments: [...hadMoments(next), asked.size] } }, [...pressOf(next), asked]);
    notes.push(`${asked.outlet}: he is invited`);
  }
  // His press officer: paid, then says yes to whatever asked him.
  const paid = payOfficer(next, to, player);
  next = withOfficerAnswers(paid.world, { date: to, player });
  return { world: next, notes: [...notes, ...paid.notes] };
};
const markedName = (entry) => buildTitle({ name: entry.build, mark: entry.mark });
const wentSaid = (entry, verdict) => (entry.told ? "ran" : entry.kind === "moment" ? momentTold(entry.size, verdict) : PRESS_VERDICTS[verdict]);
export const pressTitle = (entry) => (entry.kind === "party" ? `A party${entry.outlet ? ` at ${entry.outlet}` : ""}` : entry.kind === "show" ? `${markedName(entry)}, shown ${entry.size === "stage" ? "on stage" : "in public"}${entry.outlet ? ` (${entry.outlet})` : ""}` : entry.outlet);
export const pressAbout = (entry) => [entry.build && entry.kind !== "show" ? markedName(entry) : "", entry.venture].filter(Boolean).join(" and ");

// --- Record lines -------------------------------------------------------------------------------------------
//   [PRESS] pitch | outlet: Hackney Gazette | size: local | about: Regent | mention: Z-Call | angle: …
//   [PRESS] show | build: Regent | place: stage | where: … | mention: Z-Call
//   [PRESS] accept | outlet: …        decline | outlet: …        cancel | outlet: … (or build: …)
//   [PRESS] officer | name: … | salary: <a year>        dismiss            (his press officer: hired, let go)
//   a time skip's, where he has a press officer:  press pitch | outlet: … | size: … | about: …   (one, theirs)
//   a time skip's:  press ran | outlet: … | headline: …        press ask | outlet: … | size: … | about: …
//   either's:       press out | outlet: … | date: … | headline: …   (a piece about him the story ran, never arranged here)
const TAGGED = taggedLine("PRESS");
const SKIP_LINE = wordLine("press");
export const readPressLines = (text, { tagged = true } = {}) => {
  const ops = [];
  for (const line of String(text ?? "").replace(/\r/g, "").split("\n")) {
    const match = line.match(tagged ? TAGGED : SKIP_LINE) || (tagged ? null : line.match(TAGGED));
    if (!match) continue;
    const [head, ...parts] = lineBody(match[1]).split("|");
    const op = (head.trim().toLowerCase().match(/^[a-z]+/) || [""])[0];
    const fields = {};
    for (const part of parts) { const colon = part.indexOf(":"); if (colon > 0) fields[part.slice(0, colon).trim().toLowerCase().replace(/[^a-z]/g, "")] = part.slice(colon + 1).trim(); }
    if (["pitch", "show", "accept", "decline", "cancel", "party", "ran", "ask", "out", "officer", "dismiss"].includes(op)) ops.push({ op, fields });
  }
  return ops;
};
export const isPressLine = (line) => TAGGED.test(line);
const byName = (press, fields, statuses) => press.filter((entry) => statuses.includes(entry.status) && (fields.outlet ? fold(entry.outlet) === fold(fields.outlet) || (entry.kind === "party" && fold(fields.outlet) === "party") : fold(entry.build) === fold(fields.build || fields.about))).at(-1) || null;
// `skip`: a time skip's lines, which only name a headline or ask him; `his` false: read back off a story, so nothing is
// pitched, shown or answered.
export const applyPressOps = (world, ops, { date = "", skip = false, his = true, player = "" } = {}) => {
  let next = world;
  const notes = [];
  let asked = 0;
  let pitched = 0;
  for (const { op, fields } of list(ops)) {
    const press = pressOf(next);
    if (op === "out") {
      // A piece about him the story ran ("again the next sim its just posted this", HazePURPLEx, 2026-12-18: The
      // Independent's interview, printed three skips running): kept as out, once, so every skip after is told it ran.
      const outlet = oneLine(fields.outlet, 80);
      const headline = oneLine(fields.headline, 160);
      const when = dateOf(fields.date) || date;
      if (!outlet || !headline || press.some((entry) => entry.status === "out" && fold(entry.outlet) === fold(outlet) && fold(entry.headline) === fold(headline))) continue;
      next = withPress(next, [...press, { id: newId(), kind: "interview", outlet, size: fields.size || "national", status: "out", made: when, date: when, headline, verdict: "fine", users: 0, fame: 0, told: true }]);
      notes.push(`${outlet} ran "${headline}"`);
    } else if (op === "ran") {
      const told = byName(press, fields, ["out"]) || byName(press, fields, ["waiting"]);
      if (told && oneLine(fields.headline)) next = withPress(next, press.map((entry) => (entry.id === told.id ? { ...entry, headline: fields.headline } : entry)));
    } else if (op === "ask" && skip) {
      const about = subject(next, fields.about || "", fields.mention || "");
      const most = biggestFor(next, about);
      if (asked || !most || !oneLine(fields.outlet) || byName(press, { outlet: fields.outlet }, ["asked", "waiting"])) continue;
      const order = Object.keys(PRESS_SIZES);
      asked += 1;
      next = withPress(next, [...press, { id: newId(), kind: "interview", outlet: fields.outlet, size: order[Math.min(order.indexOf(sizeOf(fields.size)), order.indexOf(most))], ...about, angle: fields.angle || "", status: "asked", made: date }]);
      notes.push(`${oneLine(fields.outlet, 80)} wants to interview him`);
    } else if (op === "pitch" && skip && pressOfficerOf(next)) {
      // His press officer's one pitch of the period, no bigger than one likely to say yes.
      const about = fields.about || "";
      const likely = Object.keys(PRESS_SIZES).filter((size) => pressOdds(next, size, subject(next, about, fields.mention || "")) >= 0.5);
      const size = likely.includes(sizeOf(fields.size)) ? sizeOf(fields.size) : likely.at(-1);
      const before = pressOf(next).length;
      if (pitched || !size) continue;
      next = pitchPress(next, { outlet: fields.outlet, size, about, mention: fields.mention, angle: fields.angle }, { date });
      if (pressOf(next).length > before) { pitched += 1; notes.push(`${pressOfficerOf(next).name} pitched ${oneLine(fields.outlet, 80)}`); }
    } else if (!skip && his && op === "officer") {
      // (A salary it cannot read is the one they have, or the usual.)
      const had = pressOfficerOf(next);
      const same = had && fold(had.name) === fold(fields.name);
      const salary = yearlySum(fields.salary);
      const hired = withPressOfficer(next, { name: fields.name, salary: salary > 0 ? salary : same ? had.salary : PRESS_OFFICER_SALARY }, { date, player });
      if (JSON.stringify(pressOfficerOf(hired)) !== JSON.stringify(had)) { next = hired; notes.push(same ? `${had.name} is on ${count(pressOfficerOf(next).salary)} a year` : `${pressOfficerOf(next).name} hired as his press officer`); }
    } else if (!skip && his && op === "dismiss") {
      const officer = pressOfficerOf(next);
      if (officer) { next = withPressOfficer(next, null, { date, player }); notes.push(`${officer.name} let go`); }
    } else if (!skip && his) {
      const size = pressOf(next).length;
      if (op === "pitch") { next = pitchPress(next, { outlet: fields.outlet, size: fields.size, about: fields.about, mention: fields.mention, angle: fields.angle }, { date }); if (pressOf(next).length > size) notes.push(`Pitched ${oneLine(fields.outlet, 80)}`); }
      else if (op === "show") { const shown = showBuild(next, { build: fields.build || fields.about, place: fields.place || fields.size, where: fields.where, mention: fields.mention, angle: fields.angle }, { date }); if (shown !== next) { next = shown; notes.push(`${pressTitle(pressOf(next).at(-1))}: set`); } }
      else if (op === "party") { const thrown = throwParty(next, { mention: fields.mention, angle: fields.angle }, { date, player }); notes.push(thrown !== next ? `A party is set, ${count(pressOf(thrown).at(-1).cost)} paid` : "No party: one is set already, or he can't pay for it"); next = thrown; }
      else {
        const meant = byName(press, fields, op === "cancel" ? ["waiting"] : ["asked"])
          // His no wins over a yes already given for him by his press officer, or by himself (BUGS.md B-8).
          || (op === "decline" ? byName(press.filter((entry) => entry.sure), fields, ["waiting"]) : null);
        if (meant && op === "decline" && meant.status === "waiting") { next = withPress(next, press.map((entry) => { if (entry.id !== meant.id) return entry; const { sure: _yes, ...rest } = entry; return { ...rest, status: "declined" }; })); notes.push(`${pressTitle(meant)}: you said no`); }
        else if (meant) { next = answerPress(next, meant.id, op === "accept", { date, player }); notes.push(`${pressTitle(meant)}: ${op === "accept" ? "you said yes" : op === "decline" ? "you said no" : "called off"}`); }
      }
    }
  }
  // What asked him in these lines his press officer answers at once.
  next = withOfficerAnswers(next, { date, player });
  return { world: next, changed: JSON.stringify([pressOf(next), pressOfficerOf(next)]) !== JSON.stringify([pressOf(world), pressOfficerOf(world)]), notes };
};

// --- What the AI is told --------------------------------------------------------------------------------------
const entryText = (entry) => `- ${pressTitle(entry)}${entry.kind === "interview" ? ` (${entry.size})` : entry.kind === "moment" ? ` (${MOMENTS[entry.size].sort})` : ""}${pressAbout(entry) ? `, ${entry.kind === "show" ? "mentioning" : "about"} ${pressAbout(entry)}` : ""}: ${entry.status === "asked" ? `${entry.kind === "moment" ? "he is invited" : "they want to interview him"}; he has not answered` : entry.status === "waiting" ? `${entry.kind === "show" || entry.kind === "party" ? "set for" : entry.sure ? "he said yes; it runs" : "pitched; their answer comes by"} ${entry.date}` : entry.status === "out" ? `${entry.date}, ${wentSaid(entry, entry.verdict)}${entry.users ? `, ${entry.users > 0 ? "+" : ""}${count(entry.users)} users` : ""}${entry.headline ? `, "${entry.headline}"` : ""}` : entry.status === "refused" ? "said no" : "he said no"}`;
// i18n-ignore: the model's instructions, never shown.
const officerSaid = (officer) => `His press officer, ${officer.name}, deals with all his press for him: every interview he is asked for and every invitation is accepted for him, they pitch outlets for him, and journalists, requests for comment and statements go to them, who answer in his name. Nobody from the press texts, calls or writes to him directly. He can still give an interview or go to an event himself, and the game keeps what is arranged.`;
// i18n-ignore: the model's instructions, never shown.
export const advisorPressBlock = (world, { player = "he" } = {}) => {
  const home = HOME_KINDS[homeKindOf(world?.character)];
  const press = pressOf(world);
  const shown = [...press.filter((entry) => ["asked", "waiting"].includes(entry.status)), ...press.filter((entry) => !["asked", "waiting"].includes(entry.status)).slice(-5)];
  const officer = pressOfficerOf(world);
  return [
    `[${player}'s Press, Kept by the Game]`,
    shown.length ? shown.map(entryText).join("\n") : "None yet.",
    officer ? officerSaid(officer) : "",
    "He wants press, an interview, or to show off something he has built: file it in the same reply, and it is done. Whether they say yes, how it goes, and the users and fame it brings are the game's, at the time skip that reaches its day: never write them, promise them or say they have said yes.",
    "[PRESS] pitch | outlet: <its name> | size: <local, online (a website, blog or podcast), national or global> | about: <his venture or build, by its exact name; nothing for himself> | mention: <one of his ventures it should bring people to> | angle: <the story, a few words>",
    "[PRESS] show | build: <its exact name> | place: <street or stage> | where: <where> | mention: <one of his ventures>",
    ...shown.filter((entry) => entry.status === "waiting" && ["moment", "party"].includes(entry.kind)).map((entry) => { const went = pressComing(world, entry.date).find((one) => one.entry.id === entry.id); return went ? `${pressTitle(entry)}, if he plays its night out with you: write it scene by scene, stopping for what he says and does, never speaking for him. How it ends, kept from him until then: ${wentSaid(entry, went.verdict)}.` : ""; }).filter(Boolean),
    `[PRESS] party | mention: <one of his ventures>   (a party at his place, about ${home.party.guests} people, ${count(home.party.cost)} from his Fortune)`,
    "[PRESS] accept | outlet: <one that asked him>   (or decline; or cancel, for one he calls off)",
    "[PRESS] out | outlet: <its name> | date: <YYYY-MM-DD> | headline: <its headline>   (a piece about him that the story here has run, and that is not one of the above: the game keeps it, so it is never printed again)",
    officer ? "[PRESS] dismiss   (he lets his press officer go)" : `[PRESS] officer | name: <their name> | salary: <a year, a number; ${count(PRESS_OFFICER_SALARY)} is usual>   (he hires a press officer, who deals with all his press for him)`,
  ].filter(Boolean).join("\n");
};
// A time skip's: what of it falls in the period, and how it goes.
// i18n-ignore: the model's instructions, never shown.
export const skipPressBlock = (world, { player = "the player", from = "", since = from, to = "", country = player } = {}) => {
  // (`since`: where this part of a long skip begins, told only what falls in it.)
  const later = since !== from && isGameDate(since);
  const coming = pressComing(world, to).filter(({ entry }) => !later || diffGameDays(since, entry.date) > 0);
  const invited = later ? null : momentComing(world, { player: country, date: to });
  const builds = list(world?.character?.builds).filter((build) => build?.status === "ready");
  const known = fameOf(world);
  const about = [...builds.map((build) => ({ build: build.name })), ...normalizeVentures(world?.ventures).ventures.filter((venture) => !beforeLaunch(venture) && venture.stage !== "closed").map((venture) => ({ venture: venture.name }))];
  const best = about.sort((a, b) => storyOf(world, b) - storyOf(world, a))[0];
  const most = best ? biggestFor(world, best) : "";
  // What has run already, his arranged and the story's own: settled, never run again (HazePURPLEx, 2026-12-18: one
  // interview printed three skips running, then "pulled").
  const printed = pressOf(world).filter((entry) => entry.status === "out" && entry.kind !== "party" && (!later || diffGameDays(since, entry.date) <= 0)).slice(-8);
  const officer = pressOfficerOf(world);
  const likely = best ? Object.keys(PRESS_SIZES).filter((size) => pressOdds(world, size, best) >= 0.5).at(-1) || "" : "";
  return [
    `[${player}'s Press This Period]`,
    officer ? officerSaid(officer) : "",
    officer && likely && !later ? `${officer.name} may pitch one outlet for him this period, where there is something to tell (${likely} at the most): press pitch | outlet: <its name> | size: <local, online, national or global> | about: <his venture or build, by its exact name> | angle: <the story, a few words>. The game decides whether it says yes, when it comes.` : "",
    printed.length ? `Already out, and done with: ${printed.map((entry) => `${entry.date} ${pressTitle(entry)}${entry.headline ? `, "${entry.headline}"` : ""}`).join("; ")}. Each ran once and is settled: no event prints, airs, reruns, pulls or withdraws any of them again; a later event may only look back on one as already out.` : "",
    "Where an event has a paper, site or channel run a piece about him that is not listed here, add in characterUpdates: press out | outlet: <its name> | date: <YYYY-MM-DD> | headline: <its headline>. It is never run again.",
    ...coming.map(({ entry, yes, verdict, users, fame, guests }) => `- ${entry.date}: ${pressTitle(entry)}${pressAbout(entry) ? `, ${entry.kind === "show" ? "mentioning" : "about"} ${pressAbout(entry)}` : ""}${entry.angle ? ` ("${entry.angle}")` : ""}: ${yes ? `${entry.played ? `he has ${entry.kind === "interview" ? "given the interview already, in the chat: what runs follows what he said and did there; tell" : "lived its night already, in the chat: tell"} only what came after it;` : entry.kind === "show" ? "he shows it as he planned, and it" : entry.kind === "party" ? `about ${count(guests)} come, people from his life among them; it` : entry.kind === "moment" ? "he goes, as he said he would;" : "they said yes; it runs, and"} ${wentSaid(entry, verdict)}${users ? ` (${users > 0 ? "+" : ""}${count(users)} for ${entry.venture})` : ""}${fame ? ", and more people know him" : ""}` : "they say no, politely"}.`),
    coming.length ? "Tell each on its day as it is given here, good or bad; a no needs a line, not an event. He arranged them himself. The game adds their users and his Public profile: write no venture audience and no stat line for them. For each that ran, in characterUpdates: press ran | outlet: <its name> (or build: <its name>) | headline: <its headline>" : "",
    invited ? `In it he is invited to ${invited.outlet} (${MOMENTS[invited.size].sort === "list" ? "they are putting him on it" : MOMENTS[invited.size].sort}): tell the invitation reaching him, never an answer${officer ? `; ${officer.name} accepts it for him` : ""}.` : "",
    most ? `He is in the news enough that an outlet (${most} at the most) may ask to interview him, where the period gives it a reason, one at the most: press ask | outlet: <its name> | size: <local, online, national or global> | about: <his venture or build, by its exact name>. It only asks: ${officer ? `${officer.name} says yes for him` : "he answers it himself"}.` : "",
  ].filter(Boolean).join("\n");
};
