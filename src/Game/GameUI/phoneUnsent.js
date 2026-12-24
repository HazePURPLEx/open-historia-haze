/*! Open Historia — what he has typed on his phone and not sent © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// By whom it is for, a person's name or a group's id, so that a look at somebody's page, or at another conversation, and Back finds his words as he
// left them. Only while the game is open: nothing of it is saved or sent, and another game has none of it.
const kept = new Map();
const NONE = Object.freeze({ text: "", fromDraft: "" });
const key = (who) => String(who ?? "").trim().toLowerCase();
export const unsentTo = (who) => kept.get(key(who)) || NONE;
export const keepUnsent = (who, text, fromDraft = "") => { if (String(text ?? "").trim()) kept.set(key(who), { text: String(text), fromDraft }); else kept.delete(key(who)); };
// Words written for him (the Advisor's draft, a story to share): his own stand first, where he has typed some already.
export const addUnsent = (who, text, fromDraft = "") => {
  const his = unsentTo(who), words = String(text ?? "").trim();
  if (!words || his.text.includes(words)) return;
  keepUnsent(who, his.text.trim() ? `${his.text.trim()}\n${words}` : words, fromDraft || his.fromDraft);
};
export const forgetUnsent = () => kept.clear();
try { globalThis.window?.addEventListener?.("oh:active-game-changed", forgetUnsent); } catch { /* no window: tests */ }
