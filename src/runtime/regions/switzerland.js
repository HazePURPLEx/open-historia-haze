/*! Open Historia — Switzerland's cantons at the start of 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude D, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  31 December 2015, Federal Statistical Office
//   out     out of work, %, 2016: those registered (SECO), brought to the country's own figure by the labour force survey
//   made    product in 2015 by its people, Federal Statistical Office; in pounds so that all of them come to what the World Bank has for the
//           country (countryFacts.js)
// The map draws some of the twenty-six together; those have both names.
export const SWITZERLAND = Object.freeze({
  country: "Switzerland", capital: "Bern",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    Zurich: { people: 1.55e6, out: 5.4, made: 75647, towns: "Zurich, Winterthur, Schaffhausen" },
    "Basel and Aargau": { people: 1.4e6, out: 4.7, made: 62046, towns: "Basel, Aarau, Solothurn" },
    Bern: { people: 1.02e6, out: 3.9, made: 59581, towns: "Bern, the capital, Biel, Thun, Interlaken" },
    Vaud: { people: 0.77e6, out: 6.9, made: 53724, towns: "Lausanne, Montreux, Nyon" },
    "Lucerne and Zug": { people: 0.6e6, out: 2.9, made: 64874, towns: "Lucerne, Zug, Stans, Sarnen" },
    "St. Gallen and Appenzell": { people: 0.57e6, out: 3.5, made: 54800, towns: "St. Gallen, Rapperswil, Herisau" },
    "Fribourg and Neuchatel": { people: 0.49e6, out: 5.7, made: 53846, towns: "Fribourg, Neuchatel, La Chaux-de-Fonds" },
    Geneva: { people: 0.48e6, out: 8, made: 78788, towns: "Geneva" },
    Ticino: { people: 0.35e6, out: 5.1, made: 65239, towns: "Lugano, Bellinzona, Locarno" },
    Valais: { people: 0.34e6, out: 5.7, made: 41348, towns: "Sion, Zermatt, Verbier" },
    Thurgau: { people: 0.27e6, out: 3.6, made: 46636, towns: "Frauenfeld, Kreuzlingen" },
    Grisons: { people: 0.2e6, out: 2.5, made: 55135, towns: "Chur, Davos, St. Moritz" },
    "Schwyz and Glarus": { people: 0.19e6, out: 2.8, made: 47016, towns: "Schwyz, Einsiedeln, Glarus" },
    Jura: { people: 0.0728e6, out: 6.7, made: 49209, towns: "Delemont, Porrentruy" },
    Uri: { people: 0.036e6, out: 1.5, made: 40710, towns: "Altdorf, Andermatt" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    Zurich: ["Zürich", "Winterthur", "Schaffhausen"],
    "Basel and Aargau": ["Basel", "Aargau", "Solothurn"],
    Bern: ["Berne", "Interlaken", "Thun"],
    "Lucerne and Zug": ["Lucerne", "Luzern", "Zug", "Nidwalden", "Obwalden"],
    "St. Gallen and Appenzell": ["St. Gallen", "St Gallen"],
    "Fribourg and Neuchatel": ["Fribourg", "Neuchatel", "Neuchâtel"],
    Geneva: ["Genève"],
    Ticino: ["Lugano", "Locarno"],
    Valais: ["Zermatt", "Verbier", "Sion"],
    Grisons: ["Graubünden", "Graubunden", "St. Moritz", "St Moritz"],
    "Schwyz and Glarus": ["Schwyz"],
  },
  votes: {},
});
