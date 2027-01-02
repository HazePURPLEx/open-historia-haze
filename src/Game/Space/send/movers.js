/*! Open Historia — what he can pick on the map of space and send somewhere with the right button © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One way for everything that flies: press it, and press where it goes with the right button. The left one only ever picks and looks (the owner, 1 January 2027). The map (SpaceMap.jsx), the way there (zoom/shipsOn.js), the line at the top (SendLine.jsx) and the choice at
// the place he pressed (SendActs.jsx) are the same for all of them. What it is and what it can do there is the mover's own to say. A new kind is one line in KINDS.
//
//   mover    { key, kind, name, keep, going, leaves, sees(on) }
//     keep   the part of `at` (SpaceMap.jsx) that has it picked, kept while he looks for where to send it: { page: "fleets", pick: "fleet-1" }
//     going  where it is on its way to, in words, or ""
//     leaves { to, on } while it still stands where it is and leaves on a day, or nothing
//     stop   it stops, here or at the nearest world: { place, label, change } (stop.js), or null where there is nothing to stop
//     back   what is under the pointer (`on`) for sending it back to where it set off from while it is on its way, or null: "Turn back" on its card. (A fleet from the Earth has "Home".)
//   on       what is under the pointer: { place, star, spot }; a world ("orbit" the Earth) and maybe a land of it, or else a star
//   sees     → null, or what a press there does. Everything is tried on a copy, so the road and the day are those it will have:
//     { state: "there" }            it is there: the press is an ordinary one, and goes there on the map
//     { state: "told", name }       it is on its way there already
//     { state: "no", problem }      a plain sentence why not
//     { state: "goes", name, due, days, first, plan, acts, note }
//       plan   its road for shipsOn.js, with `aim: true`; null where it needs none        first   a world it comes to before that one, in words        note   what it can't do there, in a plain sentence, or nothing
//       asks   he is asked at the place he pressed even where there is only one act: a world isn't destroyed by a press alone, and a journey of ten years and more doesn't begin with one (longWay.js)
//       acts   [{ key, label, change } | { key, label, open }]: one is done with the press, of several he chooses. `change`: (world) => { world, problem }, written down with its
//              Undo; `open`: a part of `at` instead, for one that asks him something first on its card; `home`: he goes home to an Earth he had stopped
import { weaponMover } from "../weapons/mover.js";
import { fleetMover } from "./fleet.js";
import { ownMover } from "./ownShip.js";
import { fleetStop, ownStop } from "./stop.js";

const KINDS = [ownMover, fleetMover, weaponMover];
export const moverOf = (world, player, at, when) => { for (const kind of KINDS) { const one = kind(world, player, at, when); if (one) return { ...one, stop: one.kind === "own" ? ownStop(world, when) : one.kind === "fleet" ? fleetStop(world, player, one.key, when) : null }; } return null; };
