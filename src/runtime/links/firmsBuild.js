/*! Open Historia — his firms build his space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each firm of his that fits makes whatever he sends up or builds in space cheaper, and a part of what he pays is that firm's takings: the numbers are on the
// Rules & AI page (rules/numbers.js, "l-firm"). A firm fits by what it is on its record: a construction firm, a software studio, or a maker in one of FITS.
// What it has in other countries counts with it, as one firm. Only the player's: a book of somebody else's in space (owners/books.js) holds no firms. Pure;
// nothing of it is told to the AI.
import { withMoneyIn } from "../character.js";
import { SECTORS } from "../marketRegistry.js";
import { ruleNumber } from "../rules/numbers.js";
import { PER_CREDIT } from "../space/coins.js";
import { creditWorth, hasTwoPurses, payCredits } from "../space/age/credits.js";
import { isCountrys } from "../space/purse.js";
import { EARNING_STAGES, ownerOf, payerOf, shareOf, venturesOwners } from "../ventures.js";

const KINDS = new Set(["construction", "studio"]), FITS = new Set(["aerospace", "robotics", "energy", "semiconductors"]), LABELS = new Set(SECTORS.filter(({ key }) => FITS.has(key)).map(({ label }) => label));
const list = (value) => (Array.isArray(value) ? value : []);
// (A maker he bought has its sector's label as its `platform`: firmsForSale.js.)
const fits = (venture) => KINDS.has(venture?.kind) || (venture?.kind === "business" && LABELS.has(venture.platform));
// By the record of his firms, his own sheet and his name: a long skip asks for a price on nearly every day.
const kept = new WeakMap();
const his = (world) => {
  const record = world?.ventures, name = world?.person?.name || ""; if (!list(record?.ventures).some(fits)) return [];
  const had = kept.get(record); if (had && had.character === world.character && had.name === name) return had.firms;
  const owners = venturesOwners(world, name), all = list(record.ventures);
  const firms = all.filter((one) => fits(one) && EARNING_STAGES.includes(one.stage) && !(one.branchOf && all.some((each) => each.id === one.branchOf && each.stage !== "closed")) && ownerOf(one, owners) !== "other").map((one) => ({ id: one.id, name: one.name, to: payerOf(one, owners), cash: Boolean(one.cash), share: shareOf(one, owners) }));
  kept.set(record, { character: world.character, name, firms }); return firms;
};
/** The firms of his that build his space: [{ id, name }]. */
export const buildersOf = (world) => his(world).map(({ id, name }) => ({ id, name }));
/** How many of 100 they take off together, and how many of 100 each of them is paid. */
export const buildersDo = (world) => {
  const many = his(world).length, most = ruleNumber(world, "l-firm-most"); if (!many) return { off: 0, paid: 0 };
  return { off: Math.min(most, 100, many * ruleNumber(world, "l-firm")), paid: Math.min(Math.min(most, 100) / many, ruleNumber(world, "l-firm-paid")) };
};
/** What part of its price anything he builds or sends up costs him. */
export const builtFor = (world) => 1 - buildersDo(world).off / 100;
/** The world with his firms paid for their part of what he has just paid. `credits`: it was paid as what is beyond the Earth is, in thousandths of one. */
export const withBuildersPaid = (world, player, amount, date, { credits = false } = {}) => {
  const firms = his(world), { paid } = buildersDo(world); if (!(amount > 0) || !(paid > 0)) return world;
  const sum = (amount * (credits && hasTwoPurses(world, player) ? creditWorth(world) / PER_CREDIT : 1) * paid) / 100, state = isCountrys(world, player);
  return firms.reduce((now, { to, cash, share }) => (state && !to.company && !to.identity ? now : withMoneyIn(now, player, { amount: Math.round(sum * share * 100) / 100, text: "Work on your own space program", date, company: cash ? "" : to.company || "", to: to.identity || "", cash, taxable: !cash }).world), world);
};
/** payCredits for something built up there, and his firms paid for their part: { world } or { problem }. */
export const payBuilders = (world, player, amount, text, date) => { const paid = payCredits(world, player, amount, text, date); return paid.problem ? paid : { world: withBuildersPaid(paid.world, player, amount, date, { credits: true }) }; };
