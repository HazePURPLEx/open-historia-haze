# Real regions for more countries (job 126, Claude J, 26 December 2026)

Branch `regions/europe`. **Whole: Italy (20), Poland (16), the Netherlands (12), Ukraine (24 oblasts and Kyiv City).** **Then Romania (8), Belgium (11), Greece (13), Portugal (7), Hungary (7), Austria (9), Bulgaria (6), the Czech Republic (13), Denmark (5, Greenland and the Faroe Islands), Slovakia (4), Spain (17 communities and Ceuta, Claude D), Sweden (21 counties), Finland (19 regions), Belarus (6 and Minsk City), Serbia (4), Croatia (20), Norway (17 counties and Svalbard), Ireland (26 counties), Switzerland (15, of its 26 cantons; Claude D), Albania (12), Macedonia (8), Moldova (5), Bosnia and Herzegovina (10), Slovenia (11), Lithuania (10 counties), Latvia (5), Estonia (15 counties; Claude D).** Nothing is left.

**Left to the rule, on purpose:** Montenegro and Kosovo, as neither publishes what its regions make; Luxembourg, Cyprus, Iceland and Malta, as they are small. Their regions stay as they were.

Where Eurostat has only regions nobody speaks of (Finland's "North and East", which hides Lapland), take the country's own counties.

![Italy](italy.webp)

![Spain, and Catalonia picked](spain.webp)

![Ukraine, Poland and the Netherlands](first-batch.webp)

![Romania, Belgium, Greece, Portugal, Hungary, Austria and Bulgaria](second-batch.webp)

![The Czech Republic, Denmark and Slovakia](third-batch.webp)

![Sweden and Finland](fourth-batch.webp)

![Norway, Ireland with County Cork picked, and Switzerland](north-west.webp)

![Belarus, Serbia and Croatia](fifth-batch.webp)

![Albania and Macedonia](sixth-batch.webp)

![Moldova and Bosnia and Herzegovina](seventh-batch.webp)

![Slovenia](slovenia.webp)

![Lithuania, Latvia and Estonia](baltic.webp)

## What he sees

The regions people really speak of, with their borders, instead of land round the biggest towns; each with how many live there, how many are out of work and what is made there a head. A story's names for places find them ("Puglia", "The Hague", "Auschwitz").

## What does not change

- **Who holds what.** Land is held area by area, and a region is only a list of areas.
- **Old saves** open as they did. What a save kept of a region that is no more (damage, who came and went, who fled where, who works there for him, votes, who is behind a movement of his) is shared out over the new ones by where its people live. Opened in the game with a bomb in the old "Milan" and shells on the old "Kharkiv": both stand on the new cards, and the save itself isn't touched ([picture](old-save.webp)) (`src/runtime/regions/moved.js`, `oldRegions.js`; `moved.test.js`). Only the small graph on such a region's card begins again.
- **His AI.** It is told of places in his own country, three lines at the most, for the seven countries that had real regions. The new ones say `told: false`, and a test holds it. Whether that should change is his to say.
- No votes by region, as the job says.

## How a country is done

1. **The areas:** its regions in `scripts/regions/named-provinces.json`, each a list of the map's own area names. Go by the area's towns and where it lies. **No new region may have the name of an old one unless it is the very same land** ("Lodz Region", "Utrecht Province"): a save could mean either. The script in step 4 stops if one has.
2. **The figures** in `scripts/regions/real-sources.json`: people, out of work %, product a head in its own money. For the EU, all three are in two Eurostat tables that Madrid's statistics office keeps: [unemployment 2016](https://gestiona.comunidad.madrid/iestadis/fijas/otros/descarga/paroeuropeo16.pdf) and [product 2015](https://gestiona.comunidad.madrid/iestadis/fijas/otros/descarga/pib15.pdf). People on 1 January 2016, for every region of the EU: [Hungary's statistics office, table 9.2](https://www.ksh.hu/evkonyvek/2016/teruleti-statisztikai-evkonyv-2016/pdf/terstat_2016_9.pdf), the first number of a row. Or the country's own count, or the product over the product a head (within a few hundred of the count wherever I could check).
3. **Its file:** `node scripts/regions/real-rows.mjs Poland` prints the rows for `src/runtime/regions/poland.js`; add `towns` and `names`. One line in `real.js`.
4. **The table:**
   ```bash
   git show 53171355a:src/runtime/regions/provinceTable.js > /tmp/before.mjs
   python3 scripts/regions/make-provinces.py server/seed/bundled/fate/assets/regions.geojson server/seed/bundled/fate/assets/cities.geojson <geonames.json> scripts/regions/named-provinces.json
   node scripts/regions/old-regions.mjs /tmp/before.mjs
   ```
   `geonames.json` is `[[name, country, featureCode, population, lng, lat], …]` from the npm package `all-the-cities` 3.1.0 (with `pbf` 3). With nothing changed the table comes out byte for byte as it was; I checked.
5. **Tests:** `real.test.js` (its regions are the table's, and come to the country's own figures), `moved.test.js`, and the number of regions in `regions.test.js`.

**Spain (Claude D):** people are Spain's own count, the municipal register of 1 January 2016 ([Royal Decree 636/2016](https://www.boe.es/eli/es/rd/2016/12/02/636)): 46,557,008. Out of work comes to 19.7% over all of them (the World Bank has 19.6). "Community of Madrid" and "Valencian Community", as "Madrid" and "Valencia" were other land before.

`provinceTable.js` and `oldRegions.js` are made: when two branches clash there, take either and run step 4 again.

**`outTo` in `real-sources.json`:** Norway and Switzerland count by region only those registered as out of work, which is fewer than the labour force survey finds (3.4 and 4.7 in Norway, 3.3 and 4.9 in Switzerland). `real-rows.mjs` brings them up by one and the same factor, so that all the regions come to the country's own figure.

## Weak

- Bosnia and Herzegovina: what each canton makes is shared out as in 2008, the last year anybody gives it; the Federation's and Republika Srpska's own are of 2015. Republika Srpska is one region, as nobody gives figures for parts of it. The Posavina Canton and Brcko have no area of their own on the map.
- Croatia's out of work by county is counted at the job centres only (16.9% in all); each is brought to the level of the survey (13.1%), as every other country is counted.
- Serbia has its four regions where the old cut had ten round towns: its 25 districts have people and product, but nobody publishes their out of work by survey.
- In Austria some borders between states break off half way: seven edges of the map's own drawing there have one side only. It was so before (B-491).
- The Czech Republic's out of work is of the cohesion region each region is in (two or three alike): Eurostat counts no smaller.
- Belgium's product a head is in purchasing power standards, the only one found for each province; between regions of one country that comes to the same.
- Luhansk's product a head (£371) and Donetsk's are what the statistics office gives: only what was made where the government held, by everybody who lives there.
- A firm for sale in one of these countries that he hasn't bought may stand in another town than before.
- The map's areas follow the real borders closely but not everywhere.
- Spain: Melilla's land is Morocco's on this map, so its 86,026 people are in none of the regions; Gibraltar's is Spain's, and it is in Andalusia (as it was in "Algeciras" before). The names of the Basque Country and the Valencian Community aren't written at the distance the map opens Spain at, as they are narrow; pressing them, or picking them from the list, works as for the others. Picked from the list on a small screen (1280 by 720), the Canaries lie half under the buttons.
- Norway and Switzerland: out of work is brought up from those registered (above), so between two regions it is as counted, and its height is a sum of ours.
- Ireland: out of work and product a head are of the region a county is in, two to six counties alike. CSO keeps Dublin's product and that of Cork and Kerry back for 2015: the sum of the three is known, and is shared out by what CSO gave apart for 2014 (Dublin £81,690, Cork and Kerry £61,386). County Leitrim (32,044 people) and Uri are the smallest regions with figures.
- Switzerland's map draws some cantons together (Basel, Aargau and Solothurn; Lucerne, Zug, Obwalden and Nidwalden; and so on), and Zurich has Schaffhausen in it.
- Norway opens on its north, with the south under the buttons, as Svalbard counts for the middle. Not changed here.
- Slovenia: out of work by region is of 2015 (9.0 in all), brought to 2016's 8.0; Bovec lies in Upper Carniola, as the map draws it with Jesenice; Trbovlje in the Savinja Region.
- Lithuania: people and out of work are of 2016 by its own labour force survey, what is made of 2016 too. The map draws ten counties out of eleven areas, so a town near a border may stand on the next county's land.
- Latvia: out of work is of those registered at the end of February 2016, brought to the country's own figure (`outTo`): a season's high, so the gap between Latgale and Riga may be a little wide. Product is of 2015. Riga and the land round it are one, as the job centres count them.
- Estonia: people are of 1 January 2017 and out of work by county of the end of 2017, as no earlier month was found with all fifteen counties; brought to 2016's 6.9 (`outTo`). In early 2016 Ida-Viru stood higher against the others than that (11.6% registered in the first half of the year, the Bank of Estonia). Laane County's name isn't written at the distance the map opens Estonia at, as it is narrow. Hiiu County has 9,335 people, the smallest region with figures. 1,172 people are in no county. "Valga" said with no country finds Latvia's side of the town, as before: an area there has that name.
