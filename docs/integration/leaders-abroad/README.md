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

**A limit.** The game can't know that something he did would have changed a vote abroad, unless the AI writes that somebody else leads there. Say he saves Renzi's referendum and the story tells it, but nothing is recorded: Gentiloni still comes on 12 December. Telling the AI would cost letters, so that is his to decide.
