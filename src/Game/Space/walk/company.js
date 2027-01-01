/*! Open Historia — who is about in a colony of his, for whoever has him there on foot © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same for walking there (Walk.jsx) and for getting out of a landed ship (fly/Flight.jsx): the people of the save at the hour the clock says, and how each of them looks. It reads the save and writes nothing.
import { findPerson } from "../../../runtime/circle.js";
import { looksHere } from "../../../runtime/figureMatch.js";
import { hasOwnLook } from "../../../runtime/lookAlone.js";
import { getRuntimeValue } from "../../../runtime/runtimeStore.js";
import { looksOf } from "../../../runtime/sceneMoves.js";
import { asColony } from "../../../runtime/space/age/colony.js";
import { colonyBy } from "../../../runtime/space/age/standing.js";
import { everybodyNow } from "../../../runtime/talk/about.js";
import { partOfDay } from "../../../runtime/talk/where.js";
import { newcomer } from "../../../SceneMaker/js/people/newcomer.js";
import { timeNow } from "../../Live/clock.js";
import { dealerWears } from "../talk/looks.js";

/** 11.5 is half past eleven. */
export const hourNow = () => { const { hour, minute } = timeNow(); return hour + minute / 60; };
export const today = () => { const game = getRuntimeValue("game"); return { world: getRuntimeValue("world"), date: String(game?.gameDate ?? "").slice(0, 10), player: String(game?.country ?? "") }; };
/** How somebody of the city looks: as he made them or as their card says, a dealer dressed for standing about, and whoever he doesn't know as their name makes them. */
export const looksIn = (made, { world, player, date }) => { const ages = looksHere(world, player, date); return (one) => { const own = one.drawn === "her" && (hasOwnLook(made, one.name) || findPerson(world?.circle, one.name, { loose: false })) ? looksOf(made, [one.name], null, ages)[0] : null, look = own || ages.born(made, one.drawn, one.name) || newcomer(one.drawn, one.name, { age: one.age }); return one.kind === "dealer" ? { ...look, look: dealerWears(look.look) } : look; }; };
/** Everybody in a colony (or a base) of his at that hour. */
export const peopleAt = (id, hour) => { const { world, date } = today(), here = asColony(world, id, date), its = here.id ? colonyBy(here.world, here.id) : null; return its && colonyBy(world, here.id) ? everybodyNow(here.world, its, { date, hour: Math.floor(hour) }) : []; };
/** To call at every picture: the light goes on with every minute, and those who are about change with the part of the day. `hour`: the one `afoot` (afoot.js) was made for. */
export const goesOn = (afoot, id, hour) => { let lit = hour, part = partOfDay(hour); return () => { const now = hourNow(); if (now === lit) return; lit = now; afoot.light(now); if (partOfDay(now) !== part) { part = partOfDay(now); afoot.about(peopleAt(id, now)); } }; };
