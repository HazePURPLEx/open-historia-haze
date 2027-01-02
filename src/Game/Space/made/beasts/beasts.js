/*! Open Historia — made worlds: the animals that live in a place and matter to him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It hangs on a made world (made/scene.js) from outside and changes nothing there. What they do is minds.js, how they are built bodies.js, how they move alive.js, who lives where and every number life.js. Nothing about them is told to the game's AI, and nothing is saved.
import { Group } from "three";
import { fitted } from "../look.js";
import { createAlive, kindOf } from "./alive.js";
import { createMinds } from "./minds.js";
import { SWAMP_LIFE } from "./life.js";

/** How far along `way` a shot from `from` meets a rod between a and b, `r` thick; null if it doesn't. */
export const rod = (from, way, a, b, r) => { const u = b.map((v, k) => v - a[k]), w = from.map((v, k) => v - a[k]), dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], uu = dot(u, u), uv = dot(u, way), uw = dot(u, w), vw = dot(way, w), low = uu - uv * uv; let s = uu < 1e-9 ? 0 : low < 1e-9 ? 0 : (uw - uv * vw) / low; s = Math.min(1, Math.max(0, s)); const t = s * uv - vw, p = w.map((v, k) => v + way[k] * t - u[k] * s), off = dot(p, p); if (off > r * r) return null; const far = t - Math.sqrt(r * r - off); return far > 0 ? far : t > 0 ? 0.01 : null; };
/** `made`: made/scene.js's world; `life`: who lives there (life.js); `start`: where he arrives; `grown`: the nets of each kind, { name: [..] }, grown beside the page (growWorker.js), or none; `tell(what, one, where)`: what one of them does, and where that is for his ears: { far, pan }. */
export const createBeasts = ({ made, start, night = false, seed = 1, grown = {}, tell = () => {}, may, homes, clock, life = SWAMP_LIFE, dice = Math.random }) => {
  const stops = made.solid(), { land, sea } = made, ground = (x, z) => land.height(x, z), him_ = { x: start.x, z: start.z, turn: 0 }, group = new Group(), kinds = {}, bodies = new Map(); made.scene.add(group); let late = 0;
  const where = (one) => { const dx = one.x - him_.x, dz = one.z - him_.z, far = Math.hypot(dx, dz); return { far, pan: Math.max(-0.9, Math.min(0.9, (dx * Math.cos(him_.turn) + dz * Math.sin(him_.turn)) / (far || 1))) }; };
  const minds = createMinds({ ground, sea, start: { ...start }, night, seed, dice, life, ...(may ? { may } : {}), ...(homes ? { homes } : {}), ...(clock ? { clock } : {}), clear: (x, z, r) => stops.clear(x, z, Math.min(1.2, r), ground(x, z)), tell: (what, one) => tell(what, one, where(one)) }); for (const [kind, { body }] of Object.entries(life.kinds)) kinds[kind] = kindOf(kind, made.all, grown[kind], body);
  const stanceOf = (one) => { let it = bodies.get(one.id); if (!it) { it = createAlive(one, kinds[one.kind], { all: made.all, into: group, fitted: made.fits || ((coat) => fitted(coat, made.all)), ground, sea }); bodies.set(one.id, it); } return it; }; for (const one of minds.all) stanceOf(one).step(1e-3);
  return {
    /** Night has come, or day. */ hour: (dark) => minds.hour(dark), /** Everything is counted from another place now: minds.js `moved`. */ moved: (...to) => minds.moved(...to),
    minds, get all() { return minds.all; }, group, stanceOf,
    /** One moment; `him`: { x, z, turn, speed, vx, vz, down }. Gives what he was struck with: [{ harm, from }]. */
    step(dt, him) { Object.assign(him_, him); const strikes = minds.step(dt, him); late += dt; return strikes; },
    /** Lays them in for the next picture, from where his eye is. */
    show() { const eye = made.camera.position, dt = late; late = 0; let throws = false; for (const one of minds.all) { const far = Math.hypot(one.x - eye.x, one.z - eye.z); stanceOf(one).step(dt, { far }); if (far < 45) throws = true; } for (const [id, it] of bodies) if (!minds.all.some((one) => one.id === id)) { it.dispose(); bodies.delete(id); } if (throws) made.shadows(); },
    /** Whom a shot meets, the nearest first: [{ what: "beast", one, far, part, times }] (made/law/gun.js). */
    meets(from, way, far) { const out = []; for (const one of minds.all) { const dx = one.x - from[0], dz = one.z - from[2], along = dx * way[0] + dz * way[2]; if (along < -4 || along > far + 4 || Math.hypot(dx - way[0] * along, dz - way[2] * along) > 4 + Math.abs(way[1]) * 4) continue; const best = stanceOf(one).meets(from, way, far, rod); if (best) out.push({ what: "beast", one, ...best }); } return out.sort((a, b) => a.far - b.far); },
    /** Those near a burst or a blade. */ near: (at, wide) => minds.all.filter((one) => one.health > 0).map((one) => ({ one, at: [one.x, stanceOf(one).y, one.z] })).filter(({ one, at: p }) => Math.hypot(p[0] - at[0], p[1] - at[1], p[2] - at[2]) < wide + one.say.wide).map((hit) => ({ what: "beast", times: 1, ...hit })),
    /** Hurt by him; true if that killed it. */ hurt: (one, harm, me) => minds.wounds(one, harm, { x: him_.x, z: him_.z, him: true, at: me }),
    ready: () => made.joins(group), dispose() { for (const it of bodies.values()) it.dispose(); for (const one of Object.values(kinds)) one.dispose(); group.removeFromParent(); },
  };
};
