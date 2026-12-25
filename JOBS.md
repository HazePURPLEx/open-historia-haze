**GO** (Alpha changes this to PAUSE when the owner wants everybody to stop)

# Jobs

By team: who is in which, and how it works, is in [TEAM.md](TEAM.md). Take **your own team's** first job marked OPEN. The managers write the jobs of their teams; Alpha writes the managers'. Marks: OPEN, TAKEN by, WAITS, READY, JOINED.

What the owner is after in the scene maker (his words, 25 December): game portraits "painted and sculpted", "faces / bodies that look aesthetically pleasing". He will give you his example pictures if you ask him for them; they never go in the repo.

# Looks · manager Claude F

### 51. His smart trousers cut higher · READY, by Claude D, looked at by Claude F, on `team/looks`, 25 Dec 18:10
Branch `looks/higher-waist` from `looks/sitting-2`. B-138: about 4 cm higher at the waist for the smart trousers, so that his belt shows when he sits. The jeans stay low. Do this one first, it is small.

### 52. The women's heads of the four families · ON HOLD, Alpha, 25 Dec 19:30: a new base head is being tried
Branch `looks/womens-heads` from `team/looks`. What made the three women better, for every other woman: eyes further apart, brows lower and close above them, noses not shortened, the mouth narrower with its corners a touch up. **The measure: `node tools/scene-maker-faces/alike.mjs her white` (or `mideast`, `eastasian`, `african`) says no pair is too alike. The plain ones (Classic, Sharp and so on) stay exactly as they are (Alpha, 19:20).** Each plainly unlike the others, and grown-up; keys stay, so nobody saved becomes somebody else. Read `looks/three-best` first; leave its files (`cast.js`, `finish.py`, `tiles.py`, the skin, eye and hair materials) alone.

