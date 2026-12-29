# The great peoples live by themselves

**29 December 2026 · "Make the universe live by itself" · branch `claude/project-thread-1a2qo3`.** The plan for all peoples: `/mnt/project-files/space-age/aliens/LIVING-UNIVERSE.md`.

## For the owner
The Liss, the Hurn, the Kessari, the green Liss, the Ordin, the Thrum, the Velune, the Naiun and the Ouranth hold regions of the galaxy, make food, metal and fuel, sell each other what they have too much of, think well or badly of each other for reasons you can read, sign treaties and go to war over a region. It goes on without you and without any AI. You see it on their pages and on the galaxy map from the day you have met them.

## Where it is
- `src/runtime/space/age/powers.js`: the record `age.powers`, its days and what is told. `powerRows.js` who holds what, `powerGoods.js` goods and prices, `powerMinds.js` what they think and decide, `powerWars.js` wars.
- The Hurn's houses have their warships from here now (`throneHurn.js`), and what the Liss ask in a trade follows their prices (`liss.js`).
- `src/Game/Space/others/PowerLife.jsx` on both pages; `galaxy/RegionCard.jsx`, `galaxyMarks.js`, `galaxy/view.js` (regions in their colours), `zoom/shipsOn.js` (fleets and stars they fight over).
- `powerWord.js`: he speaks between two of them for a treaty or for peace (each side's sum is on the page before he asks), and sends one what it lacks. Both on their pages, in `PowerLife.jsx`.
- `powerJoin.js`: flying in one of their battles beside either side, over `fly/Flight.jsx` and `fly/battle/`.
- Numbers: `SPACE_OTHERS`, `o-far-…`, all on the Rules & AI page.
- Nothing is told to any AI: rows of `powers` are in `OF_OTHERS` (`whatHappened.js`).
- Until the first of them is met nothing is saved: the same dice give the same past in every game.

## Balance
14 games of 150 years with six peoples: about six wars in a century, half of them the Hurn against the Kessari, two against the Liss; a region changes hands in half of them. Nobody is gone, nobody holds more than 26 regions. About four lines of news a year once all are met.
- The Thrum and the Ordin fight at one star about once a year; neither gains by it. The Thrum sell, sign and are asked nothing, and neither do the Ouranth, who sleep.
- The Liss and the Hurn decide by `answerOf`; the Kessari, the green Liss and the Ordin by their own governments (`governments.js` `answerFor`). A skip of ten years comes to the same as many short ones.

# Ten more governments

**29 December 2026 · "Design governments for the alien races" · branch `claude/project-thread-vl7qnt`.**

## For the owner
The Kessari, the Ennu, the green and the violet Liss, the Velune, the Naiun, the Ordin, the Thrum, the Orrukai and the Ouranth have their governments, one page each. It shows from the day that people is met; none of the ten can be met yet, that comes with each people. What wasn't asked for: `/mnt/project-files/versions/governments-of-ten-more-peoples-unasked.md`.

## Where it is
- `src/runtime/space/age/ruled.js`: one row for each people: how it begins, what a year does, who rules, who has a say, what the player can do.
- `governments.js`: asks those rows. `answerFor` tells what any people says to anybody (trade, treaty, peace, alliance, war), without needing a world. `governOn`, `withDeed`, `withAsked`, `withTreatyEnded` are the player's side. How a people stands is worked out from the first year and what the player did, never kept.
- `src/Game/Space/others/GovernmentCard.jsx`: the page. Its picture is `public/space-age/<id>.webp`, which comes with each people.
- Numbers `o-gov-…` and `o-<people>-…` in `SPACE_OTHERS`. Nothing is told to any AI.

## Checked
- `governments.test.js` (10): asking everybody, each people's own ways, one skip the same as many short ones. By themselves rulers first change after (middle of 41 games): Velune 9 years, Kessari 40, violet Liss 54, green Liss 105, Naiun never.
- Seen in the running game with all ten written into a save: buying shares and taking it back, a treaty with the Kessari, asking the Naiun.
- Claude G passed `a283d6499` in the built game, with a blight, a split sea, the Ordin's question and a lie found out.
- Mended after that check: a relic given to the Ordin is no longer told as sold; after a skip of space, "Reports from space" has a line for each people with news, the Hurn too, and pressing it opens their page; the list "Not of the Earth" shows whoever was met even without a first sign. Tests, and the report's line pressed in the running game (its news written in by hand).
- The Hurn's houses have a past now: their years count from the first year of all (`o-young-year`), as the other peoples' do, and no longer from the day they are met. Vharenne still has the throne when you meet them. By script, 100 games: in about 10 of them a rival is ready on that day, in about half two houses are quarrelling, and the throne first falls after 63 to 85 years (the middle one). Tests only.
- Not seen: a phone's width. The looks haven't been to Claude E: the ten pages have no picture until each people comes.

## Not done
- Hiring Orrukai, Kessari loans, bringing the violet Liss home, what the chair of the Kessari can order. The young peoples' governments.

# How the Liss and the Hurn are ruled

**28 December 2026 · "Design governments for the alien races" · branch `claude/project-thread-vl7qnt`.** The design, for every people: `/mnt/project-files/space-age/aliens/governments/GOVERNMENTS.md`.

## For the owner
You ask the Liss for a treaty now, and their seven eldest women vote on it a month later. You see how each would vote today and why, and a present can turn one of them. The Hurn have five houses and one throne: it falls when half the warships or more no longer stand by it. You can back Vharenne or a rival, give a house Cruisers, and end a quarrel between two houses. The Hurn's page is there from the day you meet them.

## Things the owner didn't ask for by name (all numbers on the Rules & AI page)
1. A treaty takes 4 of 7 votes, a month after you ask. Before, it was signed at once at a mood of 60. After a no you can ask again a year later.
2. Each Tidemother but the First Light cares for one thing (trade, young peoples, living worlds, peace), worth 10 points either way.
3. A present for one of them costs £100 million and counts 15 points for 5 years. She takes no other until then.
4. Your warships count for the side you back among the Hurn, wherever they are. They stay yours.
5. A Cruiser you give a house is gone from your fleet for good. Every fleet keeps one ship, and one on its way can't give any.
6. A rival says a year ahead that they will fight for the throne. If enough houses stand by it again by then, there is no fight. The rival wins 60 times in 100.
7. Whoever loses the throne lives on, and the house they came from stands 30 points less by the next one for 10 years. If you backed the winner the Hurn think 20 points better of you, if you backed the loser 10 worse, for 20 years.
8. Only somebody who can be shown takes the throne: Drovhan, Yskarra or Tharsika. The houses Keld and Durrow have nobody with a face yet, so they only take sides. Ilvane can't be replaced yet for the same reason: the woman after her is chosen (High Elven Noblewoman, one of the seven), but her skin and body aren't made.
9. Nothing happens among the Hurn before you have met them.

## Where it is
- `src/runtime/space/age/rule.js`: the shared part, with no people in it: votes, warships, reasons, years, dice. Its field is `rule` in the people's row of `age.others`.
- `councilLiss.js` (the seven) and `liss.js` (asking, the answer, the present); `throneHurn.js` (houses, quarrels, the ring, its days). What only the Hurn have, the ring and the rival, is in their own file.
- `src/Game/Space/others/`: `Voices.jsx`, `Council.jsx`, `HurnCard.jsx`; `PeopleCard.jsx` picks between peoples.
- Numbers: `SPACE_OTHERS`, `o-liss-…` and `o-hurn-…`. The picture `public/space-age/hurn.webp` is cut from the picture of the Hurn by house.
- The countries' governments (`world.politicalActors`) aren't touched, and nothing of this is told to any AI. With the Liss's chat switched on one day, its line about signing a treaty (`lissTold.js`) has to say that they vote.

## Checked
- `rule.js`, `throneHurn.js` and `liss.js` with their tests: votes, the ring, quarrels, deleted numbers, one skip the same as many short ones. By itself the throne first changes hands after about 77 years (the middle of 60 games).
- Every test of space (678), of `src/runtime` and of the rules, on the branch merged with "Meet the Liss" (`a9b1be572`): only the failures known before. The rest of the full suite was run on the part before that merge until 8,390 tests had passed, none failed; stopped there in the slow head tests.
- Played in Chromium with the pretend AI, in a game of 2041 with both peoples written into it: backing Tharsika, eight Cruisers for House Varr, asking the Liss, taking it back, and two skips of a month. The treaty came on its day and Tharsika's claim on hers. Picture: `who-decides.jpg`.
- The tests of `src/Game/Space` (258) on the merged branch: all passed.
- Claude E passed the look with small mends, all made: a closer picture of the Hurn, both sides told in the same way, and the last lines of a long page scroll clear of "Your last order" (also in a window of 1000 by 700). Picture: `who-decides-hurn.jpg`.
- Not seen: the built game, a phone's width, and the day of the ring in the running game (tests only).

- 29 December, held against the design once more, as the owner asked. Put right: Dhorn and Varr are always the two largest houses; a house holds the loss of the throne against the next ruler; the Hurn's page says at once who has the throne, and that whoever takes it loses horns, oaths and house; the Liss's page says that the seven decide, that nobody can overrule them, and that an eighth chair is empty. Seen in the running game, but for the words about the horns.

## Not done
- Tribute, swearing to a house and beating one: with the battles. The eighth chair, war votes, another First Light. The other peoples' governments.
- The warning of a fight for the throne is told after a skip, but doesn't stop one.

# In the one joined game: meeting them from his own ship

Built 28 December on `claude/project-thread-i68cu4`, on top of the joined branch. Not in `try/editor`: looks and limits wait for the owner.

## What happens

- Every exotic world, every home of a people he has met and every star like no other looks the same from his ship as on the map, and he can land there: the ground he walks on is the land the map draws.
- He can fly himself to a star none of his ships has been to. He is the first there, it counts as found, and it is told once.
- Whoever lives round a star he comes to himself meets him on that day: the Liss at their own star, or a young people. A card with their picture lies over his cockpit, with the way on to their world, "Fly on" and "Read about them". Time stands still while it is open. Whoever he meets in days that go by while he flies is shown the same way, once he is in his seat.
- A fleet of his that comes to the star of the Liss first meets them after `o-liss-home` days. Either way none of the other signs come any more.
- The Liss page leads to their world, and the card of their region says who lives there.

## Things the owner didn't ask for by name (all on the Rules & AI page)

| | |
|---|---|
| `o-liss-home`, 1 | days until a fleet of his at their star meets the Liss; the same day where he comes himself. Can be deleted: then only they can come to him |
| `o-signal`, 0 | months at least before the signal. Can be deleted: then there is none |
| `o-young-many`, 30 | how many young peoples there are. Can be deleted: then there are none |
| `o-young-year`, 2016 | the year they stand where they begin. A scenario that begins in another year writes its own |

Taken out: his own ship could go only to stars a fleet had been to before (`wayToFly`, `waysTo`).

## Where it is

`him.js` `withArrived` calls `withSeen` (starMap.js), `lissGreet` (meetings.js) and `youngGreet` (young.js). `fly/Met.jsx` shows it. `fly/oddWorld.js` draws an exotic world from the ship and works out its ground for `land/scene.js`; `fly/star.js` and `fly/beside.js` do the stars, tails and twins.

## Checked

Played in Chromium in a game of 2042, straight from the source: to the star of the Liss, the card, on to their world, their page, a trade, a present, a year in space beside admirals and colonies. By script: games that begin in 1900, 2016 and 2450, with and without a character: they are met in all of them. Not checked: a real graphics card; the sea of the Liss from low down.

# Somebody else out there: the first signs, and the first visit

Built 28 December on `claude/project-thread-i68cu4`, on top of the seven goods (`check/goods`, `bed47ae24`). Joined nowhere. That branch holds all of step one: the first signs, the Liss and the young peoples, one after the other below. The owner's yes to the order of the meetings: 28 December, 17:18. The plan he reads is the Claude Doc "alien races"; who the races are stands in `THE-RACES.md` in the project files.

## What happens
1. **A relic.** The first town off the Earth with 1,000 people finds a thing nobody on the Earth could have made. At a town on the Moon it is found adrift in space, never in the ground.
2. **A signal**, once he has the Antimatter Engine. Nobody can read it.
3. **A white ship**, once a place off the Earth has 50,000 people. It stands past the last planet on the map, on the far side of the Sun. He is asked: let it watch (+5 with the Liss for 20 years) or raise his guns (−15 for 20 years; it leaves). Not answered by the time they visit: he let it watch.
4. **The visit**, once people of his live at another star. From then on the Liss are met, and the card of the solar system shows what they think of him, reason by reason.

They come in this order, at least 6 months apart, on the first of a month, by what he has done and never by a date. All seven numbers are on the Rules & AI page ("Those who aren't of the Earth"). None of it is told to any AI.

## Where it is
- `src/runtime/space/age/others.js`: the one record of everybody up there, `age.others`, with their marks and the mood. Young peoples and the great powers use it.
- `src/runtime/space/age/meetings.js`: the four signs. Numbers: `src/runtime/rules/numbers.js`, `SPACE_OTHERS`.
- `src/Game/Space/others/NotOfTheEarth.jsx`: the card. `Choices.jsx`: the question. `zoom/shipsOn.js`: the ship on the map.

## Things the owner didn't ask for by name
- 6 months between two signs. If the relic or the ship is deleted on the rules page, what follows it never comes either.
- What the Liss think of either answer, for how long, and that they begin at 55 of 100.
- An unanswered ship counts as let watch.

## Checked
- `meetings.test.js`: the order, the months between, each answer, a year in one skip and in 365, his own numbers, and that no AI is told.
- 50 years played by script: relic 2020, signal 2022, ship 2027, visit 2027 or 2028. That is today's pace; with the slower climb it should be later (about 2022, 2026 to 2029, 2031 and 2035).
- Looked at on the space map in Chromium, 1600 by 900, with a world from that script.

## Not done
- The white ship is the picture "Design how the aliens look" made for it, drawn from their own model. The other ships of the Liss come with the battles.
- Trade, presents and a treaty with the Liss: below, with a game played by hand from the start.

# Dealing with the Liss, from the day of their visit

Built 28 December on `claude/project-thread-oty7tc`, by "Design space diplomacy and coalitions". Joined nowhere. Looks, limits and the AI's words wait for the owner.

## Things the owner didn't ask for by name
Every number is on the Rules & AI page ("Those who aren't of the Earth"), to change or delete. All are our picks.
- **Trade:** once a year, or every 6 months with a treaty. They bring what his people out there need in half a year, 20 loads at the least, and take two loads for every three. Each is worth 3 points with them for 5 years.
- **A present:** £500 million, and £500 million more for each region of the galaxy he holds, once a year. 10 points for 5 years.
- **A treaty:** from his first region, once they think 60 of 100 of him. 5 points while it stands. They never end it. If he does: 25 points less for 20 years.
- **What they tell him:** nine facts about themselves, one a year, the first a month after the visit. The words are in `liss.js`, `LISS_TELL`.
- The name of the page in Space, "Peoples". It is there once he has met somebody.

Two things that are not numbers: what they bring goes to his star that is shortest of it, and what he gives comes out of store at the Sun first and is bought on the Earth where there is too little.

## Where it is
- `src/runtime/space/age/liss.js`: all of it, kept in `age.others.liss` (`traded`, `gave`, `treaty`, `news`). The mood is `others.js`'s own: a mark for each thing he did.
- `src/Game/Space/others/PeopleCard.jsx`: the page. The words for each reason: `peopleSaid.js`. The row on the solar system's card opens it.
- The picture on it, `public/space-age/liss.webp`, is cut from "Design how the aliens look". The owner's word that the Liss look good: 28 December, 17:40.

## Checked
- `liss.test.js`: every deal, every number changed or deleted, a year in one skip and in 365, and that no AI is told. The random checks in `scripts/space-age/check/` deal with them too: 25 long skips and 25 with the Earth stopped, none different.
- Played in Chromium, 1600 by 900, in a script's game of 2041: a trade, a present, a treaty signed and ended, "Take it back" (his space the same to the last byte), two skips of a month. None of the requests to the pretend AI had the Liss in it.
- Played by hand from a new game, 1 January 2016 to 30 January 2025, with £50 billion put into the test save so that it went quickly: the relic on 1 January 2017, the signal on 1 October 2020, the white ship on 1 February 2022, the visit on 1 January 2025. The last three stood first or second under "Space" on the page after the skip (the relic's page was not looked at), and all four on the card of the solar system. With an ordinary player's money, and with the slower climb, all of it comes later.
- Mended after it: the news of the visit has their picture, and a press on it opens their page (before, "Space" led to wherever he had last been). It promised that he can talk with them, which is switched off. The first trade offered cost £7.8bn for food from the Earth; it begins now with the one that costs least.

## Seen while playing, left as it is
- (Mended since: the white ship stood where the news and the card hid it. It is now seen as soon as the solar system is, and its row on the card says that whoever sent it lives at another star.)

## The AI: nothing yet
`TOLD.liss` in `dials.js` is off, and nothing any AI gets has the Liss in it (`liss.test.js`). Written and waiting for the owner's yes, in `lissTold.js`:
- in the space Advisor's chat, a line of up to 220 characters on how things stand, and one order;
- a talk with the one who speaks for them, on their page: one request for each thing he says, up to 2,200 characters and the last 16 messages. Nothing said there changes a number.

## Not built
- In the design a man speaking for him costs 10 points, and sending a woman mends it, because women lead the Liss. The game keeps no record of whether he or anybody in his circle is a man or a woman, so the owner would have to say how it learns that.
- Coalitions and the front: not approved.

# Life on small worlds, and the thirty young peoples
Built 28 December on `claude/project-thread-ubj2vz`, on top of the first signs above. Joined nowhere. The design is `life.md`; the owner's "YES GO" came at 17:18. He hasn't seen the looks or the limits below yet.

## Things the owner didn't ask for by name
Each number here is on the Rules & AI page ("Those who aren't of the Earth") and can be changed or taken out there.
- **When he meets them:** the first people once he has 2 regions of the galaxy; any other when his people come to its region or a ship of his to its star.
- **One thing at a time** with each people: leave alone, watch, trade or help. Trade only from cities on.
- **Unrest:** helping adds 4 a year, and 2 a year go without help. At 100 they fight each other, lose a third of the way to their next step, and take no trade or help for 5 years. The card warns from 60 on.
- **Bad years** of their own: one year in 120. Never a whole step.
- **What they think of him:** 50 of 100 at first, up or down by what he does with them, twice as much for what they prize. It is only shown. It does nothing yet.
- **Money:** watching £5m a month, helping £50m; trade brings £10m, £40m, £150m or £600m a month by step. Never balanced in a real game.
- **Research:** a new plant or animal does a day of it, a useful one ten, a month of watching one.
- **Places kept free of them:** 41 regions of the galaxy that are needed for other things (`YOUNG_DIALS.without` in `dials.js`). This list isn't on the rules page.
- **The same thirty in every game.** Others in each new game was my pick in `life.md`; the owner hasn't chosen.

## What happens
1. The first ship at a star sees the two largest kinds of life on each of its worlds. His people there find another every 3 months. They go into the book of life, each with its picture, its habits and a name he can change.
2. He meets a young people. Its card says who they are, how they live, how far they have come (tools, cities, machines, first flight, the stars) and when the next step comes, and has the four things he can do. Four of his warships in port at their star guard them.
3. If their world is destroyed with a superweapon, the people is gone.

Everybody he meets is grown. There is no love with them. Their young are only words about how a people lives: never somebody to meet, never drawn.

## Where it is
- `src/runtime/space/age/life.js`: what lives on a world. `lifeFound.js`: what he has found (`age.life`). Nothing that can be worked out is kept.
- `peoples.js`: who the thirty are and how they climb. `young.js`: meeting them and what he does with them (`age.others["young-N"]`).
- `src/Game/Space/life/`: the tab "Life" and its cards; `lifePictures.js` draws one small picture a kind, in a worker, and keeps it while the game is open.
- `scripts/space-age/alien-looks/berrotur-people.js` and `town.js`: the picture of the Berrotur, a woman and a man on the scene maker's own people. Run with `shoot-liss.mjs` of "Design how the aliens look" (`claude/project-thread-uenqn1`), told to load this page instead of `liss-people.js`. Not in the game.

## Checked
- `life.test.js`, `young.test.js`: a year in one skip and in 365, his own numbers, war, a destroyed world, and that no AI is told.
- Played in the built game in Chromium, 1600 by 900, from a game that a script had taken to 2041: the book, a world's page, the Berrotur's card, trade with them, a skip of a year (three calls to the pretend AI, nothing of this in any of them), and Undo, after which the book and the card were as before.
- 50 years by script: first life 2022, the Berrotur met by 2041, two more peoples by 2066.
- The whole suite: 16,908 tests, 28 fail. 23 are the known ones about other languages; one was a fault of this work, mended (its file passes now); four fail on `e4232018a` without this work as well (two about secret rules, one about real people, one about nights in a skip).

## Not done
- The build was made before the last small rename in `life.js` and `peoples.js`; the tests were run after it.
- Pictures of the peoples in the game: one of thirty is drawn, as a picture for the owner only.
- Reserves, parks, green worlds that kill what lived there, ruling a people, a people that reaches the stars becoming a power, what the great powers do to them, finding life by flying low, talking with them, the leaf and the window on the map.
- If he changes how fast they climb, their past is worked out anew with the new number, so a people may stand elsewhere at once.
