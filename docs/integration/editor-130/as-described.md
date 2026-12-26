# People look as their page says (a trial, for his yes)

![Before and now](as-described.webp)

Whoever he hasn't made in the editor yet had a look made from their name alone. Now what their page says of their height, build, hair, eyes, skin, freckles and beard comes first, and their name gives only the rest. It is so in the editor and in every scene. He himself begins as "Body and looks" says.

- **Read by the game itself** (`src/runtime/looksSaid.js`), from plain words. No AI, nothing sent, no request.
- **What isn't said isn't guessed:** not from a name, a country or a job. What is said of somebody else ("her father, tall and grey") isn't taken for theirs.
- **Whoever he has made or saved stays as he made them.** So do Seraphina, Valeria and Sophie, who come made.
- **Saves:** nothing is written. It is read each time.

**Tested:** `looksSaid.test.js`, the nine women of the story by their own words, a man's, and everything within the maker's sliders. Looked at in the game: Katya, Ingrid, Livia and himself.

**Weak:** English words only. "Tall" with no number is 178 cm for a woman and 190 for a man, "petite" 156 and 166: mine. Somebody met since by his AI is read as well as her page is worded.
