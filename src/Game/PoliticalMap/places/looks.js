/*! Open Historia — how a place and a marker look, on the map and on the cards © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each kind of place its own colour and its own small picture, drawn in lines on a square of 24.
export const LOOKS = Object.freeze({
  bar: { colour: "#e8963c", paths: ["M5.5 8.5h9.5v11H5.5z", "M15 11h2.2a2 2 0 0 1 2 2v2.5a2 2 0 0 1-2 2H15", "M8.7 12v4", "M11.8 12v4", "M5.5 8.5c-1.6-2.2.6-4 2.3-3.2 1-1.8 4-1.6 4.7 0 1.9-.6 3.4 1.3 2.5 3.2"] },
  food: { colour: "#e0664f", paths: ["M7.5 4v6.5", "M5 4v4.5a2.5 2.5 0 0 0 5 0V4", "M7.5 11v9", "M16.5 20v-7", "M16.5 13c-2.4-.8-2.4-7.5 0-9z"] },
  bank: { colour: "#4fb884", paths: ["M4 9.5 12 4.5l8 5z", "M6.5 12v5", "M10.2 12v5", "M13.8 12v5", "M17.5 12v5", "M4 19.5h16"] },
  shop: { colour: "#4a97dd", paths: ["M5 4.5h14l2 5.5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z", "M5 13.5V20h14v-6.5"] },
  hotel: { colour: "#a9bccd", paths: ["M3.5 18.5v-12", "M3.5 15.5h17v3", "M20.5 15.5v-2.5a3 3 0 0 0-3-3h-7v5.5", "M7 12.5h.1"] },
  gym: { colour: "#35b3a6", paths: ["M4 9.5v5", "M7 7v10", "M7 12h10", "M17 7v10", "M20 9.5v5"] },
  out: { colour: "#e2c044", paths: ["M4 7.5h16v3a1.7 1.7 0 0 0 0 3.2v3H4v-3a1.7 1.7 0 0 0 0-3.2z", "M14.5 8v1.5", "M14.5 11.3v1.5", "M14.5 14.6v1.5"] },
});
// What else there is to do at one, on its card.
export const DO_LOOKS = Object.freeze({
  pay: ["M12 4v10", "M8 10l4 4 4-4", "M5 19.5h14"],
  people: ["M12 19.5c-7-5-8.4-9.3-6-11.6 2-1.9 4.6-1 6 1.3 1.4-2.3 4-3.2 6-1.3 2.4 2.3 1 6.6-6 11.6z"],
  shares: ["M4 19.5h16", "M5 15l4.500-4.500 3.500 3 6-7", "M15 6.500h4v4"],
  plan: ["M4.5 6h15v14h-15z", "M4.5 10h15", "M8.5 3.5V7", "M15.5 3.5V7"],
  marker: ["M12 2.8c-3.8 0-6.6 2.8-6.6 6.5 0 4.6 6.6 11.7 6.6 11.7s6.6-7.1 6.6-11.7c0-3.7-2.8-6.5-6.6-6.5z", "M12 7.2a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 1 0 0-4.4z"],
});
// A marker of his own, on a square of 24 by 29, its foot on the spot.
export const PIN = "M12 1.2c-5.8 0-10 4.2-10 9.7C2 17.5 12 27.5 12 27.5s10-10 10-16.6c0-5.5-4.2-9.7-10-9.7z";
