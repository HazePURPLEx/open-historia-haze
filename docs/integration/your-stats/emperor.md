# The Sovereign becomes the Emperor

His word, 25 December, 17:57: "Lets update all mentionw of the sovereign and replace it wirh the emperor". Read in `try/editor` (`ec617ff13`). A job by itself: it waits for nothing in the stats plan.

**Change (every one of these means him):**

| Where | What |
|---|---|
| `scripts/scenarios/rise-to-power/advisor.md` 3.5 | "All three his again: he is the Sovereign" |
| the same, 3.6 | "In 2115, as the Sovereign, he and Valeria built JAX" |
| the same, 3.5 and 3.6 | the word `Sovereign` in both `[WHEN NAMED: …]` lists: **take it out, don't put `Emperor` in** (below) |
| `src/runtime/mirrors.js` 75 and 271 | the note, and the line in the Mirrors block |
| `src/runtime/mirrorMoves.js` 27 | "Be the Sovereign: …" (one word, for the Scenes team) |
| `src/Game/GameUI/mirrorsTab.jsx` 54, 55 | the heading "Sovereign", and "you are the Sovereign again" |
| `src/Game/GameUI/updates/notes.js` 2878 | "you are the Sovereign, with your three ledgers…" (the words only, never the notice's id) |
| `public/lang/catalog-en.json` | the two sentences above. The string "Sovereign" stays: the region inspector uses it for a country |
| `mirrors.test.js` | three expectations |

Names inside the code (`isSovereign`) are never shown: as the builder likes.

**Leave:** every "sovereign" and "sovereignty" that is about a country and its land, some hundreds. Never a search and replace over the whole game. The old scenario packs in `scenarios/` are past versions and stay as they are.

**Two things to mind, since "The Emperor" is already the name of his secret identity:**

1. **Before all three women are his he can already go out as the Emperor.** So the line in 3.5 says the difference: "All three his again: he is the Emperor in full, Warlord, Architect and Paragon in one man, and his voices speak as one when it matters. Till then the Emperor is a name and a look he can wear." The Mirrors block says "the Emperor in full" too.
2. **The two passages, 2,287 and 1,751 characters, are sent when a listed word is said.** With `Emperor` in the lists they'd go every time he mentions that identity. The women's names, 2115 and the rest still bring them.

**Done when:** the page of the three Mirrors, the Advisor's rules, the note and the move say Emperor; no country's words have changed; and nobody in the world links the Emperor to him any sooner than today.
