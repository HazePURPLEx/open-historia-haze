/*! Open Historia — made worlds: the shield a high person wears © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. It takes all harm until it is used up, no more than so much of one hit, and mends itself once nothing has hit it for a while; also after it was broken.
/** `holds`, `hit`: the most one hit takes of it; `rests`: seconds without a hit until it mends; `mends`: so much a second (runtime/space/age/crimes.js cityRules). */
export const createShield = ({ holds, hit, rests, mends }) => {
  const me = { left: holds, holds, since: Infinity, /** What one hit does: gives what goes through to whoever wears it. */
    hit(harm) { me.since = 0; if (me.left <= 0) return harm; me.left = Math.max(0, me.left - Math.min(harm, hit)); return 0; },
    step(dt) { me.since += dt; if (me.since > rests && me.left < holds) me.left = Math.min(holds, me.left + mends * dt); } };
  return me;
};
