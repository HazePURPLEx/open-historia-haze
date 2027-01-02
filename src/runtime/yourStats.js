/*! Open Historia — his own bars: what each stands at, what it comes to, and what built it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "design a system that impacts, we don't want anything that is meaningless … we don't want the player to manually have to update stats"
// (HazePURPLEx, 2026-12-25; docs/integration/your-stats/plan.md on plan/your-stats). Sixteen of his 21 bars were in no sum of the game. Now there
// are ten, 0 to 100, with his three lives and his Power control, and every point of each counts from the first one:
//
//   statsAtWork(world)     what they come to in the game's own sums, as techAtWork.js is for what he has discovered: each a multiplier or an
//                          amount, and in a game without the new bars exactly what it was before (AS_BEFORE), so whoever asks need not check
//   counted(world, …)      something he did: the bars it builds go up, with the day and the reason kept
//
// Every number of the plan is in this one file, so that a change is one line. The values stand where they always have (world.person.values, by the
// keys the bars had before: Fame is still `publicProfile`, Trust `reputation`, Influence `politicalInfluence`, Street name `underworld`, Power
// control `ringControl`), so what read them goes on reading them. What is new is person.yours, and a game has the new bars only where that is there:
//
//   { began: { key: value },  where each stood as the game began: easing down never takes one under it
//     last: { key: date },    the day something last built it
//     log: [{ on, stat, why, by, times }],  what moved each, one row for each reason a month, so that it is the same however the time was cut
//     form: { value, on },    how good a form he is in, 0 to 100, as it stood that day: it eases off by itself (formOf)
//     most: { key: number },  the most each thing with no day of its own has ever been, so that it counts once (growing.js)
//     unpaid: date }          the last day a bill of his went unpaid
//
// Pure, and the same for one skip of a month and thirty of a day. Nothing here is told to the AI.
import { normalizeMirrors } from "./mirrorsRecords.js";
import { diffGameDays, isGameDate } from "./gameDates.js";
import { withPowerEffects } from "./powerEffects.js";
import { techAtWork, withTechOnStat } from "./techAtWork.js";
import { formBonus, formBonusOver } from "./lust.js";
import { growsFaster } from "./nature/asked.js";
import { ruleNumber } from "./rules/numbers.js";

const isRecord = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 120) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const two = (value) => Math.round(value * 100) / 100;
const fine = (value) => Math.round(value * 10000) / 10000;

// --- The bars --------------------------------------------------------------------------------------------------------------------------------
export const MOST = 100;
export const BARS = Object.freeze([
  { key: "fitness", label: "Fitness", icon: "♦", group: "body", color: "#22c55e", extra: "A street fight is over within a day" },
  { key: "intellect", label: "Intellect", icon: "◈", group: "body", color: "#60a5fa", extra: "A technology you finish starts the next one you take up in its field a quarter done" },
  { key: "charm", label: "Charm", icon: "❖", group: "people", color: "#f472b6", extra: "Everybody new starts out friendly" },
  { key: "publicProfile", label: "Fame", icon: "◉", group: "people", color: "#38bdf8", extra: "A good post always trends on Rostra" },
  { key: "connections", label: "Connections", icon: "⌘", group: "people", color: "#14b8a6", extra: "One of the month's two offers is always from somebody powerful" },
  { key: "reputation", label: "Trust", icon: "★", group: "people", color: "#0891b2", extra: "Loans and mortgages at half the interest" },
  { key: "business", label: "Business", icon: "£", group: "power", color: "#eab308", extra: "Investors open with the most they had in mind" },
  { key: "leadership", label: "Leadership", icon: "◆", group: "power", color: "#b45309", extra: "A manager costs you nothing" },
  { key: "politicalInfluence", label: "Influence", icon: "⚖", group: "power", color: "#3b82f6", extra: "A side you back starts five points up" },
  { key: "underworld", label: "Street name", icon: "☠", group: "power", color: "#a8a29e", extra: "Gangs come and offer to stand with you" },
].map(Object.freeze));
export const LIVES = Object.freeze([
  { key: "warlord", label: "Warlord", icon: "⚔", color: "#dc2626" }, { key: "architect", label: "Architect", icon: "♜", color: "#64748b" }, { key: "paragon", label: "Paragon", icon: "✦", color: "#22c55e" },
].map(Object.freeze));
export const POWER_CONTROL = Object.freeze({ key: "ringControl", label: "Power control", icon: "◎", color: "#0e7490" });
const KEYS = [...BARS, ...LIVES, POWER_CONTROL].map((one) => one.key);
export const isYourBar = (key) => KEYS.includes(key);
const rowOf = (key) => BARS.find((one) => one.key === key) || LIVES.find((one) => one.key === key) || (key === POWER_CONTROL.key ? POWER_CONTROL : null);

// Level 1 from 0, 2 from 20, 3 from 40, 4 from 60, 5 from 80. The words say how strong a bar is and nothing else: never a fact about his life
// ("knows nobody yet"), which might not be true.
export const LEVELS = Object.freeze([{ from: 0, words: "just starting" }, { from: 20, words: "fair" }, { from: 40, words: "good" }, { from: 60, words: "very good" }, { from: 80, words: "one of the best" }].map(Object.freeze));
export const levelOf = (value) => Math.max(1, LEVELS.filter((level) => Number(value) >= level.from).length);
export const levelWords = (value) => LEVELS[levelOf(value) - 1].words;
// How many points to the next level; 0 at the last.
export const toNextLevel = (value) => { const next = LEVELS[levelOf(value)]; return next ? two(next.from - Number(value || 0)) : 0; };

// --- What moves them ------------------------------------------------------------------------------------------------------------------------
// One thing he does may build a bar and a life both. From nothing to the top in six months at a steady go of it (his word, 2026-12-25: "Lets say it
// takes 6 month ti max"; pace.py of the plan counts it). Three figures are for a small, a middling and a large one.
export const BUILDS = Object.freeze({
  // (A job and a course from the page Work and study each build one bar of these: workAndStudy.js. A job beside another builds it by half.)
  jobMonth: { fitness: 2, intellect: 2, charm: 2, connections: 2, business: 2, leadership: 2, politicalInfluence: 2 }, courseTaken: { fitness: 5, charm: 5, connections: 5, business: 5, leadership: 5, politicalInfluence: 5 },
  training: { fitness: 1.3 }, fightWon: { fitness: 4, warlord: 2 },
  study: { intellect: 1.3 }, course: { intellect: 5 }, research: { intellect: 5 }, built: { intellect: [2, 4, 8] },
  met: { charm: 1 }, dateKept: { charm: 1.5 }, grownClose: { charm: 4 },
  metPowerful: { connections: 4 }, favourOwed: { connections: 2, architect: 2 },
  dealKept: { reputation: 5 }, monthPaid: { reputation: 6 },
  dealSigned: { business: [2, 4, 8], architect: 2 }, businessUp: { business: 4 }, businessSold: { business: 8 }, companyMonth: { business: 4 },
  leadingMonth: { leadership: [4, 8, 12] }, manager: { leadership: 4 }, doubled: { leadership: 6 }, partyLed: { leadership: 10 }, warWon: { leadership: 8 },
  votePush: { politicalInfluence: [2, 4, 8], paragon: 2 }, seatWon: { politicalInfluence: 10 }, lawPassed: { politicalInfluence: 6, paragon: 5 }, movementDoubled: { politicalInfluence: 4, paragon: 3 },
  borough: { underworld: 4, warlord: 3 }, dealer: { underworld: 2 }, gangWithHim: { underworld: 10 }, gangTaken: { underworld: 10 },
  powerTraining: { ringControl: 1.3 },
  enemyBroken: { warlord: 5 }, nationTaken: { warlord: 15 }, fleetFeared: { warlord: 8 }, fleetWar: { warlord: 6 }, somebodyNew: { warlord: 2 }, bastard: { warlord: 5 },
  neededBy: { architect: 6 }, affair: { architect: 3, paragon: 3 }, powerReached: { architect: 6 }, doorHigher: { architect: 3 }, childPlaced: { architect: 6, paragon: 3 }, hidden: { paragon: 3 },
  gift: { paragon: 6 }, helpCarried: { paragon: 6 }, childNamed: { paragon: 6 }, wedding: { paragon: 5 },
});
export const SIZES = Object.freeze(["small", "medium", "large"]);
// What no record shows, as the AI says it in a word; and a choice of his that fits one of his lives, once for each scene.
export const TOLD = Object.freeze({ small: 2, medium: 4, large: 8, huge: 15 });
export const CHOSE = 1;
// Left alone this many days, with nothing of his behind it, a bar loses a point a week, and never goes under where he began.
export const EASES_A_WEEK = 1;
// His form eases off by itself: from the very best to nothing in four weeks. At its worst it does nothing at all.
export const FORM_DAYS = 28;

// --- What they come to ----------------------------------------------------------------------------------------------------------------------
// At 0 and at 100, in a straight line between.
const FROM_TO = Object.freeze({
  fitness: { men: [5, 15], healing: [1, 2] },
  intellect: { workshop: [1, 1.4] },
  charm: { likesBack: [1 / 3, 2 / 3], movement: [1, 1.5] },
  connections: { offers: [1, 2], press: [0, 15] },
  reputation: { interest: [1, 0.75], asking: [1, 2] },
  business: { growth: [1, 1.2], investors: [1, 1.25] },
  leadership: { staff: [1, 1.25], soldiers: [1, 1.2] },
  politicalInfluence: { votes: [1, 1.5] },
  underworld: { prices: [1, 0.7], dealers: [1, 1.5], blackMarket: [1, 0.75] },
  warlord: { ownForces: [1, 1.15] }, architect: { costs: [1, 0.9] }, paragon: { followers: [1, 1.25] },
  ringControl: { powers: [1, 1.5] },
});
const LEVEL_FIVE = Object.freeze({
  fitness: { quickFight: true }, intellect: { headStart: 0.25 }, charm: { startsFriendly: true }, publicProfile: { alwaysTrends: true }, connections: { onePowerful: true },
  reputation: { interest: 0.5 }, business: { opensWithMost: true }, leadership: { freeManager: true }, politicalInfluence: { sideStarts: 5 }, underworld: { gangsOffer: true },
});
const FORM_BUILDS = 0.25;
// Each life and its Mirror (docs/integration/your-stats/plan.md, his yes, 2026-12-25). What the woman of a life brings once she is his, for each level
// of it; with all three his and every life at level 5 he is the Emperor in full, and each life's own bonus is doubled. Once she is his, whatever
// builds her life counts for a quarter more. Nothing about her ever takes a point off.
const HERS = Object.freeze({ warlord: (level) => ({ herMen: 5 * level }), architect: (level) => ({ herTerms: fine(1 + 0.05 * level) }), paragon: (level) => ({ herFollowers: fine(1 + 0.05 * level), herSavings: fine(1 + 0.05 * level) }) });
const HERS_BUILDS = 1.25; // (`herself`: not for her knowing him and being his again, which are what they are.)
const hersBack = (world) => normalizeMirrors(world?.household?.mirrors).filter((mirror) => mirror.back).map((mirror) => mirror.form);
const doubled = (value) => fine(1 + (value - 1) * 2);
// A game without the new bars: whatever multiplies does nothing, and the rest is null, for "as it was here before".
const AS_BEFORE = Object.freeze({
  on: false, men: null, healing: 1, quickFight: false, workshop: 1, headStart: 0, likesBack: null, movement: 1, startsFriendly: false, alwaysTrends: false, offers: 1, press: 0, onePowerful: false,
  interest: 1, asking: 1, growth: 1, investors: 1, opensWithMost: false, staff: 1, soldiers: 1, freeManager: false, votes: 1, sideStarts: 0, prices: 1, dealers: 1, blackMarket: 1, gangsOffer: false,
  ownForces: 1, costs: 1, followers: 1, powers: 1, building: 1, herMen: 0, herTerms: 1, herFollowers: 1, herSavings: 1, inFull: false,
});

export const hasYourStats = (world) => isRecord(world?.person?.yours);
// What a bar stands at to the last hundredth: its value, and what is over that is less than a step of it (`owed`, person.js).
const exactly = (person, key) => Math.min(MOST, two((Number(person?.values?.[key]) || 0) + (Number(person?.owed?.[key]) || 0)));
export const barValue = (world, key) => exactly(world?.person, key);
const hasPowers = (world) => list(world?.character?.powers).length > 0;

export const formOf = (world, date = "") => {
  const form = world?.person?.yours?.form;
  if (!form) return 0;
  const days = isGameDate(date) && isGameDate(form.on) ? Math.max(0, diffGameDays(form.on, date)) : 0;
  return two(Math.max(0, form.value - (days * MOST) / FORM_DAYS));
};
export const formWords = (value) => (value >= 67 ? "great" : value >= 34 ? "good" : "ordinary");

const atWork = (key, value) => ({
  ...Object.fromEntries(Object.entries(FROM_TO[key] || {}).map(([what, [low, high]]) => [what, fine(low + ((high - low) * Math.min(MOST, Math.max(0, value))) / MOST)])),
  ...(levelOf(value) === LEVELS.length ? LEVEL_FIVE[key] : {}),
});
// Everything his bars come to today. `date`: for his form, which eases by the day, and for the week after a night of his (lust.js): as the Warlord his soldiers
// count for more. (His dealers' part is by the day, in turf/trade.js; the Architect's is in theWeb.js, the Paragon's in lustGain below.)
export const statsAtWork = (world, { date = "" } = {}) => {
  const now = barsAtWork(world, date), more = now.on && date ? formBonus(world, "warlord", date) : 0;
  return more ? { ...now, soldiers: fine(now.soldiers * (1 + more)) } : now;
};
// What he gains of Fame or Trust, more in the week after a night as the Paragon: on a day, or over a period (`from`), where it isn't said which day of it.
const PARAGON_GAINS = new Set(["publicProfile", "reputation"]);
export const lustGain = (world, key, amount, { date = "", from = "" } = {}) => (amount > 0 && PARAGON_GAINS.has(key) && hasYourStats(world) ? two(amount * (1 + (from ? formBonusOver(world, "paragon", from, date) : formBonus(world, "paragon", date)))) : amount);
const barsAtWork = (world, date) => {
  if (!hasYourStats(world)) return AS_BEFORE;
  const has = new Set(list(world.person.stats).map((stat) => stat?.key));
  const he = KEYS.filter((key) => has.has(key) && (key !== POWER_CONTROL.key || hasPowers(world))).reduce((all, key) => ({ ...all, ...atWork(key, barValue(world, key)) }), { ...AS_BEFORE, on: true, building: fine(1 + (FORM_BUILDS * formOf(world, date)) / MOST) });
  const back = hersBack(world).filter((form) => has.has(form)); if (!back.length) return he;
  const hers = back.reduce((all, form) => ({ ...all, ...HERS[form](levelOf(barValue(world, form))) }), he), inFull = back.length === LIVES.length && back.every((form) => levelOf(barValue(world, form)) === LEVELS.length);
  return inFull ? { ...hers, inFull, ownForces: doubled(hers.ownForces), costs: doubled(hers.costs), followers: doubled(hers.followers) } : hers;
};

// What his Workshop is: how many times faster, and what part of the price of parts he pays, by what he has discovered and by his Intellect.
export const atWorkshop = (world) => { const { workshop, parts } = techAtWork(world); return { workshop: two(workshop * statsAtWork(world).workshop), parts }; };

// --- Kept in the save -----------------------------------------------------------------------------------------------------------------------
const LOG_MOST = 240;
const month = (date) => String(date).slice(0, -3);
// person.yours as it is read, by person.js normalizePerson; null in a game without the new bars.
export const normalizeYours = (raw) => {
  if (!isRecord(raw)) return null;
  const only = (from, fits) => Object.fromEntries(Object.entries(isRecord(from) ? from : {}).filter(([key, value]) => KEYS.includes(key) && fits(value)));
  const value = Number(raw.form?.value);
  return {
    began: only(raw.began, Number.isFinite), last: only(raw.last, isGameDate),
    log: list(raw.log).filter((row) => isRecord(row) && KEYS.includes(row.stat) && Number.isFinite(row.by) && isGameDate(row.on))
      .map((row) => ({ on: row.on, stat: row.stat, why: clean(row.why), by: two(row.by), times: Math.max(1, Math.round(Number(row.times) || 1)), ...(Number(row.over) > 30 ? { over: Math.round(row.over) } : {}) })).slice(-LOG_MOST),
    ...(value > 0 && isGameDate(raw.form.on) ? { form: { value: two(Math.min(MOST, value)), on: raw.form.on } } : {}),
    ...(isRecord(raw.most) ? { most: Object.fromEntries(Object.entries(raw.most).filter(([, many]) => Number(many) > 0).map(([key, many]) => [key, Number(many)])) } : {}),
    ...(isGameDate(raw.unpaid) ? { unpaid: raw.unpaid } : {}),
  };
};
// Where each bar stood as he began, for whatever has none yet: once the start form is filed, or with the first thing counted.
const begun = (person) => {
  const missing = list(person.stats).map((stat) => stat?.key).filter((key) => KEYS.includes(key) && !Object.hasOwn(person.yours.began, key));
  return missing.length ? { ...person, yours: { ...person.yours, began: { ...person.yours.began, ...Object.fromEntries(missing.map((key) => [key, exactly(person, key)])) } } } : person;
};
// (What gave a bar the figure it begins on moved nothing: "+60 this month: a child genius" stood on his first day, BUGS.md B-472.)
export const withYourStatsBegun = (world) => {
  const person = { ...world?.person, yours: normalizeYours(world?.person?.yours) || normalizeYours({}) };
  return { ...world, person: begun({ ...person, yours: { ...person.yours, log: [] } }) };
};

// The rows a scenario ships for them, as person.js keeps its stats.
export const yourStatRows = () => [...BARS, ...LIVES, POWER_CONTROL].map(({ key, label, icon, color }) => ({ key, label, kind: "index", icon, color, prefix: "", suffix: "", decimals: 0, compact: false, minimum: 0, maximum: MOST }));

// `over`: the days it came about in, where a long skip had it all at once ("Left alone for a while", a year of it).
const logged = (log, { on, stat, why, by, over = 0 }) => {
  const at = log.findIndex((row) => row.stat === stat && row.why === why && month(row.on) === month(on) && Math.sign(row.by) === Math.sign(by));
  const long = over > 30 ? { over } : {};
  if (at < 0) return [...log, { on, stat, why, by, times: 1, ...long }].slice(-LOG_MOST);
  const row = log[at];
  return [...log.slice(0, at), ...log.slice(at + 1), { on: on > row.on ? on : row.on, stat, why, by: two(row.by + by), times: row.times + 1, ...long }];
};
// One bar moved by `delta`, whole hundredths, with its day and reason: { world, before, after }. Up, it counts as built that day.
const moved = (world, key, delta, { date, why, spread = 0 }) => {
  const person = world.person, before = exactly(person, key), after = two(Math.min(MOST, Math.max(0, before + delta)));
  const whole = Math.floor(after + 1e-9), { [key]: _had, ...others } = person.owed || {}, over = two(after - whole), owed = { ...others, ...(over ? { [key]: over } : {}) };
  const { owed: _owed, ...rest } = person, yours = person.yours;
  return { before, after, world: { ...world, person: { ...rest, values: { ...person.values, [key]: whole }, ...(Object.keys(owed).length ? { owed } : {}),
    yours: { ...yours, ...(delta > 0 ? { last: { ...yours.last, [key]: date > (yours.last[key] || "") ? date : yours.last[key] } } : {}), ...(after === before ? {} : { log: logged(yours.log, { on: date, stat: key, why: clean(why), by: two(after - before), over: spread }) }) } } } };
};

// Something he did, on `date`, for the reason `why` (a few words, his to read: "the gym", "Sutton is yours"):
//   what   one of BUILDS, with `size` ("small", "medium", "large") where it has three figures
//   stat   or one bar and `by`, for what no record shows (TOLD, CHOSE)
// { world, moved: [{ stat, before, after, level }] }: `level` only where it is a new one. What he does builds him faster on form, by what he has
// discovered and by his powers, and there is no limit on a week. In a game without the new bars nothing happens.
export const counted = (world, { what = "", size = "medium", stat = "", by = 0, date = "", why = "", herself = false } = {}) => {
  if (!hasYourStats(world) || !isGameDate(date)) return { world, moved: [] };
  const builds = stat ? { [stat]: by } : BUILDS[what] || {}, rows = [];
  let next = { ...world, person: begun({ ...world.person, yours: normalizeYours(world.person.yours) }) };
  const { building } = statsAtWork(next, { date }), back = hersBack(world);
  for (const [key, amount] of Object.entries(builds)) {
    const points = Number(Array.isArray(amount) ? amount[Math.max(0, SIZES.indexOf(size))] : amount), row = list(next.person.stats).find((one) => one?.key === key);
    if (!row || !KEYS.includes(key) || !(points > 0) || (key === POWER_CONTROL.key && !hasPowers(next))) continue;
    const done = moved(next, key, lustGain(world, key, two(withTechOnStat(next, row, withPowerEffects(next.character, row, points, { stronger: statsAtWork(next).powers })) * building * growsFaster(world, key) * (back.includes(key) && !herself ? HERS_BUILDS : 1)), { date }), { date, why });
    next = done.world;
    rows.push({ stat: key, before: done.before, after: done.after, ...(levelOf(done.after) > levelOf(done.before) ? { level: levelOf(done.after) } : {}) });
  }
  return rows.length ? { world: next, moved: rows } : { world, moved: [] };
};
// What growing.js keeps; the day a bill went unpaid; and what an Undo takes back of something counted (`grew` and `most`, as growing.js gave them).
const withYours = (world, change) => (hasYourStats(world) ? { ...world, person: { ...world.person, yours: { ...normalizeYours(world.person.yours), ...change } } } : world);
export const withMost = (world, most) => withYours(world, { most });
export const withUnpaid = (world, date) => (isGameDate(date) ? withYours(world, { unpaid: date }) : world);
// The fame of a name of his (`id`) by `by`, as far as it goes: { world, by }.
export const withNameKnown = (world, id, by) => {
  const names = list(world?.character?.identities), one = names.find((each) => each.id === id); if (!one) return { world, by: 0 };
  const was = Number(one.fame) || 0, fame = Math.min(MOST, Math.max(0, was + by));
  return fame === was ? { world, by: 0 } : { world: { ...world, character: { ...world.character, identities: names.map((each) => (each === one ? { ...each, fame } : each)) } }, by: fame - was };
};
export const ungrown = (world, { grew = [], most = {}, last = {}, form = null } = {}) => {
  if (!hasYourStats(world)) return world;
  let next = withMost(world, Object.fromEntries(Object.entries({ ...world.person.yours.most, ...most }).filter(([, many]) => many > 0)));
  for (const { as, by } of list(grew).filter((row) => row?.as)) next = withNameKnown(next, as, -by).world;
  for (const { stat, by, on, why } of list(grew).filter((row) => KEYS.includes(row?.stat) && row.by > 0)) {
    const { log } = next.person.yours, less = moved(next, stat, -by, { date: on, why }).world;
    const back = log.map((row) => (row.stat === stat && row.why === clean(why) && month(row.on) === month(on) && row.by > 0 ? { ...row, by: two(row.by - by), times: row.times - 1 } : row)).filter((row) => row.times > 0 && row.by !== 0);
    next = withYours(less, { log: back });
  }
  // (The day a bar was last built, where nothing else has built it since; and what it put him on form, where that is as it left it.)
  const built = (stat, on) => next.person.yours.log.some((row) => row.stat === stat && row.by > 0 && row.on >= on), { last: days, form: now, ...rest } = normalizeYours(next.person.yours);
  const kept = Object.entries(days).flatMap(([stat, on]) => (!Object.hasOwn(last, stat) || built(stat, on) ? [[stat, on]] : last[stat] ? [[stat, last[stat]]] : []));
  const fit = form && JSON.stringify(now ?? null) === JSON.stringify(form.made) ? form.was : now;
  return { ...next, person: { ...next.person, yours: normalizeYours({ ...rest, last: Object.fromEntries(kept), ...(fit ? { form: fit } : {}) }) } };
};
// A bar as it stands on a skip's last day (growingLife.js withEased): what last built it, or kept it up, and what being left alone took off it.
export const eased = (world, key, { last = "", by = 0, date = "", why = "", over = 0 }) => {
  const kept = world.person.yours.last[key] === last ? world : withYours(world, { last: { ...world.person.yours.last, [key]: last } });
  return by > 0 ? moved(kept, key, -by, { date, why, spread: over }).world : kept;
};
// A bar moved where it is moved in its own way (press, Rostra, research, a line of the story): `after` with the day and the reason kept, as with
// whatever is counted here.
export const withReason = (before, after, key, { date = "", why = "" } = {}) => {
  if (!hasYourStats(after) || !isYourBar(key) || !isGameDate(date)) return after;
  const by = two(barValue(after, key) - barValue(before, key)), yours = normalizeYours(after.person.yours);
  return by ? withYours(after, { ...(by > 0 ? { last: { ...yours.last, [key]: date > (yours.last[key] || "") ? date : yours.last[key] } } : {}), log: logged(yours.log, { on: date, stat: key, why: clean(why), by }) }) : after;
};
// What puts him on form: a good night, family, rest, a better home, a month with every bill paid. A power that eased Stress puts him on it faster
// ("form rises ×2").
export const onForm = (world, { by = 0, date = "" } = {}) => (hasYourStats(world) && isGameDate(date) && by > 0
  ? { ...world, person: { ...world.person, yours: { ...normalizeYours(world.person.yours), form: { value: two(Math.min(MOST, formOf(world, date) + withPowerEffects(world.character, { key: "form" }, by, { stronger: statsAtWork(world).powers }))), on: date } } } } : world);

// --- For him to read ------------------------------------------------------------------------------------------------------------------------
const up = (value) => `${Math.round((value - 1) * 100)}%`, down = (value) => `${Math.round((1 - value) * 100)}%`, part = (value) => `${Math.round(value * 100)}%`;
const SAYS = {
  fitness: (w) => `You count for ${Math.round(w.men)} men in a street fight, and you heal ${up(w.healing)} faster`,
  intellect: (w) => `The Workshop is ${up(w.workshop)} faster, and so is research in its field`,
  charm: (w) => `${part(w.likesBack)} of those you like on the dating app like you back, and your movements grow ${up(w.movement)} faster`,
  publicProfile: () => "Votes, Rostra, the press, investors and movements all go by it",
  connections: (w) => `The offers that come to you are ${up(w.offers)} bigger, and the big papers say yes sooner`,
  // (At level 5 the loans are what it gives besides: said once, there.)
  reputation: (w) => (w.interest <= LEVEL_FIVE.reputation.interest ? `People go ${up(w.asking)} further when you ask for more` : `Loans and mortgages cost ${down(w.interest)} less, and people go ${up(w.asking)} further when you ask for more`),
  business: (w) => `Your companies grow ${up(w.growth)} faster, and investors and buyers pay ${up(w.investors)} more`,
  leadership: (w) => `Your staff get ${up(w.staff)} more done, and your men count for ${up(w.soldiers)} more`,
  politicalInfluence: (w) => `What you do in a vote counts ${up(w.votes)} more`,
  underworld: (w) => `Boroughs and gangs cost ${down(w.prices)} less, dealers sell ${up(w.dealers)} more, and the black market is ${down(w.blackMarket)} cheaper`,
  warlord: (w) => `Your soldiers and robots fight ${up(w.ownForces)} better`,
  architect: (w) => `Your companies cost ${down(w.costs)} less to run`,
  paragon: (w) => `People come to stand behind you ${up(w.followers)} faster`,
  ringControl: (w) => `What your powers do counts for ${up(w.powers)} more`,
};
// The same while it is so low that some of it still comes to nothing: "0% less, 0% more and 0% cheaper" told a new life nothing.
const RISES = {
  fitness: (w) => `You count for ${Math.round(w.men)} men in a street fight. As it rises you count for more, and heal faster`,
  intellect: () => "As it rises the Workshop is faster, and so is research in its field",
  charm: (w) => `${part(w.likesBack)} of those you like on the dating app like you back. As it rises more do, and your movements grow faster`,
  connections: () => "As it rises the offers that come to you are bigger, and the big papers say yes sooner",
  reputation: () => "As it rises loans and mortgages cost less, and people go further when you ask for more",
  business: () => "As it rises your companies grow faster, and investors and buyers pay more",
  leadership: () => "As it rises your staff get more done, and your men count for more",
  politicalInfluence: () => "As it rises what you do in a vote counts more",
  underworld: () => "As it rises boroughs and gangs cost less, dealers sell more, and the black market is cheaper",
  warlord: () => "As it rises your soldiers and robots fight better",
  architect: () => "As it rises your companies cost less to run",
  paragon: () => "As it rises people come to stand behind you faster",
  ringControl: () => "As it rises what your powers do counts for more",
};
// What a bar does for him at `value`, in a line; and what level 5 gives besides.
export const barDoes = (key, value) => {
  if (!SAYS[key]) return "";
  const now = atWork(key, value), said = SAYS[key](now);
  return RISES[key] && /\b0%/.test(said) ? RISES[key](now) : said;
};
export const barExtra = (key) => rowOf(key)?.extra || "";
// The same as it stands today, with a life's bonus doubled where he is the Emperor in full; and what the woman of that life brings now, or "".
export const barDoesNow = (world, key) => { const now = statsAtWork(world); return now.inFull && LIVES.some((one) => one.key === key) ? SAYS[key](now) : barDoes(key, barValue(world, key)); };
export const herDoes = (world, key) => {
  const now = statsAtWork(world), her = normalizeMirrors(world?.household?.mirrors).find((mirror) => mirror.form === key && mirror.back)?.name, name = String(her || "").split(" ")[0];
  if (!name) return "";
  if (key === "warlord") return now.herMen > 0 ? `${name} brings ${now.herMen} men to your street fights` : "";
  if (key === "architect") return now.herTerms > 1 ? `Investors pay ${up(now.herTerms)} more for what ${name} finds out` : "";
  return now.herFollowers > 1 ? `With ${name} your movements grow ${up(now.herFollowers)} faster, and she puts away ${up(now.herSavings)} more` : "";
};
// What builds it, in his words, the most first: [{ say, by }], `by` as text ("+1.3", "+2 to +8").
const SAID = {
  jobMonth: "A month in a job that builds it", courseTaken: "A course in it finished",
  training: "A session at the gym", fightWon: "A street fight won", study: "A study session", course: "A course finished", research: "A technology found", built: "Something you built, by its size",
  met: "Somebody met", dateKept: "A date or a plan kept with somebody", grownClose: "Somebody grown close", metPowerful: "Somebody powerful met", favourOwed: "A favour owed to you", dealKept: "A deal kept to its end", monthPaid: "A month with every bill paid",
  dealSigned: "A deal signed, by its size", businessUp: "A business up a stage, bought or opened abroad", businessSold: "A business sold, or on the stock market", companyMonth: "A month your companies run", leadingMonth: "A month leading people, by how many", manager: "A first hire, or a manager",
  doubled: "Twice as many people", partyLed: "A party led", warWon: "A war won", votePush: "Something you did in a vote, by its size", seatWon: "A seat won", lawPassed: "A law passed", movementDoubled: "A movement with twice the people", borough: "A borough", dealer: "A dealer",
  gangWithHim: "A gang that stands with you", gangTaken: "A gang taken over", powerTraining: "A session training your powers", enemyBroken: "An enemy broken", nationTaken: "A country taken", fleetFeared: "A country that gives in with your fleet over it", fleetWar: "A war won with your fleet", neededBy: "A country that comes to need what you have in space", helpCarried: "Help your ships carry to a country", bastard: "A child outside marriage", affair: "An affair nobody knows of", powerReached: "Another kind of power your affairs reach", doorHigher: "One of those a level higher",
  childPlaced: "A child brought up as another man's", hidden: "Something new to hide", gift: "Something given to the world", childNamed: "A child with your name", wedding: "A wedding",
};
// (For Fame, what this scenario's rules make of it besides: rules/numbers.js LINKS. A find is by its tier, from 4 to 10.)
const KNOWN_BY = [["l-country", "Coming to lead a country"], ["l-war", "A war won"], ["l-customers", "1 million customers, 10 million, 100 million and 1 billion"], ["l-founded", "A religion founded"], ["l-followers", "1 million followers, 10 million, 100 million and 1 billion"], ["l-found", "A big discovery, by its tier", 4, 10]];
const fameWays = (world) => KNOWN_BY.map(([id, say, low = 1, high = low]) => ({ say, n: ruleNumber(world, id), low, high })).filter((one) => one.n > 0).map(({ say, n, low, high }) => ({ say, most: n * high, by: high > low ? `+${n * low} to +${n * high}` : `+${n}` }));
export const waysTo = (key, world = null) => Object.entries(BUILDS).filter(([what, builds]) => SAID[what] && builds[key]).map(([what, builds]) => ({ say: SAID[what], most: [].concat(builds[key]).at(-1), by: [].concat(builds[key]).length > 1 ? `+${builds[key][0]} to +${builds[key].at(-1)}` : `+${builds[key]}` })).concat(key === "publicProfile" ? fameWays(world) : []).sort((a, b) => b.most - a.most).map(({ say, by }) => ({ say, by }));
// What moved a bar lately, the newest first; and what the last month came to, with its two biggest reasons: { by, why: [{ why, times }] }, or null.
export const lately = (world, key) => list(world?.person?.yours?.log).filter((row) => row.stat === key).sort((a, b) => (a.on < b.on ? 1 : a.on > b.on ? -1 : 0));
// (The same reason in two months is one.)
const together = (rows) => [...rows.reduce((all, row) => { const had = all.get(row.why); return all.set(row.why, had ? { ...had, by: had.by + row.by, times: had.times + row.times } : row); }, new Map()).values()];
const reasons = (rows) => ({ by: two(rows.reduce((sum, row) => sum + row.by, 0)), why: together(rows).sort((a, b) => Math.abs(b.by) - Math.abs(a.by)).slice(0, 2).map(({ why, times }) => ({ why, times })) });
// (Of what came about over longer, a month's share: "-26.9 this month" stood after a year's skip, BUGS.md B-552.)
export const lastMonth = (world, key, date) => { const rows = isGameDate(date) ? lately(world, key).filter((row) => diffGameDays(row.on, date) >= 0 && diffGameDays(row.on, date) < 30).map((row) => (row.over > 30 ? { ...row, by: two(row.by * 30 / row.over) } : row)) : []; return rows.length ? reasons(rows) : null; };
// What a period did to each: [{ key, label, from, to, by, why, level }], the biggest first; `level` where it is a new one.
export const barsMoved = (before, after) => {
  if (!hasYourStats(before) || !hasYourStats(after)) return [];
  const had = new Map(list(before.person.yours.log).map((row) => [`${row.stat}|${row.why}|${month(row.on)}|${row.by > 0}`, row]));
  return [...BARS, ...LIVES, POWER_CONTROL].filter(({ key }) => list(after.person.stats).some((stat) => stat?.key === key)).map(({ key, label }) => {
    const from = barValue(before, key), to = barValue(after, key), was = levelOf(from), now = levelOf(to);
    const rows = lately(after, key).map((row) => { const old = had.get(`${row.stat}|${row.why}|${month(row.on)}|${row.by > 0}`); return old ? { ...row, by: two(row.by - old.by), times: row.times - old.times } : row; }).filter((row) => row.times > 0 && row.by);
    return { key, label, from, to, by: two(to - from), why: reasons(rows).why, ...(now > was ? { level: now } : {}) };
  }).filter((row) => row.by).sort((a, b) => Math.abs(b.by) - Math.abs(a.by));
};
