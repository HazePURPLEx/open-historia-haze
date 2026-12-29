# Portraits for real politicians (job 105)

26 December 2026, 00:02, his word: "build this now i need this sorted". Built by Alpha, branch `alpha/portraits`, from `try/editor` `bbaf52dd5`.

- **What he sees:** the 67 real politicians listed in Power (`runtime/inPower/`, `real: true`) have "Edit their portrait" on their page in Power and in his circle, met or not. It opens the scene maker with two tools, Face and Clothes. Save, and the picture (head and shoulders) is their face wherever their initials were. A photo added later is shown instead; whichever is newest wins.
- **What a portrait holds** (`SceneMaker/js/page/portrait.js`): face, hair, skin, eyes, beard, make-up, marks, height, weight and everyday clothes. No underwear, nightwear, swimwear, X-ray, extras, sculpting, "How much shows" or bare top or bottom; what is saved is put through `portraitPerson`, which leaves everything else out.
- **In no scene of the scene maker:** portraits are kept in a list of their own (`portraits`, `server/makerStore.js`), which nothing that makes a scene reads. Their names aren't offered there, they are left out of who a scene begins with and of its small picture, they can't be saved as one of his people (it says why), one saved before this isn't shown among them, and one in a scene kept before this is the usual figure again under no name.
- **How it knows who is real:** by the mark on their card (`leader`, `inPower/leaders.js` `trulyLives`): the id of the record they are. Whoever has no card is known by the game's own records of who is in power. The list of 67 names (`realPolitician`) is gone since 29 December 2026: a made-up person may have any name. Nothing goes to the AI and nobody guesses.
- **Said on the Rules & AI page**, in both boxes of his: `sceneRules.js` `REAL_ONES`.

**Weak:** a real person who isn't on that list (Trudeau, Modi, the Queen, a film star) has only a photo in Power, but once met has the ordinary editor on their page in his circle: the game can't tell. A nickname ("Boris") isn't caught either. An invented person with exactly one of the 67 names would get a portrait. The scene screen itself doesn't stop a scene with one of them; there it's rule 3 of what always holds that the AI is given.

**Checked:** the full suite (15,184 pass, the 23 known failures); `portraits.test.js`; the maker's own page; and in a new Rise to Power 1.1: Power, David Cameron, Edit their portrait, Save, back ([the page](page.webp); the face is the one the scene maker begins with). Not tried: a real AI, Firefox, a phone, the scene screen with one of them in it.
