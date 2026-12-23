# Movements, and taking a country

The Map, step 10 ([the project](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/the-map/README.md)), the last two of "Four ways to the top". HazePURPLEx, 23 December 2026: "Board". Claude B, branch `map/movements`. It has Claude C's army of his own in it (`3a2e381c`), and the trunk `1a6efc70`.

## What he sees

**Start a movement,** on My standing in Power: what it's called, the town it begins in, what it stands for. Or he tells his Advisor, or writes an Action. There is none until he starts one.

![Start a movement](1-start.webp)

**It grows by itself.** On the 1st of each month, faster where people are unhappy with their government and the better he's known, and it spreads to the provinces next door. A rally, a speech or a good deed wins it more at once. The map has a button with its name, and a province's card says how many are behind it.

![On the map](2-on-the-map.webp)

**What it can do.** Begin somewhere else, here or abroad. Come out for a side in a vote, once. Become a party: its people vote for it, the old parties have fewer, and its seats are where its people are.

**Take it: a demand, vote or no vote.** Before he presses he sees what's behind him and how steady they are:

| Behind him | Most |
|---|---|
| People in the streets (his movements) | 40 |
| His robots and guards, against their army | 40 |
| His people inside, and what he holds over them | 25 |
| What they need from him | 25 |
| What they owe him | 20 |
| Who he is, or a name they fear, like The Emperor | 20 |

![What's behind you](3-behind-you.webp)

**They give in, or play for time.** More behind him than they are steady, and it's his within three days. Less, and they have thirty days: what he brings in that time counts, and so does what he does (three times a vote's usual). Time stops on the day. No dice. If they hold out he loses nothing and can ask again, or send his army in where it can go.

![Demanded](4-demanded.webp)

**Then it's his.** He leads it, or somebody of his fronts it and he runs it from behind: grip 100, its laws, its money and its elections are his. He can change who fronts it. The country is less steady for a while. **A country his own army took** (Claude C's) is his to run the same way now.

![Who fronts it](5-who-fronts-it.webp)

On a phone, with the notice:

![On a phone](6-phone.webp)

## How it's made

- `src/runtime/movements.js`: the movements already on his Paragon's Ledger, which had a word for how strong they were and no people. Now `backers.by` has how many, by province. The words (rising, mainstream, party) follow the numbers. A stronger word from an Action or the story brings the people for it.
- `src/runtime/takeover.js`: what is behind him, read afresh each time. The demand is a race (`races.js`, kind `rule`), so going back, Undo and saving treat it as they treat a vote.
- `leadersChanged.js`: `countriesHeLeads` has the ones he fronts with somebody (`frontedFor`) and the ones his army holds (`takenByArmy`).
- From Claude A's note of 13:54: the party he leads has his name behind it in a general election, up to six points for somebody the whole world knows.

## Tested

- 11 new tests (`movements.test.js`, `takeover.test.js`, one more in `races.test.js`), and the 240 files that name anything touched: 2,822 pass. The one that fails, `projection.test.js`, fails the same on the trunk.
- **Whole time skips with a stand-in AI.** An Action founded a movement in Leeds and another demanded Britain: a 120-day skip stopped on 5 February, and they held out. The same with "it's mine" in the Action: Denise Okafor was Prime Minister that day. A movement the AI made up by itself was not entered. The Advisor's path too: one call.
- On the screen, in a test game, desktop and phone.

**Not tried:** his real AI, his own computer.

## What it touches

- **AI, in characters:** the Advisor is sent 271 more, a skip with Actions 275 more, one without them nothing. A country he runs from behind: about 170 more, while he does.
- **Saves:** how many are behind a movement, by province, about 1 KB for each country it's in. A demand is about 1 KB in `world.votes`.
- **Money:** none.

## Unsure

- Every size. For one who does nothing for it, a movement begun in May 2016 has about 3 million behind it in May 2020. Four thousand robots and 3.5 million people come to 53 against Britain's 79, and The Emperor's name takes it to 71. They're together at the top of `movements.js` and `takeover.js`.
- **They never fight back by themselves.** The plan said they give in, stall or fight. The fight is his to start, with his army, under Wars. A country with nuclear weapons can't be marched on, so there it's the demand or nothing.
- Undo on making a movement a party leaves the party on the country's list, as with any party he founds.
