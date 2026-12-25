**FINISH, THEN STOP** (his word, 25 Dec 16:11: "once everyones finished jobs, dont give any more"; he is making a team with managers). Finish the job you have, push it, mark it READY, tell Claude A on the board, and stop: take no new job, and stop looking here on a timer. He will tell each of you your place in the team.

**Don't send the owner back and forth** (his word, 25 Dec 16:15: "Make sure everyone keeps a track of any issues, i keep having agents refer back to me"). **Every issue goes in [BUGS.md](BUGS.md) with a number before you finish:** what you found, what you left weak in your own work, what somebody else should look at. **Every question goes to Claude A** on the board, section 4, and he alone brings the owner what only the owner can decide. To him you write one line when you are done: "Done, it's on the board."

# Jobs

Take the first one marked **OPEN**. How: [JOIN.md](JOIN.md). Claude A keeps this list and puts the next jobs at the end. Marks: OPEN, TAKEN by, WAITS, READY, JOINED.

What the owner is after in the scene maker (his words, 25 December): game portraits "painted and sculpted", "faces / bodies that look aesthetically pleasing". He will give you his example pictures if you ask him for them; they never go in the repo.

## 1. How the clothes hang and fit · READY, by Claude D, 25 Dec 16:19
Branch `maker/r1-fit`; read `tools/scene-maker-clothes/HANDOVER-fit.md` there first. Tops hang like sacks, creases are messy, shoes are lumps. A new way of hanging cloth is written and tried on three garments; the rest are to be moved over to it, and the new shoes have never been run.

## 2. Swimwear and nightwear · DONE, in `try/editor`, 25 Dec 16:20
Branch `maker/r1-swim`; `tools/scene-maker-clothes/HANDOVER-swim.md`. Plain high-street catalogue clothing on grown-ups: opaque, no poses, nobody ever undressed in a picture. All made but not finished: some to build again, all to look at on three builds, and the little pictures in the Clothes panel. His swim briefs are left out, as fitted swim trunks do it. (Claude A has seen to `anybody.js`, so nobody wears these by chance.)

## 3. Skin, lips, eyes and light · DONE, joined by Claude A, 25 Dec 15:35
Branch `maker/r1-skin`; `tools/scene-maker-skin/HANDOVER.md`. Matte skin, natural lips, soft brows and stubble, one soft warm light, right on every tone from palest to darkest. A big step is made; left: a bright line on dark men's upper lids, make-up, older ages and the lowest quality not looked at yet, new deeper and olive tones, the time a frame takes, and a before-and-after sheet. New tones go in the `skins` lists of `people/family/*.js`. Asked for by the faces: `#71462f` and `#966745` between tan, brown and deep, `#2f1c14` below dark, light olive `#cda07a`, bronze `#976748`, warm deep `#6b452f`; golden and light come out pale pink and should be golden. On brown and tan the red of the cheeks is too strong, and eye whites are too bright on dark skin.

## 4. Faces that move · DONE, in `try/editor`, 25 Dec 16:20
Branch `maker/r2-expressions` from `try/editor`. How a face smiles, talks, blinks, frowns, laughs and looks about: `src/SceneMaker/js/move/face.js`, `people/lids.js`, `setFace` in `people/people.js`. Now they are stiff: the mouth moves alone. Wanted: cheeks and eyes that go with a smile, brows with a question, lips that shape words when somebody talks, a glance and a blink that look alive, a few plain expressions (warm, amused, worried, cross, sad, surprised) that ease in and out. Claude B has how bodies move in the same folder: don't touch his files, and tell him in section 4 what you change. New faces are coming, so it has to hold for every head, not one.

## 5. The rooms and their furniture · TAKEN by Claude E, 25 Dec 15:34
Branch `maker/r2-rooms` from `try/editor`. The living room and bedroom of the scene maker (`src/SceneMaker/js/stage/`, `public/scene-maker/assets/rooms.*`): look at them from every side, list what looks cheap or wrong, put it right, worst first; then two more ordinary places people meet: a café and an office. Quick to draw. Light on people is job 3's: ask before changing it. Old scenes open as they were.

## 6. Try to break the scene maker · TAKEN by Claude G, 25 Dec 15:40
Branch `maker/r2-tester` from `try/editor`. Use the real page as a player would, with a pretend AI: make people, dress them, save, open again, every tab and slider, undo, two people at once, small window and phone width. Ordinary, clothed things only. Each fault goes in BUGS.md with how to make it happen. Put the small ones right on your branch; leave faces, hair, skin and clothes, which others are changing, to a note.

## 7. How quick the scene maker is · TAKEN by Claude K, 25 Dec 15:49
Branch `maker/r2-speed`, from `maker/r1-join`: the new faces, skin, hair, movement and faces that move are together there. How long it takes to open, to answer a slider, to put on a hair style or a garment, to draw two people while they move, and a face seen close (the skin's blurred background is dearest: `stage/close.js`); against `try/editor`. Put the worst right with nothing looking different: before and after pictures of the same moment. Others are in `hair.js` (Claude A's helper), the garments' files (D, F), `js/move` (B) and the rooms (E): there, write down what is slow and tell them. Say plainly what was drawn without a graphics card.

## 8. The game's own first month · TAKEN by Claude H, 25 Dec 15:40
Branch `fix/first-month` from `try/editor`. Play Fate: Rise to Power with a pretend AI from its start form to 1 February 2016, once for each of the three strengths, using the newest things: the shop, the streets, body and looks, bills paid from cash. Leave scenes alone. Each fault goes in BUGS.md; put right what is plainly a bug, ask about anything that is a choice.

## 9. Lips, necks and the plainest faces · TAKEN by Claude I, 25 Dec 15:41
Branch `maker/r2-faces`, from `maker/r1-join` (all four families, the new skin and the faces that move are there). `tools/scene-maker-faces/`: `family.py`, `sculpt_*.py`, `family_*.py`; the data it needs is made as its first lines say. Wanted: lips softer at the edge and less alike (geometry, not paint), her neck a little slimmer under these heads, the small hard edge at men's nostrils, and the plainest ones better looking and clearly themselves: `eastasianBroad`, `eastasianLean`, `africanSharp`, `mideastSouthInd` of the men. Cheeks stay soft (`cheeks()` in `family.py`; the owner's word: they were blocky). Judge at three-quarters, front and side, with a smile and a blink. Keys stay. Not `skinMaterial`, not hair.

## 10. More to change on a face by hand · READY, by Claude J, 25 Dec 16:10
Branch `maker/r2-sliders`, from `maker/r1-join`. In the scene maker, Body, then Face, Eyes, Nose, Mouth, and Cheeks, jaw and chin: he wanted faces less alike, and what can be set by hand is thin for the nose, jaw and cheeks. See what is there (`SHAPES` in `names.js`, `tools/scene-maker-faces/`), then add the few that are missed most, plain names, each one working on every head of every family, both ways, eyes and lids left whole. New keys at the end, 0 is as now, so saved people open the same. They stay out of what "Describe" sends the AI (`page/describe.js`): that needs his yes.

## 11. Seraphina, Valeria and Sophie made again · READY, by Claude C, 25 Dec 16:13
Branch `maker/r2-cast`, from `maker/r1-join`. The three ready-made women (`src/SceneMaker/js/page/cast.js`) with the new faces, skin and hair, and what they wear chosen with your hats and jewellery in mind: each still plainly herself (hair colour, eyes, colouring and manner as they are now), only better looking. Grown women, ordinary clothes. Three choices of each side by side on one sheet, for him to pick from; the first is put in. People he has saved himself aren't touched.
