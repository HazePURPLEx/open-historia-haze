/*! Open Historia — the one line the AI has of what is his in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// All of the space age that is ever told to the AI: with each skip and with each message to his Advisor, once he has something up there, never longer than
// LINE_MOST characters (docs/integration/space-age/told.txt). Facts only: what he has, the biggest things that came about, and who needs it. What he
// researches, how far the countries are and what waits for him are never in it. Where he is himself stands with the rest of his life (whereHe.js).
//
// A skip's story is written before its days are worked out: so they are gone through on a copy first, and the story has what will really come about, on its
// day. i18n-ignore: model instructions. Pure.
import { diffGameDays, isGameDate } from "../../gameDates.js";
import { baseOn, handedOver, hasSpace, normalizeSpace, satellitesOn } from "../atWork.js";
import { placeSaid } from "../places.js";
import { withSameMap } from "../../polityIdentity.js";
import { spaceDays } from "../program.js";
import { isCountrys } from "../purse.js";
import { fleetsOf } from "./aloft.js";
import { TOLD as MAY } from "./dials.js";
import { factionsPiece } from "./factionsTold.js";
import { legendPiece } from "./legendTold.js";
import { namesPiece } from "./namesTold.js";
import { barsOf, stageOfWorld } from "./green.js";
import { governorSaid } from "./governed.js";
import { dealsOf } from "./programmes.js";
import { REGION_COUNT } from "./galaxyShape.js";
import { ageOf } from "./record.js";
import { coloniesOf } from "./standing.js";
import { leftWith } from "./theirs.js";
import { bigFirst } from "./whatHappened.js";

// (With the factions told of, at most PIECE_MOST more: factionsTold.js. And with who matters up there, at most NAMES_MOST more: namesTold.js. And with his legend, at most LEGEND_MOST more: legendTold.js.)
export const LINE_MOST = 457;
const count = (value) => Math.round(value).toLocaleString("en-GB"), many = (n, one) => `${count(n)} ${one}${n === 1 ? "" : "s"}`;
const HEAD = "[In space, kept by the game] ", END = "What is built, moved or found up there is the game's to say: tell it as it stands and never change it.";
const WORLD = Object.freeze({ rain: "with its first sea", green: "green", earth: "a second Earth" });
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const dayOf = (date, year) => { const [y, month, day] = date.split("-"); return `${Number(day)} ${MONTHS[Number(month) - 1]}${y === year ? "" : ` ${Number(y)}`}`; };
// (Only these are told: never what he finds, what countries do and ask, what he is to decide, where he is, or the small news of a month.)
const TOLD = new Set(["world", "stage", "star", "gate", "colony", "built", "dug", "founded", "arrived", "home", "region", "great", "galaxy"]);

const fit = (parts) => { for (const one of parts()) if (one.length <= LINE_MOST) return one; return ""; };
// (Medicine from his colonies is left out until the owner has seen what the AI would be told of it.)
const UNTOLD = "medicine";
// `to`: the days until then are still to come (a skip); without it the line looks back to `from`, the day the last one began.
export const spaceLine = (...of) => withSameMap(() => { const steps = spaceLineSteps(...of); let at = steps.next(); while (!at.done) at = steps.next(); return at.value; });
// The same, a stretch of days at a time, for a skip that lets the page go on meanwhile.
export const spaceLineSteps = function* (world, player, { date = "", from = date, to = "", factions = MAY.factions, names = MAY.names, legend = MAY.legend } = {}) {
  // (What a country has up there isn't told: these words are of one person, and no others are agreed.)
  if (!hasSpace(world) || !isGameDate(date) || isCountrys(world, player)) return "";
  // (Nothing is told of the Errant Moon, weapons.js.)
  const homes = [...coloniesOf(world, date).filter((one) => !one.moon && (!factions || !leftWith(world, one.id))).map((one) => ({ name: one.name, place: one.place, people: one.people, run: governorSaid(world, one.place) })), ...normalizeSpace(world.hisSpace).bases.filter((base) => !handedOver(base, date)).map((base) => ({ name: base.name, place: base.place, people: baseOn(base, date)?.people || 0 })).filter(({ people }) => people)].sort((a, b) => b.people - a.people);
  const fleets = fleetsOf(world).length, craft = Object.values(satellitesOn(world, date)).reduce((sum, one) => sum + one, 0);
  let after = world, since = from, until = date;
  if (isGameDate(to) && diffGameDays(date, to) > 0) { try { after = (yield* spaceDays(world, player, date, to)).world; } catch { after = world; } since = from; until = to; }
  const big = since < until ? bigFirst(after, { from: since, to: until }).filter((row) => TOLD.has(row.what)) : [];
  const regions = Object.keys(ageOf(world).regions || {}).filter((n) => !factions || !leftWith(world, `r${n}`)).length;
  const piece = `${factionsPiece(after, until, { from: since, on: factions })}${namesPiece(after, { on: names })}${legendPiece(after, { on: legend })}`;
  if (!homes.length && !fleets && !craft && !big.length && !piece) return "";
  const year = until.split("-")[0], needs = new Map();
  for (const one of ageOf(world).sells.filter((each) => each.country && each.on <= date && UNTOLD !== each.what)) needs.set(one.country, one.what);
  for (const one of dealsOf(world, "", date)) if (!needs.has(one.country)) needs.set(one.country, one.kind === "ride" ? "rides" : one.kind === "seat" ? "room" : one.kind);
  const homeSaid = (one, full) => `${one.name} ${one.place === "orbit" ? "in orbit" : `on ${placeSaid(one.place)}${full && WORLD[stageOfWorld(barsOf(world, one.place, date)).key] ? `, ${WORLD[stageOfWorld(barsOf(world, one.place, date)).key]}` : ""}`}, ${many(one.people, "person").replace("persons", "people")}${full && one.run ? `, run by ${one.run === "your robots" ? "his robots" : one.run}` : ""}`;
  const line = ({ homesMost, full, bigMost, needsMost }) => {
    const shown = homes.slice(0, homesMost).map((one) => homeSaid(one, full)), more = homes.length - shown.length, has = [
      homes.length ? (homes.length === 1 && shown.length ? shown[0] : `${homes.length} bases and colonies${shown.length ? ` (${shown.join("; ")}${more ? `; ${more} more` : ""})` : ""}`) : "", regions ? `people in ${regions} of the galaxy's ${REGION_COUNT} regions` : "", fleets ? many(fleets, "fleet") : "", craft ? many(craft, "satellite") : ""].filter(Boolean);
    const said = big.slice(0, bigMost).sort((a, b) => (a.on < b.on ? -1 : 1)).map((row) => `${row.says.split(/[:.]/)[0].replace(/^Your /, "His ").replace(/\byour\b/g, "his")} (${dayOf(row.on, year)})`), asks = [...needs].slice(0, needsMost).map(([country, what]) => `${country} (${what})`);
    return `${HEAD}${has.length ? `He has ${has.join(", ")}. ` : ""}${said.length ? `${to ? "In these days" : "Since last time"}: ${said.join("; ")}. ` : ""}${asks.length ? `Countries that need it: ${asks.join(", ")}. ` : ""}${END}`;
  };
  const base = fit(function* () {
    for (const [homesMost, full, bigMost, needsMost] of [[3, true, 2, 2], [3, true, 2, 0], [2, true, 2, 0], [2, false, 2, 0], [2, false, 1, 0], [1, false, 1, 0], [0, false, 1, 0], [0, false, 0, 0]]) yield line({ homesMost, full, bigMost, needsMost });
  });
  return base && piece ? `${base.slice(0, -END.length)}${piece}${END}` : base;
};
