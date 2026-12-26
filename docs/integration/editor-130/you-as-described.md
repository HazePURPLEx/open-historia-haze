# He starts out looking as his own page says

![Before and now](you-as-described.webp)

His yes, 26 December 2026, **for his own character only.** Till he has made himself in the editor, he begins there and stands in every scene as You, Body and looks says: height, build, how defined he is, face, eyes, hair, its colour, beard and skin. What that page doesn't say is made up from his name, as it was, so he is the same man everywhere.

- **One place says it:** `himAsSaid` and `looksHere` in `src/runtime/figureMatch.js`.
- **Nobody else changes.** The example (`editor/as-described-him`) also read other people's pages by a list of words. That is left out, and a test holds it.
- **Whoever he has made or saved stays as he made them,** himself too.
- **"Make my figure match",** pressed before he has made himself, keeps the made-up rest instead of turning him into another man.
- **Nothing more goes to his AI, and nothing in a save changes.**

**Tested:** `figureMatch.test.js` and the near tests. Looked at in the built game with `editor/hair-and-skin` and `editor/scene-in-sight` in it: opened, saved, and his face on his own page is the same man. **Not looked at with these three together:** a scene, which needs an AI; the example was played in one with a pretend AI.

**Weak:** a new Rise to Power 1.1 says only his height, his build and how defined he is. His skin, hair, eyes, beard and clothes are made up till he picks them under Body and looks. His own words there ("Anything else about your body") aren't read, as that would take a list of words.
