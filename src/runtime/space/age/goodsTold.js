/*! Open Historia — his rare goods, as the galaxy Advisor is told of them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner's yes of 28 December 2026 to these words. For the galaxy Advisor's own chat and nobody else (galaxyAdvisor.js): what each good does and the orders
// for them (done in orders.js), and what he has of them today, never longer than GOODS_MOST. Pure. i18n-ignore: model instructions.
import { coined, creditsShort } from "../coins.js";
import { bidsFor, chartPrice, nextChart, relicsOf, showrooms } from "./relics.js";
import { canMake, fuelBuyers, MADE_OF } from "./spareGoods.js";
import { crystalPrice, hasOf, holesNear, loadsSaid, WARES } from "./wares.js";

export const GOODS_MOST = 430;
export const GOODS_ORDERS = `[SPACE] sow | world: <name> | loads: <n>
[SPACE] crystals | do: build works or use | where: <black hole> | loads: <n>
[SPACE] chart
[SPACE] relic | name: <relic> | do: sell, show or put away | to: <country that bids, or a home of his>
[SPACE] make | what: feast food or starlight fuel | loads: <n>
[SPACE] feast | to: <faction>
[SPACE] fuel | to: <country> | do: begin or stop
Rare goods: living seeds turn a world green sooner, black hole crystals speed up his research, a star chart leads to a world with relics, feast food makes a faction like him better, and countries pay for starlight fuel each month.`;

const pounds = coined((value) => { const [size, letter] = [[1e12, "tn"], [1e9, "bn"], [1e6, "m"], [1, ""]].find(([each]) => value >= each) || [1, ""]; return `${Number((value / size).toPrecision(3))}${letter}`; });
const lower = (text) => text.slice(0, 1).toLowerCase() + text.slice(1);
const and = (rows) => (rows.length > 1 ? `${rows.slice(0, -1).join(", ")} and ${rows.at(-1)}` : rows[0] || "");
const few = (rows, most, between = ", ") => { const left = rows.length - most; return left > 0 ? `${rows.slice(0, most).join(between)}${between}${left} more` : rows.join(between); };

/** What he has of them, what he could make or buy, and who bids: "" where there is nothing of it. */
export const goodsCount = (world, date) => {
  const has = Object.values(WARES).filter(({ key }) => hasOf(world, key) > 0).map(({ key, name }) => `${lower(name)} ${loadsSaid(hasOf(world, key))}`), make = Object.keys(MADE_OF).map((key) => [key, canMake(world, key, date)]).filter(([, many]) => many > 0).map(([key, many]) => `${loadsSaid(many)} of ${lower(WARES[key].name)}`);
  const holes = holesNear(world), works = holes.filter(({ on }) => on).map(({ hole }) => hole.name), could = holes.filter(({ on }) => !on).sort((a, b) => b.loads - a.loads).map(({ hole }) => hole.name), rooms = showrooms(world), buys = fuelBuyers(world, date).map(({ country }) => country);
  const relics = relicsOf(world).map((one) => { const home = rooms.find(({ id }) => id === one.home), bid = home ? null : bidsFor(world, one.id, date)[0]; return `${one.name}${home ? `, on show in ${home.name}` : bid ? `, best bid ${pounds(bid.amount)} from ${bid.who}` : ""}`; });
  const said = (most) => [
    has.length ? `${and(has)}.` : "", make.length ? `He can make ${and(make)}.` : "",
    works.length || could.length ? `Crystal works: ${[works.length ? few(works, most) : "none", could.length ? `could be built at ${few(could, most)} for ${creditsShort(crystalPrice(world))}` : ""].filter(Boolean).join("; ")}.` : "",
    nextChart(world, date) ? `Next star chart ${creditsShort(chartPrice(world))}.` : "", relics.length ? `Relics: ${few(relics, most, "; ")}.` : "", buys.length ? `Buying starlight fuel: ${few(buys, most)}.` : "",
  ].filter(Boolean).join(" ");
  for (let most = 5; most >= 0; most -= 1) { const text = said(most); if (!text) return ""; if (text.length + 12 <= GOODS_MOST || !most) return `Rare goods: ${text}`; }
  return "";
};
