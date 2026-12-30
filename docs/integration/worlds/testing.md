# Long test games of 0.0.30: the faults

Played by the Worlds team, branch `worlds/testing`. Newest state: 30 December 2026, 11:45 London; the part for the 30th is below.

- **Commit played:** the lag measured on `94874a0cc`. From 22:50 on `737a37053` (superweapons, space port, command room, two more worlds, horns and skin). From 22:06 `d97cb9184` (three more faces, Rise to Power as the only scenario). From 20:23 `80b65511f`, the big joined version with the new worlds and cities. From 19:25 `e134839c4` (the same but for word lists and a new face). From 17:30 `011d232a1` of `try/editor`. Before that `f547e7197`, on which faults 1 to 33 were found. Built with `npx vite build`, in Chromium at 1600 by 900, with the pretend AI, no graphics card.
- **Game A:** a new game of Rise to Power from the start form, 1 January 2016, strength "Full power".
- **Game B:** the same game with an empire of 2041 put in by `long-game.mjs --who=steady` and `make-game.mjs` (14 colonies, 4 stars, 9 fleets), played on from there.
- **Game C:** a new game of Rise to Power on `011d232a1`, 1 January 2016, difficulty Hard, strength "The ring wakes".
- **How bad:** 1 stops play or loses a save, 2 wrong and a player will notice, 3 small or only looks.

**Nothing of kind 1 so far.**

## For the main team: all of it at a glance

51 faults. None stops play or loses a save.

- **Mended, seen by us:** 1, 2, 4, 6, 7, 27, 28, 30, 35. **Nearly or half:** 31, 18 (the report of the days in space still shows the fall in money).
- **Said to be mended, not tried again by us:** 33 (`18fae03c2`), 32 (`6f57a10a3`), 3, 5, 9, 11.
- **You say it is as it should be:** 8.
- **Most worth mending first:** 38 (a pressed button does nothing), 40 (half a year gone), 47 (new stations never come in old saves), 44, 41, 13, 39, 50, 51.
- **Not tried again on the newer builds:** 12, 15, 22, 36.
- **All others** are open as they are written below.
- **Came in and not played by us:** the command room, the worlds of the Kessari and the Velune, the sulphur moon, the sea animals, horns and skin in the mixing, the new outfits, and everything after `94874a0cc`. No war of our own fleets against a country was played either.

## Where this stands

**Checkpoint, 23:42 London.** The games stand in `737a37053`: the big empire at 13 March 2069 with four new superweapons and a space port at Toledo, its owner's ship in the air over Spain. Game A stands at 17 July 2023, home on the Earth, with Moon Base and Mars Base. Game B (2041) stands at 31 March 2057. Game C (Robin Vale, Hard) stands at 2 September 2024 with its Moon base on the way.
- **Played through:** see "Played, and right" at the end.
- **Now:** the test games rest. No new game is begun.
- **To go on from here:** build the commit, run `scripts/space-age/play/open.sh` with a folder of games of your own, and play as `docs/integration/space-age/next/playing.md` says.

## 30 December: life on Earth, from 0.0.38 on (`29c335abc`, then `4a8820224`, `711e4acb7` and `24f5623a6`)

Played again with one change: what is found is mended at once, in small pull requests. Pretend AI only.

**Mended by us**
- **52** (3) The Science, Business and phone pages counted a business before its launch without its wages and running costs. PR 104.
- **53** (2) Leaving a ship at the very moment a flight ends threw "onEnd is not a function". PR 104.
- **54** (2) Memories, on the phone and in Love life, stopped the game for 6 to 7 seconds with 150 people. PR 132.
- **55** (2) With Places open, each change of the world stopped the page for up to 3 seconds. The same branch.
- **56** (3) A skip read every text of the phone hundreds of times over. The same branch.
- **57** (3) The Games page, opened from Settings, showed an old day for the game he is in. The same branch.
- **58** (2) A listed company taken over whole was counted twice in what he is worth: as his company and as shares. PR 141.
- **59** (3) On the market Buy, Sell and Take a stake could be pressed with nothing filled in and did nothing. "he is dating them" on the phone; a gift without a note was named twice. PR 141.
- **60** (2) New game: Back from the difficulty wiped the name, the colour and everything written under "Who you are". PR 167.
- **61** (3) Editing a saved game: Save was white on a pale colour, nothing said that it had saved, Escape did nothing. "Unarchive" broke in two on an archived game. PR 167.
- **62** (2) "Every week" in the planner made training that trained nothing: no Fitness, no Intellect, no Power control, nothing on the body. PR 177.
- **63** (2) "Whole world" on the map dropped the colouring that was on. PR 177.
- **64** (3) The planner offered "Work on" a business twice where it is a venture too. PR 177.
- **65** (3) The books of a long skip with 40 businesses settled every person's looks again and again: a third of the time. PR 177.
- **66** (2) Escape on a window also closed the country, or dropped the colouring, on the map under it. PR 185.
- **67** (3) Money in and out was not in the order of its days after a skip; routines and the record of changes said dates as 2016-02-07; "Staff 7521". PR 185.
- **68** (3) Power said "Finish reading the latest events first" and had no way to them; lines and a number on You were cut off or ran over their card; "83262 months". PR 206.
- **69** (2) The law book on Power was that of the first country he leads, on every country's page; a law went to the wrong country. PR 211.
- **70** (2) A move to another country took every business at home along: its mark, its staff and its market. PR 208.
- **71** (2) On a phone "Markers" and "Look back" on the map answered no tap: an unseen box lay over them. At 360 wide "Look back" also lay under the button beside it, and Search over the open Timeline. PR 216.
- **72** (2) Elections gave the wrong office: whoever won Austria's presidency became "Chancellor"; "President" was offered for votes that are only for parliament (Russia, Argentina, Colombia, South Korea); Brazil and Kenya made one "Head of state". PR 220.
- **73** (3) JAX, a machine, on the Architect's lists of women; an inner note as Taiwan's next election. PR 225.
- **74** (2) The game menu and Settings showed no date, since the menu's new look of 30 December, 02:28. PR 243.
- **75** (3) JAX was offered as a country to live in; long names of jobs, powers and injuries on You were cut off. PR 243.
- **76** (3) The news of America's election of 2016 said that the winner takes office in January, also where the player is President and stays it. PR 251.
- **77** (2) An event in France moved the map to islands near Antarctica, and so did "France" on its card. PR 259.
- **78** (2) An event in Moscow, Rome, Vienna, Warsaw, Prague, Kyiv, Washington or Birmingham had no place on its card, and the map stayed where it was: the map's own list of towns has them under other names. PR 262.
- **79** (2) A home, a company or a trip of the player's in Moscow counted as the middle of Siberia, in Washington as Kansas, in "Cambridge, United States" as England; a pin the Advisor had set rightly there was moved too. PR 265 (after 262).
- **80** (2) A company the AI marked as sold went without its money, and so did a share sold or bought by an update. PR 273.
- **81** (2) "1,200" or "two" of a thing was read as one; "graduated", "resigned" and "bankrupt" changed nothing or undid it; a director's "5/5" became a 3, a fame of "40/100" a 100, a suspicion of "40/100" none. PR 273.
- **82** (2) A line that sold a good of a business made every single one cost what the whole sale brought in. PR 273.
- **83** (2) A routine "every morning" counted once a week, "twice a month" and "first Sunday of the month" once a week too; one that begins "next Sunday" began at once. PR 278.
- **84** (2) A child told as six years old, or with only a year of birth, was written down as born that day. PR 279.
- **85** (2) "The United States", "the UK" or "Holland" in a record line was no country: an army sent there by an Action stayed at home, laws and numbers of the country didn't move. "The Labour Party" founded a second Labour Party. "The North East" was no region. PR 285.
- **86** (2) "secret: Yes." with a full stop made what he did in secret known to all; "size: Large." wasn't read. PR 285.
- **87** (2) After France's election of 2017 its governing party was on no ballot, and nobody could win the parliament for it. PR 291 (on hold with 88, for the owner's yes).
- **88** (2) A president of America, France or Brazil whose two terms are over is chosen a third time in the elections the game counts after the calendar's end. PR 291: a limit, so it waits for the owner.
- **89** (3) "Conservatives come first" was said of a party with a majority of the seats, and "Republican Party wins". PR 291.
- **90** (2) Whoever stood for "the Liberal Party" in Canada stood against the Liberals and couldn't lead them. PR 297.
- **91** (2) A party of the player's own was never on the ballot where seven bigger ones stand (the Netherlands), though the game said he leads it into the election. PR 297.
- **92** (2) Years into a game the Power page still had Theresa May as Home Secretary, Manuel Valls as Prime Minister of France and Jeremy Corbyn as Leader of the Opposition; on the network Barack Obama was no "Former" president from about 2018. PR 301.
- **93** (2) Nine countries abroad had the wrong leader once the other office changed hands: North Korea without Kim Jong Un from 2019, Portugal, Thailand, Mongolia, East Timor, Romania and São Tomé led by their head of state, Uzbekistan by its Prime Minister, Vietnam by each president. PR 303.
- **94** (2) Whoever leads one of 22 republics whose record has no title for it (Brazil, Nigeria, Kenya, Indonesia) was "Head of state" and not President, also to the AI ("She is Head of state and Head of state"). Mended on `worlds/life-mends-26`, no pull request yet: a test, a notice and a report are missing.
- **95** (3) An election whose day went by without being held could not be called: "It's as good as here already." Same branch.

