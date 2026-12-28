# Family tree: the page, and a family that lives on by itself

**28 December 2026 · thread "Create a family tree" · `claude/project-thread-41urd6`.** Built on the Windows line `test-client` `cecbba01c` (0.0.24), not on `try/editor`.

## For the owner
You asked for a family tree, and chose "the page, and they live on by themselves". People, Home and family, Family tree shows your parents, you, your partners, your children and everybody after them. Press somebody to see who they are to you. Your grown children find partners, have children, take jobs and die of old age while time passes. Every number is on the Rules & AI page, and one press switches all of it off. A daughter's baby is now your grandchild and no longer filed as your child.

Your yes: 28 December, 19:11, for the next Windows test version, once another Claude has checked it.

## What the owner is shown first
**Rules (all on the scenario's Rules & AI page, Simulation Rules, "Your family")**
- On or off: grown children and those after them live on by themselves.
- 20: from that age they may find a partner. 12 in 100 a year find one.
- 14 in 100 couples a year have a child, ten months or more after the last one, till one of the two is older than 42, at most 4 a couple.
- 21: they take a job.
- 85: they and their partners die of old age about then, up to 15 years sooner or later. Never somebody who doesn't age.
- 1,000 grandchildren and others after them at most (under "The most of each thing you can have").

**Not on that page, fixed in the code**
- By itself the game puts a woman and a man together. The story or a card can say otherwise, and is followed.
- A baby of the story without a name gets one after 40 days.
- The news tells of children, grandchildren and great-grandchildren; nobody further. Of children he keeps out of the life of, nothing.
- The player and whoever he is with don't die of old age by this.
- Where a pregnancy or a birth is written down with a small child of his family, by exact name, as the mother, nothing is filed, and the chat says that a woman of the same name needs her full name. (Added after the owner's yes of 19:11, from Claude F's check; told to the owner in the thread.)

**What the AI is told that it wasn't**
- On a child's record: `father: only where it isn't him, adopted: yes` and `his children's own children too, by their mother or father`.
- On a person's card: `parents (their mother and father, by name)`.
- In his family, once there are any: `His grandchildren and those after them (4): Anna Carter (Lorraine Carter and Daniel Sinclair, born 2056-04-05); ...`, at most 12, only the living.
- Whom a grown child is with, on that child's card, where they have one and it said nobody.
- `died <date>` after a child of his who has died.
- The names of grandchildren and partners are in the list of names already taken, inside its length of before.
No new request: a year's skip with the pretend AI sent the same requests as before (one for the year, two for posts). The text of a new game's requests grows by 151 characters where both lists of fields are sent.

## What changed
- `src/runtime/family/`: what is kept (`records.js`), living on (`livingOn.js`, called after `settleExpecting` in `gameplay.js` and `space/age/stopped.js`), who is whose (`tree.js`), where everybody stands (`layout.js`), whom a card says somebody is with (`said.js`).
- `src/runtime/household.js`: `household.family`, one row for each who comes after his children. A child line whose mother or father is one of his own goes there (`laterChild`); a daughter's pregnancy is a day on her own record, so it needs no request.
- `src/runtime/circle.js`: `parents` and `died` on a card.
- The checks that count his family by its records (`sceneGate.js`, `marks.js`, `recordChanges.js`, `people.js` and others) read the new rows too, as they did while grandchildren were filed as his children. No check is new and none is changed.
- `src/runtime/rules/numbers.js`: `FAMILY`. `catalog.js` built anew, with the `fixed.mjs` of before `34f229488` as joining-work says; the owner's file is untouched.
- The page: `src/Game/GameUI/people/FamilyTree.jsx`, `family.css`. A family is drawn whole where it fits, closer together where that is what it takes, and otherwise along one line with the others folded.
- Rise to Power: his parents have the day they died and that they were married, as their notes already said. Zip and seed built by `scripts/scenarios/rise-to-power.mjs`.
- Two of one name (a son called as his dead grandfather was) are told apart by their years, on the tree and in what lives on.

## Tests
- Build passes. Full suite on `a3db0efbc`: 17,016 tests, 24 fail: the 23 known (22 language packs, institution translations) and "no secret rules", which always fails since `34f229488`; with the older `fixed.mjs` put there for a moment all of `rules.test.js` passes.
- New: `src/runtime/family/*.test.js`, 16 tests.
- Played in Chromium with the pretend AI, Windows size (1600 by 900): a new game of Rise to Power, the parents on the page, an adopted son through the Advisor, a family in 2062, a year's skip with a birth in "What changed for you", a family of 206 in 2190, another family, finding somebody, narrow windows.
- Growth over 150 years: 3 children come to about 110 people, 30 of them living, 0.1 seconds and 63 KB; 40 children reach the thousand, 0.8 seconds.

## After Claude F's check of `5ccba74c3`
Four mends, each with a test. No word the AI is sent, no string and no number on the page changed.
- `livingOn.js`: the game finds nobody a partner and no child is born (the story's own births too) where either of the two isn't grown by the day they were really born, on their record and on their card, or where a card marks one a child. Before, a number set low could reach somebody by how old they look. A birth of the story's that this stops is taken off their record.
- `household.js` `ofHisFamily`: a parent's name means somebody of his family only where they are grown that day. A line that names one who is still a child, by exact name, as the mother files nothing and says so (`isSmall`, by Claude F); a new woman who shares only the first name is somebody else.
- `space/age/people.js`, `space/age/ageless.js`: a grown grandchild can govern a world and be given No More Ageing, as a grown child can. `household.family` rows keep `stopped`.
- `people/model.js`, `people/strangers.js`, "Somebody new" in `gameplay.js`: those after his children are left out by name wherever his children are.

Full suite with them: 17,020 tests, the same 24 fail and no other. Build passes. With the older `fixed.mjs` put there for a moment `rules.test.js` passes, so the list of what the AI is told is up to date.

## Players see
Notice `2026-12-family-tree`, with a look of its own (an oak with portraits). Date it the day it goes out. Pictures: project files, `family-tree/in-the-game/`.

## For whoever joins it
- `community/index.json` holds the address of commit `12006e230`: merge the branch, or run `scripts/community/build-index.mjs` again after a cherry-pick.

## Open
- Not checked: the Windows client itself, a real AI's answers to the new fields.
- A grown child without a card has no page of their own, only the panel on the tree.
- Everywhere else in the game two people of one name are still one.
- The six ideas for joining the family to other parts of the game are not approved, and nothing of them is built.
