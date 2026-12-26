/*! Open Historia — Latvia's regions around the start of 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude D, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  start of 2016, Central Statistical Bureau of Latvia
//   out     out of work, %, those registered at the end of February 2016, brought to the country's own figure (9.6, from 9.2)
//   made    each region's product a head in 2015, the Central Statistical Bureau; in pounds so that all of them come to what the World
//           Bank has for the country (countryFacts.js)
// Its five regions, Riga with the land round it as one.
export const LATVIA = Object.freeze({
  country: "Latvia", capital: "Riga Region",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    "Riga Region": { people: 1.01e6, out: 5.9, made: 13857, towns: "Riga, the capital, Jurmala, Tukums" },
    Latgale: { people: 0.28e6, out: 20, made: 5696, towns: "Daugavpils, Rezekne, Kraslava" },
    Kurzeme: { people: 0.25e6, out: 11.9, made: 7535, towns: "Liepaja, Ventspils, Kuldiga" },
    Zemgale: { people: 0.24e6, out: 10.1, made: 6059, towns: "Jelgava, Jekabpils, Bauska" },
    Vidzeme: { people: 0.2e6, out: 10.4, made: 6714, towns: "Valmiera, Cesis, Gulbene" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    "Riga Region": ["Rīga", "Jurmala", "Jūrmala", "Ogre", "Sigulda"],
    Latgale: ["Latgalia", "Rēzekne", "Ludza"],
    Kurzeme: ["Courland", "Liepāja", "Kuldīga", "Saldus", "Talsi"],
    Zemgale: ["Semigallia", "Jekabpils", "Jēkabpils"],
    Vidzeme: ["Valmiera", "Cēsis", "Alūksne"],
  },
  votes: {},
});
