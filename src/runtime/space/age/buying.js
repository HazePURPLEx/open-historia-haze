/*! Open Historia — buying and selling by the load, wherever a ship can dock and there is a market © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The goods are the lines everybody in space lives by (lines.js), and what he buys goes into the hold of the ship he flies (hold.js). A load costs less round a world that
// is rich in it and more round one that is poor in it, so there is always something worth taking somewhere else. He buys and sells at the same price, as much as his ship holds.
// The three numbers are the Rules & AI page's (rules/numbers.js STATION_NUMBERS). Nothing is told to the AI. Pure.
import { fortuneOf, withMoneyIn } from "../purse.js";
import { ruleNumber } from "../../rules/numbers.js";
import { pay } from "../program.js";
import { holdOf, holdRoom, withLoaded, withUnloaded } from "./hold.js";
import { lineStage } from "./economy.js";
import { goodAt, LINES, richOf } from "./lines.js";
import { placesNow } from "./law.js";
import { ageOf } from "./record.js";
import { shipWithHim } from "./shipStays.js";
import { doesAt } from "./stations.js";

export const TRADED = Object.freeze(LINES.filter((line) => !line.stays));
const lineOf = (key) => TRADED.find((one) => one.key === key);
const worldAt = (world, at, date) => (at === "earth" ? "earth" : placesNow(world, date).find(({ id }) => id === at)?.world || "");
/** What a load of it costs there on a day, in pounds, or null where nobody trades in it. `at`: the id of a place. */
export const priceAt = (world, at, key, date) => {
  const line = lineOf(key), round = worldAt(world, at, date); if (!line || !round) return null;
  const rich = richOf(round)?.[key] ?? 1, part = rich > 1.5 ? ruleNumber(world, "s-cheap") : rich < 0.67 ? ruleNumber(world, "s-dear") : 100;
  return Math.round((ruleNumber(world, "s-load") * 1e6 * 1.5 ** lineStage(world, line, date) * part) / 100);
};
/** The market of a place: [{ key, name, price, has: loads of his own in the ship, cheap, dear }]. */
export const marketAt = (world, at, date) => TRADED.map((line) => ({ key: line.key, name: goodAt(line, lineStage(world, line, date)), price: priceAt(world, at, line.key, date), rich: richOf(worldAt(world, at, date))?.[line.key] ?? 1, has: holdOf(world).filter((one) => one.key === line.key && !one.job).reduce((sum, { many }) => sum + many, 0) })).filter(({ price }) => price !== null).map(({ rich, ...one }) => ({ ...one, cheap: rich > 1.5, dear: rich < 0.67 }));
const open = (world, at, date) => (!doesAt(world, at, date).includes("market") ? "Nobody trades here." : ageOf(world).pilot && !shipWithHim(world, date) ? "Your ship isn't here." : "");
/** So many loads into his ship. { world } or { world, problem }. */
export const withBought = (world, player, { at, key, many }, when) => {
  const price = priceAt(world, at, key, when.date), loads = Math.floor(Number(many) || 0), shut = open(world, at, when.date); if (shut || price === null) return { world, problem: shut || "Nobody sells that here." }; if (loads < 1) return { world, problem: "Choose how much." };
  const aboard = withLoaded(world, { key, many: loads, from: at, paid: price * loads }); if (aboard.problem) return { world, problem: aboard.problem };
  const line = lineOf(key), paid = pay(aboard.world, player, price * loads, `${loads} ${loads === 1 ? "load" : "loads"} of ${goodAt(line, lineStage(world, line, when.date)).toLowerCase()}`, when.date); return paid.problem ? { world, problem: paid.problem } : { world: paid.world };
};
/** So many of his own loads out of it. What he carries for somebody else is not his to sell. */
export const withSold = (world, player, { at, key, many }, when) => {
  const price = priceAt(world, at, key, when.date), shut = open(world, at, when.date); if (shut || price === null) return { world, problem: shut || "Nobody buys that here." };
  const gone = withUnloaded(world, (one) => one.key === key && !one.job, Math.floor(Number(many) || 0)); if (!gone.many) return { world, problem: "You have none of it with you." };
  const line = lineOf(key); return { world: withMoneyIn(gone.world, player, { amount: price * gone.many, text: `Sold ${gone.many} ${gone.many === 1 ? "load" : "loads"} of ${goodAt(line, lineStage(world, line, when.date)).toLowerCase()}`, date: when.date }).world, many: gone.many };
};
/** How many loads he could buy at most: by his money, and by the room in his ship. */
export const mostOf = (world, player, price) => { const has = fortuneOf(world, player), pays = Number.isFinite(has) && has !== null ? Math.floor(has / Math.max(1, price)) : 1e6; return Math.max(0, Math.min(pays, holdRoom(world), 1e6)); };
