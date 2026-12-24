/*! Open Historia — the search for somebody new, wherever he goes meanwhile © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One request a press (AI/gameplay.js findSomebodyNew), and one at a time: it goes on while he is on another page or the window is shut, and
// nothing he is doing makes way for its answer. { looking, said }: `said`, what went wrong, till he presses again.
import { useSyncExternalStore } from "react";
import { findSomebodyNew } from "../../AI/gameplayLazy.js";

let state = Object.freeze({ looking: false, said: "" });
const listeners = new Set();
const set = (next) => { state = Object.freeze(next); for (const listener of [...listeners]) listener(); };
const listen = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };
export const useFinding = () => useSyncExternalStore(listen, () => state, () => state);
// { name, made } of whoever was found, or null.
export const lookForSomebody = async (words) => {
  if (state.looking) return null;
  set({ looking: true, said: "" });
  try {
    const found = await findSomebodyNew({ words });
    set({ looking: false, said: found.name ? "" : "Nobody came back. Try again, or ask for somebody else." });
    return found.name ? found : null;
  } catch (caught) { set({ looking: false, said: String(caught?.message || caught).replace(/^AI task "\w+" failed: /, "") }); return null; }
};
export const sayOfFinding = (said) => set({ ...state, said });
