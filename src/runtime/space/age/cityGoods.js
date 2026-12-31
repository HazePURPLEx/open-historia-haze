/*! Open Historia — what is sold in the cities of other peoples: their weapons, their food and drink, and what one hears over it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Paid in credits (credits.js), in thousandths of one as everything beyond the Earth. A weapon does what its kind does anywhere (carriedArms.js) and costs what the armoury of a colony
// asks for that kind (shop.js); what is theirs is only how it looks and what they call it, and only they sell it. It is a thing of his from then on, like any other.
// A drink counts as a drink, as at any bar. Whatever he eats or drinks, he hears one thing that is true that day. Nothing is told to the AI. Pure.
import { mostOf } from "../../rules/numbers.js";
import { ARMS, armsOfThe, looksOf } from "../../carriedArms.js";
import { normalizeCharacter, purseOf } from "../../character.js";
import { ARMOURY, withGoods } from "../../shop.js";
import { withTaken } from "../../taking.js";
import { marketAt, wantedAt } from "./buying.js";
import { payCredits } from "./credits.js";
import { dearFor } from "./crimes.js";
import { jobSaid, jobsAt } from "./jobs.js";

const LISS_ARMS = Object.freeze({
  winged: { name: "Winged sword", says: "Pearl, with wings of gold. Their guards carry it, and it weighs next to nothing." },
  reef: { name: "Reef rifle", says: "Pearl over a quick, steady rifle. Light enough to swim with." },
  current: { name: "Current rifle", says: "Throws a dart with magnets, through everything in its way." },
  tide: { name: "Tide rifle", says: "A beam as steady as the tide. It burns whatever you hold it on." },
});
/** What each people calls its own weapons, and says of them, by their look. */
const CALLED = Object.freeze({ liss: LISS_ARMS });
/** The weapons a people sells: [{ id, kind, look, name, says, price }], the cheapest first. `who`: as carriedArms.js CARRIED_BY has it. */
export const armsSoldBy = (who) => armsOfThe(who).map(({ kind, look }) => { const own = CALLED[who]?.[look], plain = looksOf(kind).find((one) => one.id === look); return { id: `${who}-${look}`, kind, look, name: own?.name || `${ARMS[kind].name}: ${plain.name.toLowerCase()}`, says: own?.says || ARMS[kind].says, price: ARMOURY.find((one) => one.arm === kind).price }; }).sort((a, b) => a.price - b.price);

const dish = (id, name, price, says, more = {}) => Object.freeze({ id, name, price, says, ...more });
/** What each people eats and drinks. `drink`: it goes to his head like any other drink. */
export const MENUS = Object.freeze({
  liss: Object.freeze([
    dish("tide-broth", "Tide broth", 100, "Clear and hot, with leaves that open while you watch."),
    dish("sea-grapes", "Sea grapes on ice", 100, "They burst. Eat them quickly, the ice is from the pole."),
    dish("glass-eel", "Glass eel, seared", 200, "You can see the plate through it until it is done."),
    dish("lily-feast", "Lily feast", 400, "Seven small plates, one for each sea. It takes an hour, and nobody hurries you."),
    dish("first-water", "Water of the first sea", 0, "Guests drink first, and guests don't pay."),
    dish("moon-foam", "Moon foam", 100, "Cold, white and stronger than it looks.", { drink: true }),
    dish("gold-tide", "Gold tide", 100, "Warm, with salt on the rim. It glows a little.", { drink: true }),
  ]),
});
export const menuOf = (who, ids = null) => (MENUS[who] || []).filter((one) => !ids || ids.includes(one.id));

/** What something of theirs costs him on that day: more for a while after a crime of his there (crimes.js). */
export const priceHere = (world, who, row, date) => dearFor(world, who, row.price, date);
const has = (world, name, holder) => normalizeCharacter(world?.character).possessions.find((one) => one.name === name && one.category === "Weapons" && (one.heldBy || "") === holder && !one.secret);
/** Whether he owns one of these already: how many. */
export const ownsArm = (world, player, row) => has(world, row.name, purseOf(world, player).name)?.quantity || 0;
/** One of their weapons, his from now on: { world } or { world, problem }. */
export const withCityArm = (world, player, { who, id }, { date }) => {
  const row = armsSoldBy(who).find((one) => one.id === id); if (!row) return { world, problem: "It isn't sold here." };
  const { name: holder } = purseOf(world, player); if (!has(world, row.name, holder) && normalizeCharacter(world?.character).possessions.length >= mostOf("m-possessions")) return { world, problem: "You own as much as the game can keep. Let something go first." };
  const paid = payCredits(world, player, priceHere(world, who, row, date), row.name, date); if (paid.problem) return { world, problem: paid.problem };
  return { world: withGoods(paid.world, { name: row.name, category: "Weapons", price: row.price, slot: "right-hand", arm: row.kind, armLook: row.look }, 1, { holder, date }) };
};
/** Something eaten or drunk at a table of theirs. { world } or { world, problem }. */
export const withMeal = (world, player, { who, id }, { date }) => {
  const row = menuOf(who).find((one) => one.id === id); if (!row) return { world, problem: "They don't make that." };
  const paid = payCredits(world, player, priceHere(world, who, row, date), row.name, date); if (paid.problem) return { world, problem: paid.problem };
  return { world: row.drink ? withTaken(paid.world, "", "drink", 1, date) : paid.world };
};
/** What is said at the next table: true on that day, and of use to somebody who trades or looks for work. `station`: whose market and board it is about. Always the same on the same day, in the same order. */
export const heardAt = (world, station, date) => {
  const rows = []; for (const good of marketAt(world, station, date)) { const where = good.cheap ? wantedAt(world, good.key, station, date)[0] : null; if (where) rows.push(`${good.name} is cheap up on the station just now, and they pay well for it at ${where.name}.`); else if (good.dear) rows.push(`They never have enough ${good.name.toLowerCase()} up on the station. Whoever brings some is paid well.`); }
  for (const job of jobsAt(world, station, date).slice(0, 3)) rows.push(`There is work on the board: ${jobSaid(world, job, date).title}.`);
  const from = rows.length ? [...date].reduce((sum, letter) => sum * 7 + letter.charCodeAt(0), 0) % rows.length : 0; return [...rows.slice(from), ...rows.slice(0, from)];
};
