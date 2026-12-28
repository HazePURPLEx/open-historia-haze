# Talking to people in a colony

Walk up to somebody in a city of yours, press E and talk by typing. Branch `claude/project-thread-0klfud`, on `cecbba01c` with the walk's commits of `claude/project-thread-k1efaj` picked on top. **Not joined, and not to be joined before the owner has said yes to the words for the AI and to the pictures.** The walk is not in the game yet, so this joins with it.

## What works
- **The same person as on the phone.** `speakFaceToFace` (`src/Game/AI/gameplay.js`) is the phone's own request with other words about how they speak and where they are (`src/runtime/talk/told.js`). What is said goes into the same conversation, folded up on the phone as a call is. One request for each thing said; none for walking, looking, strangers' lines or buying.
- **Who is where** (`talk/where.js`): partner at home, or at work by day where they live there; friends in the bar of an evening; a dealer in an alley after six.
- **Strangers** (`talk/passing.js`): lines the game writes, each only where it is true (a new park, a shortage, pirates, open air or domes, the hour).
- **Dealer** (`talk/dealer.js`, `turf/sellers.js`): the black market's drugs at its prices, through `buyFrom` of the shop. The AI can write one line, `[DEAL] price: lower`; the game decides what that is worth. Undo covers it.
- **In the city** (`src/Game/Space/talk/`): `spots.js` finds room for a bar, an alley and a front door in any city (under a dome while there are domes), `bar.js` builds them, `night.js` makes evening and night, `facing.js` says whom he can talk to, `TalkPanel.jsx` is the screen, `looks.js` who is drawn how.

## Limits the owner has to know of
- The dealer comes down 5% a time, 15% at most, once a day, and stands there only from six in the evening until seven in the morning.
- Somebody he stops and talks to gets a card among his people and stands in his phone from then on.
- The dealer of a city stays the same for forty years.
- What somebody says never gives him money or things; only Buy does.

## To do when it joins
- A container in the game's own walk: `speak` = `speakFaceToFace`, `buy` = `buyHere` inside `mutateWorldState` with `withRecordChange`, `money` = `moneyWith` as in `phone.jsx`, `metHere` before the first word to a stranger or a dealer, `data-talking` on the body while the panel is open (the weapons thread reads it). `scripts/space-age/talk-test/talk.jsx` shows all of it but the AI.
- An update notice (`src/Game/GameUI/updates/notes.js`), once it is in the game.
- People he knows need finding: the nearest alley between low houses can be 300 m from the bar.
- `scripts/rules/table.mjs` has the two new files and `catalog.js` is rebuilt. Two passages of the phone (PLANS, FEELINGS) have new ids, as a word in them now depends on whether they talk or text: a scenario that changed either of those two has to change it again.

## Checked
- `node --test src/runtime/talk/talk.test.js src/Game/Space/talk/talk.test.js`: 9 pass. Strings, rules list: pass (the list was checked with `fixed.mjs` of `34f229488~1`, and the owner's file put back).
- `src/noGradients.test.js` fails here on two lines of `walk/isles/plants.js`, which is the walk's and not changed here.
- `tools/ask.mjs`: the four kinds of talk through the real game with a pretend AI. A request is as long as a text on the phone (13,700 to 15,300 characters).
- In Chromium: `scripts/space-age/talk-test/build.mjs <folder>`, then `try.mjs <folder>` (walks up, talks and walks on with the keyboard) and `shoot.mjs <folder> <pictures>`.
- Not checked: with a real AI; how fast it runs on a real graphics card.

Pictures: `pictures/`. The answers in them are examples written by hand.
