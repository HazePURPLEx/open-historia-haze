// Four to begin with, and a blank one. They are made with the same calls the page makes, so whatever they do he can do as well.
import { blankAnimation, blankPose } from "./pose.js";
const P = (o) => { const p = blankPose(); Object.assign(p, { time: o.time ?? 1.4, hold: o.hold ?? 1, ease: o.ease || "smooth", links: o.links || [], act: o.act || null }); if (o.both) Object.assign(p.both, o.both); for (const w of ["him", "her"]) for (const [k, v] of Object.entries(o[w] || {})) Object.assign(p[w][k], v); return p; }, L = (key, who, part, more = {}) => ({ key, who, ...(part ? { part } : {}), at: [0, 0], give: .5, ...more });
const make = (label, what, words, poses, more = {}) => () => ({ ...blankAnimation(), name: label, what, words, poses: poses(), ...more });
// Feet, as they stand: him facing right, her facing left. x of the hips, then how far the feet are out, and one a little before the other.
const him = (x, more = {}) => ({ hips: { x, z: 0, yaw: 90, up: 1, ...more.hips }, footL: { x: x + .05, z: -.11, turn: 9, ...more.footL }, footR: { x: x - .04, z: .1, turn: -9, ...more.footR }, ...more.rest }), her = (x, more = {}) => ({ hips: { x, z: 0, yaw: -90, up: 1, ...more.hips }, footL: { x: x - .05, z: .09, turn: 8, ...more.footL }, footR: { x: x + .04, z: -.08, turn: -8, ...more.footR }, ...more.rest });
export const STARTS = [];
export { P, L, him, her, make };
