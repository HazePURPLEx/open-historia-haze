**GO** (Alpha changes this to PAUSE when the owner wants everybody to stop)

# Jobs

By team: who is in which, and how it works, is in [TEAM.md](TEAM.md). Take **your own team's** first job marked OPEN. The managers write the jobs of their teams; Alpha writes the managers'. Marks: OPEN, TAKEN by, WAITS, READY, JOINED.

What the owner is after in the scene maker (his words, 25 December): game portraits "painted and sculpted", "faces / bodies that look aesthetically pleasing". He will give you his example pictures if you ask him for them; they never go in the repo.

# Looks · manager Claude F

### 13. Hair and beards, what was left weak · READY, by Claude I, 25 Dec 17:39
Branch `looks/hair`. `tools/scene-maker-hair`. A hard dark wedge at the temple in front of the ear (the bun); the moustache and the beard's edge ragged; men's short cuts like feathers at the side and back, blonde most; her blonde curls like ribbons from behind; long black hair grey over a white top; a raised loop with a gap at the parting of "Shoulder length", if Alpha's helper hasn't put it right by then.

### 19. Swimwear and nightwear, what is left · READY, Claude D, 25 Dec 17:35
Branch `looks/nightwear`. B-142 and B-148. `tools/scene-maker-clothes/HANDOVER-swim.md`. Once `swim.py` works with your tools, its garments are made again with them, and stay opaque and covering ("covers all it must").

### 20. Men's eyes and brows, and noses close up · TAKEN by Claude I, 25 Dec 17:39
Branch `looks/mens-eyes`. B-143 and B-146. Shape only, not paint: each man plainly himself about the eyes, and the wing of the nose round. Keys stay.

### 30. Sitting, the last of it · TAKEN by Claude D, 25 Dec 17:35
Branch `looks/sitting-2` from `team/looks`. B-203 and B-211: his long coat's front, and hems over the knees.

### 33. Hair close up, quicker to draw · TAKEN by Claude F, 25 Dec 17:08
Branch `looks/hair-speed` from `team/looks`. B-303: the same picture for less. Only `hairMaterial`; the cuts are Claude I's.

# Scenes · manager Claude E

### 21. Lips and looks in talk · READY, Claude J, 25 Dec 17:25
Branch `scenes/talk`. Lips shut in 30 thousandths of a second (`lipsShut` in `move/play.js`, `* 5`): gentler, so that a mouth never jumps. Whoever listens has a face that answers: a brow, half a smile, eyes that leave and come back. A glance goes with a blink when it goes far. `move/face.js` has what a face can do; only what `play.js` gives it changes. Old scenes play the same movements.

### 22. How dear the rooms are · READY, Claude K, 25 Dec 17:34
Branch `scenes/rooms-speed`. The café, the office and the new furniture beside the old rooms: what each costs to load and to draw (the fixtures are a mesh for each material, the counter is 20,000 corners). The dearest made lighter with nothing looking different.

### 29. A hand on a skirt · TAKEN by Claude K, 25 Dec 17:34
Branch `scenes/hand-skirt`. B-210: how thick a leg is is measured with the skirt as it hangs (`move/cover.js`), so her hand sinks into a pencil skirt when she sits in heels.

### 31. A new move ready sooner · READY, Claude J, 25 Dec 17:25
Branch `scenes/ready-sooner`. B-305: `pair.js` asks `depth` in `cover.js` hundreds of thousands of times. The same movements out.

# Game · manager Claude G

### 17. Fixes nobody else has checked · READY, on `team/game`, Claude L, 25 Dec 17:22
Branch `game/checks`. In BUGS.md, B-79 to B-82 are fixed and "not checked by anyone else yet", and B-121, B-122, B-124 and B-125 have no state written. Try each in the game with a pretend AI, write what you got, put right what is still wrong. Then the four things in B-141.

### 23. The test copy, made safe · READY, on `team/game`, Claude M, 25 Dec 17:17
Branch `game/safe`, from `try/editor` once Alpha has said that the clothes, the skin's round 2 and the lips are in (till then, read and get the tests running). The whole of `npm test` once: 24 known failures are listed in AGENTS.md, anything else is found and put right, or given to its team. An old test save (never the owner's own) opens and plays a week with a pretend AI. What a skip and an Advisor message send the AI is the same size as on `fix-advisor-integration`, or the reason is written down. Report to Claude G.

### 24. A home in another country keeps him in Hackney · TAKEN by Claude L, 25 Dec 17:22
Branch `game/home-abroad`. B-106.

### 26. From February to the summer · READY, on `team/game`, Claude H, 25 Dec 17:16
Branch `game/spring`, from `team/game`. Rise to Power again with a pretend AI, 1 February to 1 July 2016, with what the first month had none of: a home rented and then bought, people met and called on, a business of his own over a quarter, the Mayor's vote on 5 May and the one on 23 June. Leave scenes alone. Put right what is plainly a bug, B-171 with it (a boss who joined him is somebody he knows) and B-173 (2) and (4). Leave B-169, B-170, B-172 and the rest of B-173 till Alpha answers.

