/*! Open Historia — who is answering a text of his just now © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// By a person's name for a text or a gift, `group:` and its id for a group chat, `rostra:` and a name for a private message there.
// Only while the page is open: a text still marked as waiting for its answer (runtime/rostraPeople.js `waits`) with nobody here is one whose answer was
// cut off, and is offered again (phoneMessages.jsx).
import { useSyncExternalStore } from "react";

const fold = (who) => String(who ?? "").trim().toLowerCase();
const now = new Map(), listeners = new Set();
const moved = (who, by) => { const key = fold(who), left = (now.get(key) || 0) + by; if (left > 0) now.set(key, left); else now.delete(key); for (const tell of listeners) tell(); };
export const isAnswering = (who) => now.has(fold(who));
export const whileAnswering = async (who, ask) => { moved(who, 1); try { return await ask(); } finally { moved(who, -1); } };
const subscribe = (tell) => { listeners.add(tell); return () => listeners.delete(tell); };
export const useAnswering = (who) => useSyncExternalStore(subscribe, () => isAnswering(who));
