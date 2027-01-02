/*! Open Historia — what there is to do on an empty planet: finds, its storm, and what the storm wakes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure: no picture, no keys, nothing written into a save. On every planet the danger is also the key (docs/integration/worlds/finds.md). On a red desert that is the storm: it wakes three old pillars for
// as long as it blows. Whoever touches all three in one storm opens what lies under the sand between them.
//
// A storm's way: "calm" (`left` seconds), "comes" (one sees it on the horizon), "blows", "fades".

import { createSuit } from "./suit.js";

/** Every number there is, in seconds and metres. */
export const STORM = Object.freeze({ first: 110, calm: 95, again: 25, comes: 34, sets: 5, blows: 90, fades: 9 });
export const SUIT = Object.freeze({ lasts: 45, mends: 9 });
export const RISES = 11;
const TOUCH = { pillar: 3.2, recorder: 3, star: 4, bones: 6, clock: 2.6 };

const clamp = (v) => Math.max(0, Math.min(1, v));
/** As the numbers are where nobody has changed them: the game has its own from the Rules & AI page (runtime/space/age/outings.js). `push`: whether the wind pushes him; `blind`: whether his scanner shows nothing in a storm; `sleeps`: whether the pillars only wake in one. */
export const USUAL = Object.freeze({ storm: STORM, suit: SUIT, push: true, blind: true, sleeps: true });
/** `places`: layOut.js's; `rules`: USUAL's; `had`: what he did there before, { found, open, home }, or null. Gives { it: how things stand, step(dt, him), offers(him), use(him), marks(), aim() }. `him`: { x, z, sheltered, driving }. `step` and `use` give what has just happened, by name. */
export const createOuting = (places, { rules = USUAL, had = null } = {}) => {
  const { storm: STORM, suit: SUIT } = rules, suit = createSuit(SUIT), it = { storm: "calm", left: STORM.first, blown: had?.open || had?.found?.includes("bones") ? 1 : 0, strength: 0, get strain() { return suit.it.strain; }, lit: [false, false, false], found: [...(had?.found || [])], open: Boolean(had?.open), risen: had?.open ? 1 : 0, home: Boolean(had?.home), swept: 0 }, has = (id) => it.found.includes(id);
  const spots = () => [
    { id: "recorder", kind: "recorder", ...places.recorder, there: !has("recorder") }, { id: "star", kind: "star", ...places.star, there: !has("star") }, { id: "bones", kind: "bones", ...places.bones, there: it.blown > 0 && !has("bones") },
    ...places.pillars.map((one, n) => ({ id: `pillar${n}`, kind: "pillar", n, ...one, there: !it.open && !it.lit[n] })), { id: "clock", kind: "clock", ...places.hall, there: it.risen >= 1 && !has("clock") },
  ];
  const near = ({ x, z, driving }) => { if (driving) return null; let best = null, least = 1e9; for (const one of spots()) { const d = Math.hypot(one.x - x, one.z - z); if (one.there && d < TOUCH[one.kind] && d < least) { least = d; best = one; } } return best; };
  const awake = () => !rules.sleeps || it.storm === "blows";
  const calm = (left) => { it.storm = "calm"; it.left = left; it.strength = 0; };
  return {
    it, awake, has, suit, rules,
    step(dt, him) {
      const said = []; it.left -= dt;
      if (it.open && it.risen < 1) { it.risen = Math.min(1, it.risen + dt / RISES); if (it.risen === 1) said.push("risen"); }
      if (it.storm === "calm" && it.left <= 0) { it.storm = "comes"; it.left = STORM.comes; said.push("comes"); }
      else if (it.storm === "comes" && it.left <= 0) { it.storm = "blows"; it.left = STORM.blows; said.push("blows"); }
      else if (it.storm === "blows" && it.left <= 0) { it.storm = "fades"; it.left = STORM.fades; if (rules.sleeps && !it.open && it.lit.some(Boolean)) { it.lit = [false, false, false]; said.push("dark"); } said.push("fades"); }
      else if (it.storm === "fades" && it.left <= 0) { calm(STORM.calm); it.blown += 1; said.push("over"); }
      it.strength = it.storm === "comes" ? clamp(1 - it.left / STORM.sets) : it.storm === "blows" ? 1 : it.storm === "fades" ? clamp(it.left / STORM.fades) : 0;
      // (He loses nothing but the pillars he had touched: they would have gone dark with the storm anyway.)
      if (suit.step(dt, him.sheltered || it.strength < 0.5 ? 0 : SUIT.lasts)) { it.swept += 1; if (rules.sleeps && !it.open) it.lit = [false, false, false]; it.blown += 1; calm(STORM.calm); said.push("swept"); }
      if (has("clock") && him.driving && !it.home) { it.home = true; said.push("home"); }
      return said;
    },
    /** What the key would do here: { id, kind, can }, or null. A pillar can only be woken while the storm blows. */
    offers(him) { const one = near(him); return one ? { ...one, can: one.kind !== "pillar" || awake() } : null; },
    use(him) {
      const one = this.offers(him); if (!one) return []; if (!one.can) return ["asleep"];
      if (one.kind !== "pillar") { it.found.push(one.id); if (one.id === "clock" && it.storm === "calm") it.left = Math.min(it.left, STORM.again); return [one.id]; }
      it.lit[one.n] = true; if (!it.lit.every(Boolean)) return ["lit"]; it.open = true; if (it.storm === "blows") { it.storm = "fades"; it.left = STORM.fades; } return ["lit", "opens"];
    },
    /** What his scanner points to: [{ id, kind, x, z }]. In a storm it shows nothing. */
    marks() { if (rules.blind && it.strength > 0.5) return []; const all = spots().filter(({ there, kind }) => there && kind !== "pillar"); if (!it.open) all.push(...(has("recorder") ? places.pillars.map((one, n) => ({ id: `pillar${n}`, kind: "pillar", ...one })) : [{ id: "hall", kind: "hollow", ...places.hall }])); return all; },
    /** What to do next, by name: desert.js has the words. */
    aim() { if (it.home) return "done"; if (has("clock")) return "home"; if (it.open) return it.risen < 1 ? "rises" : "inside"; if (it.storm === "blows") return it.strain > 0.55 ? "shelter" : "wake"; if (it.storm === "comes") return "comes"; return has("recorder") ? "wait" : "look"; },
  };
};
