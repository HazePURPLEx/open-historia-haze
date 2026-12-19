/*! Open Historia — the Advisor's orders about his AIs: their jobs, permissions and specialties © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Give JAX and custom AIs distinct specialties, tool access, memory and revocable permissions" (the Roboticist sprint,
// 7). An order to the chief Advisor about one of his AIs, read by advisorLife.js: put it to work, take a permission
// back or give it, pause it or resume it, make it a specialist. Pausing or revoking stops the work handed to it at once:
// its delegated tasks are revoked (runtime/commitments.js), its research boost and its trading stop. Nothing it already
// did is taken back. Pure.
import { AI_PERMISSIONS, AI_SPECIALTIES, aisOf, withAi, withAiMemory } from "./ais.js";
import { commitmentsOf, isLive } from "./commitments.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);
const PERMISSION_WORDS = { research: "research", researching: "research", manage: "manage", managing: "manage", management: "manage", run: "manage", trade: "trade", trading: "trade", hire: "hire", hiring: "hire", spend: "spend", spending: "spend", money: "spend" };
const JOB_WORDS = { research: "research", trading: "trading", everything: "everything", "running everything": "everything" };

export const aiNamed = (world, name) => {
  const matches = aisOf(world?.character).filter((ai) => same(ai.name, name));
  return matches.length === 1 ? matches[0] : null;
};

// { status, world, text } as advisorCommands.js apply expects.
export const applyAiOrder = (world, op, { date = "" } = {}) => {
  const ai = aiNamed(world, op.name);
  if (!ai) return { status: "declined", text: `You have no AI called ${op.name}. Nothing changed.` };
  let character = world.character || {};
  let text = "";
  if (op.action === "pause" || op.action === "resume") {
    if ((op.action === "pause") === Boolean(ai.paused)) return { status: "declined", text: `${ai.name} is already ${ai.paused ? "paused" : "at work"}.` };
    character = withAi(character, ai.id, { paused: op.action === "pause" });
    text = op.action === "pause" ? `${ai.name} is paused: everything it was doing stops until you resume it. Work already done is kept.` : `${ai.name} is back at work.`;
  } else if (op.action === "permit" || op.action === "forbid") {
    const key = PERMISSION_WORDS[fold(op.permission)];
    if (!AI_PERMISSIONS.includes(key)) return { status: "declined", text: `Which permission: ${AI_PERMISSIONS.join(", ")}? Nothing changed.` };
    if ((ai.permissions[key] !== false) === (op.action === "permit")) return { status: "declined", text: `${ai.name} ${op.action === "permit" ? "already may" : "already may not"} ${key}.` };
    character = withAi(character, ai.id, { permissions: { ...ai.permissions, [key]: op.action === "permit" } });
    text = `${ai.name} ${op.action === "permit" ? "may now" : "may no longer"} ${key}${op.action === "forbid" ? ": what it did is kept" : ""}.`;
  } else if (op.action === "assign") {
    const job = JOB_WORDS[fold(op.job)];
    const company = job ? "" : list(character.businesses).find((business) => same(business?.name, op.job) && !["closed", "sold"].includes(business.status))?.name;
    const venture = job || company ? "" : list(world.ventures?.ventures).find((row) => same(row?.name, op.job))?.name;
    if (!job && !company && !venture) return { status: "declined", text: `Put ${ai.name} on what? Research, trading, everything, or one of your companies or ventures by name. Nothing changed.` };
    character = withAi(character, ai.id, { job: job ? { kind: job } : company ? { kind: "company", company } : { kind: "venture", venture } });
    if (op.specialty) character = withAi(character, ai.id, { specialty: op.specialty });
    text = `${ai.name} now ${job === "research" ? "speeds all your research" : job === "trading" ? "trades for you" : job === "everything" ? "runs everything for you" : `runs ${company || venture}`}${op.specialty ? ` as its ${AI_SPECIALTIES.find(([key]) => key === op.specialty)?.[1].toLowerCase()} specialist` : ""}.`;
  } else if (op.action === "specialise") {
    if (!AI_SPECIALTIES.some(([key]) => key === op.specialty)) return { status: "declined", text: "Which specialty? Nothing changed." };
    character = withAi(character, ai.id, { specialty: op.specialty });
    text = `${ai.name} specialises in ${op.specialty}.`;
  } else return { status: "declined", text: "Unsupported AI order. Nothing changed." };
  character = withAiMemory(character, ai.id, { date, text: `Order: ${op.said || text}` });
  let next = { ...world, character };
  // Stopping it stops the work handed to it.
  if (op.action === "pause" || (op.action === "forbid" && ["manage", "research"].includes(PERMISSION_WORDS[fold(op.permission)]))) {
    const stopped = commitmentsOf(next).filter((item) => item.kind === "delegate" && isLive(item) && item.assignee?.kind === "ai" && item.assignee.id === ai.id);
    if (stopped.length) {
      const ids = new Set(stopped.map((item) => item.id));
      next = { ...next, advisorOrders: { ...(next.advisorOrders || {}), commitments: list(next.advisorOrders?.commitments).map((item) => (ids.has(item?.id) ? { ...item, status: "revoked", ended: date } : item)) } };
      text += ` ${stopped.length} task${stopped.length > 1 ? "s" : ""} handed to it stopped.`;
    }
  }
  return { status: "done", world: next, text };
};
