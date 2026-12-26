/*! Open Historia — Bosnia and Herzegovina's cantons and Republika Srpska in 2015 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude J, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  2015, the Federation's planning institute and Republika Srpska's statistics office
//   out     out of work, %, 2016, the survey for Republika Srpska; the cantons' registered, brought to the survey's figure for the Federation
//   made    each region's product in 2015 by its people, the Agency for Statistics; over the cantons as in 2008, the last year there is; in
//           pounds so that all of them come to what the World Bank has for the country (countryFacts.js)
// The Posavina Canton and the Brcko District have no area of their own on the map: they are left out.
export const BOSNIA = Object.freeze({
  country: "Bosnia and Herzegovina", capital: "Sarajevo Canton",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    "Republika Srpska": { people: 1.16e6, out: 24.8, made: 3568, towns: "Banja Luka, Bijeljina, Prijedor" },
    "Tuzla Canton": { people: 0.5e6, out: 29.6, made: 2680, towns: "Tuzla, Zivinice" },
    "Sarajevo Canton": { people: 0.45e6, out: 20.1, made: 7256, towns: "The capital" },
    "Zenica-Doboj Canton": { people: 0.4e6, out: 27.3, made: 2992, towns: "Zenica, Kakanj, Visoko" },
    "Una-Sana Canton": { people: 0.29e6, out: 32.8, made: 2170, towns: "Bihac, Cazin" },
    "Central Bosnia Canton": { people: 0.25e6, out: 27.3, made: 2511, towns: "Travnik, Bugojno" },
    "Herzegovina-Neretva Canton": { people: 0.22e6, out: 22.9, made: 4098, towns: "Mostar, Konjic" },
    "West Herzegovina Canton": { people: 0.0813e6, out: 22.1, made: 2993, towns: "Siroki Brijeg, Ljubuski" },
    "Canton 10": { people: 0.0778e6, out: 27.4, made: 2551, towns: "Livno, Tomislavgrad" },
    "Gorazde Canton": { people: 0.0323e6, out: 19.5, made: 3050, towns: "Gorazde" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    "Republika Srpska": ["Srpska", "Bijeljina"],
    "Una-Sana Canton": ["Bihac", "Bosanska Krajina"],
    "Central Bosnia Canton": ["Travnik"],
    "Herzegovina-Neretva Canton": ["Herzegovina"],
    "Canton 10": ["Livno Canton"],
    "Gorazde Canton": ["Bosnian Podrinje Canton"],
  },
  votes: {},
});
