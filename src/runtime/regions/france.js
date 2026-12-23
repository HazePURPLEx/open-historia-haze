/*! Open Historia — France's regions in January 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The regions as they are from 1 January 2016, thirteen and five overseas, by the names anybody abroad knows them by. Real figures, each
// looked up (Claude A, 23 December 2026; the shape is britain.js's):
//   people  1 January 2016, Insee ("Populations légales des régions en 2016"; Mayotte's worked out from its own estimates)
//   out     out of work, %, the last quarter of 2015, Insee (statistiques/2019695 and the regions' own reports; Provence, Burgundy and the
//           Loire Valley from their départements); overseas, 2015 (Insee Conjoncture Guadeloupe n° 2, La Réunion 2019733, Mayotte Flash 23)
//   made    each region's product in 2015 by its people (Insee, comptes régionaux, by prefectures-regions.gouv.fr); in pounds so that all of
//           them come to what the World Bank has for France (countryFacts.js)
// The few people of the French Pacific, Saint Pierre and the Kerguelens go by the rule.
const PROVINCES = {
    "Paris Region": { people: 12.12e6, out: 8.8, made: 45953, towns: "Paris, Versailles, Saint-Denis" },
    "Auvergne-Rhone-Alpes": { people: 7.92e6, out: 8.9, made: 26282, towns: "Lyon, Grenoble, Saint-Etienne, Clermont-Ferrand" },
    "Hauts-de-France": { people: 6.01e6, out: 12.5, made: 21753, towns: "Lille, Calais, Amiens" },
    "Nouvelle-Aquitaine": { people: 5.94e6, out: 9.7, made: 22995, towns: "Bordeaux, Limoges, Poitiers, Biarritz" },
    Occitanie: { people: 5.81e6, out: 12, made: 22785, towns: "Toulouse, Montpellier, Nimes" },
    "Grand Est": { people: 5.55e6, out: 10.1, made: 22774, towns: "Strasbourg, Reims, Metz, Nancy" },
    Provence: { people: 5.02e6, out: 11.5, made: 25688, towns: "Marseille, Nice, Toulon, Cannes" },
    "Pays de la Loire": { people: 3.74e6, out: 8.9, made: 24492, towns: "Nantes, Angers, Le Mans" },
    Normandy: { people: 3.34e6, out: 10.2, made: 22953, towns: "Rouen, Caen, Le Havre" },
    Brittany: { people: 3.31e6, out: 8.9, made: 23154, towns: "Rennes, Brest, Lorient" },
    Burgundy: { people: 2.82e6, out: 9.2, made: 21856, towns: "Dijon, Besancon, and Franche-Comte" },
    "Loire Valley": { people: 2.58e6, out: 9.7, made: 22599, towns: "Orleans, Tours, Bourges" },
    Reunion: { people: 0.85e6, out: 24.6, made: 17563, towns: "In the Indian Ocean" },
    Guadeloupe: { people: 0.39e6, out: 23.7, made: 16899, towns: "In the Caribbean" },
    Martinique: { people: 0.38e6, out: 18.9, made: 19922, towns: "In the Caribbean" },
    Corsica: { people: 0.33e6, out: 10.7, made: 22699, towns: "Ajaccio, Bastia" },
    "French Guiana": { people: 0.27e6, out: 21.9, made: 12376, towns: "Cayenne, and the rockets at Kourou" },
    Mayotte: { people: 0.23e6, out: 23.6, made: 7083, towns: "In the Indian Ocean, by the Comoros" },
};
// Macron's share of the last round of 2017 in each region, in % (docs/integration/votes-after-2016/README.md); in 2022 so much less of it,
// and the rest Le Pen's. Weighed by the people there. The regions overseas are not counted here.
const MACRON_17 = Object.freeze({
  "Paris Region": 78.7, Brittany: 75.4, "Pays de la Loire": 72.4, "Nouvelle-Aquitaine": 69, "Auvergne-Rhone-Alpes": 67, "Loire Valley": 63.3, Occitanie: 63, Normandy: 62,
  Burgundy: 59.5, "Grand Est": 58, Provence: 55.5, "Hauts-de-France": 52.9, Corsica: 51.5,
});
const LESS_22 = 7.6, LESS_IN = Object.freeze({ Corsica: 9.5 });
const voted = (provinces) => Object.fromEntries(Object.entries(provinces).map(([name, one]) => {
  const then = MACRON_17[name], of = (share) => (one.people * share) / 100;
  if (!then) return [name, one];
  const since = then - (LESS_IN[name] ?? LESS_22);
  return [name, { ...one, em17: of(then), fn17: of(100 - then), em22: of(since), fn22: of(100 - since) }];
}));
export const FRANCE = Object.freeze({
  country: "France", capital: "Paris Region",
  provinces: voted(PROVINCES),
  // Other names a place in it goes by: its own, the regions before 2016, and parts of it.
  names: {
    "Paris Region": ["Ile-de-France", "Île-de-France", "Greater Paris", "Seine-Saint-Denis", "Saint-Denis", "La Defense", "Versailles"],
    Provence: ["Provence-Alpes-Côte d'Azur", "PACA", "Cote d'Azur", "Côte d'Azur", "French Riviera", "The Riviera", "Saint-Tropez", "Monaco", "Cannes"],
    "Hauts-de-France": ["Nord-Pas-de-Calais", "Picardy", "Pas-de-Calais", "Calais Jungle"],
    "Grand Est": ["Alsace", "Lorraine", "Champagne", "Champagne-Ardenne"],
    "Auvergne-Rhone-Alpes": ["Auvergne", "Rhone-Alpes", "Rhône-Alpes", "Auvergne-Rhône-Alpes", "French Alps", "Chamonix"],
    Burgundy: ["Burgundy-Franche-Comte", "Bourgogne", "Bourgogne-Franche-Comté", "Franche-Comte"],
    "Nouvelle-Aquitaine": ["Aquitaine", "New Aquitaine", "Limousin", "Poitou-Charentes", "Dordogne"],
    Occitanie: ["Occitania", "Languedoc", "Languedoc-Roussillon", "Midi-Pyrenees", "Lourdes"],
    "Loire Valley": ["Centre-Val de Loire", "Centre-Loire Valley"],
    Brittany: ["Bretagne"],
    Normandy: ["Normandie", "Upper Normandy", "Lower Normandy"],
    Corsica: ["Corse"],
    Reunion: ["La Réunion"],
    "French Guiana": ["Kourou", "Guyane"],
  },
  votes: {
    "fr-president-2017": { sides: { "En Marche!": "em17", "National Front": "fn17" }, whole: { "En Marche!": 66.1, "National Front": 33.9 } },
    "fr-president-2022": { sides: { "En Marche!": "em22", "National Front": "fn22" }, whole: { "En Marche!": 58.5, "National Front": 41.5 } },
  },
});
