/*! Open Historia — Slovenia's regions at the end of 2015 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude D, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  2015, Statistical Office of Slovenia
//   out     out of work, %, 2015, the same, brought to the country's own figure of 2016 (8.0, from 9.0)
//   made    each region's product in 2015 by its people, the same; in pounds so that all of them come to what the World Bank has for the
//           country (countryFacts.js)
// Its twelve statistical regions, but for the smallest, Zasavska, which the map draws with Savinjska.
export const SLOVENIA = Object.freeze({
  country: "Slovenia", capital: "Central Slovenia",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    "Central Slovenia": { people: 0.54e6, out: 6.5, made: 22448, towns: "Ljubljana, the capital, Kamnik, Domzale" },
    "Drava Region": { people: 0.32e6, out: 9.8, made: 13134, towns: "Maribor, Ptuj" },
    "Savinja Region": { people: 0.31e6, out: 9.3, made: 13513, towns: "Celje, Velenje, Trbovlje" },
    "Upper Carniola": { people: 0.2e6, out: 6.1, made: 13967, towns: "Kranj, Bled, Jesenice" },
    "Southeast Slovenia": { people: 0.14e6, out: 8.7, made: 15245, towns: "Novo Mesto, Kocevje" },
    "Gorizia Region": { people: 0.12e6, out: 6.8, made: 14560, towns: "Nova Gorica, Tolmin, Ajdovscina" },
    "Mura Region": { people: 0.12e6, out: 11.1, made: 10568, towns: "Murska Sobota, Lendava" },
    "Coastal-Karst": { people: 0.11e6, out: 8.3, made: 15922, towns: "Koper, Piran, Sezana" },
    "Lower Sava": { people: 0.0757e6, out: 5.3, made: 13268, towns: "Krsko, Brezice" },
    "Slovene Carinthia": { people: 0.0712e6, out: 8.6, made: 12834, towns: "Slovenj Gradec, Dravograd" },
    "Inner Carniola": { people: 0.0526e6, out: 8, made: 11720, towns: "Postojna, Cerknica" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    "Drava Region": ["Podravska"],
    "Savinja Region": ["Savinjska", "Celje", "Trbovlje"],
    "Upper Carniola": ["Gorenjska", "Bled", "Kranj", "Jesenice"],
    "Southeast Slovenia": ["Novo Mesto", "Lower Carniola"],
    "Gorizia Region": ["Goriska", "Goriška", "Nova Gorica"],
    "Mura Region": ["Pomurska", "Prekmurje"],
    "Coastal-Karst": ["Piran", "Portoroz", "Portorož", "Slovene Littoral"],
    "Lower Sava": ["Posavska", "Krsko", "Krško"],
    "Slovene Carinthia": ["Koroska", "Koroška", "Slovenj Gradec"],
  },
  votes: {},
});
