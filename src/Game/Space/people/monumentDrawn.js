/*! Open Historia — the pictures of the monuments of his legend © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Drawn one after another by monument.js, out of sight, in front of a city of his; the 3D is given back as soon as none is waiting. The last ones are kept in this browser, never in the
// save. Where it can't run there is no picture, and what stands there is said in words.
import React from "react";
import { newcomer } from "../../../SceneMaker/js/people/newcomer.js";

const KEPT = "oh-space-monuments", MOST = 14, WIDE = 480, HIGH = 600, CITY = `${import.meta.env?.BASE_URL || "/"}space-age/map-ground.webp`;
const read = () => { try { const all = JSON.parse(localStorage.getItem(KEPT) || "[]"); return Array.isArray(all) ? all.filter((one) => one?.key && one?.url) : []; } catch { return []; } };
const drawn = new Map(), waiting = new Map(), listeners = new Set(); let begun = false, working = false;
const keep = (key, url) => { drawn.set(key, url); for (let most = MOST; most > 0; most = Math.floor(most / 2)) { try { localStorage.setItem(KEPT, JSON.stringify([{ key, url }, ...read().filter((one) => one.key !== key)].slice(0, most))); return; } catch { /* no room: fewer of them */ } } };
const tell = () => { for (const each of [...listeners]) each(); };
// (The city is on Mars: anywhere else its colours are taken out of it.)
const behind = async (red) => {
  const city = new Image(); city.src = CITY; await city.decode(); const canvas = document.createElement("canvas"), pen = canvas.getContext("2d"); canvas.width = WIDE; canvas.height = HIGH;
  pen.filter = `blur(7px) brightness(.78)${red ? "" : " grayscale(.82)"}`; pen.drawImage(city, 330, 60, 880, 520, -120, -10, 720, 425); return canvas;
};
const work = async () => {
  if (working) return; working = true; let studio = null;
  try {
    while (waiting.size) {
      studio ??= (await import("./monument.js")).createMonuments({ wide: WIDE, high: HIGH }); const [key, one] = waiting.entries().next().value;
      const people = one.people.map(({ who, name, age, from, shape, look }) => ({ who, ...(look ? { shape, look } : newcomer(who, name, { age, from })) })), url = await studio.take({ ...one, people, behind: await behind(one.red) }); waiting.delete(key); if (url.length > 1000) keep(key, url); else drawn.set(key, ""); tell();
    }
  } catch (error) { console.warn("The monuments can't be drawn here.", error); for (const key of waiting.keys()) drawn.set(key, ""); waiting.clear(); tell(); }
  finally { studio?.dispose(); working = false; }
};
/** The picture of a monument: its address, "" where there can be none, null while it is being drawn. `one`: { kind, lines, people, red }, as monument.js has them; null for none. */
export const useMonument = (one) => {
  const key = one ? JSON.stringify([one.kind, one.lines, one.people, one.red]) : "", [, again] = React.useReducer((n) => n + 1, 0);
  if (!begun) { begun = true; for (const row of read()) drawn.set(row.key, row.url); }
  React.useEffect(() => {
    if (!key || drawn.has(key)) return undefined;
    // (Only the last he looked at is wanted: as he goes through the six, those he has gone past are let go.)
    listeners.add(again); waiting.set(key, one); void work(); return () => { listeners.delete(again); if (waiting.size > 1 || !working) waiting.delete(key); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` is all of it, in short
  }, [key]);
  return key ? (drawn.has(key) ? drawn.get(key) : null) : "";
};
