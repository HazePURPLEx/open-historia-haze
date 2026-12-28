/*! Open Historia — what the dealers he buys from have come down for him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Beside the rest of his streets, so that it is undone with them (trade.js). Who they are, and what makes them come down, is talk/dealer.js's. Pure.
//   world.gangs.sellers   [{ id: a colony's id, name: theirs, off: hundredths off the price for him, on: the day they last came down }]
import { isCanonicalGameDate } from "../gameDates.js";
import { ruleNumber } from "../rules/numbers.js";
import { withGangs } from "./ground.js";

/** What they come down by each time, and at most, in hundredths of the price: his to change (rules/numbers.js COLONY_PEOPLE). */
export const comesDown = (world) => ({ each: ruleNumber(world, "t-down"), most: ruleNumber(world, "t-down-most") });
const list = (value) => (Array.isArray(value) ? value : []), clean = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
export const sellersKept = (raw) => list(raw).flatMap((one) => { const id = clean(one?.id, 60), off = Math.max(0, Math.min(100, Math.trunc(Number(one?.off)) || 0)); return id && off ? [{ id, name: clean(one.name, 60), off, on: isCanonicalGameDate(one.on) ? one.on : "" }] : []; });
const rowOf = (world, seller) => sellersKept(world?.gangs?.sellers).find((one) => one.id === seller.id && one.name === seller.name);
export const offFor = (world, seller) => rowOf(world, seller)?.off || 0;
export const lastDown = (world, seller) => rowOf(world, seller)?.on || "";
export const withOff = (world, seller, date) => withGangs(world, { sellers: sellersKept([...sellersKept(world?.gangs?.sellers).filter((one) => one.id !== seller.id), { id: seller.id, name: seller.name, off: Math.min(comesDown(world).most, offFor(world, seller) + comesDown(world).each), on: date }]) });
/** For the history of changes. */
export const sellersMoved = (before, after) => { const was = sellersKept(before?.sellers); return sellersKept(after?.sellers).filter((one) => was.find((old) => old.id === one.id && old.name === one.name)?.off !== one.off).map((one) => `${one.name} sells to you for ${one.off}% less`); };
