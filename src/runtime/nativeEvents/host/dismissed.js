/*! Open Historia — event cards the player has put away © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "So i can 'x' them when its done" (HazePURPLEx, 2026-12-21): an answered or passed card can be put away from the
// Advisor and the timeline. Only the card goes: its receipt and what he chose stay in the world (the engine's own
// records are never touched), and a card still waiting for his choice can't be put away. Kept in this browser, by
// game, so it writes nothing to the save, costs no turn lock and reaches no AI request. Storage can be missing or throw
// (a private window, a preview): then the card simply comes back next time the page loads.
const KEY = "oh-ne-dismissed:";
// The most it keeps for one game: the oldest go first, long after their cards have left the list anyway.
export const DISMISSED_MOST = 300;
const listeners = new Set();
const memory = new Map();

const storageOf = (storage) => {
  if (storage !== undefined) return storage;
  try { return globalThis.localStorage ?? null; } catch { return null; }
};

export const dismissedCards = (campaignId, { storage } = {}) => {
  const id = String(campaignId ?? "").trim();
  if (!id) return new Set();
  if (memory.has(id)) return new Set(memory.get(id));
  let ids = [];
  try {
    const raw = storageOf(storage)?.getItem(KEY + id);
    const parsed = raw ? JSON.parse(raw) : [];
    ids = Array.isArray(parsed) ? parsed.filter((entry) => typeof entry === "string" && entry) : [];
  } catch { ids = []; }
  memory.set(id, ids);
  return new Set(ids);
};

export const dismissCard = (campaignId, occurrenceId, { storage } = {}) => {
  const id = String(campaignId ?? "").trim();
  const card = String(occurrenceId ?? "").trim();
  if (!id || !card) return false;
  const ids = [...dismissedCards(id, { storage })].filter((entry) => entry !== card);
  ids.push(card);
  const kept = ids.slice(-DISMISSED_MOST);
  memory.set(id, kept);
  try { storageOf(storage)?.setItem(KEY + id, JSON.stringify(kept)); } catch { /* kept for this page only */ }
  for (const listener of [...listeners]) listener();
  return true;
};

// Only a settled card can be put away: one waiting for his choice must stay where he can answer it.
export const canDismiss = (card) => Boolean(card) && card.status !== "pending";
export const withoutDismissed = (cards, campaignId, options) => {
  const gone = dismissedCards(campaignId, options);
  return (Array.isArray(cards) ? cards : []).filter((card) => !(canDismiss(card) && gone.has(card.occurrenceId)));
};

export const subscribeDismissed = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
// For tests: forget what this page holds.
export const resetDismissedMemory = () => memory.clear();
