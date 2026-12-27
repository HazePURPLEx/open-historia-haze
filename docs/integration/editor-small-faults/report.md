# Scene editor: five small faults mended

**27 December 2026 · Claude (the necks thread) · `claude/project-thread-74xlv1`.** Built on `try/editor` `51ec0bc5c`. Board: B-141, B-534. Checked by Claude E before Alpha joins it.

## For the owner

- Save somebody in "Edit how they look" and their face becomes their small picture, everywhere their letters stood: on their page, in the phone and on Rostra. A photo you uploaded still wins, and a picture you took off stays off.
- "Surprise me" keeps the view you chose, such as Faces. People and Extras show the whole person, hat and all.
- A scene you leave unfinished shows a picture of it in Your scenes.
- Close up, the camera no longer ends inside an armchair or a sofa.
- The button that took a picture from your computer says so now: "Upload photo".

![A saved look as the small picture; an unfinished scene; Bottoms then People, and Surprise me with Faces chosen, at 1366x768; the camera beside the armchair and the sofa, before and after](pictures.webp)

## What changed

- **Small picture.** Saving somebody of the game keeps a close picture of their face with them (`page/folk.js`). `runtime/personPhotos.js` shows it wherever there is neither a photo nor a "taken off". It shows the head and a little of the shoulders.
- **Looks saved before this.** Only a small picture of the whole figure was kept with them, and no face can be made from that without the editor. Opening "Edit how they look" and pressing Save, with nothing changed, adds it.
- **View.** A panel moves the camera only when what it is about changes: another tool, person or part of the body (`app.aim` in `page/page.js`). When the same panel is drawn again, the view he chose stays (`app.refit`).
- **The head at 1366x768.** The screen's size wasn't the cause. People and Extras kept the close view of the last Clothes tab, on any screen. They now show the whole person. The Bottoms tab still leaves the head out: it is a close view of the hips on purpose.
- **Unfinished scenes** keep a picture of their first pose with the draft (`keepDraft`, `setAside`), shown by `page/home.js`.
- **Camera** (`stage/stage.js`, its camera part only). A piece of furniture the camera is inside is hidden. If somebody sits on it, it can't be hidden, so the camera is moved forward out of it instead.
- Walls are as they were. A wall already goes away when the camera is outside the room, and stopping there would spoil the usual far views.

## Tests

- `node --test` on `src/SceneMaker/js/page`, `stage`, `small`, `personPhotos`, `portraits`, `noGradients`, `i18nCatalog` and `updateNotices`: 131 pass, 0 fail. The full suite was not run.
- `tools/scene-maker-speed/soak.mjs`: passes. Nothing grew after ten people.
- All 24 ready-made small scenes: the camera stands exactly where the scene puts it.
- In the built game: the saved face on the person's page, an uploaded photo over it, taken off and staying off; an unfinished Hug with its picture after leaving and coming back; the views at 1366x768.
- AI requests: unchanged. None of this code sends anything.

## Players see

Four lines in the notice `2026-12-tidier-scenes`.

## Open

- An unfinished scene left before this update has no picture until it is opened and left again.
- Once a picture is taken off, only an uploaded photo brings one back.
- The small picture was looked at on the person's page. The phone and Rostra read it from the same place, but were not looked at.
- No real graphics card was used.

# Proposal: a first look that fits how somebody is described (B-441)

Ways 1 and 2 have been built since: `../first-look/report.md`.

**What the game keeps apart today**

| | Kept as a value of its own | Used for the first look |
|---|---|---|
| The player | height, build, how defined, face, eyes, hair, hair colour, beard, skin | yes |
| Everybody else | date of birth, the country their family is from | yes |
| Everybody else | height, build, eyes, hair | **no: they stand together in one sentence** ("Dark brown hair, brown eyes, slim") |

So for other people nothing more can be set from what is kept, unless words are searched, which is not allowed.

**Three ways, best first**

1. **Choices on the person's card (recommended).** Edit on somebody's page gets four choices beside the sentence: height, build, eyes, hair and its colour. They are the same lists as the player's own page has, and the code that turns his into a figure (`figureOf`) can be made to serve anybody. They set the first look only, never one that is saved. No AI.
2. **"Describe her" starts with their sentence.** That box in the editor is empty today. It would open with what the card says, so one press of Generate makes the look. This is one AI request, only when he presses, and the same one as if he had typed it.
3. **The AI fills in the four choices when it writes somebody's looks.** It needs no work from him, but the AI is told more each time. It needs the owner's yes and a count of the characters first.

1 and 2 fit together and send nothing by themselves.
