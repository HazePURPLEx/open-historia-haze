// The countries whose provinces are real ones: china.js, russia.js, saudi.js and the rest, against the table and the facts of each.
import assert from "node:assert/strict";
import test from "node:test";
import { COUNTRY_FACTS } from "./countryFacts.js";
import { placeNamed, provinceTable } from "./provinces.js";
import { realCountries, realCountry, toldOf } from "./real.js";

test("each real country's provinces are the table's, one for one, with figures for every one", () => {
  for (const country of realCountries()) {
    const { provinces, capital } = realCountry(country), names = provinceTable().filter((one) => one.from === country).map((one) => one.name);
    // (Luhansk's product is only what was made in the part the government held, by everybody there: £371.)
    // (Hiiu County, Hiiumaa, has 9,335 people.)
    // (The far islands of Britain, France, the Netherlands and Norway go by the rule.)
    assert.deepEqual(Object.keys(provinces).filter((name) => !names.includes(name)), [], country);
    if (!["United Kingdom", "France", "Netherlands", "Norway"].includes(country)) assert.equal(names.length, Object.keys(provinces).length, country);
    assert.ok(provinces[capital], `${country}: ${capital}`);
    for (const [name, one] of Object.entries(provinces)) assert.ok(one.people > 9e3 && one.out > 0 && one.out < 40 && one.made > 300 && one.towns, `${country}, ${name}`);
  }
});

test("all of a country's provinces come to about what the country itself has", () => {
  for (const country of realCountries()) {
    const all = Object.values(realCountry(country).provinces), people = all.reduce((sum, one) => sum + one.people, 0), facts = COUNTRY_FACTS[country];
    const mean = (key) => all.reduce((sum, one) => sum + one[key] * one.people, 0) / people;
    assert.ok(Math.abs(mean("out") - facts.out) < 1, `${country}: out of work ${mean("out")} and ${facts.out}`);
    if (country !== "United Kingdom") assert.ok(Math.abs(mean("made") / (facts.made * 0.7406) - 1) < 0.05, `${country}: made ${mean("made")}`);
  }
});

