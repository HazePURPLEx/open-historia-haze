/*! Open Historia — the time a slow computer still owes the way to a place © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map moves by at most one short step for a picture, so that one slow picture is no jump. On a computer whose pictures all come slowly, the way to a world took a minute like that, and its card waited till the end of it.
/** The longest step of a picture, in ms. */
export const STEP = 60;
const DRAGS = 120, MANY = 3, MOST = 3000;
/** Told of the time since the last picture, gives how much of it is still owed to the way: nothing, unless the last few pictures were all slow. */
export const createOwed = () => { let slow = 0; return (real) => { slow = real > DRAGS ? slow + 1 : 0; return slow >= MANY ? Math.min(MOST, real) - STEP : 0; }; };
