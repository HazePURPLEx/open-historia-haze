/*! Open Historia — how each weapon feels in the hand: how it kicks, flashes, shakes and sounds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only looks and sounds: what a weapon does, how fast and how far is runtime/carriedArms.js ARMS and stays there. A kind that isn't here yet is as it was before.
// `back`, `up`, `yaw`, `roll`: how hard one shot throws the weapon: metres and radians a second. `stiff`, `damp`: the springs that bring it back; less damp and it swings on. `aimed`: how much of it is left when he aims.
// `view`: what it does to his eyes: [up, to the side, round] in radians a second, and `wide`: how much wider he sees for a moment, in degrees; never with Reduce motion.
// `climb`: how much more than ARMS `kick` his aim climbs, and `wanders`: how it goes from side to side while he holds the button.
// `flash`: { big, light, reach }: how large it is, and how strongly and how far it lights what stands round him. `smokes`: from how hot on it smokes when he stops.
// `load`: when in the course of loading something is struck home, [part of the way, how hard]. `wall`: what it does to walls: { hole, chips, big, dust }: one shot: how wide, how many pieces and how large, how much dust;
// `hard`: how hard each hit throws somebody about, 1 for a heavy one. `severs`: with blood on "full", whoever dies of a hit in the head, an arm or a leg from no further than so many metres loses it, and it flies off `throws` metres a second.
// `scorch`: what it does to somebody is burnt, not only shot. `burns`: a beam: it cuts through whoever dies of it (cleave.js). `melts`: how wide a hole with a glowing rim it leaves, `seam`: how wide the line it melts where it is drawn along. `soft`: no tongues of fire at the muzzle.
// `breaks`, `crater`: after so many shots close together a piece of the wall comes off, so wide; `pane`: how wide glass breaks.
export const FEEL = Object.freeze({
  pistol: Object.freeze({ back: 0.95, up: 2.3, yaw: 0.5, roll: 1.1, stiff: 320, damp: 23, aimed: 0.7, view: [0.16, 0.08, 0.20], wide: 0.4, climb: 0.45, wanders: 0.2, flash: { big: 0.17, light: 34, reach: 16 }, smokes: 0.5, load: [[0.17, 0.4], [0.70, 0.9], [0.88, 0.7]], wall: { hole: 0.085, chips: 6, big: 0.036, dust: 1.2, breaks: 5, crater: 0.34, pane: 0.95 }, hard: 0.5 }),
  shotgun: Object.freeze({ back: 2.1, up: 2.0, yaw: 0.5, roll: 1.6, stiff: 230, damp: 19, aimed: 0.7, view: [0.36, 0.14, 0.44], wide: 1.1, climb: 0.4, wanders: 0, flash: { big: 0.33, light: 78, reach: 24 }, smokes: 0.2, load: [[0.45, 0.6]], wall: { hole: 0.075, chips: 3, big: 0.05, dust: 0.7, breaks: 5, crater: 0.52, pane: 1.5 }, hard: 0.42, severs: 4.5, throws: 4.2 }),
  rifle: Object.freeze({ back: 1.35, up: 1.1, yaw: 0.45, roll: 0.9, stiff: 300, damp: 21, aimed: 0.6, view: [0.20, 0.10, 0.28], wide: 0.6, climb: 0.4, wanders: 0.3, flash: { big: 0.235, light: 46, reach: 20 }, smokes: 0.5, load: [[0.17, 0.5], [0.70, 1.1], [0.88, 0.8]], wall: { hole: 0.10, chips: 8, big: 0.042, dust: 1.6, breaks: 4, crater: 0.42, pane: 1.15 }, hard: 0.75 }),
  long: Object.freeze({ back: 2.5, up: 2.2, yaw: 0.4, roll: 1.3, stiff: 200, damp: 18, aimed: 0.6, view: [0.42, 0.16, 0.50], wide: 1.4, climb: 0.45, wanders: 0, flash: { big: 0.36, light: 95, reach: 28 }, smokes: 0.05, load: [[0.17, 0.6], [0.70, 1.2], [0.88, 1]], wall: { hole: 0.16, chips: 20, big: 0.085, dust: 3.2, breaks: 1, crater: 0.66, pane: 1.7 }, hard: 1.5, severs: 400, throws: 3.4 }),
  coil: Object.freeze({ back: 1.7, up: 1.3, yaw: 0.3, roll: 1.0, stiff: 240, damp: 20, aimed: 0.6, view: [0.28, 0.10, 0.36], wide: 1.2, climb: 0.4, wanders: 0, flash: { big: 0.27, light: 85, reach: 26 }, smokes: 0.1, load: [[0.17, 0.5], [0.70, 1.1], [0.88, 0.8]], wall: { hole: 0.12, chips: 14, big: 0.06, dust: 2, breaks: 2, crater: 0.5, pane: 1.5, melts: 0.17 }, hard: 1.1, scorch: true }),
  beam: Object.freeze({ back: 0, up: 0, yaw: 0, roll: 0, stiff: 300, damp: 21, aimed: 1, view: [0, 0, 0], wide: 0, climb: 0, wanders: 0, flash: { big: 0.12, light: 9, reach: 18, soft: true }, smokes: 0.4, load: [], wall: { hole: 0.05, chips: 0, big: 0.02, dust: 0.2, breaks: 99, crater: 0.3, pane: 1.3, melts: 0.13, seam: 0.045 }, hard: 0.12, scorch: true, burns: true }),
});

// A blade that burns. `light`, `reach`: how strongly and how far it lights what stands round him, at rest; it is brighter in a stroke. `glow`: how bright the blade itself is, at rest and in a stroke.
// `slash`: the cut it leaves in a wall, [half as long, half as wide], in metres. `bites`: what it does to his eyes when it goes into something, as `view`. Only looks: what a sword does is the same for all of them.
export const EDGE = Object.freeze({
  laser: Object.freeze({ light: 2.4, reach: 11, glow: [2.6, 5.2], slash: [0.62, 0.075], bites: [0.10, 0.22, 0.34] }),
});

/** Springs that throw something about and bring it back to nothing. `many` numbers at once. */
export const createSprings = (many, stiff, damp) => {
  const off = new Float64Array(many), go = new Float64Array(many);
  return { off, go, /** Pushes one of them, so much a second. */ push(n, by) { go[n] += by; }, step(dt, k = stiff, d = damp) { for (let t = Math.min(dt, 0.1); t > 1e-6; t -= 0.004) { const s = Math.min(t, 0.004); for (let n = 0; n < many; n += 1) { go[n] += (-off[n] * k - go[n] * d) * s; off[n] += go[n] * s; } } }, still() { off.fill(0); go.fill(0); } };
};
