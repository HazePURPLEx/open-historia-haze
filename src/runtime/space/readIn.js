/*! Open Historia — which money this game's prices in space are read in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One person reads them with the sign their Fortune has in this scenario ("£" where it has none). A country, whose money is a share of its GDP (purse.js),
// reads them in the currency its economy is shown in (Settings), by the fixed rates of server/economicDisplayCurrency.js. Told of the game wherever it is
// opened, and where its days are worked out.
import { economicCurrencySymbol, economicDisplayRate } from "../../../server/economicDisplayCurrency.js";
import { personStatRow } from "../person.js";
import { sayIn } from "./coins.js";
import { isCountrys } from "./purse.js";

const coinOf = (world, game) => {
  const code = game?.economicDisplayCurrency;
  if (isCountrys(world, String(game?.country ?? ""))) return { before: economicCurrencySymbol(code), after: "", rate: economicDisplayRate(code) / economicDisplayRate("GBP") };
  const row = personStatRow(world?.person, world?.character?.settings?.fortuneStat ?? "fortune"), before = String(row?.prefix ?? ""), after = String(row?.suffix ?? "").replace(/^(?=\p{L})/u, " ");
  return before.trim() || after.trim() ? { before, after, rate: 1 } : null;
};
// The money it is now, in a word.
export const readIn = (world, game) => { const coin = coinOf(world, game); sayIn(coin); return coin ? `${coin.before}${coin.after}` : "£"; };
