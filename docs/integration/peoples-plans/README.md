# People with plans of their own

**2 January 2027 · thread "Give people plans of their own" · `claude/project-thread-puq6gv`.** Built on `try/editor` `0df7aec0`.

## For the owner
Friends, people who can't stand you and two new families want things of their own, and go after them whether you look or not. You hear of it on cards with choices, and everything is under People, in "Plans". You can make plans of your own there, and ask friends to work on your ship. It runs by the game itself, in any scenario where one plays a person, on Earth and in space.

**The owner said yes, with all 13 rules, on 2 January 2027, 18:20** (after seeing the lines below word for word).

**Tells the AI:** no new instruction and no new sentence of ours. What happens lands in records the AI already reads (see "The AI").
**Blocks or limits:** the thirteen lines below, and who can't have a plan: anybody under 18 or of unknown age, real politicians, and people you haven't met.

### The thirteen lines, word for word
On the rules page under "What people are up to". Each can be changed or taken out.

1. Somebody who doesn't like you can have a plan against you: to talk you down, to get at your money, to win over a friend of yours or to hire away your crew. Deleted, nobody does.
2. {2} families of the game's own come into your life, the first after about a month. They can become friends or rivals.
3. Each week somebody begins a plan of their own in {30} of 100 cases.
4. Other people have at most {3} plans under way that concern you.
5. A plan of theirs has four steps, and each takes {3} weeks.
6. At each step of a plan against you, you hear of it in {30} of 100 cases.
7. Each friend who is Loyal or Suspicious, up to two, adds {20} to that.
8. A plan that gets at your money takes {5}% of what you have, and never more than a million.
9. You can have {2} plans of your own under way at once.
10. A plan of yours takes {6} weeks, one less for each friend who helps, and never under two.
11. There are at least {10} days between two cards about people's plans, unless one says how something ended or what you have found out.
12. What you did to somebody is forgotten little by little, over {5} years.
13. What you do about trouble aboard moves what one of your crew thinks of you by up to {20} of 100.

## Done without being asked
- Sums on cards never go above a million (a friend's shop: 150,000), however rich the player is.
- The two families come by themselves, also into running games, from 1950 on.
- A plan against you can really cost you something: 5% of your money, a friend who cools, one of your crew.
- A friend aboard asks half the pay of anybody else.
- Chances are shown beforehand, with what makes them.
- Two people aboard who don't get on can quarrel; a friend who would do anything for you may do you a good turn unasked.

## How it works
- `src/runtime/schemes/`: `minds.js` (who can have a plan, what somebody feels: where they stand plus what they remember), `deal.js` (the weeks; one long skip and many single days give the same result), `cards.js` and `texts.js` (every card and its words), `aboard.js` (friends in the crew), `kept.js` (`world.schemes`, reading it and undoing it).
- What people are like comes from the one trait system; money, standing, crew, deeds and your own numbers are the ones the game already has.
- A friend for whom the story has already written something to want keeps to that, and gets no plan from the game.
- It runs in live time (`runtime/live`) and in skips (`AI/gameplay.js`), under the "Event cards" setting. In live time a new card stops the clock at the end of the stretch being worked out, as the cards of daily life do: on Fast that can be weeks after the day on the card.
- Undo takes back exactly the rows a choice touched (`recordChanges.js`, `rewind.js`).

## The AI
No prompt, field or reply format was changed. The AI reads the same lines about the player's people as before, and these records now also move by themselves: the head of each family is a person in People (so up to two more rows), where somebody stands, what somebody owes, and deeds such as "Opened a bakery".

## The trial
`node scripts/people-plans/build.mjs <folder>` builds a page with the real rules and the real People page, and a small clock in place of the game.

## Where it meets others
- "Let your children carry on": nothing here is carried over to an heir yet; the plans stay in the world, and the same families go on.
- "Board and capture enemy ships": both read the crew rows; a friend is an ordinary row with `circle` set.
- "Create a better roleplay screen": what somebody remembers of a plan is in `world.schemes.memory`, for that screen to show.

## Tests
- New: 11 tests in `src/runtime/schemes/schemes.test.js`.
- The whole suite, in two halves, before the last small mends; after them the tests of what they touched. Every file that failed was run again on `try/editor` `0df7aec0` by itself: the same failures there, none added. Most of them are tests of faces, models and 3D, which need files this copy of the repository didn't have (`public/scene-maker`, `public/space-age`): run them in a full copy before joining.
- Played in the built game on a made-up save with a pretend AI: the page under People, three cards answered and kept, time running by itself until two new cards came, the update notice wide and narrow.
- Two skips of 45 days with a pretend AI, "Event cards" on, before and after this work (`NE_VARIANT=on NE_DAYS=45 scripts/demo/nativeEvents.sh`): one call each, the first the same to the letter, the second 315 characters longer after a family had moved in.
- Joined with `try/editor` `0ad96a1c` on this branch; the tests of what it touches: 487 pass, 2 fail, both also on `try/editor` ("no secret rules", "only the four").
- Found in `circle.js`, not touched: somebody at the stage "known" is told to the AI as "to him: undefined" (`STAGE_TOLD` has no words for it). The heads of the families are at "met", which has them.
- Friends aboard were tried in tests and on the trial page, not in the built game.

## Players see
Update notice `2027-01-people-with-plans`. Pictures: `/mnt/project-files/peoples-plans/` in the project.

## Open
- No 3D scene, voice or portrait of the families; they use the faces People already gives.
- Somebody killed or removed from People loses their plan; nobody mourns yet.