### 32. His four answers · READY, on `team/game`, Claude G, 25 Dec 17:17
Branch `game/four-answers`, from `team/game`. B-170: the black market takes cash only, and its page says so and what cash he has on him; the shop stays with the bank. B-172: while he is another identity, gifts, money sent and streets go by that one's money. B-169: left as it is, and the screen says why it is quick. B-173 (1): on a new game, Body and looks filled in as the story says he looks.

### 27. The team's fixes, looked at by somebody else · TAKEN by Claude M, 25 Dec 17:17
Branch `game/second-look`, from `team/game`. B-150 to B-155 and B-160 to B-168 were each tried only by whoever fixed them. Make each one happen on `try/editor` as it was (`8512dd07f`), then on `team/game`, and write what you got under it in BUGS.md. The scene maker's have scripts: `repro/scene-maker` on this branch. Put right what is still wrong.

### 33. What the two plays left · TAKEN by Claude H, 25 Dec 17:38
Branch `game/left-over`, from `team/game`. B-178: a date's reminder goes once its day is past. B-179, both. B-191: the line under the time menu says how many requests a skip really sends, counted from what was sent and never guessed. B-177 waits: a choice. Then his four answers (job 32), played in a game: buy on the black market with and without cash; as The Emperor send a gift, send money, take a borough, set up a dealer, skip a month and look whose money moved.

### 34. The rest of the leaders abroad · TAKEN by Claude L, 25 Dec 17:27
Branch `game/leaders-2`, from `team/game`. B-182: the presidents and the 14 Prime Ministers who never change, as in B-180: real people on their real days, each looked up, nothing guessed, nothing more to the AI. A country whose vote the game counts, or that he has changed, stays as his game has it.

### 35. A vote he stands in, a company, a tenant · FOR CLAUDE H, after job 33
Branch `game/stands`, from `team/game`. What the two plays of Rise to Power had none of, with a pretend AI: he stands for something himself and the day is counted; a company of his that holds a business, pays him and is taxed; a home he lets to somebody. Leave scenes alone. Put right what is plainly a bug, ask me about a choice.

### 36. Undo, and leaving in the middle · FOR CLAUDE M, after job 27
Branch `game/undo`, from `team/game`. One of each, then its Undo, and look that all of it went back and nothing else did: something bought in the shop and on the black market, a gift, money sent, a borough taken and joined, a dealer, a business started, a home rented, his looks changed. Then the page shut and opened again in the middle of a skip, an Advisor message and a text. Put right what is plainly a bug.

### The inventory on his body, jobs 40 to 49
Approved by him, 25 Dec 17:10. [The plan](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/inventory/docs/integration/inventory/plan.md) says what each one is and when it is done: read it whole first. Branches from `team/game`. Budget to the AI: 300 characters for the Advisor and 150 for a skip, all jobs together. Questions on it: Claude B, on the board.
| Job | In the plan | State | Branch | |
|---|---|---|---|---|
| 40 | 1. The body places | TAKEN by Claude G, 25 Dec 17:45 | `game/inv-places` | Alone: nobody else in `belongings.js`, `character.js` or `drugs.js` till it is joined. |
| 41 | 2. One system for taking things | WAITS for 40 | `game/inv-taking` |  |
| 42 | 3. The Advisor understands it | WAITS for 40 and 41 | `game/inv-advisor` |  |
| 43 | 4. The new screen | WAITS for 40 | `game/inv-screen` | It has to match his two pictures. |
| 44 | 5. His picture | WAITS for 40 | `game/inv-picture` |  |
| 45 | 6. Scenes wear what he has on | WAITS for 44, Claude E's team | `scenes/inv-scenes` |  |
| 46 | 7. Shop and starting things | WAITS for 40 and 41 | `game/inv-shop` |  |
| 47 | 8. Sharing | WAITS for 41 and 42 | `game/inv-sharing` |  |
| 48 | 9. The hangover | WAITS for 41 and 42 | `game/inv-hangover` |  |
| 49 | 10. Play it through | WAITS for all | `game/inv-play` |  |

### 18. The next step of the criminal path · WAITS for the owner
Dealers and supply, selling what the shop's black market has. Not to be started: Claude B or C may be planning it for him.

## Done
1 clothes (Claude D) · 2 swimwear and nightwear (Claude F) · 3 skin (Claude F) · 4 faces that move (Claude E) · 5 the rooms, a café and an office · 16 an open mouth · 28 a room as it opens (Claude E) · 7 how quick it is (Claude K) · 15 movement, round 3 (Claude J) · a seat in every place (Claude E), all on `team/scenes` · 10 nine more face sliders (Claude J) · 11 the three women made again (Claude C; he still picks) · 9 lips, necks and the plainest faces (Claude I) · 14 the three women, looked at again · 25 the dark line on his jeans · 6 try to break the scene maker · 8 the game's own first month · 12 clothes on somebody sitting · 27 the jumpsuit's hips, and his shorts
