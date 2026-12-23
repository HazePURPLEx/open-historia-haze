/*! Open Historia — the places the AI is told of © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Three places of his country at the most, a line each, and only where there is something to say: where people work for him, where a war or
// bombs have been, and where something moved lately (docs/integration/regions/plan.md, "What the AI is sent"). Nothing where there is
// none. Never what only he sees (his/): that he is behind a thing, or how many follow him there, is not in it. Pure.
import { compareGameDates, addGameDays } from "../gameDates.js";
import { dayOf, figuresOf } from "./figures.js";
import { fromOf, staffBy } from "./days.js";
import { keptOf, regionsOf } from "./kept.js";
import { mapKnown, tableProvince } from "./provinces.js";
import { realCountry } from "./real.js";
import { REGION_STATS } from "./stats.js";
import { list } from "./words.js";

const MOST = 3, LATELY = 120;
// i18n-ignore: the model's own data.
const placesText = (world, country, date) => {
  const from = mapKnown(world) ? fromOf(world, country) : "";
  if (!from || !realCountry(from)) return [];
  const on = dayOf(world, date), staff = staffBy(world, country), since = addGameDays(on, -LATELY), figures = figuresOf(world, from, on);
  const moved = (id) => list(keptOf(world, id).log).filter((row) => row.what && compareGameDates(row.date, since) >= 0).length;
  const ids = Object.keys(regionsOf(world).kept).concat(Object.keys(staff)).filter((id, at, all) => all.indexOf(id) === at && tableProvince(id)?.from === from && figures.at.get(id)?.out !== null);
  const weigh = (id) => (staff[id] ? 4 : 0) + (keptOf(world, id).damage >= 5 ? 5 : 0) + Math.min(3, moved(id));
  return ids.filter((id) => weigh(id) > 0).sort((a, b) => weigh(b) - weigh(a) || (a < b ? -1 : 1)).slice(0, MOST).map((id) => {
    const here = figures.at.get(id), last = keptOf(world, id).log.filter((row) => row.what && compareGameDates(row.date, since) >= 0).at(-1);
    const facts = REGION_STATS.filter((stat) => stat.tell).flatMap((stat) => { const value = stat.of(here); return Number.isFinite(value) ? [stat.tell(value)] : []; });
    return `${tableProvince(id).name}: ${[...facts, here.backs[0] ? `backs the ${here.backs[0].name}` : ""].filter(Boolean).join(", ")}${last ? `. Lately: ${last.what.slice(0, 60)}` : ""}.`;
  });
};
export const skipRegionsBlock = (world, country, { date = "" } = {}) => { const lines = placesText(world, country, date); return lines.length ? `[Regions] ${lines.join(" ")}` : ""; };
export const advisorRegionsBlock = skipRegionsBlock;
