# "Surprise me" with his heads

**Switched on, 27 December 2026.** The owner saw twelve presses in a row and said (02:03): "Yes to most of it but some of the heads look a bit off with necks again and some of the glasses look wacky". The glasses are mended ([glasses.md](glasses.md)) and so are the necks (end of [mixing.md](mixing.md)); the same twelve were made again and looked at, front and turned.

![The same twelve, with the glasses and necks mended](surprise-twelve.webp)

**26 December 2026 · branch `claude/project-thread-3t9p2q`.** Built on `try/editor` `427e0ae7d`. Second try: he turned the first down ("deformed", 22:43).

![Six of his heads untouched, and a new woman from each: front and turned](anyheads.webp)

## For the owner
"Surprise me" for a woman now puts one of your heads on her with other hair, skin and eyes. Her face stays very close to the head you made. It never shows the same head twice running. Men stay as they were until there are more of their heads.

## Now with mixed features (27 December)
No slider moves her face any more. `anyhead.js` picks a head, and for each of the eyes, nose, mouth and jaw seven times in ten another head's: never of somebody more than 12 years older or younger, and eyes only of her own family, as they bring their brows. All 27 women that can be mixed have `family` and `skins`. What follows about sliders (`TURNS`) is how it was before.

## Men too (27 December, night)
All six men are picked in the same way: 21 and up, never the same head twice running, no sliders, the eyes only of their own family. A nose shows no age, so among men it may be anybody's; everything else is of somebody within 12 years. Walter is far older than the rest, so he keeps his own eyes, mouth, jaw and beard, and nobody gets his beard. Callum and Walter aren't given blue eyes: over their own light ones they glowed.

**Six is few.** Twenty-four presses gave twenty-four good men, but by then a player has met each head about four times. Walter is the plainest case: always the same old man with another nose, hair and skin. Marcus and Kenji keep their own eyes, as nobody else is of their family. What would help most, best first: two or three more men over 45, two Black men, two East Asian men. ([The twenty-four](mixing.md))

## What went wrong the first time
- **All thirty or so face sliders were moved at once.** Each alone does no harm; together they made jaws heavy, mouths wide and features out of proportion.
- **The editor's ready-made skins** turned several faces yellow or chalky, because they change the hue of his picture.
- **Broad shoulders** were drawn as often as narrow ones, so some heads looked small.

## What changed
- `people/anyhead.js` (new): picks a head, and at most one small set of changes for each of outline, eyes, nose, mouth and brows (`TURNS`), none past 0.4. The sets were looked at on all seven heads. Shoulders, arms, neck and muscle are never above the usual.
- `people/anybody.js`: `family` can be given. What it makes is the same to the last figure for 6,000 names: people already in a game don't change.
- `page/folk.js`: the button uses it.
- `heads.json`, `many.py`, `heads-list.js`: `family` (`white`, `mideast`, `eastasian`, `african`), `skins` (shades of the head's own skin), `irises` (only where not every eye colour suits: Astrid) and `age` (only where it isn't about 29).

## A new head
**Without `family` it is never picked.** Give it `family` and `skins`: its own skin (`meta.skin` in its file) times 1.07, 0.92 and 0.82, the darker ones with red 2% up and blue 6% down; for dark skin 0.7 and 0.55 as well. Then look: `node tools/scene-maker-heads/anyheads.mjs --sheet a.jpg` draws twelve presses in a row.

## Left out on purpose
- Sophie: her hair and skin can't be changed. She can still be picked by hand.
- Amber and green eyes on heads made with nearly black ones: they glow.

## Tests
- `anyhead.test.js` (new), the page's tests, `anybody`, heads, sliders, `sceneMoves`, `figureMatch`, the notice's and the catalog's: 159 pass, 0 fail. The full suite was not run.
- In the scene maker, in a browser: pressed twice, Undo twice, saved, and a man. No build, no graphics card, not inside the whole game.
- Looked at: seven heads with five sets of changes each, six shades of skin on each, and 18 presses in a row.
- AI requests: unchanged.

## Open
- **Two women from one head are plainly sisters.** More faces come from more heads, not from more sliders.
- The camisole's left strap still stands off the shoulder on a fuller woman, on our own faces too. It is with the loose clothes.
