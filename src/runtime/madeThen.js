/*! Open Historia — which of his people a game shows, where a later game was begun under the same name © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Editor's people are one list for all his games, and a game finds the player in it by his name. When a new game begins under a name that an earlier one has, the earlier man's card is put aside
// (runtime/chooseYou.js keptFor) with two marks in its `what`: `was`, the name he had, and `until`, when that new game began. A game begun before then still finds him by his name, and not the newer man. Pure.
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const read = (one) => { try { const what = typeof one?.what === "string" ? JSON.parse(one.what) : one?.what; return what && typeof what === "object" ? what : null; } catch { return null; } };
const aside = (what) => Boolean(fold(what?.was)) && Number(what.until) > 0;
const put = (one, name, what) => ({ ...one, name, what: JSON.stringify(what) });

/** The list as the game begun at `began` (milliseconds) finds it; the same list where nothing in it is meant otherwise. 0: no game, the list as it is kept. */
export const peopleThen = (list, began) => {
  if (!Array.isArray(list) || !(began > 0)) return list;
  const his = new Map(), whats = list.map(read);
  whats.forEach((what, n) => { if (!aside(what) || !(what.until > began)) return; const key = `${what.who} ${fold(what.was)}`, had = his.get(key); if (had === undefined || what.until < whats[had].until) his.set(key, n); });
  if (!his.size) return list;
  return list.map((one, n) => {
    const what = whats[n]; if (!what) return one;
    if (aside(what)) return his.get(`${what.who} ${fold(what.was)}`) === n ? put(one, what.was, { ...what, name: what.was, npc: what.was }) : one;
    return fold(what.npc) && his.has(`${what.who} ${fold(what.npc)}`) ? put(one, `${String(one.name || what.npc).slice(0, 50)}, later`, { ...what, npc: "" }) : one;
  });
};

/** What is written down when that game keeps one of them: `value` as it gives it, with the name and the marks the card has in the list as it is kept. */
export const keptThen = (list, began, id, value) => {
  const shown = peopleThen(list, began); if (shown === list) return value;
  const n = list.findIndex((one) => one.id === id), what = read(value); if (n < 0 || shown[n] === list[n] || !what) return value;
  const kept = read(list[n]); return put(value, list[n].name, { ...what, name: kept.name, npc: kept.npc, ...(aside(kept) ? { was: kept.was, until: kept.until } : {}) });
};
