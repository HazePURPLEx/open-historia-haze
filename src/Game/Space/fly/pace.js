/*! Open Historia — how fast a ship goes that flies by itself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He only looks on as his ship brings itself into a harbour, or as the light rushes by. That takes as long as it takes, however few pictures a slow computer draws of it: otherwise seconds
// become minutes. One picture that comes late among quick ones doesn't make it jump: only where the one before it was late too does it go by the clock.
const STEP = 0.05;
/** Gives `pace(real)`, once for every picture: how many seconds the ship goes on, where `real` have gone by since the last. */
export const createPace = () => { let had = 0; return (real) => { const by = Math.max(0, real), most = Math.max(STEP, had); had = by; return Math.min(by, most); }; };

/** Does `step(by)` till `all` has gone by, in steps of `most` at the longest, once at least. */
export const inShort = (all, most, step) => { let left = Math.max(0, all); do { const by = Math.min(most, left); step(by); left -= by; } while (left > 1e-6); };

// Whoever walks, walks by the clock as well: on a computer that draws ten pictures a second he would else go at half his pace. It is done in the same short steps as on a quick one, so
// nobody goes through a wall. Where a picture takes longer than half a second he goes half a second on, or one short press of a key would carry him through the whole street.
const MOST = 0.5;
/** Does `step(dt)` as often as `seconds` ask for, once at least. */
export const inSteps = (seconds, step) => inShort(Math.min(MOST, Math.max(0, seconds)), STEP, step);
