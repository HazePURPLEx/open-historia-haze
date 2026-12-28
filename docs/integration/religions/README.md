# Religions

**28 December 2026 · thread "Create religions for the game" · `claude/project-thread-igevv9`.** On `try/editor` `d3c4f3e91` and, merged in, `claude/project-thread-te3449` `8293bdc5b` (editable rules, part 2), which was not in `try/editor` yet: **joining this joins that.** The plan the owner said yes to, with the exact words for the AI: [plan.md](plan.md) and https://claude.ai/artifact/7DXSGYnNscZE3cyo1tX4fz

## For the owner
The Political map has a Religion button. Every country has its real religions, they change month by month, and you can found your own on that map. Its followers give you money, add to your say, take sides in votes, fight for you or call for peace.

**Not asked for, or our own pick:**
- A religion of yours slows down where 3% of a place follow it already, and each month 2 new followers come next door for every 100.
- A branch's name (Catholic, Sunni) in the story counts for the whole religion.
- The buttons for votes, wars and peace are on a country's card, and only for religions you founded.
- A colony's religions are those of the country your rockets leave from.
- Followers' money isn't taxed, and nobody gives more than somebody at British pay.
- A game that begins before 2016 uses the figures of 2016.
- North and south Nigeria are an estimate; ten tiny countries have no figures of change, so they stay still by themselves.
- When you open a country from the Religion map it stays coloured by religion, and its religions stand first on the card.
- A law on religion comes only from the story; there is no button for it.
- Several calls for peace in a war each make both sides fight one step less hard, down to the least there is.
- When the story moves people to a religion of yours in a whole country, they are everywhere in it, by who lives there.
- Said here for the first time: a religion's name has at most 60 letters and what it teaches 300; a time skip tells the AI the religions of at most three countries (yours, then one you lead, are at war in or have followers in); a general election still far off has no buttons yet, as elsewhere in the game.
- Told to the Advisor, a new religion gets the next colour in the row, gold for the first; the words don't ask for one.
- Through the Advisor any religion can take a side in a vote or call for peace; the buttons on the map are only for those you founded.
- The coordinator's pick, not the owner's: a religion that was a cult keeps the cult's speed (30% a month while it is small, less the bigger it is) until a quarter of a place follow it, where a cult stops, and grows as any other religion from there. Both numbers are on the Rules & AI page, to change or delete.
- A cult that is hidden can become one too: the religion is seen by all, the cult stays hidden.
- Not told to the owner with the numbers: a religion that was a cult follows the cult's ranks as they are now, and keeps the last ones it had when it became one if the cult is gone. Its members don't pay as followers do.
- Not told with the numbers: a country recognises it by itself on the 1st of a month. Asking works where he runs the country, its leader is his, or his say is enough; a leader who only owes him a favour doesn't do it. A ban on it ends the extra money for as long as the ban holds.
- The AI is told nothing of ranks or recognition, and the Advisor can't ask a country to recognise one yet: that needs words of its own, and the owner's yes to them.

**Asked for:** the map and its card, change over time, founding, places of worship, votes, your say, laws, money, a religion line for people and for you, followers in a war, the call for peace, colonies, every number on the Rules & AI page, and the words for the AI in a time skip.

## What changed
- `src/runtime/religions/`: the figures (`start.js`, `pew.js`, `branches.js`), how they change (`natural.js`), what is saved (`kept.js`, `world.religions`), what everything does (`religions.js`), the AI's words and its two lines (`lines.js`), colonies (`settlers.js`), and `says.js`, through which the sums that can't load the rest ask (as `doorsSay.js`).
- Days: a step in `countryDays.js`. A ban: `countrySums.js`. His say: `grip.js`. Money: `character.js`. War: `wars.js`, `hisPart.js`. Colonies: `space/age/factions.js`, `ColonyCard.jsx`. Undo and rewind: `recordChanges.js`, `rewind.js`.
- The numbers: `RELIGION` in `rules/numbers.js`; the AI's words in `rules/catalog.js`.
- Map: `regions/view.js`, `PoliticalMap/ReligionHere.jsx`. People and You: `people/Belief.jsx`.
- Skips: `skipReligionBlock` and `splitReligionLines` in `AI/gameplay.js`.

