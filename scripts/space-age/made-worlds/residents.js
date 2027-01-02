/*! Open Historia — trial of the made worlds: the game's own people, for a place in one © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. As the game itself puts them there (made/join/peopleIn.js). `dressed(row)`: another look for some of them.
export const residents = (it, base = "/", dressed = null) => async () => (await import("../../../src/Game/Space/made/join/peopleIn.js")).peopleIn(it, { base, assets: `${base}scene-maker/assets/`, dressed });
