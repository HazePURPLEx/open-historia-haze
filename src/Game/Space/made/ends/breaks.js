/*! Open Historia — how a world ends: it breaks apart © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The game's own blast (fly/blast.js), the one a Sunderer ends in, seen from the ground of another world. Cracks run over it from where it was hit, it bursts, and its pieces drift apart for minutes and stay.
// Another way for a world to end is another file like this one, and a line in index.js ENDS.
import { createBlast, WHEN } from "../../fly/blast.js";

/** The settings: how many times faster than from a ship the cracks run, how long the burst goes at full speed (seconds) and how slowly its pieces drift from then on. */
const CRACKS = 1.75, FAST = 5, DRIFTS = 0.42;
/** How bright all of it is among the light of the ground, and whether stars fall after it. */
export const LOOK = Object.freeze({ gain: 1.5, falls: true });
/** What each end gives: { group, begin(): it was hit, after(): how it is long afterwards, whole(): as if nothing had happened, set({ eye, sun, dt, seconds }): once a picture, told: { light: how much it shines on the land, colour, shake, left: how much of the world is still whole, bursts: only in the picture in which it goes }, dispose }.
    `r`: half across; `from`: the way from it to whoever shoots; `pictures`: { heights, clouds, skin } of it; `calm`: Reduce motion. Its middle is at 0 of the group's place. */
export const createBreaks = ({ r, from, pictures, calm }) => {
  const blast = createBlast({ world: { look: { bars: { air: 0, water: 0 } } }, pictures, r, from, aside: [0, 1, 0], calm, own: true, whole: true }), told = { light: 0, colour: [1, 0.86, 0.66], shake: 0, left: 1, bursts: false }; let gone = false;
  return {
    group: blast.group, told, begin() { gone = false; blast.begin(WHEN.fires); }, after() { gone = true; blast.begin(WHEN.bursts + WHEN.over); }, whole() { gone = false; blast.wait(); },
    set({ eye, sun, dt, seconds }) {
      const b = blast.told.seconds - WHEN.bursts, speed = b < 0 ? CRACKS : b < FAST ? 1 : Math.max(DRIFTS, 1 - (b - FAST) * 0.12), is = blast.set({ eye, sun, dt: dt * speed, seconds }), fire = is.gone ? Math.min(1, Math.max(0, is.seconds - WHEN.bursts) / 9) : 0;
      told.bursts = is.gone && !gone; gone = is.gone; told.light = is.light * (is.gone ? 1 : 0.35); told.colour[1] = 0.86 - 0.34 * fire; told.colour[2] = 0.66 - 0.46 * fire; told.shake = is.shake; told.left = is.gone ? 0 : 1 - is.crack; return told;
    },
    dispose: () => blast.dispose(),
  };
};
