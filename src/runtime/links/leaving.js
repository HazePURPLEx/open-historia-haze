/*! Open Historia — a bad life at home sends settlers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where the support or the stability of the country his rockets fly from is low, more of its people want to live up there, and pay less to go: the three numbers
// are on the Rules & AI page (rules/numbers.js). Read of the country as it stands, and nobody is taken from it. Pure; nothing of it is told to the AI.
import { feelingOf } from "../countrySums.js";
import { settlersFrom } from "../religions/settlers.js";
import { ruleNumber } from "../rules/numbers.js";

const AS_EVER = Object.freeze({ country: "", more: 1, fare: 1 }), known = new WeakMap();
// { country, more, fare }: how many times as many ask to go, and what part of the fare they pay; `country` "" where life there is good enough.
export const leaving = (world) => {
  if (!world?.hisSpace || typeof world !== "object") return AS_EVER;
  if (!known.has(world)) known.set(world, worked(world));
  return known.get(world);
};
const worked = (world) => {
  const country = settlersFrom(world), under = ruleNumber(world, "l-unhappy"), { support, stability } = (country && under > 0 && feelingOf(world, country)) || {};
  return [support, stability].some((one) => Number.isFinite(one) && one < under) ? Object.freeze({ country, more: 1 + ruleNumber(world, "l-leave") / 100, fare: 1 - Math.min(100, ruleNumber(world, "l-fare")) / 100 }) : AS_EVER;
};
