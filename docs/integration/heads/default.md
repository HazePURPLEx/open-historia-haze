# The whole heads are everybody's

27 December 2026, the owner: "i thought we said our new skins would be the default", and then: "Can you remove all the old stuff and just use the new textures?", and of old saves "doesnt matter as it will be a new game".

## What there is now

- **Everybody begins with one of the whole heads**, women and men: whoever is in a scene, him, the small pictures, the look editor, somebody added in the editor, the two a scene begins with, the portraits of Power, the six suppliers, and Seraphina, Sophie Sterling and Valeria (each with a head of her own since 27 December, evening: `seraphina.md`, `sophie-and-valeria.md`).
- **The same name is the same person.** `people/newcomer.js`: `newcomer(who, name, { age, from })` puts a head on the body, hair and clothes that `anybody.js` makes. The country on the card gives the family of faces, as before; the age decides between young and older heads; three to four features in five come from other heads, as "Surprise me" does.
- **A head that is added later moves only those who go to it.** Each head has a number of its own with each name, and the highest is theirs. The first 36 heads may (Tessa and Owen joined them on 27 December, before any of this had reached players) give a feature to any other; a later one takes features and gives none. So `heads.json` is only ever added to at its end, and `newcomer.test.js` holds the first 36 in their order.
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

Beards came after this: [beards.md](beards.md).

## Weak

- **Six men.** White men under 56 used to be all Callum with other features. Since round 2 (below) they aren't, and Owen is a second young white man.
- Women over 44 are Vivian, Naomi or Estelle with each other's features.
- Somebody who grows older in a long game changes to an older head once, at 44, 49 or 56.

## Round 2: white men who aren't brothers

- **Three heads for them** instead of one: `also` in `heads.json` says which other families a head may stand for, and in which skins (Mateo and Arjun, in fair ones). `lends` says which of its parts may go to somebody of another family (Arjun: nose and jaw only). Walter's head is for men from 47 too, with another's mouth and jaw, so without his grey beard.
- **The build of the face** goes by the name: broad or narrow, long or short, all of it together, and six lines by themselves (`linesOf` in `newcomer.js`). Heavier men have fuller faces.
- **Brows** take the colour of the hair (`brows`, 0 to 1, a slider for everybody on a bald whole head). Marcus's nose, mouth and eyes don't go to lighter men: too large and too pale there.
- Nothing of Walter's goes to a man under 43: beside his nose there was a pale patch on young skin.
- `newcomer.test.js` holds these. Women with fair or red hair have `brows` too, by the name; others are as they were. Under very fair hair brows stay a light brown, a good deal darker than the hair: as pale as the hair they looked green.

![Fair women, before and now](fair-brows.webp)

![Twelve named white men, before and now](white-men.webp)
