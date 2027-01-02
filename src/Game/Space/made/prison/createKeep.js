/*! Open Historia — made worlds: those who keep a prison, put together for doings/cityWalk.js in place of a city's law © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// keep.js knows where they go and what they see; here that meets the world: what stands between, who walks there, and the bell. It has the calls of law/law.js that cityWalk.js makes; he has no weapon in his hand here.
import { createRounds } from "./keep.js";

const DOORS = new Set(["hatch", "store", "lift"]), RINGS = 7;
/** The bell and the alarm, by the browser's own sound; it begins with `start()`, which has to come from a key or a press. */
const createBell = ({ Context = globalThis.AudioContext } = {}) => {
  let c = null, volume = 0.6; const tone = (freq, much, from, long, type = "sine") => { const o = c.createOscillator(), g = c.createGain(), at = c.currentTime + from; o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, much * volume), at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + long); o.connect(g).connect(c.destination); o.start(at); o.stop(at + long + 0.05); };
  return {
    start() { if (!c && Context) c = new Context(); if (c?.state === "suspended") void c.resume(); }, set volume(v) { volume = v; },
    /** The change of the guards: two low strokes as they go, one as others come. */ rings(many) { if (c) for (let k = 0; k < many; k += 1) for (const [part, much, long] of [[1, 0.20, 4.5], [2.02, 0.09, 3.2], [2.98, 0.05, 2.2], [5.4, 0.018, 1.1]]) tone(174 * part, much, k * 1.1, long); }, alarm() { if (c) for (let k = 0; k < 8; k += 1) tone(k % 2 ? 392 : 523, 0.10, k * 0.32, 0.34, "triangle"); }, dispose() { void c?.close?.(); c = null; },
  };
};

/** `keep`: the prison's (keep.js); `rules`: runtime/space/age/prison.js prisonRules; `times`: guardsOn's; `tell(what)`: keep.js's, for the screen. */
export const createKeep = ({ made, walker, keep, rules, times = 1, tell = () => {}, calm = false }) => {
  const { me } = walker, him = { x: me.x, y: me.y, z: me.z, turn: me.turn, v: 0 }, shots = made.shots(), bell = createBell(); let rounds = null, rang = "", left = 0;
  const heard = (what) => { if (what === "goes" || what === "comes") { rang = what; left = RINGS; bell.rings(what === "goes" ? 2 : 1); } if (what === "alarm") bell.alarm(); tell(what); };
  const api = {
    him, bell, keeps: true, get rounds() { return rounds; }, /** The bell he has just heard: "goes", "comes" or "". */ get rang() { return left > 0 ? rang : ""; }, /** Whether he is where no prisoner may be. */ get inside() { return Boolean(rounds) && keep.shut(me.x, me.z); }, get alarm() { return Boolean(rounds?.alarm); }, get seen() { return Boolean(rounds?.seen); }, get sure() { return rounds?.sure || 0; }, get over() { return Boolean(rounds?.over); },
    /** Once the guards are there. */ async people(crowd) { shots.ready(me.x, me.z, 120); rounds = createRounds({ mind: crowd.mind, keep, rules: { ...rules, times }, open: (ax, ay, az, bx, by, bz) => shots.first([ax, ay, az], [bx, by, bz]) >= 1, him, tell: heard }); },
    shut: (one) => Boolean(rounds?.alarm) && DOORS.has(one.kind), get stands() { return Boolean(rounds?.over); }, take: () => false, gives() {}, rides() {}, jumped() {}, leaves() {}, /** He is back in his cell. */ again(more) { left = 0; rounds?.again(more); },
    /** As law/law.js: the guards keep to `others`. */ step(own, held, may = true, dt = own) { if (dt <= 0) return; left -= dt; Object.assign(him, { x: me.x, y: me.y, z: me.z, turn: me.turn, v: Math.hypot(me.vx || 0, me.vz || 0) }); rounds?.step(dt); const who = rounds?.over ? rounds.takes : null; if (who && !calm) { /* (He looks at whoever takes him away.) */ const k = 1 - Math.exp(-dt * 3), to = Math.atan2(who.x - me.x, -(who.z - me.z)); me.turn += Math.atan2(Math.sin(to - me.turn), Math.cos(to - me.turn)) * k; me.up += (-0.06 - me.up) * k; } },
    show() {}, dispose() { rounds?.dispose(); bell.dispose(); },
  };
  return api;
};
