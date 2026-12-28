/*! Open Historia — the admin side of the rules page, as the game's own server answers for it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The key, the signing and the sending are the server's (server/gameRules.js), and it answers on the computer the key is on. Here is only what the page
// shows: { global, ready, online, admin: { here, open, known, github, lines, draft, unsent } }, and the steps it can ask for.
import { takeGlobalRules } from "./locks.js";

let state = null, asking = null;
const listeners = new Set();
const tell = (next) => { const before = state?.global; state = next; if (next && before !== undefined && next.global !== before) takeGlobalRules(next.global); for (const listener of listeners) listener(); };
export const adminNow = () => state;
export const onAdmin = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };
export const askAdmin = () => (asking ??= fetch("/api/game-rules").then(async (answer) => { if (answer.ok) tell(await answer.json()); }, () => {}).finally(() => { asking = null; }));
export const adminStep = async (step, body = {}) => {
  const answer = await fetch(`/api/game-rules/admin/${step}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }), given = await answer.json().catch(() => ({}));
  // (What was refused may have changed something too: a GitHub pass that has run out is asked for again.)
  if (!answer.ok) { await askAdmin(); throw new Error(given.error || "That didn't work. Try again."); }
  const { spareFile, ...next } = given; tell(next); return { spareFile };
};
export const adminOpen = (now = state) => Boolean(now?.admin?.open);
// The draft of the global rules with one rule more, in other words, or taken out of it (`words` null).
export const draftRule = (id, words) => { const draft = state.admin.draft, rules = { ...draft.rules }; if (words === null) delete rules[id]; else rules[id] = words; return adminStep("draft", { ...draft, rules }); };
export const draftAdded = (id, words) => { const draft = state.admin.draft, had = draft.added.some((one) => one.id === id); return adminStep("draft", { ...draft, added: words === null ? draft.added.filter((one) => one.id !== id) : had ? draft.added.map((one) => (one.id === id ? { id, words } : one)) : [...draft.added, { id, words }] }); };
export const draftAlways = (id, words) => { const draft = state.admin.draft, always = { ...draft.always }; if (words === null) delete always[id]; else always[id] = words; return adminStep("draft", { ...draft, always }); };
