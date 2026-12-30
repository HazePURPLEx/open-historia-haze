/*! Open Historia — where he left the Political map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "you keep getting zoomed out each time on new diplomacy screen which is annoying" (HazePURPLEx, 2026-12-23; BUGS.md B-62). What the
// map shows and how near, and what he had open on it, for each game: { view: { x, y, k } or null, land, pick, layer }. It is kept on his
// device, as the basemap he picked is, so that a game opens where he left it. Never in a save, and never sent to anybody.
export const LEFT_PREFIX = "map_left:";
export const NOTHING_OPEN = Object.freeze({ land: null, pick: null, layer: "" });

const text = (value) => (typeof value === "string" ? value.slice(0, 200) : "");
const keyOf = (game) => `${LEFT_PREFIX}${text(String(game ?? "")) || "current"}`;
const viewOf = (value) => {
  const { x, y, k } = value && typeof value === "object" ? value : {};
  return [x, y, k].every(Number.isFinite) && k > 0 ? { x, y, k } : null;
};
export const normalizeLeft = (value) => {
  const source = value && typeof value === "object" && !Array.isArray(value) ? value : {}, land = text(source.land) || null;
  return { view: viewOf(source.view), land, pick: (land && text(source.pick)) || null, layer: text(source.layer) };
};

// (Storage that will not be read or written keeps it for this sitting.)
const sitting = new Map();
const storageHere = () => { try { return typeof localStorage === "undefined" ? null : localStorage; } catch { return null; } };
export const readLeft = (game, storage = storageHere()) => {
  const key = keyOf(game);
  if (sitting.has(key)) return sitting.get(key);
  let read = null;
  try { read = JSON.parse(storage?.getItem(key) || "null"); } catch { /* as one never opened */ }
  const left = normalizeLeft(read);
  sitting.set(key, left);
  return left;
};
export const writeLeft = (game, change, storage = storageHere()) => {
  const key = keyOf(game), left = normalizeLeft({ ...readLeft(game, storage), ...change });
  sitting.set(key, left);
  try { storage?.setItem(key, JSON.stringify(left)); } catch { /* for this sitting */ }
  return left;
};
// A game opens on the political map, which draws no streets: left on a street of the Atlas, it would open as one plain sheet of colour. It opens
// there from as high as shows the towns and borders round it.
const PLAIN_K = 2;
export const startOver = (view, streets) => (view && !streets && view.k > PLAIN_K ? { ...view, k: PLAIN_K } : view);
// For the tests: as when the page is loaded again.
export const forgetSitting = () => sitting.clear();
