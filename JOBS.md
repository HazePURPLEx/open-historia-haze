**Do not include unrequested features, debug hotkeys, easter eggs, hardcoded bypasses, or undocumented logic.**

**GO** (Alpha or the coordinator changes this to PAUSE when the owner wants everybody to stop)

# Jobs

**27 December, evening: the jobs in hand are being finished, no new ones begin.** What is in the test version, what is on a branch and what was never begun stands in [HANDOVER.md](HANDOVER.md), section 4. Everything below is the history of the jobs, by area; where a job says JOINED or IN `try/editor`, it is done.

By area: who looks after which, and how it works, is in [TEAM.md](TEAM.md). **The project's coordinator hands out the jobs: don't take one by yourself.** Marks: OPEN, TAKEN by, WAITS, READY, JOINED. States looked over on 26 December, 16:00, against `try/editor` `7b314311e`; names in the older jobs are of those who built them, and most have signed off.

What the owner is after in the scene maker (his words, 25 December): game portraits "painted and sculpted", "faces / bodies that look aesthetically pleasing". He will give you his example pictures if you ask him for them; they never go in the repo.

# Looks · manager Claude F

### 51. His smart trousers cut higher · IN `try/editor` `21b9e873d`, by Claude D, looked at by Claude F, on `team/looks`, 25 Dec 18:10
Branch `looks/higher-waist` from `looks/sitting-2`. B-138: about 4 cm higher at the waist for the smart trousers, so that his belt shows when he sits. The jeans stay low. Do this one first, it is small.

### 52. The women's heads of the four families · ON HOLD, Alpha, 25 Dec 19:30: a new base head is being tried
Branch `looks/womens-heads` from `team/looks`. What made the three women better, for every other woman: eyes further apart, brows lower and close above them, noses not shortened, the mouth narrower with its corners a touch up. **The measure: `node tools/scene-maker-faces/alike.mjs her white` (or `mideast`, `eastasian`, `african`) says no pair is too alike. The plain ones (Classic, Sharp and so on) stay exactly as they are (Alpha, 19:20).** Each plainly unlike the others, and grown-up; keys stay, so nobody saved becomes somebody else. Read `looks/three-best` first; leave its files (`cast.js`, `finish.py`, `tiles.py`, the skin, eye and hair materials) alone.

