/*! Open Historia — which countries border which, as the map last drew them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Beside a country that is all his the days are half (program.js daysFor), and only the map knows who is beside whom. It says so here each time it is
// drawn anew, so that what he orders by chat takes the days that its button says. Before any map, nobody borders anybody. Pure, but for that.
let touching = new Map();
export const bordersAre = (now) => { touching = now instanceof Map ? now : new Map(); };
export const bordering = (country) => [...(touching.get(country) || [])].filter(Boolean);