**Seen again and mended:** 33 (the bank's year and the skip agree, in four games).

**Played, and right**
- 26 games of random orders with skips and Undo: every sum of money adds up. One life from 2016 to 2060. Careless and broken answers from the AI: nothing is lost, the day stays. Export and import: the same game.
- Every map and colouring, the cards of countries, Look back, both votes of 2016 with a count to watch and a stop half way, Undo four times, an evening in the bar.
- The new bars at four sizes of window. Places: a pub with four drinks, a bank, a hotel for a week, a marker of his own.
- Every button of You, Science, Actions, Power, People and Business: none does nothing. About 2,000 presses at random with skips between them: only fault 53.
- A very full life (150 people, 40 businesses, 1,500 events, 4,200 texts): pages open in under half a second, the list of events, its search and all maps are quick.
- Buying a firm, shares, a stake and a whole company, selling one, an investor's money, a home, a coat, a gift: the sums are right.
- Copying, renaming, archiving, bringing back, deleting and restoring a game: the restored world is the same, byte for byte. A copy begins without turns to undo.
- On `711e4acb7` and `24f5623a6`: orders to the Advisor (9 of 10 records filed right, the nonsense left out, Undo exact); a real year skipped in the very full life in 10 seconds; wars on the map and in Power; an evening at the bar from hello to goodnight; every app of the phone; every page of every window read; about 1,000 presses at random and seven more games of random orders: no fault.
- Playing on without closing: 18 weeks, 144 windows and 24 changes of map later it is as quick, and the page's memory levels off at about 290 MB.
- On `c8cfc00b6`: a fresh new game from the start form with a long name of unusual letters; all 45 pages; the Power pages of 200 countries and the map's cards of 202 (words, people, money and faiths add up); leaders who changed in January and February 2016 are the right ones; standing for a council, losing it, standing abroad; the little robot, weapons, two robots and a research paid to the pound; no covered button on any page at 360 wide, nor on four kinds of map at four sizes.
- On `54119e3c1`, most of it by programs (`/mnt/project-files/testing/tools/play3/`): a month lived in each of the 204 countries; the same year lived by weeks, months and in one go (the money within half a percent); two lives of 74 and 113 years; four time zones (the same game to the last field); every event of 2016 to 2028 read; nine years as leader of five countries; 27 kinds of business run for three years against what the form promises; all 55 discoveries reachable.
- In the browser, in the fullest games: 2,700 random presses, at computer and phone width; 280 different buttons pressed once each, none dead; no cut-off word; no label with nothing beside it; every page opens within 0.3 s; windows, maps and the Editor give their memory back; opening a game changes nothing in it; Undo after a month is exact; the same game in two tabs keeps in step.
- 875 random presses more and weeks of play on `34e37fb5e` with PRs 251 to 279 joined: no error.
- About 180 different record lines as an AI may write them (buying, selling, work, study, health, companies, people, deals, press, science, texts, trips, a death): after PR 273 each does what it says or is named under "What the game changed".
- Lives in politics without a browser: council, parliament, party, country, calling an election and resigning, in 17 countries. Lives left alone to 2046 in Britain, America and Germany: no month over a second, no odd figure, every leader of 200 countries compared.

**For the owner to say (nothing was changed)**
- In 156 of the 179 countries that vote, the record has no day for the next election (Sweden, Italy, Spain, Poland, Norway). Nobody can stand to lead them until the story gives one a day.
- 23 smaller parties have no support on the record (the National Party of Australia, Shiv Sena). Whoever leads one is told that he leads it into the election, and it isn't on the ballot.
- The ministers on the Power page stand still in 2016 (George Osborne is Chancellor in 2030 and wants the books in the black by 2020). New ones would have to be written.
- America's Democrats have nobody newer than Hillary Clinton on the record, so left alone she becomes President in 2040, at 93.
- The Advisor is told no way to sell one of his businesses: there are only the offers on the Investors page.
- A company taken over whole goes on paying dividends on its shares out of nowhere (about £6.4m a quarter in this game), also after it is sold again.
- A purchase told in the story for more than he has gives him the thing in full, and his money stops at £0.
- The bank counts £1m a year of space research although it waits while he can't pay.
- If the AI renames a country to a name that is taken, the whole skip is given up after the second try. Nothing is lost.
- The report after a skip doesn't say which bill a business couldn't pay. A business the Advisor files with a price but no value counts as worth nothing.
- "Leave won, and most here voted the other way. Made per person each year up" (the map after the referendum) reads oddly.
- After a long gap the update notices have 75 pages.
- His income tax forgets a loss: a week in which a business loses money wipes out what he earned before it that month, but not what he earns after it. A company's own tax carries its losses on.
- "This month" on You counts a whole month's training at once (Gym ×8). The Politicians page still shows the old president "At the top" in a country he took. "Equipment to practise with" of a hobby lists rooms and documents.
- "Stand for something" says nothing where the top job can't be stood for: in most countries no election has a day, and America's of 2016 "has its candidates already".
- Eleven leaders carry their title in their name ("Prime Minister Prime Minister Temir Sariyev"): Kuwait, Kyrgyzstan, Laos, Latvia, Lebanon, Lesotho, Liberia, Liechtenstein, Lithuania, Luxembourg and Macedonia. Mending it in the scenario changes what the AI reads.
- The scenario has Evaristo Carvalho as head of state of São Tomé in January 2016; he came in that September.
- The story's opening form says "18, Hackney, two degrees" whatever is written under "Who you are" ("24, a nurse in Leeds").
- In a country the player took and leads, a crisis still says "Their own side is turning on them. Back who comes next." The page of the war counts the regions at home (101), "Your own army" also those overseas (112).
- A vote he lost names the three first and not his own share.
- On a phone The Net's panel lies over Phone and Advisor and can't be folded away, as it can on a computer.
- 140 countries have Britain's income tax (30%), also some that have none in real life, such as Oman, Brunei and Vanuatu.
- Old age takes only the player's own family: Sir Julian Marchbank would be 129 and active in 2090.
- Whoever wins Austria's vote for president is a party without a name for its candidate, so the page keeps the old president.
- The companies book their money on a weekly day of their own and at the turn of a month, so now and then "Your week" shows next to no income, and the week after shows both (22 to 29 April 2019: £460; then 9 days in one). Nothing is lost.
- The map's own list of towns puts York 20 and Warsaw 40 kilometres from where they are.
- São Tomé stands after Syria in the list of countries. The sign of a war hides the name of Iraq.
- When another power makes a breakthrough, the AI is asked for its field but never told which fields the game has. It then writes "Computing", and the game puts it under The Vault. Mending it adds a short list to what the AI reads.
- A holding company sold leaves the companies under it with the player, though its worth counted them.
- A royalty in percent ("rate: 5%") can't be kept in a deal: only so much money for each one sold.

## Faults, worst first
The numbers stay as they were given, so the order isn't 1, 2, 3.

### 33. The bank says £116m income tax a year, and about £194m is taken (2)
- **Did (A, 12 February 2021):** Phone, Bank, "Each year".
- **Happened:** coming in £655,106,161, going out £384,225,705, "of which income tax £116,096,253", each month all told +£22,573,371. But each skip takes 30% of everything that came in: £3,726,688 of £12.4m in the week to 6 January, which is about £194m a year. So the month really brings about £16m, not £22.6m.
- **Expected:** the bank and the skips reckon the same tax.
- **Why:** £116m is 30% of what is left after space research (£4.6m a week) and the keep of what is in space (£0.54m a week). The skip takes its 30% before those two. `yearlyTax` and `settleTaxes` in `character.js` count different earnings. The card "Each year" of the page You has the same figure as the bank.
- **Again on `80b65511f`** (A, 17 June 2023): coming in £1,248,456,250 a year, income tax £233,889,675. The skip of 90 days took £87,866,521, which is about £356m a year.

### 27. Research is paid first, and then a bill stays unpaid (2)
- **Did (A, 1 to 31 March and 22 August to 21 September 2016):** four small firms, Rocketry under way at "Normal", skipped a month.
- **Happened:** the month says "Space research -£13,699" and also "Bills you couldn't pay £729". In such a month the "+6 Trust, every bill paid" is missing. The research page says that it only goes on "on every day you can pay for", and nothing says that it takes the money for the bills.
- **Expected:** bills first and research from what is left, or a word about it where research is chosen.
- **Mended on `80b65511f`:** the bills come first. With £8,500 (put into the save by hand) a month took two days of research, £5,479, and paid every bill; a third day would have eaten the money for them. With £3,000 it paid the bills and researched nothing.

### 18. Home after sixteen years: "Fortune -£1.67tn", and I had grown seven times richer (2)
- **Did (B, copy at 2 January 2041):** Timeline, "Stop the Earth", "10 years in space" again and again to 1 June 2057, "Go home".
- **Happened:** "While you were away" says rightly: "You had £505bn the day you stopped the Earth, and have £3.75tn now". Right under it "Your 5,994 days" says "Fortune -£1,667,007,350,484". That is only the tax of the last day. "Between this skip and the last" lists the space income of 4,079 of the 5,994 days; the older ones have fallen out of the bank's list without a word.
- **Expected:** the same figure in both.
- "What you found" stands there as a heading with nothing under it.
- **Half mended on `80b65511f`** (B, 1 October 2046 to 31 March 2057): "You had £1.52tn, and have £3.69tn now", and under it still "Your 3,834 days: Fortune -£1,141,445,311,402". The space income of all 3,834 days is listed now and adds up to the pound, and "What you found" is filled.

### 13. A rescue ends unseen when the ship flies a little too far (2)
- **Did (B, 24 February 2043):** took "A ship without power near Ahuna" from the job board in Marineris, flew to the asteroids, Begin. The stranded ship was 9,260 km away. Flew to it with Shift held and overshot.
- **Happened:** from about 12,900 km above Ceres the box with "Their air" and "Coming across" is gone, while the green mark of the ship stays and the job goes on. Turned round and flew back: the box stayed away, and at about 1,200 km from the ship the mark went too. Nothing says whether the job was lost, or why.
- **Expected:** the box stays as long as the job goes on, and its end is told ("Their air ran out before you got there").
- **Where it may lie:** `fly/jobs/useJobFlight.jsx` shows nothing while `away` is set (`fly/Flight.jsx`), neither the bars nor the words about the end, and those are kept for ten seconds only.
- **Still there on `011d232a1`** (A, 17 February 2023, a rescue at Moon Base): flown past the ship with Shift, the box with "Their air 44%" went away at about 10,000 km above the Moon, while the green mark stayed. Then the green mark led outwards, away from the Moon and from where the ship had been; at about 1,500 km from it the mark went too. Nothing was said. Only the menus tell it: "Your last order: You lost a job", with "Take it back". That led to fault 40.

### 1. A captain loses the fleet without a word when made governor (2)
- **Did (B, 1 January 2042):** on the Earth's card, "Who leads First Fleet?": chose Yara Hansen. Then "Who governs Barnard's Star d?": the list offers the same person ("You know them. Good at people"). Chose them.
- **Happened:** First Fleet has no captain any more. Nothing said so beforehand. "Your last order" says "First Fleet: nobody leads it" and not that somebody governs Barnard's Star d now.
- **Expected:** the row says that this person leads First Fleet and would leave it, and the last order names what was ordered.
- "Take it back" puts both right.
- **Mended on `80b65511f`** (B, 31 March 2057, the Moon): the row says "Leads First Fleet now, and leaves it", the last order "Yara Hansen governs the Moon, and no longer leads First Fleet". "Take it back" puts both right.

### 38. "Yes, take £620,000", and nothing happens (2)
- **Did (C, `011d232a1`, 27 December 2016, after a skip of six months):** Events, "Waiting for you: Ardent Technologies wants to buy Valeware, £620,000, until 3 Dec", "Sell it", "Yes, take £620,000".
- **Happened:** nothing: no money, no word, and the same question stays there. The offer had run out three weeks before the skip ended, but it stands under "Waiting for you" and in Deals, "Open until 3 Dec 2016", with all its buttons. After the next skip it is gone. An offer that was still open (Meridian Software, 26 January 2017) was taken as it should be.
- **Expected:** offers that ran out within the skip aren't shown as waiting, or time to answer counts from the day one can answer.
- **Where it lies:** `investors.js`, line 159: old offers that have run out are marked "gone" at the end of a skip, the ones that came within the skip (`...fresh`) are not looked at.

### 47. In a saved game, the new stations of the seven peoples never appear (2)
- **Did (the big empire of 2067, a save from before the update, `80b65511f`):** all eleven peoples are known there since 2034 to 2053. Flew to Norudira III, the home of the Hurn, to dock at their station, as the update notice says one can. Then skipped a day.
- **Happened:** no station, neither in space nor on the card: under "Space stations" there is only "Build a station". The save holds two stations of other peoples, the Celestial Ring and The Bazaar of Ozhara, both from the day those two were met.
- **Expected:** "Seven more peoples have a station over their home world", for whoever has met them already as well.
- **Why:** `withRace` (`races.js`, line 162) puts a people's stations up. It is called only on the day of the meeting (`comes.js`, line 52, and `meetings.js`, line 68), so whoever met them before the update gets none. A player with a new game does.
- **Not tried:** the town of the green Liss in an old save.

### 39. In a year's skip the bank forgets the first seven months of the companies' money (2)
- **Did (A, `011d232a1`):** ten companies, one skip of a year, 15 February 2022 to 15 February 2023.
- **Happened:** "Your year" contradicts itself. Above: Night Harbour +£53,940,941. Below, under Money: "Night Harbour, 153 days +£29,205,547". In £1,124.0m, Out £1,037.9m, which leaves £86.1m, but Fortune +£111.7m. The bank has the same lines: 153 of 365 days for every company, and the lines from before the skip are gone too (its list now begins in March 2022).
- The money itself is right: the Fortune got the whole year, and the tax is taken on the whole year. Only the list is short.
- **Expected:** "Night Harbour, 365 days +£53,940,941".
- **Where it lies:** the companies do their books every few days, and each time every company writes a line or two. The list keeps 300 lines (`CHARACTER_MOST.ledger`, `character.js` lines 55 and 1124), so in a long skip the oldest fall out before `asOneLine` (`businessDays.js`, line 270) makes one line of them at the end. A game with more companies loses more. The sixteen years of fault 18 ("4,079 of the 5,994 days") look like the same.

### 40. "Take it back" and "Back to your ship", and half a year is gone (2)
- **Did (A, `011d232a1`, 17 February 2023):** lost the rescue of fault 13 while flying some 30,000 km out from the Moon. Tab, "Your last order: You lost a job", "Take it back", then "Back to your ship".
- **Happened:** no flight where I had left off, but the hyperdrive at once: "On the way to Titania". On arrival it was 15 August 2023. I had never chosen Titania. Nothing asked, no button on the way.
- **Good:** "Undo last turn" gave 17 February back, with the ship "on the way to Titania", and "Fly on" there puts one back at the controls with no day gone. Tab and "Back to your ship" without "Take it back" is right too.
- **Expected:** back at the controls, on the same day.
- **Where it may lie (read, not proven):** whoever points the ship at a world while between worlds is bound for it from then on (`fly/system/inGame.js`), here Uranus, straight behind the mark I followed. "Take it back" seems to bring an older course back into the save than the flight has in mind. Then `again` in `fly/Flight.jsx` (line 153) finds the two unlike and calls `leave("")`, which lets all the days of the journey pass.

### 41. Every world says "On your way, there on 30 March" (2)
- **Did (A, `e134839c4`, 17 February 2023):** left the Moon by hand and pointed the ship at Mars, then looked at the planets on the map of the Sun.
- **Happened:** the ship's own card is right: "on its way to Mars, there on 30 March 2023". But the cards of Neptune and of Mars both say "On your way, there on 30 March 2023", and none offers "Go there" any more.
- **Expected:** only on the world the ship is bound for. On the others: "Your ship is on its way to Mars", or how to change the way.
- `Game/Getting/GetInSpace.jsx`, line 24, says it wherever `its.on` is set.
- **Not seen any more on `80b65511f`:** on the way to Lalande 21185 III the card of Lalande 21185 c says nothing of my journey, only "Turn back".

### 42. "You stood on the Moon yourself", without setting foot on it (3)
- **Did (A, 16 to 17 February 2023):** "Fly to The Moon" for the rescue of fault 13, and flew about from 370 km up.
- **Happened:** "+6 Fame, You stood on the Moon", and on the Earth's page "17 February 2023, a great day: You stood on the Moon yourself. You can put up a statue for it".
- **Expected:** that day comes with the first steps, or it reads "You reached the Moon".

### 43. "Open a launch business, £2m", with no money: nothing happens, and nobody says why (2)
- **Did (C, `e134839c4`, 28 June 2021, £0 in the bank):** the Earth's page, Launch site, "Open a launch business, £2m". Pressed it twice.
- **Happened:** nothing at all. The button looks as if it could be pressed. Beside it, under Satellites, "Launch today, £872,000" is greyed out, with "You have £0." under it.
- **Expected:** the same here.
- **Why:** `withSpaceBusiness` (`program.js`, line 258) gives the reason back, but the Earth's page (`earth/EarthParts.jsx`, line 59) shows it nowhere and only shuts the button while something is being saved. Other buttons on that page may be as silent; not tried.

### 44. Eight light years to a world, and my ship isn't with me: one can't land or do anything there (2)
- **Did (B, `80b65511f`, 22 August 2046):** I was at Ceres, my ship Orionis at Proxima Centauri d. On the card of Lalande 21185 III, the world of the lost works, pressed "Go there", "Until I say", "Go", and skipped a month.
- **Happened:** "Your own ship is the first ship at Lalande 21185: four worlds." and "You reached Lalande 21185 III." But my ship still stands at Proxima Centauri d, which the same card says under More, Your own ship. So there is no "Fly there" and no "Walk here"; the card offers "Send a fleet" and, far down under "You", "Come home, there on 21 October".
- **Expected:** a word before one sets off that the ship stays behind and one can't land there without it, or the ship to be fetched; and no "Your own ship" in the events for a ship that isn't there.
- **Why:** `him.js`, line 182, calls whatever carries me "Your own ship"; the text under the buttons in `GetInSpace.jsx` (`left`) speaks of the ship only when one can teleport.

### 6. Research moves on without being paid (2)
- **Did (A, 31 January 2016, about £2,100 in the bank):** Research, Rocketry, "Research it now" (£1m a year, £178,082 in all). The page says "Your research stands still till you can pay for it". Skipped a week.
- **Happened:** "1% done", and £175,342 left to pay, £2,740 less. "Your week" shows £207 out, all of it for living, and no word of research.
- **Expected:** either nothing done, or the money taken and shown.
- **Mended on `80b65511f`** (£2,052, 31 January 2016): begun afresh, the page says "Your research stands still till you can pay for it", and after a week nothing is done and nothing was taken. Only research begun in an older version without the money still gets one step for nothing in its first skip.

### 36. A governor who does nothing for five months, and doesn't say why (2)
- **Did (A, `011d232a1`, 20 April to 17 September 2021):** gave the Moon to "An AI", left it at "Help me", "Spends at most: No limit", and skipped five months with £180m to £250m.
- **Happened:** Moon Base has five empty places, no metal and no fuel of its own, and half its food. Nothing was built and nothing was asked. The card says "They do the small things, and ask you before anything big", and under "What they did for you" always "Nothing yet. They see what is needed on the first of each month".
- **Expected:** asked, as promised, or told that it is too dear for now.
- **Where it lies:** in `governors.js` the question is left out when what they want costs more than 10% of your money (`DIALS.big`), so works for £23.3m are neither built nor asked for while one has less than £233m. A new player's first colony is nearly always in that place. In December 2021, with £254m, the question came: "Your AI wants to build Works in Moon Base, for £23m".

### 24. A journey of 592 years begins without a word (2)
- **Did (B, copy at 1 June 2057):** Aliens, the Thrum, "They live on Galiaven III. Go there", then "Go there" and "Go".
- **Happened:** the card gives the days: there on 17 June 2649, home again on 9 July 3241. Pressing Go begins it at once like any other journey. On the way the card of the world has no button to turn back. The way home is on the Earth's card ("Teleport home"), if one has that find. Whether there is one without it I haven't tried.
- **Expected:** a word before such a journey, and "Turn back" where one reads that one is on the way.
- After "Teleport home" the last order reads "You stay on the Earth".
- **Again on `e134839c4`:** after "Teleport home" the line "You stay on the Earth" is still wrong in the same way.

### 23. "Here and wherever nobody governs", and the next star asks again (2)
- **Did (B, 25 February 2044):** the Earth's card, More, "Who governs Barnard's Star d?", pressed "An AI on Automatic, here and wherever nobody governs". "Who governs Wolf 359 I?" was waiting too.
- **Happened:** only Barnard's Star got its AI. The question about Wolf 359 came up next as if nothing had been said, with the same button.
- **Expected:** every question of that kind that waits is answered by it.
- The same in A: "Sell it" to Canada with "Answer the same every time" ticked; South Korea, waiting with the same wish, still had to be answered. Germany, a month later, was answered by itself.
- **Where it may lie:** `always("robots")` in `src/Game/Space/Choices.jsx` is kept for later questions and doesn't close the ones that are open.
- **Again on `e134839c4`** (A, 19 March 2023): Italy's question was answered "Say no" with "Answer the same every time". The same question of the United States stayed open beside it; South Korea's, which came later, was answered by itself.

### 4. A finished world is still "being made green", and the fleet is paid for it (2)
- **Did (B):** Mars has been "A second Earth" since April 2040, all four bars full. Looked at Third Fleet (4 Builders) in February 2042.
- **Happened:** its order and the words under it on the map still say "Making Mars green". It costs £620,000 a month and burns fuel, and nothing tells that its work is done.
- **Expected:** told once that Mars is finished, and the fleet waits for an order.
- **Seen again** on `011d232a1` (1 January 2067): the same order and the same £620,000 a month.
- **Mended on `80b65511f`** (the big empire of 2067): "Mars is finished: Third Fleet waits there for your next order", once, in the first skip.

### 2. A fleet's card says two opposite things (2)
- **Did (B):** Fleets, First Fleet (trades between the Earth and the asteroids), Play for about twenty seconds, Pause. Seen on 19 January 2042.
- **Happened:** the top of the card says "On its way to the Earth", the line under the buttons "First Fleet is on its way to the asteroids. Time is paused: press play and it flies". A moment later the top said "Over the Earth, loading", leaving on 23 January, and the line still that it is on its way to the asteroids.
- **Expected:** both lines say the same.
- **Seen again** on `011d232a1` (1 to 12 February 2067, 16th Fleet between Mars and the Earth): "On its way to Mars" over "is on its way to the Earth", and "Over the Earth, loading" over "is on its way to Mars".
- **Mended on `80b65511f`:** the First Fleet says "Leaves for the Moon tomorrow" and nothing else (A, 17 June 2023).

### 3. The three who could lead a fleet come from somewhere else each time (2)
- **Did (B):** left "Who leads First Fleet?" unanswered for a year.
- **Happened:** the same three people, a year older, have another home. On 1 January 2041: Sami Farah from Mogadishu, Yara Hansen from Tau Ceti I, Jamal Tanaka from Ahuna. On 1 January 2042: from Moon Base, Alpha Centauri IV and Copernicus.
- **Expected:** where somebody comes from stays.
- **Still there on `011d232a1`** (B): "Who leads Second Fleet?" on 7 August 2045 and a year later: Rosa Nakamura from Proxima Centauri d, then from Barnard's Star d; Sami Park from Incheon, then from Barnard's Star d; Sofia Patel from Aonia, then from Alba.

### 19. "See what it takes" shows nothing of the kind (2)
- **Did (B, the Earth stopped, 1 May 2041):** Timeline says "Barnard's Star has food for 6 months. See what it takes." Pressed it.
- **Happened:** the star's card opens half under the Timeline, and says only "20,000 people of yours, 5 worlds" and "More". Under More there is no word of what is missing either; one has to open "What it makes, of what it needs in a month" and then "To and from other stars". A row "What they need here" is there only once the food lasts less than a month, and the first load from the Sun takes seven.
- **Expected:** the card in full view, open at "What they need here", from the first warning on.
- **The same** on `011d232a1` with "Pirates live at Isun. Beat them there, and that is the end of it": the press opens a card with "Isun, 6 worlds" and "More". The pirates are under More, in a row of their own that has to be opened too.

### 50. The space port on the Earth is three to ten times heavier than any other place (2)
- **Measured on `94874a0cc`** by counting what the graphics card is asked to draw, at 1280 by 720, with three Freighters in port. This computer has no graphics card, so pictures a second on a real one were not measured.

| Place | Thousand triangles a picture, 20 km up | 3 km up | Low down |
|---|---|---|---|
| Open land on the Earth | 290 | 340 | 630 |
| Mars | not measured | 320 | about 1,250 |
| A green world | not measured | 480 | 1,300 |
| The Hurn's world | not measured | 310 | 650 to 1,000 |
| The launch site | 880 | 960 | 1,400 to 1,500 |
| **The space port** | **3,000** | **3,000** | **3,500** |

- **What is wrong:** the port is built from 150 km away (`PORT_FROM` in `land/scene.js`) and never drawn with less, however far off it is.
- **The heaviest parts:** 24 repeated groups of 48,000 to 134,000 triangles each, about 1.9 million together (by their number and size probably the trees of the courts, from `createBroad`; not made sure of), then one part of 122,000. `coarseShape` in `streets/coarse.js` makes such shapes lighter.
- **Its shadows** are drawn anew 16 to 19 times a second, also when one stands still, because its people move.
- **Graphics memory:** 764 MB of pictures there, 480 to 540 MB elsewhere. It didn't grow in 30 seconds of standing and walking. Longer wasn't tried.
- The Earth's open land is no heavier than other worlds. The Earth from space is as light as Mars: 206,000 triangles, under 1 ms of work a picture.

### 51. Coming down to the Earth, the game stands still for two to three seconds at a time (2)
- **Measured on `94874a0cc`** (the time of the game's own work, not of drawing): the longest stop while the ground is made is 1.8 to 2.8 s on the Earth, 1.2 s on the Hurn's world, 0.7 s on a green world, 0.3 s on Mars.
- **At the port** there are about 45 stops, 16 s together, from the start of making it until one stands in it. The longest is about 3 s.
- **Part of it:** the heads and hair of the port's people are fitted on the thread that draws (`setShape` in `people.js`, called from `streets/strollers.js`), one stop of 2.6 s in one run. Tried: shape and look given in one call. The sum of the stops was 16.1 s instead of 16.8 s, one run each, so that is no mend.
- **On every world alike:** flying at 300 metres takes 14 to 25 ms of work a picture, with peaks of 44 to 110 ms. Much of it is the setting of plants and stones ahead (`outdoors.ahead`).
- The Earth's ground is to go altogether. What stays of this is the port's own stops and the flying low on other worlds.

### 49. Small slips in what is told (3)
- **Two notices from the future** (`737a37053`): "Your launch site on the Earth" and "Your space port on the Earth" are dated 3 January 2027 in the list of updates, and stand above those of the day they came out (29 December 2026).
- **"is gone" for several** (`737a37053`, the Scythe's question over Sabaea on Mars): "Mars camp of the United States, Mars camp of New Zealand, Mars camp of Germany is gone then." Expected: "The Mars camps of ... are gone then."
- **The Third Fleet's name behind the Scythe** (`737a37053`, Mars): a weapon over a world hides the name of the fleet waiting there, and pressing the weapon there does nothing. It can be picked up on the star's map, or used from the world's card.
- **The port's line in the Atlas is cut off** (`737a37053`): "For space: 2,843 Freighters land at your port, Toled...".
- **In flight nothing points to the port** (`737a37053`): the arrow points only to the launch site, until the port itself comes into view.
- **The rest, seen in passing on several builds and not tried again:** "Recently Used" lists a scenario never played. Science says "Working on: Nothing" while research for space runs. Mars's name is hidden when three fleets wait there, and stars' names lie under the clock and the lowest buttons. "Press where it should go" is shown when nothing can be sent. Time ran two days past a fleet's arrival. The world of the machines says "Bare rock, with hardly any air". Black asteroids hang in the light of a hyperspace jump.

### 5. "Living up 2 to 69, as prices rose" (2)
- **Did (B):** a skip of a year, 2041.
- **Happened:** under "What changed for you", "The country", life gets better because prices rose.
- **Expected:** a reason that fits, or none.
- Not seen in a year's skip on `011d232a1` (A, 2022).

### 7. "Your last order: What you have in space changed" (3)
- **Did (B):** bought the Orionis, flew a little, left the ship at the launch site.
- **Happened:** the last order reads "What you have in space changed", with "Take it back". The same after answering "Who leads First Fleet?" with "Nobody". The player gave no order and can't tell what would be taken back.
- **Still there on `011d232a1`** (B, 7 August 2046), after "Who leads Second Fleet?", "Nobody".
- **Mended on `80b65511f`:** "Your ship stands on Lalande 21185 III".

### 8. A new body with the old head, for a moment (3)
- **Did (B):** Menu, Aliens, the Liss. The picture shows one of their council after another.
- **Happened:** when it changes, the head changes before the body: a red head with white hair on a green body. Seen for up to three seconds on this slow machine; on a real one it may be a blink.

### 46. "On the ground: Lalande 21185 III", and Fly begins 890 km above it (3)
- **Did (B, `80b65511f`, 29 September 2046):** picked my ship at Proxima Centauri, pressed Lalande 21185 III, let time run to the end. The bar then says "On the ground: Lalande 21185 III". Pressed "Fly".
- **Happened:** the ship hangs 890 km above the world and has to be flown down.
- **Expected:** it stands on the ground, as it says, or the bar says "Flying round".
- **Also there:** when the time had run, the map stood at the near stars round Proxima Centauri, with Lalande below the edge of the screen. The end of the journey wasn't to be seen.

### 45. A press on the star where my ship stands picks the ship (3)
- **Did (B, `80b65511f`):** the near stars, my ship at Proxima Centauri. Pressed the middle of the star, to look at its worlds.
- **Happened:** the ship was picked, each time. Only a press on the star's far side, 9 pixels beside its middle, opened it. The star's name wasn't there to press either.
- **Expected:** a press on the star opens the star.

### 9. The space tree doesn't fit beside the Events (3)
- **Did (A):** opened Research, skipped a week, so the Events stand at the left.
- **Happened:** the tree is squeezed: "Far Laboratories", "Great Telescope", "First Wormhole" and "A Thousand Doors" lose their first or last letters, and the column of Worldships and Worldmaker is cut off at the right.
- **Seen again** on `011d232a1`: "boratorie", and "Worldship" cut off.

### 10. Small words (3)
- Mars, "What you have found there": two full stops after each find ("clay that only water makes.. Ice under the dust, a spade's depth down.. A volcano").
- "asteroids Wheel" is the name the game gives a station at the asteroids, without a capital. "Fly to The asteroids" has one too many. "The asteroids reports that all is well". "Mars has a world now".
- "Your research has found Industry, step 4, Living, step 1, Industry, step 3 and 8 more": commas inside and between.
- Trust, level 5: "Loans and mortgages cost 50% less" and, as its extra, "Loans and mortgages at half the interest". Twice the same.

- **Your month:** "Where you were: London, 19 days" and in the same list "Copperfield Software, 21 days"; in other months 24 days for 20, and 22 for 30. The firms are counted by weeks, and a player reads it as a mistake.
- Moon Base: "Homes are what it needs" goes on while enough homes for all are being built.
- **"Your base" for a space station** (C, `80b65511f`, 13 June 2024): with nothing but Station One, North Korea "wants a few of its people to live at your base", and has "Room at your base" from then on. `settled` in `programmes.js` counts a station with people in it as one.

### 11. Labels under or over other things in Space (3)
- A moving fleet's card lies over the fleet's own name on the map (First Fleet, the Sun's system).
- "To Proxima Centauri d, there in 5 months" is cut by the top of the screen and lies behind the date.
- **Seen again** on `011d232a1`: the card over "16th Fleet".

### 12. The Moon's south pole is smeared (3)
- **Did (B):** flew to Moon Base. From about 30 km up the ground round it is drawn out in rays that meet in one point, where the base stands. Lower down, when the real ground is there, it is right.

### 48. A new governor is thanked for the old one's work (3)
- **Did (B, `80b65511f`, 31 March 2057):** the Moon, Governor, "Choose somebody else", Yara Hansen, in the place of an AI.
- **Happened:** her page says at once "What they did for you, since 1 January 2022: They built 241 districts", 7 new colonies and £18.3bn spent. All of it was the AI's.
- **Expected:** what this governor did since their own first day, or "What was done here".

### 14. An error in the browser's log each time one goes aboard (3)
- **Did (B):** Moon, More, Your own ship, Walk aboard. Twice, both times the same.
- **Happened:** `The things in the street didn't come ReferenceError: Cannot access 'Ct' before initialization`. The things do stand there, but the shadows aren't drawn again after they came.
- **Where it lies:** `src/Game/Space/walk/scene.js` line 79 hands `createThings` a `then` that sets `last = null`, and `last` is only made in line 95. Where the parts are loaded already, `then` runs before that.
- **On `011d232a1`:** gone aboard once, over the Earth: no such error. Not tried on the Moon yet.

### 15. The Moon's day lasts four weeks on its card and a day on its ground (3)
- **Did (B):** walked on the Moon from 17:43 to 22:36 on 2 January 2041.
- **Happened:** the Sun stood well up at 18:00 and had set by 21:22. The Moon's card says "A day there lasts four weeks".

### 16. "Live there": six people go first, to a Moon where 253,896 live (3)
- **Did (B):** the Moon's card, More, "Live there".
- **Happened:** "Six people go first, with a home, air and food. More follow when there is room", and the button "Build a base on the Moon", beside Moon Base, Tycho and Copernicus.
- **Seen again** on `011d232a1` (A, 14 March 2021, 46 people there).

### 17. "Your things" opens with I and doesn't close with it (3)
- **Did (B):** on foot on the Moon, pressed I, and I again. It stays open; only Back closes it, and nothing says so.
- **Seen again** on `011d232a1`, aboard the own ship.

### 20. A route for food reads as if people were sent (3)
- **Did (B):** Barnard's Star, "To and from other stars", Replicated food, From the Sun, "Open it".
- **Happened:** "Your last order: A route opened: People from the Sun to Barnard's Star". For starsteel: "Building from the Sun". People and Building are the names of the bars, not of what goes.
- **Still there on `011d232a1`** (B, 7 August 2046): "A route closed: People from the Sun to Proxima Centauri", for replicated food.

### 21. A press opens something below the edge of the card (3)
- **Did (B):** the asteroids, More, "Space stations", "Build a station".
- **Happened:** the three sizes, the price and the button open below the lower edge, so that nothing seems to have happened. One has to roll the card up by hand.
- The same with "Build a base on the Moon" under "What you need next" (A, 1600 by 900): the button "Launch today" lies under "Your last order".
- **Seen again** on `011d232a1`: a station at the asteroids and at the Moon (only the first size is in view, name, price and button are below), and "Choose a governor" in Moon Base, whose three answers open under the edge.

### 22. The doors of the hall stay shut (3)
- **Did (B):** Ceres Base, "Walk here", up the steps to the lit hall with its stairs and plants.
- **Happened:** the doors don't open and nothing says that one can't go in.

### 25. "Back to the day you left" also takes away the Undo from before (3)
- **Did (B):** "1 turn can be undone" stood there on 2 January 2041. Stopped the Earth, lived on to 2058, "Back to the day you left", "Yes, take it all back".
- **Happened:** all came back exactly (see below), but nothing can be undone any more.
- **Smaller than it looked, on `011d232a1`** (B, 7 August 2045): of 12 turns that could be undone, 10 were left after two months in space and back. The list keeps twelve, each stretch in space takes a place in it and pushes the oldest out, and "Back to the day you left" doesn't bring those back.

### 26. The list of rules is behind the rules themselves (3)
- **Seen on `8dcf5801e`**, while looking into the four failing tests in `foundPeople`, `rules` and `skipNights`. They fail because two commits of 28 December (`2f24b9dbd`, `356236c4a`) reworded what the AI is told, and the tests and the list still hold the old words. The new words are the owner's own; they aren't to be changed in code.
- **Happened:** the page of rules lists sentences the game no longer sends as they stand there. `node scripts/rules/build.mjs` mends it, with the new words put in `scripts/rules/fixed.mjs` as well: otherwise a scenario could delete the line for nights in a skip (tried).
- Told to the main team in full in `TO-MAIN.md`.

### 29. "That costs £3,000,000" under a button that says £1.08m (3)
- **Did (A, 8 June 2017, with £2.74m):** The way up, "Build it, £3m" at Kourou. No word beside the button. Then "Satellites".
- **Happened:** the refusal of the launch site stands under "Launch today, £1.08m", which can be paid. It looks as if the satellite can't.
- **Seen again (A, 30 December 2020):** "New Zealand wants a power station", "Build it, £4.41bn" with £306m. The refusal stands twice: under "Fly" at the top, where it pushes "Satellites" and "Build" onto a line of their own, and at the end of the questions. Press "Decide" at India's, and it stands under that question too.
- **Expected:** the refusal once, beside the button that was pressed, and gone when something else opens.
- **On `011d232a1`:** the Earth's new page has it right: the button is off, and "You have £255m." stands under it.

### 31. Science lies half over the card of a fleet (3)
- **Did (A):** a fleet's card open in Space, on the left because the fleet is at the Moon. Then Menu, Science.
- **Happened:** Science covers the upper part of the card, and its lower part ("Fight, Guard, Home", "More") shows below the panel, without a name.
- **Expected:** the card steps aside or closes.
- **On `011d232a1`:** nearly mended. Science is a large window now, but the card of the fleets still peeks out behind its right edge ("eets", "r fleets").

### 32. An exported game carries the settings too, and the menu doesn't say so (3)
- **Did (A):** main menu, the three dots at the game, Export. Then looked into the file.
- **Happened:** beside Export it says that the file carries conversations, advisors and events, "worth a look before posting it publicly". It also holds `settings.txt`, with the player's settings and the address of the AI they play with (the key itself isn't in it: "API key: set").
- **Expected:** the note names it, or the address stays out.

### 35. The pirates' star is taken, and nobody says so (3)
- **Did (B, `011d232a1`, 12 February 2067):** Isun, "The pirates live here", three fleets, "Send them", Play, and stayed at Isun to watch.
- **Happened:** on 13 February the row about the pirates is gone from the card. No word, no mark, no sound that they are beaten. It stands only under the Sun, More, "What has happened", "Show all", as the fifth line, and under Fleets, Battles. There it says "It brought you £76m", though the stores were promised and paid at £500m.
- The Sun's card then says "A great day: Sixth Fleet, 13 February 2067. Put something up for it", without a word of what the fleet did.
- **Expected:** told where one stands watching, with what it brought in all.
- **Mended on `80b65511f`:** the card of Isun says "What happened here, 13 February 2067: Sixth Fleet, 14th Fleet and 27th Fleet took the pirates' base at Isun, and £500m was in its stores." In this old fight, saved before the mend, "It brought you £76m in all" stands right under it, without the £500m. The great day on the Sun's card is still called only "Sixth Fleet" there. Not tried with a new fight.

### 34. "Up there now" leaves out most of the satellites (3)
- **Did (B, 1 January 2067, `011d232a1`):** Space, the Earth, Satellites.
- **Happened:** 828 are up, 788 for internet and 40 for weather. "Up there now" lists eight batches, 320 satellites together. The rest, all the weather ones among them, are left out without a word.
- **Expected:** all of them, or "and 508 more", as the colonies have "Show all 63 colonies".

### 37. The sun on the sea looks like torn paper (3)
- **Did (A, `011d232a1`, 17 December 2021):** flew down to the Atlantic by hand, from 670 km to 200 m.
- **Happened:** from about 3 km down, the light of the sun on the water is thousands of hard white specks with ragged edges, densest in one round patch. The rest of the sea, the haze and the ship's shadow on the water look real, so it stands out.
- At 2.7 km a thin dotted line runs straight over the sea; at 2 km it is gone.
- **Expected:** a soft, bright path of light.
- Seen without a graphics card. Worth a look with one before mending.

### 30. Science, "New on Earth": none of the 30 names can be read (2, mended)
- **Did (A, 7 June 2020, window 1600 by 900):** Menu, Science, "New on Earth".
- **Happened:** the tree on the left is squeezed into six strips, each as wide as three or four letters. "Gene Reading" reads "Gene / eadi", and so with all thirty. Only the five that can be begun now stand as a list beside it.
- **Expected:** names that can be read, as in the tree of Space.
- **Why:** `.oh-earth` in `earth.css` gives the text beside the tree a fixed 18.5rem, and the panel of Science is about 500 pixels wide, so the tree gets what is left.
- **Mended:** on `011d232a1` Science opens as a large window and every name can be read, also when it is opened over Space.

### 28. Close the Earth's card in Space, and it never comes back (2, mended)
- **Did (A, 8 June 2017, all events read):** Menu, Space, closed the Earth's card with its ×, then clicked the Earth: once, slowly, twice, in several spots.
- **Happened:** nothing. "Space" in the menu doesn't bring it back either, nor going to the Moon and clicking the Earth from there (the Moon's card opens as it should). Get a ship, Satellites and Build are all on that card, so a new player stands there with nothing to do.
- **Expected:** a click on the Earth opens its card again.
- **The way out:** Menu, Political, and then Menu, Space.
- **Where it may lie:** `src/Game/Space/SpaceMap.jsx`: `shut` keeps what the closed card was about, and only `go()` empties it. A pick on the map sets `at` without it, so the same place stays shut.
- **Mended** in `ab7467394`, says the main team: with the Earth's new large panel, pressing the Earth always opens it again.
- **Seen mended** on `011d232a1`.

## Not the game: the tools
- `make-game.mjs` doesn't take over the money of the script's player (`person.values.fortune`), so the game of 2041 opens with £2,052. It also says the base has to be begun as "Alex Carter", but `play-money.mjs` plays under another name.

## Played, and right

- He leads each of 203 countries from January 2016, or holds its other office: in January 2030 history has taken none from him. Seven countries taken by demand, somebody put in front, taken back, left again: right.
- **A life of 44 years** (30 December, `24f5623a6`): 2016 to 2060, 2 to 5 seconds a year, no bad value, the save levels off at 1.43 MB.
- **A war of his own army of 2 million** (worth 8 million) against France and its 26 friends: a week, a month and three months in 7 to 9 seconds each, no stop over 1.1 s, won in the fourth month. Undo of the last turn gives back exactly the same world.
- **A job, laws, an institution and a move** (`98799971c`): wages to the pound, a law proclaimed, amended and repealed, the Reef Guard set up, the income tax of the new country from the next week on.
- Starting a game from the form. Skips of a week, a month and a year in both games.
- **Undo:** compared the whole save before a skip and after its Undo: the same, for a week and a month in A (once from Space) and a month in B.
- **Undo of three turns, one after another** (A, 26 to 5 February 2021): the whole save the same again. Only the three oldest steps of the twelve that can be undone are gone, as they must be.
- **Leaving and coming back:** left the game, ended the server, started it again, resumed: the save was the same.
- From the Earth's map to the whole galaxy by the wheel and home by the menu.
- Buying a ship, flying it, hyperdrive to the Moon, coming down and landing by hand.
- Getting out on the Moon, walking, climbing back in and walking aboard; the map then shows "Your ship" where it stands.
- Starting four businesses in the small new game, opening them, and five months of their money. The Undo list grows with each skip.
- Flying by hyperdrive to Alpha Centauri IV. The green Liss met me on the way.
- Selling firms to buyers, tax on the sale in the next skip.
- Flying down from 910 km to the city at Alpha Centauri IV by hand, by night and by day.
- Landing on the city's pad there, getting out and looking round; the city from above.
- The small new game (A) from nothing to a base on the Moon in three years: firms, their sale, Rocketry, a satellite, a launch site at Kourou, places on rockets sold to five countries, Moon Base on 18 January 2019. "What you need next" led the way each time.
- A pirate bounty at Proxima Centauri d, from the job board to the end: the flight, the fight against a gunboat and two raiders, all three shot down by hand, the pay as promised (£7.6m) and £14m for the wrecks.
- Designing a ship (hull, missiles, engines, colours), seeing the whole fleet in it, flying it, and taking it back.
- The first own ship (£50m), a doctor hired for it, the first freighter from the yard and its trade with Moon Base (from March 2020).
- Walking in Ceres Base.
- Building a station; the ship docks at it by itself; its dock, the lift, the street with its shops.
- "Back to the day you left" after seventeen years: compared the whole save with the one from before: the same.
- Answering all that waited: goods for a faction, governors, taxes, diamonds, power stations for Iran and Russia, monuments. The money of the year adds up with them.
- The pages of all eleven other peoples, and going to the world of the Thrum on the map.
- Stopping the Earth, sixteen years alone in space, and home again: about a minute for all of it, and the Earth had caught up in 20 seconds. The Kessari, the Thrum and the Orrukai came by.
- Supply routes between stars: the first loads came on the day they said.
- Giving a Cruiser at another star the order to guard a country.
- The Liss: a trade, a present and asking for a treaty, which they signed a month later. What they think of you adds up.
- The empire of 2066 (63 colonies): opening it, a year (a minute), the money of the year adds up. The Falling Legion from its price (£30bn, 12 months) to the Sun and the Earth, "See it at work", and as far as "Drop it" over Syria.
- The Earth's map: countries and their cards, Look back, the Atlas, The Net (two break-ins in China, using them, a week and a month after).
- Every tab of Science and of You; the monument and the holiday for the first people on the Moon.
- Exporting the small game (5.7 MB) and importing it: the second game is the same as the first, with its steps of Undo. Only its own id differs.
- The phone: opened every app of it.
- On `011d232a1`: the new Globe, turned and gone into as far as a province; the Earth's new page with all its tabs; a first space station for £43.8m; a port in Iran.
- On `011d232a1`: a fight of three fleets for the pirates' star; the stores (£500m) are paid.
- On `011d232a1`: Moon Base with homes, a farm and 100 settlers sent, from a camp to an outpost.
- On `011d232a1`: the other scenario, Modern Day, as Iceland: the form, a satellite, research, the first month.
- On `011d232a1`: a third game (C), Rise to Power from the start form with another name and "The ring wakes": the four powers of that choice are awake and the others asleep, as written. Three firms, their money and tax, standing for Parliament, the EU referendum and "Watch the count" on the map.
- On `011d232a1`: down through the air of the Earth with the own ship, glowing as it comes in.
- Game C on Hard (`011d232a1` and `e134839c4`): from nothing in 2016 to 48 satellites in June 2024, sent up one, two, four and then ten to forty at a time; a launch site at Kourou, a launch business, a first station, an own ship. The things to find out followed one another as the page says: Rocketry, Reusable Rockets, Orbital Dock, Life Support.
- A great day marked with a statue at Moon Base; a first base on Mars.
- **Down to the Earth's land by hand** (C, `e134839c4`, 13 June 2024): from 670 km through the glow of the air, by night, to 140 metres over a wood in daylight. "Land here" came up at 160 metres. The touchdown itself wasn't seen to its end.
- Saved games of the older builds open in the newer ones.
- **On `80b65511f`, a fleet sent by a press on the map** (B): the Sixth Fleet to the Moon (the same day), then to Saturn, turned to Jupiter on the way ("It calls at the Moon first"), each with the day it gets there and a line; time starts and stops by itself. The four pages of the update notice, with day and night to slide.
- **My own ship sent by a press** (B, `80b65511f`): from Proxima Centauri d to the third world of Lalande 21185; the day of arrival is told for the first world at a press on the star, and for each world once one looks at the star from near. Five weeks went by in seconds, and it was there on the promised day.
- Teleporting to my ship. First person with V, and back.
- **Down to the lost works by hand** (B, `80b65511f`, Lalande 21185 III): from 890 km through the fire of the air to 230 metres, "Land here", touched down among cranes that walk, smoke and lights; dusk, night with stars and sunrise from the ground; out in a suit and back to the map. The robots weren't met on foot: walking is too slow without a graphics card.
- **Flying to the Hurn** (2067, `80b65511f`): a Kestrel bought in its new look, by gate and hyperdrive to Norudira III on the same day; their ships over the red world, its canyons and the lights of its towns by night.
- **Old saves in the new version** (`80b65511f`): all five open and go on from the same day: 2016 (Modern Day as Iceland), 2023, 2024, 2046 and 2067.
- **Into the canyons of the Hurn by hand** (2067): over banded walls down to 260 metres, "Land here", and the ship came down slowly beside a cliff. The touchdown itself wasn't seen to its end.
- **Ten years in space with the Earth stopped** (B, 2046 to 2057, `80b65511f`): about a minute; the year and what happens are shown on the way, it stops when something needs an answer, and "Go home" lets the Earth catch up.
- **Undo and "Take it back" one after the other** (31 January 2016, `80b65511f`): the week undone, then the research taken back that was begun before it; the save has neither any more.
- **The glass world by hand** (Barnard's Star e, 2067, `d97cb9184`): there on the same day, blue and violet from above with the star mirrored in it, down to the blades of glass, "Land here", the touchdown to its end, out of the ship in a suit. On the map of its star it is beige for the first seconds, until its own look has come.
- **Four of the six new superweapons** (the empire of 2067, `737a37053`): the Storm Crown (12 months), the Scythe, the Maw and the Hush (2 years each) ordered with a press, taken from the money month by month to the pound, each finished on its day with a picture in Events. Picked up on the map and sent with a press, taken back. "See it at work" of the Storm Crown. Asked and not struck: the Storm Crown over Somalia, the Scythe on Mars (it names the three regions, the 24.5 million who move and the three camps), the Maw at Jupiter (all moons but Callisto). The Knell and the Grasp wait for Bending Space and Moved Worlds.
- All five old saves open in `737a37053` and go on from the same day.
