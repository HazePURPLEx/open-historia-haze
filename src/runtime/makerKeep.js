/*! Open Historia — the scene maker's things, as the game reaches them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What he makes is kept by the server beside his games (server/makerStore.js). `makerReach` is what the maker keeps its scenes and people by
// (src/SceneMaker/js/page/keep.js: collection().onSnapshot, doc().set and .delete); `useMade` is the same list for the game's own screens.
// Where the server has no such thing (an older one, or a page alone) both say so, and the maker keeps to the browser.
import React from "react";
import { getLibraryState, subscribeToLibraryState } from "./library.js";
import { keptThen, peopleThen } from "./madeThen.js";
import { saveBlobToDisk } from "./saveFile.js";

const listeners = new Map(), all = new Map(), said = new Map(); let choosing = false;
// His people are shown as the game he is in finds them (madeThen.js): where a later game was begun under the same name, each keeps its own man. Not while he chooses who he is in a new one: that is no game yet.
const began = () => (choosing ? 0 : Date.parse(getLibraryState().activeGame?.createdAt || "") || 0); let asOf = began();
const sees = (list) => { if (all.has(list)) said.set(list, list === "people" ? peopleThen(all.get(list), began()) : all.get(list)); };
const tell = (list) => { for (const listener of [...(listeners.get(list) || [])]) listener(said.get(list) || []); };
const anew = () => { const at = began(); if (at === asOf) return; asOf = at; const was = said.get("people"); sees("people"); if (said.get("people") !== was) tell("people"); };
subscribeToLibraryState(anew);
const load = async (list) => { const response = await fetch(`/api/maker/${list}`); if (!response.ok) throw new Error(`The maker's ${list} could not be read.`); const { kept } = await response.json(); all.set(list, Array.isArray(kept) ? kept : []); sees(list); tell(list); return said.get(list); };
const listen = (list, listener) => { if (!listeners.has(list)) listeners.set(list, new Set()); listeners.get(list).add(listener); return () => listeners.get(list)?.delete(listener); };
const send = async (method, path, value) => { const [list, id] = path.split("/"), body = value && list === "people" ? keptThen(all.get(list), began(), id, value) : value, response = await fetch(`/api/maker/${list}/${encodeURIComponent(id)}`, { method, ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}) }); if (!response.ok) throw new Error((await response.json().catch(() => null))?.error || "It could not be kept."); await load(list); };

const store = Object.freeze({
  collection: (list) => ({ onSnapshot(listener, failed) { const give = (kept) => listener({ metadata: { fromCache: false }, docs: kept.map(({ id, ...rest }) => ({ id, data: () => rest })) }), stop = listen(list, give); load(list).catch((error) => failed?.(error)); return stop; } }),
  doc: (path) => ({ set: (value) => send("PUT", path, value), delete: () => send("DELETE", path) }),
});
// (`downloads`: a file of his own, by the game's one door for them.)
const files = Object.freeze({ save: ({ filename, data }) => saveBlobToDisk(new Blob([data], { type: "application/json" }), filename) });
export const makerReach = async (name = "db") => { if (name === "downloads") return files; try { return (await fetch("/api/maker/scenes")).ok ? store : null; } catch { return null; } };
// The same lists for whatever isn't a screen (personPhotos.js).
/** While he chooses who he is in a new game (GameUI/choose/ChooseYou.jsx): the people as they are kept. It gives what ends that. */
export const whileChoosing = () => { choosing = true; anew(); return () => { choosing = false; anew(); }; };
export const madeLists = Object.freeze({ now: (list) => said.get(list) || null, load, listen, keep: (list, id, value) => send("PUT", `${list}/${id}`, value), drop: (list, id) => send("DELETE", `${list}/${id}`) });
// [{ id, name, at, picture, what }] of "scenes" or "people"; empty until they are read, and where they can't be.
export const useMade = (list) => {
  const [kept, setKept] = React.useState(() => said.get(list) || []);
  React.useEffect(() => { const stop = listen(list, setKept); load(list).catch(() => {}); return stop; }, [list]);
  return kept;
};
