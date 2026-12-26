/*! Open Historia — Portugal's seven regions in January 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude J, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  1 January 2016, Eurostat
//   out     out of work, %, 2016, Eurostat
//   made    each region's product in 2015 by its people, Eurostat; in pounds so that all of them come to what the World Bank has for the
//           country (countryFacts.js)
export const PORTUGAL = Object.freeze({
  country: "Portugal", capital: "Lisbon Region",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    "Northern Portugal": { people: 3.6e6, out: 12.2, made: 12490, towns: "Porto, Braga, Guimaraes" },
    "Lisbon Region": { people: 2.81e6, out: 11.9, made: 19848, towns: "Lisbon, Setubal, Sintra" },
    "Central Portugal": { people: 2.26e6, out: 8.6, made: 12833, towns: "Coimbra, Aveiro, Leiria" },
    Alentejo: { people: 0.72e6, out: 12.2, made: 13431, towns: "Evora, Beja, Santarem" },
    Algarve: { people: 0.44e6, out: 9.3, made: 15228, towns: "Faro, Portimao, Albufeira" },
    Madeira: { people: 0.26e6, out: 13, made: 13774, towns: "Funchal" },
    Azores: { people: 0.25e6, out: 11.2, made: 13175, towns: "Ponta Delgada" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    "Northern Portugal": ["Minho", "Douro"],
    "Lisbon Region": ["Lisbon Metropolitan Area", "Sintra", "Cascais"],
    "Central Portugal": ["Fatima"],
    Alentejo: ["Ribatejo"],
    Algarve: ["Albufeira"],
    Madeira: ["Funchal"],
    Azores: ["Ponta Delgada"],
  },
  votes: {},
});
