# The Net: a country up close, and breaking in (N3, job 133)

**26 December 2026 · thread "Build breaking into countries" · `claude/project-thread-gd8lma`.** Built on `net/step-1` `2353049b7`, with N4's `net/servers` `b06c09e9e` in it for the press, its Undo and the first card.

## For the owner
Press a country on the Net and the map goes to it. Its card opens at the right: how well it is guarded, how much it has noticed, and its six systems. Each says how many days it takes and what it adds to Notice, with a button to break in, and one button takes all six. On the map a gold line runs to each system as the days pass, and when it is done the land turns gold.

You can't use what you take yet. Control, siphon, chaos and being caught are the next step.

![The design, Spain taken in the game, France before, and France a day later](country-design-and-game.webp)

## What changed
- `Game/Net/NetCard.jsx`: the card at the right, his network or the country he pressed. `CountryPart.jsx` is the country; `countrySaid.js` (pure) works out what it says from `runtime/net/program.js`, with no sums of the rules in it. `country.css`.
- `PoliticalMap/PoliticalMap.jsx`: the country he has open on the Net, apart from the one he has open on Political; `onPlace(then)`, a town he presses for something of his.
- `PoliticalMap/netLayer.js`: the six systems at `netPlaces(...).sites`, their wires, and the gold line. `ringAt`: a small country is pressed by its ring.
- `PoliticalMap/netPlaces.js`: `townPressed`, `setApart`, `wireOf`, `partOf`. `flatMap.js`: `show({ into, towns })`.

## Chosen where the plan is silent
- **Its defences in words** are the four steps the game has already for an intelligence service: weak, ordinary, strong (the game's "capable"), formidable.
- **The marks are about half the design's size,** as the owner wants small icons. In a very small or narrow country they are moved apart so that none stands on another.
- **Some of the six are his already:** the button says "Take the other three".
- **The gold line** goes from the country's first city to the system, as far as the days that have passed.
- **A town he presses** is the most important one within 14 pixels, else the nearest of that country's. From far off that can be the next city: Edinburgh gave Glasgow. "Another town" is on N4's card.
- **The cross, Escape and Whole world** close the country. Going to another map and back leaves it open and the map where it was.

## Tests
- New: `countrySaid.test.js`, 6; `netMap.test.js`, 4 more. With `runtime/net`, `Game/PoliticalMap`, `noGradients` and `recordChanges`: 137 pass, 0 fail. `i18nCatalog` fails on 29 strings, all of them N4's, which are not in the list of words yet.
- In the built game, on a pretend AI: a data centre built at a town pressed on the map, JAX put on the Net, all six systems of Spain begun, a skip of a day (a third of the way), a skip of three (all his, and gold). One line was changed after that build and tried in the development server only: a panel that opens moves the open country out from under it.
- In the running game: Undo takes a press back, Notice with it; Political and back gives the same view; Chile, San Marino, the United States, the Maldives and Luxembourg opened. France, beside a Spain that is all his, took two days and not three.
- **The AI:** nothing here sends anything. None of the six requests of those two skips had a word of the Net in it.

## Players see
The card, the six marks and the gold line. **No update notice yet:** the plan keeps it for N9.

## Open
- **Being caught:** Notice can reach 100 by breaking in alone, with a weak network. The record then catches him, and the map says so, but the card has no answer to give until N7. Steps 2 and 3 are best joined together, or N7 first.
- After "Take all six" the line above Undo is long, a sentence for each system. N4 has been asked to shorten it.
- Not checked: a phone (a PC game), a machine with a graphics card, the full suite.
