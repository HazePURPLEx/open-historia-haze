/*! Open Historia — the small line pictures of the menu and of the cards beside what he presses © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";

// i18n-ignore: lines to draw, no words.
const PATHS = {
  spark: "M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z", phone: "M8 3h8v18H8zM11 18h2", you: "M12 11a4 4 0 100-8 4 4 0 000 8M4 21c0-5 3-7 8-7s8 2 8 7", people: "M9 11a3 3 0 100-7 3 3 0 000 7M3 20c0-4 2-6 6-6s6 2 6 6M16 5a3 3 0 010 6M17 14c3 0 4 2 4 6",
  business: "M4 21V9l8-5 8 5v12M9 21v-6h6v6", power: "M3 9l9-5 9 5zM5 20h14M7 10v8M12 10v8M17 10v8", science: "M10 3h4M11 3v6L5 20h14L13 9V3", actions: "M5 5h14v15H5zM5 9h14M9 3v3M15 3v3", events: "M6 4h12v16H6zM9 8h6M9 12h6M9 16h3", search: "M11 17a6 6 0 100-12 6 6 0 000 12M16 16l4 4",
  map: "M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14", compass: "M12 21a9 9 0 100-18 9 9 0 000 18M15 9l-2 4-4 2 2-4z", net: "M12 7V5M12 7a2 2 0 100-4 2 2 0 000 4M12 7v5M12 12l-6 5M12 12l6 5M6 21a2 2 0 100-4 2 2 0 000 4M18 21a2 2 0 100-4 2 2 0 000 4", globe: "M12 21a9 9 0 100-18 9 9 0 000 18M3 12h18M12 3c-5.5 5.6-5.5 12.4 0 18M12 3c5.5 5.6 5.5 12.4 0 18", planet: "M12 18a6 6 0 100-12 6 6 0 000 12M4 16c-5 5 21-6 16-9", find: "M12 17a5 5 0 100-10 5 5 0 000 10M12 2v4M12 18v4M2 12h4M18 12h4",
  cog: "M12 15a3 3 0 100-6 3 3 0 000 6M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2", exit: "M10 4H5v16h5M14 8l4 4-4 4M18 12H9", menu: "M4 7h16M4 12h16M4 17h16",
  ship: "M12 3c3 4 4 8 4 12H8c0-4 1-8 4-12M8 12l-4 5h4M16 12l4 5h-4M11 18v3M13 18v3", flag: "M5 21V4h13l-3 4 3 4H5", shield: "M12 3l8 3c0 7-3 12-8 15-5-3-8-8-8-15z", leaf: "M5 19C4 9 10 4 20 4c0 10-5 16-15 15M5 19l8-8", alien: "M12 3c5 0 8 3 8 7 0 5-5 11-8 11S4 15 4 10c0-4 3-7 8-7M7 11l3 2M17 11l-3 2",
  dome: "M3 18a9 9 0 0118 0zM12 9v9M7 11v7M17 11v7", fight: "M5 5l14 14M19 5L5 19M4 16l4 4M20 16l-4 4", home: "M4 12l8-8 8 8M6 10v10h12V10", fly: "M12 3l3 9 6 4-7 1-2 4-2-4-7-1 6-4z", walk: "M13 5a1.500 1.500 0 100-3 1.500 1.500 0 000 3M12 7l-3 4v4M12 7l3 4 3 1M10 14l4 3v5M10 14l-3 8",
  goods: "M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9", coin: "M12 20a8 8 0 100-16 8 8 0 000 16M14 9c-3-2-5 1-2 3s1 5-2 3", pen: "M4 20h4L19 9l-4-4L4 16z", more: "M5 12h.01M12 12h.01M19 12h.01", back: "M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3", portal: "M14 3c3 0 5 4 5 9s-2 9-5 9-5-4-5-9 2-9 5-9M3 12h11M11 9l3 3-3 3",
};
export const Icon = ({ name }) => <svg className="oh-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>;
