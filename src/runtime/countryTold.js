/*! Open Historia — how a country is doing, in words © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The fifteen numbers of a country (countrySums.js) as he reads them (its page, GameUI/power/CountryTab.jsx; the "what changed"
// lines, whatChanged.js) and as the AI is told them. Words first, then the headlines, then what each is made of and why
// (docs/integration/THE-PLAN.md, piece 3). Pure.
import { HEADS, HEAD_KEYS, PARTS, PART_KEYS, figureOf, headOf, inCrisis, whyOf } from "./countryParts.js";
import { sumsOf, workIn } from "./countrySums.js";
import { compareGameDates, diffGameDays } from "./gameDates.js";
import { leaderOf } from "./leadersChanged.js";
import { netParts } from "./net/works.js";
import { mapKnown } from "./regions/provinces.js";
import { toldOf } from "./regions/real.js";

export const HEAD_NAMES = Object.freeze({ economy: "Economy", living: "Living", support: "Support", stability: "Stability", influence: "Influence" });
export const PART_NAMES = Object.freeze({
  growth: "Growth", jobs: "Jobs", prices: "Prices", money: "Public money", pay: "Pay", services: "Services", safety: "Safety", leader: "The leader", trust: "Trust in the system",
  order: "Order", unity: "Unity", loyalty: "Army and police", trade: "Trade", friends: "Friends abroad", name: "Good name",
});
const BANDS = [25, 45, 60, 75, 88];
const band = (value) => { const at = BANDS.findIndex((top) => value < top); return at < 0 ? BANDS.length : at; };
const HEAD_WORDS = {
  economy: ["in ruins", "weak", "flat", "steady", "strong", "booming"],
  living: ["desperate", "hard", "getting by", "well enough", "well", "better than ever"],
  support: ["collapsing", "shaky", "mixed", "solid", "strong", "overwhelming"],
  stability: ["falling apart", "on edge", "uneasy", "steady", "calm", "rock solid"],
  influence: ["shunned", "ignored", "heard", "respected", "strong", "leading"],
};
export const headWord = (head, value) => HEAD_WORDS[head][band(value)];
const SAID = {
  economy: ["The economy is in ruins", "The economy is weak", "The economy is flat", "The economy is steady", "The economy is strong", "The economy is booming"],
  living: ["People are desperate", "Life is hard", "People are getting by", "People live well enough", "People live well", "People have never lived so well"],
  support: ["Support for the government is collapsing", "Support for the government is shaky", "Support for the government is mixed", "Support for the government is solid", "Support for the government is strong", "The government can do no wrong"],
  stability: ["The country is falling apart", "The country is on edge", "The country is uneasy", "The country is steady", "The country is calm", "The country is rock solid"],
};
// What a part in crisis looks like, and what he could do about it (stats/plan.md, "Under 25" and "His opening").
const CRISES = {
  growth: ["A crash. Firms are closing.", "Buy what is failing."], jobs: ["Marches for work.", "Hire."], prices: ["Savings are worth nothing.", "Sell what people need for less."],
  money: ["Deep cuts, and debts it can't pay.", "Lend to it."], pay: ["Strikes.", "Pay better."], services: ["Hospitals are closing.", "Run them on a contract."], safety: ["Places nobody dares to go.", "Security is worth a lot here."],
  leader: ["Their own side is turning on them.", "Back who comes next."], trust: ["People are looking for something new.", "Start a movement."], order: ["Riots.", "Calm it, or use it."],
  unity: ["Part of it wants to leave.", "Pick a side."], loyalty: ["A coup is possible.", "Find the generals who would be yours."], trade: ["Empty shelves.", "Own the ships."],
  friends: ["It is cut off.", "Be the one who can still talk to them."], name: ["An outcast.", "Clean it up, or buy cheap."],
};
const DRAWN = 0.75;
const FROM = { lasting: "For good", healing: "Still healing", work: "The people who work for you" };
// (What is his in a part: the people who work for him there, and what else he does for the country, or to it, as on the Net.)
const whyTold = (sums, part) => whyOf(sums, part).flatMap((one) => {
  if (one.from !== "yours") return [{ ...one, name: FROM[one.from] || PART_NAMES[one.from] }];
  const work = part === "jobs" ? workIn(sums) : 0, rest = one.by - work;
  return [{ from: "yours", name: FROM.work, by: work }, { from: "yours", name: rest > 0 ? "What you do for them" : "What you do to them", by: rest }];
}).filter(({ by }) => Math.abs(by) >= DRAWN).sort((a, b) => Math.abs(b.by) - Math.abs(a.by));

const RECENT_DAYS = 60;
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const recent = (sums, on, days = RECENT_DAYS) => sums.log.filter((row) => row.what && compareGameDates(row.date, on) <= 0 && (diffGameDays(row.date, on) ?? Infinity) <= days);
// A country as its page shows it: { country, on, said, crises, heads: [{ key, name, word, value, change, parts: [{ key, name, value, change, figure, why, log }] }] }.
// `before`: its headlines and parts as the last skip found them (whatChanged.js). null for a country whose numbers are not kept.
export const countryView = (world, country, { before = null } = {}) => {
  const sums = sumsOf(world, country);
  if (!sums) return null;
  const moved = (now, was) => (Number.isFinite(was) ? Math.round(now) - Math.round(was) : 0);
  const values = Object.fromEntries(HEAD_KEYS.map((head) => [head, headOf(sums.now, head)]));
  return {
    country, on: sums.on,
    said: Object.keys(SAID).map((head) => SAID[head][band(values[head])]),
    crises: PART_KEYS.filter((part) => inCrisis(sums, part)).map((part) => ({ part, name: PART_NAMES[part], what: CRISES[part][0], opening: CRISES[part][1] })),
    heads: HEAD_KEYS.map((head) => ({
      key: head, name: HEAD_NAMES[head], value: Math.round(values[head]), word: headWord(head, values[head]), change: moved(values[head], before?.now && headOf(before.now, head)),
      parts: Object.keys(HEADS[head]).map((part) => ({
        key: part, name: PART_NAMES[part], value: Math.round(sums.now[part]), change: moved(sums.now[part], before?.now?.[part]), figure: figureOf(part, sums.now[part]),
        why: whyTold(sums, part).slice(0, 4).map((one) => ({ ...one, by: Math.round(one.by * 10) / 10 })),
        log: sums.log.filter((row) => row.what && (row.stat === part || row.stat === head)).slice(-4).reverse(),
      })),
    })),
  };
};

// --- The "what changed" lines (whatChanged.js) -----------------------------------------------------------------------------
// The headlines that moved by two or more, the most first, each with what moved it most, and a crisis that has begun or ended.
// Where nothing happened to a headline itself, what reached it from elsewhere: ", as jobs fell". `before` is the end of the last
// skip, so what he did in between is on it; somebody new who leads it is a line of its own, and Support is counted from theirs.
const CALLED = { growth: "growth", jobs: "jobs", prices: "prices", money: "public money", pay: "pay", services: "services", safety: "safety", leader: "the leader's standing", trust: "trust in the system", order: "order", unity: "unity", loyalty: "the army's loyalty", trade: "trade", friends: "friendship abroad", name: "its good name" };
const passedOn = (was, now, head, by) => {
  const same = Object.entries(HEADS[head]).flatMap(([part, weight]) => PARTS[part].feeds.filter(([from]) => PARTS[from].of !== head).map(([from, share]) => ({ from, by: weight * share * (now.now[from] - was.now[from]) })))
    .filter((one) => Math.sign(one.by) === Math.sign(by) && Math.abs(one.by) > 0.3).sort((a, b) => Math.abs(b.by) - Math.abs(a.by))[0];
  // (Prices are counted by how steady they are: more of it is not dearer.)
  return !same ? "" : same.from === "prices" ? `, as prices grew ${by > 0 ? "steadier" : "less steady"}` : `, as ${CALLED[same.from]} ${by > 0 ? "rose" : "fell"}`;
};
// (A country at war has numbers of its own, runtime/wars.js: only the one he lives in is told of here.)
export const isHome = (world, country) => !world?.person?.home || String(world.person.home).trim().toLowerCase() === String(country).trim().toLowerCase();
export const countryChanged = (before, after, { from = "" } = {}) => (Array.isArray(after?.countrySums) ? after.countrySums : []).filter(({ country }) => isHome(after, country)).flatMap(({ country }) => {
  const was = sumsOf(before, country), now = sumsOf(after, country);
  if (!now) return [];
  const start = was || { ...now, now: now.start, yours: {} };
  const lines = [];
  const led = now.led && JSON.stringify(now.led) !== JSON.stringify(was?.led) ? now.led : null;
  if (led) lines.push({ rank: 95, text: `A new leader: Support starts again at ${Math.round(led.support)}.` });
  // What has happened since: later than `from`, or on that day and not told by the skip that ended on it.
  const fresh = (row) => compareGameDates(row.date, from) > 0 || (row.date === from && !(was?.log || []).some((old) => old.date === row.date && old.stat === row.stat && old.what === row.what && old.by === row.by));
  for (const part of PART_KEYS) {
    const then = Boolean(was) && !(led && part === "leader") && inCrisis(was, part), today = inCrisis(now, part);
    if (then !== today) lines.push({ rank: 100, text: today ? `${PART_NAMES[part]}: a crisis. ${CRISES[part][0]}` : `${PART_NAMES[part]}: the crisis is over.` });
  }
  // What his people give it: it comes in over months, so he is told of it when it starts.
  const gave = Math.round(was ? workIn(was) : 0), gives = Math.round(workIn(now));
  if (gives !== gave) lines.push({ rank: 90, text: gives > gave ? `The people who work for you will lift jobs by ${gives} in time.` : gives ? `Fewer people work for you: they lift jobs by ${gives} now, not ${gave}.` : "Nobody works for you in numbers any more, so jobs lose what you gave them." });
  // (What he does to it on the Net has no day of its own: it is the reason where a headline fell and nothing else is.)
  const net = netParts(after, country), onNet = (head, by) => by < 0 && Object.entries(HEADS[head]).reduce((sum, [part, weight]) => sum + weight * (net[part] || 0), 0) <= -0.5;
  for (const head of HEAD_KEYS) {
    const old = Math.round(led && head === "support" ? led.support : headOf(start.now, head)), value = Math.round(headOf(now.now, head)), by = value - old;
    if (Math.abs(by) < 2) continue;
    const mine = now.log.filter((row) => row.what && (row.stat === head || PARTS[row.stat]?.of === head) && fresh(row) && !(led && head === "support" && (row.what === "a new leader" || compareGameDates(row.date, led.date) < 0)) && Math.sign(row.by) === Math.sign(by)).sort((a, b) => Math.abs(b.by) - Math.abs(a.by));
    lines.push({ rank: Math.abs(by), text: `${HEAD_NAMES[head]} ${by > 0 ? "up" : "down"} ${Math.abs(by)} to ${value}${mine.length ? `: ${mine[0].what}` : onNet(head, by) ? ": what you do on the Net" : passedOn(start, now, head, by)}` });
  }
  return lines.sort((a, b) => b.rank - a.rank).map(({ text }) => text);
});

// --- What the AI is told -----------------------------------------------------------------------------------------------------
// i18n-ignore: the model's own data and instructions.
const stateText = (world, country, date) => {
  const sums = sumsOf(world, country);
  if (!sums) return "";
  const heads = HEAD_KEYS.map((head) => {
    const value = Math.round(headOf(sums.now, head)), was = Math.round(headOf(sums.start, head));
    return `${head} ${headWord(head, value)} (${value}${Math.abs(value - was) >= 2 ? `, was ${was}` : ""})`;
  }).join(", ");
  const lately = [...recent(sums, date || sums.on)].sort((a, b) => Math.abs(b.by) - Math.abs(a.by)).slice(0, 2).map((row) => `${row.stat} ${row.by < 0 ? "down" : "up"} (${clean(row.what).slice(0, 40)})`);
  const crises = PART_KEYS.filter((part) => inCrisis(sums, part));
  return `${country}: ${heads}.${lately.length ? ` Lately: ${lately.join(", ")}.` : ""}${crises.length ? ` Crisis: ${crises.join(", ")}.` : ""}`;
};
const LIST = "growth, jobs, prices, money (public), pay, services, safety, leader, trust, order, unity, loyalty (army), trade, friends (abroad), name (its good name)";
const LINE = "part: … | way: up or down | size: small, medium, large or huge | lasts: fades (news), heals (a shock) or lasts (a law)";
// Whether its regions have figures of their own (regions/).
const places = (world, country) => mapKnown(world) && toldOf(country);
// i18n-ignore: model instructions, for a skip. `orders`: whether he has Actions in it.
// (Who leads it is said here: the leaders of the other countries are told with the map, and his own country's nowhere, so once the
// event that brought a Prime Minister in was old news, nothing told the AI who it was. C2, 2026-12-24.)
export const skipCountryBlock = (world, country, { date = "", orders = false } = {}) => {
  const state = stateText(world, country, date), leader = state ? clean(leaderOf(world, country).name) : "";
  return state ? `[Country] ${leader ? state.replace(`${country}:`, () => `${country} (led by ${leader}):`) : state} Let it show in the news and people; no other figures. Every event they would feel (a budget, strike, scandal) gets a characterUpdates line: country | ${LINE} | on: <its date> | why: …${places(world, country) ? " | in: <region>, where one region alone feels it" : ""}. Two an event at most, none for a scripted event, a vote or his companies: the game counts those. Parts: ${LIST}.${orders ? " One an Action of his makes: | action: <id>, and to: <0 to 100> for way and size if it names a figure." : ""}${orders && places(world, country) ? " For one region it may also set part: people, out of work, made (a head), happy (with the government) or damage, to: that figure." : ""}` : "";
};
// i18n-ignore: model instructions, for the chief Advisor.
export const advisorCountryBlock = (world, country, { date = "" } = {}) => {
  const state = stateText(world, country, date);
  return state ? `[Country] ${state} Give no other figures for it. What he does in this chat that changes a part now: [COUNTRY] ${LINE} | why: …${places(world, country) ? " | in: <region>, where one region alone feels it" : ""}. Never for his companies, a vote or what he queues as an Action. Parts: ${LIST}.` : "";
};
