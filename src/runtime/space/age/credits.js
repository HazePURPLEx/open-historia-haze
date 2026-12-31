/*! Open Historia — credits, the money of the markets in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What he has is `age.credits`, none in a game from before there were any. A market reckons in whole credits. Everything else beyond the Earth (ships, crews, jobs, colonies,
// stations, research, great works) reckons its sums in thousandths of a credit (coins.js), and is paid and earned by the four at the end, which stand to credits as purse.js stands
// to the money of home. Nothing is ever changed for him by itself: he changes money at a market or on the Space screen (buying.js). What one is worth in the money of home is on the
// Rules & AI page (`s-credit`). Pure.
import { ruleNumber } from "../../rules/numbers.js";
import { creditsApart, PER_CREDIT } from "../coins.js";
import { fortuneOf, isCountrys, withFortune, withMoneyIn, withMoneyOut } from "../purse.js";
import { ageOf, withAge } from "./record.js";

const whole = (value) => Math.round(Number(value) || 0), fine = (value) => Math.round(value * 1e5) / 1e5;
const exact = (world) => Math.max(0, Number(ageOf(world).credits) || 0), put = (world, credits) => withAge(world, () => ({ credits: Math.max(0, fine(credits)) }));
export const creditsOf = (world) => Math.floor(exact(world) + 1e-6);
/** What one is worth in the money of home. */
export const creditWorth = (world) => Math.max(0.01, ruleNumber(world, "s-credit"));
/** "1,250 cr". */
export const creditsSaid = (value) => `${whole(value).toLocaleString("en-GB")} cr`;
/** So many more. */
export const withCreditsIn = (world, amount) => (whole(amount) > 0 ? put(world, exact(world) + whole(amount)) : world);
/** So many paid: { world } or { world, problem }. */
export const withCreditsOut = (world, amount) => {
  const asks = Math.max(0, whole(amount)), has = creditsOf(world); if (asks > has) return { world, problem: `It costs ${creditsSaid(asks)}, and you have ${creditsSaid(has)}.` };
  return { world: asks ? put(world, exact(world) - asks) : world };
};

// --- For all the rest of space, in thousandths of a credit ---------------------------------------------------------------------------------------------------
// (Whoever plays a country has one purse for all of it, and where the game keeps no fortune nothing is asked of anybody: there it is as purse.js has it.)
const byPurse = (world, player) => { const has = fortuneOf(world, player); return isCountrys(world, player) || has === null || !Number.isFinite(has); };
/** Whether what he has in space is counted by itself, beside his money of home. */
export const hasTwoPurses = (world, player) => !byPurse(world, player);
export const spaceHolds = (world, player) => (byPurse(world, player) ? fortuneOf(world, player) : exact(world) * PER_CREDIT);
export const withSpaceHeld = (world, player, change) => (byPurse(world, player) ? withFortune(world, player, change).world : change ? put(world, exact(world) + change / PER_CREDIT) : world);
export const withCreditsFor = (world, player, sum) => { if (byPurse(world, player)) return withMoneyIn(world, player, sum); const paid = Math.max(0, Number(sum?.amount) || 0); return { world: withSpaceHeld(world, player, paid), paid }; };
export const withCreditsPaid = (world, player, sum) => { if (byPurse(world, player)) return withMoneyOut(world, player, sum); const paid = Math.max(0, Number(sum?.amount) || 0); return { world: withSpaceHeld(world, player, -paid), paid }; };
/** What he presses a button for: { world } or { problem }. */
export const payCredits = (world, player, amount, text, date) => {
  const holds = spaceHolds(world, player);
  if (Number.isFinite(holds) && holds !== null && holds < amount) return { problem: `That costs ${creditsApart(amount, holds)}, and you have ${creditsApart(holds, amount)}.` };
  return { world: amount ? withCreditsPaid(world, player, { amount, text, date }).world : world };
};
