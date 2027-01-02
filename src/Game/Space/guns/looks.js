/*! Open Historia — how everybody's turrets and guard drones look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Looks only: what a turret does is runtime/space/battleKinds.js "turret" and "drone", the same for everybody. The pieces come out of the owner's models (scripts/space-age/parts/guns.mjs prints the seats).

// Where each piece sits, in metres, with the muzzles to -z: the head from the foot, the barrels from the head. `spins`: its barrels turn as they fire. `lens`: a plain round glass over a place where a sign was, [x, y, z, r] from the head, on both sides.
export const MAKES = Object.freeze({
  gatling: { head: [0, 11.44, 0], barrels: [0, 2.68, -6.97], spins: true },
  arc: { head: [0, 6.58, 1.45], barrels: [0, 0.65, -7.37], spins: true },
  siege: { head: [0, 7.04, 0], barrels: [0, 2.14, -3.28] },
  clock: { head: [0, 10.52, 0.77], lens: [[4.2, 3.46, 2.84, 1.95]] },
  // Its side plates are ours: `blades` [where on its body, how far round its nose each stands, how far swept back], none of them upright beside it.
  drone: { blades: [[-1.55, 0.5, 0.4, 0.72, 0.62], [1.55, 0.5, 0.4, -0.72, 0.62], [-1.55, -0.5, 0.4, 2.42, 0.62], [1.55, -0.5, 0.4, -2.42, 0.62]] },
});
// `make`: which of them; `dark`, `light`: the colours its plates go from and to, `mark` that of its painted and shining parts, `much`: how far it is painted over (0: as it came); `glow`: the light of its coils and lamps; `keen`: how strongly coloured a place must be to count as painted (0.28); `patched`: mended with plates of others, and rusty.
export const LOOKS = Object.freeze({
  human: { make: "arc", dark: [0.05, 0.055, 0.06], light: [0.62, 0.64, 0.66], mark: [0.85, 0.27, 0.04], much: 0.85, glow: [0.36, 0.7, 1] },
  ordin: { make: "arc", dark: [0.06, 0.065, 0.07], light: [0.5, 0.53, 0.56], mark: [0.3, 0.33, 0.36], much: 0.95, glow: [0.6, 0.85, 1] },
  liss: { make: "siege", dark: [0.42, 0.38, 0.3], light: [0.95, 0.92, 0.86], mark: [0.72, 0.46, 0.13], much: 0.85, keen: 0.66, glow: [0.15, 0.95, 0.85], beam: [0.22, 0.84, 0.93] },
  violet: { make: "siege", dark: [0.012, 0.014, 0.04], light: [0.1, 0.12, 0.3], mark: [0.32, 0.3, 0.5], much: 0.92, glow: [0.55, 0.3, 1] },
  hurn: { make: "siege", dark: [0.012, 0.011, 0.011], light: [0.13, 0.12, 0.115], mark: [0.4, 0.09, 0.02], much: 0.92, glow: [1, 0.32, 0.05] },
  kessari: { make: "clock", dark: [0.02, 0.02, 0.022], light: [0.26, 0.25, 0.24], mark: [0.75, 0.45, 0.12], much: 0.9, glow: [1, 0.62, 0.22] },
  green: { make: "gatling", dark: [0.09, 0.06, 0.035], light: [0.4, 0.44, 0.16], mark: [0.62, 0.42, 0.12], much: 0.85, glow: [1, 0.72, 0.28] },
  pirate: { make: "gatling", dark: [0.07, 0.062, 0.055], light: [0.52, 0.34, 0.2], mark: [0.55, 0.13, 0.04], much: 0.8, patched: 1, glow: [1, 0.72, 0.12] },
  "pirate-drone": { make: "drone", dark: [0.03, 0.026, 0.023], light: [0.27, 0.15, 0.08], mark: [0.3, 0.17, 0.035], much: 0.85, patched: 0.55, glow: [1, 0.72, 0.12] },
  "guard-drone": { make: "drone", dark: [0.05, 0.055, 0.06], light: [0.5, 0.53, 0.56], mark: [0.3, 0.33, 0.36], much: 0.8, glow: [0.36, 0.7, 1] },
});
// Whose are which, by party (parties.js), one line each. Whoever isn't here has those of the Earth.
const EARTH = { turret: "human", drone: "guard-drone" };
const OWNERS = Object.freeze({
  "other:pirates": { turret: "pirate", drone: "pirate-drone" },
  "other:liss": { turret: "liss", drone: "guard-drone" },
});
export const gunsOf = (party) => OWNERS[party] || EARTH;
/** The one light of a people, which its shots have too, or null for those of the Earth. */
export const lightOf = (party) => LOOKS[OWNERS[party]?.turret]?.glow || null;
/** The colour of its beams, where a people fires light instead of shells and missiles (made/battle/rays.js), or null. The same as the cannons of the Liss' ring have. Only how it looks and sounds: what a shot does is the same for everybody. */
export const beamOf = (party) => LOOKS[OWNERS[party]?.turret]?.beam || null;
