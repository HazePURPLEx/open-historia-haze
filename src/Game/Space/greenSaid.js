/*! Open Historia — making a world green, in words © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What moves each bar, or what it is waiting for, from green.js's greenOn. Pure.
import { BARS } from "../../runtime/space/age/green.js";
import { LINES } from "../../runtime/space/age/lines.js";
const MOVES = Object.freeze(["Air works thicken it", "Mirrors in orbit warm it", "Builders bring down ice", "Moss, then grass, then forest"]);
const yearly = (value) => (value >= 10 ? String(Math.round(value)) : value.toFixed(1).replace(/\.0$/, ""));
// What a bar takes, and how much of it there is.
const WORDS = Object.freeze({ energy: "power", building: "metal", ships: "fuel", people: "food" });
const lineSaid = (n) => WORDS[BARS[n][2]] || LINES.find(({ key }) => key === BARS[n][2])?.name.toLowerCase() || "goods";
const takenSaid = ({ takes = [], shares = [] }, n) => (!(takes[n] > 0) ? "" : ` It takes ${takes[n] >= 1 ? Math.round(takes[n]).toLocaleString("en-GB") : "less than one"} ${Math.round(takes[n]) > 1 ? "loads" : "load"} of ${lineSaid(n)} a month${shares[n] >= 0.995 ? "." : shares[n] >= 0.005 ? `, and gets ${Math.max(1, Math.round(shares[n] * 100))}% of that.` : ", and there is none to spare."}`);
// { text, tech }: `tech` where something has to be found first.
export const barSaid = (now, n) => {
  const why = now.lacks.bars[n], held = n === 3 && now.bars[3] >= Math.min(now.bars[0], now.bars[2]) - 1e-6;
  if (now.bars[n] >= 100) return { text: "As much as it needs.", tech: "" };
  if (why === "works") return { text: `${MOVES[n]}.${now.pace.some(Boolean) ? " Nothing is at work here yet." : ""}`, tech: "" }; // (With nothing at work on any of them, one line under them says so.)
  if (why === "builder") return { text: `${MOVES[n]}. Send a fleet with a Builder in it.`, tech: "" };
  if (why === "people") return { text: `${MOVES[n]}. It takes ${lineSaid(n)}, and nobody of yours lives round this star to make it.`, tech: "" };
  if (why) return { text: `Find ${why} first.`, tech: why };
  if (now.lacks.world) return { text: `${MOVES[n]}.`, tech: "" };
  return { text: held ? `${MOVES[n]}. It goes as far as air and water do.` : `${MOVES[n]}: ${yearly(now.pace[n])} more a year.${takenSaid(now, n)}`, tech: "" };
};
export const worksSaid = (ground, builders) => {
  const parts = [...(ground ? [`${Math.max(1, Math.round(ground))} Air works`] : []), ...(builders ? [builders === 1 ? "1 Builder" : `${builders.toLocaleString("en-GB")} Builders`] : [])];
  return parts.length ? `${parts.join(" and ")}.` : "Nothing yet. Air works on the ground do it, and Builders sent there.";
};
// Real names, of the low ground where the sea of each comes first: he may take one, or write his own.
export const SEA_NAMES = Object.freeze({ mars: ["Vastitas Borealis", "Acidalia", "Utopia", "Chryse"], moon: ["Mare Imbrium", "Mare Tranquillitatis", "Mare Serenitatis"], venus: ["Atalanta", "Guinevere", "Sedna"], saturn: ["Kraken Mare", "Ligeia Mare"], mercury: ["Caloris", "Borealis"], jupiter: ["Valhalla", "Asgard"] });
// What it takes before anything can be changed there, in a line: the technologies he hasn't found, the world's own first. "" once he has them all.
export const takesSaid = (now) => {
  const lacks = [now.lacks.world, ...now.lacks.bars.filter((one) => one && !["works", "builder", "people"].includes(one))].filter(Boolean); if (!now.next || !lacks.length) return "";
  return `You can change it once you have ${lacks.length > 1 ? `${lacks.slice(0, -1).join(", ")} and ${lacks.at(-1)}` : lacks[0]}.`;
};
