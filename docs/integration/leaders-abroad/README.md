# Leaders abroad change on the day they did

From the time skips report's four questions, split between Claude B and Claude C at his word (24 December, 17:39). BUGS.md B-81 and B-79.

**Before.** France, Germany, America and Britain changed hands on the real day. Everybody else waited for the AI to remember: left alone, Renzi, Rajoy and Davutoglu led their countries in 2021, and 22 elections were being asked for.

**Now** (`src/runtime/leadersAbroad.js`, a step of the day loop, `countryDays.js`):

- 218 changes in 96 countries, January 2016 to August 2026, each on its real day, with their party in government where the record has it.
- An office passes on only while somebody who really held it still does. If he, or the story, has put anybody else there, history stops for that office for good. A country he took is left alone, and nobody dead in his game takes over.
- The 28 election days the record holds are settled on their day, so none piles up. One he has a hand in is still counted by the game.
- A game already begun has what is behind it put right once, at its next skip.
- **Nothing is told of it:** no event, no note, and not a letter more to the AI (sizes the same).

**The dead (B-79).** A skip's line about somebody who was already dead isn't filed on them, unless it brings them back. The skip in which they die may still say how.

**In the save:** one mark, `leadersAbroad: true`. Old saves open as they did.

**Where the dates are from.** The REIGN list of leaders (to August 2021); Wikipedia's lists of current leaders and of 2022's changes; rulers.org, Japan's and Sweden's governments for others. Five were wrong in REIGN by a few days (Peru 2016, Angola 2017, Italy 2016, Japan 2020, Benin, which is left out) and go by what is well known. Turkey, Poland and Taiwan 2016 are from general knowledge. Somebody whose day I couldn't find is left out, and the next one follows the one before: Ukraine's Prime Ministers, for one, and Latvia's of 2023.

**Tried.** Ten years over the 6.7 scenario: everybody ends as they really are, and only the four countries' own elections are left. The built game, stand-in AI, an old save at 23 June 2016 skipped a week: Taiwan, Portugal, Austria, Turkey, Croatia and the Philippines put right. (The parties of the last forty countries were filled in after that, and run over the scenario only.) **Not tried:** his real AI, his save.

**A limit.** The game can't know by itself that something he did changed a vote abroad: the AI has to say it. Since 25 December it does, below.

## What he changes abroad stays (25 December, Claude C)

His yes, 25 December 12:04: "if the AI only mentions a changed vote in the story, the game records it too".

**Before.** He saves Renzi's referendum, the story tells it, and Gentiloni takes over on 12 December anyway.

**Now** (`src/runtime/leadersKept.js`). A skip's answer has one line for it, which names his Action:

    leads | country: Italy | leader: Matteo Renzi | action: <id>
    leads | country: Peru | leader: Keiko Fujimori | from: 2016-07-28 | action: <id>

- Somebody kept in stays: history puts nobody in that office while they have it. If the story later puts somebody else there, history goes on from them.
- Another winner takes over on the day given, and the real one doesn't.
- Only by an Action of his that the skip carried out. A line that can't be used is told to him ("One of your Actions: …").
- Never by reading the story's words: if the AI leaves the line out, nothing is recorded, and Record in the news does it by hand as before.
- France, Germany, America, Britain and his own country are left out: the game counts those votes, and he moves them with a push.

**What the AI is sent**: one line, 209 characters, in a skip with an Action of his in it. None in a skip with no Action, a chat or anything else.

**In the save**: `leadersKept`, only once there is one.

**Tried**: the built game with a pretend AI: an Action on 15 January keeps Zoran Milanović in Zagreb, and after a week, past 22 January when he really went, he is still there. Also its own tests (`leadersKept.test.js`, skips cut both ways) and 559 around votes, leaders and wars. **Not tried**: his real AI, so not known how often it writes the line; his save.

## The Prime Ministers (25 December, Claude L)

BUGS.md B-180. The list had the presidents of some 70 countries and not who runs the government under them: Manuel Valls led France in 2026.

- 70 more lines, about 240 changes, January 2016 to October 2026, and Taiwan's premiers between the first and the last. The same rule as before: an office passes on only while somebody who really held it still does.
- **France** goes by the game's own votes, so its Prime Ministers come only under Hollande and Macron. Somebody else as President keeps the one he has till the story says otherwise.
- The party that governs goes with them only where the record has it.
- **Nothing is told of it,** and not a letter more to the AI. Nothing new in the save. A game already begun is not gone through again: it gets the changes still to come.

**Where the dates are from.** Wikipedia's list of state leaders in the 2020s, and rulers.org, looked up on 25 December 2026. Where they differ by a few days it is one of the two. Bernard Cazeneuve's is from general knowledge.

**Tried.** From a new Rise to Power, a year at a time to December 2026: everybody on the list is who the list says. In the game, to March 2017: Cazeneuve, Grindeanu, Skvernelis, Hariri and Gerdzhikov were in on their days.

**Left out:** whoever neither list gave a day for (Algeria, Chad, Georgia and Haiti have such gaps), a few months of somebody acting, and the countries below.

### The presidents, and the rest (the same day, B-182)

- 92 more lines for heads of state, and 9 for heads of government: some 190 changes more. A president who runs the government alone has both offices, as before.
- Germany's President and Britain's Crown go by the same list, though the game counts those countries' votes. The calendar already told of the Queen's death; now Charles is King there, and in the other countries that had her.
- Checked half a year at a time to December 2026: nobody on the list is wrong. A test sees that no name on a line is taken for the one before it (the rulers of Kuwait and Bahrain were).
- **From general knowledge, not looked up:** the first days of Azali Assoumani (Comoros, 2016), Htin Kyaw, Win Myint and Min Aung Hlaing (Myanmar), Nawaf (Kuwait, 2020), and Ersin Tatar (Northern Cyprus, 2020).
- **Still nobody after the first:** Afghanistan, Andorra's princes, Cape Verde's and Guinea-Bissau's Prime Ministers, Nagorno-Karabakh, San Marino and Somaliland. **Late or with a gap,** as neither list was open at that page: Abkhazia, South Ossetia, East Timor, Iraq and Yemen.
