/*! Open Historia — how fast a ship goes that flies by itself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He only looks on as his ship brings itself into a harbour, or as the light rushes by. That takes as long as it takes, however few pictures a slow computer draws of it: otherwise seconds
// become minutes. One picture that comes late among quick ones doesn't make it jump: only where the one before it was late too does it go by the clock.
const STEP = 0.05;
/** Gives `pace(real)`, once for every picture: how many seconds the ship goes on, where `real` have gone by since the last. */
export const createPace = () => { let had = 0; return (real) => { const by = Math.max(0, real), most = Math.max(STEP, had); had = by; return Math.min(by, most); }; };
