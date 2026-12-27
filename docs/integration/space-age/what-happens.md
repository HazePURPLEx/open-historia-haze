# The space age: what happens, and the story's one line of it

**2026-12-27 · helper One · `claude/project-thread-dikidj` · board job 152 (job 13 of `jobs.md`).** Built on `space/age` `1cda8ee33`.

## For the owner
As soon as anybody lives in a base of yours there is something to read from it every month: the first football match on the Moon, a book in the shops, a sea with a boat on it. Now and then something comes to you to decide: a name for the first sea on a world, who runs a town, which of two finds is dug first. After a skip the biggest thing in space comes first, with a picture of it, and pressing that takes you there. Your colonies and ships post on Rostra. The story and your Advisor are told in one line what you have up there and what really happened to it.

![The picture after a skip, what you decide, and Rostra](what-happens.webp)
![The notice's page](notice-news.webp)

## What the AI is sent
The line is the only thing in the space age the AI is told, and only once he has something up there. It is never longer than the 457 characters of `told.txt`; parts are left out until it fits. Measured on the mock AI, the same saved game with the line and without:

| | Without | With | More |
|---|---|---|---|
| The skip's own request | 86,528 | 86,959 | 431 characters |
| The two Rostra requests after it | 16,861 and 17,421 | 16,861 and 17,421 | 0 |
| A message to his Advisor | | | 430 characters |

(The Advisor's two requests differed by the earlier chat in them as well, 96 characters; a line by line comparison shows the space line as the only other difference.)

The line in that skip, 429 characters:

> [In space, kept by the game] He has 3 bases and colonies (Ares on Mars, 49,990 people; Tranquility on the Moon, 640 people; Moon Base on the Moon, 16 people), 2 fleets. In these days: Mars has its first rain, and its first sea (1 April); Ares is a city now, with 50,110 people (3 April). Countries that need it: Japan (power). What is built, moved or found up there is the game's to say: tell it as it stands and never change it.

With one base on the Moon it is 168 characters.

- **A skip's story is written before its days are worked out**, so the days are gone through on a copy first, as is done for his research. The story then has what will really come about, on its day.
- **Never in it:** the space tree, the Vault, how far the countries are, what waits for him, the small news of a month.
- **Different from `told.txt`:** it leaves out where he is himself. Job 148's line about him says it already.

## What changed
- **`src/runtime/space/age/news.js`, `newsRows.js`** (new): one line a month, on the 14th, from each of his places in turn; about 100 of them. Each is told only where it is true: by the world, how many live there, what stands there, and whether it rains yet. None comes twice before all that fit have been told. A few bring £400,000.
- **`choices.js`, `waits.js`** (new): the three things to decide. They count among the two a month (`waiting.js`), three open at the most. There is no "no", and the find he leaves is dug a year later by itself.
- **`whatHappened.js`** (new): the one order of what is big. The card after a skip, its picture, the line and Rostra all use it.
- **`spaceLine.js`** (new): the line. In the skip (`gameplay.js`) and for his own Advisor (`main.jsx`).
- **`posts.js`** (new): up to two posts a skip, by the game, from the accounts of his own colonies and ships. They are marked `space`, and `spokenPosts` in `socialFeed.js` keeps them out of everything the AI is sent about Rostra.
- **Screens:** `Choices.jsx` at the top of the Space screen, a number on the map's Space button, `HappenedPicture.jsx` on the card after a skip (drawn only while it is in sight), and "Space" on that card now leads to the Space screen.
- A base alone, with no space age begun, now has its days worked out too. So countries ask such a player for room at his base, which they did not before.

## Tests
- `happens.test.js`, 11 tests: two years with a Moon base and nothing pressed, one skip against many, news only where it is true, the three decisions, two a month, the line and its length with very long names, Rostra.
- Played over two years on a copy of the test game with one Moon base: something to read in all 24 months. Ten years in one skip take 0.16 seconds.
- The tests near it: 684 pass, 0 fail (the space age's own, wars, people, schedule, Rostra, events, notice, gradients, strings). The full suite was not run.
- Looked at in the browser at 1366x768, the notice at 390 wide too.

## Players see
A page of the notice `2026-12-space-age`: "Life up there".

## Open
- **Every size is a first guess:** two finds about every eight months; one is worth £30m on the Moon and far more in a city, or brings a tenth more people, or puts 10% on everything under way in the space tree.
- A country that wants a hundred places is job 147's "room at your base"; there is no fourth kind of its own here.
- Writing privately to one of these accounts on Rostra asks the AI, as writing to anybody does, and sends it that account's posts.
- Not tried on a real AI.
