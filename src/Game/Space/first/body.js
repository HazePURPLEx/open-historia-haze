/*! Open Historia — first person: what his body has just now: health, shield, stamina and food © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one place for these four, wherever he walks. Pure: no picture, no keys, nothing in a save. It runs only while he is on foot somewhere, never through a skip.
/** Every number of it. `waits`: seconds without a hit (or without running) before it comes back; `mends`: how much comes back in a second. */
export const BODY = Object.freeze({
  health: Object.freeze({ whole: 100, waits: 5, mends: 14 }), /* (As when he boards a ship: made/boarding/wits.js.) */
  shield: Object.freeze({ whole: 100, waits: 6, mends: 20 }),
  stamina: Object.freeze({ whole: 100, runs: 8, jump: 8, waits: 1, mends: 20, again: 25 }), /* (`again`: once it was empty he runs again from here.) */
  food: Object.freeze({ whole: 100, lasts: 1800, portion: 45, hungry: 25, paces: [0.85, 0.7], stamina: 0.5, mends: 0.5 }), /* (`lasts`: seconds on foot from full to nothing; `hungry`: from here down he is slower and weaker; `paces`: how fast he is then, and with nothing left.) */
});
const clamp = (v, most) => Math.max(0, Math.min(most, v));
/** `rules`: BODY, or another set like it; `food`: how full he is at the start. */
export const createBody = ({ rules = BODY, food = rules.food.whole } = {}) => {
  let unhurt = 99, rested = 99, was = false;
  const it = { health: rules.health.whole, shield: rules.shield.whole, stamina: rules.stamina.whole, food, /** He has run himself out. */ winded: false }, hungry = () => it.food <= rules.food.hungry, most = () => rules.stamina.whole * (hungry() ? rules.food.stamina : 1);
  const api = {
    it, rules, get hungry() { return hungry(); }, /** How fast he walks and runs: 1 as ever. */ get pace() { return it.food <= 0 ? rules.food.paces[1] : hungry() ? rules.food.paces[0] : 1; }, /** How much stamina he can have now. */ get most() { return most(); },
    /** One moment: `runs`: he is running; `air`: off the ground. */
    step(dt, { runs = false, air = false, jumps = false } = {}) {
      const { health, shield, stamina, food: eats } = rules; it.food = clamp(it.food - (eats.whole / eats.lasts) * dt, eats.whole); unhurt += dt; rested = runs || (air && jumps) ? 0 : rested + dt;
      if (runs) it.stamina -= stamina.runs * dt; if (jumps && air && !was) it.stamina -= stamina.jump; was = air && (jumps || was); if (rested > stamina.waits) it.stamina += stamina.mends * dt; it.stamina = clamp(it.stamina, most());
      if (it.stamina <= 0) it.winded = true; else if (it.stamina >= Math.min(stamina.again, most())) it.winded = false;
      if (unhurt > shield.waits) it.shield = clamp(it.shield + shield.mends * dt, shield.whole); if (unhurt > health.waits) it.health = clamp(it.health + health.mends * (hungry() ? eats.mends : 1) * dt, health.whole);
    },
    /** A hit: the shield takes it first, and his health only what is left of it. True when that was the last of his health. What happens then is for whoever holds it to say. */
    struck(harm) { unhurt = 0; const caught = Math.min(it.shield, Math.max(0, harm)); it.shield -= caught; it.health = clamp(it.health - (Math.max(0, harm) - caught), rules.health.whole); return it.health <= 0; },
    /** So many portions eaten: false when he is full already. */
    eats(many = 1) { if (it.food > rules.food.whole - 1) return false; it.food = clamp(it.food + rules.food.portion * many, rules.food.whole); return true; },
    /** He is on his feet again, wherever that is: all whole but his hunger. */
    wakes() { Object.assign(it, { health: rules.health.whole, shield: rules.shield.whole, stamina: most(), winded: false }); unhurt = rested = 99; },
  };
  return api;
};
