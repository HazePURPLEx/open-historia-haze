/*! Open Historia — Slovakia's four great regions in January 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude J, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  1 January 2016, Eurostat
//   out     out of work, %, 2016, Eurostat
//   made    each region's product in 2015 by its people, Eurostat; in pounds so that all of them come to what the World Bank has for the
//           country (countryFacts.js)
export const SLOVAKIA = Object.freeze({
  country: "Slovakia", capital: "Bratislava",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    "Western Slovakia": { people: 1.83e6, out: 7.7, made: 11356, towns: "Nitra, Trnava, Trencin" },
    "Eastern Slovakia": { people: 1.62e6, out: 13.2, made: 8559, towns: "Kosice, Presov" },
    "Central Slovakia": { people: 1.34e6, out: 10.8, made: 9831, towns: "Zilina, Banska Bystrica" },
    Bratislava: { people: 0.63e6, out: 5.1, made: 30000, towns: "The capital" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    "Central Slovakia": ["Banska Bystrica"],
    Bratislava: ["Bratislava Region"],
  },
  votes: {},
});
