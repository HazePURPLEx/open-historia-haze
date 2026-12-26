/*! Open Historia — Italy's twenty regions in January 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// By the names anybody abroad knows them by. Real figures, each looked up (Claude J, 26 December 2026; the shape is britain.js's), with the
// numbers they come from in scripts/regions/real-sources.json:
//   people  1 January 2016, Istat (Annuario statistico italiano 2016, table 1.1)
//   out     out of work, %, 2016, Eurostat (28 April 2017); Trentino-South Tyrol from its two provinces, by their people
//   made    each region's product in 2015 by its people, Eurostat (30 March 2017); in pounds so that all of them come to what the World Bank
//           has for Italy (countryFacts.js)
export const ITALY = Object.freeze({
  country: "Italy", capital: "Lazio",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    Lombardy: { people: 10.01e6, out: 7.4, made: 30655, towns: "Milan, Brescia, Bergamo, Monza" },
    Lazio: { people: 5.89e6, out: 11.2, made: 26619, towns: "Rome, the capital, Latina, Frosinone" },
    Campania: { people: 5.85e6, out: 20.4, made: 14769, towns: "Naples, Salerno, Caserta, Pompeii" },
    Sicily: { people: 5.07e6, out: 22.1, made: 14769, towns: "Palermo, Catania, Messina, Syracuse" },
    Veneto: { people: 4.92e6, out: 6.8, made: 26447, towns: "Venice, Verona, Padua, Vicenza" },
    "Emilia-Romagna": { people: 4.45e6, out: 7, made: 28851, towns: "Bologna, Modena, Parma, Rimini" },
    Piedmont: { people: 4.4e6, out: 9.4, made: 24816, towns: "Turin, Novara, Alessandria" },
    Apulia: { people: 4.08e6, out: 19.4, made: 15198, towns: "Bari, Taranto, Foggia, Lecce" },
    Tuscany: { people: 3.74e6, out: 9.5, made: 25245, towns: "Florence, Pisa, Siena, Livorno" },
    Calabria: { people: 1.97e6, out: 23.2, made: 14254, towns: "Reggio Calabria, Catanzaro, Cosenza" },
    Sardinia: { people: 1.66e6, out: 17.3, made: 16830, towns: "Cagliari, Sassari, Olbia" },
    Liguria: { people: 1.57e6, out: 9.8, made: 25932, towns: "Genoa, La Spezia, Savona, Sanremo" },
    Marche: { people: 1.54e6, out: 10.6, made: 22497, towns: "Ancona, Pesaro, Urbino" },
    Abruzzo: { people: 1.33e6, out: 12.1, made: 21037, towns: "Pescara, L'Aquila, Teramo" },
    "Friuli-Venezia Giulia": { people: 1.22e6, out: 7.6, made: 24987, towns: "Trieste, Udine, Pordenone" },
    "Trentino-South Tyrol": { people: 1.06e6, out: 5.3, made: 32508, towns: "Trento, Bolzano, the Dolomites" },
    Umbria: { people: 0.89e6, out: 9.6, made: 20608, towns: "Perugia, Terni, Assisi" },
    Basilicata: { people: 0.57e6, out: 13.3, made: 17088, towns: "Potenza, Matera" },
    Molise: { people: 0.31e6, out: 12.8, made: 16572, towns: "Campobasso, Termoli" },
    "Aosta Valley": { people: 0.13e6, out: 8.7, made: 29367, towns: "Aosta, below Mont Blanc" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    Lombardy: ["Lombardia", "Monza", "Lake Como", "Como"],
    Lazio: ["Latium"],
    Campania: ["Pompeii", "Capri", "Amalfi", "Amalfi Coast", "Vesuvius"],
    Sicily: ["Sicilia", "Lampedusa", "Corleone", "Etna"],
    Piedmont: ["Piemonte"],
    Apulia: ["Puglia"],
    Tuscany: ["Toscana"],
    Sardinia: ["Sardegna", "Costa Smeralda"],
    Liguria: ["Portofino", "Cinque Terre"],
    Marche: ["Le Marche", "The Marches"],
    Abruzzo: ["Abruzzi"],
    "Friuli-Venezia Giulia": ["Friuli"],
    "Trentino-South Tyrol": ["Trentino", "South Tyrol", "Südtirol", "Alto Adige", "Trentino-Alto Adige", "Dolomites", "The Dolomites"],
    "Aosta Valley": ["Valle d'Aosta", "Courmayeur"],
  },
  votes: {},
});
