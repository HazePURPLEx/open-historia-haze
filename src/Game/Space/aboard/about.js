/*! Open Historia — the crew going about their ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where each of them is and what they do there: at their own post while there is something to do, at the table, the galley or their bunk when there isn't, and in the sick bed
// while they are hurt. How they look doing it is people.js. Pure: metres and seconds, no picture, no AI.
import { strideOf } from "../arms/gait.js";
import { sameDice } from "../../../runtime/space/age/galaxyShape.js";
import { INSIDES, spotBy as spotIn, wayTo } from "./plan.js";

const STROLL = 1.15, HURRIES = 2.6, NEAR = 0.16, STAYS = [16, 40], angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** `crew`: [{ id, job, hurt }], no more than plan.js roomFor; `inside`: one of plan.js INSIDES; `seed`: any whole number. */
export const createAbout = (crew, { inside = INSIDES.bastion, seed = 7 } = {}) => {
  const SPOTS = inside.spots, spotBy = (key) => spotIn(inside, key), dice = sameDice(seed), taken = new Set(), folk = []; let alarm = false;
  const free = (key) => !taken.has(key), take = (one, key) => { if (one.spot) taken.delete(one.spot); if (one.goes) taken.delete(one.goes); one.goes = key; taken.add(key); };
  const own = (one) => SPOTS.filter(({ job }) => job === one.job).map(({ key }) => key);
  // Hurt: the sick bed, or a bench where that is taken. In a fight: their post. Else their post or some place of everybody's, never the captain's seat.
  const next = (one) => {
    const open = (keys) => keys.filter((key) => free(key) && key !== one.spot); if (one.hurt) return one.spot === "sickbed" ? "" : open(["sickbed", "bench1", "bench2"])[0] || ""; if (alarm) return own(one).includes(one.spot) ? "" : open(own(one))[0] || "";
    const work = open(own(one)), rest = open(SPOTS.filter(({ job, key }) => !job && !["captain", "sickbed"].includes(key)).map(({ key }) => key)), from = work.length && (one.rested || !rest.length) ? work : rest; one.rested = from === rest; return from[Math.floor(dice() * from.length)] || "";
  };
  const send = (one, key) => { if (!key) return; const from = { x: one.x, z: one.z, spot: one.spot }; take(one, key); one.way = wayTo(inside, from, key); one.spot = ""; one.stays = 0; };
  const put = (one, key) => { const at = spotBy(key); take(one, key); one.goes = ""; one.spot = key; Object.assign(one, { x: at.x, z: at.z, turn: at.turn, speed: 0, way: [], stays: STAYS[0] + (STAYS[1] - STAYS[0]) * dice() }); };
  // While they talk: out of their seat, if they had one, and then turned to whoever it is. (Never nearer than one stands to talk.)
  const talking = (one, dt) => {
    const [to] = one.way, far = to ? Math.hypot(to[0] - one.x, to[1] - one.z) : 0; if (to && (far < 0.06 || (far < 1 && Math.hypot(one.me.x - one.x, one.me.z - one.z) < 0.95))) one.way = [];
    if (one.way.length) { one.speed = STROLL; const go = Math.min(far, STROLL * dt); one.x += ((to[0] - one.x) / far) * go; one.z += ((to[1] - one.z) / far) * go; one.step += (STROLL * dt) / strideOf(STROLL); } else one.speed = 0;
    if (one.looks === 0 && (one.rose || !["bench", "lie"].includes(one.spot && spotBy(one.spot).how))) one.turn += angle(Math.atan2(one.me.x - one.x, one.z - one.me.z) - one.turn) * (1 - Math.exp(-dt * 6));
  };
  let many = 0; const join = ({ id, job, hurt = 0 }, key = "") => { const n = many, one = { id, job, hurt, luck: (n * 0.37 + 0.21) % 1, seconds: n * 11, step: n * 0.3, speed: 0, x: 0, z: 0, turn: 0, spot: "", goes: "", way: [], stays: 0, down: 0, talks: false, looks: null, me: null, rose: "", dead: false, rested: false }; many += 1; folk.push(one); put(one, key || (hurt && free("sickbed") ? "sickbed" : own(one).find(free) || SPOTS.find(({ job: whose, key: it }) => !whose && it !== "sickbed" && free(it)).key)); return one; };
  for (const one of crew) join(one);
  return {
    folk, put, send,
    /** Somebody is spoken to by whoever stands at `me` ({ x, z }), or no longer (null). Whoever sits at the controls gets up and comes to them; on a bench or in bed only their head turns. */
    speaks(one, me) {
      one.talks = Boolean(me); one.me = me; one.looks = null; if (!me) { if (one.rose) send(one, one.rose); one.rose = ""; return; } const at = one.spot && spotBy(one.spot);
      if (at?.how === "sit") { one.rose = one.goes = one.spot; one.spot = ""; one.way = [at.way]; one.looks = 0; } else if (["bench", "lie"].includes(at?.how)) one.looks = at.how === "lie" ? null : angle(Math.atan2(me.x - one.x, one.z - me.z) - one.turn); else one.looks = 0;
    },
    /** Somebody new comes aboard; somebody is gone. */
    join, leave(id) { const n = folk.findIndex((one) => one.id === id); if (n < 0) return; const [one] = folk.splice(n, 1); taken.delete(one.spot); taken.delete(one.goes); },
    /** A fight begins or ends: everybody to their post, or about again. */
    alarm(now) { if (alarm === now) return; alarm = now; for (const one of folk) if (!one.dead) one.stays = now ? 0 : 3 + dice() * 9; },
    step(dt) {
      for (const one of folk) {
        one.seconds += dt; if (one.dead) { one.down += dt; continue; } if (one.talks) { talking(one, dt); continue; }
        if (!one.way.length) { one.speed = 0; if (one.spot) { const { turn } = spotBy(one.spot); one.turn += angle(turn - one.turn) * (1 - Math.exp(-dt * 6)); } one.stays -= dt; if (one.stays <= 0) { const key = next(one); if (key) send(one, key); else one.stays = 4; } continue; }
        const [x, z] = one.way[0], last = one.way.length === 1, dx = x - one.x, dz = z - one.z, far = Math.hypot(dx, dz), wish = (alarm ? HURRIES : STROLL) * (last ? 0.7 : 1); if (far < (last ? 0.05 : NEAR)) { one.way.shift(); if (last) { one.spot = one.goes; one.goes = ""; one.x = x; one.z = z; one.stays = STAYS[0] + (STAYS[1] - STAYS[0]) * dice(); } continue; }
        const off = angle(Math.atan2(dx, -dz) - one.turn), most = 4.2 * dt; one.turn += Math.max(-most, Math.min(most, off)); one.speed += (wish * (1 - 0.85 * Math.min(1, Math.abs(off) / 1.2)) - one.speed) * (1 - Math.exp(-dt * 6)); const go = Math.min(far, one.speed * dt);
        // (Whoever comes the other way: each keeps a little to their right.)
        const other = folk.find((o) => o !== one && !o.dead && o.way.length && Math.hypot(o.x - one.x, o.z - one.z) < 0.9), aside = other ? 0.35 * dt : 0; one.x += (dx / far) * go - (dz / far) * aside; one.z += (dz / far) * go + (dx / far) * aside; one.step += (one.speed * dt) / strideOf(one.speed);
      }
    },
  };
};
