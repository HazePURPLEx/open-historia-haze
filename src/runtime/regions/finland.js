/*! Open Historia — Finland's nineteen regions in January 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude J, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  1 January 2016, Eurostat
//   out     out of work, %, 2016, Statistics Finland
//   made    each region's product in 2015 by its people, OECD; in pounds so that all of them come to what the World Bank
//           has for the country (countryFacts.js)
export const FINLAND = Object.freeze({
  country: "Finland", capital: "Uusimaa",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    Uusimaa: { people: 1.62e6, out: 7.4, made: 42667, towns: "Helsinki, Espoo, Vantaa" },
    Pirkanmaa: { people: 0.51e6, out: 10.8, made: 29056, towns: "Tampere" },
    "Southwest Finland": { people: 0.47e6, out: 9.6, made: 28808, towns: "Turku, Salo" },
    "North Ostrobothnia": { people: 0.41e6, out: 9.8, made: 25887, towns: "Oulu" },
    "Central Finland": { people: 0.28e6, out: 10.6, made: 26630, towns: "Jyvaskyla" },
    "North Savo": { people: 0.25e6, out: 9.3, made: 26529, towns: "Kuopio" },
    Satakunta: { people: 0.22e6, out: 9.5, made: 30400, towns: "Pori, Rauma" },
    "Paijat-Hame": { people: 0.2e6, out: 8.2, made: 26035, towns: "Lahti" },
    "South Ostrobothnia": { people: 0.19e6, out: 7.8, made: 25521, towns: "Seinajoki" },
    Ostrobothnia: { people: 0.18e6, out: 5.2, made: 32123, towns: "Vaasa" },
    Lapland: { people: 0.18e6, out: 10.7, made: 29449, towns: "Rovaniemi, Kemi" },
    Kymenlaakso: { people: 0.18e6, out: 11.5, made: 28891, towns: "Kouvola, Kotka" },
    "Kanta-Hame": { people: 0.17e6, out: 6.6, made: 26400, towns: "Hameenlinna" },
    "North Karelia": { people: 0.16e6, out: 14.4, made: 24537, towns: "Joensuu" },
    "South Savo": { people: 0.15e6, out: 10.1, made: 24597, towns: "Mikkeli, Savonlinna" },
    "South Karelia": { people: 0.13e6, out: 8.7, made: 30717, towns: "Lappeenranta, Imatra" },
    Kainuu: { people: 0.0753e6, out: 10.4, made: 22523, towns: "Kajaani" },
    "Central Ostrobothnia": { people: 0.069e6, out: 5.1, made: 29590, towns: "Kokkola" },
    "Aland Islands": { people: 0.029e6, out: 4, made: 39714, towns: "Mariehamn" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    Uusimaa: ["Espoo"],
    "Southwest Finland": ["Finland Proper", "Varsinais-Suomi"],
    "North Savo": ["Savonia"],
    "South Ostrobothnia": ["Seinajoki"],
    Lapland: ["Rovaniemi", "Finnish Lapland"],
    Kymenlaakso: ["Kotka"],
    "Kanta-Hame": ["Tavastia"],
    "North Karelia": ["Finnish Karelia"],
    "South Savo": ["Savonlinna"],
    "South Karelia": ["Imatra"],
    Kainuu: ["Kajaani"],
    "Aland Islands": ["Aland", "Mariehamn"],
  },
  votes: {},
});
