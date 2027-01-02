/*! Open Historia — made worlds, boarding: a ship glides to another's hull and holds there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For any two ships of a battle, whoever flies them. It knows no page, key or rule: who may dock, and when, is for whoever asks.

/** How far `you` are from the hull of `target`, in the battle's own lengths: 0 once within it. */
export const hullAway = (you, target) => { const at = you.at.clone().sub(target.at).applyQuaternion(target.turn.clone().invert()), half = target.k.half; return Math.hypot(...["x", "y", "z"].map((way, n) => Math.max(0, Math.abs(at[way]) - half[n]))); };
/** Takes the ship one flies in `state` (a battle) to the hull of `target` in `seconds`. `step(dt)`, once a picture and before the battle's own step, says how far it is, from 0 to 1. Meanwhile neither ship drifts or falls, and nobody shoots. */
export const docksAt = (state, target, seconds = 4.5) => {
  const { you, flight } = state, half = target.k.half, rest = you.at.clone().sub(target.at).applyQuaternion(target.turn.clone().invert()), off = rest.clone(); for (const [n, way] of ["x", "y", "z"].entries()) rest[way] = Math.max(-half[n], Math.min(half[n], rest[way]));
  off.sub(rest); rest.add(off.setLength(Math.min(off.length(), Math.max(...you.k.half)))).applyQuaternion(target.turn).add(target.at); const from = you.at.clone(), leans = flight.turn.clone(), holds = [you, target].map((ship) => [ship, ship.hull]), at = target.at.clone(), turn = target.turn.clone(); let t = 0;
  return { step(dt) {
    t = Math.min(1, t + dt / seconds); const k = t * t * (3 - 2 * t); you.at.lerpVectors(from, rest, k); flight.turn.slerpQuaternions(leans, turn, k); flight.way.set(0, 0, 0); target.at.copy(at); target.turn.copy(turn); target.speed = 0; target.way.set(0, 0, 0);
    for (const [ship, hull] of holds) ship.hull = hull; for (const ship of state.ships) for (const gun of ship.guns || []) for (let n = 0; n < gun.cool.length; n += 1) gun.cool[n] = Math.max(gun.cool[n], 1); return t;
  } };
};
