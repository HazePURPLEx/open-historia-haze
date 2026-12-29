# What comes next in space

The owner, 29 December 2026: "its like impossible to tell whats going on". Three changes came out of playing the first ten minutes of a new game. They saw a drawing of them and chose "Build all three" at 12:37. For the version after 0.0.30.

## What a player sees

- **The next step on the solar system's small card.** The first row of "What you need next" stands on the card itself. A press goes to where it is done. The whole list is still under More.
- **Earth at the top left.** Everywhere in space but at the Earth, the line that says where one is begins with a button to the Earth.
- **A world lists what it takes to go there.** Without a ship, the card of a world says "To come here you need" and lists what is still missing: research, a launch site, a ship, and for another star an engine that gets there. Each step has its time or its price. One button does the first that can be done now. Research under way shows how long is left, or that it waits for money, and the button moves on to the next step.

The list goes once there is a ship. In Dev mode there is none, as nothing is missing. A country that is played and phones keep the cards they had.

## Where it is

| What | Where |
| --- | --- |
| Which steps are missing, and which is to be done now | `src/runtime/space/age/toGo.js` (with its test) |
| The list and its button | `src/Game/Getting/GoSteps.jsx`, on the card by `GetInSpace.jsx` |
| The next step, in few words | `src/Game/Space/NextUp.jsx` (`brief`), `src/runtime/space/age/nextUp.js` |
| The button to the Earth, and the next step's place | `src/Game/Space/SpaceMap.jsx` |
| "Build" and "Send a fleet" wait while the list stands there | `src/Game/Space/near/nearSaid.js` (`tooSoon`) |
| How they look | `src/Game/Space/near/near.css` |

No step is a rule of its own. Each is one the game asked for already, by the same functions that buying a ship and the way there use: with the rule for ships of one's own off on the Rules & AI page, the research and the launch site leave the list as well.

## What is gone from the small card

While the list stands there, "You need a ship of your own first" and "Build a ship" do not, nor does "Build", since a base takes the same research, nor "Send a fleet" at another star, since there is no fleet yet. What a base takes is still under More, at "Live there".

## Mended after the long test games, 29 December

- **A card under a page.** A card in space that a page of the game's touches (Science, People, You and the like) is out of sight till the page is shut or moved off it (`src/Game/Space/near/useStepsAside.js`). A card beside the page stays. The phone and the events leave the cards alone.
- **"Space" while in space** brings back a card that was closed, from the bottom row and from the menu (`MapModeSelector.jsx`, `SpaceMap.jsx`).
- **Science, New on Earth:** the text beside the tree is 15.5rem wide and no longer 18.5rem, so the names have room (`earth.css`).

## Nothing to the AI

No text to the AI was added or changed.
