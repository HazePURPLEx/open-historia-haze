/*! Open Historia — who makes the pieces of a world's ground © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Some workers side by side (worker.js). Each is given one piece at a time, the most wanted first, so that what he has flown past is never made.
/** `world`: { maps, look, radius, airless, real (relief.js, where it was measured), towns: [what town.js townOn takes] }; `start`: gives a new worker; `many`: how many. */
export const createCrew = ({ world, start = () => new Worker(new URL("./worker.js", import.meta.url), { type: "module" }), many = Math.max(1, Math.min(3, (navigator.hardwareConcurrency || 4) - 2)) }) => {
  const free = [], all = [], going = new Set(), ready = [], { heights, rivers, base, water, lights } = world.maps, plain = ({ w, h, data }) => ({ w, h, data }); let list = [];
  // (One that is finished and not yet taken counts as being made: where pictures come slowly the same few would be made over and over.)
  const hand = () => { while (free.length && list.length) { const name = list.shift(); if (going.has(name)) continue; going.add(name); free.pop().postMessage({ name }); } };
  for (let n = 0; n < many; n += 1) { const one = start(); all.push(one); free.push(one); one.postMessage({ world: { ...world, maps: { heights: plain(heights), rivers: plain(rivers), base: { ...plain(base), merc: base.merc }, ...(water ? { water: plain(water) } : {}), ...(lights && world.real ? { lights: plain(lights) } : {}) } } }); one.onmessage = ({ data }) => { free.push(one); ready.push(data); hand(); }; }
  return { /** What is wanted now, the most wanted first: it takes the place of what was asked for before. */ ask(names) { list = names; hand(); }, /** The next finished piece, or nothing. */ take: () => { const one = ready.shift(); if (one) going.delete(one.name); return one; }, get waiting() { return list.length + going.size; }, dispose() { list = []; for (const one of all) one.terminate(); } };
};
