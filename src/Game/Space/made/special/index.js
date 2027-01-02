/*! Open Historia — made worlds: the special worlds, each with a description of its own © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Worlds that are none of the ordinary kinds (../kinds/): one idea each. The game asks here through ../join/which.js.
//   specialOf(place)   its description as madeOf() gives one, or null. Besides that it may say `over`: what overhead.js draws in its sky.
//   kitOf()            shapes of their own, for createMade's `shapes`.
import { pullAt } from "../../../../runtime/space/pull.js";
import { nightOf } from "../kinds/night.js";
import { createLand } from "../land.js";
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
// (Of what stands only round the place where he arrives: how tall it must be to be a landmark, and how far apart such ones stand, in metres, all over that world. What hangs in the sky is overIn.js's.)
const TALL = 4, APART = [150, 260];
/** The same for a whole world: what stood round his first place stands all over it, here and there. */
export const abroad = (say) => {
  const land = createLand({ ...say, finds: [] }), zero = say.sea?.at ?? 0, all = new Map(); for (const one of say.finds) { if (one.y !== undefined) continue; if (!all.has(one.shape)) all.set(one.shape, []); all.get(one.shape).push(one); }
  const rows = []; for (const [shape, list] of all) {
    const sizes = list.map((one) => one.size), most = Math.max(...sizes), built = sizes.every((v) => v === 1); if (!built && most < TALL) continue;
    const great = list.filter((one) => one.size > most * 0.5), highs = great.map((one) => land.height(...one.at) - zero), tall = great.map((one) => one.tall ?? 1), tints = [...new Set(great.map((one) => one.tint).filter(Boolean))];
    rows.push({ net: "tall", shape, every: APART[most > 15 || built ? 1 : 0], above: say.sea ? [Math.min(...highs) - 3, Math.max(...highs) + 40] : [-9000, 9000], level: 0.45, size: [most * (built ? 1 : 0.6), most], stretch: [Math.min(...tall), Math.max(...tall)], sink: Math.max(...great.map((one) => (one.sink ?? 0) / one.size)), chance: 0.6, ...(tints.length ? { tints } : {}) });
  } return { ...say, grows: [...say.grows, ...rows] };
};
export { specialKit as kitOf } from "./kit.js";