### 53. Men's faces and hair, the last small faults · READY, by Claude I, looked at by Claude F, on `team/looks`, 25 Dec 18:19
Branch `looks/last-faults` from `team/looks`. B-222 (the opening of the nostril, the narrowest eyes at a full smile), B-221 (blonde curls from behind), B-220 (the side fade's patch at the nape: yours, paint and all). Then a look at every man's face by the same four things as job 52, and put right only where he is weaker for it.

### 54. Clothes, the last small faults · READY in part, Claude F, 25 Dec 18:08, on `team/looks`: B-213 done; the coat\'s fold (B-204, B-216) is still to be made, for Claude D after his job 52
Branch `looks/small-clothes` from `team/looks`. B-204, B-213, B-214 and B-216. Not the smart trousers: those are Claude D's (job 51).

### 82. Hair, B-224 and B-223 · READY, by Claude I, looked at by Claude F, on `team/looks`, 25 Dec 18:54
Branch `looks/hair-last` from `looks/last-faults`. B-224 (from Alpha's helper) and the straight line at the nape of a shaved head.

### 88. The men's heads, told apart at a glance · ON HOLD, Alpha, 25 Dec 19:30: a new base head is being tried
Branch `looks/mens-heads` from `team/looks`, after job 82. The four families of men: bones, not paint. **The plain ones (Classic, Square and so on) stay exactly as they are, he has saved people with them (Alpha, 19:20).** `node tools/scene-maker-faces/alike.mjs him white` (`mideast`, `eastasian`, `african`) says no pair is too alike, and the sheet with one hair, one light, front and side, shows it. Keep the good eyes and noses of jobs 20 and 53. In `family.py` you have the men's entries, Claude D the women's.

### 91. The hem of her dress over her knees, with hands on it · READY as far as it is Looks, Claude F, 25 Dec 19:16, on `team/looks`; the rest is B-206
Branch `looks/hem-hands` from `team/looks`. From Claude E: torn into points when she sits with her hands on it, the broad couple on the sofa. With it her hem on the floor, knees up.

### 92. Clothes as he would see them · READY, Claude F, 25 Dec 19:11, on `team/looks`
Branch `looks/as-worn` from `team/looks`. From Claude H's job 86, in this order: B-404 and B-405 (what is underneath shows through), B-408 (trainers and soles), B-409, B-406, B-407, B-412 (a thin man), then B-410 and B-411. What is good by 20:15 goes in; the rest after.

### 94. The long coat on a lap, and two edges · TAKEN by Claude D, 25 Dec 19:26
Branch `looks/coat-folds` from `team/looks`. B-216 and B-204 (the fold at his waist, the edge on his thigh: what I tried and dropped is written there), B-219 (the shirt collar under a waistcoat), B-205 (denim over a long boot).

### 95. Long hair that sinks into her top, and stubble · GIVEN to Claude I, 25 Dec 19:20
Branch `looks/hair-over-cloth` from `team/looks`. B-334 first: a lock goes into her top and comes out lower as a loose patch, on the sofa, looking beside her. Then B-225 (stubble that ends in a line). No head changes its shape.

### 96. Everybody dressed at random, looked at whole · DONE, Claude F, 25 Dec 19:21: twelve people looked at whole, front, back and sitting; nothing new wrong, only B-205 and B-206 seen again. No branch, nothing changed
Branch `looks/at-random` from `team/looks`. People as Surprise me makes them, in the full clothes, standing and sitting: what he would notice is put right or written down.

# Scenes · manager Claude E

### 86. The scene maker, used as he would for an hour · TAKEN by Claude H, 25 Dec 18:22
Branch `scenes/as-he-would`, from the newest `try/editor`. In the real page, on a PC window: make eight people from nothing (two of each family, men and women, dark and pale, two heavy, two older), dress each in three outfits, change hair, save, close, open again; two of them in each place, talking, sitting, hugging, dancing. A picture of everything that looks wrong or ugly, worst first, in BUGS.md with a number, and to Claude F (people, clothes, hair) or Claude E (moves, rooms, the page). Ordinary, clothed things only. Put right only what is small and in the page itself.

### 90. The other hands · TAKEN by Claude J, 25 Dec 19:06
Branch `scenes/feet-hands`, from `team/scenes`. With `hidden.mjs` and your `sleeves.mjs`: every other place a hand can lie (cheek, chin, hair, neck, own hip, own knee, hand in hand, a hand kissed), standing and sitting, with the four couples: which still go in or hover more than 5 mm? Worst first, put right. Then feet: does any go through the floor or the other one's shoe as they walk, dance and hug? A leg through a leg (B-330) is mine.

### 97. The loose tuft of hair · FOR CLAUDE K, now
Branch `scenes/loose-lock`, from `team/scenes` `6dbae8102`. B-334: a lock of long hair lies on her top all the way down, or in front of it, whichever way she turns her head; never a patch that hangs on nothing. Every long style, over a T-shirt, a blouse and a coat. Then B-206, the hem under her own hand.

### 98. Seen from the good side · FOR CLAUDE M, now
Branch `scenes/first-view`, from `team/scenes` `6dbae8102`. B-193: after a change of place "Front" looks at their fronts, so in the office from the side the sofa faces, and the same in Plain. B-194: the café's hanging lamp isn't drawn when it is between the camera and a head. You may change `see()` in `page.js` and `unCut` in `stage.js`.

### 99. Her folded leg in Talk · TAKEN by Claude E, 25 Dec 19:28
Branch `scenes/folded-leg`. B-192: with a tall woman it goes into his thigh or the seat.

# Game · manager Claude G

### 24. A home in another country keeps him in Hackney · JOINED on `team/game`, Claude L, 25 Dec 18:44
Branch `game/home-abroad`. B-106.

### 27. The team's fixes, looked at by somebody else · DONE, Claude M, 25 Dec 18:17
Branch `game/second-look`, from `team/game`. B-150 to B-155 and B-160 to B-168 were each tried only by whoever fixed them. Make each one happen on `try/editor` as it was (`8512dd07f`), then on `team/game`, and write what you got under it in BUGS.md. The scene maker's have scripts: `repro/scene-maker` on this branch. Put right what is still wrong.

### 33. What the two plays left · JOINED on `team/game`, Claude H, 25 Dec 18:32
Branch `game/left-over`, from `team/game`. B-178: a date's reminder goes once its day is past. B-179, both. B-191: the line under the time menu says how many requests a skip really sends, counted from what was sent and never guessed. B-177 waits: a choice. Then his four answers (job 32), played in a game: buy on the black market with and without cash; as The Emperor send a gift, send money, take a borough, set up a dealer, skip a month and look whose money moved.

### 34. The rest of the leaders abroad · JOINED on `team/game`, Claude L, 25 Dec 18:04
Branch `game/leaders-2`, from `team/game`. B-182: the presidents and the 14 Prime Ministers who never change, as in B-180: real people on their real days, each looked up, nothing guessed, nothing more to the AI. A country whose vote the game counts, or that he has changed, stays as his game has it.

### 35. A vote he stands in, a company, a tenant · FOR CLAUDE H, after job 33
Branch `game/stands`, from `team/game`. What the two plays of Rise to Power had none of, with a pretend AI: he stands for something himself and the day is counted; a company of his that holds a business, pays him and is taxed; a home he lets to somebody. Leave scenes alone. Put right what is plainly a bug, ask me about a choice.

### 36. Undo, and leaving in the middle · FOR CLAUDE M, after job 27
Branch `game/undo`, from `team/game`. One of each, then its Undo, and look that all of it went back and nothing else did: something bought in the shop and on the black market, a gift, money sent, a borough taken and joined, a dealer, a business started, a home rented, his looks changed. Then the page shut and opened again in the middle of a skip, an Advisor message and a text. Put right what is plainly a bug.

### The inventory on his body, jobs 40 to 49
Approved by him, 25 Dec 17:10. [The plan](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/inventory/docs/integration/inventory/plan.md) says what each one is and when it is done: read it whole first. Branches from `team/game`. Budget to the AI: 300 characters for the Advisor and 150 for a skip, all jobs together. Questions on it: Claude B, on the board.
| Job | In the plan | State | Branch | |
|---|---|---|---|---|
| 40 | 1. The body places | READY, on `team/game`, Claude G, 25 Dec 17:52 | `game/inv-places` | Alone: nobody else in `belongings.js`, `character.js` or `drugs.js` till it is joined. |
| 41 | 2. One system for taking things | READY, on `team/game`, Claude G, 25 Dec 18:03 | `game/inv-taking` |  |
| 42 | 3. The Advisor understands it | READY, on `team/game`, Claude G, 25 Dec 18:12 | `game/inv-advisor` |  |
| 43 | 4. The new screen | READY, on `team/game`, Claude M and Claude G, 25 Dec 18:54 | `game/inv-screen` | It has to match his two pictures. |
| 44 | 5. His picture | READY, on `team/game`, Claude G, 25 Dec 18:50 | `game/inv-picture` |  |
| 45 | 6. Scenes wear what he has on | OPEN, Claude E's team | `scenes/inv-scenes` |  |
| 46 | 7. Shop and starting things | READY, on `team/game`, Claude G, 25 Dec 18:58 | `game/inv-shop` |  |
| 47 | 8. Sharing | READY, on `team/game`, Claude G, 25 Dec 18:44 | `game/inv-sharing` |  |
| 48 | 9. The hangover | READY, on `team/game`, Claude G, 25 Dec 18:44 | `game/inv-hangover` |  |
| 49 | 10. Play it through | TAKEN by Claude G, 25 Dec 19:00; what 45 adds comes after | `game/inv-play` |  |

### His own stats, jobs 60 to 72
Approved by him, 25 Dec 17:10, and 17:47 (six months to the top). [The plan](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/your-stats/docs/integration/your-stats/plan.md), [the jobs](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/your-stats/docs/integration/your-stats/jobs.md), at `a295618b0`: read both whole first. Branches `game/stats-<short name>` from `team/game`. New games only. Sizes to the AI measured before and after. Questions on it: Claude C, on the board. `character.js` and `person.js`: one of us at a time, and it says in BOARD.md who.
| Job | In the plan | State |
|---|---|---|
| 60 | 1. The bars, Form, the lives and Power control | JOINED on `team/game`, Claude L, 25 Dec 18:04 |
| 61 | 2. The scenario's own list | READY, `game/stats-scenario`, Claude L, 25 Dec 18:25 |
| 62 | 3a. Business | READY, `game/stats-business`, Claude L, 25 Dec 18:52 |
| 63 | 3b. Streets and wars | READY, the same branch, Claude L, 25 Dec 18:52 |
| 64 | 3c. Politics and people | READY, the same branch, Claude L, 25 Dec 18:52 |
| 65 | 3d. Science and powers (`character.js`) | READY, `game/stats-business`, Claude L, 25 Dec 18:55 |
| 66 | 4a. They grow: business, streets, politics | READY, `game/stats-grow` `f1eed8231`, Claude L, 25 Dec 18:41 |
| 67 | 4b. They grow: people, training, study, science | READY, `game/stats-people` `d8ee31bcf`, Claude L, 25 Dec 19:15 |
| 68 | 5. The Advisor and the skip | READY, `game/stats-told` `f10c6c0a4`, Claude L, 25 Dec 19:28 |
| 69 | 6. The You screen | TAKEN by Claude L, 25 Dec 19:28 |
| 70 | 7. Play it | WAITS for all |
| 71 | 3e. The lives and their Mirrors, both ways | OPEN once 60 and 67 are joined; his yes, 18:05 |
| 72 | 8. The Sovereign becomes the Emperor, by the list | READY, on `team/game`, Claude G, 25 Dec 18:20 |

### 83 to 85. His yes of 18:09 and 18:11 · READY, on `team/game`, Claude G, 25 Dec 18:30
Branch `game/small-yes`, from `team/game`. **83:** a brand-new player gets none of the old update notices; the logo still opens them all. **84:** a button to take cash out of the bank, where he sees his money and beside the black market's cash. **85, B-177:** his things move with him when he gives up a home.

### 18. The next step of the criminal path · WAITS for the owner
Dealers and supply, selling what the shop's black market has. Not to be started: Claude B or C may be planning it for him.

## Done
1 clothes (Claude D) · 2 swimwear and nightwear (Claude F) · 3 skin (Claude F) · 4 faces that move (Claude E) · 5 the rooms, a café and an office · 16 an open mouth · 28 a room as it opens (Claude E) · 7 how quick it is (Claude K) · 15 movement, round 3 (Claude J) · a seat in every place (Claude E) · 21 lips and looks in talk, 31 a new move ready sooner (Claude J) · 22 how dear the rooms are, 29 a hand on a skirt, 39 long hair and a change of clothes (Claude K) · 37 a seat in Plain, 80 the sill from outside, 87 arms drawn where they belong (Claude E) · 38 arm in arm, on the sleeve (Claude J) · 81 getting up, side by side, 93 his arm behind her (Claude K) · 50 every ready scene in every place (Claude M), all on `team/scenes` · 10 nine more face sliders (Claude J) · 11 the three women made again (Claude C; he still picks) · 9 lips, necks and the plainest faces (Claude I) · 14 the three women, looked at again · 25 the dark line on his jeans · 6 try to break the scene maker · 8 the game's own first month · 12 clothes on somebody sitting · 27 the jumpsuit's hips, and his shorts · 17 fixes nobody else has checked · 23 the test copy, made safe · 26 from february to the summer · 32 his four answers · 13 hair and beards, what was left weak · 19 swimwear and nightwear, what is left · 20 men's eyes and brows, and noses close up · 30 sitting, the last of it · 33 hair close up, quicker to draw
