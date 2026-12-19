/*! Open Historia — the AIs he builds and puts to work © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Do you think we need a system that allows us to build AI's that we can put to work? atm it run it as a APP"
// (HazePURPLEx, 2026-12-18). An AI: { id, name, good (what it is good at), on (a finished Workshop build it runs on, or
// ""), job: { kind: "venture" | "research" | "trading" | "other" | "", venture, what } }, one job each, on the character
// (character.ais). An AI running a venture works on it four times a week (ventures.js routinesOf), what the game counts
// as the most work can do: it grows up to twice as fast. Every story request is told the rest. Pure.
import { lineBody, taggedLine } from "./recordLine.js";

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

// What his AIs and his own knowledge do for research (science.js paceOf, settleResearch; the Roboticist sprint, 7):
// the best tier at work on research (or running everything) multiplies every project's pace, and foresight (a power's
// "foresight" or "future knowledge", or a Core AI on research, which carries 2115 knowledge) skips the part of a project
// already understood and doubles the pace of the rest. Read from the save only. { factor, foresight, tier }.
export const RESEARCH_AI_PACE = Object.freeze({ minor: 1.1, medium: 1.25, advanced: 2, core: 4 });
export const FORESIGHT_SKIP = 40;
export const FORESIGHT_PACE = 2;
const FORESIGHT_WORDS = /\b(foresight|future knowledge|knows the future|from the future)\b/i;
export const researchBoostOf = (character) => {
  const working = aisAtWork(character);
  const order = AI_TIERS.map(([key]) => key);
  const tier = aisOf(character).filter((ai) => (working[ai.id] || 0) > 0 && ["research", "everything"].includes(ai.job.kind) && !ai.revoked?.research)
    .reduce((top, ai) => (order.indexOf(ai.tier) > order.indexOf(top) ? ai.tier : top), "");
  const power = list(character?.powers).some((one) => FORESIGHT_WORDS.test(String(one?.effects ?? "")) && String(one?.setting ?? "").toLowerCase() !== "off");
  const foresight = power || tier === "core";
  return { factor: (RESEARCH_AI_PACE[tier] || 1) * (foresight ? FORESIGHT_PACE : 1), foresight, tier };
};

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
  // (Advanced to start: one needs nobody above it to work.)
  return { ...character, ais: [...ais, normalizeAi({ id: newId(ais), name, good, on, tier: "advanced", job: {} })] };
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

// --- JAX builds and runs them: "Tell JAX "build 100 Minor AIs and put them on Z-ed support" and it sets them up"
// (HazePURPLEx, 2026-12-18). One line each, taken out of the reply once filed:
//   [AI] add | name: Swarm | tier: minor | count: 100 | good: <what it is good at> | job: venture | on: Z-ed | role: support
//   [AI] update | name: Swarm | <any of those>
//   [AI] remove | name: Swarm
const AI_TAG = taggedLine("AI");
const aiCommand = (line) => lineBody(AI_TAG.exec(line)?.[1]).match(/^(add|update|remove)\s*\|(.*)$/i);
const JOB_SAID = { everything: "everything", all: "everything", venture: "venture", app: "venture", company: "company", research: "research", trading: "trading", trade: "trading", other: "other", none: "" };
export const readAiLines = (text) => String(text ?? "").split("\n").map(aiCommand).filter(Boolean).map((match) => {
  const fields = Object.fromEntries(match[2].split("|").map((part) => part.split(":")).filter((bits) => bits.length > 1).map(([key, ...rest]) => [key.trim().toLowerCase(), rest.join(":").trim()]));
  return { op: match[1].toLowerCase(), fields };
});
export const withoutAiLines = (text) => String(text ?? "").split("\n").filter((line) => !aiCommand(line)).join("\n").replace(/\n{3,}/g, "\n\n").trim();
const fieldsOf = (fields) => {
  const kind = Object.hasOwn(fields, "job") ? JOB_SAID[oneLine(fields.job).toLowerCase()] ?? "other" : undefined;
  const tier = oneLine(fields.tier).toLowerCase();
  const out = {};
  if (AI_TIERS.some(([key]) => key === tier)) out.tier = tier;
  if (fields.count !== undefined) out.count = fields.count;
  if (fields.good !== undefined) out.good = fields.good;
  if (kind !== undefined || fields.on !== undefined || fields.role !== undefined) {
    out.job = {
      ...(kind !== undefined ? { kind } : {}),
      ...(fields.on !== undefined ? { venture: fields.on, company: fields.on } : {}),
      ...(fields.role !== undefined ? { what: fields.role } : {}),
    };
  }
  return out;
};
export const fileAiReply = (world, reply) => {
  const ops = readAiLines(reply);
  if (!ops.length) return { world, changed: false, notes: [], reply: String(reply ?? "") };
  let c = world?.character || {};
  const refused = [];
  const notes = [];
  for (const { op, fields } of ops) {
    const name = oneLine(fields.name, 60);
    const found = aisOf(c).find((ai) => ai.name.toLowerCase() === name.toLowerCase());
    if (op === "remove") { if (found) { c = withoutAi(c, found.id); notes.push(`${found.name}: AI removed`); } continue; }
    if (!found && op === "add" && name) {
      const built = withNewAi(c, { name });
      // A full roster returns the same character. Never assign the new job to its last AI.
      if (built === c) {
        refused.push(name);
        continue;
      }
      c = built;
      const made = aisOf(c).at(-1);
      c = withAi(c, made.id, fieldsOf(fields));
      notes.push(`${name}: AI built`);
      continue;
    }
    if (found) { c = withAi(c, found.id, fieldsOf(fields)); notes.push(`${found.name}: AI changed`); }
  }
  const shown = withoutAiLines(reply);
  const warning = refused.length ? "AI roster full. Could not build: " + refused.join(", ") : "";
  return { world: notes.length ? { ...world, character: c } : world, changed: notes.length > 0, notes, reply: [shown, warning].filter(Boolean).join("\n\n") };
};
// i18n-ignore: the model's instructions, never shown. What the Advisor is told it can do with them.
export const advisorAisBlock = (world) => {
  const ais = aisOf(world?.character);
  return [
    "His AIs: he can tell you to build them and put them to work. File it in the same reply, one line each, and it is done:",
    "[AI] add | name: <name> | tier: <minor, medium, advanced or core> | count: <how many> | good: <what it is good at> | job: <everything, venture, company, research, trading or other> | on: <the venture's or company's exact name, for those jobs> | role: <its role or what it does, optional>",
    "[AI] update | name: <its name> | <any of those fields>",
    "[AI] remove | name: <its name>",
    "A Medium runs up to 20 Minor, an Advanced up to 5 Medium, a Core up to 5 Advanced: build enough above them, or the rest sit idle. None needs a machine.",
    ais.length ? aisText(world.character) : "He has no AIs yet.",
  ].join("\n");
};
