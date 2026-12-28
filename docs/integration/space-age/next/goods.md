# Seven goods for late in space

The owner's yes to all seven: 28 December 2026. On branch `claude/project-thread-sr32pp`, on top of `91f027318`. Not joined.

## What wasn't asked for, first

- **No secret rules, limits or checks.** There is no most of anything: hold, make, sow, buy and sell as much as you have.
- Choices made while building, all to be seen in the game:
  - Relics lie only on bare, frozen or lava worlds, since a green world says nobody ever built anything there.
  - Crystals need works beside the black hole, for money, and your people in its region of the galaxy.
  - A relic on show in a home is only to be seen. It moves no sum.
  - Relics that are sold count as earnings, so income tax is taken, as with the other things sold up there.

## What each does

| Good | Where it comes from | What it does | Where it is in the game |
| --- | --- | --- | --- |
| Living seeds | Worlds you made green, on the 1st of each month | Days of greening work at once on the next | The overview, and the world's own card |
| Black hole crystals | Works beside a black hole | Days of research at once, in all that is under way | The black hole's card, then Research |
| Star charts | Bought, each dearer than the last | Each leads to the next world with relics, further out | The overview |
| Alien relics | Dug up by your people on such a world | Sold to whoever bids that month, or shown in a home of yours | The overview, the world's card, You, Things, Properties |
| Colony luxuries | Each world makes one of its own | Great cities have those of your other worlds, and more people move there | The card of a colony |
| Feast food | Made from spare food | A faction likes you better at once | The overview, then the faction's card |
| Starlight fuel | Made from spare fuel | A country takes some each month, pays, and needs you more | The overview |

## The numbers

All 23 are on the scenario's Rules & AI page: Simulation Rules, Built into the game, "Rare goods in space". Each can be changed or deleted
(`src/runtime/rules/numbers.js` `SPACE_GOODS`). Two shapes are in code and only said there in words: a relic is worth from half to twice the usual, and most are
nearer the half.

## The AI

Outside the space chat it is sent nothing new. The line on space and the character sheet were compared, word for word, for the same four months with and without the goods: the same.
**The galaxy Advisor** (the chat for what is his in space) can give orders for these goods. The owner's yes to the words: 28 December 2026, 16:33. They are in
`src/runtime/space/age/goodsTold.js`, and the orders are done in `orders.js`, each by the very function its button calls. The Advisor of life on Earth, skips and
scenes get none of it. Nothing else the galaxy Advisor is told is said shorter for them. At most 430 characters are sent of what he has; the rest is counted.

Two relics of the same name are the same to him: the one with the best bid is sold.

**1. Added to its rules**, after its other orders, in that chat (from the start: a chart can always be bought) (607 characters):

```
[SPACE] sow | world: <name> | loads: <n>
[SPACE] crystals | do: build works or use | where: <black hole> | loads: <n>
[SPACE] chart
[SPACE] relic | name: <relic> | do: sell, show or put away | to: <country that bids, or a home of his>
[SPACE] make | what: feast food or starlight fuel | loads: <n>
[SPACE] feast | to: <faction>
[SPACE] fuel | to: <country> | do: begin or stop
Rare goods: living seeds turn a world green sooner, black hole crystals speed up his research, a star chart leads to a world with relics, feast food makes a faction like him better, and countries pay for starlight fuel each month.
```

**2. Added to its count of what he has**, with only the parts that are so (an example, 413 characters; names and numbers are the game's own):

```
Rare goods: living seeds 80 loads, black hole crystals 14 loads, feast food 2 loads, starlight fuel 3 loads. He can make 6 loads of feast food and 4 loads of starlight fuel. Crystal works: Sagittarius A*; could be built at Cygnus X-1 for £50bn. Next star chart £15bn. Relics: A mask, of black glass, best bid £6.2bn from a museum in France; A toy, of grey clay, on show in his house. Buying starlight fuel: Japan.
```

Luxuries need no order: they go where they are wanted by themselves.

## Checked

- All space tests pass, 16 of them new (`wares.test.js`, `relics.test.js`, `goodsTold.test.js`).
- Skips cut up and Undo: the four scripts in `scripts/space-age/check/` now use the goods as well. About 270 random plays, no fault.
- Played in the game in Chromium: each good used, seeds taken back, and four months skipped with the stand-in AI (seeds came in on the 1st, and a relic was dug up).
- Joined and checked by Claude G on the superweapons and gliding ships: the interface catalogue only gains its new lines; no chart leads to a destroyed world; no country pays for fuel it is not sent.
- The galaxy Advisor: all seven orders come to what their buttons do, and Undo is exact (`goodsTold.test.js`). Pressed in the game with a stand-in AI, ten orders in
  one message. The words sent are the approved ones, letter for letter. Not tried on a real AI.
- `src/runtime/rules/rules.test.js` test 1 (the list of what the AI is told) fails, and failed on `91f027318` before this work. It can't pass yet: a full run of `build.mjs`
  also takes the "always on" mark off three rules in the box for scenes, because of an earlier change in `scripts/rules/fixed.mjs`. So only the rows for the new words
  were put in `catalog.js`, and those three were left as they are.
- The whole suite, on the join before the Advisor's orders: 16,822 pass, 25 fail, all of them known before. After them: everything near.
- Not played: a new game all the way there. The test game (2034) was given its seeds, crystals and relics by hand, so how long they take to earn is only worked out by script.

## For the update notice (Claude G)

- Worlds you've made green now give living seeds. Sow them on the next one and it turns green sooner.
- Build works beside a black hole and grow crystals that speed up your research.
- Buy star charts to far worlds where somebody lived long ago. Dig up what they left, sell it to whoever bids, or show it at home.
- Every world makes a luxury of its own, and your great cities want them all.
- Tell your space Advisor what to do with any of them.
- Turn spare food into feasts for people who want something of their own, and spare fuel into starlight fuel for countries.

## Pictures

![Seeds, before and after](goods-1-living-seeds.webp)
![A black hole with crystal works](goods-2-black-hole-crystals.webp)
![Crystals, relics, digging, luxuries, feast food, fuel](goods-3-the-other-goods.webp)
![A relic in a home](goods-4-relic-in-a-home.webp)
![The space Advisor carrying out ten orders](goods-5-space-advisor.webp)
