# Movements, and taking a country

The Map, step 10 ([the project](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/the-map/README.md)), the last two of "Four ways to the top". HazePURPLEx, 23 December 2026: "Board". Claude B, branch `map/arrest`, with the trunk `c46164c9` in it.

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

**How they answer.** No dice: it's what's behind him against what it takes, which is how steady they are and a third more. Nobody hands a country over for the asking ("peole shoudnt be a roll over", 23 December, 15:38).

| Behind him | They |
|---|---|
| What it takes | give in within three days, whenever he gets there |
| Less than a quarter of it | laugh, and do nothing |
| In between, with a threat they fear | play for time and leave him alone |
| In between, with one that only worries them | think twice, and hit back a week later |
| In between, without one | hit back |

They have thirty days, and time stops on the last. What he does in that time counts as it does in any vote, and it moves them too: somebody they laughed at, who talks half the country round, is laughed at no more. If they hold out he can ask again.

![Demanded](4-demanded.webp)

**They hit back** ("yes they should fight back but threats should amtter, try to make it seem realistic", 23 December, 14:58). On the 5th, 13th and 21st day, at whatever counts most first, each thing once: soldiers seize 15% of his robots, police break up his marches and 15% stay at home, his biggest contract is torn up, they stop paying a loan, his guards and the people he has inside are shut out while it lasts. Where nobody can vote them out it's a quarter. Time stops the first time, when they come for him, and on the day they give in. The robots come back if he takes the country or calls it off.

![They hit back](7-they-hit-back.webp)

**They come for him** ("they can try to arrest but ovb you have a lawyner", 15:37), once they have gone for something of his. His lawyer has him out on bail: a day with one of his own people he has picked, three with an ordinary one, and half that with a big crowd outside. Where nobody can vote them out, five or fourteen. More people join his movement for it, and the government is liked a little less. Abroad, there's a warrant, and it waits for him. They don't arrest a man who leads a country, or a name they can't put a face to. An Action that gets him out gets him out.

**Or else.** He can say what follows if they refuse, of what he has something for: a strike, his robots and guards moving in, cutting off what he supplies, calling in what they owe. It counts for half of what it rests on, times his word. While they fear it they don't touch him, and it takes a lot: about 4,400 robots for Britain, or fewer once they've seen him keep his word. **He can do it,** while the demand stands or within thirty days of a refusal: the country is less steady for it, but then nothing holds them off. Done once, his next threat counts for more. Let go, or called off, they take the next one for a bluff.

![Refused](8-refused.webp)

A demand in a name nobody knows is his (The Emperor) leads them to the crowds and the robots, and to nothing else of his; nor does it say to them what they owe him or need from him. If he wins with nobody in front, The Emperor leads it, and it's his. His word as The Emperor is The Emperor's.

**Then it's his.** He leads it, or somebody of his fronts it and he runs it from behind: grip 100, its laws, its money and its elections are his. He can change who fronts it. The country is less steady for a while. **A country his own army took** (Claude C's) is his to run the same way now.

![Who fronts it](5-who-fronts-it.webp)

On a phone, with the notice:

![On a phone](6-phone.webp)

## How it's made

- `src/runtime/movements.js`: the movements already on his Paragon's Ledger, which had a word for how strong they were and no people. Now `backers.by` has how many, by province. The words (rising, mainstream, party) follow the numbers. A stronger word from an Action or the story brings the people for it.
- `src/runtime/takeover.js`: what is behind him, read afresh each time. The demand is a race (`races.js`, kind `rule`), so going back, Undo and saving treat it as they treat a vote.
- `src/runtime/standoff.js`: what they do to him and what he does to them, a day at a time in the one loop (`countryDays.js`), so the same time cut into other skips comes to the same. What was done is on the demand itself (`race.hits`, `threat`, `done`, `off`).
- `leadersChanged.js`: `countriesHeLeads` has the ones he fronts with somebody (`frontedFor`) and the ones his army holds (`takenByArmy`).
- From Claude A's note of 13:54: the party he leads has his name behind it in a general election, up to six points for somebody the whole world knows.

## Tested

- 34 new tests (`movements.test.js`, `takeover.test.js`, `standoff.test.js`, one more in `races.test.js`), and the 245 files that name anything touched: 2,897 pass. The one that fails, `projection.test.js`, fails the same on the trunk.
- **Whole time skips with a stand-in AI.** An Action founded a movement in Leeds and another demanded Britain: a 120-day skip stopped on 5 February, and they held out. The same with "it's mine" in the Action: Denise Okafor was Prime Minister that day. A movement the AI made up by itself was not entered. The Advisor's path too: one call. **And fighting back:** a 120-day skip stopped on 11 January when the police broke up the marches, the next on the 19th when they arrested him; an Action walked him out that day; the next stopped on the last day, and they held out.
- On the screen, in a test game, desktop and phone.

**Not tried:** his real AI, his own computer.

## What it touches

- **AI, in characters:** the Advisor is sent 380 more, a skip with Actions 467 more, one without them nothing. While a demand stands, up to about 550 for it, and about 230 while he's held. A country he runs from behind: about 170 more, while he does.
- **Saves:** how many are behind a movement, by province, about 1 KB for each country it's in. A demand is about 1 KB in `world.votes`.
- **Money:** none.

## Unsure

- Every size. For one who does nothing for it, a movement begun in May 2016 has about 3 million behind it in May 2020. They're together at the top of `movements.js`, `takeover.js` and `standoff.js`.
- A country with nuclear weapons can't be marched on by a press. There, "my robots move in" puts them on its streets: no war, and it's less steady for it. Elsewhere it's his army's war, under Wars.
- With 4,000 robots, 3.5 million people and nothing else, Britain holds out whatever he threatens: 61 against 103. A country half as steady gives in.
- Anybody of his can be picked as his lawyer. The game doesn't check that they are one.
- There is no trial. He's out on bail and the story takes it from there.
- Undo on making a movement a party leaves the party on the country's list, as with any party he founds.

## What B2 found, and what was done

She played it against itself twice, 242 ways of cutting the same time among them. She broke it in 14 ways, and then broke the mending in eight more. All but one are put right, with a test for each kind. The ones that mattered most:

- Calling off a demand with a threat in it locked that country for good.
- Winning as The Emperor named him in the news. So did a slip in the name.
- An Action that took him abroad, and an arrest at home told in the same skip. The turn now tells what the record has.
- A movement of about two million grew back overnight after the police broke it up.
- **An army of his own never set off if no war was on anywhere.** That was in the trunk before this.
- A torn-up contract with a last day went on counting. Seized robots were lost if he renamed or sold the rest.
- Time didn't stop on the day they gave in, nor when he came home to a warrant.
- What his army holds of a country now counts: half of it taken, and it's half as steady. Before, Ireland "held out" with Dublin gone.
- The AI was never told that a demand can be made in another name of his (`as:`, 50 characters).

**Not put right:** a loan they stop in the middle of a skip is still paid to that skip's end, because the money is counted before the days are run. It's in his favour, by a few days.

**Left for him to say:** with nothing at all behind him, ten "huge" things in one chat still win Britain in three days. There's no limit on how much one chat can do, and none was put in without asking him.