test("a story's names for places find their province", () => {
  const found = (name, country) => placeNamed(name, country)?.id;
  assert.deepEqual(["Grozny", "Chechnya", "Norilsk", "Volgograd", "Kazan", "Yakutsk", "Sevastopol", "Moscow"].map((name) => found(name)),
    ["North Caucasus", "North Caucasus", "Siberia", "Southern Russia", "Volga", "Far East", "Crimea", "Moscow"].map((name) => `Russia|${name}`));
  assert.deepEqual(["Shenzhen", "Lhasa", "Urumqi", "Harbin", "Hong Kong", "Wuhan"].map((name) => found(name)), ["Guangdong", "Tibet", "Xinjiang", "Heilongjiang", "Hong Kong", "Hubei"].map((name) => `China|${name}`));
  assert.deepEqual(["Jeddah", "Dhahran", "Taif", "Hail"].map((name) => found(name)), ["Mecca", "Eastern Province", "Mecca", "Ha'il"].map((name) => `Saudi Arabia|${name}`));
  assert.deepEqual(["Washington", "Washington, D.C.", "New York City", "Hollywood", "Las Vegas", "Flint", "Texas", "Honolulu", "San Juan"].map((name) => found(name, "United States")),
    ["Washington DC", "Washington DC", "New York", "California", "Nevada", "Michigan", "Texas", "Hawaii", "Puerto Rico"].map((name) => `United States|${name}`));
  assert.deepEqual(["Paris", "Nice", "Calais", "Alsace", "Île-de-France", "Strasbourg"].map((name) => found(name)), ["Paris Region", "Provence", "Hauts-de-France", "Grand Est", "Paris Region", "Grand Est"].map((name) => `France|${name}`));
  assert.deepEqual(["Cologne", "Munich", "Bavaria", "Bremerhaven", "Dresden", "Berlin"].map((name) => found(name)), ["North Rhine-Westphalia", "Bavaria", "Bavaria", "Bremen", "Saxony", "Berlin"].map((name) => `Germany|${name}`));
  assert.deepEqual(["Rome", "Milan", "Naples", "Venice", "Tuscany", "Toscana", "Puglia", "South Tyrol", "Genoa", "Lampedusa", "Vatican City"].map((name) => found(name)),
    ["Lazio", "Lombardy", "Campania", "Veneto", "Tuscany", "Tuscany", "Apulia", "Trentino-South Tyrol", "Liguria", "Sicily", "Lazio"].map((name) => `Italy|${name}`));
  assert.deepEqual(["Kyiv", "Odessa", "Transylvania", "Flanders", "Mykonos", "Porto", "Debrecen", "Innsbruck", "Plovdiv"].map((name) => found(name)),
    ["Ukraine|Kyiv City", "Ukraine|Odesa Oblast", "Romania|Central Romania", "Belgium|Antwerp", "Greece|South Aegean", "Portugal|Northern Portugal", "Hungary|Northern Great Plain", "Austria|Tyrol", "Bulgaria|South-Central Bulgaria"]);
  assert.deepEqual(["Warsaw", "Krakow", "Gdansk", "Lodz", "Lublin", "Opole", "Masuria", "Auschwitz"].map((name) => found(name)), ["Mazovia", "Lesser Poland", "Pomerania", "Lodz Region", "Lublin Region", "Opole Region", "Warmia-Masuria", "Lesser Poland"].map((name) => `Poland|${name}`));
  assert.deepEqual(["Amsterdam", "Rotterdam", "The Hague", "Eindhoven", "Utrecht", "Groningen", "Maastricht"].map((name) => found(name)), ["North Holland", "South Holland", "South Holland", "North Brabant", "Utrecht Province", "Groningen Province", "Limburg"].map((name) => `Netherlands|${name}`));
  assert.deepEqual(["Madrid", "Barcelona", "Valencia", "Bilbao", "San Sebastian", "Mallorca", "Las Palmas", "Teruel", "Valladolid", "Marbella", "Gibraltar"].map((name) => found(name)),
    ["Community of Madrid", "Catalonia", "Valencian Community", "Basque Country", "Basque Country", "Balearic Islands", "Canary Islands", "Aragon", "Castile and Leon", "Andalusia", "Andalusia"].map((name) => `Spain|${name}`));
  assert.deepEqual(["Oslo", "Bergen", "Tromsø", "Lofoten", "Lillehammer", "Svalbard"].map((name) => found(name)), ["Oslo City", "Hordaland", "Troms", "Nordland", "Oppland", "Svalbard"].map((name) => `Norway|${name}`));
  assert.deepEqual(["Dublin", "Cork", "Donegal", "Connemara", "Killarney", "Drogheda"].map((name) => found(name)), ["Dublin", "Cork", "Donegal", "Galway", "Kerry", "Louth"].map((name) => `Ireland|County ${name}`));
  assert.deepEqual(["Zurich", "Geneva", "Basel", "Lugano", "Davos", "Zermatt", "Zug"].map((name) => found(name)), ["Zurich", "Geneva", "Basel and Aargau", "Ticino", "Grisons", "Valais", "Lucerne and Zug"].map((name) => `Switzerland|${name}`));
  assert.deepEqual(["Ljubljana", "Maribor", "Bled", "Piran", "Celje"].map((name) => found(name)), ["Central Slovenia", "Drava Region", "Upper Carniola", "Coastal-Karst", "Savinja Region"].map((name) => `Slovenia|${name}`));
  assert.deepEqual(["Vilnius", "Memel", "Druskininkai", "Riga", "Courland", "Daugavpils", "Tallinn", "Narva", "Kuressaare"].map((name) => found(name)),
    ["Lithuania|Vilnius County", "Lithuania|Klaipeda County", "Lithuania|Alytus County", "Latvia|Riga Region", "Latvia|Kurzeme", "Latvia|Latgale", "Estonia|Harju County", "Estonia|Ida-Viru County", "Estonia|Saare County"]);
  // (Britain's North West is still Britain's.)
  assert.equal(found("North West", "United Kingdom"), "United Kingdom|North West");
});

test("his AI is told of the places of the seven it was told of, and of no more", () => {
  assert.deepEqual(realCountries().filter(toldOf).sort(), ["China", "France", "Germany", "Russia", "Saudi Arabia", "United Kingdom", "United States"]);
});
