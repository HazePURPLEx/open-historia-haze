/*! Open Historia — the ground a satellite passes over © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A satellite goes round in a tilted circle while the Earth turns under it, so the ground beneath it is a wave between two latitudes, a little further west
// each time round. Pure.
const DEG = Math.PI / 180;
const chance = (id, what) => { let hash = 2166136261; for (const letter of `${id}|${what}`) { hash ^= letter.charCodeAt(0); hash = Math.imul(hash, 16777619); } return ((hash >>> 0) % 100000) / 100000; };
const wrap = (lng) => ((((lng + 180) % 360) + 360) % 360) - 180;
// How far the Earth turns under one round of 95 minutes, in degrees.
export const WEST = 23.8;
// One's own way round: { tilt, node (where it crosses the Equator going north), start }, always the same for the same one.
export const trackOf = (id) => ({ tilt: 34 + 60 * chance(id, "tilt"), node: chance(id, "node") * 360 - 180, start: chance(id, "start") * Math.PI * 2 });
export const groundUnder = ({ tilt, node, start }, turn) => { const at = start + turn, lat = Math.asin(Math.sin(tilt * DEG) * Math.sin(at)) / DEG, along = Math.atan2(Math.cos(tilt * DEG) * Math.sin(at), Math.cos(at)) / DEG; return { lng: wrap(node + along - (WEST * turn) / (Math.PI * 2)), lat }; };
// The way round of one that has just gone up from a place: over it at the beginning, heading north and east.
export const trackFrom = (id, lng, lat) => { const tilt = Math.min(98, Math.max(Math.abs(lat) + 4, trackOf(id).tilt)), start = Math.asin(Math.max(-1, Math.min(1, Math.sin(lat * DEG) / Math.sin(tilt * DEG)))), along = Math.atan2(Math.cos(tilt * DEG) * Math.sin(start), Math.cos(start)) / DEG; return { tilt, start, node: wrap(lng - along) }; };
