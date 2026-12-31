/*! Open Historia — made worlds: where the Liss' sea cannons sleep © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The cannons of kitGuard.js, shut, as they lie in peace: two at an island, where its shallows end, 100 metres or more from where one lands and clear of the boats and buoys (guard.test.js). They rise only in a war, in a battle over them (fly/defence).
// An island needs a kit that knows `battery` (kit.js "isles" and all that are made from it). Metres, as in its world's file: x east, z south.
const SLEEP = Object.freeze({ auralis: [[148, 44], [-152, -58]], oravel: [[112, 84], [-166, 16]], seyara: [[118, 78], [108, -92]] });
export const GUARDED = Object.freeze(Object.keys(SLEEP));
/** What such a world adds to its `finds`. */
export const guardsOf = (key) => SLEEP[key].map((at, k) => ({ shape: "battery", at: [...at], turn: k * 23, y: 0 }));
/** Where the two of a town lie, for whoever has them rise (fly/defence/theirs.js). */
export const sleepAt = (key) => SLEEP[key];
