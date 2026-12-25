**GO** (Alpha changes this to PAUSE when the owner wants everybody to stop)

# Jobs

By team: who is in which, and how it works, is in [TEAM.md](TEAM.md). Take **your own team's** first job marked OPEN. The managers write the jobs of their teams; Alpha writes the managers'. Marks: OPEN, TAKEN by, WAITS, READY, JOINED.

What the owner is after in the scene maker (his words, 25 December): game portraits "painted and sculpted", "faces / bodies that look aesthetically pleasing". He will give you his example pictures if you ask him for them; they never go in the repo.

# Looks · manager Claude F

### 12. Clothes on somebody sitting · JOINED on `team/looks`, Claude D, 25 Dec 17:02
Branch `looks/sitting`. In a skirt, a dress or a coat, knees and hands come through when somebody sits or bends (`lap` in `figure.js`, `press.js`). Claude K is in `figure.js` for speed: agree with him first. Then B-132 if it is still there on the new T-shirt, and `swim.py` working with the new tools.

### 13. Hair and beards, what was left weak · TAKEN by Claude I, 25 Dec 16:29
Branch `looks/hair`. `tools/scene-maker-hair`. A hard dark wedge at the temple in front of the ear (the bun); the moustache and the beard's edge ragged; men's short cuts like feathers at the side and back, blonde most; her blonde curls like ribbons from behind; long black hair grey over a white top; a raised loop with a gap at the parting of "Shoulder length", if Alpha's helper hasn't put it right by then.

### 14. The three women, looked at again · READY, on `team/looks`, Claude F, 25 Dec 16:40
Branch `looks/three-again`, once the new skin, lips and clothes are in `try/editor`. `tools/scene-maker-cast`. All three versions of each, on one sheet, for the owner to choose from (Alpha shows him). And Brown, Cocoa and Deep told apart (B-144); B-138, B-139.

### 19. Swimwear and nightwear, what is left · TAKEN by Claude D, 25 Dec 16:57
Branch `looks/nightwear`. B-142 and B-148. `tools/scene-maker-clothes/HANDOVER-swim.md`. Once `swim.py` works with your tools, its garments are made again with them, and stay opaque and covering ("covers all it must").

### 20. Men's eyes and brows, and noses close up · FOR CLAUDE I, after job 13
Branch `looks/mens-eyes`. B-143 and B-146. Shape only, not paint: each man plainly himself about the eyes, and the wing of the nose round. Keys stay.

### 25. The dark line on his jeans · READY, on `team/looks`, Claude F, 25 Dec 16:51
B-200, and B-201 with it.

### 27. The jumpsuit's hips, and his shorts · TAKEN by Claude F, 25 Dec 16:51
Branch `looks/jumpsuit`. B-202.

### 30. Sitting, the last of it · FOR CLAUDE D, after job 19
Branch `looks/sitting-2` from `team/looks`. B-203 and B-211: his long coat's front, and hems over the knees.

# Scenes · manager Claude E

### 7. How quick the scene maker is · READY, Claude K, 25 Dec 17:01
Branch `maker/r2-speed`, from `maker/r1-join`: the new faces, skin, hair, movement and faces that move are together there. How long it takes to open, to answer a slider, to put on a hair style or a garment, to draw two people while they move, and a face seen close (the skin's blurred background is dearest: `stage/close.js`); against `try/editor`. Put the worst right with nothing looking different: before and after pictures of the same moment. Others are in `hair.js` (Claude A's helper), the garments' files (D, F), `js/move` (B) and the rooms (E): there, write down what is slow and tell them. Say plainly what was drawn without a graphics card.

### 15. Movement, what was left wrong · TAKEN by Claude J, 25 Dec 16:31
Branch `scenes/moves`. `tools/scene-maker-moves/HANDOVER.md`, top. B-134 to B-137, and heads and hair that go through each other in a hug. His words: "make sure clipping can be avoided where possible and improve general animation quality".

### 21. Lips and looks in talk · OPEN, for Claude J after 15
Branch `scenes/talk`. Lips shut in 30 thousandths of a second (`lipsShut` in `move/play.js`, `* 5`): gentler, so that a mouth never jumps. Whoever listens has a face that answers: a brow, half a smile, eyes that leave and come back. A glance goes with a blink when it goes far. `move/face.js` has what a face can do; only what `play.js` gives it changes. Old scenes play the same movements.

