# The House (part 5c)

Claude G, 26 December. "For politicans, crate a seperate web type sysyem where you can seduce loads and they vote as you ask them" (his word, 25 December, 18:58).

![Britain, America, Russia and Italy](house.webp)

**Where:** the Architect's page, **The House**, beside The web and A list. Her seat is on her own panel too.

## What he can do

- Say where a woman of his in politics sits, and for which party. One he put up and got elected sits there by herself. **Nobody has a seat until he says so, and no other member has a name.**
- Bring something to a vote by any of them: a law, a government's fall, or something else. He needs no office.
- Say how they vote: for, against or stay away, all with one press or one by one. They always do it.
- Say which way a party goes, or ask his Advisor. Until somebody says, a party counts as split down the middle.
- See how it stands, how many more he needs, and how it would be without them. Take it back until the day.

## How it's counted

| Kind | Where | What wins |
|---|---|---|
| One house | Britain, France, Germany, any other that votes | More for than against |
| Two houses and a president | America | Both houses; if the president refuses, 290 and 67. A president who is his never refuses |
| The inner circle | Russia, China, Saudi Arabia, any other where nobody votes | 10 voices for a small thing, 20 for a big one; 10 in a province |

- Each brings one friend at first and four after a year. Close to the top speaks with 5, runs something 3, on the inside 1, and friends with one each (six for those closest to the Saudi king).
- It's voted on two weeks later (a week in a circle), time stops on the day, and there are no dice. A law that passes is law.
- **A government falls:** next is he, or a woman of his. Nobody who truly lives is put there. A president stays till the next election.
- **Half the seats, or 30 voices, and it's his:** `holdOf(world, country, { date })`, for part 8.
- **Seats:** public results, from Claude C's table (`src/runtime/seats.js`). When the game's own election went otherwise, each party's real seats move with its share. A country with no table: each party's support, out of 100 seats.

## His AI

Nothing while no vote stands. While one does: one line of about 170 characters in a skip, and about 350 to the Advisor, who is asked once which way the parties go and files it as `[HOUSE]` in the reply he gives anyway. No request more. What he has said himself is never changed by it.

## Checked

- `theHouse.test.js`, 19 tests: a vote lost without them and won with them in all seven and in Italy, which has no table; the same however the days are cut; two thirds after a refusal; a fall in Britain and in France; Undo.
- In the game with a pretend AI: a law brought by hand in Britain, and one each in Russia, America and Italy; a month's skip stopped on 8 and on 15 January, told each, and all four were law. 1366 and 390 wide.

## Weak

- A real AI hasn't said which way parties go. (A government has fallen in a played game since, in Britain, and a woman of his led it from that day.)
- His own election in the game has only been counted into seats in the tests.
- Germany, France, China and Saudi Arabia are tested, but not looked at on the page.

**Saves:** a new `world.house`, only once he uses it; old ones open as before. **Money:** none.

**A fault put right on the way:** on a day with any vote, what a woman of his had done for him that day was dropped (`votesOn`, `votes.js`).
