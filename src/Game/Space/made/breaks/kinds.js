/*! Open Historia — the Fate Engine: how each thing breaks, in a few numbers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `tough`: how hard it is to break, 1 for a rock: a blast reaches so many times less far into it, and it takes so many times as much shooting. `inside`: what one sees where it broke: one of INSIDES. `pieces`: how many, for a cubic metre (more the larger it is, but never in step). `gathers`: how much
// smaller they are where it was struck. `along`: how much longer than wide they are, [x, y, z]: wood splits along itself, slate lies in sheets. `rough`: how much the cracks wind, 0 to 1. `heavy`: against stone. `hue`: what colour it is inside, or none: that of its outside, fresher. `dusty`: how much dust comes off it, 1 for a rock. `sound`: what one hears. `shell`: it is hollow, and its sides so many metres thick; `skin`: it is thin all over (cut.js `strewn`); `count`: always so many pieces; `tufts`: into how many its leaves go; `slim`: only so much of its width is there to be hit near the ground, as of a tree; `grain`: cut.js's; `holds`: how hard a large piece of it may strike the ground, in metres a second, before it breaks up there.
// `back`: it is rare, and stands there whole again after so many seconds; 0: what is broken stays so.
// Whatever is not in the list does not break at all, and a thing that is in it can be kept whole where it stands: createBreaks `keeps`.
export const INSIDES = Object.freeze({ stone: 0, ice: 1, wood: 2, metal: 3, built: 4 });
/** A whole row out of what is different from a rock. */
export const kind = (row) => Object.freeze({ tough: 1, inside: "stone", pieces: 13, gathers: 1.9, along: [1, 1, 1], rough: 0.6, heavy: 1, hue: null, dusty: 1, sound: "stone", shell: 0, skin: false, count: 0, tufts: 0, slim: 0, grain: null, holds: 3.2, back: 0, ...row }), ROCK = kind({});
const names = (list, row) => list.map((name) => [name, row]);
export const KINDS = Object.freeze(Object.fromEntries([
  ...names(["crag", "block", "balanced", "split", "hoodoo", "needle", "arch", "fin", "chimney", "mound", "rock", "meteor", "copper", "malachite", "gale", "sagged", "umbrella", "swell", "orbs", "snowcap", "domes", "vent", "tufa", "cairn"], ROCK),
  ...names(["columns"], kind({ along: [1, 2.6, 1], rough: 0.3, grain: 2.2 })), ...names(["slabs", "faced"], kind({ along: [2.2, 1, 2.2], rough: 0.4, grain: 2 })),
  ...names(["iceblock", "serac", "fangs", "ice"], kind({ tough: 0.7, inside: "ice", rough: 0.16, along: [1, 1.7, 1], heavy: 0.4, hue: [0.50, 0.74, 0.84], dusty: 0.35, pieces: 17, sound: "glass" })),
  ...names(["halite"], kind({ tough: 0.6, inside: "ice", rough: 0.05, along: [1, 1.2, 1], heavy: 0.8, hue: [0.84, 0.78, 0.70], dusty: 0.5, pieces: 22, sound: "glass" })),
  ...names(["glass", "shard"], kind({ tough: 0.6, inside: "ice", rough: 0.05, along: [1, 2.4, 1], heavy: 0.8, dusty: 0.2, pieces: 22, sound: "glass" })),
  // Trees: the trunk splits along itself, the crown comes off in tufts, and what is above falls as one.
  ...names(["palm", "crown", "spire", "oldtree", "bottle"], kind({ tough: 0.9, inside: "wood", along: [1, 4.5, 1], rough: 0.25, heavy: 0.28, hue: [0.70, 0.42, 0.18], dusty: 0.3, sound: "wood", skin: true, count: 22, tufts: 12, slim: 0.07, holds: 14, gathers: 2.4 })),
  // What is hollow: its sides break, as thick as they are.
  ...names(["crates", "barrel", "stall", "table", "bench", "cart"], kind({ tough: 0.5, inside: "wood", along: [2.4, 1, 1], rough: 0.12, heavy: 0.3, hue: [0.66, 0.40, 0.18], dusty: 0.25, sound: "wood", shell: 0.035, skin: true, count: 24, holds: 4 })),
  ...names(["crate", "rover", "wreck", "bell", "mast", "panels"], kind({ tough: 1.3, inside: "metal", rough: 0.35, heavy: 1.1, hue: [0.34, 0.34, 0.35], dusty: 0.15, sound: "metal", shell: 0.03, skin: true, count: 26, holds: 12 })),
  ...names(["home", "statue", "pot", "gate"], kind({ tough: 1, inside: "built", rough: 0.45, heavy: 0.9, hue: [0.62, 0.60, 0.56], dusty: 1.2, shell: 0.14, skin: true, count: 44, holds: 2.6 })),
]));
/** The row of a shape of the kit by its name (its own number at the end doesn't count), or null. */
export const kindOf = (name) => KINDS[name] || KINDS[name.replace(/\d+$/, "")] || null;
/** Into how many pieces a thing so large breaks: `much` in cubic metres. */
export const manyOf = (own, much) => own.count || Math.round(Math.max(7, Math.min(64, own.pieces * Math.max(0.02, much) ** 0.36)));
