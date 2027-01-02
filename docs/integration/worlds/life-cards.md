# The cards of a life without AI

Fifty small events with choices, and a few that follow from them, for a game played with "Play without AI" on (`play-without-ai.md`). No AI writes, picks or reads them. They are part of "Event cards" in the game's setup, and none come in a shared game.

## Where it is
- `src/runtime/lifeCards/texts.js`: every word. `cards.js`: when each fits, and what each choice brings. A new card is a row in both.
- `life.js`: what a card may ask of his life, read from the records alone. `effects.js`: what a choice does.
- `deal.js`: which card comes on which day (`landLifeCards`), his choice (`chooseLifeCard`), and the cards for the screen (`lifeCardsShown`). `kept.js`: `world.lifeCards` as a save has it.
- `src/Game/GameUI/lifeCards/LifeCardsHost.jsx` shows them, with the look of the other event cards.

## The rules
- At least 7 days between two cards; after that one day in four brings one, one in two while he has had fewer than two. None again within 365 days. What he did himself comes three times as often as the rest.
- A lot drawn from the game and the day decides, so a month skipped at once brings what thirty single days do.
- A card waits 14 days from the end of the skip that brought it (45 where it has a day of its own or follows from another), five at once at most: the newest. Then it goes, and nothing is lost.
- Gains are the game's own figures (`yourStats.js`): 2 for a small thing, 1 for a choice that fits a life, a favour owed, somebody met. £300 is the most he can keep.
- Love is for adults alone: everybody on such a card, and he himself, by `ageSaid` (`sceneGate.js`). Somebody whose age no record says gets none.
- A choice is a change of his own in the history, and Undo takes it back whole: the card waits again.

## Tests
`node --test src/runtime/lifeCards/lifeCards.test.js`: every card and every choice, the pace, the ages, Undo.
