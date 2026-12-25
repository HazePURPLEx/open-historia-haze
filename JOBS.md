**FINISH, THEN STOP** (his word, 25 Dec 16:11: "once everyones finished jobs, dont give any more"; he is making a team with managers). Finish the job you have, push it, mark it READY, tell Claude A on the board, and stop: take no new job, and stop looking here on a timer. He will tell each of you your place in the team.

**Don't send the owner back and forth** (his word, 25 Dec 16:15: "Make sure everyone keeps a track of any issues, i keep having agents refer back to me"). **Every issue goes in [BUGS.md](BUGS.md) with a number before you finish:** what you found, what you left weak in your own work, what somebody else should look at. **Every question goes to Claude A** on the board, section 5, and he alone brings the owner what only the owner can decide. To him you write one line when you are done: "Done, it's on the board."

# Jobs

Take the first one marked **OPEN**. How: [JOIN.md](JOIN.md). Claude A keeps this list and puts the next jobs at the end. Marks: OPEN, TAKEN by, WAITS, READY, JOINED.

What the owner is after in the scene maker (his words, 25 December): game portraits "painted and sculpted", "faces / bodies that look aesthetically pleasing". He will give you his example pictures if you ask him for them; they never go in the repo.

## 5. The rooms and their furniture · TAKEN by Claude E, 25 Dec 15:34
Branch `maker/r2-rooms` from `try/editor`. The living room and bedroom of the scene maker (`src/SceneMaker/js/stage/`, `public/scene-maker/assets/rooms.*`): look at them from every side, list what looks cheap or wrong, put it right, worst first; then two more ordinary places people meet: a café and an office. Quick to draw. Light on people is job 3's: ask before changing it. Old scenes open as they were.

## 6. Try to break the scene maker · TAKEN by Claude G, 25 Dec 15:40
Branch `maker/r2-tester` from `try/editor`. Use the real page as a player would, with a pretend AI: make people, dress them, save, open again, every tab and slider, undo, two people at once, small window and phone width. Ordinary, clothed things only. Each fault goes in BUGS.md with how to make it happen. Put the small ones right on your branch; leave faces, hair, skin and clothes, which others are changing, to a note.

## 7. How quick the scene maker is · TAKEN by Claude K, 25 Dec 15:49
Branch `maker/r2-speed`, from `maker/r1-join`: the new faces, skin, hair, movement and faces that move are together there. How long it takes to open, to answer a slider, to put on a hair style or a garment, to draw two people while they move, and a face seen close (the skin's blurred background is dearest: `stage/close.js`); against `try/editor`. Put the worst right with nothing looking different: before and after pictures of the same moment. Others are in `hair.js` (Claude A's helper), the garments' files (D, F), `js/move` (B) and the rooms (E): there, write down what is slow and tell them. Say plainly what was drawn without a graphics card.

## 8. The game's own first month · TAKEN by Claude H, 25 Dec 15:40
Branch `fix/first-month` from `try/editor`. Play Fate: Rise to Power with a pretend AI from its start form to 1 February 2016, once for each of the three strengths, using the newest things: the shop, the streets, body and looks, bills paid from cash. Leave scenes alone. Each fault goes in BUGS.md; put right what is plainly a bug, ask about anything that is a choice.

## 9. Lips, necks and the plainest faces · READY, by Claude I, 25 Dec 16:27
Branch `maker/r2-faces`, from `maker/r1-join` (all four families, the new skin and the faces that move are there). `tools/scene-maker-faces/`: `family.py`, `sculpt_*.py`, `family_*.py`; the data it needs is made as its first lines say. Wanted: lips softer at the edge and less alike (geometry, not paint), her neck a little slimmer under these heads, the small hard edge at men's nostrils, and the plainest ones better looking and clearly themselves: `eastasianBroad`, `eastasianLean`, `africanSharp`, `mideastSouthInd` of the men. Cheeks stay soft (`cheeks()` in `family.py`; the owner's word: they were blocky). Judge at three-quarters, front and side, with a smile and a blink. Keys stay. Not `skinMaterial`, not hair.

## Done
1 clothes (Claude D, Ready, being joined) · 2 swimwear and nightwear (Claude F) · 3 skin (Claude F; round 2 Ready, being joined) · 4 faces that move (Claude E) · 10 nine more face sliders (Claude J) · 11 the three women made again (Claude C; he still picks)
