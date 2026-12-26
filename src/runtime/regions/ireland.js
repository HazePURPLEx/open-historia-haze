/*! Open Historia — Ireland's twenty-six counties at the start of 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// In English, as they are known abroad. Real figures, each looked up (Claude D, 26 December 2026; the shape is britain.js's), with the
// numbers they come from, and where from, in scripts/regions/real-sources.json:
//   people  April 2016, the census
//   out     out of work, %, first quarter of 2016, CSO; of the region a county is in (eight in all)
//   made    product in 2015 by its people, CSO; of the region a county is in; Dublin's and that of Cork and Kerry, which CSO keeps back for
//           2015, are the sum of them shared out as in 2014; in pounds so that all of them come to what the World Bank has for the country
//           (countryFacts.js)
export const IRELAND = Object.freeze({
  country: "Ireland", capital: "County Dublin",
  // (His AI is told nothing of them: told.js and countryTold.js, as before they were here.)
  told: false,
  provinces: {
    "County Dublin": { people: 1.35e6, out: 6.9, made: 81690, towns: "The capital, Swords, Dun Laoghaire" },
    "County Cork": { people: 0.54e6, out: 7.7, made: 61386, towns: "Cork, Cobh, Kinsale" },
    "County Galway": { people: 0.26e6, out: 10.2, made: 26779, towns: "Galway, Connemara" },
    "County Kildare": { people: 0.22e6, out: 5.9, made: 32566, towns: "Naas, Newbridge, the Curragh" },
    "County Meath": { people: 0.2e6, out: 5.9, made: 32566, towns: "Navan, Trim" },
    "County Limerick": { people: 0.19e6, out: 7.9, made: 34387, towns: "Limerick" },
    "County Tipperary": { people: 0.16e6, out: 10.5, made: 31839, towns: "Clonmel, Nenagh, Cashel" },
    "County Donegal": { people: 0.16e6, out: 8.6, made: 17199, towns: "Letterkenny, Buncrana" },
    "County Wexford": { people: 0.15e6, out: 12.5, made: 29812, towns: "Wexford, Enniscorthy" },
    "County Kerry": { people: 0.15e6, out: 7.7, made: 61386, towns: "Tralee, Killarney, Dingle" },
    "County Wicklow": { people: 0.14e6, out: 5.9, made: 32566, towns: "Bray, Greystones" },
    "County Mayo": { people: 0.13e6, out: 10.2, made: 26779, towns: "Castlebar, Ballina, Westport" },
    "County Louth": { people: 0.13e6, out: 8.6, made: 17199, towns: "Drogheda, Dundalk" },
    "County Clare": { people: 0.12e6, out: 7.9, made: 34387, towns: "Ennis, Shannon" },
    "County Waterford": { people: 0.12e6, out: 12.5, made: 29812, towns: "Waterford, Dungarvan" },
    "County Kilkenny": { people: 0.0992e6, out: 12.5, made: 29812, towns: "Kilkenny" },
    "County Westmeath": { people: 0.0888e6, out: 11.6, made: 20140, towns: "Athlone, Mullingar" },
    "County Laois": { people: 0.0847e6, out: 11.6, made: 20140, towns: "Portlaoise" },
    "County Offaly": { people: 0.078e6, out: 11.6, made: 20140, towns: "Tullamore, Birr" },
    "County Cavan": { people: 0.0762e6, out: 8.6, made: 17199, towns: "Cavan" },
    "County Sligo": { people: 0.0655e6, out: 8.6, made: 17199, towns: "Sligo" },
    "County Roscommon": { people: 0.0645e6, out: 10.2, made: 26779, towns: "Roscommon" },
    "County Monaghan": { people: 0.0614e6, out: 8.6, made: 17199, towns: "Monaghan" },
    "County Carlow": { people: 0.0569e6, out: 12.5, made: 29812, towns: "Carlow" },
    "County Longford": { people: 0.0409e6, out: 11.6, made: 20140, towns: "Longford" },
    "County Leitrim": { people: 0.032e6, out: 8.6, made: 17199, towns: "Carrick-on-Shannon" },
  },
  // Other names a place in it goes by: its own, and parts of it.
  names: {
    "County Dublin": ["Dublin", "Co. Dublin", "Áth Cliath", "Dun Laoghaire", "Dún Laoghaire", "Swords"],
    "County Cork": ["Cork", "Co. Cork", "Cobh", "Kinsale"],
    "County Galway": ["Galway", "Co. Galway", "Connemara", "Aran Islands"],
    "County Kildare": ["Kildare", "Co. Kildare", "Naas", "The Curragh", "Maynooth"],
    "County Meath": ["Meath", "Co. Meath"],
    "County Limerick": ["Limerick", "Co. Limerick"],
    "County Tipperary": ["Tipperary", "Co. Tipperary", "Clonmel", "Nenagh"],
    "County Donegal": ["Donegal", "Co. Donegal", "Letterkenny"],
    "County Wexford": ["Wexford", "Co. Wexford"],
    "County Kerry": ["Kerry", "Co. Kerry", "Killarney", "Dingle"],
    "County Wicklow": ["Wicklow", "Co. Wicklow", "Bray", "Greystones"],
    "County Mayo": ["Mayo", "Co. Mayo", "Castlebar", "Ballina", "Westport"],
    "County Louth": ["Louth", "Co. Louth", "Drogheda"],
    "County Clare": ["Clare", "Co. Clare", "Shannon"],
    "County Waterford": ["Waterford", "Co. Waterford"],
    "County Kilkenny": ["Kilkenny", "Co. Kilkenny"],
    "County Westmeath": ["Westmeath", "Co. Westmeath", "Athlone"],
    "County Laois": ["Laois", "Co. Laois"],
    "County Offaly": ["Offaly", "Co. Offaly"],
    "County Cavan": ["Cavan", "Co. Cavan"],
    "County Sligo": ["Sligo", "Co. Sligo"],
    "County Roscommon": ["Roscommon", "Co. Roscommon"],
    "County Monaghan": ["Monaghan", "Co. Monaghan"],
    "County Carlow": ["Carlow", "Co. Carlow"],
    "County Longford": ["Longford", "Co. Longford"],
    "County Leitrim": ["Leitrim", "Co. Leitrim"],
  },
  votes: {},
});
