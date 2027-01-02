/*! Open Historia — made worlds: who lives in the great swamp, and every number of it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everything one may want to change stands here. Metres, seconds, metres a second. `health` counts as the weapons do (a pistol does 34, a rifle 32); `harm` counts as his suit does: 100 is a whole suit (suit.js).
export const KINDS = Object.freeze({
  /** Flees. */
  walker: { name: "Reedwalker", temper: "flees", health: 120, wide: 0.45, pace: { walk: 1.1, run: 9, /** With him on its back, slow and fast. */ ridden: [5, 11] }, turns: 2.4,
    /** How near he may come before it runs: when he walks, and when he runs. */ fears: { walking: 8.5, running: 34 }, hears: 140, /** How long it runs. */ runs: [5, 9], /** So near it comes to be fed, and so deep it goes with him. */ nears: 2.7, wades: 1.5, rides: true, /** In what water it likes to stand. */ water: [0.05, 1.0] },
  /** Hunts. */
  lurker: { name: "Mirelurk", temper: "hunts", health: 170, wide: 0.6, pace: { walk: 1.5, run: 7.4 }, turns: 2.6, harm: 22, /** What its bite does to other animals. */ kills: 65,
    /** From the middle of its trunk to whom it bites. */ reach: 3.1, /** So near it comes: its head is that far ahead of the middle. */ stops: 2.5, /** It opens its jaws this long before it bites: time to get away. */ warns: 0.55, rests: 2.6, /** How long it can run, and how long it has to rest after it. */ breath: [5, 7],
    /** By day it stays in the water and only goes for who is in the water or right beside it. */ day: { sees: 13, runningSees: 20, leaves: 7 }, /** By night it goes on land and sees far. */ night: { sees: 30, runningSees: 48, leaves: 140 },
    /** So much harm at once, or together, and it gives up for a while. */ flinches: 70, hides: 12, /** It smells a dead animal from so far. */ smells: 170, eats: 26, water: [0.35, 1.7] },
  /** Curious. */
  lampkin: { name: "Lampkin", temper: "curious", health: 40, wide: 0.15, pace: { walk: 1.5, run: 6.6 }, turns: 6, sees: 34, /** It keeps so far from whoever walks, and comes so near to whoever stands still. */ keeps: 4.5, nears: 1.5, /** Whoever runs at it frightens it. */ fears: 7, hears: 60, /** Its light goes out when a hunter on the move is so near, and when one lies still so near. */ warned: 34, wary: 20 },
});
/** How many live at one home (homes.js), by day and by night. */
export const MANY = Object.freeze({ day: { walker: 6, lurker: 1, lampkin: 3 }, night: { walker: 6, lurker: 2, lampkin: 3 } });
/** How much of all squares of the land each kind has (homes.js). What stands first is asked first. */ export const SHARES = Object.freeze([["walker", 0.36], ["lurker", 0.36], ["lampkin", 0.24]]);
/** So near a home has to be that whoever lives there is counted, and so far off he has to be that they aren't any more. */ export const NEAR = Object.freeze({ comes: 210, goes: 290 });
/** A herd goes to another place round its home every so many seconds, so far from it. */ export const ROAMS = Object.freeze({ every: 100, far: 38 });
/** A home whose animals are all dead stays empty so long. */ export const BACK = 600;
/** Studying: from so near, so many seconds for each of the three things. Taming: which kinds, how long he has to stand still, how often it is fed, how long that takes and how long it is between; so fast, so near, starts it over. */
export const STUDY = Object.freeze({ near: 15, flight: 70, seconds: 5, days: 10, sights: { walker: ["rests", "eats", "runs"], lurker: ["rests", "eats", "hunts"], lampkin: ["rests", "eats", "ducks"] } }), TAMES = Object.freeze({ kinds: ["walker", "lampkin"], still: 4, sees: 30, times: 3, holds: 1.5, between: 60, near: 3.4, fast: 3.5, upset: 20 });
/** What a dead animal leaves lies there so long; nobody comes back sooner. */
export const LIES = 120;
