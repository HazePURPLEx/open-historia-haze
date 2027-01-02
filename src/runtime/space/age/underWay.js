/*! Open Historia — the finds under way on the space tree and its lines of the Earth © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For the page of Science that shows what is being worked on (Game/GameUI/science/WorkingOn.jsx), beside what is paid for there. Nothing is told to the AI. Pure.
import { ageTechs, daysLeft, EARTH_LINES, SPACE_LINES, stepOf } from "./tree.js";

/** [{ name, side, days }], the soonest first. `days`: null while nothing is spent on it. What his own labs are at (science.js) isn't in it. */
export const findsUnderWay = (world, player, date) => (world ? [...ageTechs(world), ...SPACE_LINES.map((line) => ({ ...stepOf(world, line), side: "space" })), ...EARTH_LINES.map((line) => ({ ...stepOf(world, line), side: "earth" }))] : [])
  .filter((one) => one.status === "going" && !one.science).map(({ name, side }) => ({ name, side, days: daysLeft(world, player, name, date) })).sort((a, b) => (a.days ?? Infinity) - (b.days ?? Infinity) || (a.name < b.name ? -1 : 1));
