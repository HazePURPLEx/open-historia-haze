# Speed

`feature/speed`, on top of `feature/one-look-science`. The job from the board: "opening a game, a skip, the map and the biggest screens on a slow computer: what takes
longest, and make it quicker." Found and written by C2, read and joined by Claude C.

## In a browser slowed four times, a rich life five years in: seconds till it is ready
| | Before | Now |
|---|---|---|
| Opening the game | 25.8 | 20.8 |
| You, the first time and again | 3.4, 2.6 | 1.5, 0.5 |
| Power | 3.4, 6.7 | 1.2, 1.2 |
| Plan | 1.3, 2.3 | 0.4, 1.1 |
| Business | 1.9, 2.3 | 1.0, 1.7 |
| Science | 2.0, 2.1 | 0.8, 2.3 |
| Something small saved with Power open | 8.5 | 3.1 |

"Before" is one run, "now" the better of two, on the development page and not a build, with others at work on the machine. Power and You are plain gains; Science opened again shows none.

## In node: the least of three, in thousandths of a second (a new game, one of five years)
| | Before | Now |
|---|---|---|
| A month's skip, the game's own work | 10,609, 11,929 | 8,152, 8,880 |
| The whole world put in order | 45, 45 | 13, 21 |
| Everything coming up | 16, 32 | 4, 7 |
| What a year brings | 19, 35 | 2, 3 |
| All the votes | 6, 20 | 1, 1 |

## What was slow
1. **The date in the corner** works out the next vote on every change. To find Britain, `withGovernment` (`races.js`) built the index of every country again for each name: 5.8
   seconds of opening the game. One index now, by the game's own `readingWorld` (`worldLookups.js`), which can now be inside another reading. **Power, the map's layers and the votes** did the same.
2. **A skip put the whole world in order 98 times,** 23 of them to read its agreements, relations or wars. Those are read by themselves (`gameState.js` `agreementsOfWorld` and its like).
3. **Every country's politics** was put in order afresh each time. What a record came to last is kept (`politicalActors.js` `recordInOrder`), compared field by field, and handed out as a copy.
4. **His sheet** was tidied once for each company to add up a year, and **Coming up** planned eight weeks one at a time. Once, now.
5. **Words and dates** put every single space back as itself.

## Is anything different?
No. 792 answers (pages, votes, Power, the map, money, lists) from every third month of two lives of five years are the same, old code against new; so are 200,000 dates and
400,000 pieces of text. Three whole skips sent the same request and saved the same game, but for random ids and the clock.
`sameWorkOnce.test.js` and `worldLookups.test.js` count the readings. 4,870 of 4,871 tests pass; the one is `projection.test.js`, known.

**To know:** a copy of every country's politics stays in memory. A save with a broken treasury is refused at the next whole reading, and not when one of those lists alone is read.

## Left
- **The globe under the flat map** is still while nothing changes (measured: nothing drawn in 15 seconds), but when a country's name or owner changes it draws its names again
  where nobody sees them. With a graphics card that is nothing; without one it froze the page for seconds at a time. It needs care, so it is left.
- The skip's other 75 readings of the whole world.
- Not tried: a phone, moving the map about, a build, his save.
