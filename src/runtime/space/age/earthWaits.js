/*! Open Historia — what waits while the Earth is stopped © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He stopped it and works in space (stopped.js). What he does on Earth waits, and says so in a line; whoever is up there with him hears him as ever.
// A leaf: every screen asks it. Pure.
import { upThere } from "../../schedule.js";

const fold = (value) => String(value ?? "").trim().toLowerCase();
export const isEarthStopped = (world) => Boolean(world?.hisSpace?.age?.stopped?.since);
export const EARTH_WAITS = Object.freeze({
  skip: "The Earth is stopped. Skip time in space, or start the Earth again.",
  order: "The Earth is stopped, so this waits until you start it again.",
  actions: "The Earth is stopped. What you write here is kept, and happens in your first skip after it goes on.",
  text: "The Earth is stopped, so only those who are with you can hear from you.",
  date: "The Earth is stopped, so dates and plans wait until you start it again.",
  advisor: "The Earth is stopped, so your Advisor waits until you start it again.",
  scene: "The Earth is stopped, so only those who are with you can be in a scene.",
});
// Whoever is up there with him, by name; null while the Earth goes round.
export const withHimNow = (world, date) => (isEarthStopped(world) ? upThere(world, date)?.with ?? [] : null);
// Whether all of them hear him now.
export const hearsHim = (world, date, names) => { const near = withHimNow(world, date)?.map(fold); return !near || names.every((name) => near.includes(fold(name))); };
