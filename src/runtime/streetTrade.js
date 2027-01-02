/*! Open Historia — how busy a street is, and what that is worth to a business on it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// By what stands round a place on the street map: the shops, pubs, cafés, gyms and the like within a short walk. The three numbers are rules on the Rules & AI page. Pure.
import { ruleNumber } from "./rules/numbers.js";

export const STREET_KM = 0.3;
const DEGREE = 111.32;
/** How many of `places` ({ id, lng, lat }) are within STREET_KM of one of them, without it. */
export const standingNear = (place, places) => {
  const flat = Math.cos((place.lat * Math.PI) / 180);
  return places.filter((one) => one.id !== place.id && Math.hypot((one.lng - place.lng) * flat, one.lat - place.lat) * DEGREE <= STREET_KM).length;
};
/** 0 where nothing else is near, 1 on the busiest street. */
export const busyOf = (world, near) => Math.min(1, near / Math.max(1, ruleNumber(world, "n-street-full")));
/** How much of the usual trade one there has: 1 is the usual (ventures.js streetOf). */
export const streetAt = (world, near) => {
  const quiet = ruleNumber(world, "n-street-quiet") / 100, best = ruleNumber(world, "n-street-busy") / 100;
  return Math.max(0.01, quiet + (best - quiet) * busyOf(world, near));
};
/** In a word, for its card. */
export const streetSaid = (busy) => (busy >= 0.75 ? "A very busy street" : busy >= 0.4 ? "A busy street" : busy >= 0.15 ? "A street with some life" : "A quiet street");
