# Events in Moscow, Rome or Kyiv have their place (30 December 2026)

An event says where it happens ("city: Moscow, country: Russia"). The game looks the town up, puts it on the event's card under "Where", and moves the map there. It looked only in the map's own list of 2,527 towns, which has many of the best known under other names: Moskva, Roma, Wien, Warszawa, Praha, Kyyiv, "Washington D.C.", "Birmingham UK". An event in one of these had no place on its card, and the map stayed where it was.

A town that list doesn't have is now looked for among the names the map writes (`public/maps/towns.json`, `PoliticalMap/towns.js` `townsNamed`), and taken only if it stands in the country the event names: the most important one of that name there. The name has to be exact, as everywhere else. A town with no country, or in the wrong one, still has no place.

![an event in Moscow](events-in-towns.jpg)

![four towns on a card](events-in-towns-card.jpg)

**What the AI reads:** nothing new. Saved places of towns are not read back to it. **Limits:** none.

Tried in the game with the pretend AI: 24 towns with their right country, all found where they are (before, at least eight of them were not: Moscow, Rome, Vienna, Kyiv, Washington, both Birminghams, Lebanon's Tripoli); Rome in France and Birmingham in Germany are still nowhere. The first event that needs the list costs about a third of a second, most of it the download; a week's skip takes as long as before.

Left as it is: buildings and armies are placed as before, by their own rules. "region: Bavaria" or "region: Scotland" is still not found, because the map's regions are smaller; the AI is asked for towns, countries and seas.
