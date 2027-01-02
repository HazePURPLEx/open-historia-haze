/*! Open Historia — what is sold in the cities of other peoples: their weapons, their food and drink, their clothes, and what one hears over it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Paid in credits (credits.js), in thousandths of one as everything beyond the Earth. A weapon does what that one of its kind does anywhere (carriedArms.js armWith) and costs what the armoury of a colony
// asks for its kind (shop.js); how it looks, what it does and what they call it is theirs, and only they sell it. It is a thing of his from then on, like any other.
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
    dish("urchin-fruit", "Urchin fruit", 100, "The spines are soft. Peel it with your thumb."),
    dish("star-fruit", "Star fruit", 100, "Sour at the tips, sweet in the middle."),
    dish("drop-fruit", "Drop fruit", 100, "Full of juice. Bend forward when you bite."),
    dish("morning-bread", "Morning bread", 100, "Wound by hand, and still warm."),
    dish("sea-preserve", "Sea preserve", 100, "Fruit or weed of the gardens, sweet, sharp or hot. The colour tells you which."),
    dish("tide-cake", "Tide cake", 200, "It hovers so that nothing presses it."),
    dish("morning-fish", "Fish of the morning", 200, "Cut thin for you and eaten raw, straight off the ice."),
    dish("ice-crab", "Crab off the ice", 300, "Cracked for you, and eaten with the fingers."),
    dish("amber-roe", "Amber roe", 200, "Small, bright and salty. One spoon of it is enough."),
    dish("grape-wine", "Sea-grape wine", 200, "Pressed from sea grapes and kept under water for a year.", { drink: true }),
  ]),
});
export const menuOf = (who, ids = null) => (MENUS[who] || []).filter((one) => !ids || ids.includes(one.id));

const cloth = (name, price, slot, piece, says, more = {}) => Object.freeze({ name, price, slot, piece, says, category: "Wardrobe", ...more });
/** What each people makes to wear, and in which colours: [its name, the one nearest to it in his picture (figureClothes.js)]. */
const CLOTHES = Object.freeze({
  liss: { cuts: { gown: cloth("tide gown", 600, "coat", "robe", "Falls like water and never creases."), coat: cloth("harbour coat", 500, "coat", "coat", "Keeps out the spray and the wind, and weighs nothing."), tunic: cloth("tunic", 200, "top", "shirt", "What most of them wear on most days."), shoes: cloth("soft shoes", 200, "shoes", "smart", "Soles of gold, and not a sound on stone."), bag: cloth("shell bag", 200, "right-hand", "", "Closes like a shell and stays dry inside.", { category: "Gear", holds: true }), hat: cloth("sun hat", 100, "head", "fedora", "For the hours when nobody else goes out."), shawl: cloth("silk shawl", 100, "neck", "loose", "Sea silk, folded. It is warmer than it looks.") },
    hues: { pearl: ["Pearl", "white"], sea: ["Sea-green", "teal"], deep: ["Deep blue", "navy"], foam: ["Foam-green", "sage"], gold: ["Golden", "mustard"], coral: ["Coral", "rust"], mist: ["Mist-grey", "grey"], blue: ["Dusk blue", "denim"], straw: ["Straw", "oat"] } },
});
/** One thing to wear of theirs, by its cut and colour ("coat-gold"): { id, cut, hue, name, says, price, … }, or null. */
export const clothOf = (who, id) => { const { cuts, hues } = CLOTHES[who] || {}, [cut, hue] = String(id).split("-"), one = cuts?.[cut], tint = hues?.[hue]; return one && tint ? { ...one, id, cut, hue, tint: tint[0], cloth: one.name, name: `${tint[0]} ${one.name}`, looks: { ...(one.piece ? { piece: one.piece } : {}), colour: tint[1] } } : null; };

/** What something of theirs costs him on that day: more for a while after a crime of his there (crimes.js). */
export const priceHere = (world, who, row, date) => dearFor(world, who, row.price, date);
const has = (world, name, holder, category = "Weapons") => normalizeCharacter(world?.character).possessions.find((one) => one.name === name && one.category === category && (one.heldBy || "") === holder && !one.secret);
/** Whether he owns one of these already: how many. */
export const ownsArm = (world, player, row) => has(world, row.name, purseOf(world, player).name)?.quantity || 0;
/** How many of these to wear he owns already. */
export const ownsCloth = (world, player, row) => has(world, row.name, purseOf(world, player).name, row.category)?.quantity || 0;
/** So many of one thing character.js keeps at most. */ const MOST = 1e6;
/** What he buys is his: paid for in credits, and among his things. */
const bought = (world, player, { who, row, goods }, date) => {
  const { name: holder } = purseOf(world, player); if (!has(world, row.name, holder, goods.category) && normalizeCharacter(world?.character).possessions.length >= mostOf("m-possessions")) return { world, problem: "You own as much as the game can keep. Let something go first." };
  if ((has(world, row.name, holder, goods.category)?.quantity || 0) >= MOST) return { world, problem: "You own as many of these as the game can keep." };
  const paid = payCredits(world, player, priceHere(world, who, row, date), row.name, date); if (paid.problem) return { world, problem: paid.problem };
  return { world: withGoods(paid.world, { name: row.name, price: row.price, ...goods }, 1, { holder, date }) };
};
/** Something of theirs to wear, his from now on: { world } or { world, problem }. */
export const withCityCloth = (world, player, { who, id }, { date }) => { const row = clothOf(who, id); return row ? bought(world, player, { who, row, goods: { category: row.category, slot: row.slot, looks: row.looks, ...(row.holds ? { holds: true } : {}) } }, date) : { world, problem: "It isn't sold here." }; };
/** One of their weapons, his from now on: { world } or { world, problem }. */
export const withCityArm = (world, player, { who, id }, { date }) => {
  const row = armsSoldBy(who).find((one) => one.id === id); if (!row) return { world, problem: "It isn't sold here." };
  return bought(world, player, { who, row, goods: { category: "Weapons", slot: "right-hand", arm: row.kind, armLook: row.look } }, date);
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
