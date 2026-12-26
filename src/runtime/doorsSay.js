/*! Open Historia — what the web's doors come to, for the sums that can't ask them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The doors (fourDoors.js) read his household, his places and his votes, which themselves read his companies, his wars and what he has discovered.
// So those sums ask here, and fourDoors.js gives the answers as it loads (standoff.js loads it, with every day that is counted). Imports nothing.
// Without a web: as if nobody were at any door.
const NOBODY = Object.freeze({ partyDraws: 1, knownFaster: 1, startsBigger: 1, knownAbroad: false, friendsLater: 0, quietIn: false, armyCheaper: 0, labOfHers: null, researchFaster: 1, ridesFree: false });
const says = {};
export const doorsSay = (answers) => { Object.assign(says, answers); };
export const doorSays = (what, world, ...about) => (world?.web && says[what] ? says[what](world, ...about) : NOBODY[what]);
