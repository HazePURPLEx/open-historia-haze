/*! Open Historia — the AIs he builds and puts to work © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Do you think we need a system that allows us to build AI's that we can put to work? atm it run it as a APP"
// (HazePURPLEx, 2026-12-18). An AI: { id, name, good (what it is good at), on (a finished Workshop build it runs on, or
// ""), job: { kind: "venture" | "research" | "trading" | "other" | "", venture, what } }, one job each, on the character
// (character.ais). An AI running a venture works on it four times a week (ventures.js routinesOf), what the game counts
// as the most work can do: it grows up to twice as fast. Every story request is told the rest. Pure.
const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most = 120) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
export const AI_JOBS = Object.freeze([["", "No job yet"], ["venture", "Run a venture"], ["research", "Research"], ["trading", "Trading"], ["other", "Something else"]]);
const KINDS = AI_JOBS.map(([kind]) => kind);
export const AIS_MOST = 30;
// "The AIs can also have built in agents so the number of minor and advanced AI can increase as a hierarchy (think how
// you are, maybe set a leveling like claude logic is?)" (HazePURPLEx, 2026-12-18): a tier each, as Claude's small,
// middle and top models, and how many agents of its own it runs beneath it.
export const AI_TIERS = Object.freeze([["minor", "Minor"], ["standard", "Standard"], ["advanced", "Advanced"]]);
export const AGENTS_MOST = 10000;
export const AI_VENTURE_SESSIONS = 4;

export const normalizeAi = (raw, at = 0) => {
  const name = oneLine(raw?.name, 60);
  if (!name) return null;
  const kind = KINDS.includes(raw?.job?.kind) ? raw.job.kind : "";
  return {
    id: oneLine(raw?.id, 60) || `ai-${at + 1}`, name, good: oneLine(raw?.good, 300), on: oneLine(raw?.on, 80),
    tier: AI_TIERS.some(([key]) => key === raw?.tier) ? raw.tier : "standard",
    agents: Math.max(0, Math.min(AGENTS_MOST, Math.trunc(Number(raw?.agents)) || 0)),
    job: { kind, venture: kind === "venture" ? oneLine(raw?.job?.venture, 80) : "", what: oneLine(raw?.job?.what, 200) },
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

// What his AIs do for a venture's growth, as routines would (ventures.js routinesOf): { what, times } each.
export const aiRoutines = (character) => aisOf(character).filter((ai) => ai.job.kind === "venture" && ai.job.venture)
  .map((ai) => ({ what: ai.job.venture, times: AI_VENTURE_SESSIONS }));

const JOB_TEXT = { venture: (job) => `runs ${job.venture}${job.what ? ` (${job.what})` : ""}`, research: (job) => `does research${job.what ? `: ${job.what}` : ""}`, trading: (job) => `trades for him${job.what ? `: ${job.what}` : ""}`, other: (job) => job.what || "works for him", "": () => "has no job yet" };
// i18n-ignore: the model's instructions, never shown.
export const aisText = (character) => {
  const ais = aisOf(character);
  if (!ais.length) return "";
  return `His AIs, which he built himself from what he knows and which work for him day and night, each exactly as able as he made it (an advanced one far beyond a minor one, and the more agents it runs the more it gets through at once): ${ais.map((ai) => `${ai.name}, ${ai.tier === "advanced" ? "an" : "a"} ${ai.tier} AI${ai.agents ? ` running ${ai.agents.toLocaleString("en-GB")} agents of its own under it` : ""}${ai.good ? ` (${ai.good})` : ""}${ai.on ? `, running on ${ai.on}` : ""}, ${JOB_TEXT[ai.job.kind](ai.job)}`).join("; ")}. What each does in its job is real work done in the period, and its results show in the story.`;
};
