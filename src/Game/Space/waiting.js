/*! Open Historia — how many things wait for him on each page of Space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For the gold numbers of the menu (GameUI/menu/Menu.jsx) and of the tabs on a phone (SpaceMap.jsx): one count for both. No page and no picture here, so that the menu is there before Space is.
import { crewGone } from "../../runtime/space/age/crewed.js";
import { fleetsOf } from "../../runtime/space/age/aloft.js";
import { hasMet, othersOf, POWERS } from "../../runtime/space/age/others.js";
import { ownShips } from "../../runtime/space/age/pilot.js";
import { asksOf } from "../../runtime/space/age/programmes.js";
import { factionsOf } from "../../runtime/space/age/theirs.js";
import { choicesOf } from "../../runtime/space/age/waits.js";
import { warns, youngMet } from "../../runtime/space/age/young.js";

/** Those he has met that have a page. */
export const peoplesMet = (world, date) => othersOf(world).filter(({ id }) => POWERS[id] && hasMet(world, id, date));
/** Whether there is a crew to see to: a ship of his own, or somebody who was on one. */
export const hasCrew = (world) => ownShips(world).length > 0 || crewGone(world).length > 0;
/** Whether there is any ship of his to send somewhere, his own or a fleet: the Ships button (send/ShipsPanel.jsx). */
export const hasShips = (world) => Boolean(world?.hisSpace?.age) && (ownShips(world).length > 0 || fleetsOf(world).length > 0);
/** Those up there who ask him something. */
export const peopleWaiting = (world) => choicesOf(world).open.filter(({ kind }) => kind === "person" || kind === "leader" || kind === "stands").length;
/** How many of the young peoples may soon fight each other over his help. */
export const youngWarnings = (world, date) => youngMet(world, date).filter((one) => one.deal === "help" && warns(world, one)).length;
export const waitsInSpace = (world, date) => (world?.hisSpace?.age ? { countries: asksOf(world).length, factions: factionsOf(world).filter((one) => one.wants).length, people: peopleWaiting(world), life: date ? youngWarnings(world, date) : 0 } : { countries: 0, factions: 0, people: 0, life: 0 });
