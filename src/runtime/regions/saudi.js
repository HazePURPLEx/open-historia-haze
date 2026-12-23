/*! Open Historia — Saudi Arabia's thirteen regions in January 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Its own thirteen provinces (Claude A, 23 December 2026; the shape is britain.js's).
//   people     the General Authority for Statistics' survey of 2017 (populationu.com has its table), brought back to 2016 by the whole
//              country's 31,742,038 against 32,552,336 (stats.gov.sa, "Population annual growth rate")
//   out, made  no figure by region was found that could be stood on, so both are the country's own for all (countryFacts.js)
// No parties: nobody is said to back one.
const OUT = 5.6, MADE = 16492;
export const SAUDI_ARABIA = Object.freeze({
  country: "Saudi Arabia", capital: "Riyadh",
  provinces: {
    Mecca: { people: 8.34e6, out: OUT, made: MADE, towns: "Mecca, Jeddah, Taif" },
    Riyadh: { people: 8.01e6, out: OUT, made: MADE, towns: "The capital" },
    "Eastern Province": { people: 4.78e6, out: OUT, made: MADE, towns: "Dammam, Dhahran, Khobar: the oil" },
    Asir: { people: 2.16e6, out: OUT, made: MADE, towns: "Abha, Khamis Mushait" },
    Medina: { people: 2.08e6, out: OUT, made: MADE, towns: "Medina, Yanbu" },
    Jizan: { people: 1.53e6, out: OUT, made: MADE, towns: "Jizan, on the border with Yemen" },
    Qassim: { people: 1.39e6, out: OUT, made: MADE, towns: "Buraydah, Unaizah" },
    Tabuk: { people: 0.89e6, out: OUT, made: MADE, towns: "Tabuk, by the Red Sea" },
    "Ha'il": { people: 0.68e6, out: OUT, made: MADE, towns: "Ha'il" },
    Najran: { people: 0.57e6, out: OUT, made: MADE, towns: "Najran, on the border with Yemen" },
    "Al Jawf": { people: 0.5e6, out: OUT, made: MADE, towns: "Sakaka" },
    "Al Bahah": { people: 0.46e6, out: OUT, made: MADE, towns: "Al Bahah, in the mountains" },
    "Northern Borders": { people: 0.36e6, out: OUT, made: MADE, towns: "Arar, on the road to Iraq" },
  },
  // Other names a place in it goes by, and cities the map has not drawn.
  names: {
    Mecca: ["Makkah", "Jeddah", "Jidda", "Taif", "Ta'if", "Mina"], Medina: ["Madinah", "Yanbu"], Riyadh: ["Ar Riyad", "Diriyah"], "Eastern Province": ["Dhahran", "Khobar", "Al Khobar", "Hofuf", "Al Ahsa", "Jubail", "Qatif", "Ghawar", "Empty Quarter"],
    Asir: ["Aseer", "Khamis Mushait"], Jizan: ["Jazan"], Qassim: ["Al Qassim"], "Ha'il": ["Hail"], "Northern Borders": ["Arar"], "Al Jawf": ["Al Jouf"], "Al Bahah": ["Al Baha"],
  },
  votes: {},
});
