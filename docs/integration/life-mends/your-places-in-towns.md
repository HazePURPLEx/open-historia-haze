# Your home, companies and trips in Moscow, Washington or Birmingham (30 December 2026)

Everything of the player's life is put on the map by its written place ("Moscow, Russia"). `lifeOnMap.js` `placeFinder` knew only the map's own list of towns, which has some of the best known under other names (Moskva, "Washington D.C.", "Birmingham UK", Wien, Köln). The rest of the address then decided: the country, at its middle. So a company in Moscow stood in Siberia, one in Washington in Kansas, one in Birmingham in the north of England. "Cambridge, United States" was Cambridge in England. And where the Advisor had pinned a home in Moscow at its right spot, the pin was thought a slip, being far from "Moscow", and moved to Siberia.

An address that ends with its country is now a town in that country: from the map's own list if it has one there, else from the names the map writes (`PoliticalMap/towns.js`, as for events). Everything else is found as before.

A company in "Moscow, Russia", before above and after below (the yellow line is where the player's own things are):

![before and after](your-places-in-towns.jpg)

**What the AI reads:** nothing new. The places the AI is told of (`lifeFocus.js`, `lifePlaces.js`) are found as before. Two weeks of a full saved game were skipped with and without this and #259 and #262, and all 8 requests were the same, letter for letter. **Limits:** none.

A time skip counts a home or company in "Cambridge, Canada" to Canada too, no longer to the United Kingdom (`lifeFocus.js`): the owner said yes on 30 December 2026, as the AI then sees Canada among the countries of his life.

Tried in the game: 31 towns with their country, 31 right (before, 9 were not: Moscow, Vienna, both ways of writing Washington, Birmingham, Cologne, Bath, Delhi stood at their country's middle; and Cambridge in America was in England). Four companies in a saved game, seen on the map.
