/*! Open Historia — what there is to do on an empty planet: finds, and what its storms wake © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure: no picture, no keys, nothing written into a save. On every planet the danger is also the key (docs/integration/worlds/finds.md). On a red desert that is the storm: it wakes three old pillars for
// as long as it blows over them. Whoever touches all three in one storm opens what lies under the sand between them. The storms are the planet's weather (runtime/space/age/weather.js): they come and go without asking whether he is there.

/** Every number there is, in seconds and metres. */
export const SUIT = Object.freeze({ lasts: 45, mends: 9 });
export const RISES = 11;
const TOUCH = { pillar: 3.2, recorder: 3, star: 4, bones: 6, clock: 2.6 }, CALM = { strength: 0, here: 0, due: null, blown: false, strain: 0 };

/** As the numbers are where nobody has changed them: the game has its own from the Rules & AI page (runtime/space/age/outings.js). `push`: whether the wind pushes him; `blind`: whether his scanner shows nothing in a storm; `sleeps`: whether the pillars only wake in one. */
export const USUAL = Object.freeze({ suit: SUIT, push: true, blind: true, sleeps: true });
/** `places`: layOut.js's; `rules`: USUAL's; `had`: what he did there before, { found, open, home }, or null. Gives { it: how things stand, step(dt, him, sky), offers(him), use(him), marks(), aim() }. `him`: { x, z, driving }.
 *  `sky`: { strength: how hard it blows over the pillars, 0 to 1, here: and over him, due: how many hours until the next storm reaches them or null, blown: a storm has gone over them lately, strain: how much of his suit is gone }. `step` and `use` give what has just happened, by name. */
export const createOuting = (places, { rules = USUAL, had = null } = {}) => {
  const it = { lit: [false, false, false], found: [...(had?.found || [])], open: Boolean(had?.open), risen: had?.open ? 1 : 0, home: Boolean(had?.home) }, has = (id) => it.found.includes(id); let sky = CALM;
  const spots = () => [
    { id: "recorder", kind: "recorder", ...places.recorder, there: !has("recorder") }, { id: "star", kind: "star", ...places.star, there: !has("star") }, { id: "bones", kind: "bones", ...places.bones, there: sky.blown && !has("bones") },
    ...places.pillars.map((one, n) => ({ id: `pillar${n}`, kind: "pillar", n, ...one, there: !it.open && !it.lit[n] })), { id: "clock", kind: "clock", ...places.hall, there: it.risen >= 1 && !has("clock") },
  ];
  const near = ({ x, z, driving }) => { if (driving) return null; let best = null, least = 1e9; for (const one of spots()) { const d = Math.hypot(one.x - x, one.z - z); if (one.there && d < TOUCH[one.kind] && d < least) { least = d; best = one; } } return best; };
  const awake = () => !rules.sleeps || sky.strength > 0.5;
  return {
    it, awake, has, rules, get sky() { return sky; },
    step(dt, him, now = CALM) {
      const said = []; sky = now;
      if (it.open && it.risen < 1) { it.risen = Math.min(1, it.risen + dt / RISES); if (it.risen === 1) said.push("risen"); }
      if (!awake() && !it.open && it.lit.some(Boolean)) { it.lit = [false, false, false]; said.push("dark"); }
      if (has("clock") && him.driving && !it.home) { it.home = true; said.push("home"); }
      return said;
    },
    /** What the key would do here: { id, kind, can }, or null. A pillar can only be woken while a storm blows over them. */
    offers(him) { const one = near(him); return one ? { ...one, can: one.kind !== "pillar" || awake() } : null; },
    use(him) {
      const one = this.offers(him); if (!one) return []; if (!one.can) return ["asleep"];
      if (one.kind !== "pillar") { it.found.push(one.id); return [one.id]; }
      it.lit[one.n] = true; if (!it.lit.every(Boolean)) return ["lit"]; it.open = true; return ["lit", "opens"];
    },
    /** What his scanner points to: [{ id, kind, x, z }]. In a storm it shows nothing. */
    marks() { if (rules.blind && sky.here > 0.5) return []; const all = spots().filter(({ there, kind }) => there && kind !== "pillar"); if (!it.open) all.push(...(has("recorder") ? places.pillars.map((one, n) => ({ id: `pillar${n}`, kind: "pillar", ...one })) : [{ id: "hall", kind: "hollow", ...places.hall }])); return all; },
    /** What to do next, by name: desert.js has the words. */
    aim() { if (it.home) return "done"; if (has("clock")) return "home"; if (it.open) return it.risen < 1 ? "rises" : "inside"; if (sky.here > 0.5 && sky.strain > 0.55) return "shelter"; if (!has("recorder")) return "look"; if (awake()) return "wake"; return sky.due === null ? "none" : sky.due < 1 ? "comes" : "wait"; },
  };
};
