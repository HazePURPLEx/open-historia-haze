/*! Open Historia — the shop on his phone, and the black market behind it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "a ingame internet type shop / amazon where you can buy gear / items / illegal stuff" (HazePURPLEx, 2026-12-25). What it sells and what
// each costs, in the game's money. The shop is paid from his bank, the black market in cash and nothing else ("Cash only", 2026-12-25). What he buys is an ordinary thing of his from then on (character.js
// possessions, belongings.js): told, worn, carried, sold and given as any other. Nothing here asks the AI. Pure.
import { CHARACTER_MOST, normalizeCharacter, purseOf, withMoneyOut } from "./character.js";
import { DRUGS, itemIdOf } from "./drugs.js";
import { techAtWork } from "./techAtWork.js";
import { hasYourStats, statsAtWork } from "./yourStats.js";

const cents = (value) => Math.round((Number(value) || 0) * 100) / 100;
const item = (shelf, category, slot) => ([name, price]) => ({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, price, shelf, category, ...(slot ? { slot } : {}) });
// What it sells, by shelf. `slot`: where a thing is worn (belongings.js SLOTS).
export const SHOP = Object.freeze([
  ...[["Winter coat", 120], ["Leather jacket", 180]].map(item("clothes", "Wardrobe", "coat")),
  ...[["White T-shirt", 12], ["Hoodie", 35], ["White shirt", 40]].map(item("clothes", "Wardrobe", "top")),
  ...[["Two-piece suit", 260], ["Dinner suit", 450]].map(item("clothes", "Wardrobe", "suit")),
  ...[["Jeans", 45], ["Tracksuit bottoms", 30]].map(item("clothes", "Wardrobe", "bottoms")),
  ...[["Trainers", 75], ["Leather shoes", 110], ["Boots", 130]].map(item("clothes", "Wardrobe", "shoes")),
  ...[["Sunglasses", 60], ["Steel watch", 220], ["Silver chain", 90]].map(item("clothes", "Wardrobe", "accessory")),
  ...[["Aftershave", 55]].map(item("clothes", "Wardrobe", "scent")),
  ...[["Backpack", 50], ["Torch", 20], ["Tool set", 80], ["Dumbbells", 65], ["Punchbag", 110], ["Tent and sleeping bag", 140], ["First aid kit", 25], ["Pocket knife", 30]].map(item("gear", "Gear")),
  ...[["Smartphone", 550], ["Laptop", 900], ["Tablet", 330], ["Headphones", 120], ["Camera", 480], ["Games console", 280], ["Television", 600], ["Drone", 700], ["3D printer", 850]].map(item("gadgets", "Gear")),
].map(Object.freeze));
// What the market behind it sells: the drugs (drugs.js), and the rest. Each is kept hidden, so nobody he meets is told of it.
export const BLACK_MARKET = Object.freeze([
  ...DRUGS.map((drug) => ({ id: itemIdOf(drug), name: drug.name, price: drug.price, unit: drug.unit, shelf: "drugs", category: "Other", secret: true, drug: drug.id })),
  ...[["Phone in nobody's name", 90, "Gear"], ["Fake driving licence", 300, "Documents"], ["Fake passport", 1800, "Documents"], ["Cloned number plates", 150, "Gear"], ["Lock picks", 45, "Gear"], ["Hidden microphone", 120, "Gear"],
    ["Stab vest", 160, "Gear"], ["Stolen gold watch", 900, "Other"], ["Pistol with no papers", 1500, "Weapons"]]
    .map(([name, price, category]) => ({ ...item("rest", category)([name, price]), secret: true })),
].map(Object.freeze));
// What it costs him: the black market takes less from a name it knows (his Street name, yourStats.js), and from one who knows how to stay hidden
// (techAtWork.js: what those discoveries did for his Suspicion, which has gone).
export const goodsPrice = (world, goods) => (goods?.secret ? cents((goods.price * statsAtWork(world).blackMarket) / (hasYourStats(world) ? techAtWork(world).hidden : 1)) : goods?.price);
export const goodsById = (id) => [...SHOP, ...BLACK_MARKET].find((one) => one.id === id) || null;

// Bought: { world, paid, problem }. A second of the same goes on the first's stack. As one of his identities it is that man's.
export const buyFrom = (world, player, { id = "", many = 1, date = "" } = {}) => {
  const goods = goodsById(id);
  const count = Math.max(1, Math.min(100, Math.trunc(Number(many)) || 1));
  if (!goods) return { world, paid: 0, problem: "It isn't sold here." };
  const cost = cents(goodsPrice(world, goods) * count);
  const { name: holder, bank, cash } = purseOf(world, player), inCash = Boolean(goods.secret), has = inCash ? cash : bank;
  if (has === null || !(Number(has) >= cost)) return { world, paid: 0, problem: inCash ? "You don't have that much in cash." : "You don't have that much." };
  const had = (character) => character.possessions.find((one) => (goods.drug ? one.id === goods.id : one.name === goods.name && one.category === goods.category && (one.heldBy || "") === holder && Boolean(one.secret) === Boolean(goods.secret)));
  const before = normalizeCharacter(world?.character);
  if (!had(before) && before.possessions.length >= CHARACTER_MOST.possessions) return { world, paid: 0, problem: "You own as much as the game can keep. Let something go first." };
  const out = withMoneyOut(world, player, { amount: cost, text: `Bought online: ${count > 1 ? `${count}× ` : ""}${goods.secret ? "a private order" : goods.name}`, date, from: holder, cash: inCash });
  if (!(out.paid > 0)) return { world, paid: 0, problem: "Your bank couldn't pay for it." };
  const character = normalizeCharacter(out.world.character);
  const mine = had(character);
  const possessions = mine
    ? character.possessions.map((one) => (one === mine ? { ...one, quantity: one.quantity + count } : one))
    : [...character.possessions, { ...(goods.drug ? { id: goods.id } : {}), name: goods.name, category: goods.category, value: goods.price, quantity: count, got: date, ...(holder ? { heldBy: holder } : {}), ...(goods.slot ? { slot: goods.slot } : {}), ...(goods.secret ? { secret: true } : {}) }];
  return { world: { ...out.world, character: normalizeCharacter({ ...character, possessions }) }, paid: out.paid, problem: "" };
};
