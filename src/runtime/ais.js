/*! Open Historia — the AIs he builds and puts to work © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Do you think we need a system that allows us to build AI's that we can put to work? atm it run it as a APP"
// (HazePURPLEx, 2026-12-18). An AI: { id, name, good (what it is good at), on (a finished Workshop build it runs on, or
// ""), job: { kind: "venture" | "research" | "trading" | "other" | "", venture, what } }, one job each, on the character
// (character.ais). An AI running a venture works on it four times a week (ventures.js routinesOf), what the game counts
// as the most work can do: it grows up to twice as fast. Every story request is told the rest. Pure.
const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most = 120) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
// "they should be able to do all roles, directors / run companies / run smaller", "The AI should be able to run all his
// ventures like Jax and do anything he needs" (HazePURPLEx, 2026-12-18).
export const AI_JOBS = Object.freeze([["", "No job yet"], ["everything", "Run everything, like JAX"], ["venture", "Run a venture"], ["company", "Run a company or a role in it"], ["research", "Research"], ["trading", "Trading"], ["other", "Something else"]]);
const KINDS = AI_JOBS.map(([kind]) => kind);
export const AIS_MOST = 30;
// "The AIs can also have built in agents so the number of minor and advanced AI can increase as a hierarchy (think how
// you are, maybe set a leveling like claude logic is?)" (HazePURPLEx, 2026-12-18): a tier each, as Claude's small,
// middle and top models, and how many agents of its own it runs beneath it.
// His tiers (HazePURPLEx, 2026-12-18): Minor, "a decent computer model"; Medium, "a human"; Advanced, "super
// intelligence"; Core, "hyper advanced 2115 JAX level". Each ten times the power of the one below. No machine is needed
// to run any of them ("he has tech from 2115"). A Medium runs up to 20 Minor, an Advanced up to 5 Medium, a Core up to
// 5 Advanced' worth: past that, the lower ones sit idle until more are built above them.
export const AI_TIERS = Object.freeze([["minor", "Minor"], ["medium", "Medium"], ["advanced", "Advanced"], ["core", "Core"]]);
export const AI_POWER = Object.freeze({ minor: 1, medium: 10, advanced: 100, core: 1000 });
export const RUNS = Object.freeze({ medium: 20, advanced: 5, core: 5 });
export const COUNT_MOST = 100000;
// What trading earns a week for each point of power at work (his to change: "£20 a point").
export const TRADE_A_WEEK = 20;
export const AI_VENTURE_SESSIONS = 4;
// What the best AI on a venture does for it (ventures.js settleVentures): how many times as fast it grows at most (work
// alone stops at twice), the quality points it adds a week and how high it takes it. Minor and Medium only speed it up.
export const AI_ON_VENTURE = Object.freeze({
  minor: { cap: 2, lift: 0, top: 0 }, medium: { cap: 2, lift: 0, top: 0 },
  advanced: { cap: 3, lift: 2, top: 95 }, core: { cap: 5, lift: 5, top: 100 },
});

export const normalizeAi = (raw, at = 0) => {
  const name = oneLine(raw?.name, 60);
  if (!name) return null;
  const kind = KINDS.includes(raw?.job?.kind) ? raw.job.kind : "";
  return {
    id: oneLine(raw?.id, 60) || `ai-${at + 1}`, name, good: oneLine(raw?.good, 300), on: oneLine(raw?.on, 80),
    tier: AI_TIERS.some(([key]) => key === raw?.tier) ? raw.tier : raw?.tier === "standard" ? "medium" : "medium",
    count: Math.max(1, Math.min(COUNT_MOST, Math.trunc(Number(raw?.count)) || 1)),
    job: { kind, venture: kind === "venture" ? oneLine(raw?.job?.venture, 80) : "", ...(kind === "company" ? { company: oneLine(raw?.job?.company, 80) } : {}), what: oneLine(raw?.job?.what, 200) },
  };
};
export const aisOf = (character) => list(character?.ais).map(normalizeAi).filter(Boolean).slice(0, AIS_MOST);
const newId = (ais) => { let n = ais.length + 1; while (ais.some((ai) => ai.id === `ai-${n}`)) n += 1; return `ai-${n}`; };
export const withNewAi = (character, { name = "", good = "", on = "" } = {}) => {
  const ais = aisOf(character);
  if (!oneLine(name) || ais.length >= AIS_MOST) return character;
  return { ...character, ais: [...ais, normalizeAi({ id: newId(ais), name, good, on, job: {} })] };
};
export const withAi = (character, id, fields = {}) => ({ ...character, ais: aisOf(character).map((ai) => (ai.id === id ? normalizeAi({ ...ai, ...fields, job: { ...ai.job, ...(fields.job || {}) } }) : ai)).filter(Boolean) });
export const withoutAi = (character, id) => ({ ...character, ais: aisOf(character).filter((ai) => ai.id !== id) });

// How many of each line are at work, by the chain of command: Cores and Advanced work on their own; Medium need an
// Advanced (or a Core, as five) above them, five each; Minor need a Medium at work above them, twenty each. Filled in
// the order the lines were built. { [id]: working }.
export const aisAtWork = (character) => {
  const ais = aisOf(character);
  const total = (tier) => ais.filter((ai) => ai.tier === tier).reduce((sum, ai) => sum + ai.count, 0);
  const room = { core: Infinity, advanced: Infinity, medium: RUNS.advanced * (total("advanced") + RUNS.core * total("core")) };
  const working = {};
  for (const tier of ["core", "advanced", "medium"]) for (const ai of ais.filter((one) => one.tier === tier)) { working[ai.id] = Math.min(ai.count, room[tier]); room[tier] -= working[ai.id]; }
  let minors = RUNS.medium * ais.filter((ai) => ai.tier === "medium").reduce((sum, ai) => sum + working[ai.id], 0);
  for (const ai of ais.filter((one) => one.tier === "minor")) { working[ai.id] = Math.min(ai.count, minors); minors -= working[ai.id]; }
  return working;
};
export const powerAtWork = (character, ai) => (aisAtWork(character)[ai.id] || 0) * AI_POWER[ai.tier];

// What his AIs do for his ventures' growth, as routines would (ventures.js routinesOf): one running it, or running
// everything, works on it four times a week, the most work does. `ventures`: the names of those going, for "everything".
// `companies`: { company name: [its going ventures' names] }, for one running a company ("Can u add effects on
// companies as ai should be impactful on businesses", HazePURPLEx, 2026-12-18).
export const aiRoutines = (character, ventures = [], companies = {}) => {
  const at = aisAtWork(character);
  const rank = (tier) => AI_TIERS.findIndex(([key]) => key === tier);
  const best = new Map();
  const put = (what, tier) => { if (what && (!best.has(what) || rank(tier) > rank(best.get(what)))) best.set(what, tier); };
  for (const ai of aisOf(character).filter((one) => at[one.id] > 0)) {
    if (ai.job.kind === "venture") put(ai.job.venture, ai.tier);
    if (ai.job.kind === "everything") list(ventures).forEach((what) => put(what, ai.tier));
    if (ai.job.kind === "company" && ai.job.company) list(companies[ai.job.company]).forEach((what) => put(what, ai.tier));
  }
  return [...best].map(([what, tier]) => ({ what, times: AI_VENTURE_SESSIONS, ai: tier, ...AI_ON_VENTURE[tier] }));
};
// What his trading AIs earn over `days`: [{ name, amount, days }], paid at the time skip like a venture's takings.
export const aiTakings = (character, days) => {
  const weeks = Math.max(0, Number(days) || 0) / 7;
  return aisOf(character).filter((ai) => ai.job.kind === "trading").map((ai) => ({ name: `${ai.name} (trading)`, amount: Math.round(powerAtWork(character, ai) * TRADE_A_WEEK * weeks), days: Math.round(Number(days) || 0) })).filter((one) => one.amount > 0);
};

const JOB_TEXT = {
  everything: () => "runs everything for him as JAX would: every venture, company and task he hands it",
  venture: (job) => `runs ${job.venture || "a venture of his"}${job.what ? ` (${job.what})` : ""}`,
  company: (job) => `runs ${job.company ? `the company ${job.company}` : "a company of his"}${job.what ? ` as ${job.what}` : ""}: every part of it works as well as its tier can make it`,
  research: (job) => `does research${job.what ? `: ${job.what}` : ""}`,
  trading: (job) => `trades for him${job.what ? `: ${job.what}` : ""} (the game pays what it earns)`,
  other: (job) => job.what || "works for him",
  "": () => "has no job yet",
};
const TIER_TEXT = { minor: "Minor, as able as a decent computer model", medium: "Medium, as able as a person", advanced: "Advanced, a superintelligence", core: "Core, a 2115 intelligence as great as JAX" };
// i18n-ignore: the model's instructions, never shown.
export const aisText = (character) => {
  const ais = aisOf(character);
  if (!ais.length) return "";
  const at = aisAtWork(character);
  return `His AIs, built by him from 2115 knowledge, needing no special machine, working day and night: ${ais.map((ai) => `${ai.count > 1 ? `${ai.count.toLocaleString("en-GB")} × ` : ""}${ai.name} (${TIER_TEXT[ai.tier]}${ai.good ? `; ${ai.good}` : ""})${at[ai.id] < ai.count ? `, ${(ai.count - at[ai.id]).toLocaleString("en-GB")} idle with nothing above them to run them` : ""}, ${JOB_TEXT[ai.job.kind](ai.job)}`).join("; ")}. Higher tiers run the lower ones. What they do is real work in the period, as able as their tier, and its results show in the story: whatever they run is run well, and nothing they run is neglected.`;
};
