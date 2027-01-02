/*! Open Historia — made worlds: the animals that live in a place and matter to him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It hangs on a made world (made/scene.js) from outside and changes nothing there. What they do is minds.js, how they stand stance.js, how they look bodies.js and look.js, every number swamp.js. Nothing about them is told to the game's AI, and nothing is saved.
import { Group } from "three";
import { createKindDrawn } from "./look.js";
import { createMinds } from "./minds.js";
import { createStance } from "./stance.js";
import { THERE } from "./swamp.js";

// Where a shot meets each: [part, how many times the harm, how thick], between two places given as [to the side, up, ahead] over the middle of the trunk; "head" stands for where its head is.
const SOLID = { walker: [["head", 2.5, 0.17, "head", "nose"], ["body", 1, 0.38, [0, 0.02, 0.5], [0, 0, -0.5]], ["body", 1, 0.12, [0, 0.1, 0.7], "head"], ["legs", 0.5, 0.10, [-0.2, -0.1, 0.5], "foot0"], ["legs", 0.5, 0.10, [0.2, -0.1, 0.5], "foot1"], ["legs", 0.5, 0.10, [-0.2, -0.1, -0.56], "foot2"], ["legs", 0.5, 0.10, [0.2, -0.1, -0.56], "foot3"]], lurker: [["head", 2, 0.30, "head", "nose"], ["body", 1, 0.44, [0, 0, 0.9], [0, 0, -0.5]], ["body", 0.7, 0.24, [0, -0.02, -0.5], [0, -0.1, -1.7]]], lampkin: [["head", 2, 0.19, "head", "head"], ["body", 1, 0.17, [0, 0, 0.1], [0, 0, -0.18]]] };
/** How far along `way` a shot from `from` meets a rod between a and b, `r` thick; null if it doesn't. */
export const rod = (from, way, a, b, r) => { const u = b.map((v, k) => v - a[k]), w = from.map((v, k) => v - a[k]), dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], uu = dot(u, u), uv = dot(u, way), uw = dot(u, w), vw = dot(way, w), low = uu - uv * uv; let s = uu < 1e-9 ? 0 : low < 1e-9 ? 0 : (uw - uv * vw) / low; s = Math.min(1, Math.max(0, s)); const t = s * uv - vw, p = w.map((v, k) => v + way[k] * t - u[k] * s), off = dot(p, p); if (off > r * r) return null; const far = t - Math.sqrt(r * r - off); return far > 0 ? far : t > 0 ? 0.01 : null; };
/** `made`: made/scene.js's world; `start`: where he arrives; `tell(what, one, where)`: what one of them does, and where that is for his ears: { far, pan }. */
export const createBeasts = ({ made, start, night = false, seed = 1, tell = () => {}, dice = Math.random }) => {
  const stops = made.solid(), { land, sea } = made, ground = (x, z) => land.height(x, z), him_ = { x: start.x, z: start.z, turn: 0 };
  const where = (one) => { const dx = one.x - him_.x, dz = one.z - him_.z, far = Math.hypot(dx, dz); return { far, pan: Math.max(-0.9, Math.min(0.9, (dx * Math.cos(him_.turn) + dz * Math.sin(him_.turn)) / (far || 1))) }; };
  const minds = createMinds({ ground, sea, start, night, seed, dice, clear: (x, z, r) => stops.clear(x, z, Math.min(1.2, r), ground(x, z)), tell: (what, one) => tell(what, one, where(one)) }), stances = new Map(), drawn = {}, group = new Group(), there = night ? THERE.night : THERE.day; for (const [kind, sets, many] of there) drawn[kind] ||= createKindDrawn({ made, kind, most: sets * many, into: group }); made.scene.add(group); let throws = false;
  const stanceOf = (one) => { let it = stances.get(one.id); if (!it) { it = createStance(one); stances.set(one.id, it); it.step(1e-3, { ground, sea }); } return it; };
  const world = (one, it, p) => { const k = one.size, [x, y, z] = p === "head" ? [it.row[12], it.row[13], it.row[14]] : p === "nose" ? [it.row[12] * 1.25, it.row[13] + Math.sin(it.row[15]) * 0.5, it.row[14] - (one.kind === "walker" ? 0.45 : 0.75) * Math.cos(it.row[15])] : typeof p === "string" ? [0, 1, 2].map((q) => it.row[16 + 4 * Number(p[4]) + q]) : [p[0], p[1], -p[2]], s = Math.sin(one.turn), c = Math.cos(one.turn); return [one.x + (c * x - s * z) * k, it.y + y * k, one.z + (s * x + c * z) * k]; };
  return {
    minds, get all() { return minds.all; }, meshes: Object.values(drawn).flatMap((one) => one.meshes), stanceOf,
    /** One moment; `him`: { x, z, turn, speed, vx, vz, down }. Gives what he was struck with: [{ harm, from }]. */
    step(dt, him) { Object.assign(him_, him); const strikes = minds.step(dt, him); for (const one of minds.all) stanceOf(one).step(dt, { ground, sea }); for (const id of stances.keys()) if (!minds.all.some((one) => one.id === id)) stances.delete(id); return strikes; },
    /** Lays them in for the next picture, from where his eye is. */
    show() { const eye = made.camera.position; for (const one of Object.values(drawn)) one.begin(); throws = false; for (const one of minds.all) { const it = stanceOf(one), far = Math.hypot(one.x - eye.x, one.z - eye.z); drawn[one.kind].add(it.row, far); if (far < 45) throws = true; } for (const one of Object.values(drawn)) one.end(); if (throws) made.shadows(); },
    /** Whom a shot meets, the nearest first: [{ what: "beast", one, far, part, times }] (made/law/gun.js). */
    meets(from, way, far) { const out = []; for (const one of minds.all) { const dx = one.x - from[0], dz = one.z - from[2], along = dx * way[0] + dz * way[2]; if (along < -4 || along > far + 4 || Math.hypot(dx - way[0] * along, dz - way[2] * along) > 4 + Math.abs(way[1]) * 4) continue; const it = stanceOf(one); let best = null; for (const [part, times, r, a, b] of SOLID[one.kind]) { const hit = rod(from, way, world(one, it, a), world(one, it, b), r * one.size); if (hit !== null && hit < far && (!best || hit < best.far)) best = { what: "beast", one, far: hit, part, times }; } if (best) out.push(best); } return out.sort((a, b) => a.far - b.far); },
    /** Those near a burst or a blade. */ near: (at, wide) => minds.all.filter((one) => one.health > 0).map((one) => ({ one, at: [one.x, stanceOf(one).y, one.z] })).filter(({ one, at: p }) => Math.hypot(p[0] - at[0], p[1] - at[1], p[2] - at[2]) < wide + one.say.wide).map((hit) => ({ what: "beast", times: 1, ...hit })),
    /** Hurt by him; true if that killed it. */ hurt: (one, harm, me) => minds.wounds(one, harm, { x: him_.x, z: him_.z, him: true, at: me }),
    ready: () => made.joins(group), dispose() { for (const one of Object.values(drawn)) one.dispose(); group.removeFromParent(); },
  };
};
