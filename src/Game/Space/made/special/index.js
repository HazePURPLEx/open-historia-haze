/*! Open Historia — made worlds: the special worlds, each with a description of its own © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Worlds that are none of the ordinary kinds (../kinds/): one idea each. Nothing in the game asks here yet: each waits for the owner's yes to its picture.
//   specialOf(place)   its description as madeOf() gives one, or null. Besides that it may say `over`: what overhead.js draws in its sky.
//   kitOf()            shapes of their own, for createMade's `shapes`.
import { pullAt } from "../../../../runtime/space/pull.js";
import { nightOf } from "../kinds/night.js";
import { knownOf } from "../ofPlace.js";
import aurora from "./aurora.js";
import basaltCoast from "./basaltCoast.js";
import broken from "./broken.js";
import coralLand from "./coralLand.js";
import diamond from "./diamond.js";
import dryTwin from "./dryTwin.js";
import eye from "./eye.js";
import frozenSea from "./frozenSea.js";
import glassWorld from "./glassWorld.js";
import greatSwamp from "./greatSwamp.js";
import hotSprings from "./hotSprings.js";
import liliesSea from "./liliesSea.js";
import livingLight from "./livingLight.js";
import lostWorks from "./lostWorks.js";
import moltenCrust from "./moltenCrust.js";
import redLand from "./redLand.js";
import roseLakes from "./roseLakes.js";
import sulphurMoon from "./sulphurMoon.js";

export const SPECIAL = Object.freeze({
  "p:teegardens-star:1": eye, "p:ross-248:4": aurora, "p:van-maanens-star:2": diamond, "p:sirius:3": broken, "p:61-cygni:6": dryTwin,
  "p:proxima-centauri:3": frozenSea, "p:alpha-centauri:1": moltenCrust, "p:alpha-centauri:4": redLand, "p:barnards-star:4": glassWorld, "p:wolf-359:5": sulphurMoon, "p:lalande-21185:3": lostWorks, "p:ross-154:3": roseLakes, "p:61-cygni:2": basaltCoast, "p:procyon:4": hotSprings, "p:tau-ceti:3": coralLand, "p:eta-cassiopeiae:4": livingLight, "p:delta-pavonis:3": greatSwamp, "p:trappist-1:4": liliesSea,
});
export const specialOf = (place, at = null) => { const make = SPECIAL[place]; if (!make) return null; const made = make(knownOf(place, at)); return { ...made, night: made.night || nightOf(made), pull: pullAt(place), place, title: made.name, special: true }; };
export { specialKit as kitOf } from "./kit.js";
