/*! Open Historia — fetching a place before he goes there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only fetches: nothing is worked out, so nothing stands still while he still flies or reads his map. Whoever makes the place afterwards asks for the same files in the same way, and has them at once out of the browser's own store.
// May be asked for as often as one likes, as soon as he points at a place.
import { fetchPlace } from "../planet/list.js";
import { FOLK } from "../doings/liss/folk.js";

const asked = new Map(), rest = (ms) => new Promise((go) => { setTimeout(go, ms); }), idle = () => (typeof requestIdleCallback === "function" ? new Promise((go) => { requestIdleCallback(go, { timeout: 400 }); }) : rest(16));
const MADE = "space-age/made/", ALWAYS = ["skins.webp"];
const filesOf = (key, say) => [...ALWAYS, ...(key === "capital" || FOLK[key] ? ["crowd-liss.bin"] : []), "boat-riders.bin", ...(say.laid ? [say.laid] : [])];
/** `key`: as made/planet/list.js has them; `base`: where the game's files lie. Settles once all of it is there, and never fails: what didn't come is asked for again by whoever makes the place. */
export const ahead = (key, base = "/") => {
  if (!asked.has(key)) asked.set(key, (async () => {
    // (One after the other, each when the page has nothing else to do: his flight goes on meanwhile.)
    const place = await fetchPlace(key); if (!place) return; const { say } = place.default; await idle(); await import("../doings/CityWalk.jsx"); await idle(); await import("../crowd/crowd.js"); await idle(); await import("../crowd/peoples/liss.js");
    for (const file of filesOf(key, say)) await fetch(`${base}${MADE}${file}`).then((got) => got.blob()).catch(() => null);
  })().catch((error) => { asked.delete(key); console.warn("[travel]", key, error); }));
  return asked.get(key);
};
