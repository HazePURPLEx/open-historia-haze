# Called by any name (30 December 2026)

What the Advisor or a time skip writes down was tried line by line for votes, laws, countries, regions, the Net, wars and religions. The game knew a country, a party, a vote or a region by its bare name alone, though it writes "the United Kingdom" itself.

- **Countries** (`runtime/countrySaid.js`, new, with the list that `regions/whereSaid.js` had; used by `polityIdentity.js` `resolveScriptedPolityIdentity`): "the United States", "the UK", "Britain", "Holland" are who they are. A country of that very name in the world goes first, and `resolvePolityIdentity` is as strict as before. `countryNow.js` `withCountriesNow` does it for a line's fields: country numbers and votes (`votes.js`), laws (`hisOffice.js`), standing, resigning and calling an election (`races.js`), armies (`warsTold.js`, `hisPart.js`), followers sent to a war (`religions/advisor.js`). An army sent against "the United States" by an Action was refused as "isn't a country on the map".
- **Parties, votes and sides**: "the Labour Party" founded a second party of that name, with him at its head. "The general election" and "the Liberal Democrats" are found.
- **A word with a full stop or emphasis** (`powerLines.js`): "size: Large." was unreadable, and "secret: Yes." made a secret push an open one.
- **Regions**: "the North East" and "Yorkshire, United Kingdom" are found; a town is never meant by "the" ("the Strand" is no town of Norway). A line about Yorkshire that named "the UK" or "England" moved Yorkshire and not the country's share of it.
- **The Net**: "banks and power" are two systems, "London and Leeds" two cities.
- **Religions**: a place may have its country behind it, and a name may end the line with a full stop.

Left as they are, and said in the reply: "for: mayor", "way: falls", "to: 40%" in a chat, a size that is none of the four words.

No visual change. The AI is told nothing new. Tests: pretend AI only.
