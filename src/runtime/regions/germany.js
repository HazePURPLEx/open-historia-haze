/*! Open Historia — Germany's Länder in January 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The sixteen, by their English names. Real figures, each looked up (Claude A, 23 December 2026; the shape is britain.js's):
//   people  31 December 2015, Destatis (press release 295 of 26 August 2016)
//   out     out of work, %, 2015's average by the Federal Employment Agency (arbeitsagentur.de, "dok_ba026380"), which counts more people as
//           out of work than the rest of the world does: brought down alike so that all of them come to the country's own (countryFacts.js)
//   made    each Land's product in 2015 by its people (Arbeitskreis VGR der Länder, by Berlin's report P I 1 of 2016); in pounds so that all
//           of them come to what the World Bank has for Germany
export const GERMANY = Object.freeze({
  country: "Germany", capital: "Berlin",
  provinces: {
    "North Rhine-Westphalia": { people: 17.87e6, out: 5.1, made: 31295, towns: "Cologne, Dusseldorf, Dortmund, Essen" },
    Bavaria: { people: 12.84e6, out: 2.3, made: 36797, towns: "Munich, Nuremberg, Augsburg" },
    "Baden-Württemberg": { people: 10.88e6, out: 2.4, made: 36459, towns: "Stuttgart, Karlsruhe, Freiburg, Heidelberg" },
    "Lower Saxony": { people: 7.93e6, out: 3.9, made: 27911, towns: "Hanover, Brunswick, Wolfsburg" },
    Hesse: { people: 6.18e6, out: 3.5, made: 36585, towns: "Frankfurt and its banks, Wiesbaden, Kassel" },
    Saxony: { people: 4.08e6, out: 5.2, made: 23957, towns: "Leipzig, Dresden, Chemnitz" },
    "Rhineland-Palatinate": { people: 4.05e6, out: 3.3, made: 28801, towns: "Mainz, Koblenz, Trier" },
    Berlin: { people: 3.52e6, out: 6.8, made: 30317, towns: "The capital" },
    "Schleswig-Holstein": { people: 2.86e6, out: 4.1, made: 26141, towns: "Kiel, Lubeck, up to Denmark" },
    Brandenburg: { people: 2.48e6, out: 5.5, made: 23012, towns: "Potsdam, Cottbus, all round Berlin" },
    "Saxony-Anhalt": { people: 2.25e6, out: 6.5, made: 22206, towns: "Magdeburg, Halle, Dessau" },
    Thuringia: { people: 2.17e6, out: 4.7, made: 23341, towns: "Erfurt, Weimar, Jena" },
    Hamburg: { people: 1.79e6, out: 4.7, made: 52149, towns: "The great port" },
    "Mecklenburg-Vorpommern": { people: 1.61e6, out: 6.6, made: 21484, towns: "Rostock, Schwerin, the Baltic coast" },
    Saarland: { people: 1e6, out: 4.6, made: 29962, towns: "Saarbrucken, by the French border" },
    Bremen: { people: 0.67e6, out: 6.9, made: 40038, towns: "Bremen and Bremerhaven, the smallest" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    Bavaria: ["Bayern", "Franconia"],
    "Baden-Württemberg": ["Black Forest", "Swabia"],
    "North Rhine-Westphalia": ["Nordrhein-Westfalen", "NRW", "Ruhr", "The Ruhr", "Rhineland", "Westphalia", "Köln", "Cologne"],
    "Lower Saxony": ["Niedersachsen"],
    Hesse: ["Hessen"],
    Saxony: ["Sachsen"],
    "Saxony-Anhalt": ["Sachsen-Anhalt"],
    Thuringia: ["Thüringen"],
    "Rhineland-Palatinate": ["Rheinland-Pfalz", "Ramstein"],
    "Mecklenburg-Vorpommern": ["Mecklenburg", "Mecklenburg-Western Pomerania", "Rügen"],
    Berlin: ["East Berlin", "West Berlin", "Reichstag"],
    Brandenburg: ["Potsdam"],
  },
  votes: {},
});
