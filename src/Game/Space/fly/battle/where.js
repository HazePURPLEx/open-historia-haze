/*! Open Historia — where a battle lies, at the world it is fought at © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// High over the ground, so that a whole fleet has room and nobody has to steer round the world: the first side with the Sun behind it, the other before the giant or the edge of the world.
// EDGE: how far under the middle of the picture that edge lies, where no giant fills the sky. From this high it would be out of sight, so the whole battle leans toward it. (Straight ahead still passes over that edge: nobody is led into the ground.)
const HIGH = 600, EDGE = 0.17;
/** `place`: as places.js gives it. Gives the same with `battle`: { at, up, ahead }, for battle.js and scene.js. */
export const withBattle = (place, high = HIGH) => {
  const { at, ahead } = place.begin, far = Math.hypot(...at), over = at.map((v) => v / far), along = ahead.reduce((sum, v, n) => sum + v * over[n], 0), flat = ahead.map((v, n) => v - over[n] * along), long = Math.hypot(...flat), fore = flat.map((v) => v / long), r = place.balls[0].r;
  const lean = place.giant ? 0 : Math.max(0, Math.acos(r / (r + high)) - EDGE), c = Math.cos(lean), s = Math.sin(lean);
  return { ...place, battle: { at: over.map((v) => v * (r + high)), up: over.map((v, n) => v * c + fore[n] * s), ahead: fore.map((v, n) => v * c - over[n] * s) } };
};
