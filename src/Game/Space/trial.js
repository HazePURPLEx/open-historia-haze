/*! Open Historia — what of the space age is opened by an address of its own, to be tried © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `?spaceTrial=galaxy` after the game's address: the galaxy as a map mode (docs/integration/space-age/build.md, 16), before anything in the game
// leads there. Read once, as the page opens: the address may lose it while he plays, and the map he is on must not go with it.
export const trialIn = (search = "") => new URLSearchParams(search).get("spaceTrial") || "";
const asked = trialIn(globalThis.window?.location?.search);
export const spaceTrial = (name) => asked === name;
