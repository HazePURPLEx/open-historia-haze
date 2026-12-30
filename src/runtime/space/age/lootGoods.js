/*! Open Historia — the goods pirates may have aboard © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One load is a tonne. `price`: pounds for a load.
export const FOUND_GOODS = Object.freeze(Object.fromEntries([
  ["scrap", "Ship scrap", 30000], ["food", "Food", 30000], ["parts", "Machine parts", 150000], ["medicine", "Medicine", 250000], ["electronics", "Electronics", 350000], ["luxuries", "Fine goods", 400000],
  ["ore-iron", "Iron ore", 20000], ["ore-copper", "Copper ore", 40000], ["ore-titanium", "Titanium ore", 70000], ["ore-platinum", "Platinum ore", 450000], ["helium3", "Helium-3", 600000], ["relic", "Alien relics", 900000],
].map(([key, name, price]) => [key, Object.freeze({ key, name, price })])));
