/*! Open Historia — made worlds: who lives in the great swamp, and every number of it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everything one may want to change stands here. Metres, seconds, metres a second. `health` counts as the weapons do (a pistol does 34, a rifle 32); `harm` counts as his suit does: 100 is a whole suit (suit.js).
export const KINDS = Object.freeze({
  /** Flees. */
  walker: { name: "Reedwalker", temper: "flees", health: 120, wide: 0.45, pace: { walk: 1.1, run: 9 }, turns: 2.4,
    /** How near he may come before it runs: when he walks, and when he runs. */ fears: { walking: 14, running: 34 }, hears: 140, /** How long it runs. */ runs: [5, 9], /** In what water it likes to stand. */ water: [0.05, 1.0] },
  /** Hunts. */
  lurker: { name: "Mirelurk", temper: "hunts", health: 170, wide: 0.6, pace: { walk: 1.5, run: 7.4 }, turns: 2.6, harm: 22, /** What its bite does to other animals. */ kills: 65,
    /** From the middle of its trunk to whom it bites. */ reach: 3.1, /** So near it comes: its head is that far ahead of the middle. */ stops: 2.5, /** It opens its jaws this long before it bites: time to get away. */ warns: 0.55, rests: 2.6, /** How long it can run, and how long it has to rest after it. */ breath: [5, 7],
    /** By day it stays in the water and only goes for who is in the water or right beside it. */ day: { sees: 13, runningSees: 20, leaves: 7 }, /** By night it goes on land and sees far. */ night: { sees: 30, runningSees: 48, leaves: 140 },
    /** So much harm at once, or together, and it gives up for a while. */ flinches: 70, hides: 12, /** It smells a dead animal from so far. */ smells: 170, eats: 26, water: [0.35, 1.7] },
  /** Curious. */
  lampkin: { name: "Lampkin", temper: "curious", health: 40, wide: 0.15, pace: { walk: 1.5, run: 6.6 }, turns: 6, sees: 34, /** It keeps so far from whoever walks, and comes so near to whoever stands still. */ keeps: 4.5, nears: 1.5, /** Whoever runs at it frightens it. */ fears: 7, hears: 60, /** Its light goes out when a hunter on the move is so near. */ warned: 34 },
});
/** Who is there by day and by night: [kind, how many groups, how many in each, how far off the nearest and the farthest group is]. */
export const THERE = Object.freeze({ day: [["walker", 3, 6, [45, 170]], ["lurker", 3, 1, [50, 150]], ["lampkin", 2, 3, [14, 90]]], night: [["walker", 3, 6, [60, 180]], ["lurker", 3, 2, [60, 160]], ["lampkin", 2, 3, [12, 60]]] });
/** What a dead animal leaves lies there so long; nobody comes back sooner. */
export const LIES = 120;
