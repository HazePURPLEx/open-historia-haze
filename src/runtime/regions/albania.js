/*! Open Historia — Albania's twelve counties in 2015 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude J, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  2015, INSTAT
//   out     out of work, %, 2016, INSTAT's labour force survey of the third quarter, brought to the year's figure
//   made    each region's product in 2015 by its people, INSTAT; in pounds so that all of them come to what the World Bank has for
//           the country (countryFacts.js)
export const ALBANIA = Object.freeze({
  country: "Albania", capital: "Tirana",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    Tirana: { people: 0.84e6, out: 20, made: 4553, towns: "The capital, Kavaja" },
    Fier: { people: 0.31e6, out: 13.9, made: 3665, towns: "Fier, Lushnja" },
    Elbasan: { people: 0.29e6, out: 12.7, made: 2298, towns: "Elbasan" },
    Durres: { people: 0.28e6, out: 16, made: 3332, towns: "Durres, Kruja" },
    Korce: { people: 0.22e6, out: 8.8, made: 2449, towns: "Korce, Pogradec" },
    Shkoder: { people: 0.21e6, out: 10.7, made: 2424, towns: "Shkoder" },
    Vlora: { people: 0.19e6, out: 23.5, made: 2858, towns: "Vlora, Saranda" },
    Berat: { people: 0.14e6, out: 8.9, made: 2649, towns: "Berat, Kucova" },
    Lezhe: { people: 0.13e6, out: 15.3, made: 2404, towns: "Lezhe, Lac" },
    Diber: { people: 0.13e6, out: 8.1, made: 2389, towns: "Peshkopi, Burrel" },
    Kukes: { people: 0.0819e6, out: 16.7, made: 2107, towns: "Kukes" },
    Gjirokastra: { people: 0.0688e6, out: 13, made: 3307, towns: "Gjirokastra, Permet" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    Tirana: ["Kavaja"],
    Fier: ["Lushnja"],
    Durres: ["Kruja"],
    Korce: ["Korca"],
    Shkoder: ["Shkodra"],
    Vlora: ["Saranda", "Albanian Riviera"],
    Lezhe: ["Lezha"],
    Diber: ["Peshkopi", "Dibra"],
    Gjirokastra: ["Gjirokaster"],
  },
  votes: {},
});
