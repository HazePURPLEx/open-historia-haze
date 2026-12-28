/*! Open Historia — his plots of land as the AI is told of them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One line a plot, in the words HazePURPLEx said yes to (2026-12-28). Told to time skips and to the Advisor, only while he has plots. Read-only: what he
// buys, builds and sells is done on the Atlas. A skip isn't told of those a secret identity of his has: they would give away who that is. Pure.
import { addGameDays, formatGameDateReadable } from "./gameDates.js";
import { plotHolder, PLOT_USES, plotRent, plotSize, plotsOf, plotWorth, pounds, ratesAt } from "./plots.js";
import { tableProvince } from "./regions/provinces.js";

const floorsSaid = (many) => `${many} ${many === 1 ? "floor" : "floors"}`;
// i18n-ignore: the model's instructions, never shown.
const lineOf = (world, plot, date) => {
  const { build, use, units } = plot, place = tableProvince(plot.place)?.name, at = `- ${plot.name}${place ? `, ${place}` : ""}: ${plotSize(plot.m2)}.`;
  if (build) return `${at} ${PLOT_USES[build.use].name} being built, ${floorsSaid(build.floors)}, ready ${formatGameDateReadable(addGameDays(date, Math.ceil(build.days - build.done)), "MMMM YYYY")}.`;
  const rates = ratesAt(world, plot, date), rent = plotRent(world, plot, rates);
  return `${at}${use ? ` ${PLOT_USES[use].name}, ${floorsSaid(plot.floors)}${units ? `, ${units.toLocaleString("en-GB")} homes` : ""}.` : ""} Worth ${pounds(plotWorth(world, plot, rates))}${rent >= 1 ? `, rent ${pounds(rent)} a year` : ""}.`;
};
// i18n-ignore: the model's instructions, never shown.
export const plotsBlock = (world, date, { skip = false } = {}) => {
  const plots = plotsOf(world).filter((plot) => !skip || !plotHolder(world, plot));
  return plots.length ? ["Land he owns (the game keeps it; don't change it or its money):", ...plots.map((plot) => lineOf(world, plot, date))].join("\n") : "";
};
