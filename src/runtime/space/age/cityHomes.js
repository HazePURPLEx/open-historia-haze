/*! Open Historia — homes to buy in the cities of other peoples © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Paid for in credits, all at once, and from then on an ordinary property of his (character.js): it is on his Properties tab, he can call it his home, change its name, let it or part with it there like any other. Which of a city's
// homes that is, is kept beside it (`age.homes`, record.js: { "<people>:<id>": { on, item } }, `item`: its id on his sheet), so that its door still knows him when he has called it something else, and the home is for sale again
// once it is no longer on his sheet. Where they stand and what they look like is each city's own (Game/Space/made/doings/<people>/homes.js). Pure.
import { normalizeCharacter, withPropertyEdit } from "../../character.js";
import { withOwnChange } from "../../ownChange.js";
import { isProperty } from "../../property.js";
import { PER_CREDIT } from "../coins.js";
import { creditWorth, payCredits } from "./credits.js";
import { ageOf, withAge } from "./record.js";

/** What each home costs, in whole credits: the one place to change it. */
export const HOME_PRICES = Object.freeze({ liss: Object.freeze({ garden: 100_000, shore: 350_000, villa: 1_000_000 }) });
// `price`: thousandths of a credit, as all that is paid in space (credits.js). `kind`: homeRise.js HOME_KINDS. `has`: what it has, as it is written on his sheet. `sees`: what one sees from it.
const home = (name, credits, kind, where, says, sees, has) => Object.freeze({ name, price: credits * PER_CREDIT, kind, where, says, sees, has: Object.freeze(has) });
const HOMES = Object.freeze({
  liss: {
    garden: home("Garden flat", HOME_PRICES.liss.garden, "flat", "The garden terrace, in the city of the Liss", "The ground floor of a round house with green hanging from every balcony.", "Its own garden and the lights of the arrival square", ["Green walls grown in folds", "Kitchen and a table of coral for four", "A wall of hollows for what is dear", "Shell bed in a room of its own", "Round bath behind strands of pearl", "Garden with two floating loungers"]),
    shore: home("House with the bent roof", HOME_PRICES.liss.shore, "house", "The shore terrace, in the city of the Liss", "One long room under a white shell, open to the water behind it.", "The sea, the ships of the port, the towers behind the square", ["Kitchen with a bar of shell", "Table of coral for four", "Bed in an open shell", "Round bath by the glass", "Terrace with a pool"]),
    villa: home("Villa under the shell", HOME_PRICES.liss.villa, "house", "The shell terrace, in the city of the Liss", "One great round room under a shell of eleven parts, on a terrace of its own.", "The arrival square, the ships of the port and the first towers of the canal", ["Terrace of its own on a stem over the sea", "Pool that runs over the edge", "Table for five under the rim of the shell", "Kitchen with a round bar", "Bed in an open shell", "Round bath by the glass"]),
  },
});
const keyOf = (who, id) => `${who}:${id}`;
/** One of their homes, as it is sold: { id, name, price, kind, where, says, sees, has }, or null. */
export const homeOfThe = (who, id) => (HOMES[who]?.[id] ? { id, ...HOMES[who][id] } : null);
export const homesOfThe = (who) => Object.keys(HOMES[who] || {}).map((id) => homeOfThe(who, id));
const itemOf = (world, who, id) => { const kept = ageOf(world).homes?.[keyOf(who, id)]; return (kept && normalizeCharacter(world?.character).possessions.find((one) => one.id === kept.item && isProperty(one))) || null; };
/** The home as it is on his sheet, once it is his: his own name for it, whether he lives there; or null. */
export const ownedHome = (world, who, id) => itemOf(world, who, id);

/** He buys it: { world } or { world, problem }. */
export const withCityHome = (world, player, { who, id }, { date }) => {
  const row = homeOfThe(who, id); if (!row) return { world, problem: "That home isn't for sale." }; if (itemOf(world, who, id)) return { world, problem: "It is yours already." };
  const paid = payCredits(world, player, row.price, row.name, date); if (paid.problem) return { world, problem: paid.problem };
  const was = normalizeCharacter(paid.world?.character), known = new Set(was.possessions.map((one) => one.id)), called = new Set(was.possessions.map((one) => one.name.toLowerCase())); let name = row.name; for (let n = 2; called.has(name.toLowerCase()); n += 1) name = `${row.name} ${n}`;
  const value = Math.round((row.price / 1000) * creditWorth(world)), category = was.settings.categories.find((each) => isProperty({ category: each })) || "Properties", next = withOwnChange(paid.world, (character) => withPropertyEdit(character, { name, category, location: row.where, homeKind: row.kind, value, boughtFor: value, features: [...row.has] }));
  const item = normalizeCharacter(next.character).possessions.find((one) => !known.has(one.id) && one.name === name); if (!item) return { world, problem: "You own as much as the game can keep. Let something go first." };
  return { world: withAge(next, (age) => ({ homes: { ...age.homes, [keyOf(who, id)]: { on: date, item: item.id } } })) };
};
/** From now on he lives there. */
export const withCityHomeLived = (world, who, id) => { const item = itemOf(world, who, id); return item ? { world: item.home ? world : withOwnChange(world, (character) => withPropertyEdit(character, { ...item, home: true }, item)) } : { world, problem: "It isn't yours." }; };
