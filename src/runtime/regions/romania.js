/*! Open Historia — Romania's eight development regions in January 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude J, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  1 January 2016, Eurostat
//   out     out of work, %, 2016, Eurostat
//   made    each region's product in 2015 by its people, Eurostat; in pounds so that all of them come to what the World Bank has for the
//           country (countryFacts.js)
export const ROMANIA = Object.freeze({
  country: "Romania", capital: "Bucharest and Ilfov",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    "North-East Romania": { people: 3.26e6, out: 3, made: 4220, towns: "Iasi, Bacau, Suceava" },
    Muntenia: { people: 3.03e6, out: 8.9, made: 5771, towns: "Ploiesti, Pitesti, Targoviste" },
    "North-West Romania": { people: 2.58e6, out: 4.3, made: 6115, towns: "Cluj-Napoca, Oradea, Baia Mare" },
    "South-East Romania": { people: 2.47e6, out: 7.7, made: 6201, towns: "Constanta, Galati, Braila" },
    "Central Romania": { people: 2.34e6, out: 5.2, made: 6374, towns: "Brasov, Sibiu, Targu Mures" },
    "Bucharest and Ilfov": { people: 2.29e6, out: 4.7, made: 16623, towns: "The capital and what is round it" },
    Oltenia: { people: 1.99e6, out: 9.9, made: 4909, towns: "Craiova, Ramnicu Valcea" },
    "Western Romania": { people: 1.8e6, out: 4.9, made: 6977, towns: "Timisoara, Arad" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    "North-East Romania": ["Moldavia", "Western Moldavia"],
    Muntenia: ["Wallachia", "South Muntenia"],
    "North-West Romania": ["Maramures", "Crisana", "Northern Transylvania"],
    "South-East Romania": ["Dobruja", "Dobrogea"],
    "Central Romania": ["Transylvania", "Szekely Land"],
    "Bucharest and Ilfov": ["Ilfov"],
    Oltenia: ["South-West Oltenia"],
    "Western Romania": ["Banat"],
  },
  votes: {},
});
