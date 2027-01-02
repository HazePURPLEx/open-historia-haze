/*! Open Historia — made worlds: what he knows of the animals of a place, and which of them are his © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner's nine rules of 2 January 2027 (docs/integration/worlds/swamp-life.md): three sights of each kind, five seconds each, and it is studied; then it can be fed, three times, a minute apart, and is his. Pure: the animals are minds.js's, every number is in the life it is given (life.js).
import { grazes } from "./life.js";

const off = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// (So far beside the middle of his view one is still what he looks at.)
const BESIDE = 0.30;
/** Which of its three sights an animal shows just now, or "". */
export const sightOf = (one) => {
  if (one.health <= 0 || one.ridden) return ""; if (grazes(one.temper)) return one.scared > 0 || one.flees > 0 ? "runs" : one.does === "looks" || one.does === "rests" ? "rests" : one.does === "grazes" && one.low > 0.5 ? "eats" : "";
  if (one.temper === "hunts") return one.does === "eats" ? "eats" : one.does === "comes" || one.does === "warns" || one.does === "backs" ? "hunts" : one.does === "lurks" && one.speed < 0.5 ? "rests" : "";
  return one.dark ? "ducks" : one.does === "eats" ? "eats" : one.does === "rests" || (one.speed < 0.25 && !(one.scared > 0)) ? "rests" : "";
};
/** What is kept: { seen: { <kind>: seconds of each of its sights }, names: { <kind>: as he calls it }, tame: [kind] }. */
export const fresh = () => ({ seen: {}, names: {}, tame: [] });
/** `minds`: minds.js's; `mine`: what is kept, changed here; `tell(what, one)`: "seen" (one sight more), "studied", "comes", "fed", "tame", "over" (it starts over). */
export const createBonds = ({ minds, mine = fresh(), tell = () => {} }) => {
  const { all, life: { study: STUDY, tames: TAMES } } = minds, knows = {}, studied = (kind) => STUDY.sights[kind].every((_, n) => (mine.seen[kind]?.[n] || 0) >= STUDY.seconds), tamable = (one) => TAMES.kinds.includes(one.kind) && !one.tame && one.health > 0 && knows[one.kind] && !mine.tame.includes(one.kind); let time = 0, still = 0, holds = 0, watched = null, offered = null;
  for (const kind of Object.keys(STUDY.sights)) knows[kind] = studied(kind); const his = mine.tame.map((kind) => minds.brings(kind));
  const over = (one) => { const had = one.fed > 0; one.fed = 0; one.lured = false; one.next = 0; if (had) tell("over", one); };
  return {
    mine, knows, studied, his,
    /** What he watches now: { one, kind, sight: which of the three, or -1, seconds: [..] }, or null. */ get watched() { return watched; },
    /** Whom he could feed now: { one, fed, much: how far along, 0 to 1 }, or null. */ get offered() { return offered; },
    /** One of his that bears him, if he stands beside it. */ mount: (him) => his.find((one) => one.say.rides && !(one.flees > 0) && off(one, him) < TAMES.near) || null,
    /** A shot of his, or a blow. */ shot(him) { for (const one of all) if (!one.tame && (one.fed || one.lured) && off(one, him) < TAMES.upset * 2) over(one); },
    /** One moment, before minds.step. `him`: { x, z, turn, speed, knows }; `feeds`: whether he holds out a hand. */
    step(dt, him, feeds = false) {
      time += dt; still = him.speed < 0.3 ? still + dt : 0;
      let best = null, least = 1e9; for (const one of all) { const d = off(one, him), flies = grazes(one.temper) && one.scared > 0; one.flight = flies ? one.flight ?? d : undefined; /* (A herd is out of reach in two seconds: a flight that began near enough is watched as far as he sees it.) */ if (one.health <= 0 || one.ridden || d > (flies && one.flight <= STUDY.near ? STUDY.flight : STUDY.near)) continue; const a = Math.abs(angle(Math.atan2(one.x - him.x, -(one.z - him.z)) - him.turn)), wide = BESIDE + Math.atan(one.say.wide / Math.max(1, d)), much = a + d * 0.01; if (a < wide && much < least) { least = much; best = one; } }
      if (!best) watched = null; else {
        const { kind } = best, seconds = (mine.seen[kind] ||= [0, 0, 0]), sight = STUDY.sights[kind].indexOf(sightOf(best)); watched = { one: best, kind, sight, seconds };
        if (sight >= 0 && seconds[sight] < STUDY.seconds) { seconds[sight] = Math.min(STUDY.seconds, seconds[sight] + dt); if (seconds[sight] >= STUDY.seconds) { tell("seen", best); if (!knows[kind] && studied(kind)) { knows[kind] = true; tell("studied", best); } } }
      }
      if (him.speed > TAMES.fast) for (const one of all) if (!one.tame && (one.fed || one.lured) && off(one, him) < TAMES.upset) { over(one); minds.scare(one, him, 6); }
      // (One of a kind at a time: the one he has begun with, as long as it is about.)
      const begun = (kind) => all.find((one) => one.kind === kind && one.fed > 0 && !one.tame && one.health > 0 && off(one, him) < TAMES.sees * 2), his_ = (one) => { const first = begun(one.kind); return tamable(one) && (!first || first === one); };
      for (const kind of TAMES.kinds) { if (!knows[kind] || mine.tame.includes(kind)) continue; const comes = all.find((one) => one.kind === kind && one.lured); if (comes) { if (off(comes, him) > TAMES.sees * 1.3 || him.speed > 2.4 || comes.scared > 0) comes.lured = false; continue; } if (!grazes(minds.life.kinds[kind].temper) || still < TAMES.still) continue; const one = all.filter((each) => each.kind === kind && his_(each) && !(each.scared > 0) && !((each.next || 0) > time) && off(each, him) < TAMES.sees).sort((a, b) => off(a, him) - off(b, him))[0]; if (one) { one.lured = true; tell("comes", one); } }
      const one = all.filter((each) => his_(each) && off(each, him) < TAMES.near && !(each.scared > 0)).sort((a, b) => off(a, him) - off(b, him))[0] || null, waits = one ? Math.max(0, (one.next || 0) - time) : 0; holds = one && !waits && feeds && him.speed < 1 ? holds + dt : 0;
      for (const each of all) each.takes = each === one && holds > 0;
      if (holds >= TAMES.holds) { holds = 0; one.fed = (one.fed || 0) + 1; one.next = time + TAMES.between; one.lured = false; if (one.fed >= TAMES.times) { minds.tames(one); mine.tame.push(one.kind); his.push(one); tell("tame", one); } else tell("fed", one); }
      offered = one && !one.tame ? { one, fed: one.fed || 0, waits: Math.max(0, (one.next || 0) - time), much: holds / TAMES.holds } : null;
    },
  };
};
