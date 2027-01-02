/*! Open Historia — first person: the plain signs of what he can hold © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each is one filled outline in a square of 48.
const SIGNS = {
  bare: "M15 44V33l-6-9c-1.4-2.2 1.6-4.6 3.5-2.8L17 26V9.5a2.6 2.6 0 0 1 5.2 0V21h1V6.6a2.6 2.6 0 0 1 5.2 0V21h1V9a2.6 2.6 0 0 1 5.2 0v13.400h1v-8a2.500 2.500 0 0 1 5 0V32c0 3-1.600 5-3 7v5z",
  scanner: "M8 6h32v24H30v4l4 12h-9l-4-12v-4H8zM12 10v16h24V10zM23 12h2v5h5v2h-5v5h-2v-5h-5v-2h5z", cutter: "M4 16h22v-4h8v4h4l7-3-4 7 4 7-7-3H24l2 14h-9l-3-12H4z",
  pistol: "M5 13h37v9H26c0 5-2 7-6 7h-2l3 12H10L7 24H5z", shotgun: "M2 18h44v5H30v3H18l-3 4-3 8H3l4-13H2z", rifle: "M1 18h6l2-4h20v4h17v4H32v3h-4l2 11h-6l-3-10h-5l-3 9H7l2-10H1z", long: "M0 20h10l2-3h5v-4h14v4h17v3H30v4H17l-3 9H8l1-9H0z",
  coil: "M2 16h28v3h3v-3h3v3h3v-3h3v3h4v6h-4v3h-3v-3h-3v3h-3v-3h-3v3H18l-3 10H8l2-10H2z", beam: "M2 16h26l4 3h14v5H32l-4 3H18l-3 10H8l2-10H2z", launcher: "M1 13h46v13H24l-2 11h-7l1-11H1z", nuke: "M1 14h32a10 10 0 1 1 0 14H23l-2 10h-7l1-10H1z", blade: "M44 3 20 30l4 4-3 3-4-4-8 9-4-4 9-8-4-4 3-3 4 4z",
  breaker: "M1 13h17v4h6l16-7 6 3-15 7v8l15 7-6 3-16-7h-7l-2 11h-7l1-11H1zM38 24a3.500 3.500 0 1 1 7 0a3.500 3.500 0 1 1-7 0z",
  food: "M9 8h30v7H9zM11 18h26v22a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3zM16 24v12h16V24z",
  power: "M28 2 9 27h12l-4 19 22-27H25z", find: "M24 4 41 15v18L24 44 7 33V15zM24 9 12 17v14l12 8z",
};
export const iconOf = (item) => SIGNS[!item ? "bare" : item.sort === "find" ? "find" : item.sort === "power" ? "power" : item.sort === "food" ? "food" : item.arm || item.tool] || SIGNS.find;
