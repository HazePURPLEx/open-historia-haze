/*! Open Historia — what the player knows of the future, read from the save he plays © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Recognise the existing Roboticist 5.4.1 protagonist's established capabilities without requiring additional powers
// or a newly developed AI" (the owner, 2026-12-19). A scenario says what its protagonist knows in its own rules; this
// reads them and nothing else, so a scenario that says nothing of the kind is unchanged, and no name is assumed:
//
//   his memory   the scenario's rules or his own record say his mind came back from a later year ("his mind comes back
//                from 2115"), or name his "future knowledge" (Fate London Roboticist 5.4.1 does both), or a power of
//                his carries a "foresight" or "future knowledge" effect;
//   his Advisor  the rules describe the Advisor as an intelligence from a later year ("JAX is a quantum intelligence
//                from 2115"): it works as a Core intelligence.
//
// { known, year, advisorYear, sources }. Read only: nothing here writes to the save or the scenario. Pure.
const list = (value) => (Array.isArray(value) ? value : []);
const CACHE = new Map();
const CACHE_MOST = 6;
const textOf = (world) => [world?.chatRules, world?.simulationRules, world?.startingTimelineText, world?.character?.body].map((part) => String(part ?? "")).join("\n");
const escape = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const MIND_BACK = /\b(?:mind|memories|consciousness|he|she|they)\s+(?:came|comes|come|was sent|is sent|were sent|travell?ed|returned|returns)\s+back\s+from\s+(?:the\s+year\s+)?(\d{4})\b/i;
const FUTURE_KNOWLEDGE = /\bfuture knowledge\b/i;
const FORESIGHT_EFFECT = /\b(foresight|future knowledge|knows the future|from the future)\b/i;

export const futureKnowledgeOf = (world, { advisor = "", now = "" } = {}) => {
  const text = textOf(world);
  const nowYear = Number(String(now || world?.game?.gameDate || "").slice(0, 4)) || 0;
  const advisorName = advisor || world?.ventures?.settings?.manager || "";
  const key = `${text.length}|${text.slice(0, 80)}|${text.slice(-80)}|${advisorName}|${nowYear}`;
  let read = CACHE.get(key);
  if (!read) {
    const sources = [];
    const back = text.match(MIND_BACK);
    const year = back && (!nowYear || Number(back[1]) > nowYear) ? Number(back[1]) : 0;
    if (year) sources.push(`his memory of ${year}`);
    if (FUTURE_KNOWLEDGE.test(String(world?.simulationRules ?? "") + String(world?.chatRules ?? ""))) sources.push("the scenario's future knowledge");
    const advisorBack = advisorName ? text.match(new RegExp(`\\b${escape(advisorName)}\\s+is\\s+an?\\s+[\\p{L} -]{0,40}?intelligence\\s+from\\s+(\\d{4})\\b`, "iu")) : null;
    const advisorYear = advisorBack && (!nowYear || Number(advisorBack[1]) > nowYear) ? Number(advisorBack[1]) : 0;
    read = { year, advisorYear, sources };
    CACHE.set(key, read);
    if (CACHE.size > CACHE_MOST) CACHE.delete(CACHE.keys().next().value);
  }
  const power = list(world?.character?.powers).some((one) => FORESIGHT_EFFECT.test(String(one?.effects ?? "")) && String(one?.setting ?? "").toLowerCase() !== "off");
  const sources = [...read.sources, ...(power ? ["a power of his"] : [])];
  return { known: sources.length > 0, year: read.year, advisorYear: read.advisorYear, sources };
};
