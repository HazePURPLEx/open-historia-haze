# Heads: fifteen new faces out of the ones there are

**30 December 2026 · Claude Code · `claude/project-thread-uiar3i`.** Built on `try/editor` `98799971c`.

## For the owner
There are fifteen new faces in the Editor: seven women and eight men, from 25 to 58, each with a character of their own. They are put together from the faces the game already has, moved well away from them, with skin, eyes, brows, freckles and lines of their own. None is taken from a photo or from anybody real. The men had only eight faces; now they have sixteen.

| | Women | | Men |
| --- | --- | --- | --- |
| Soomin | 28, Korean | Minjae | 25, Korean |
| Saoirse | 28, Irish | Caio | 29, Brazilian |
| Laleh | 31, Persian | Lachlan | 33, Scottish |
| Sina | 32, Samoan | Sione | 34, Tongan |
| Aigerim | 34, Kazakh | Obinna | 38, Nigerian |
| Illari | 36, Andean | Karim | 46, Lebanese |
| Ragna | 48, Icelandic | Bataar | 52, Mongolian |
| | | Leif | 58, Norwegian |

Where they are from was only the idea each face was made after. The game shows the names alone.

## What changed
- Fifteen heads, numbers 301 to 315, with all the files a head has: worn alone, mixed with others, their ears, shut eyes, edges of eyes and lips for make-up, a small picture. `tools/scene-maker-heads/heads.json`, `people/heads-list.js`.
- The tool that makes them, with the recipe of each: `tools/scene-maker-heads/blend/`. There are no originals for these heads, so without it nobody could make them again.
- No code of the game is changed.

## Size
A woman is 2.4 MB, a man 2.0 to 2.3 MB, 33 MB for all fifteen. Nothing of it is fetched until somebody wears that face: then 1.2 MB for a woman and 1.1 to 1.3 MB for a man. The rest only comes when the face is mixed. In memory a head takes what any other does.

The women's ears are lighter than those of the women there were: 0.15 MB instead of 0.45. `mixing/ears.py` now puts the inside of a very fine ear in some 3,000 triangles, and leaves the skin round it and its edge as they were, because that is bent to the head it is sewn to (thinned out there, small dark specks showed). The ears of all seven were drawn on Clara before and after, from both sides, and no difference is to be seen. Heads that are in the game already were left alone. An ear that is made again with this tool comes out lighter by itself.

## Two small mends that came with it
The new men are the first within twelve years of Walter's age, and that brought out two slips in "Surprise me" (`people/anyhead.js`):
- Walter could get another's jaw with his own bearded mouth written beside it, though a beard always goes on or off whole. Now both are written.
- Another man could have been given Walter's eyes, mouth or jaw, with parts of his grey beard. As before, only his nose is lent by chance. In the Editor everything of his can still be chosen for anybody.

And in `newcomer.test.js` a woman of sixty was expected to be Vivian, and a man of sixty-one Walter, as there was nobody else of that age. They are now expected to have some face of 45 or more.

## Looked at
All fifteen, in the game's own drawing: front, turned, side, back, eyes shut, mouth open, a smile with teeth, round glasses, a cap, and with a hairstyle of their own. Four mixed faces, new ones on old ones and the other way round. Nothing broke. How far each is from the nearest other face is measured by `blend/near.py`: the women .096 to .166 (those that came from files: .107 in the middle, .088 at the least), the men .12 to .17 (.219 and .151).

## Tests
288 tests of the Editor outside the people, the notices, gradients and catalogue: all pass. 888 tests of the people: 886 passed; the other two (Caio's eyes looking aside, Aigerim's open mouth) were mended in their faces, and every test that names the two passes now, with the nostril test for all heads. After the last join with `try/editor` the fifteen heads' own tests, whose face it is, extras, notices, gradients and catalogue ran again: all pass.

AI requests: unchanged. The list of heads is not in anything the AI is sent.

## Players see
The notice `2027-01-fifteen-new-faces`. The pictures were shown in the chat and are not kept here.

## Open
- **Not looked at:** the Editor's own pages with the fifteen in the list, talk, kiss and hug, eyes looking aside, the widest mouth from both sides, other hats, make-up, the Windows client.
- Round glasses stand a little off the temples on Obinna and Lachlan, as on other men.
- The men lie nearer to the eight there were than those lie to each other, as they are made of them.
- **People in a running game** may get another face when new heads are added, as with every new head. `worlds/fix-faces-kept` cures that: this waits for it, like the women of 157, 159 and 163.
- **It touches the same lists** as the women that wait (157, 159, 163) and 187: `heads.json`, `heads-list.js`, the notices. Names and numbers don't repeat. Whoever joins the second of them keeps both sides of `heads.json` and runs `python3 tools/scene-maker-heads/many.py`.
