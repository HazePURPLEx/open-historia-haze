/*! Open Historia — the Fate Engine: how each thing breaks, in a few numbers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `tough`: how hard it is to break, 1 for a rock: a blast reaches so many times less far into it, and it takes so many times as much shooting. `inside`: what one sees where it broke: one of INSIDES. `pieces`: how many, for a cubic metre (more the larger it is, but never in step). `gathers`: how much
// smaller they are where it was struck. `along`: how much longer than wide they are, [x, y, z]: wood splits along itself, slate lies in sheets. `rough`: how much the cracks wind, 0 to 1. `heavy`: against stone. `hue`: what colour it is inside, or none: that of its outside, fresher. `dusty`: how much dust comes off it, 1 for a rock. `sound`: what one hears.
// Whatever is not in the list does not break at all, and a thing that is in it can be kept whole where it stands: createBreaks `keeps`.
export const INSIDES = Object.freeze({ stone: 0, ice: 1, wood: 2, metal: 3, built: 4 });
const kind = (row) => Object.freeze({ tough: 1, inside: "stone", pieces: 13, gathers: 1.9, along: [1, 1, 1], rough: 0.6, heavy: 1, hue: null, dusty: 1, sound: "stone", ...row }), ROCK = kind({});
const names = (list, row) => list.map((name) => [name, row]);
export const KINDS = Object.freeze(Object.fromEntries([
  ...names(["crag", "block", "balanced", "split", "hoodoo", "needle", "arch", "fin", "chimney", "mound", "rock", "meteor", "copper", "malachite", "gale", "table", "sagged", "umbrella", "swell", "orbs", "snowcap", "domes", "vent", "tufa", "cairn"], ROCK),
  ...names(["columns"], kind({ along: [1, 2.6, 1], rough: 0.3 })), ...names(["slabs", "faced"], kind({ along: [2.2, 1, 2.2], rough: 0.4 })),
  ...names(["iceblock", "serac", "fangs", "ice"], kind({ tough: 0.7, inside: "ice", rough: 0.16, along: [1, 1.7, 1], heavy: 0.4, dusty: 0.35, pieces: 17, sound: "glass" })),
  ...names(["halite", "glass", "shard"], kind({ tough: 0.6, inside: "ice", rough: 0.05, along: [1, 2.4, 1], heavy: 0.8, dusty: 0.2, pieces: 22, sound: "glass" })),
]));
/** The row of a shape of the kit by its name (its own number at the end doesn't count), or null. */
export const kindOf = (name) => KINDS[name] || KINDS[name.replace(/\d+$/, "")] || null;
/** Into how many pieces a thing so large breaks: `much` in cubic metres. */
export const manyOf = (own, much) => Math.round(Math.max(7, Math.min(64, own.pieces * Math.max(0.02, much) ** 0.36)));
