/*! Open Historia — what is said over the ground of a colony © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Down on the ground he reads what changes something for him, at the place it is about: what is being built and when it is ready, a strike, those who
// rule themselves, a storm that keeps his ships in port, and who governs it. From the records alone. Pure.
import { districtOf } from "../../runtime/space/age/districts.js";
import { starAt } from "../../runtime/space/age/economy.js";
import { factionName } from "../../runtime/space/age/factions.js";
import { governorAt } from "../../runtime/space/age/governed.js";
import { isPlot, PLOTS_MOST, standsOn } from "../../runtime/space/age/plots.js";
import { stormSaid, surpriseOn } from "../../runtime/space/age/surprises.js";
import { factionAt, onStrike } from "../../runtime/space/age/theirs.js";
import { daySaid } from "./spaceView.js";

// (The year only where it is another one: they stand side by side.)
const soonSaid = (on, date) => (on.slice(0, 4) === date.slice(0, 4) ? daySaid(on).replace(/ \d+$/, "") : daySaid(on));
const PORTS = new Set(["port", "shipyard"]);
/** [{ at, text, tone }]: over the plot `at`, or over the whole town with -1, the most pressing first: that is the lowest. `tone`: "gold" being built, "red" what stands still, "left" theirs now, or "" . */
export const signsOf = (world, colony, date) => {
  const signs = [], faction = factionAt(world, colony.id), by = faction?.left ? null : governorAt(world, colony.place), storm = faction?.left ? "" : stormSaid(world, starAt(colony.place), date);
  if (faction?.left) signs.push({ at: -1, text: `${factionName(world, faction)}: they rule themselves`, tone: "left" });
  else if (faction?.goes) signs.push({ at: -1, text: `${factionName(world, faction)} leave on ${daySaid(faction.goes)}`, tone: "red" });
  else if (faction && onStrike(faction, date)) signs.push({ at: -1, text: `On strike until ${daySaid(faction.strike)}`, tone: "red" });
  if (storm) signs.push({ at: colony.plots.find((one) => PORTS.has(standsOn(one, date)))?.at ?? -1, text: storm, tone: "red" });
  if (by) signs.push({ at: -1, text: by.ai ? "Your AI governs here" : `${by.name} governs here`, tone: "" });
  const now = surpriseOn(world, date), farm = now?.kind === "crop" && now.at === colony.id ? colony.plots.find((one) => standsOn(one, date) === "farm") : null; if (farm) signs.push({ at: farm.at, text: "This harvest won't come in", tone: "red" });
  if (!faction?.left) for (const one of colony.plots) if (one.on > date) signs.push({ at: one.at, text: one.lost ? `No air: mended ${soonSaid(one.on, date)}` : `${districtOf(one.what).name}, ready ${soonSaid(one.on, date)}`, tone: one.lost ? "red" : "gold" });
  return signs;
};
// What they landed in stands there from the first day, beside the middle, and for as long as they have no other homes: a town began somewhere. It keeps no plot
// from him, and makes way for whatever he builds on its own. `is`: the ground as it is drawn, { plots, ... }; `home`: his there (settled.js homeAt).
const CAMPS = Object.freeze([5, 4, 6, 3, 2, 1]);
export const campedOn = (is, home, land, date) => {
  const plots = is.plots || []; if (!home || home.land !== land || !(home.since <= date) || !(home.people > 0) || plots.some(({ what }) => what === "homes")) return is;
  const at = CAMPS.find((each) => !plots.some((one) => one.at === each)); return at === undefined ? is : { ...is, plots: [...plots, { at, what: "camp" }] };
};
/** Where the flag of those who rule themselves stands: the first plot with nothing on it, or -1. */
export const flagPlot = (colony) => { const taken = new Set(colony.plots.map(({ at }) => at)); for (let at = 0; at < PLOTS_MOST; at += 1) if (isPlot(at) && !taken.has(at)) return at; return -1; };
