/*! Open Historia — Hungary's seven regions in January 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude J, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  1 January 2016, Eurostat
//   out     out of work, %, 2016, Eurostat
//   made    each region's product in 2015 by its people, Eurostat; in pounds so that all of them come to what the World Bank has for the
//           country (countryFacts.js)
export const HUNGARY = Object.freeze({
  country: "Hungary", capital: "Central Hungary",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    "Central Hungary": { people: 2.99e6, out: 3.8, made: 15100, towns: "Budapest, and Pest round it" },
    "Northern Great Plain": { people: 1.47e6, out: 9.3, made: 6145, towns: "Debrecen, Nyiregyhaza, Szolnok" },
    "Southern Great Plain": { people: 1.26e6, out: 5.6, made: 6847, towns: "Szeged, Kecskemet" },
    "Northern Hungary": { people: 1.15e6, out: 6.3, made: 6409, towns: "Miskolc, Eger" },
    "Central Transdanubia": { people: 1.06e6, out: 3, made: 9130, towns: "Szekesfehervar, Veszprem" },
    "Western Transdanubia": { people: 0.98e6, out: 2.7, made: 10622, towns: "Gyor, Szombathely, Sopron" },
    "Southern Transdanubia": { people: 0.9e6, out: 6.2, made: 6409, towns: "Pecs, Kaposvar" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    "Central Hungary": ["Pest County"],
    "Northern Hungary": ["Tokaj"],
    "Central Transdanubia": ["Lake Balaton"],
  },
  votes: {},
});
