/*! Open Historia — the swamp planet © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Delta Pavonis III: where the eight swamp animals live (lifeWild.js), and wet and mossy all over (Game/Space/world/worldTypes.js). By itself, so that who only draws a ball needs no more.
export const SWAMP = "p:delta-pavonis:3";
/** How thick it grows there, for what draws the ground: `bars`, 0 to 1, as they are, but the swamp is overgrown for as long as anything lives in it. */
export const overgrown = (place, bars) => (place === SWAMP && bars.life > 0.3 ? { ...bars, life: Math.max(bars.life, 0.95) } : bars);
