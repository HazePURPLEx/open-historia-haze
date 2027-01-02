/*! Open Historia — his own photo of somebody © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "option to upload a custom photo of npcs? like we can choose near there icon … player can generate there own images using outside AI"
// (HazePURPLEx, 2026-12-25). A photo goes by the person's name and shows wherever their initials would. It is kept by the server beside his games
// (server/makerStore.js, its list "photos"), never in the game's own record, so nothing of it ever goes to the AI.
// A picture he put on somebody's card in the scene maker (page/folk.js, `own`) is theirs too, till there is a photo here; one with no picture says he took it off.
// A real politician's portrait (the list "portraits", SceneMaker/js/page/portrait.js) is their face the same way: the newest of it and a photo is shown.
import React from "react";
import { madeLists } from "./makerKeep.js";

const AGAIN = 30_000;
const fold = (name) => String(name ?? "").normalize("NFKC").replace(/\s+/g, " ").trim().toLowerCase();
const isPicture = (value) => typeof value === "string" && value.startsWith("data:image/");
// Two halves of a hash of the name: the same name is always the same file, whatever letters it is written in.
export const photoId = (name) => { let a = 0x811c9dc5, b = 0x1b873593; for (const letter of fold(name)) { const at = letter.codePointAt(0); a = Math.imul(a ^ at, 0x01000193) >>> 0; b = Math.imul(b ^ at, 0x85ebca6b) >>> 0; } return `n${a.toString(36)}-${b.toString(36)}`; };

// { name folded: picture, or "" where he took it off }, from the three lists. `faces`: how somebody looks as he saved them in the scene maker, head and shoulders (page/folk.js,
// `face`): shown wherever there is neither a photo nor a word that he took it off.
export const photosFrom = (photos, people, portraits = []) => {
  const all = new Map(), faces = new Map();
  for (const one of [...(Array.isArray(people) ? people : [])].sort((a, b) => (a?.at || 0) - (b?.at || 0))) { let what = null; try { what = typeof one?.what === "string" ? JSON.parse(one.what) : one?.what; } catch { continue; } const name = fold(what?.npc || one?.name); if (name && isPicture(what?.own)) all.set(name, what.own); if (name && isPicture(what?.face)) faces.set(name, what.face); }
  const drawn = new Map(); for (const one of Array.isArray(portraits) ? portraits : []) if (fold(one?.name) && isPicture(one.picture)) { drawn.set(fold(one.name), one.at || 0); all.set(fold(one.name), one.picture); }
  const cards = new Set(all.keys());
  for (const one of Array.isArray(photos) ? photos : []) if (fold(one?.name) && (one.at || 0) >= (drawn.get(fold(one.name)) ?? 0)) all.set(fold(one.name), isPicture(one.picture) ? one.picture : "");
  return { all, cards, faces };
};

let known = photosFrom([], []), read = 0, reading = false;
const watching = new Set();
const LISTS = ["photos", "people", "portraits"];
const again = () => { known = photosFrom(...LISTS.map((list) => madeLists.now(list))); for (const tell of [...watching]) tell(); };
// Read once, when the first face is shown; where they can't be, tried again later and never for every face.
const readThem = () => {
  if (reading || (read && Date.now() - read < AGAIN) || LISTS.every((list) => madeLists.now(list))) return;
  reading = true; read = Date.now(); void Promise.allSettled(LISTS.map((list) => madeLists.load(list))).then(() => { reading = false; });
};
let listening = false;
const watch = (tell) => {
  if (!listening) { listening = true; for (const list of LISTS) madeLists.listen(list, again); if (LISTS.some((list) => madeLists.now(list))) again(); }
  watching.add(tell); readThem(); return () => { watching.delete(tell); };
};
export const faceIn = ({ all, faces }, name) => all.get(fold(name)) ?? faces.get(fold(name)) ?? "";
const photoNow = (name) => faceIn(known, name);
// The same outside a component, for a canvas (Game/PoliticalMap/alive): `watchPhotos` tells when one has changed.
export const photoOf = photoNow, ownFaceOf = (name) => photoNow(name) || known.faces.get(fold(name)) || "", watchPhotos = (tell) => watch(tell);
export const usePhoto = (name) => React.useSyncExternalStore(watch, () => photoNow(name), () => "");
// Himself, on his own page: a photo of his if there is one, else how he saved himself in the scene maker, else "" (and his letters are shown).
export const useOwnFace = (name) => React.useSyncExternalStore(watch, () => photoNow(name) || known.faces.get(fold(name)) || "", () => "");

export const keepPhoto = (name, picture) => madeLists.keep("photos", photoId(name), { name: String(name).replace(/\s+/g, " ").trim().slice(0, 80), at: Date.now(), picture, what: "{}" });
export const dropPhoto = (name) => (known.cards.has(fold(name)) || known.faces.has(fold(name)) ? keepPhoto(name, "") : madeLists.drop("photos", photoId(name)));
// For the scene maker's cards: null where there is none, "" where he took it off.
export const photosForMaker = Object.freeze({ of: (name) => known.all.get(fold(name)) ?? null, keep: keepPhoto });
// The portrait he has drawn of somebody, as the scene maker keeps it ({ who, shape, look }), or null; and one to keep, with the picture of it.
export const portraitIn = (portraits, name) => { const one = (Array.isArray(portraits) ? portraits : []).find((each) => fold(each?.name) === fold(name)); try { return one ? JSON.parse(one.what) : null; } catch { return null; } };
// All of them, for the scene maker to have in a scene: { name, picture, what }.
export const portraitsDrawn = async () => (await madeLists.load("portraits").catch(() => [])).flatMap((one) => { const what = portraitIn([one], one?.name); return what ? [{ name: one.name, picture: isPicture(one.picture) ? one.picture : "", what }] : []; });
export const keepPortrait = (name, picture, what) => madeLists.keep("portraits", photoId(name), { name: String(name).replace(/\s+/g, " ").trim().slice(0, 80), at: Date.now(), picture, what: JSON.stringify(what) });