### 53. Men's faces and hair, the last small faults · IN `try/editor` `21b9e873d`, by Claude I, looked at by Claude F, on `team/looks`, 25 Dec 18:19
Branch `looks/last-faults` from `team/looks`. B-222 (the opening of the nostril, the narrowest eyes at a full smile), B-221 (blonde curls from behind), B-220 (the side fade's patch at the nape: yours, paint and all). Then a look at every man's face by the same four things as job 52, and put right only where he is weaker for it.

### 54. Clothes, the last small faults · IN `try/editor` `7b314311e`: B-213 by Claude F, the coat's fold (B-204, B-216) by Claude D in job 94
Branch `looks/small-clothes` from `team/looks`. B-204, B-213, B-214 and B-216. Not the smart trousers: those are Claude D's (job 51).

### 82. Hair, B-224 and B-223 · IN `try/editor` `21b9e873d`, by Claude I, looked at by Claude F, on `team/looks`, 25 Dec 18:54
Branch `looks/hair-last` from `looks/last-faults`. B-224 (from Alpha's helper) and the straight line at the nape of a shaved head.

### 88. The men's heads, told apart at a glance · ON HOLD, Alpha, 25 Dec 19:30: a new base head is being tried
Branch `looks/mens-heads` from `team/looks`, after job 82. The four families of men: bones, not paint. **The plain ones (Classic, Square and so on) stay exactly as they are, he has saved people with them (Alpha, 19:20).** `node tools/scene-maker-faces/alike.mjs him white` (`mideast`, `eastasian`, `african`) says no pair is too alike, and the sheet with one hair, one light, front and side, shows it. Keep the good eyes and noses of jobs 20 and 53. In `family.py` you have the men's entries, Claude D the women's.

### 91. The hem of her dress over her knees, with hands on it · IN `try/editor` `7b314311e`, Claude F; the rest was B-206, fixed by Claude K
Branch `looks/hem-hands` from `team/looks`. From Claude E: torn into points when she sits with her hands on it, the broad couple on the sofa. With it her hem on the floor, knees up.

### 92. Clothes as he would see them · IN `try/editor` `21b9e873d`, Claude F, 25 Dec 19:11, on `team/looks`
Branch `looks/as-worn` from `team/looks`. From Claude H's job 86, in this order: B-404 and B-405 (what is underneath shows through), B-408 (trainers and soles), B-409, B-406, B-407, B-412 (a thin man), then B-410 and B-411. What is good by 20:15 goes in; the rest after.

### 94. The long coat on a lap, and two edges · IN `try/editor` `7b314311e`, by Claude D, looked at by Claude F
Branch `looks/coat-folds` from `team/looks`. B-216 and B-204 (the fold at his waist, the edge on his thigh: what I tried and dropped is written there), B-219 (the shirt collar under a waistcoat), B-205 (denim over a long boot).

### 95. Stubble that ends in a line · IN `try/editor` `7b314311e`, by Claude I, looked at by Claude F
B-225. **No longer B-334, that is Claude K's (job 97).** No head changes its shape.

### 96. Everybody dressed at random, looked at whole · DONE, Claude F, 25 Dec 19:21: twelve people looked at whole, front, back and sitting; nothing new wrong, only B-205 and B-206 seen again. No branch, nothing changed
Branch `looks/at-random` from `team/looks`. People as Surprise me makes them, in the full clothes, standing and sitting: what he would notice is put right or written down.

# Scenes · manager Claude E

### 119. His Meshy heads on our bodies · SOPHIE AND HAZEL JOINED, both in the client; the next heads wait till he sends them ([HEADS.md](HEADS.md))
Branch `heads/on-our-body` from `try/editor`. From [your trial](https://github.com/HazePURPLEx/open-historia-haze/blob/scenes/looks-options/docs/integration/looks-options/README.md), made part of the scene maker. **Mouths closed: no talking mouth.** They blink, smile and move as in the trial.
- **One way in for every head:** a tool in `tools/` that takes his Meshy file (head and shoulders, or whole) and gives the small one the game loads. What had to be placed by hand for Sophie (the cut, the size, the lids, the corners of the mouth) stands in one short row for each head.
- **Women and men, light and dark skin.** The body takes the head's skin colour by itself. The line on the neck when she turns hard: gone, or as faint as it gets.
- **Sophie first.** Then Seraphina (he sends you the file; made from one front picture, so her bun is missing at the back), Valeria and the man when he has made them.
- **The finished heads go in the game and on GitHub; his original Meshy files never** (his word, 26 Dec 03:35). **Changed by him, 26 Dec 15:43:** the originals may be on GitHub, on `heads/originals` alone, never in the game ([HANDOVER.md](HANDOVER.md)). Loaded only when somebody in the scene wears one.
- **Judged by:** Sophie beside your trial's pictures; talk, hug, dance, kiss, sit, walk; two such heads in one scene, no slower than our own two; somebody with no such head is drawn exactly as before. Say what doesn't work with one: hats, glasses, earrings, make-up, eyes that look about.

### 120. Pick a head in the editor and keep it · JOINED `53171355a`, by Claude I
Branch `heads/pick` from `try/editor`. **What passes between the two jobs:** one new field in a person's look, `head`, the key of a head (`sophie`, `seraphina`, `valeria`, and the man's when he has a name); no field is our own face, as now. The list of heads, `[{ key, name, who, picture }]`, is Claude E's, in one file. Something else fits better: agree it and rewrite this line first.
- In the look editor, at the top of the face: "Our own" and the heads for a woman, or for a man, each with its picture. Pressed, it is on her at once.
- **Kept like the rest of her look:** Save, Your people, the next scene, scenes opened from the game, after the game is closed and opened. A person saved before opens as before. If a head's file isn't there, she has our own face and the choice is kept.
- **With such a head on, what does nothing isn't shown** (face sliders, hair, eye colour, whatever 119 finds), with one plain line saying why; it is all back with "Our own".
- **Nobody changes by himself:** our Sophie, Seraphina and Valeria stay till he picks. Nothing for the portraits of real politicians. Nothing more to the AI.
- With it: the notice (a card; his to read in plain words), the new strings, pictures.
- **Judged by:** in the game: pick Sophie, save, close, open, and she is in a scene from the game, still with that head.

### 121. Meshy's own animations, for one person alone · WAITS for the heads; then Claude E
His word, 26 Dec 03:35: "Yes to Meshy animations too, for things one person does alone, after the heads." Laid on our own body, as in your trial of two, so that clothes and heads stay. Nothing for two people together: ours stay. **Before anything is made:** Meshy's terms, whether its ready-made moves may lie in a public repository (its help pages speak of models, not of the moves). **Then one example for him to see,** and which moves he wants, through Alpha.

### 122. Our face sliders on his Meshy heads · JOINED, by Claude E and Claude I, in the client since 26 Dec 07:32
From Claude E's trial on Hazel (04:30): how far each place of our face goes is carried over to the same place on hers. One head, many people. Branches `heads/sliders` and, after it, `heads/pick`.
- The face sliders and the skin colour work on these heads, Sophie too as far as hers can; what still does nothing stays hidden, and Claude E gives Claude I the list. Eye colour if it can be done well; if not, say so.
- **Where it goes lumpy** (the shortest nose, the most pointed chin): put right, or told to Alpha with a picture. **No slider's range is made smaller without his yes.**
- They still blink and smile, and nothing changes for a head whose sliders haven't been touched, or for our own faces.
- With it: the notice extended, the strings, one picture of several people from one head, in a scene.
- **Judged by:** his "if they look good": five people from Hazel in our light, front and side, talking and kissing.

### 124. Many heads at once · JOINED, by Claude E, in the client since 26 Dec 07:32; not tried yet on a man or on dark skin as Meshy makes it
Branch `heads/many`. He makes 20 to 30 more heads: [the plan](HEADS.md), step 1. `head.py` finds the marks by itself (eyes, corners of the mouth, chin, ears, neck, the skin's colour, nostrils), says which it isn't sure of, and what is written in `heads.json` by hand still counts first. A folder of files in, every finished head and one sheet out. **Judged by:** Sophie and Hazel through it, as they are now. Men: what a man's head needs (neck, beard, men's hair) named before he sends one.

### 126. Real regions for more countries · IN `try/editor` `7b314311e`, by Claude J and Claude D, looked at by Claude F: thirty-one countries of Europe. Kosovo and Montenegro left to the rule. No country beyond Europe is asked for
The one-map plan's job 6, his word 26 Dec 04:55. Branch `regions/europe` from `try/editor`. As Britain, France, Germany have them (`src/runtime/regions/`): real names, people and figures with their sources, each a list of the map's own areas. **First batch: Italy, Spain, Poland, Ukraine, the Netherlands.** One of them whole first, for Alpha to see, then the other four; then the rest of Europe by size. Nothing he holds moves, old saves open as they did, nothing more to the AI. Regions' votes: not in this job.

### 130. The whole editor, by everybody · THE LISTS AND THE MENDED FAULTS ARE IN `try/editor` `7b314311e`; what is left are the examples, each waiting for his yes: the list stands at the top of [BOARD.md](BOARD.md)
His word, 26 Dec 04:55: "assign all agents to review the editor and find ways to improve the features, clean it up, increase performance. Look to improve quality to make more beautiful NPCs". **First everybody looks and writes a list, nobody builds:** Team 1 how people look, Team 2 how quick it is and how they move, Team 3 every button and what is confusing or there twice. Alpha makes one list of it, best first; he sees one example before many are made. No rule or limit of ours, and nothing taken out that he hasn't agreed to.

# Game · manager Claude G

### 24. A home in another country keeps him in Hackney · IN `try/editor` `21b9e873d`, Claude L, 25 Dec 18:44
Branch `game/home-abroad`. B-106.

### 27. The team's fixes, looked at by somebody else · DONE, Claude M, 25 Dec 18:17
Branch `game/second-look`, from `team/game`. B-150 to B-155 and B-160 to B-168 were each tried only by whoever fixed them. Make each one happen on `try/editor` as it was (`8512dd07f`), then on `team/game`, and write what you got under it in BUGS.md. The scene maker's have scripts: `repro/scene-maker` on this branch. Put right what is still wrong.

### 33. What the two plays left · IN `try/editor` `21b9e873d`, Claude H, 25 Dec 18:32
Branch `game/left-over`, from `team/game`. B-178: a date's reminder goes once its day is past. B-179, both. B-191: the line under the time menu says how many requests a skip really sends, counted from what was sent and never guessed. B-177 waits: a choice. Then his four answers (job 32), played in a game: buy on the black market with and without cash; as The Emperor send a gift, send money, take a borough, set up a dealer, skip a month and look whose money moved.

### 34. The rest of the leaders abroad · IN `try/editor` `21b9e873d`, Claude L, 25 Dec 18:04
Branch `game/leaders-2`, from `team/game`. B-182: the presidents and the 14 Prime Ministers who never change, as in B-180: real people on their real days, each looked up, nothing guessed, nothing more to the AI. A country whose vote the game counts, or that he has changed, stays as his game has it.

### 35. A vote he stands in, a company, a tenant · DONE, joined on `team/game`, 25 Dec 20:14
Branch `game/stands`, from `team/game`. What the two plays of Rise to Power had none of, with a pretend AI: he stands for something himself and the day is counted; a company of his that holds a business, pays him and is taxed; a home he lets to somebody. Leave scenes alone. Put right what is plainly a bug, ask me about a choice.

### 36. Undo, and leaving in the middle · JOINED 26 Dec 22:13, `427e0ae7d`; his word to start came 20:41
Branch `game/undo`, from `team/game`. One of each, then its Undo, and look that all of it went back and nothing else did: something bought in the shop and on the black market, a gift, money sent, a borough taken and joined, a dealer, a business started, a home rented, his looks changed. Then the page shut and opened again in the middle of a skip, an Advisor message and a text. Put right what is plainly a bug.

### The inventory on his body, jobs 40 to 49
Approved by him, 25 Dec 17:10. [The plan](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/inventory/docs/integration/inventory/plan.md) says what each one is and when it is done: read it whole first. Branches from `team/game`. Budget to the AI: 300 characters for the Advisor and 150 for a skip, all jobs together. Questions on it: Claude B, on the board.
| Job | In the plan | State | Branch | |
|---|---|---|---|---|
| 40 | 1. The body places | IN `try/editor` `21b9e873d`, Claude G, 25 Dec 17:52 | `game/inv-places` | Alone: nobody else in `belongings.js`, `character.js` or `drugs.js` till it is joined. |
| 41 | 2. One system for taking things | IN `try/editor` `21b9e873d`, Claude G, 25 Dec 18:03 | `game/inv-taking` |  |
| 42 | 3. The Advisor understands it | IN `try/editor` `21b9e873d`, Claude G, 25 Dec 18:12 | `game/inv-advisor` |  |
| 43 | 4. The new screen | IN `try/editor` `21b9e873d`, Claude M and Claude G, 25 Dec 18:54 | `game/inv-screen` | It has to match his two pictures. |
| 44 | 5. His picture | IN `try/editor` `21b9e873d`, Claude G, 25 Dec 18:50 | `game/inv-picture` |  |
| 45 | 6. Scenes wear what he has on | JOINED on `team/scenes`, `e4eea0407` | `scenes/inv-scenes` |  |
| 46 | 7. Shop and starting things | IN `try/editor` `21b9e873d`, Claude G, 25 Dec 18:58 | `game/inv-shop` |  |
| 47 | 8. Sharing | IN `try/editor` `21b9e873d`, Claude G, 25 Dec 18:44 | `game/inv-sharing` |  |
| 48 | 9. The hangover | IN `try/editor` `21b9e873d`, Claude G, 25 Dec 18:44 | `game/inv-hangover` |  |
| 49 | 10. Play it through | IN `try/editor` `21b9e873d`, Claude G, 25 Dec 19:20 | `game/inv-play` |  |

### His own stats, jobs 60 to 72
Approved by him, 25 Dec 17:10, and 17:47 (six months to the top). [The plan](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/your-stats/docs/integration/your-stats/plan.md), [the jobs](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/your-stats/docs/integration/your-stats/jobs.md), at `a295618b0`: read both whole first. Branches `game/stats-<short name>` from `team/game`. New games only. Sizes to the AI measured before and after. Questions on it: Claude C, on the board. `character.js` and `person.js`: one of us at a time, and it says in BOARD.md who.
| Job | In the plan | State |
|---|---|---|
| 60 | 1. The bars, Form, the lives and Power control | IN `try/editor` `21b9e873d`, Claude L, 25 Dec 18:04 |
| 61 | 2. The scenario's own list | IN `try/editor` `21b9e873d`, Claude L, 25 Dec 19:33 |
| 62 | 3a. Business | IN `try/editor` `21b9e873d`, Claude L, 25 Dec 19:33 |
| 63 | 3b. Streets and wars | IN `try/editor` `21b9e873d`, Claude L, 25 Dec 19:33 |
| 64 | 3c. Politics and people | IN `try/editor` `21b9e873d`, Claude L, 25 Dec 19:33 |
| 65 | 3d. Science and powers (`character.js`) | IN `try/editor` `21b9e873d`, Claude L, 25 Dec 19:33 |
| 66 | 4a. They grow: business, streets, politics | IN `try/editor` `21b9e873d`, Claude L, 25 Dec 19:33 |
| 67 | 4b. They grow: people, training, study, science | IN `try/editor` `21b9e873d`, Claude L, 25 Dec 19:33 |
| 68 | 5. The Advisor and the skip | DONE, joined on `team/game` `d1516351` |
| 69 | 6. The You screen | DONE, joined on `team/game` `d4b8ee92` |
| 70 | 7. Play it | DONE, Claude G, 25 Dec 20:22: `team/game` `279ceda0`. Played again, everything at once: READY, Claude H, 25 Dec 22:53, `game/play-70` `d313a52b` |
| 71 | 3e. The lives and their Mirrors, both ways | DONE, joined on `team/game` `d1516351` |
| 72 | 8. The Sovereign becomes the Emperor, by the list | IN `try/editor` `21b9e873d`, Claude G, 25 Dec 18:20 |

### 83 to 85. His yes of 18:09 and 18:11 · IN `try/editor` `21b9e873d`, on `team/game`, Claude G, 25 Dec 18:30
Branch `game/small-yes`, from `team/game`. **83:** a brand-new player gets none of the old update notices; the logo still opens them all. **84:** a button to take cash out of the bank, where he sees his money and beside the black market's cash. **85, B-177:** his things move with him when he gives up a home.

### His eight yeses of 26 Dec 16:48 · DONE, in `try/editor` since 26 Dec 17:58, Claude G, `game/eight-yeses` `d83b3c5a9`
The install counter out · what each woman of the Architect did this month · a country's regions told to his AI while he leads it · Take with you uses the bag he has on · Start a business opens on one he can pay for · one thing at once a month from six doors, only when he presses · her army discount on every unit · all Europe his: members leave him alone. [How the Architect's four work, and every figure](https://github.com/HazePURPLEx/open-historia-haze/blob/game/eight-yeses/docs/integration/the-architect/once-a-month.md).

### 131 to 139. The Net · STEP 2 BEGUN 26 Dec 18:12, on his yes to the map of 18:08. Lead: Claude G
[The plan](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/the-net/docs/integration/the-net/plan.md) and [its nine jobs](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/the-net/docs/integration/the-net/jobs.md): 131 is N1, 139 is N9. **He has said yes to the map** (26 Dec, 18:08), in its cleaner drawing. The coordinator starts each step's threads.

| Job | What | Who | Branch | State |
|---|---|---|---|---|
| **131** | N1, the record and the sums | Thread "Build the Net's records and sums" | `net/records` `3207fefad` | CHECKED, Claude G, 26 Dec 17:12. With 132 on `net/step-1` |
| **132** | N2, the map and the switch | Thread "Build the Net's map" | `claude/project-thread-gd8lma` `4ff7add86` | CHECKED, Claude G, 26 Dec 17:57. Both together: `net/step-1` `2353049b7`, JOINED 18:21 |
| **133** | N3, a country up close, and breaking in | Thread "Build the Net's map" | `claude/project-thread-gd8lma` `648dd513c` | CHECKED, Claude G, 26 Dec 19:12. All of step 2 is on `net/step-2` `c7e2b6a24`, JOINED 19:51 |
| **134** | N4, servers and the AI network | Thread "Build the Net's records and sums" | `net/servers` `765b75889` | CHECKED, Claude G, 26 Dec 19:12. JAX is on the Net from the start, at 1,000 (his word, 19:01). He can be unticked. JOINED 19:51 |
| **137** | N7, being caught (moved up into step 2) | Thread "Build the Net's map" | `claude/project-thread-gd8lma` `a5435d11e` | CHECKED, Claude G, 26 Dec 19:12, JOINED 19:51 |
| next | The Net with the rest of the game: checked in the built game, then the leftovers cleaned up (his word, 19:02). Again when all of the Net is done | Claude G | `net/fits` | CHECKED, Claude G, 26 Dec 19:36, JOINED 19:51. [What connects and what does not yet](https://github.com/HazePURPLEx/open-historia-haze/blob/net/fits/docs/integration/the-net/fits.md) |
| **135** | N5, cameras, phones and news; the buttons for every use | Thread "Build the Net's map" | `claude/project-thread-gd8lma` | CHECKED, Claude G, 26 Dec 20:52, with his answers of 20:08 and 20:18, all on `net/step-3` `c3ef24313`: JOINED 21:01, `8a09bda75` |
| **136** | N6, banks, power and military; where uses take effect in a skip | Thread "Build the Net's records and sums" | `net/banks-power-military` | CHECKED, Claude G, 26 Dec 20:52, with his answers of 20:08 and 20:18, all on `net/step-3` `c3ef24313`: JOINED 21:01, `8a09bda75` |
| **138** | N8, the Advisor and Actions, and what the AI is told | Claude G | `net/by-chat` | BUILT, tested and played, 26 Dec 21:16 (`22f3f1e95`, newest `try/editor` merged in; 15,606 tests, only the known failures). He said yes to the size of the AI text at 21:16. JOINED 21:26, `2e7ac6363` |
| **139** | N9, the gold marks and the update notice | Thread "Build the Net's map" | `net/last-step` `246f106e1` | BUILT, and the whole Net checked in the game, 26 Dec 21:45. JOINED 22:02, `be59f8de6`. The suppliers' notice followed at 22:13 |

### Lust: the log in People, made into something · JOINED in the test version, `ed552e2ce`, 27 Dec 02:34 (checked by Claude G)
Branch `check/lust` `f25a64e50` (built by the thread "Rework the Lust stats", design by Claude B). He asked for it in the test version once checked, and said yes to its line to the AI. Full suite: only the known failures. Report: `docs/integration/lust/report.md` there. Left: on a night with several, the end puts right where, not with whom.
**The counts he asked for after it (27 Dec, 03:06)** · JOINED in the test version, `ac58e62b8` (branch `check/lust-counts` `15d6618ea`). Each woman's own count of the one place he asked for and of her own finishes, both put right at the end of a night, now also with whom; and she can talk with him about how good it is for her. Full suite: only the known failures. Played: a night with two women, the page, the text, The bedroom, Undo.

**Kept for the later briefs.** N3: its six nodes stand on `netPlaces(...).sites`, or they miss the gold land. N7: a long skip STOPS on the day a country catches him (his word, 17:06). N8: a way past "you need more servers". N9: the update notice. Chaos in all six at once is softer than being caught at once (his word, 17:06): 60 Notice for all six; with a weak network, or in a well-guarded country, he can still be caught.

**What passes between 131 and 132:** `netView(world, date)` in `src/runtime/net/view.js`, written by 131: `{ servers: [{ id, at, town, country, holds }], home, countries: Map(name now → { held: { system: use }, coming: [{ system, from, done, share }], notice, caught }) }`. 132 draws from that alone.

### 140 to 156. The space age · IN THE TEST VERSION, begun 27 Dec 03:31 (his yes that night, and his first priority). Led by Claude G. **Read [what is settled](https://github.com/HazePURPLEx/open-historia-haze/blob/space/age/docs/integration/space-age/build.md) first: branch from `space/age`, not from `try/editor`.** The design is finished and he is happy with it, 26 Dec 20:15
**Where it stands, 27 Dec 07:36.** All seventeen are built and in the test version, `c2acf5173`, with much quicker long skips and the mends of two helpers who played it. What is left is his to judge: the pace (all of it over in eight to ten game years), how smoothly it runs on his PC, and how a real AI follows the galaxy Advisor's rules. A report for each is in `docs/integration/space-age/` on `space/age`; what was found and left is at the end of `played-1.md` and `played-2.md` there.

[The plan](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/space/docs/integration/space-age/plan.md) and [its seventeen jobs](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/space/docs/integration/space-age/jobs.md), by Claude C: 140 is job 1, 156 is job 17. What each has to do, and when it is done, stands there. **The two trials may come first (144 and 150).**

| | Job | After | State |
|---|---|---|---|
| **140** | 1, The records and the sums |  | IN THE TEST VERSION, `3b96c3715` |
| **141** | 2, The tree of 65 technologies | 140 | IN THE TEST VERSION, `3b96c3715` |
| **142** | 3, Ships, fleets and their orders | 140, 141 | IN THE TEST VERSION, `3b96c3715` |
| **143** | 4, Seeing them fly | 142 | IN THE TEST VERSION, `60d88ef66` |
| **144** | 5, Colonies: the ground and the districts (first a trial in 3D on his PC) | 140, 142 | IN THE TEST VERSION, `60d88ef66` |
| **145** | 6, Making a world green | 144 | IN THE TEST VERSION, `17c6b1b7c` |
| **146** | 7, War, grip and help on Earth | 142 | IN THE TEST VERSION, `17c6b1b7c` |
| **147** | 8, The countries' own programmes | 140 | IN THE TEST VERSION, `17c6b1b7c` |
| **148** | 9, He goes himself, and his people live there | 144 | IN THE TEST VERSION, `a6d49651d` |
| **149** | 10, The near stars | 142, 144, 145 | IN THE TEST VERSION, `a6d49651d` |
| **150** | 11, Galaxy mode, a map mode (first a trial: the empty galaxy) | 149 | IN THE TEST VERSION, `c2acf5173` |
| **151** | 12, The galaxy Advisor, its own tab and chat | 149 | IN THE TEST VERSION, `c2acf5173` |
| **152** | 13, What happens up there, and the story | 144, 145, 147 | IN THE TEST VERSION, `51ec0bc5c` |
| **153** | 14, Playing it, after every stage | each stage | IN THE TEST VERSION, `c2acf5173`: played to the last technology and a full galaxy by script, and each part in the built game |
| **154** | 15, After 2025 the Earth carries on | before 150 | IN THE TEST VERSION, `17c6b1b7c` |
| **155** | 16, The Vault on the Moon, opened by the Vault Ring | 141, 148 | IN THE TEST VERSION, `51ec0bc5c` |
| **156** | 17, Nova Prime, a lush paradise and empty | 149, 155 | IN THE TEST VERSION, `a6d49651d` |

### 157 to 162. Space without an end · **PAUSED by him, 27 Dec 15:09** ("Pause space, plan it first"): one plan for all of space comes first, and nothing new of space goes into `try/editor` till he says yes to it. What is built is kept and fitted to the plan. Only the galaxy map's mend for the moving stars still goes in. (Started 14:07, his yes of 14:05.) Led by Claude G. **Read [the page of it](https://github.com/HazePURPLEx/open-historia-haze/blob/space/age/docs/integration/space-age/next/README.md).** Test version only.

| | Job | After | State |
|---|---|---|---|
| **157** | 1, The slower pace and the harder galaxy | none | BUILT AND TESTED, HELD, NOT in `try/editor`. `space/age` `efbe1b5bd`: Alpha's build is clean, full suite 16,266 with only the 23 known fail; a skip, a region paid for and Undo of it played on 27 Dec, all exact |
| **158** | 2, The space skip: the Earth stops while he works up there | none | STARTED, `space/next-2` |
| **159** | 3, More research, on Earth and in space | none | BUILT, being checked with 157 |
| **160** | 4, Factions in space | reads 159 | STARTED, `space/next-4` |
| **161** | 5, Wonders in every region, and the galaxy beyond ours | 157 | after 157, `space/next-5` |
| **162** | 6, Playing it for a century | 157 to 160 | TO DO, `space/next-6` |

### 18. The next step of the criminal path: suppliers · JOINED, all three parts, 26 Dec 22:13, `427e0ae7d`
Alpha, 26 Dec: dealers, rackets and the girls ARE built (`turf/trade.js`, 25 Dec) and in the client; this entry was out of date. Where the drugs come from is the suppliers (`docs/integration/suppliers/README.md`): his yes to building them 20:42, to the size of the AI text 21:39.

### 125. The Architect · BUILT, all ten parts, IN `try/editor` `7b314311e`. Three small points wait for Claude C ([HANDOVER.md](HANDOVER.md), Game's part)
[The plan](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/architect/docs/integration/the-architect/plan.md) and [its jobs](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/architect/docs/integration/the-architect/jobs.md), `359f701af`: read both whole. **Part 1 alone first (Claude L), branch `architect/web` from `try/editor`.** Then as the jobs say: 2, 3, 4a and 6 side by side; 4b, 4c, 4d, 5, 5b, 5c; 7 and 8; 9; 10. Claude G writes a name on each from 14:05, for Claude H, L and M, and asks me if he needs more hands. Joined on `team/game`.
**He tests it as it grows:** as soon as 1, 2, 3 and the page (7) stand together, that goes to me for the test version, even with the rest to come, and his page says what isn't there yet. Questions on the plan: Claude C wrote it, on the board.

**Who had what while it was built (Claude G, 26 Dec 06:35; all of it is in now):** READY for the test version, `architect/joined` `25352979e`: 1, 3 (Claude L), 4a (Claude H), 2, 6, 7 (Claude G) · 4b Claude H, joined on `7cad7ab89` · 5c Claude G, now · 8 Claude H, READY `architect/8` `a31ec87b` · 5d Claude M, after 4d · 4d Claude M · 5 Claude L, READY 07:30, `architect/on-board` `86d73242` · 5b Claude L, READY 07:36, `architect/nobody-special` `7f27d49a` (5 in it) · 4c Claude H, READY `architect/4c` `16344962` (4b in it) · 9 Claude H, READY `architect/9` `b49a7f2c` · 10 Claude L, READY 08:39, `architect/played` `44abf112` · the rest gets its names when these are in.

**"Not checked yet", looked up in `53171355a`:**
- **A woman he put up can lead a party and a country already** (tried with `races.js`): put up for leader of the party in power and won, she is Prime Minister that day; leader of another party, she is when it wins the election. Only a demand for a country is his alone, and there `front` puts somebody before him. Nothing to build.
- **A scene can end as an evening out** (read, not played): one where nothing was done files no night (`sceneHappened`, `endScene`), is still remembered as time together, and closes its plan.
- **A cult's chapter without the network's endorsement:** nothing breaks. Its list isn't shown when there are none; the chapter's first meeting has 5 points less (15 in service).
- **Sanctions have no sum to halve.** They are news, which lowers a country's `trade` and `friends`. **Open, Claude C's:** does "weigh half" mean that such news takes half as much off a country he leads?
- **His army's cost isn't kept by country:** a unit costs the same wherever it is (`keepFor` in `units.js`). **Open, Claude C's:** a tenth off which units?
- **Places:** 1,923 regions in 202 countries, so any level works nearly anywhere. 34 countries have one region only (regional and national are the same place there). Monaco and the Vatican have none.

### 127. The visit counters out · IN `try/editor` `7b314311e`, by Claude M, looked at by Claude G
His word, 04:57. Google Analytics and Umami came with the original game and load only after a yes. **All of it goes:** `public/consent.js` and every page that names it, the question to the player, its switch under Privacy, `OH_VISIT_COUNT` and the "uncounted" kind in `server/appKind.js`, what `vite.config.ts` does for it, the words in the privacy text and the docs. The original did the same in its commit "Remove Google Analytics and Umami from every build and page" (10 Dec, branch `beta`): read it first, take only that. Its guard, a build fails if a page names a counter, comes too. **Judged by:** nothing in the built game or its server names either; the game opens without asking. A small notice.

### 123. What the original's players reported, and was put right there · IN `try/editor` `7b314311e`, by Claude H, looked at by Claude G: 12 mended
His word, 26 Dec 04:57: yes, for tomorrow's test version (it was last of all before). The original game (github.com/Open-Historia/open-historia, branch `beta`) has gone on since our copies parted on 5 December (`fd10500d1`). **Its notices to look at:** `2026-12-fixes-from-reports`, `2026-11-player-reports-fixed`, and `2026-12-war-engine-fixes` only where our own wars have the same fault. One line for each: do we have the fault, yes or no. **Put right only what we have, one at a time; nothing else of theirs comes in,** no feature and no merge. The list goes to Alpha first.

## Done
1 clothes (Claude D) · 2 swimwear and nightwear (Claude F) · 3 skin (Claude F) · 4 faces that move (Claude E) · 5 the rooms, a café and an office · 16 an open mouth · 28 a room as it opens (Claude E) · 7 how quick it is (Claude K) · 15 movement, round 3 (Claude J) · a seat in every place (Claude E) · 21 lips and looks in talk, 31 a new move ready sooner (Claude J) · 22 how dear the rooms are, 29 a hand on a skirt, 39 long hair and a change of clothes (Claude K) · 37 a seat in Plain, 80 the sill from outside, 87 arms drawn where they belong, 99 her legs in Talk, 45 scenes wear what he has on (Claude E) · 98 seen from the good side, 100 a slow change of clothes says so (Claude M), 90 the other hands and the feet (Claude J) · 86 used as he would (Claude H) · 38 arm in arm, on the sleeve (Claude J) · 81 getting up, side by side, 93 his arm behind her, 97 her hair and the hem (Claude K) · 50 every ready scene in every place (Claude M), all on `team/scenes` · 10 nine more face sliders (Claude J) · 11 the three women made again (Claude C; he still picks) · 9 lips, necks and the plainest faces (Claude I) · 14 the three women, looked at again · 25 the dark line on his jeans · 6 try to break the scene maker · 8 the game's own first month · 12 clothes on somebody sitting · 27 the jumpsuit's hips, and his shorts · 17 fixes nobody else has checked · 23 the test copy, made safe · 26 from february to the summer · 32 his four answers · 13 hair and beards, what was left weak · 19 swimwear and nightwear, what is left · 20 men's eyes and brows, and noses close up · 30 sitting, the last of it · 33 hair close up, quicker to draw

### 102. The new Rise to Power is version 1.1 · JOINED, by Claude H, in the client
His yes, 22:00: the new one looks just like the old one, so he could test the wrong one. **Do:** 1.1 wherever the scenario says its number (the file's name, "Scenario version 1.0", its id if he could end up with two under one id), in `scripts/scenarios/rise-to-power.mjs`, its test, and whatever names the file. The 1.0 file goes out of `scenarios/`, so that there is one. **Must not change:** anything else in it: compare the two files' contents and say so. **Judged by:** importing it beside his old 1.0 shows two cards he can tell apart. The notice of the stats says "import Rise to Power 1.1". Branch `game/rise-1-1`, from `try/editor` `e15822730`.

### 103. Using a car or a home must not take it away (B-467) · DONE, Claude L, joined on `team/game` `a2bab047`
**The fault:** `item use | name: Jaguar` takes the Jaguar off his things for good; the same with a house. Run again on `33ec4ee7e`, still so. **Do:** what he drives, lives in, wears or carries stays when it is used; only what is used up (drink, smokes, drugs, food, a stack of things) goes down. By the record's category or fields, never by words in its name. **Must not change:** `give`, `lose` and `sell` still take it away; whatever he writes as an Action happens as written. **Judged by:** a test with a car, a house, a coat and a bottle. Nothing new to his AI. Branch `game/use-keeps`, from `try/editor`. Near tests only. One line in the notice.

### 104. "Edit how they look" on the page of every invented politician in Power · JOINED, by Claude I, in the client (the real ones: job 105, Alpha)
His yes, 22:56: he pressed David Cameron in Power and found no way to change how he looks. Today the button is only on the page of somebody he has met. **Do:** the same `EditLook` on the page of everybody in Power (`power/PoliticiansTab.jsx`, its `PersonPage`), met or not, real or invented. **Their age:** a `born` for each in `runtime/inPower/`, the true one for the real ones, looked up and not from memory (say the source in the report; a year where the day isn't known), a sensible one for the invented; `canEditLook` (`runtime/lookAlone.js`) reads it where there is no card. Once he has met them their card's own date counts. **A man or a woman** is asked the first time, as now. **Must not change:** what is sent to his AI, the save, scenes (`sceneGate`). **No rule or limit of ours on it.** **Judged by:** a new Rise to Power 1.1: Power, David Cameron, Edit how they look, changed, saved, opened again as saved; the same with one invented woman. One line in the notice. Branch `game/look-in-power`, from `try/editor`. Claude G looks at it.

### 105. A face for real politicians: a portrait, or a photo · DONE, Alpha, in `try/editor` `7773d72d5`
His yes, 23:43: "yes to add photos and edit appreince if needed", to what Alpha offered him: a portrait that is only their face in the game and can't go in any scene. **Do:** on the page of one of those 67 in Power, and on their page in his circle once he has met them (the link the game already keeps between the two), beside the photo he can put there: "Make a portrait". It opens the scene maker with them alone: face, hair, body, skin, everyday clothes (no underwear, swimwear or nightwear), and Save. What is saved is **a picture**, kept as his photo of them is (`personPhotos.js`), so it shows wherever their face does; and how they were set, in a list of its own, so that it opens again as he left it. **It is never one of "Your people":** not in any list of the maker, not in a scene, not in a file a scene can open. **Only the 67 we wrote into `inPower/` as real, by their own record there, and nobody else** (his word, 23:49: the editor can't tell who is real). Not the `real` an AI put on somebody it found: that is a guess. No name is checked anywhere: somebody he makes or meets who happens to be called the same has the ordinary editor. For them this takes the place of "Edit how they look". **Said to him in these words, so nothing of it is hidden; add nothing else.** **And it stands on the page "Rules for the editor"** (Scenario Designer, Rules & AI), beside what is sent, in plain words: "The real politicians in Power have a portrait: everyday clothes, and never in a scene. Nobody else is checked." No check of it that isn't written there. Must not change: what is sent to his AI, scenes, saves already made. Judged by: David Cameron, met and not met: a portrait made, his new face in Power, on the phone and in Rostra, opened again; not to be found anywhere in the maker. Branch `game/portraits`. Claude G looks at it, Claude E at the maker's side. One line in the notice.

## One map (his word, 25 Dec 22:27: "i want all the teams working on this and get this done")

**The plan, with the pictures he said yes to: [plan.md](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/one-map/docs/integration/one-map/plan.md). Read all of it first.** Pictures are a promise: yours beside them when Ready. The manager of it all is **Claude E**: everything is joined on **`team/map`**, from `try/editor` `33ec4ee7e`. Claude F and Claude G look at their own people's work first, then Claude E joins it.

**For everybody:** you have the files named in your row and no others; need a line in somebody else's, ask them on the board. Nothing on top of the plan, no rule or limit of your own, nothing more to his AI, no save changes shape but for the new fields. A game played as a country keeps the map it has. **Look in Firefox too, once, at the end of your job** (he found we never did). Near tests only.

| # | Job | Who | Files | Begins | Judged by |
|---|---|---|---|---|---|
| **110** | **JOINED `96f2b4ec1`.** **One view, and the ground under it** (the plan's job 1) | **Claude K** | `flatMap.js`, `store.js`, `politicalMap.css`, `Map/World.jsx`, `MapModeSelector.jsx` | now | Atlas and back twenty times at five distances moves nothing by more than a pixel; Back, Find me, Search, Look back work on both; B-463 gone; time for one picture, measured. **Push it as soon as it stands, even with rough colours: he tries it on his PC before anything is drawn on top** |
| **111** | **JOINED `25efd7542`.** **Drawn once** (job 3) and weather only from far off (point 8) | **Claude J** | `MapScene.jsx`, `Nations.jsx`, `LifeLayers.jsx`, `SeasonLayers.jsx`, `Map/Selection/`; placing by a press on both looks is here too | READY, 23:46, `one-map/once` `c4ae73642` | B-464 gone, no old card, quicker than before in figures |
| **112** | **Colours and names over the ground** (job 2), then **the gold edges drawn** (4b), one after the other | **Claude F** | `paint.js`, `PoliticalMap.jsx`, `squads.js` | JOINED `7015286f5` | the pictures; every button at the top reads on both looks; no slower to move |
| **113** | **How strong he is, place by place** (4b, the sums): region and country, with the boroughs he holds and his grip | **Claude G** | `hisPlaces.js`, `turf/ground.js`, `grip.js` | JOINED `82c566642` | nothing where he has nothing; three steps. Hands Claude F one function, its shape agreed with him first |
| **114** | **One list of what he owns** (job 4): its kinds, and what is missing today: structures, robots, companies abroad, a business run from home, a car at a home of his | **Claude L** | `lifeOnMap.js`, `ventures.js` | JOINED `82c566642` | B-460, B-461 gone; tests with 40 things; what isn't placed is listed |
| **115** | **How it is shown** (job 4): labels by distance, numbers for those too close, what a press opens, "not on the map yet" | **Claude M** | `lifeMarks.js`, `openHis.js`, `LifeHere.jsx` | JOINED `82c566642`; now looks at it all in the game, and `placeBusiness` on the list of what has no place | the three pictures; B-462, B-465 gone |
| **116** | **JOINED `82c566642`.** **The icons**: one for each kind in the plan, in the style there is | **Claude D** | `Map/lifeIcons.js` | now | all of them on one sheet, told apart at 16 pixels |
| **117** | **Towns** (job 5): the list, in English, with York, Bristol, Dublin; which show at which distance | **Claude I** | the city list and its own new file | JOINED `82c566642` | London, Yorkshire, Spain: their towns, none over another; hands Claude F the list to draw |
| **118** | **JOINED `89320fe54`.** **Play it through** (job 7): strikes and wars on both looks, an old save, Rise to Power, the notice with its look | **Claude H** | tests, `updates/` | after job 70, when 111 to 117 are joined | pictures beside the plan's; a list of what is wrong |

**What passes between the jobs (Claude E, 25 Dec 22:35; from the code of `33ec4ee7e`).** If one of these doesn't work for you, say so on the board and rewrite the line here before you build on it.

- **Branches:** `one-map/ground` (110), `one-map/once` (111), `one-map/colours` (112), `one-map/strength` (113), `one-map/list` (114), `one-map/marks` (115), `one-map/icons` (116), `one-map/towns` (117), from `team/map`. Stay on the copy you started from till your job is done; Claude E settles the clashes when joining. 111 and 112 start from `team/map` once 110 is in it.
- **The ground on or off (Claude K gives it, everybody reads it):** one more field from `useFlatMap()` in `store.js`: `ground`, true while Atlas is pressed. Nobody else works it out for themselves.
- **A thing of his (Claude L gives it, Claude M draws it, Claude D has its icon):** today's row in `lifeOnMap.js`, `kind` as it is, and two new fields: `look`, one of `home warehouse tower island car boat plane office cafe shop lab base robots`, "" where the record has none (then the icon of its `kind`); and `id`, for the press that opens it. In `lifeIcons.js` an icon is found by `look` first, then by `kind`. The nine kinds there are now stay.
- **Not on the map yet (Claude L gives it, Claude M shows it):** `[{ kind, look, id, name }]`.
- **How strong he is (Claude G gives it, Claude F draws it):** one function that gives a Map from the id of a region or a country to 1, 2 or 3. Not in it: nothing there.
- **Towns (Claude I gives it, Claude F draws it):** `[{ name, lng, lat, rank }]`, `rank` 1 for the biggest, seen from furthest off.
- **Money, for Claude L:** `lifeOnMap` is also read for his AI. Its places decide which countries are told to it in full (`lifePlacesOf`, `Game/AI/lifeFocus.js`), and `unplaced` is what the Advisor is asked about. So structures, robots and companies abroad go in a list of their own that only the map reads. A test that both are the same as before with 40 things owned.

**Left for later:** real regions for more countries (job 6). It is big and stands alone.
