# A first look that fits how somebody is described (B-441)

**27 December 2026 · Claude (the necks thread) · `claude/project-thread-74xlv1`.** Built on `claude/project-thread-fk59se` `086f6ee41`. Ways 1 and 2 of the proposal in `../editor-small-faults/report.md`. Way 3 isn't built: it would tell the AI more, so it needs the owner's yes.

## For the owner

- Press Edit on somebody's page and choose their height, build, eyes, hair and hair colour. They look like that in 3D, in the editor and in scenes, until you save a look of your own for them.
- Everything starts as "Not chosen". Choose nothing and nobody looks any different.
- "Describe her" and "Describe him" open with what the card says. Nothing is sent until you press Generate.

![The choices; the box with her words; the same woman before and after; in a scene; a man](pictures.webp)

## What changed

- `runtime/firstLook.js` (new): what a card keeps (`figure`: only values from the player's own lists), and what it does to a first look. The hair list is the one of women or of men; where the game doesn't know which, both are offered.
- `runtime/circle.js` keeps `figure` on the card. No line from the AI can set it.
- `runtime/sceneMoves.js` puts it on a first look, also on the looks that come with the game (Seraphina, Sophie, Valeria), and never on a saved look. `LookWindow.jsx` does the same for a man.
- `circleForm.jsx`, `people/usePeople.js`: the choices, and saving them. They aren't there for somebody under 18 or for a real politician, and saving a card of somebody under 18 takes them off.
- `runtime/lookAlone.js` `describedOnCard`, `SceneMaker/js/page/folk.js`: the words in the box.
- The adults-only check is as it was.

## Tests

- `firstLook.test.js` is new. It and the tests near it (circle, people, scenes, record changes, appearance, the editor's pages, strings, gradients, notices): 218 pass, 0 fail. The full suite was not run.
- **AI requests unchanged.** The capture of `scripts/demo/nativeEvents.sh`, with two people on cards, run once with the choices and once without: both skips send the same prompt, history and format, byte for byte. In the played game the opening of a scene with her and an Advisor message about her hold none of the choices.
- Older saves: a card without choices reads exactly as before (test), and a game saved before this opened and played.
- Built game at 1600x900: a woman and a man, the game closed and opened again, and a scene.

## Players see

Two lines in the notice `2026-12-tidier-scenes`.

## Open

- A height past what the editor can draw (150 to 188 cm for a woman, 160 to 205 for a man) is drawn as near as it goes.
- The choices and the words in Appearance are separate. Changing one doesn't change the other.
- "Describe her" takes the first 600 characters of the card's words, as many as the box holds.
- Not looked at: a phone, and several women in one scene.