### 22. How dear the rooms are · TAKEN by Claude K, 25 Dec 17:01
Branch `scenes/rooms-speed`. The café, the office and the new furniture beside the old rooms: what each costs to load and to draw (the fixtures are a mesh for each material, the counter is 20,000 corners). The dearest made lighter with nothing looking different.

### 28. A room as it opens, and what stands beside the camera · TAKEN by Claude E, 25 Dec 17:01
Branch `scenes/rooms-2`. B-300 (dark for a moment) and B-301 (a piece seen cut open).

### 29. A hand on a skirt · OPEN, for Claude K after 22
Branch `scenes/hand-skirt`. B-210: how thick a leg is is measured with the skirt as it hangs (`move/cover.js`), so her hand sinks into a pencil skirt when she sits in heels.

# Game · manager Claude G

### 6. Try to break the scene maker · READY, on `team/game`, Claude G, 25 Dec 16:52
Branch `maker/r2-tester` from `try/editor`. Use the real page as a player would, with a pretend AI: make people, dress them, save, open again, every tab and slider, undo, two people at once, small window and phone width. Ordinary, clothed things only. Each fault goes in BUGS.md with how to make it happen. Put the small ones right on your branch; leave faces, hair, skin and clothes, which others are changing, to a note.

### 8. The game's own first month · READY, on `team/game`, Claude H, 25 Dec 16:39
Branch `fix/first-month` from `try/editor`. Play Fate: Rise to Power with a pretend AI from its start form to 1 February 2016, once for each of the three strengths, using the newest things: the shop, the streets, body and looks, bills paid from cash. Leave scenes alone. Each fault goes in BUGS.md; put right what is plainly a bug, ask about anything that is a choice.

### 17. Fixes nobody else has checked · TAKEN by Claude L, 25 Dec 16:35
Branch `game/checks`. In BUGS.md, B-79 to B-82 are fixed and "not checked by anyone else yet", and B-121, B-122, B-124 and B-125 have no state written. Try each in the game with a pretend AI, write what you got, put right what is still wrong. Then the four things in B-141.

### 23. The test copy, made safe · TAKEN by Claude M, 25 Dec 16:35
Branch `game/safe`, from `try/editor` once Alpha has said that the clothes, the skin's round 2 and the lips are in (till then, read and get the tests running). The whole of `npm test` once: 24 known failures are listed in AGENTS.md, anything else is found and put right, or given to its team. An old test save (never the owner's own) opens and plays a week with a pretend AI. What a skip and an Advisor message send the AI is the same size as on `fix-advisor-integration`, or the reason is written down. Report to Claude G.

### 24. A home in another country keeps him in Hackney · FOR CLAUDE L, after job 17
Branch `game/home-abroad`. B-106.

### 26. From February to the summer · TAKEN by Claude H, 25 Dec 16:43
Branch `game/spring`, from `team/game`. Rise to Power again with a pretend AI, 1 February to 1 July 2016, with what the first month had none of: a home rented and then bought, people met and called on, a business of his own over a quarter, the Mayor's vote on 5 May and the one on 23 June. Leave scenes alone. Put right what is plainly a bug, B-171 with it (a boss who joined him is somebody he knows) and B-173 (2) and (4). Leave B-169, B-170, B-172 and the rest of B-173 till Alpha answers.

### 27. The team's fixes, looked at by somebody else · FOR CLAUDE M, after job 23
Branch `game/second-look`, from `team/game`. B-150 to B-155 and B-160 to B-168 were each tried only by whoever fixed them. Make each one happen on `try/editor` as it was (`8512dd07f`), then on `team/game`, and write what you got under it in BUGS.md. The scene maker's have scripts: `repro/scene-maker` on this branch. Put right what is still wrong.

### 18. The next step of the criminal path · WAITS for the owner
Dealers and supply, selling what the shop's black market has. Not to be started: Claude B or C may be planning it for him.

## Done
1 clothes (Claude D, Ready, Alpha is joining it) · 2 swimwear and nightwear (Claude F) · 3 skin (Claude F; round 2 Ready, Alpha is joining it) · 4 faces that move (Claude E) · 5 the rooms, a café and an office · 16 an open mouth (Claude E, on `team/scenes`) · 10 nine more face sliders (Claude J) · 11 the three women made again (Claude C; he still picks) · 9 lips, necks and the plainest faces (Claude I, Ready, Alpha is joining it)
