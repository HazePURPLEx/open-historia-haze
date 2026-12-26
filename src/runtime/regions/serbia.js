/*! Open Historia — Serbia's four regions in 2015 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude J, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  30 June 2015 (Kosovo is a country of its own on this map), Statistical Office of Serbia
//   out     out of work, %, 2016, Statistical Office of Serbia
//   made    each region's product in 2015 by its people, Statistical Office of Serbia; in pounds so that all of them come to what the World Bank has for
//           the country (countryFacts.js)
export const SERBIA = Object.freeze({
  country: "Serbia", capital: "Belgrade City",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    "Sumadija and Western Serbia": { people: 1.97e6, out: 14.7, made: 3196, towns: "Kragujevac, Cacak, Krusevac" },
    Vojvodina: { people: 1.89e6, out: 15.2, made: 4362, towns: "Novi Sad, Subotica, Pancevo" },
    "Belgrade City": { people: 1.68e6, out: 15.6, made: 7363, towns: "The capital" },
    "Southern and Eastern Serbia": { people: 1.55e6, out: 15.8, made: 2908, towns: "Nis, Leskovac, Smederevo" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    "Sumadija and Western Serbia": ["Sumadija", "Sandzak"],
    Vojvodina: ["Subotica", "Pancevo"],
    "Southern and Eastern Serbia": ["Leskovac", "Presevo Valley"],
  },
  votes: {},
});