## Tests
- All the test files of `server`, `src` and `scripts`: about 16,800 pass. Failing: the 23 known; `scripts/scenarios/roboticist67.test.js` (one), which fails the same without this work; `discordInvites` (one) while the computer was busy, and passes by itself. One of `votes.test.js` failed because of this work and is mended. After that the files touched since were run again, not all of them.
- Own tests: `src/runtime/religions/religions.test.js`.
- Played: a new game of Rise to Power against a pretend AI. New Dawn founded in London; a skip of three months (500 to 596 followers, and their money in the recap); a huge push from the story (982,397 followers, a say of 3, a law in France); a side in the EU referendum; You and a politician's page. Two faults found and mended: his own religion wasn't saved, and his yearly income left out the followers' money.
- AI requests: the time skip gets the words the owner said yes to and nothing else grew (read in the captured requests; Rostra's two have none of it).

- 28 December: five limits of our own that the owner never asked for are taken out of the code and off the rules page, on the owner's word: once called to a war from each country, one side in a vote, one call for peace at a time, begun once in a place, and half and half. Each can be done as often as he likes, and each time counts; undone, one at a time (`religions.test.js`). 513 near tests pass, none fail; the full suite was not run again and it was not looked at in the built game.
- 28 December, the Advisor (the owner's yes to its exact words): it is told what a time skip is told and one instruction (`religions/advisor.js`), 499 characters in all in the United Kingdom of 2016 with no religion founded, a line more for each one founded. Each of its six kinds of line is carried out as the button would, undone, and refused with a reason (`advisor.test.js`). The instruction is on the Rules & AI page. 1,375 near tests pass, none fail; the full suite was not run and it was not looked at in the built game.
- 28 December, a cult becomes a religion (the owner: "a cult can evolve to a relgion"): a button on the cult's card, under People, Your followers. Those who follow the cult follow the religion, where they are; the cult keeps its members, ranks and rules. Nothing makes one by itself. A cult nobody follows yet begins as any other religion, in a place he names. Tested and undone (`religions.test.js`); played in the built game. The two numbers of its growth came after that and are tested as they are, changed and deleted, not played: 5,000 in London are 6,125 a month later, as the cult's would be, against 5,584 for any other religion of his. Those who follow one that was a cult still count as his in Yours, Faith and History changed on the map, as the cult's did.

![A cult becomes a religion](pictures/cult-1-make-it-a-religion.jpg)

- 28 December, ranks that pay and countries that recognise it (the owner: "think about scientology", then "Both of the below" and yes to the numbers). Only for a religion that was a cult. Of its followers 1 in 5 climbs from each of the cult's ranks to the next, and each rank gives 5 times the one below: 5,000 followers in Britain give £10,000 a month without ranks and £26,000 with three. To each country it is a cult until that country recognises it: by itself at 0.5% of its people, 1% where another religion is official, 3% in France, Germany and where the law controls religion, or when he asks with a say of 60 of 100. Its followers there then give 25% more. Until then nothing is worse than before. All six numbers are on the Rules & AI page (`r-climb`, `r-rank`, `r-known1` to `r-known3`, `r-relief`).

![Ranks that pay](pictures/cult-2-ranks-that-pay.jpg)

![A country is asked](pictures/cult-3-recognition.jpg)

## Players see
Notice `2026-12-religions` (its own theme, a floor of coloured tiles). The Advisor's part has its own small one, `2026-12-religions-advisor`, as the first had gone out with 0.0.22.

![The map](pictures/game-1-the-map.jpg)
![Founding one](pictures/game-2-found-one.jpg)
![A place](pictures/game-3-london.jpg)
![You](pictures/game-4-you.jpg)
![A politician](pictures/game-5-a-politician.jpg)
![The notice](pictures/game-6-the-notice.jpg)

## Open
- Not tried: a phone and a shared game.
- A vote keeps its last 60 pushes, from anybody, as before religions. More than 60 in one vote push the earliest out. The orders of all his wars together are kept the same way, the last 60.
- While a call for peace holds, nothing on the war's card says so: it still shows as many soldiers sent as before, though both sides fight with half.
- With a country open, the others show their own Political colours, as with every button there. Beside the key of religions a blue country can look Christian.
- An Action that names a number of followers can't move exactly that many: the line the AI writes knows only small, medium, large and huge.

## Checked by Claude F, 28 December 2026
Joined with the clearer map on `df1793704` and played in the built game, 1400x850, with a pretend AI, in a game of August 2021 with a war (France into Spain) and a city on Mars put into it for this:
- **A war:** 128,505 followers in France called to Spain's side stood in it the next month, on the card and in what the AI was told. The call for peace halved what both sides fight with. The buttons go once they are used. The turn undone gave back the money, the followers and the war.
- **A colony:** its card says "Religion: Christianity 39%", the most followed in the United States, where its rockets leave from.
- **The Rules & AI page:** all 36 numbers are there. Changed, a part of one ("0.25"), deleted, 0 and one that can't be: right, and saved with the scenario. In code each was tried deleted, at 0, at a half and at its most, through three months: nothing breaks.
- **Skips** of 120 days cut in three ways: the same followers. Without a religion the money comes out the same as before.
- **Mended:** the list of recent changes said "How many follow a religion changed" for followers called to a war and for a law. The test of Undo looked at the wrong thing and could not fail; it does its work now, and Undo was right.
- 7,180 near tests: the 23 known failures alone. The full suite was not run.

![In a war](pictures/check-1-in-a-war.jpg)
![A colony](pictures/check-2-a-colony.jpg)
![The numbers](pictures/check-3-the-numbers.jpg)
