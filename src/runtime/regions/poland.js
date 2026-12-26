/*! Open Historia — Poland's sixteen voivodeships in January 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as anybody abroad would say them. Real figures, each looked up (Claude J, 26 December 2026; the shape is britain.js's), with the
// numbers they come from in scripts/regions/real-sources.json:
//   people  2015's average, Eurostat: what a region makes in all over what it makes a head
//   out     out of work, %, 2016, Eurostat (28 April 2017)
//   made    each region's product in 2015 by its people, Eurostat (30 March 2017); in pounds so that all of them come to what the World Bank
//           has for the country (countryFacts.js)
export const POLAND = Object.freeze({
  country: "Poland", capital: "Mazovia",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    Mazovia: { people: 5.35e6, out: 5.5, made: 14698, towns: "Warsaw, the capital, Radom, Plock" },
    Silesia: { people: 4.59e6, out: 5.4, made: 9579, towns: "Katowice, Czestochowa, Gliwice" },
    "Greater Poland": { people: 3.46e6, out: 4.8, made: 10074, towns: "Poznan, Kalisz, Konin" },
    "Lesser Poland": { people: 3.36e6, out: 5.2, made: 8340, towns: "Krakow, Tarnow, Zakopane" },
    "Lower Silesia": { people: 2.9e6, out: 5.5, made: 10322, towns: "Wroclaw, Walbrzych, Legnica" },
    "Lodz Region": { people: 2.49e6, out: 5.6, made: 8670, towns: "Lodz, Piotrkow" },
    Pomerania: { people: 2.31e6, out: 5.7, made: 8835, towns: "Gdansk, Gdynia, Sopot, Slupsk" },
    "Lublin Region": { people: 2.13e6, out: 8, made: 6358, towns: "Lublin, Chelm, Zamosc" },
    Subcarpathia: { people: 2.13e6, out: 9.6, made: 6523, towns: "Rzeszow, Przemysl" },
    "Kuyavia-Pomerania": { people: 2.09e6, out: 7.4, made: 7514, towns: "Bydgoszcz, Torun, Wloclawek" },
    "West Pomerania": { people: 1.71e6, out: 7, made: 7845, towns: "Szczecin, Koszalin" },
    "Warmia-Masuria": { people: 1.45e6, out: 8.8, made: 6523, towns: "Olsztyn, Elblag, the lakes" },
    Swietokrzyskie: { people: 1.26e6, out: 8.9, made: 6688, towns: "Kielce" },
    Podlaskie: { people: 1.2e6, out: 6.7, made: 6523, towns: "Bialystok, Suwalki, Lomza" },
    Lubusz: { people: 1.02e6, out: 4.7, made: 7679, towns: "Zielona Gora, Gorzow" },
    "Opole Region": { people: 1e6, out: 5, made: 7432, towns: "Opole" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    Mazovia: ["Masovia", "Mazowieckie", "Mazowsze"],
    Silesia: ["Upper Silesia", "Slaskie", "Śląskie"],
    "Greater Poland": ["Wielkopolska", "Wielkopolskie"],
    "Lesser Poland": ["Malopolska", "Małopolska", "Malopolskie", "Auschwitz", "Oswiecim", "Zakopane", "The Tatras"],
    "Lower Silesia": ["Dolnoslaskie", "Dolnośląskie"],
    "Lodz Region": ["Lodzkie", "Łódzkie"],
    Pomerania: ["Pomorskie", "Tricity", "Gdynia", "Sopot"],
    "Lublin Region": ["Lubelskie"],
    Subcarpathia: ["Podkarpackie", "Podkarpacie"],
    "Kuyavia-Pomerania": ["Kujawsko-Pomorskie"],
    "West Pomerania": ["Zachodniopomorskie"],
    "Warmia-Masuria": ["Warminsko-Mazurskie", "Masuria", "Mazury"],
    Swietokrzyskie: ["Świętokrzyskie", "Holy Cross"],
    Podlaskie: ["Podlasie", "Podlachia"],
    Lubusz: ["Lubuskie"],
    "Opole Region": ["Opolskie"],
  },
  votes: {},
});
