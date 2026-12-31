/*! Open Historia — how each weapon feels in the hand: how it kicks, flashes, shakes and sounds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only looks and sounds: what a weapon does, how fast and how far is runtime/carriedArms.js ARMS and stays there. A kind that isn't here yet is as it was before.
// `back`, `up`, `yaw`, `roll`: how hard one shot throws the weapon: metres and radians a second. `stiff`, `damp`: the springs that bring it back; less damp and it swings on. `aimed`: how much of it is left when he aims.
// `view`: what it does to his eyes: [up, to the side, round] in radians a second, and `wide`: how much wider he sees for a moment, in degrees; never with Reduce motion.
// `climb`: how much more than ARMS `kick` his aim climbs, and `wanders`: how it goes from side to side while he holds the button.
// `flash`: { big, light, reach }: how large it is, and how strongly and how far it lights what stands round him. `smokes`: from how hot on it smokes when he stops.
// `load`: when in the course of loading something is struck home, [part of the way, how hard]. `wall`: what it does to walls: { hole, chips, big, dust }: one shot: how wide, how many pieces and how large, how much dust;
// `breaks`, `crater`: after so many shots close together a piece of the wall comes off, so wide; `pane`: how wide glass breaks.
export const FEEL = Object.freeze({
  rifle: Object.freeze({ back: 1.35, up: 1.1, yaw: 0.45, roll: 0.9, stiff: 300, damp: 21, aimed: 0.6, view: [0.20, 0.10, 0.28], wide: 0.6, climb: 0.4, wanders: 0.3, flash: { big: 0.235, light: 46, reach: 20 }, smokes: 0.5, load: [[0.17, 0.5], [0.70, 1.1], [0.88, 0.8]], wall: { hole: 0.10, chips: 8, big: 0.042, dust: 1.6, breaks: 4, crater: 0.42, pane: 1.15 }, hard: 0.75 }),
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
