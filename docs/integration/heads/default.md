# The whole heads are everybody's

27 December 2026, the owner: "i thought we said our new skins would be the default", and then: "Can you remove all the old stuff and just use the new textures?", and of old saves "doesnt matter as it will be a new game".

## What there is now

- **Everybody begins with one of the whole heads**, women and men: whoever is in a scene, him, the small pictures, the look editor, somebody added in the editor, the two a scene begins with, the portraits of Power, the six suppliers, and Seraphina (Clara's head), Sophie Sterling (Hazel's) and Valeria (Daria's).
- **The same name is the same person.** `people/newcomer.js`: `newcomer(who, name, { age, from })` puts a head on the body, hair and clothes that `anybody.js` makes. The country on the card gives the family of faces, as before; the age decides between young and older heads; three to four features in five come from other heads, as "Surprise me" does.
- **A head that is added later moves only those who go to it.** Each head has a number of its own with each name, and the highest is theirs. The first 34 heads may give a feature to any other; a later one takes features and gives none. So `heads.json` is only ever added to at its end, and `newcomer.test.js` holds the first 34 in their order.
- **People seen together all differ** (`newcomers`): the next head of their own, and where a family has no more, the same head with other features. Hair is never the same twice.
- **What is chosen on a card or on Body and looks** goes on the head: eyes as they are, skin as the nearest shade of that head. His own head is of a family that has the skin, eyes and hair he chose.
- **A look from before** (`headed`) opens with the nearest head by family, age and skin, always the same one. Its eyes, make-up, hair, clothes and body stay; the old face, its sliders, marks and beard go. Whoever had a whole head already is as they were.
- **"Describe her"** no longer lists the old faces or a beard to the AI, so it is sent less. She keeps the head she has on, unless her skin or age says somebody quite different: then she gets one that fits.
- **A head that can't be fetched**: a plain face with the skin that was chosen, and the choice is kept.

## The older faces are deleted

One commit of its own: the nine `{who}.faces-<family>.bin`, the 17 named faces inside `{who}.faces.bin`, `{who}.lines.webp`, two sheets of small pictures, their names, and what made them in `tools/scene-maker-faces/`. Every body opens with 0.5 MB less to read, and looks as it did: twelve pictures, with the heads and without, compared before and after. They are in the history before that commit.

**What stays of our own head, unseen**: the head in `{who}.bin` (hair, hats and glasses sit by it, the neck and the lids too), the later sliders in `{who}.faces.bin` and `{who}.faces-hand.bin` (his heads move by them), the pictures of its skin (the plain face where a head can't be fetched), `him.beard.bin`. In `materials.js` the lines for age, freckles, marks and faces from scans are still there with nothing to switch them on.

## Checked

- Five people in one scene, no graphics card, against the version before: opening the editor 4.4 seconds (4.3), the scene's picture 5.3 (5.1), everybody there and dressed 25 (18). 27 megabytes are read from the disk instead of 11, as each mixed face reads up to five heads. `soak.mjs`: nothing grows.
- The lighter setting has the same heads.

## Weak

- **A beard can't be seen on these heads**, but for Walter's own. "Short beard" on Body and looks is still told to the story and isn't in the picture.
- **Six men.** White men under 56 are all Callum with other features; three to five of them in one room look related.
- Women over 44 are Vivian, Naomi or Estelle with each other's features.
- Somebody who grows older in a long game changes to an older head once, at 44, 49 or 56.
