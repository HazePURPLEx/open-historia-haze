/*! Open Historia — credits, the money of the markets in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What he has is `age.credits`, a whole number, none in a game from before there were any. Everything that is priced in credits is paid, earned, counted and said here and nowhere
// else, so that another part of space can go over to them by asking this file for its money instead of purse.js. What one is worth in the money of home is on the Rules & AI page
// (`s-credit`). Nothing is told to the AI. Pure.
import { ruleNumber } from "../../rules/numbers.js";
import { ageOf, withAge } from "./record.js";

const whole = (value) => Math.round(Number(value) || 0);
export const creditsOf = (world) => Math.max(0, whole(ageOf(world).credits));
/** What one is worth in the money of home. */
export const creditWorth = (world) => Math.max(0.01, ruleNumber(world, "s-credit"));
/** "1,250 cr". */
export const creditsSaid = (value) => `${whole(value).toLocaleString("en-GB")} cr`;
/** So many more. */
export const withCreditsIn = (world, amount) => (whole(amount) > 0 ? withAge(world, () => ({ credits: creditsOf(world) + whole(amount) })) : world);
/** So many paid: { world } or { world, problem }. */
export const withCreditsOut = (world, amount) => {
  const asks = Math.max(0, whole(amount)), has = creditsOf(world); if (asks > has) return { world, problem: `It costs ${creditsSaid(asks)}, and you have ${creditsSaid(has)}.` };
  return { world: asks ? withAge(world, () => ({ credits: has - asks })) : world };
};
