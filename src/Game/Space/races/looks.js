/*! Open Historia — how somebody of another people looks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One line for each kind of body there is, fetched only when somebody of it is about to be seen. Whose people has which kind is runtime/space/age/races.js.
const SKINS = Object.freeze(["#ffffff", "#e8c9a4", "#b9c39a", "#d79a78", "#a89a8c", "#f2ddb8", "#c4b27c"]);
const BODIES = Object.freeze({
  liss: async ({ drawn, name, nth }) => { const { dressAsLiss, lissLook } = await import("./liss.js"), it = lissLook(drawn, name, nth); return { shape: it.shape, look: it.look, dress: (person) => dressAsLiss(person, it) }; },
  hurn: async ({ drawn, name, nth }, base) => { const [{ foundBody }, { hurnLook }] = await Promise.all([import("./found.js"), import("./hurn.js")]), { key, how } = hurnLook(drawn, name, nth); return { found: () => foundBody(key, base, how) }; },
  // (The police, Jiro Ash and the guard robots: `body` on their row says which file, onDuty.js.)
  // (`nth`: many of a street have one body, so each has their own height and a skin a little lighter, redder or greener.)
  found: async ({ body, name, lit, nth, skins = SKINS, tall = 1 }, base) => { const { foundBody } = await import("./found.js"), many = nth !== undefined; return { found: () => foundBody(body, base, { own: true, lit, fire: 1.6, seconds: (name.length * 1.7 + (nth || 0) * 0.9) % 6, ...(many ? { tall: tall * (0.94 + ((nth * 5) % 7) * 0.02), tint: skins[nth % skins.length] } : {}) }) }; },
  ilvane: async (_, base) => { const { dressAsIlvane, ILVANE } = await import("./ilvane.js"), ways = {}; return { shape: ILVANE.shape, look: ILVANE.look, ways, dress: async (person) => { Object.assign(ways, await dressAsIlvane(person, base)); } }; },
});
/** `row`: { drawn, name, nth }; `base`: where the game's files are. { shape, look, dress, ways } or { found }: what arms/people.js `looks` gives, and what else can be done with them once they stand there. */
export const lookOfRace = (kind, row, base) => BODIES[kind](row, base);
