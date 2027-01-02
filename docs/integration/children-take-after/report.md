# Children take after both parents

**30 December 2026 · branch `children/take-after-parents`.** Built on `try/editor` `163672cf0`.

*The owner, 30 December: children looked like neither of their parents. "Just make a basic system" that passes traits on, human and human, and human and alien.*

## Why it happened
Somebody for whom nobody has made a look gets one from their name alone (`people/newcomer.js`). Nobody asked who their parents were. Of 356 made-up names with no country on their card, about six in ten came out as not white, whoever the parents.

## For the owner
- **Skin** is between the two parents, a little nearer to one or the other. **Hair and eyes** are one of the parents', dark over light, and a lighter one can come back from a grandparent the game knows. **Face:** eyes, nose, mouth, jaw and ears, each from one side, and always something from both. **Height** is between them.
- **Any other race** the same way: horns, ears, tails and wings as they are, smaller, or not at all. A blue parent's child is a softer blue, or has a human's skin. Scales are there three times in four.
- **A secret child** takes after the real father.
- **Who keeps their face:** he himself, everybody he has made a look for, and whoever he is or was with. His own parents and theirs, where nobody made them, are of the same family of faces as their child.
- **Somebody else whose parents are on their card gets a new face once,** where it came from the name before.
- **Shown** in the family tree ("Looks", "Race") and on the tag after a name ("Half Liss").

**What he didn't ask for:** the lines in the family tree and on the tag; his own parents and brothers and sisters going by his look; the height.

## What it can't do
- Men's and women's heads can't share parts. A daughter has her mother's own features, and from her father those of a woman's head of his family: always the same one for all his daughters.
- It goes by how a parent **looks**. An alien nobody has given a look in the Editor is drawn as a human, as before, and so are the children, though the tag says half.
- **The AI isn't told,** as he hasn't said yes to that: a story can still describe a child otherwise.
- Nothing is kept in the save. If he changes a parent's look, the children nobody has made a look for change with it. A child who is renamed keeps their face, and gets the hair style and clothes of the new name, as anybody does.
- Twins are as unlike as any two.
- Parts drawn by hand on somebody's body aren't passed on. Nor is hair dyed a colour no human has, by a human.
- The crew of his ships and the strangers in the streets go by their names, as before.

## Under 18
No picture is drawn of anybody under 18, as before (`bornLook` answers nothing for them, and the Editor's own check stands). The family tree says their skin, hair and eyes in plain words, and horns and the like. It is worked out as it is shown: nothing is written on their card or sent to the AI.

## Where it is
- `src/SceneMaker/js/people/takesAfter.js`: two parents in, a child out. Pure.
- `src/runtime/family/bornLook.js`: who the parents are, by the family tree, and how each is seen; the words; the races.
- `agesIn().born` (`sceneMoves.js`) is how the screens ask: `looksOf`, `LookWindow.jsx`, `Evening.jsx`, `walk/company.js`.
- `src/SceneMaker/js/parts/kinds.js`: the list of horns and tails, moved out of `parts.js` as it was, so that naming one needn't bring three.js.

## Tests
- New: `bornLook.test.js`, seven tests. The tests that touch this work (49 files: the family tree, scenes, looks, race tags, the Editor's page and parts, the household, births, notices, the catalogue): none failed.
- 3,000 made-up children of every pair of families: the skin never outside the parents'.
- Drawn with the game's own people: four couples with five children each. Opened in a browser: the family tree and the tag.
- **Not done:** the full suite; a full build (this machine runs out of memory), so the built game and Windows; a running game with a real birth.
