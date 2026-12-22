/*! Open Historia — a local map choice for the active game. AGPL-3.0-or-later. */
import { useSyncExternalStore } from "react";

const listeners = new Set();
const subscribe = fn => { listeners.add(fn); return () => listeners.delete(fn); };
let current = null;
const read = () => current;
function publish(value) {
  current = value;
  for (const fn of listeners) fn();
}

export const useAtlasSession = () => useSyncExternalStore(subscribe, read, read);

export function offerAtlas(gameId) {
  const key = "oh:living-atlas:" + gameId;
  let enabled = false;
  try { enabled = localStorage.getItem(key) === "1"; } catch { /* session only */ }
  const owner = Symbol();
  publish({ gameId, owner, enabled, state: "checking" });
  return () => { if (current?.owner === owner) publish(null); };
}

export function toggleAtlas() {
  if (!current) return;
  const enabled = !current.enabled;
  try { localStorage.setItem("oh:living-atlas:" + current.gameId, enabled ? "1" : "0"); } catch { /* session only */ }
  publish({ ...current, enabled, state: "checking" });
}

export function reportAtlas(owner, state) {
  if (owner === current?.owner && current.enabled && current.state !== state) publish({ ...current, state });
}
