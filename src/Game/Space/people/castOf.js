/*! Open Historia — the scene maker's people somewhere in Space, and letting go of them again © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Whoever is made of them shares their pictures: skins, heads, hair and clothes, 200 MB and more on the graphics card. Letting go of everybody one by one leaves those until the browser cleans up at some time, so whoever fetched them gives them back here.
import { loadPeople } from "../../../SceneMaker/js/people/people.js";

/** `base`: where the scene maker's files are. `open()`: them, fetched once, and again if that failed. `dispose()`: they and everybody made of them are let go of, also if they are only on their way. */
export const createCast = (base, load = loadPeople) => {
  let coming = null; const open = () => { if (!coming) { const now = coming = load({ base, light: false }); now.catch(() => { if (coming === now) coming = null; }); } return coming; };
  return { open, dispose() { const had = coming; coming = null; had?.then((cast) => cast.dispose(), () => {}); } };
};
/** One for several who draw people in the same place: each asks `joins()` for theirs, and what they share is let go of with the last of them. */
export const createSharedCast = (base, load = loadPeople) => {
  const cast = createCast(base, load); let many = 0;
  return { open: cast.open, joins() { let on = true; many += 1; return { open: cast.open, dispose() { if (!on) return; on = false; many -= 1; if (!many) cast.dispose(); } }; } };
};
