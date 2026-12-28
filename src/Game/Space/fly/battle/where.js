/*! Open Historia — where a battle lies, at the world it is fought at © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// High over the ground, so that a whole fleet has room and nobody has to steer round the world: the first side with the Sun behind it, the other before the giant or the edge of the world.
const HIGH = 780;
/** `place`: as places.js gives it. Gives the same with `battle`: { at, up, ahead }, for battle.js and scene.js. */
export const withBattle = (place, high = HIGH) => { const { at, ahead } = place.begin, far = Math.hypot(...at), up = at.map((v) => v / far), along = ahead.reduce((sum, v, n) => sum + v * up[n], 0), fore = ahead.map((v, n) => v - up[n] * along), long = Math.hypot(...fore); return { ...place, battle: { at: up.map((v) => v * (place.balls[0].r + high)), up, ahead: fore.map((v) => v / long) } }; };
