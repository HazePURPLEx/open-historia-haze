/*! Open Historia — the shape of Andromeda, the next great galaxy: its arms, its 960 regions and the great places in it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Seen from above, in light years from its middle, as galaxyShape.js has ours. What is known of it: 2.5 million light years away, a million million stars,
// 152,000 light years across to where it grows too faint to see; its arms cross its long side at about 5.5, 10, 15 and 20 kiloparsecs (Baade), of which the
// one at 10 is all but a ring, the brightest part of it; two bright knots at its very middle; and M32, which went through it some 210 million years ago
// (docs/integration/space-age/next/job-5.md has where each is from). We see it nearly from its edge, so how the arms run between those is drawn as they may
// be, and M32 and M110 stand where they are seen, over it. `x` to the right, `y` up; what faces us, where the long door comes out, is below. Pure.
import { arm, KPC, mapOf, starsFrom } from "./galaxyShape.js";

const spot = (x, y) => Object.freeze({ x: x * KPC, y: y * KPC });
// Where the long door comes out: on the bright ring, on the side that faces us.
export const LANDING = spot(0, -10);
export const ANDROMEDA_ARMS = Object.freeze([
  arm("inner", "The Inner Arm", 0, 5.6, 7, 7, [0, 0], -235, 150, 7, 0.75, 0.34),
  arm("inner", "The Inner Arm", 180, 5.6, 7, 7, [180, 180], -30, 300, 7, 0.6, 0.32),
  arm("fire", "The Ring of Fire", 0, 10, 0, 0, [-180, 180], -215, 215, 0.5, 1, 0.46),
  arm("long", "The Long Arm", 90, 15, 6.5, 6.5, [90, 90], -90, 320, 6.5, 0.7, 0.46),
  arm("far", "The Far Arm", 270, 15, 6.5, 6.5, [270, 270], 95, 480, 6.5, 0.55, 0.5),
]);
// Two galaxies' regions never share a number: ours are 1 to 480, and these begin at 1001 (galaxies.js).
const MAP = mapOf({ home: LANDING, homeName: "The Landing", arms: ANDROMEDA_ARMS, count: 960, first: 1001, reach: 27, groups: (r, by) => (r < 3.2 ? "The Heart" : by && by.off < 1.1 ? by.arm.name : r > 18.5 ? "The Far Shore" : "The Dark Between") });
const place = (key, name, says, at) => Object.freeze({ key, name, says, ...at });
export const ANDROMEDA = Object.freeze({
  key: "andromeda", name: "Andromeda", said: "Andromeda", index: 1, arms: ANDROMEDA_ARMS, home: LANDING, edge: 22.8 * KPC, count: 960, away: 2.5e6, regions: MAP.regions, regionAt: MAP.regionAt,
  places: Object.freeze([
    place("heart", "The Double Heart", "two knots of stars round one black hole", spot(0, 0)),
    place("landing", "The Landing", "where the long door comes out", LANDING),
    place("cloud", "NGC 206", "its largest cloud of young stars", spot(-6.4, -6.2)),
    place("m32", "M32", "a small galaxy that went through it", spot(3.3, -4.2)),
    place("m110", "M110", "another, that goes round it", spot(-3.6, 7.5)),
  ]),
  starsOf: starsFrom({ arms: ANDROMEDA_ARMS, disc: 5.4, core: 1.15, bar: 1.35 }),
  // How its light is drawn (Game/Space/galaxy/view.js): how far the picture reaches, where it fades, how far its disc and its middle do, in kiloparsecs, how warm it is, how blue its arms are
  // beside ours, and the ring that new stars burn in: how far out, how wide and how bright.
  light: Object.freeze({ half: 25, fade: [24, 17], disc: 7.4, mid: [2.6, 4.2], warm: 1.3, blue: 0.62, ring: [10, 1.15, 1.5] }),
});
