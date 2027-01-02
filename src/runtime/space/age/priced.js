/*! Open Historia — what a next step costs, in words © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For the rows of what he needs next (nextUp.js) and the lines over the Earth's maps (forEarth.js): two figures are enough there, and what he has is said
// only where it is less. A file of its own, so that neither asks for the other. Pure.
import { coined, credited, creditsWhole, wholeSaid } from "../coins.js";
import { fortuneOf } from "../purse.js";
import { spaceHolds } from "./credits.js";

const twoFigures = (value) => (value >= 1e12 ? `${Number((value / 1e12).toPrecision(2))}tn` : value >= 1e9 ? `${Number((value / 1e9).toPrecision(2))}bn` : value >= 1e6 ? `${Number((value / 1e6).toPrecision(2))}m` : `${Math.round(value >= 1e3 ? Number(value.toPrecision(2)) : value).toLocaleString("en-GB")}`);
export const money = coined(twoFigures), credits = credited(twoFigures);
// What he has to spend: without end in a game that doesn't count it.
const endless = (holds) => (Number.isFinite(holds) && holds !== null ? Math.max(0, holds) : Infinity);
export const holdsOf = (world, player) => endless(fortuneOf(world, player)), creditsHeld = (world, player) => endless(spaceHolds(world, player));
// (The bank alone pays for it, and the line on top counts his cash as well: so it says which.)
export const haveSaid = (holds) => `, and you have ${holds < 1e5 ? wholeSaid(holds) : money(holds)} in the bank`;
export const lacking = (holds, asks) => (holds < asks ? haveSaid(holds) : "");
export const price = (holds, asks) => `It costs ${money(asks)}${lacking(holds, asks)}.`;
// (Of research, which is paid for by the month.)
export const monthly = (holds, asks) => `It costs ${money(asks)} a month${lacking(holds, asks)}.`;
// The same in credits, for what is bought beyond the Earth.
export const haveCredits = (holds) => `, and you have ${holds < 1e8 ? creditsWhole(holds) : credits(holds)}`;
export const inCredits = (holds, asks) => `It costs ${credits(asks)}${holds < asks ? haveCredits(holds) : ""}.`;
export const creditsMonthly = (holds, asks) => `It costs ${credits(asks)} a month${holds < asks ? haveCredits(holds) : ""}.`;
