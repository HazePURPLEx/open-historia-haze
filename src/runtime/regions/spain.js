/*! Open Historia — Spain's seventeen communities and Ceuta in January 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude D, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  1 January 2016, Spain's own count (the municipal register, Royal Decree 636/2016)
//   out     out of work, %, 2016, Eurostat
//   made    each region's product in 2015 by its people, Eurostat; in pounds so that all of them come to what the World Bank has for the
//           country (countryFacts.js)
// Not "Madrid" and "Valencia": those were the names of other land before, and an old save could mean either (moved.js). Melilla's land is
// Morocco's on the map, and Gibraltar's is Spain's: it is in Andalusia here.
export const SPAIN = Object.freeze({
  country: "Spain", capital: "Community of Madrid",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    Andalusia: { people: 8.39e6, out: 28.9, made: 14605, towns: "Seville, Malaga, Granada, Cordoba" },
    Catalonia: { people: 7.52e6, out: 15.7, made: 23573, towns: "Barcelona, Girona, Tarragona, Lleida" },
    "Community of Madrid": { people: 6.47e6, out: 15.7, made: 27075, towns: "Madrid, the capital, Alcala de Henares" },
    "Valencian Community": { people: 4.96e6, out: 20.6, made: 17595, towns: "Valencia, Alicante, Benidorm, Castellon" },
    Galicia: { people: 2.72e6, out: 17.2, made: 17509, towns: "Vigo, A Coruna, Santiago de Compostela" },
    "Castile and Leon": { people: 2.45e6, out: 15.8, made: 18534, towns: "Valladolid, Burgos, Salamanca, Leon" },
    "Basque Country": { people: 2.19e6, out: 12.6, made: 26306, towns: "Bilbao, San Sebastian, Vitoria-Gasteiz" },
    "Canary Islands": { people: 2.1e6, out: 26.1, made: 16399, towns: "Las Palmas, Santa Cruz de Tenerife" },
    "Castile-La Mancha": { people: 2.04e6, out: 23.6, made: 15374, towns: "Toledo, Albacete, Ciudad Real" },
    Murcia: { people: 1.46e6, out: 19.8, made: 16057, towns: "Murcia, Cartagena, Lorca" },
    Aragon: { people: 1.31e6, out: 14.8, made: 21780, towns: "Zaragoza, Huesca, Teruel" },
    "Balearic Islands": { people: 1.11e6, out: 13.9, made: 20584, towns: "Palma, Ibiza, Mahon" },
    Extremadura: { people: 1.09e6, out: 27.5, made: 13580, towns: "Badajoz, Caceres, Merida" },
    Asturias: { people: 1.04e6, out: 17.6, made: 17424, towns: "Gijon, Oviedo, Aviles" },
    Navarre: { people: 0.64e6, out: 12.5, made: 24855, towns: "Pamplona, Tudela" },
    Cantabria: { people: 0.58e6, out: 14.9, made: 17851, towns: "Santander, Torrelavega" },
    "La Rioja": { people: 0.32e6, out: 13.5, made: 21523, towns: "Logrono, Calahorra" },
    Ceuta: { people: 0.0845e6, out: 24.9, made: 16057, towns: "Ceuta, on the African shore" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    Andalusia: ["Andalucía", "Costa del Sol", "Marbella"],
    Catalonia: ["Catalunya", "Cataluña", "Costa Brava"],
    "Community of Madrid": ["Comunidad de Madrid", "Madrid Region"],
    "Valencian Community": ["Comunitat Valenciana", "Comunidad Valenciana", "Valencia Region", "Costa Blanca", "Benidorm"],
    Galicia: ["Santiago de Compostela"],
    "Castile and Leon": ["Castilla y León", "Castile and León", "Valladolid"],
    "Basque Country": ["País Vasco", "Euskadi", "San Sebastian", "San Sebastián", "Guernica"],
    "Canary Islands": ["Canaries", "Las Palmas", "Santa Cruz de Tenerife"],
    "Castile-La Mancha": ["Castilla-La Mancha", "Castilla–La Mancha", "La Mancha", "Ciudad Real"],
    Murcia: ["Region of Murcia"],
    Aragon: ["Aragón", "Teruel"],
    "Balearic Islands": ["Balearics", "Mallorca", "Palma", "Palma de Mallorca", "Menorca", "Formentera"],
    Asturias: ["Oviedo"],
    Navarre: ["Navarra"],
  },
  votes: {},
});
