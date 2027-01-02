/*! Open Historia — the shop on his phone, and the black market behind it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "a ingame internet type shop / amazon where you can buy gear / items / illegal stuff" (HazePURPLEx, 2026-12-25). What it sells and what
// each costs, in the game's money. The shop on his phone is paid from his bank, one he stands in as a drink at a bar is (his bank, or cash where that has too little: townPlaces.js), the black market in cash and nothing else ("Cash only", 2026-12-25). What he buys is an ordinary thing of his from then on (character.js
// possessions, belongings.js): told, worn, carried, sold and given as any other. Nothing here asks the AI. Pure.
import { mostOf } from "./rules/numbers.js";
import { ARMS } from "./carriedArms.js";
import { CHARACTER_MOST, normalizeCharacter, purseOf, withMoneyOut } from "./character.js";
import { DRUGS, itemIdOf } from "./drugs.js";
import { blackMarketBy } from "./moneyDoors.js";
import { techAtWork } from "./techAtWork.js";
import { ruleHolds } from "./rules/numbers.js";
import { hasYourStats, statsAtWork } from "./yourStats.js";

const cents = (value) => Math.round((Number(value) || 0) * 100) / 100;
const item = (shelf, category, slot) => ([name, price, more = {}]) => ({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, price, shelf, category, ...(slot ? { slot } : {}), ...more });
// How a thing is drawn in his picture (figureClothes.js), what can be put in it (belongings.js `holds`), and how many are in a full one (taking.js).
const as = (piece, colour) => ({ looks: { ...(piece ? { piece } : {}), ...(colour ? { colour } : {}) } }), bag = { holds: true }, drink = (per, unit = "glasses") => ({ takes: "drink", per, unit }), smoke = (per, unit) => ({ takes: "smoke", per, unit }), eat = (per = 1, unit = "") => ({ takes: "food", ...(per > 1 ? { per, unit } : {}) });
// What it sells, by shelf. `slot`: where a thing is worn (belongings.js SLOTS).
export const SHOP = Object.freeze([
  ...[["Winter coat", 120, as("coat", "navy")], ["Leather jacket", 180, as("leather", "black")]].map(item("clothes", "Wardrobe", "coat")),
  ...[["White T-shirt", 12, as("tee", "white")], ["Hoodie", 35, as("hoodie", "grey")], ["White shirt", 40, as("dressshirt", "white")]].map(item("clothes", "Wardrobe", "top")),
  ...[["Two-piece suit", 260, as("", "navy")], ["Dinner suit", 450, as("", "black")]].map(item("clothes", "Wardrobe", "suit")),
  ...[["Jeans", 45, as("jeans", "denim")], ["Tracksuit bottoms", 30, as("joggers", "charcoal")]].map(item("clothes", "Wardrobe", "bottoms")),
  ...[["Trainers", 75, as("trainers", "white")], ["Leather shoes", 110, as("smart", "black")], ["Boots", 130, as("boots", "brown")]].map(item("clothes", "Wardrobe", "shoes")),
  ...[["Beanie", 15, as("beanie", "black")], ["Baseball cap", 18, as("cap", "navy")], ["Flat cap", 30, as("flatcap", "brown")]].map(item("clothes", "Wardrobe", "head")),
  ...[["Sunglasses", 60, as("shades")]].map(item("clothes", "Wardrobe", "eyes")), ...[["Steel watch", 220, as("metal")]].map(item("clothes", "Wardrobe", "left-wrist")), ...[["Silver chain", 90, as("chain")], ["Wool scarf", 25, as("wound", "grey")]].map(item("clothes", "Wardrobe", "neck")),
  ...[["Leather gloves", 35, as("leather", "black")]].map(item("clothes", "Wardrobe", "fingers")), ...[["Leather belt", 28, as("leather", "brown")]].map(item("clothes", "Wardrobe", "waist")),
  ...[["Aftershave", 55]].map(item("clothes", "Wardrobe", "scent")),
  ...[["Backpack", 50, bag]].map(item("gear", "Gear", "back")), ...[["Holdall", 45, bag]].map(item("gear", "Gear", "right-hand")), ...[["Shoulder holster", 70, bag]].map(item("gear", "Gear", "holster")),
  ...[["Torch", 20], ["Tool set", 80], ["Dumbbells", 65], ["Punchbag", 110], ["Tent and sleeping bag", 140], ["First aid kit", 25], ["Pocket knife", 30]].map(item("gear", "Gear")),
  ...[["Smartphone", 550], ["Laptop", 900], ["Tablet", 330], ["Headphones", 120, { slot: "ears" }], ["Camera", 480], ["Games console", 280], ["Television", 600], ["Drone", 700], ["3D printer", 850]].map(item("gadgets", "Gear")),
  ...[["Bottle of whisky", 28, drink(16)], ["Bottle of vodka", 18, drink(16)], ["Bottle of red wine", 9, drink(6)], ["Six cans of beer", 8, drink(6, "cans")], ["Packet of cigarettes", 9.5, smoke(20, "cigarettes")], ["Box of cigars", 30, smoke(5, "cigars")]].map(item("drink", "Other")),
  ...[["Sandwich", 3, eat()], ["Ready meal", 3.5, eat()], ["Chocolate bar", 0.7, eat()], ["Loaf of bread", 1.1, eat(8, "slices")], ["Bag of apples", 1.8, eat(6, "apples")], ["Box of energy bars", 6, eat(6, "bars")], ["A week's food", 45, eat(21, "meals")]].map(item("food", "Other")),
  ...[["Lighter", 1], ["Umbrella", 12], ["Toiletries", 8], ["Painkillers", 2.5], ["Paperback", 8], ["Pack of cards", 4]].map(item("everyday", "Other")),
].map(Object.freeze));
export const SHELVES = Object.freeze([["clothes", "Clothes"], ["gear", "Gear"], ["gifts", "Gifts"], ["gadgets", "Gadgets"], ["food", "Food"], ["drink", "Drink and smokes"], ["everyday", "Everyday"]]);
// What the market behind it sells: the drugs (drugs.js), and the rest. Each is kept hidden, so nobody he meets is told of it.
export const BLACK_MARKET = Object.freeze([
  ...DRUGS.map((drug) => ({ id: itemIdOf(drug), name: drug.name, price: drug.price, unit: drug.unit, shelf: "drugs", category: "Other", secret: true, drug: drug.id })),
  ...[["Phone in nobody's name", 90, "Gear"], ["Fake driving licence", 300, "Documents"], ["Fake passport", 1800, "Documents"], ["Cloned number plates", 150, "Gear"], ["Lock picks", 45, "Gear"], ["Hidden microphone", 120, "Gear"],
    ["Stab vest", 160, "Gear"], ["Stolen gold watch", 900, "Other"]]
    .map(([name, price, category]) => ({ ...item("rest", category)([name, price]), secret: true })),
  ...[["Pistol", 1500], ["Shotgun", 1800], ["Rifle", 4500], ["Long rifle", 9000]].map(([name, price], n) => ({ ...item("rest", "Weapons", "right-hand")([`${name} with no papers`, price]), arm: ["pistol", "shotgun", "rifle", "long"][n], ...(n ? {} : { armLook: "hazard" }), secret: true })),
].map(Object.freeze));
// What the armoury of a garrison in a colony of his sells him (Garrison in ColonyCard.jsx), from his bank and with nothing to hide: every kind (carriedArms.js).
const ARMOURY_PRICES = { pistol: 600, shotgun: 900, rifle: 2000, long: 6000, coil: 25000, beam: 60000, launcher: 18000, blade: 1200 };
export const ARMOURY = Object.freeze(Object.values(ARMS).map((arm) => Object.freeze({ ...item("armoury", "Weapons", "right-hand")([arm.name, ARMOURY_PRICES[arm.id]]), id: `armoury-${arm.id}`, arm: arm.id })));
// What it costs him: the black market takes less from a name it knows (his Street name, yourStats.js), from one with a woman of his in crime where he is
// (moneyDoors.js), and from one who knows how to stay hidden
// (techAtWork.js: what those discoveries did for his Suspicion, which has gone).
export const goodsPrice = (world, goods) => (goods?.secret ? cents((goods.price * statsAtWork(world).blackMarket * blackMarketBy(world)) / (hasYourStats(world) ? techAtWork(world).hidden : 1)) : goods?.price);
export const goodsById = (id) => [...SHOP, ...BLACK_MARKET, ...ARMOURY].find((one) => one.id === id) || null;

// The one of his that more of the same goes on.
const hadOf = (character, goods, holder) => character.possessions.find((one) => (goods.drug ? one.id === goods.id : one.name === goods.name && one.category === goods.category && (one.heldBy || "") === holder && Boolean(one.secret) === Boolean(goods.secret)));
// So many of a thing put with what he has, however it came: bought, or had for him (onceAMonth.js).
export const withGoods = (world, goods, count, { holder = "", date = "" } = {}) => {
  const character = normalizeCharacter(world?.character);
  const mine = hadOf(character, goods, holder);
  const possessions = mine
    ? character.possessions.map((one) => (one === mine ? { ...one, quantity: one.quantity + count, ...(goods.arm ? { arm: goods.arm, ...(goods.armLook && !one.arm ? { armLook: goods.armLook } : {}) } : {}) } : one))
    : [...character.possessions, { ...(goods.drug ? { id: goods.id } : {}), name: goods.name, category: goods.category, value: goods.price, quantity: count, got: date, ...(holder ? { heldBy: holder } : {}), ...(goods.slot ? { slot: goods.slot } : {}), ...Object.fromEntries(["looks", "holds", "takes", "per", "unit", "arm", "armLook"].filter((key) => goods[key] && !goods.drug).map((key) => [key, goods[key]])), ...(goods.secret ? { secret: true } : {}) }];
  return { ...world, character: normalizeCharacter({ ...character, possessions }) };
};

const fromPocket = ({ bank, cash }, cost) => !(Number(bank) >= cost) && Number(cash) >= cost;
/** Whether he can pay so much in a shop he stands in. */
export const canPayIn = (purse, cost) => Number(purse?.bank) >= cost || fromPocket(purse || {}, cost);
// Bought: { world, paid, problem }. A second of the same goes on the first's stack. As one of his identities it is that man's.
// `at`: the shop on the map he is in, for his statement. `off`: hundredths off the price, where he buys from somebody who came down for him, and `told`: what his bank or his cash says of it then (talk/dealer.js).
export const buyFrom = (world, player, { id = "", many = 1, date = "", off = 0, told = "", at = "" } = {}) => {
  const goods = goodsById(id);
  const count = Math.max(1, Math.min(100, Math.trunc(Number(many)) || 1));
  if (!goods) return { world, paid: 0, problem: "It isn't sold here." };
  const cost = cents(cents(goodsPrice(world, goods) * (1 - off / 100)) * count);
  const { name: holder, bank, cash } = purseOf(world, player), onlyCash = Boolean(goods.secret) && ruleHolds(world, "n-cash"), inCash = onlyCash || (Boolean(at) && !goods.secret && fromPocket({ bank, cash }, cost)), has = inCash ? cash : bank;
  if (has === null || !(Number(has) >= cost)) return { world, paid: 0, problem: onlyCash ? "You don't have that much in cash." : "You don't have that much." };
  const before = normalizeCharacter(world?.character);
  if (!hadOf(before, goods, holder) && before.possessions.length >= mostOf("m-possessions")) return { world, paid: 0, problem: "You own as much as the game can keep. Let something go first." };
  const out = withMoneyOut(world, player, { amount: cost, text: told || `${goods.shelf === "armoury" ? "Bought at the garrison" : at ? `Bought at ${at}` : "Bought online"}: ${count > 1 ? `${count}× ` : ""}${goods.secret ? "a private order" : goods.name}`, date, from: holder, cash: inCash });
  if (!(out.paid > 0)) return { world, paid: 0, problem: "Your bank couldn't pay for it." };
  return { world: withGoods(out.world, goods, count, { holder, date }), paid: out.paid, problem: "" };
};
