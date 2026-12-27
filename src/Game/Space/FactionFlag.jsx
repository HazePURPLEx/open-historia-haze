/*! Open Historia — the flag of a faction up there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every faction has one of its own, always the same: its colours by when it came, its cut by its kind. The same colours mark what has gone its own way
// (theirs.js). Plain colours, side by side.
import React from "react";

const COLOURS = [["#1f6f78", "#f1ead8"], ["#a63d2f", "#f3d48a"], ["#28536b", "#e8b04a"], ["#3f6b3a", "#f4f1ea"], ["#c9772b", "#1c2a33"], ["#e6dcc3", "#96382c"], ["#17414a", "#8fc9bf"], ["#7a3b1d", "#efc77a"], ["#d9b13f", "#22313a"], ["#53707c", "#f7e9c9"], ["#8d2f3a", "#e9e2d0"], ["#2e4a2f", "#e3b651"]];
const numberOf = (id) => Math.max(0, (Number(String(id).split("-")[1]) || 1) - 1);
export const flagColours = (id) => COLOURS[numberOf(id) % COLOURS.length];
// (What is cut out of it, as the picture's own words: for the page, and for the cloth of the one on the ground.)
const five = [0, 1, 2, 3, 4].map((n) => { const turn = ((n * 72 - 90) * Math.PI) / 180; return `<circle cx="${(22 + 8.5 * Math.cos(turn)).toFixed(2)}" cy="${(15 + 8.5 * Math.sin(turn)).toFixed(2)}" r="2.6"/>`; }).join("");
const CUTS = { company: '<path d="M0 24 24 0h14L8 30H0z"/>', countries: five, city: '<path d="M0 20h44v10H0z"/><path d="M14 20a8 8 0 0 1 16 0z"/>', governor: '<path d="M10 25 22 13l12 12v-7L22 6 10 18z"/>', stars: '<circle cx="15" cy="15" r="6.5"/><circle cx="33" cy="9" r="2"/><circle cx="36" cy="21" r="2"/>' };
const drawn = ({ id, kind }) => { const [field, mark] = flagColours(id); return `<path d="M0 0h44v30H0z" fill="${field}"/><g fill="${mark}">${CUTS[kind] || CUTS.stars}</g>`; };
export const flagSrc = (one) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="264" height="180" viewBox="0 0 44 30">${drawn(one)}</svg>`)}`;
export function FactionFlag({ one, big = false }) {
  return <svg className="oh-faction-flag" data-big={big ? "" : undefined} viewBox="0 0 44 30" aria-hidden="true" dangerouslySetInnerHTML={{ __html: drawn(one) }} />;
}
