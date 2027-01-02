/*! Open Historia — the parts the space age is made of © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { battlesPart } from "./battles.js";
import { COLONIES } from "./colony.js";
import { CREW } from "./crewed.js";
import { ECONOMY } from "./economy.js";
import { designPart } from "./design.js";
import { fleetPart } from "./fleets.js";
import { novaPart } from "./nova.js";
import { salesPart } from "./sales.js";
import { himPart } from "./him.js";
import { hurnPart } from "./throneHurn.js";
import { governmentsPart } from "./governments.js";
import { comersPart } from "./comes.js";
import { lifePart } from "./lifeFound.js";
import { GOVERNORS } from "./governors.js";
import { GREEN } from "./green.js";
import { GALAXY } from "./galaxy.js";
import { STAR_GATES } from "./starMap.js";
import { backersPart } from "./backers.js";
import { countriesPart } from "./programmes.js";
import { lissPart } from "./liss.js";
import { meetingsPart } from "./meetings.js";
import { LEGEND } from "./legend.js";
import { NAMES } from "./names.js";
import { newsPart } from "./news.js";
import { portPart } from "./portBuilt.js";
import { choicesPart } from "./choices.js";
import { factionPart } from "./factions.js";
import { farPiratesPart } from "./farPirates.js";
import { pilotPart } from "./pilot.js";
import { jobsPart } from "./jobs.js";
import { powersPart } from "./powers.js";
import { lairsPart } from "./lairs.js";
import { policePart } from "./police.js";
import { piratesPart } from "./pirates.js";
import { STANDS } from "./stands.js";
import { stationsPart } from "./stations.js";
import { surprisesPart } from "./surprises.js";
import { treePart } from "./tree.js";
import { vaultPart } from "./vault.js";
import { relicsPart } from "./relics.js";
import { sparePart } from "./spareGoods.js";
import { waresPart } from "./wares.js";
import { weaponsPart } from "./weapons.js";
import { worksPart } from "./works.js";
import { youngPart } from "./young.js";
import { ownersPart } from "../owners/months.js";

// Each part is an object its own file gives, and is put in this list, in the order they are worked out on a day. settle.js and money.js go
// through it and know nothing of what is in them.
//
//   key
//   begin(world, player, from)                       what it wants to know as it stood when the skip began (his pace): kept for all of the skip
//   nextDay(age, from, kept)                         the next day after `from` on which something of it happens, or ""
//   onDay(world, day, { from, player, kept, paid, room })
//                                                    { world, happened: [rows] }: all that is due by `day`. `from` is the last day worked out to,
//                                                    `paid`: how many of the days since then the rows that `wait` were paid for: { space, home }
//                                                    `room(world)`: how many more things may be asked of him this month (waiting.js)
//   after(world, day, kept)                         once all parts have had that day: to look at what the days after go by
//   month(world, date)                               [{ key, name, amount }], thousandths of a credit a month, less than nothing for what it costs. `home`: money of home
//                                                    `waits`: taken after all the rest, a whole day of it or none (research)
//   moved(was, now, world)                           lines for the history of changes, from the two records (ageOf)
//   first                                            its lines stand before those of all other parts: what he ordered, before what came of it
//
// All but `key` may be left out. Two rules keep a year in one skip and in 365 the same:
//   1. onDay is called for every part on each day that any part has something, AND on a skip's last day, whatever that is. So a part that moves a
//      little every day (a technology, a world turning green) adds what the days since `from` bring, in whole small steps (a millionth, say), never
//      a share worked out afresh; and does nothing twice.
//   2. What `month` reads changes only on a day `nextDay` gave (a birth on the first of the month, a ship on the day it comes).
// (A function and not a list: the parts' files ask for one another, and must all have been read first. The tree
// stands before the fleets, and so do the Vault and the gates: an engine found on a day, or a gate that opens, is theirs that same day. And the ships before the colonies:
// the people they bring that day are on the ground when their colony is looked at. What was made and used in a month is counted
// just before the colonies, which grow by it, and the worlds have turned greener before either: both go by how
// green they are that day. Pirates and storms after the ships have moved and the month's goods have gone. Governors look at their worlds once that is done. The galaxy after all of those: a region begins with a colony, or with a technology, of the same day; and the pirates out there after it.
// Those who come to want something of their own after that, and what lives on the worlds reached that day, and whoever isn't of the Earth, after them. Then his admirals and governors, who are known for what came of all of it; the crews of his ships after them; his legend, which has the great days of it, and whoever is by then better known than he is. What is told of life there, and what he is asked, come after all that happened that day.)
const PARTS_OF = () => [treePart, vaultPart, STAR_GATES, fleetPart, designPart, salesPart, GREEN, waresPart, sparePart, ECONOMY, piratesPart, battlesPart, surprisesPart, COLONIES, relicsPart, GOVERNORS, himPart, pilotPart, stationsPart, novaPart, countriesPart, backersPart, portPart, GALAXY, worksPart, weaponsPart, farPiratesPart, factionPart, lifePart, youngPart, meetingsPart, comersPart, powersPart, lissPart, hurnPart, governmentsPart, policePart, lairsPart, jobsPart, NAMES, CREW, LEGEND, STANDS, newsPart, choicesPart];
// Somebody else with a book of their own (owners/books.js) lives by the few that make a settler: what is put to the player, told of them or happens to them alone is not for others.
const OTHERS_OF = () => [treePart, STAR_GATES, fleetPart, designPart, GREEN, ECONOMY, COLONIES, GOVERNORS, GALAXY];
let stand = null;
// (The others' months go on from the player's own days, after all else of a first of the month.)
export const partsOf = (world = null) => (world?.spaceBook ? OTHERS_OF() : stand || (world?.spaceOwners ? [...PARTS_OF(), ownersPart] : PARTS_OF()));
// For tests only: other parts in their place, until it is called again with nothing.
export const standInParts = (parts = null) => { stand = parts; };
