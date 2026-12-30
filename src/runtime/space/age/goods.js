/*! Open Historia — the goods of space: the one list that mining, loot and the markets read © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The three goods everybody lives by (food, metal and fuel) are lines.js's and stay there: "people", "building" and "ships" are their keys in a hold and in a market. This is
// everything else a ship can carry to a market. A row of the hold (hold.js) has one of these ids as its `key`, and one load of it weighs `weight` tonnes.
//
//   price   what a load costs where it is neither made nor wanted, in credits (credits.js): never write a sum of it anywhere else
//   kind    "mined" out of the ground, "made" by people, or "found" in wrecks and with pirates
//   from, use   one sentence each for the player: where it comes from, and what it is good for
//   rich    the sorts of ground (lines.js sortOf: rock, soil, ice, cloud, gas) it is cheap on; round the Earth "earth", and where pirates live "lair"
//   wants   the sorts of ground whose people pay well for it
//
// Pure, and it asks for no other file. Nothing is told to the AI.
const good = (id, name, kind, price, rich, wants, from, use) => [id, Object.freeze({ id, name, kind, price, weight: 1, rich: Object.freeze(rich), wants: Object.freeze(wants), from, use })];

export const GOODS = Object.freeze(Object.fromEntries([
  good("ice", "Water ice", "mined", 100, ["ice"], ["rock", "cloud"], "Cut from frozen moons and comets.", "People drink it, and air is made of it."),
  good("ore-iron", "Iron ore", "mined", 200, ["rock"], ["gas", "earth"], "Dug from rocky moons and asteroids.", "Works melt it into steel."),
  good("ore-copper", "Copper ore", "mined", 300, ["rock"], ["cloud", "earth"], "Dug from rocky moons and asteroids.", "Every wire on a ship is made of it."),
  good("ore-titanium", "Titanium ore", "mined", 500, ["rock"], ["gas", "ice"], "Dug from old lava plains.", "Hulls are built of it."),
  good("ore-rare", "Rare earth ore", "mined", 900, ["soil"], ["earth", "cloud"], "Dug from dry worlds with old ground.", "Engines and screens need a little of it."),
  good("crystal", "Raw crystal", "mined", 1300, ["ice"], ["earth", "soil"], "Broken out of deep ice and caves.", "Cut for lenses and lasers."),
  good("ore-platinum", "Platinum ore", "mined", 1800, ["rock"], ["earth", "gas"], "Rare, in the hearts of broken asteroids.", "Fusion engines can't run without it."),
  good("helium3", "Helium-3", "mined", 2200, ["gas"], ["earth", "ice"], "Skimmed from the clouds of giant planets.", "Fuel for fusion power stations."),
  good("parts", "Machine parts", "made", 700, ["earth"], ["rock", "ice", "gas"], "Made in the factories of large places.", "Mines and stations wear them out."),
  good("medicine", "Medicine", "made", 1100, ["earth", "soil"], ["rock", "ice"], "Made in laboratories.", "Small places far out have none of their own."),
  good("electronics", "Electronics", "made", 1400, ["earth"], ["soil", "gas", "ice"], "Made in the factories of large places.", "Ships and homes are run by them."),
  good("luxuries", "Fine goods", "made", 1800, ["earth", "cloud"], ["rock", "soil"], "Cloth, wine and glass from old workshops.", "People far from home pay well for them."),
  good("scrap", "Ship scrap", "found", 150, ["lair"], ["earth", "rock"], "Left over where ships were shot apart.", "Yards melt it down again."),
  good("curio", "Alien curios", "found", 3000, ["lair"], ["earth", "soil"], "Pirates take them from travellers.", "Collectors want them."),
]));
/** One of them by its id, or null. */
export const goodBy = (id) => (Object.hasOwn(GOODS, id) ? GOODS[id] : null);
