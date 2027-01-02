/*! Open Historia — what kind of place a bar, a bank or a shop on the street map is © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// By the map's own fields for it, never by its name. On its own, as the worker that reads the tiles needs nothing else of the game (plots/plotWorker.js).
// `name`: many of them; `one`: one of them.
export const PLACE_KINDS = Object.freeze({
  bar: { name: "Bars and pubs", one: "Bar" }, food: { name: "Food", one: "Food" }, bank: { name: "Banks", one: "Bank" }, shop: { name: "Shops", one: "Shop" },
  hotel: { name: "Hotels", one: "Hotel" }, gym: { name: "Gyms and pools", one: "Gym" }, out: { name: "Nights out", one: "Night out" },
});
// By the map's own words for a place, its class and the finer one under it.
const NIGHTS = { nightclub: "Nightclub", theatre: "Theatre", cinema: "Cinema" }, GYMS = { sports_centre: "Sports centre", fitness_centre: "Gym", fitness_station: "", swimming_pool: "Pool", swimming: "Pool" };
const FOOD = { restaurant: "Restaurant", cafe: "Café", fast_food: "Fast food" }, BARS = { bar: "Bar", beer: "Pub" };
const SHOPS = new Set(["shop", "clothing_store", "grocery", "alcohol_shop", "bakery"]), NO_SHOP = new Set(["beauty", "tattoo", "optician", "copyshop", "charity"]);
// What a shop sells, by the shelves of the game's own Shop (shop.js SHELVES): by the map's own word for what kind of shop it is. One it has no such word for sells all of them.
const FOODS = ["food"], CORNER = ["food", "drink", "everyday"], WEAR = ["clothes"], TECH = ["gadgets"], TOOLS = ["gear"], ALL = ["clothes", "gear", "gifts", "gadgets", "everyday"];
const SELLS = Object.freeze({
  supermarket: CORNER, convenience: CORNER, general: CORNER, kiosk: CORNER, newsagent: CORNER, grocery: CORNER, greengrocer: FOODS, butcher: FOODS, bakery: FOODS, deli: FOODS, cheese: FOODS, seafood: FOODS,
  confectionery: ["food", "gifts"], chocolate: ["food", "gifts"], alcohol: ["drink"], beverages: ["drink"], wine: ["drink"], tobacco: ["drink"], marketplace: ["food", "clothes", "gifts", "everyday"],
  clothes: WEAR, shoes: WEAR, boutique: WEAR, fashion: WEAR, fashion_accessories: WEAR, tailor: WEAR, leather: WEAR, second_hand: WEAR, bag: ["clothes", "gear"], accessories: WEAR, jewelry: ["clothes", "gifts"], watches: WEAR, perfumery: WEAR, cosmetics: WEAR,
  electronics: TECH, computer: TECH, mobile_phone: TECH, hifi: TECH, camera: TECH, photo: TECH, video_games: TECH, music: TECH, hardware: TOOLS, doityourself: TOOLS, outdoor: TOOLS, sports: TOOLS, bicycle: TOOLS,
  florist: ["gifts"], gift: ["gifts"], toys: ["gifts"], garden_centre: ["gifts"], books: ["everyday"], stationery: ["everyday"], chemist: ["everyday"], department_store: ALL, mall: ALL,
});
export const sellsAt = (finer) => SELLS[finer] || null;
/** { kind, one: what one of them is called } of a place on the street map, or null for one that isn't shown. */
export const kindOfPlace = ({ class: is = "", subclass: finer = "" } = {}) => {
  if (NIGHTS[finer] || NIGHTS[is]) return { kind: "out", one: NIGHTS[finer] || NIGHTS[is] };
  if (GYMS[finer] || GYMS[is]) return { kind: "gym", one: GYMS[finer] || GYMS[is] };
  if (BARS[is]) return { kind: "bar", one: BARS[is] };
  if (FOOD[is]) return { kind: "food", one: FOOD[is] };
  if (is === "bank") return { kind: "bank", one: PLACE_KINDS.bank.one };
  if (is === "lodging") return { kind: "hotel", one: PLACE_KINDS.hotel.one };
  return SHOPS.has(is) && !NO_SHOP.has(finer) ? { kind: "shop", one: PLACE_KINDS.shop.one, ...(SELLS[finer] ? { sells: SELLS[finer] } : {}) } : null;
};
