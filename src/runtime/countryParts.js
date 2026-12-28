/*! Open Historia — the fifteen numbers a country is made of, and how each moves the others © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Claude A's sums (docs/integration/stats/plan.md, country.mjs and places.mjs; HazePURPLEx said yes to them, 2026-12-22 21:11).
// Each part is 0 to 100, higher is better, a day at a time, with no chance in it. A part goes to where it started, and what was
// changed for good, and wounds still healing, and what the parts that feed it have moved since the start. So what lasts in one
// reaches everything downstream of it, and news fades by itself.
//
// Where a country starts is worked out from real figures for 2015 by one rule for each part, so that its Support and Stability
// come out exactly as the scenario has them. The figures and where they are from: docs/integration/stats/starting-figures.md.
//
// Every weight and speed is a first guess. Pure: what a save holds of it is countrySums.js.

import { armyOf } from "./warForces.js";
import { COUNTRY_FACTS } from "./regions/countryFacts.js";

// speed: the days it takes to go about two thirds of the way. feeds: [part, how much of that part's move reaches this one].
export const PARTS = Object.freeze({
  growth: { of: "economy", speed: 120, feeds: [["order", 0.25], ["trade", 0.4], ["money", 0.2], ["prices", 0.15]] },
  jobs: { of: "economy", speed: 150, feeds: [["growth", 0.7]] },
  prices: { of: "economy", speed: 60, feeds: [["trade", 0.35], ["money", 0.25]] },
  money: { of: "economy", speed: 365, feeds: [["growth", 0.5]] },
  pay: { of: "living", speed: 120, feeds: [["jobs", 0.6], ["prices", 0.6]] },
  services: { of: "living", speed: 365, feeds: [["money", 0.6]] },
  safety: { of: "living", speed: 120, feeds: [["jobs", 0.25], ["order", 0.4]] },
  leader: { of: "support", speed: 60, feeds: [["pay", 0.6], ["services", 0.35], ["safety", 0.3], ["trust", 0.3]] },
  trust: { of: "support", speed: 540, feeds: [["services", 0.3], ["leader", 0.15], ["prices", 0.1]] },
  order: { of: "stability", speed: 45, feeds: [["leader", 0.35], ["trust", 0.3], ["pay", 0.3]] },
  unity: { of: "stability", speed: 365, feeds: [["trust", 0.4], ["order", 0.2]] },
  loyalty: { of: "stability", speed: 180, feeds: [["leader", 0.25], ["money", 0.25], ["unity", 0.2]] },
  trade: { of: "influence", speed: 120, feeds: [["friends", 0.4], ["name", 0.3]] },
  friends: { of: "influence", speed: 240, feeds: [["name", 0.4]] },
  name: { of: "influence", speed: 90, feeds: [["order", 0.3]] },
});
export const PART_KEYS = Object.freeze(Object.keys(PARTS));
// What each headline is made of, and how much of it each is.
export const HEADS = Object.freeze({
  economy: { growth: 0.3, jobs: 0.3, prices: 0.2, money: 0.2 },
  living: { pay: 0.5, services: 0.3, safety: 0.2 },
  support: { leader: 0.7, trust: 0.3 },
  stability: { order: 0.4, unity: 0.3, loyalty: 0.3 },
  influence: { trade: 0.4, friends: 0.3, name: 0.3 },
});
export const HEAD_KEYS = Object.freeze(Object.keys(HEADS));
// The four words, on one part, and on every part of a headline at once.
export const PART_SIZES = Object.freeze({ small: 2, medium: 5, large: 10, huge: 20 });
export const HEAD_SIZES = Object.freeze({ small: 1, medium: 3, large: 6, huge: 12 });
// Half of a wound is gone in about a year.
const HEALS = Math.exp(-1 / 540);
export const bounded = (value) => Math.max(0, Math.min(100, value));

// `sums` below: { start, now, lasting, scar, trends, yours }, the middle three and the last holding only the parts they touch.
const at = (record, key) => Number(record?.[key]) || 0;
export const headOf = (values, head) => Object.entries(HEADS[head]).reduce((sum, [part, weight]) => sum + weight * values[part], 0);
const fed = (sums, part) => { let sum = 0; for (const [from, weight] of PARTS[part].feeds) sum += weight * (sums.now[from] - sums.start[from]); return sum; };
// How much of the way to where it is heading each goes in a day.
const DAILY = Object.freeze(Object.fromEntries(PART_KEYS.map((part) => [part, 1 - Math.exp(-1 / PARTS[part].speed)])));
// Where a part is heading, once the news has faded.
export const headingOf = (sums, part) => sums.start[part] + at(sums.lasting, part) + at(sums.scar, part) + at(sums.yours, part) + fed(sums, part);
export const oneDay = (sums) => {
  const lasting = { ...sums.lasting };
  // What was already on its way: so much a month, until it has gone so far.
  const trends = sums.trends.map((trend) => {
    const step = Math.min(Math.abs(trend.month) / 30, Math.max(0, trend.until - trend.gone));
    if (step) lasting[trend.part] = at(lasting, trend.part) + Math.sign(trend.month) * step;
    return step ? { ...trend, gone: trend.gone + step } : trend;
  });
  const next = { ...sums, lasting, trends };
  const now = {};
  for (const part of PART_KEYS) now[part] = bounded(sums.now[part] + (headingOf(next, part) - sums.now[part]) * DAILY[part]);
  const scar = Object.fromEntries(Object.entries(sums.scar).map(([part, value]) => [part, value * HEALS]).filter(([, value]) => Math.abs(value) >= 0.01));
  return { ...next, now, scar };
};
// What happens to a part moves it there and then, so that he sees it. How it goes from there: it fades (news), it heals over years
// (a crash, a war), or it lasts (a law, a won vote, an Action of his).
export const KINDS = Object.freeze(["fades", "heals", "lasts"]);
export const withPartMoved = (sums, part, by, kind = "fades") => {
  const kept = { lasts: "lasting", heals: "scar" }[kind];
  return { ...sums, now: { ...sums.now, [part]: bounded(sums.now[part] + by) }, ...(kept ? { [kept]: { ...sums[kept], [part]: at(sums[kept], part) + by } } : {}) };
};
// Parts set to a number, by his word: they are that, and stay there.
export const withPartsSet = (sums, values) => {
  const next = { ...sums, now: { ...sums.now, ...Object.fromEntries(Object.entries(values).map(([part, value]) => [part, bounded(value)])) } };
  const lasting = { ...next.lasting };
  for (const part of Object.keys(values)) lasting[part] = at(lasting, part) + next.now[part] - headingOf(next, part);
  return { ...next, lasting };
};
// The parts of a headline moved together until it is `value`.
export const partsForHead = (values, head, value) => {
  const parts = Object.keys(HEADS[head]);
  let now = Object.fromEntries(parts.map((part) => [part, values[part]]));
  // (Again where one has hit an end: the others take the rest.)
  for (let turn = 0; turn <= parts.length; turn += 1) {
    const missing = bounded(value) - headOf(now, head);
    const free = parts.filter((part) => (missing > 0 ? now[part] < 100 : now[part] > 0)), weight = free.reduce((sum, part) => sum + HEADS[head][part], 0);
    if (Math.abs(missing) < 1e-9 || !weight) break;
    for (const part of free) now = { ...now, [part]: bounded(now[part] + missing / weight) };
  }
  return now;
};
// A crisis is not a bad week: under 25 now, heading under 25 when the news has faded, and at least 15 down from its start.
export const inCrisis = (sums, part) => sums.now[part] < 25 && headingOf(sums, part) < 25 && sums.start[part] - headingOf(sums, part) >= 15;
// Why a part is where it is, the largest first: [{ from: a part, or "lasting", "healing" or "yours", by }].
export const whyOf = (sums, part) => [
  ...PARTS[part].feeds.map(([from, weight]) => ({ from, by: weight * (sums.now[from] - sums.start[from]) })),
  { from: "lasting", by: at(sums.lasting, part) }, { from: "healing", by: at(sums.scar, part) }, { from: "yours", by: at(sums.yours, part) },
].filter(({ by }) => Math.abs(by) >= 0.5).sort((a, b) => Math.abs(b.by) - Math.abs(a.by));

// --- Where a country starts ------------------------------------------------------------------------------------------------
// Real figures for 2015: growth, out of work, prices, the budget's balance and debt (% of GDP), income a head (2011 dollars), years of
// life, years at school, killed per 100,000, the corruption index (cpi), the peace index (gpi), soft power. `gap`, `trade`, `friends`:
// judgement, which no figure gives. `workers`: people in work, about, in millions (each country's own office, 2015). The six places in full and
// their sources: docs/integration/stats/starting-figures.md on plan/rise-to-power. `trends`: what was already on its way.
const REAL = Object.freeze({
  "United Kingdom": { growth: 2.2, out: 5.4, inflation: 0.1, balance: -4.4, debt: 89, income: 37931, life: 80.8, school: 13.3, killed: 1.2, cpi: 81, gpi: 1.83, soft: 75.97, gap: 24, trade: 70, friends: 80, workers: 31.6,
    trends: [{ part: "services", month: -0.3, until: 8 }, { part: "unity", month: -0.2, until: 6 }] },
  France: { growth: 1, out: 10.4, inflation: 0, balance: -3.5, debt: 95.6, income: 38085, life: 82.4, school: 11.6, killed: 1.35, cpi: 70, gpi: 1.829, soft: 72.14, gap: 18, trade: 70, friends: 80, workers: 26.4,
    trends: [{ part: "trust", month: -0.4, until: 8 }] },
  Germany: { growth: 1.5, out: 4.6, inflation: 0.2, balance: 0.7, debt: 71.2, income: 45000, life: 81.1, school: 13.2, killed: 1.18, cpi: 81, gpi: 1.486, soft: 72.6, gap: 8, trade: 85, friends: 80, workers: 43.1,
    trends: [{ part: "trust", month: -0.3, until: 6 }] },
  "United States": { growth: 2.6, out: 5.3, inflation: 0.1, balance: -3.5, debt: 105.2, income: 53245, life: 79.2, school: 13.2, killed: 5.35, cpi: 76, gpi: 2.154, soft: 77.96, gap: 16, trade: 80, friends: 85, workers: 148.8,
    trends: [{ part: "growth", month: -0.6, until: 7 }, { part: "trust", month: -0.4, until: 8 }] },
  China: { growth: 6.9, out: 4.05, inflation: 1.4, balance: -2.8, debt: 46, income: 13345, life: 76, school: 7.6, killed: 0.62, cpi: 37, gpi: 2.288, soft: 45.04, gap: 2, trade: 88, friends: 45, workers: 774.5,
    trends: [{ part: "growth", month: -0.3, until: 8 }] },
  Russia: { growth: -2.8, out: 5.6, inflation: 12.9, balance: -3.4, debt: 9.1, income: 23286, life: 70.3, school: 12, killed: 10.82, cpi: 29, gpi: 3.079, soft: 46.58, gap: 12, trade: 72, friends: 60, workers: 72.3,
    // (Out of its recession, while what people had to live on went on falling, and the lift the Crimea gave its leader wore off.)
    trends: [{ part: "growth", month: 1.5, until: 18 }, { part: "prices", month: 2.3, until: 28 }, { part: "pay", month: -0.8, until: 20 }, { part: "leader", month: -0.4, until: 18 }] },
  "Saudi Arabia": { growth: 4.1, out: 11.4, inflation: 2.2, balance: -15.8, debt: 14.8, income: 51320, life: 74.4, school: 9.6, killed: 1.27, cpi: 52, gpi: 2.338, soft: 40, gap: 9, trade: 62, friends: 60, workers: 11.5,
    trends: [{ part: "growth", month: -1.6, until: 19 }, { part: "money", month: -0.8, until: 14 }] },
});
// Whether its numbers begin from real figures of its own, not from its Support and Stability alone.
export const hasFigures = (country) => Object.hasOwn(REAL, country);
export const WITH_FIGURES = Object.freeze(Object.keys(REAL));
const whole = (value) => Math.round(Math.max(2, Math.min(98, value)));
const RULES = {
  growth: (r) => 40 + 7 * r.growth,
  jobs: (r) => 100 - 6 * r.out,
  prices: (r) => 100 - 5 * Math.abs(r.inflation - 2),
  money: (r) => 75 + 3 * r.balance - 0.25 * Math.max(0, r.debt - 60),
  pay: (r) => 20 * Math.log2(r.income / 5000),
  services: (r) => 0.8 * (((r.life - 50) / 35) * 50 + (r.school / 14) * 50),
  safety: (r) => 85 - 4.5 * r.killed,
  name: (r) => r.soft,
};
// How far a country without figures here reaches (B-108; HazePURPLEx said yes to the numbers, 2026-12-25). It was its Stability alone,
// so quiet Albania came out over Russia. Its trade goes by how big its economy is (what each person makes, by how many they are, in
// billions of dollars), its friends are halfway from there to how steady it is, and its good name is how steady it is. One whose economy nobody
// counted stays by its Stability, but for North Korea, which is set by hand.
const BY_HAND = Object.freeze({ "North Korea": { trade: 36, friends: 10, name: 10 } });
const reachOf = (country, middle) => {
  if (Object.hasOwn(BY_HAND, country)) return BY_HAND[country];
  const made = Object.hasOwn(COUNTRY_FACTS, country) ? COUNTRY_FACTS[country].made : null;
  if (!made) return { trade: middle, friends: middle, name: middle };
  const trade = whole(10 + 18 * Math.log10(Math.max(0.05, (made * armyOf(null, country).people) / 1e6)));
  return { trade, friends: Math.round((trade + middle) / 2), name: middle };
};
// Its fifteen starts, from its Support and Stability as they are on its record: by its real figures where they are known, else
// the light way, from those two alone.
export const startOf = (country, { support, stability }) => {
  const real = REAL[country];
  let start;
  if (real) {
    start = Object.fromEntries(Object.entries(RULES).map(([part, rule]) => [part, whole(rule(real))]));
    start.trust = whole(0.25 * real.cpi + 0.75 * support);
    start.order = whole((100 - (real.gpi - 1) * 25 + stability) / 2);
    const rest = (stability - 0.4 * start.order) / 0.6;
    Object.assign(start, { leader: whole((support - 0.3 * start.trust) / 0.7), unity: whole(rest - real.gap / 2), loyalty: whole(rest + real.gap / 2), trade: real.trade, friends: real.friends });
  } else {
    const middle = whole(35 + 0.3 * stability);
    start = { growth: middle, jobs: middle, prices: whole(middle + 15), money: middle, pay: whole(middle - 10), services: whole(middle - 5), safety: whole(0.4 * middle + 0.5 * stability),
      leader: support, trust: support, order: stability, unity: stability, loyalty: stability, ...reachOf(country, middle) };
  }
  // (To the figure: what the rounding left out.)
  start.leader = bounded(start.leader + (support - headOf(start, "support")) / HEADS.support.leader);
  return { ...start, ...partsForHead(start, "support", support), ...partsForHead(start, "stability", stability) };
};
export const trendsOf = (country) => (REAL[country]?.trends || []).map((trend) => ({ ...trend, gone: 0 }));
// How far `staff` people in work with him lift a country's jobs: by how many of all who work there they are. 1,000 in Britain
// is barely noticed (1), 12,000 a little (3), 100,000 a lot (11), 300,000 as much as anything can (20).
const NOTICED = 0.003;
export const jobsFrom = (country, staff) => {
  const share = REAL[country] ? (Math.max(0, Number(staff) || 0) / (REAL[country].workers * 1e6)) * 100 : 0;
  return share < NOTICED ? 0 : Math.min(20, 20 * share ** 0.55);
};
// A part as the figure people know: "5.4% out of work". "" for one with none.
export const figureOf = (part, value) => (part === "jobs" ? `${((100 - value) / 6).toFixed(1)}% out of work` : part === "growth" ? `Growing ${((value - 40) / 7).toFixed(1)}% a year` : "");
