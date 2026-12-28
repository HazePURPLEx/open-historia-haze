/*! Open Historia — whom he can talk to where he stands, and how he looks at them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. `me`: walk/walker.js's, whose `turn` 0 looks north (−z) and grows to the right; `up` is how far he looks up.
import { EYE } from "../walk/walker.js";

/** How near he has to be to talk, how near for hearing somebody as he goes by, and how close he stands while they talk. */
export const REACH = 2.6, HEARS = 5, CLOSE = 1.55;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), WIDE_OF = 0.75;
/** The one he is looking at, among those near enough: `folk` is [{ x, z }]. */
export const facing = (me, folk, reach = REACH) => folk.map((one) => ({ one, far: Math.hypot(one.x - me.x, one.z - me.z), off: Math.abs(wrap(Math.atan2(one.x - me.x, me.z - one.z) - me.turn)) })).filter((row) => row.far <= reach && row.off < WIDE_OF).sort((a, b) => a.far + a.off - b.far - b.off)[0]?.one || null;
/** Where he looks so that their face, `eyes` metres up, stands over the panel: { turn, up }. `low`: how far under the middle of the picture he keeps his eyes. */
export const lookAt = (me, { x, z, eyes = 1.6 }, low = 0.2) => ({ turn: Math.atan2(x - me.x, me.z - z), up: Math.atan2(eyes - (me.y || 0) - EYE, Math.hypot(x - me.x, z - me.z)) - low });
/** A part of the way from one look to another, the short way round. */
export const towards = (me, to, part) => ({ turn: me.turn + wrap(to.turn - me.turn) * part, up: me.up + (to.up - me.up) * part });
/** The turn of somebody standing at x, z who looks at him (0 looks south, as the people of a walk are set down). */
export const turnedTo = (me, { x, z }) => Math.atan2(me.x - x, me.z - z);
