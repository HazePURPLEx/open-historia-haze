/*! Open Historia — the home that grows with him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "5 6 AND 2" (HazePURPLEx, 2026-12-17), of: a home that grows, from the room in Hackney to a warehouse, a tower and an
// island of his own, each letting him build bigger things, get more out of his people or throw better parties. The kind
// is his to say (a possession's `homeKind`), on the home he lives in. Each has all that the one before it has. Pure.

// `staff`: how much more each of his businesses' people get done; `party`: what one there costs and brings (press.js).
export const HOME_KINDS = Object.freeze({
  room: { label: "A room", cost: 0, upkeep: 0, staff: 1, party: { cost: 150, guests: 20, users: 15, fame: 1, buzz: 0.05, to: 20, connections: 1 } },
  // (Rented or bought where he lives, at prices of their own: homesNear.js.)
  studio: { label: "A studio flat", cost: 0, upkeep: 0, staff: 1, party: { cost: 250, guests: 30, users: 22, fame: 1, buzz: 0.07, to: 23, connections: 1 } },
  flat: { label: "A flat", cost: 0, upkeep: 0, staff: 1, party: { cost: 400, guests: 40, users: 30, fame: 1, buzz: 0.1, to: 27, connections: 1 } },
  house: { label: "A house", cost: 0, upkeep: 0, staff: 1.1, party: { cost: 1200, guests: 80, users: 65, fame: 1, buzz: 0.17, to: 35, connections: 1 } },
  warehouse: { label: "A warehouse", cost: 450000, upkeep: 18000, staff: 1.2, builds: "giant", party: { cost: 6000, guests: 200, users: 150, fame: 2, buzz: 0.3, to: 45, connections: 2 } },
  tower: { label: "A tower", cost: 18000000, upkeep: 900000, staff: 1.5, builds: "giant", party: { cost: 75000, guests: 600, users: 800, fame: 4, buzz: 0.6, to: 75, connections: 3 } },
  island: { label: "Your own island", cost: 75000000, upkeep: 3000000, staff: 1.5, builds: "colossus", party: { cost: 500000, guests: 400, users: 2500, fame: 7, buzz: 1, to: 100, connections: 5 } },
});
export const HOME_ORDER = Object.freeze(Object.keys(HOME_KINDS));
// A kind by its key or its label, exactly; "" for anything else.
export const homeKindSaid = (value) => {
  const said = String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase().replace(/^(a|an|his|your|my)( own)? /, "");
  return HOME_ORDER.find((key) => key === said || HOME_KINDS[key].label.toLowerCase().replace(/^(a|your own) /, "") === said) || "";
};
// The kind he lives in: his home's, else a room. (Read off the record as kept, so it needs no reading of the sheet.)
export const homeKindOf = (character) => {
  const home = (Array.isArray(character?.possessions) ? character.possessions : []).find((item) => item?.home === true && !item.heldBy);
  return homeKindSaid(home?.homeKind) || "room";
};
export const homeOf = (character) => HOME_KINDS[homeKindOf(character)];
// The next of those with one price everywhere, which he buys and puts on the map.
export const nextHome = (kind) => HOME_ORDER.slice(HOME_ORDER.indexOf(kind) + 1).find((key) => HOME_KINDS[key].cost > 0) || "";
// The smallest home a thing of this size can be built in, where it needs one; and whether his will do.
export const NEEDS_HOME = Object.freeze({ giant: "warehouse", colossus: "island" });
export const homeFits = (character, size) => !NEEDS_HOME[size] || HOME_ORDER.indexOf(homeKindOf(character)) >= HOME_ORDER.indexOf(NEEDS_HOME[size]);
