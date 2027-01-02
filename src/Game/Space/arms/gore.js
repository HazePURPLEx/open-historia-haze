/*! Open Historia — blood: how much of it he wants to see, whose is what colour, and where it goes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A shot that goes into somebody throws blood on behind them: on the wall there, if there is one near enough, and on the ground. Whoever lies dead bleeds out under them. The marks are marks.js's,
// so there are never too many. Off: none of it, only a puff of dust.
import { Color } from "three";
import { getMapSettingValue, MAP_SETTING_KEYS } from "../../../runtime/mapSettings.js";
import { MARK } from "./marks.js";

export const GORE = Object.freeze(["off", "normal", "full"]);
/** What he has chosen in the settings: "off", "normal" or "full". */
export const goreNow = () => { const kept_ = getMapSettingValue(MAP_SETTING_KEYS.gore, "normal"); return GORE.includes(kept_) ? kept_ : "normal"; };
// `drops`: how many fly; `walls`: how many splashes behind somebody; `floor`: on the ground; `pool`: how wide it gets, in metres; `runs`: whether it runs down; `trail`: whether whoever is hurt leaves drops where they go.
const MUCH = Object.freeze({ off: null, normal: { drops: 0.7, walls: 1, floor: 1, pool: 0.62, runs: false, trail: false, wide: 0.85 }, full: { drops: 1.6, walls: 2, floor: 2, pool: 1.05, runs: true, trail: true, wide: 1.2 } });

const red = "#93100c", linear = (hex) => new Color(hex).toArray();
/** The Liss are of the sea: theirs is blue, as that of its animals is. Everybody else's is red. */
const HUES = Object.freeze({ liss: "#0a6f8c" });
const kept = new Map();
/** The colour of somebody's blood: `kind` of races/looks.js, or "" for people. null: they have none (what is built). */
export const bloodOf = (kind = "", built = false) => { if (built) return null; const hex = HUES[kind] || red; if (!kept.has(hex)) kept.set(hex, linear(hex)); return kept.get(hex); };

// Of the found bodies (races/found.js) only the file says whose they are. All three peoples of the Liss are of the sea; and some are machines, which spark.
const LISS = /^(sea|green|violet)-liss-/, NAMED = new Set(["thaleira", "nyvaren", "maelis", "ysrene", "sorvane", "talvenne"]), MACHINES = new Set(["aurora", "soldier", "orrukai-breaker"]);
/** The same for one of arms/people.js's. */
export const bloodFor = ({ row, view } = {}) => { const file = view?.found?.key || ""; return bloodOf(LISS.test(file) || NAMED.has(file) ? "liss" : row?.race || row?.kind || "", Boolean(row?.built) || MACHINES.has(file)); };

/** What a blade of light leaves on somebody instead: no blood, only what is burnt. */
export const BURNT = Object.freeze([0.016, 0.010, 0.008]);
/** `sparks`, `marks`, `surface`: sparks.js, marks.js, surface.js; `ground(x, z)`; `level()`: goreNow. */
export const createGore = ({ sparks, marks, surface, ground, level = goreNow, dice = Math.random }) => {
  let dying = [], hurt = [], now = 0, owed = 0; const wild = (k) => (dice() - 0.5) * 2 * k, along = (way, k) => { const to = way.map((v) => v + wild(k)), l = Math.hypot(...to) || 1; return to.map((v) => v / l); };
  const spot = (x, y, z, wide, tint, more) => { if (owed > 16) return; owed += 1; marks.put(MARK.splash, [x, y, z], [0, 1, 0], wide, { tint, ...more }); };
  return {
    get on() { return MUCH[level()] !== null; }, get raw() { return level() === "full"; },
    /** Somebody is hit at `at` by something that goes `way`. `big`: 1 for a rifle; `died`: that was the end of them; `where()`: [x, y, z] their middle now, or null when they are gone. */
    hit({ who, at, way, tint, part = "body", big = 1, died = false, where = null }) {
      const much = MUCH[level()]; if (!much || !tint) return false; const k = much.drops * (part === "head" ? 1.7 : part === "body" ? 1 : 0.6) * (0.6 + big * 0.5) * (died ? 1.25 : 1), flat = Math.hypot(way[0], way[2]) || 1e-3, gx = way[0] / flat, gz = way[2] / flat;
      sparks.blood(at, way, tint, k); if (owed < 14) {
        for (let n = 0; n < much.walls; n += 1) {
          const from = at.map((v, c) => v + way[c] * 0.3), to = along(way, 0.13 + n * 0.12), wall = surface.ray(from, to, 3.4); if (!wall || wall.of === "leaf" || wall.n[1] > 0.7 || marks.near(wall.at, 0.22, MARK.splash) > 2) continue; /* (Where it is red already no more of it is seen.) */ owed += 1.5; const near = 1 - wall.far / 4.4, wide = (0.24 + 0.30 * near) * much.wide * (part === "head" ? 1.35 : 1) * (0.7 + big * 0.35), up = [to[0] * 0.6 + wild(0.3), to[1] + 0.55, to[2] * 0.6 + wild(0.3)];
          marks.put(MARK.splash, wall.at, wall.n, wide, { long: wide * 1.15, up, tint, stays: wall.stays, after: wall.far / 11 }); if (much.runs && n === 0 && Math.abs(wall.n[1]) < 0.4) { const long = wide * (1.1 + dice() * 0.9); marks.put(MARK.drip, [wall.at[0], wall.at[1] - long * 0.9, wall.at[2]], wall.n, wide * 0.8, { long, up: [0, 1, 0], tint, stays: wall.stays, after: 0.25 + wall.far / 11 }); }
        }
        const far = 0.5 + dice() * 1.3; for (let n = 0; n < much.floor; n += 1) { const l = far * (n ? 0.45 : 1), x = at[0] + gx * l + wild(0.25), z = at[2] + gz * l + wild(0.25), wide = (0.16 + 0.16 * dice()) * much.wide * (0.7 + big * 0.3); spot(x, ground(x, z), z, wide, tint, { long: wide * 1.3, up: [gx, 0, gz], after: 0.22 + l * 0.12 }); }
      }
      if (died && where) dying.push({ where, tint, due: now + 1.5, wide: much.pool * (0.8 + dice() * 0.4) }); else if (much.trail && where && !died) { const had = hurt.find((one) => one.who === who); if (had) had.till = now + 14; else if (hurt.length < 6) hurt.push({ who, where, tint, till: now + 14, last: null }); } return true;
    },
    step(dt) {
      now += dt; owed = Math.max(0, owed - dt * 14); if (dying.length) dying = dying.filter((one) => { if (one.due > now) return true; const at = one.where(); if (at) marks.put(MARK.pool, [at[0], ground(at[0], at[2]), at[2]], [0, 1, 0], one.wide, { tint: one.tint }); return false; });
      if (hurt.length) hurt = hurt.filter((one) => { if (one.till < now) return false; const at = one.where(); if (!at) return false; if (!one.last) one.last = at; const went = Math.hypot(at[0] - one.last[0], at[2] - one.last[2]); if (went > 0.75) { const d = [(at[0] - one.last[0]) / went, 0, (at[2] - one.last[2]) / went]; one.last = at; spot(at[0] + wild(0.12), ground(at[0], at[2]), at[2] + wild(0.12), 0.07 + dice() * 0.07, one.tint, { up: d }); } return true; });
    },
    clear() { dying = []; hurt = []; owed = 0; },
  };
};
