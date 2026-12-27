/*! Open Historia — which galaxy he is looking at © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For as long as the page is open, and by its place in galaxies.js: ours until he says otherwise. Apart from the map, which is only fetched when it is shown,
// so that the page of a star can send him back to the galaxy that star is in.
let which = 0;
export const galaxyShown = () => which;
export const showGalaxy = (index) => { which = index; };
