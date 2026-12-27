/*! Open Historia — the AIs he builds and puts to work © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Do you think we need a system that allows us to build AI's that we can put to work? atm it run it as a APP"
// (HazePURPLEx, 2026-12-18). An AI: { id, name, good (what it is good at), on (a finished Workshop build it runs on, or
// ""), job: { kind: "venture" | "research" | "trading" | "other" | "", venture, what } }, one job each, on the character
// (character.ais). An AI running a venture works on it four times a week (ventures.js routinesOf), what the game counts
// as the most work can do: it grows up to twice as fast. Every story request is told the rest. Pure.
import { keptOf, mostOf } from "./rules/numbers.js";
import { lineBody, taggedLine } from "./recordLine.js";
import { futureKnowledgeOf } from "./foresight.js";
import { countOf } from "./workshopRecords.js";

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most = 120) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
// "they should be able to do all roles, directors / run companies / run smaller", "The AI should be able to run all his
// ventures like Jax and do anything he needs" (HazePURPLEx, 2026-12-18).
export const AI_JOBS = Object.freeze([["", "No job yet"], ["everything", "Run everything, like JAX"], ["venture", "Run a venture"], ["company", "Run a company or a role in it"], ["research", "Research"], ["trading", "Trading"], ["other", "Something else"]]);
const KINDS = AI_JOBS.map(([kind]) => kind);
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
// `world`, where given: what the scenario says he knows of the future counts too (foresight.js).
export const researchBoostOf = (character, world = null) => {
  const working = aisAtWork(character);
  const order = AI_TIERS.map(([key]) => key);
  const tier = aisOf(character).filter((ai) => (working[ai.id] || 0) > 0 && ["research", "everything"].includes(ai.job.kind) && aiMay(ai, "research"))
    .reduce((top, ai) => (order.indexOf(ai.tier) > order.indexOf(top) ? ai.tier : top), "");
  const power = list(character?.powers).some((one) => FORESIGHT_WORDS.test(String(one?.effects ?? "")) && String(one?.setting ?? "").toLowerCase() !== "off");
  const foresight = power || tier === "core" || Boolean(world && futureKnowledgeOf(world).known);
  return { factor: (RESEARCH_AI_PACE[tier] || 1) * (foresight ? FORESIGHT_PACE : 1), foresight, tier };
};

// What an AI is best at (the Roboticist sprint, 7: "distinct specialties, tool access, memory and revocable
// permissions"). A specialty makes it count, where it runs a company, as the director of that part of it at its tier's
// rating (ventures.js companyBoost: management as a CEO, finance as a CFO, engineering as a CTO, operations as a COO,
// marketing as a CMO); research speeds research. "general" does what its job says and nothing more.
export const AI_SPECIALTIES = Object.freeze([["general", "General"], ["research", "Research"], ["management", "Management"], ["finance", "Finance"], ["engineering", "Engineering"], ["operations", "Operations"], ["marketing", "Marketing"]]);
export const SPECIALTY_ROLE = Object.freeze({ management: "ceo", finance: "cfo", engineering: "cto", operations: "coo", marketing: "cmo" });
// The rating an AI of each tier works at as a director (5 is the best a person reaches; Advanced and Core go past it).
export const TIER_RATING = Object.freeze({ minor: 2, medium: 3, advanced: 6, core: 9 });
// What it may do on his behalf. Each may be taken back; a paused AI does nothing at all until resumed.
export const AI_PERMISSIONS = Object.freeze(["research", "manage", "trade", "hire", "spend"]);
const SPECIALTY_KEYS = AI_SPECIALTIES.map(([key]) => key);
// What it remembers of its work: the newest MEMORY_MOST entries.
export const MEMORY_MOST = 12;
export const normalizeAi = (raw, at = 0) => {
  const name = oneLine(raw?.name, 60);
  if (!name) return null;
  const kind = KINDS.includes(raw?.job?.kind) ? raw.job.kind : "";
  const given = raw?.permissions && typeof raw.permissions === "object" ? raw.permissions : {};
  return {
    id: oneLine(raw?.id, 60) || `ai-${at + 1}`, name, good: oneLine(raw?.good, 300), on: oneLine(raw?.on, 80),
    tier: AI_TIERS.some(([key]) => key === raw?.tier) ? raw.tier : raw?.tier === "standard" ? "medium" : "medium",
    count: Math.max(1, Math.min(keptOf("m-copies"), Math.trunc(Number(raw?.count)) || 1)),
    job: { kind, venture: kind === "venture" ? oneLine(raw?.job?.venture, 80) : "", ...(kind === "company" ? { company: oneLine(raw?.job?.company, 80) } : {}), what: oneLine(raw?.job?.what, 200) },
    // (Older saves have none of these: every permission on, general, not paused, nothing remembered.)
    specialty: SPECIALTY_KEYS.includes(raw?.specialty) ? raw.specialty : "general",
    permissions: Object.fromEntries(AI_PERMISSIONS.map((key) => [key, given[key] !== false])),
    ...(raw?.paused === true ? { paused: true } : {}),
    // (Made to be one robot's mind, and nothing else: workers.js.)
    ...(raw?.made === true ? { made: true } : {}),
    ...(list(raw?.memory).length ? { memory: list(raw.memory).map((row) => ({ date: oneLine(row?.date, 12), text: oneLine(row?.text, 200) })).filter((row) => row.text).slice(-MEMORY_MOST) } : {}),
  };
};
// May it do this now? Not while paused, nor once that permission is taken back.
export const aiMay = (ai, permission) => Boolean(ai) && !ai.paused && ai.permissions?.[permission] !== false;
export const withAiMemory = (character, id, entry) => ({ ...character, ais: aisOf(character).map((ai) => (ai.id === id ? { ...ai, memory: [...list(ai.memory), { date: oneLine(entry?.date, 12), text: oneLine(entry?.text, 200) }].slice(-MEMORY_MOST) } : ai)) });
// Those whose robot is gone, or is no robot now: an AI of his goes back among his AIs, and only a mind that was made for that robot
// (`made`), and never given anything of its own, goes with it.
export const mindsSettled = (ais, builds) => {
  const low = (value) => oneLine(value).toLowerCase(), body = (ai) => list(builds).find((build) => low(build?.name) === low(ai.on));
  return list(ais).flatMap((ai) => (!ai.on || (body(ai) && body(ai).worker !== false) ? [ai] : ai.made && !ai.job?.kind && !ai.good && !list(ai.memory).length && !(ai.count > 1) ? [] : [{ ...ai, on: "" }]));
};
export const aisOf = (character) => list(character?.ais).map(normalizeAi).filter(Boolean).slice(0, keptOf("m-ais"));
// The number of the newest AI he has made (`aisMade`), whether he still has it: an id is never given twice, or a new AI would take over what
// was left to one he removed (its place on the Net, a fund it runs, its pay).
export const aisMadeOf = (character) => Math.max(0, Math.trunc(Number(character?.aisMade)) || 0, ...aisOf(character).map((ai) => Number(/^ai-(\d+)$/.exec(ai.id)?.[1]) || 0));
export const withNewAi = (character, { name = "", good = "", on = "" } = {}) => {
  const ais = aisOf(character);
  if (!oneLine(name) || ais.length >= mostOf("m-ais")) return character;
  // (Advanced to start: one needs nobody above it to work.)
  const made = aisMadeOf(character) + 1;
  return { ...character, aisMade: made, ais: [...ais, normalizeAi({ id: `ai-${made}`, name, good, on, tier: "advanced", job: {} })] };
};
export const withAi = (character, id, fields = {}) => ({ ...character, ais: aisOf(character).map((ai) => (ai.id === id ? normalizeAi({ ...ai, ...fields, job: { ...ai.job, ...(fields.job || {}) } }) : ai)).filter(Boolean) });
export const withoutAi = (character, id) => ({ ...character, aisMade: aisMadeOf(character), ais: aisOf(character).filter((ai) => ai.id !== id) });

// How many of each line are at work, by the chain of command: Cores and Advanced work on their own; Medium need an
// Advanced (or a Core, as five) above them, five each; Minor need a Medium at work above them, twenty each. Filled in
// the order the lines were built. { [id]: working }.
// (One that is a robot's mind works by itself, whatever its tier: it has a body of its own, and nobody has to run it. One for each body,
// and the rest of its line as any other is. workers.js.)
const bodiesOf = (character, ai) => { const body = ai?.on ? list(character?.builds).find((build) => build?.worker === true && build.status !== "broken" && oneLine(build.name).toLowerCase() === oneLine(ai.on).toLowerCase()) : null; return body ? countOf(body) : 0; };
export const inRobot = (character, ai) => bodiesOf(character, ai) > 0;
export const aisAtWork = (character) => {
  const ais = aisOf(character);
  const total = (tier) => ais.filter((ai) => ai.tier === tier).reduce((sum, ai) => sum + ai.count, 0);
  const room = { core: Infinity, advanced: Infinity, medium: RUNS.advanced * (total("advanced") + RUNS.core * total("core")) };
  const working = {};
  for (const tier of ["core", "advanced", "medium"]) for (const ai of ais.filter((one) => one.tier === tier)) { const own = Math.min(ai.count, bodiesOf(character, ai)); working[ai.id] = ai.paused ? 0 : Math.min(ai.count, own + room[tier]); room[tier] -= Math.max(0, working[ai.id] - own); }
  let minors = RUNS.medium * ais.filter((ai) => ai.tier === "medium").reduce((sum, ai) => sum + working[ai.id], 0);
  for (const ai of ais.filter((one) => one.tier === "minor")) { const own = Math.min(ai.count, bodiesOf(character, ai)); working[ai.id] = ai.paused ? 0 : Math.min(ai.count, own + minors); minors -= Math.max(0, working[ai.id] - own); }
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
  for (const ai of aisOf(character).filter((one) => at[one.id] > 0 && aiMay(one, "manage"))) {
    if (ai.job.kind === "venture") put(ai.job.venture, ai.tier);
    if (ai.job.kind === "everything") list(ventures).forEach((what) => put(what, ai.tier));
    if (ai.job.kind === "company" && ai.job.company) list(companies[ai.job.company]).forEach((what) => put(what, ai.tier));
  }
  return [...best].map(([what, tier]) => ({ what, times: AI_VENTURE_SESSIONS, ai: tier, ...AI_ON_VENTURE[tier] }));
};
// His specialist AIs that run a company (its job, or running everything), as directors of the part of it their
// specialty is: [{ name, role, rating, ai: true }] at TIER_RATING for their tier, the best of each role. Only those at
// work and allowed to manage; a general AI adds nothing here (aiRoutines speeds the ventures it runs).
export const aiDirectorsFor = (character, company) => {
  const at = aisAtWork(character);
  const best = new Map();
  for (const ai of aisOf(character).filter((one) => at[one.id] > 0 && aiMay(one, "manage") && SPECIALTY_ROLE[one.specialty])) {
    const runs = ai.job.kind === "everything" || (ai.job.kind === "company" && String(ai.job.company || "").toLowerCase() === String(company || "").toLowerCase());
    if (!runs) continue;
    const role = SPECIALTY_ROLE[ai.specialty];
    const rating = TIER_RATING[ai.tier];
    if (!best.has(role) || best.get(role).rating < rating) best.set(role, { name: ai.name, role: role.toUpperCase(), rating, ai: true });
  }
  return [...best.values()];
};
// What his trading AIs earn over `days`: [{ name, amount, days }], paid at the time skip like a venture's takings.
export const aiTakings = (character, days) => {
  const weeks = Math.max(0, Number(days) || 0) / 7;
  return aisOf(character).filter((ai) => ai.job.kind === "trading" && aiMay(ai, "trade")).map((ai) => ({ name: `${ai.name} (trading)`, amount: Math.round(powerAtWork(character, ai) * TRADE_A_WEEK * weeks), days: Math.round(Number(days) || 0) })).filter((one) => one.amount > 0);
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
  // (One that is only a robot's mind is told with the robot: workers.js.)
  const ais = aisOf(character).filter((ai) => !(ai.count === 1 && !ai.good && !ai.job.kind && inRobot(character, ai)));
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
    ais.length ? aisText(world.character) || "The only ones he has are his robots' minds." : "He has no AIs yet.",
  ].join("\n");
};
