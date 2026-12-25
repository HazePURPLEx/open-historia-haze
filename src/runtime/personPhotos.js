/*! Open Historia — his own photo of somebody © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "option to upload a custom photo of npcs? like we can choose near there icon … player can generate there own images using outside AI"
// (HazePURPLEx, 2026-12-25). A photo goes by the person's name and shows wherever their initials would. It is kept by the server beside his games
// (server/makerStore.js, its list "photos"), never in the game's own record, so nothing of it ever goes to the AI.
// A picture he put on somebody's card in the scene maker (page/folk.js, `own`) is theirs too, till there is a photo here; one with no picture says he took it off.
import React from "react";
import { madeLists } from "./makerKeep.js";

const AGAIN = 30_000;
const fold = (name) => String(name ?? "").normalize("NFKC").replace(/\s+/g, " ").trim().toLowerCase();
const isPicture = (value) => typeof value === "string" && value.startsWith("data:image/");
// Two halves of a hash of the name: the same name is always the same file, whatever letters it is written in.
export const photoId = (name) => { let a = 0x811c9dc5, b = 0x1b873593; for (const letter of fold(name)) { const at = letter.codePointAt(0); a = Math.imul(a ^ at, 0x01000193) >>> 0; b = Math.imul(b ^ at, 0x85ebca6b) >>> 0; } return `n${a.toString(36)}-${b.toString(36)}`; };

// { name folded: picture, or "" where he took it off }, from the two lists.
export const photosFrom = (photos, people) => {
  const all = new Map();
  for (const one of [...(Array.isArray(people) ? people : [])].sort((a, b) => (a?.at || 0) - (b?.at || 0))) { let what = null; try { what = typeof one?.what === "string" ? JSON.parse(one.what) : one?.what; } catch { continue; } const name = fold(what?.npc || one?.name); if (name && isPicture(what?.own)) all.set(name, what.own); }
  const cards = new Set(all.keys());
  for (const one of Array.isArray(photos) ? photos : []) if (fold(one?.name)) all.set(fold(one.name), isPicture(one.picture) ? one.picture : "");
  return { all, cards };
};

let known = photosFrom([], []), read = 0, reading = false;
const watching = new Set();
const again = () => { known = photosFrom(madeLists.now("photos"), madeLists.now("people")); for (const tell of [...watching]) tell(); };
// Read once, when the first face is shown; where they can't be, tried again later and never for every face.
const readThem = () => {
  if (reading || (read && Date.now() - read < AGAIN) || (madeLists.now("photos") && madeLists.now("people"))) return;
  reading = true; read = Date.now(); void Promise.allSettled(["photos", "people"].map((list) => madeLists.load(list))).then(() => { reading = false; });
};
let listening = false;
const watch = (tell) => {
  if (!listening) { listening = true; madeLists.listen("photos", again); madeLists.listen("people", again); if (madeLists.now("people")) again(); }
  watching.add(tell); readThem(); return () => { watching.delete(tell); };
};
const photoNow = (name) => known.all.get(fold(name)) || "";
export const usePhoto = (name) => React.useSyncExternalStore(watch, () => photoNow(name), () => "");

export const keepPhoto = (name, picture) => madeLists.keep("photos", photoId(name), { name: String(name).replace(/\s+/g, " ").trim().slice(0, 80), at: Date.now(), picture, what: "{}" });
export const dropPhoto = (name) => (known.cards.has(fold(name)) ? keepPhoto(name, "") : madeLists.drop("photos", photoId(name)));
// For the scene maker's cards: null where there is none, "" where he took it off.
export const photosForMaker = Object.freeze({ of: (name) => known.all.get(fold(name)) ?? null, keep: keepPhoto });
