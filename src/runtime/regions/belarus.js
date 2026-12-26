/*! Open Historia — Belarus's six regions and Minsk at the start of 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude J, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  the beginning of 2016, Belstat
//   out     out of work, %, 2016, Belstat, as the International Labour Organization counts it
//   made    each region's product in 2015 by its people, Belstat; in pounds so that all of them come to what the World Bank has for
//           the country (countryFacts.js)
export const BELARUS = Object.freeze({
  country: "Belarus", capital: "Minsk City",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    "Minsk City": { people: 1.96e6, out: 4.6, made: 5589, towns: "The capital" },
    "Gomel Region": { people: 1.42e6, out: 7.3, made: 3104, towns: "Gomel, Mazyr, Zhlobin" },
    "Minsk Region": { people: 1.42e6, out: 5, made: 4618, towns: "Barysaw, Salihorsk, all round Minsk" },
    "Brest Region": { people: 1.39e6, out: 7.2, made: 2803, towns: "Brest, Baranavichy, Pinsk" },
    "Vitebsk Region": { people: 1.19e6, out: 6.2, made: 2951, towns: "Vitebsk, Orsha, Polatsk" },
    "Mogilev Region": { people: 1.07e6, out: 6.6, made: 2627, towns: "Mogilev, Babruysk" },
    "Grodno Region": { people: 1.05e6, out: 4.6, made: 3164, towns: "Grodno, Lida" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    "Gomel Region": ["Gomel Oblast", "Homel Region"],
    "Minsk Region": ["Minsk Oblast"],
    "Brest Region": ["Brest Oblast"],
    "Vitebsk Region": ["Vitebsk Oblast", "Vitsebsk Region"],
    "Mogilev Region": ["Mogilev Oblast"],
    "Grodno Region": ["Grodno Oblast", "Hrodna Region"],
  },
  votes: {},
});
