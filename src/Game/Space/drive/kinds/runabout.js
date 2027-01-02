/*! Open Historia — the open runabout: all that makes it drive, look and sound as it does © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One vehicle is one description like this one; car.js, model.js, ride.js and trail.js know no other. Metres and seconds. Local: x to the left, y up, z ahead, from the ground under its middle, as its model is built.
// What each number does, and how to make another vehicle: docs/integration/worlds/vehicles.md.
const TRACK = 0.86, AXLE = 1.06;
export default {
  key: "runabout",
  /** Its shape and its paint, public/space-age/<file>; `with`: which of its parts go with the wheels, each [how far up and down with it, whether it steers, whether it rolls]; the arms bend from `arms[0]` out to `arms[1]`. */
  body: { file: "vehicles/runabout", with: { tyre: [1, 1, 1], rim: [1, 1, 1], hub: [1, 1, 1], guards: [1, 1, 0], arms: [0, 0, 0], spring: [0, 0, 0] }, arms: [0.38, 0.78] },
  /** Four: front left, front right, behind left, behind right. `hub`: how high their middle is, half their height. */
  wheels: { hub: 0.43, track: TRACK, axle: AXLE, /* How wide a mark each leaves, by half, and how many bars across it for a metre. */ mark: 0.125, bars: 7.6 },
  /** `middle`: how high its weight lies; `low`: how far over the ground its wheels hold it sideways (higher: it leans less); `turns`: how slowly it takes to tipping sideways and ahead, to turning, and to rolling. */
  weight: { middle: 0.60, low: 0.30, turns: [1.08, 1.30, 0.75] },
  /** How far a wheel hangs down and how far it goes up, how stiff each is, the stop at the end, and how much they swallow going in and coming out. */
  springs: { droop: 0.12, rise: 0.15, stiff: 20.5, end: 320, in: 2.1, out: 2.8 },
  /** `most`: the fastest it goes on level ground: slower where it hardly weighs anything, or it would be in the air more than on its wheels. `pull`: how hard it speeds up, and more for each unit of weight; `back`: the fastest backwards; `brake`: how much of what its wheels hold; `steer`: how far they turn; `grip`. */
  drive: { most: (gravity) => Math.min(24, 12 * gravity ** 0.4), pull: [4.5, 0.35], back: 6, brake: 1, steer: 0.58, grip: 0.95 },
  /** Where a world pulls less than `press`, small jets on its frame press it onto the ground, so that it steers, brakes and lands there as on a heavier one. They let go of it as it rises: from `free` to `gone` metres up. Higher up only the world pulls, and the jets no more than it takes to bring it down again (`falls`). */
  jets: { press: 7, free: 0.3, gone: 1.3, falls: 1.6 },
  /** Where it is solid besides its tyres; `kick`: the fastest a rock throws it up. The ones `wades` names (from, to) are asked whether they are in deep water. */
  solid: { kick: 5, wades: [6, 13], spots: [[0.5, 0.55, 1.82], [-0.5, 0.55, 1.82], [0, 0.6, 1.9], [0.55, 0.6, -1.66], [-0.55, 0.6, -1.66], [0, 0.6, -1.68], [1.02, 0.5, AXLE], [-1.02, 0.5, AXLE], [1.02, 0.5, -AXLE], [-1.02, 0.5, -AXLE], [0.86, 0.46, 1.48], [-0.86, 0.46, 1.48], [0.86, 0.46, -1.48], [-0.86, 0.46, -1.48], [0.72, 0.5, 0], [-0.72, 0.5, 0], [0, 0.36, 0], [0, 0.38, 1.3], [0, 0.38, -1.3], [0.54, 2.06, 0], [-0.54, 2.06, 0], [0.54, 2.06, -0.62], [-0.54, 2.06, -0.62], [0, 0.9, 1.3]], /* A box round all of it, by half, for whoever walks: he doesn't walk through it. */ wide: 1.05, long: 1.8, high: 2.1 },
  /** Who sits where: hips, how far the trunk leans back, hands and feet (each to both sides of the seat's middle). The first drives. `out`: where he gets out, the first with room for him. */
  seats: [{ hip: [-0.325, 0.90, -0.13], lean: -0.13, hands: [0.158, 1.105, 0.205], feet: [0.115, 0.655, 0.40] }],
  out: [[-TRACK - 0.75, 0], [TRACK + 0.75, 0], [-TRACK - 0.75, -1.4], [TRACK + 0.75, -1.4], [0, -2.6], [0, 2.8]],
  /** From how near one gets in; how far behind it the picture is seen from and how much further at speed; how high over its middle he looks, and how far down on it. */
  reach: 3.4, camera: { back: 7.4, more: [0.09, 2.2], over: 0.9, down: 0.26 },
  /** Its motors: how high they hum standing still and at full speed (in hertz), how loud, and how loud its wheels roll. */
  sound: { hum: [64, 236], loud: 0.16, rolls: 0.22 },
};
