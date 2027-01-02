/*! Open Historia — first person: food and rounds as he carries them, for the wheel, the bag and his weapons © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure: no picture, no keys. Food and rounds are ordinary possessions (runtime/taking.js): `takes: "food"`, with `fills` for how much of a whole portion one is; `loads`: which weapon rounds are for. Their host keeps them; here is what onMade.js is given of them.
import { amountLeft, usedUp } from "../../../runtime/taking.js";

export const SAYS = Object.freeze({ food: (n) => `You have ${n} left.`, rounds: (n) => `You carry ${n} more rounds for it.` });
/** `things`: his tools, weapons and powers (kept.js); `possessions`: his food and rounds; `endless(id)`: that weapon needs no rounds; `changed(possessions)`: some of it was used or added. */
export const createCarried = ({ things = [], possessions = [], endless = () => false, changed = () => {}, says = SAYS } = {}) => {
  let all = possessions.map((one) => ({ ...one })); const put = (list) => { all = list; changed(all); }, uses = (one, n) => { const { item, used } = usedUp(one, n); put(all.flatMap((it) => (it !== one ? [it] : item ? [item] : []))); return used; };
  const rounds = (id) => all.find((one) => one.loads === id), left = (id) => { const one = rounds(id); return one ? amountLeft(one) : 0; }, needs = (one) => one.sort === "weapon" && !endless(one.id);
  return {
    get all() { return all; },
    /** For `createFirst({ items })` and `kept.has`. */ items: () => [...things.map((one) => (needs(one) ? { ...one, says: `${one.says || ""} ${says.rounds(left(one.id))}`.trim() } : one)), ...all.filter((one) => one.takes === "food").map((one) => ({ id: one.id, sort: "food", name: one.name, many: amountLeft(one), portions: one.fills || 1, says: `${one.says || ""} ${says.food(amountLeft(one))}`.trim() }))],
    /** For `createFirst({ eats })`. */ eats: ({ id }) => { const one = all.find((it) => it.id === id && it.takes === "food"); if (!one) return false; uses(one, 1); return true; },
    /** For `createFirst({ spare })`. */ spare: (id) => { const one = things.find((it) => it.id === id); return one && needs(one) ? { left: () => left(id), takes: (n) => { const has = rounds(id); return has && n > 0 ? uses(has, n) : 0; } } : null; },
    /** He finds or buys some: added to what he has of the same. */ gets(row) { const had = all.find((one) => one.id === row.id); put(had ? all.map((one) => (one === had ? { ...one, quantity: one.quantity + row.quantity } : one)) : [...all, { ...row }]); },
  };
};
