/*! Open Historia — which of his AIs are on the Net © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Those he built (runtime/ais.js), once he ticks them, and JAX, who is there from the start ("Yes, JAX counts": HazePURPLEx, 2026-12-26 19:01): whoever
// the story names to run his businesses for him (ventures.js settings.manager), at the top tier, till he takes them off it. Where he has built an AI of
// that name himself, that one is it, and goes by its own tier and tick. A story that names nobody gives him none. Pure.
import { AI_POWER, aisAtWork, aisOf } from "../ais.js";
import { clean, fold, normalizeNet } from "./kept.js";

export const KEEPER = "keeper"; // (No AI of his own has this for an id: they are ai-1, ai-2, ...)
// [{ id, name, tier, count, paused, idle, on, power }], `power` what it adds, or would add, to his network.
export const netAis = (world) => {
  const { ais, keeperOff } = normalizeNet(world?.net), his = aisOf(world?.character), working = aisAtWork(world?.character), name = clean(world?.ventures?.settings?.manager, 40);
  const keeper = name && !his.some((ai) => fold(ai.name) === fold(name)) ? [{ id: KEEPER, name, tier: "core", count: 1, paused: false, idle: 0, on: !keeperOff, power: AI_POWER.core }] : [];
  return [...keeper, ...his.map((ai) => { const at = working[ai.id] || 0; return { id: ai.id, name: ai.name, tier: ai.tier, count: ai.count, paused: Boolean(ai.paused), idle: ai.count - at, on: ais.includes(ai.id), power: at * AI_POWER[ai.tier] }; })];
};
