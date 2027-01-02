# Heirs: your children carry on

**2 January 2027 · the thread "Let your children carry on" · `claude/project-thread-b3rfnk`.** Built on `try/editor` `bd8bc06bf`.

**It waits for the owner's yes and joins nothing before that:** it has new rules and new words for the AI (both below).

## For the owner
Open Love life, then Family tree. Beside the tree stands who can carry on for you. Press "Carry on as them", choose whether you hand over and live on or die that day, and from then on you play them, on the same day. Money, homes, companies, space, projects, enemies and the people who work for you go on with them. You stay on the tree. Undo takes all of it back. It works in any scenario where one plays a person, and can be done again from heir to heir.

## The rules in it, each waiting for a yes
1. Who: anybody of your blood on the family tree who is alive and 18 or over by their day of birth. Children first, then grandchildren, then brothers, sisters, parents and others.
2. Goes on, whole and at once: money, what is owed, cash, homes and things, companies, regular income and bills, everything in space, projects and science, deals, enemies, and everybody who works for you.
3. Stays with the old one: body, powers, secret names, studies, job, offices in countries, love life, chats and plans. Money under a secret name becomes the heir's ordinary money.
4. The heir's bars (Charm, Fame and so on) begin where the scenario has them begin. The heir's own trade becomes their job, with pay 0.
5. The heir's grown partner, if there is one, is with them from the first day. Whoever the old one was with isn't.
6. Nobody can hand over while in space or while the Earth is stopped, nor in a shared game.

Not built, as they are rules for the owner first: dying of old age by oneself, a will, tax, a share for the other children, what happens if nobody is 18 yet.

## What the AI is told
Nothing is sent to it by handing over. In the requests that are made anyway:
- **New words, one heading:** "Others of his family (3): Daniel Marsh (Grace Adeyemi and Rowan Marsh, born 2028-08-08); …". Without it, the heir's brothers and sisters stood under "His grandchildren and those after them", which is wrong. Only in a game where somebody has carried on.
- Known words with new contents: the heir's name as the player; the old one and the family among his friends as "between them: His father", "His mother", "His aunt", "His relative", with "status: DEAD" where so.
- **Proposed, not built:** see "Open", 1 and 2.

## What changed
- `src/runtime/heirs/`: who can go on, what goes on (`succession.js`), what two of a family are to each other (`kin.js`). What the old one had is kept whole under `world.succession.before`.
- `src/Game/AI/carryOn.js`: the turn of it; a restore point first, one write, no request.
- `src/Game/GameUI/people/Heirs.jsx`, `FamilyTree.jsx`, `family.css`: the list, the question, "Husband" and "Boyfriend". The map's buttons no longer lie over the tree.
- `src/runtime/family/` and `src/runtime/nature/`: the player may be a woman, and brothers and sisters have lines of their own.
- `src/runtime/household.js`, `HouseholdTabs.jsx`: grandchildren are told apart from the rest of the family.

## Tests
- `src/runtime/heirs/succession.test.js`: 10 tests, all pass.
- The full suite, once, with `try/editor` `bd8bc06bf` joined in, without `src/SceneMaker` (nothing there is touched): beside the known language pack failures, three fail that fail on `try/editor` by itself too (two of `rules.test.js`, one of `skipNights.test.js`). Two that this work broke are mended and pass: the new record is the host's alone in a shared game, and `succession.js` is named in the native events' privacy test, as it leaves that key untouched. One of `doings.test.js` has a time limit and missed it while everything ran at once; by itself it passes.
- Played in the built game in Chromium with a pretend AI, before that join: handed over, reloaded, a month, Undo twice, then dying. After Undo every file of the save was the same as before, but for when and how often it was played.
- AI requests: none of its own. What changes in the others is above.

## Players see
Notice `2027-01-family-carries-on`.

![The tree and who can carry on](pictures/tree.jpg)
![What is asked](pictures/ask.jpg)
![Afterwards, handed over](pictures/after.jpg)
![Afterwards, died](pictures/died.jpg)
![The heir's own page](pictures/you.jpg)

## Open
1. The game and its texts say "he" of whoever is played. A daughter is played, but still spoken of as a man to the AI.
2. What a scenario writes about its hero is said of the heir too: in Rise to Power the AI still reads that Elin is the boy genius whose mother Lorraine died.
3. The Advisor's old conversation stays as it is.
4. Papers and worn things pass on like everything else in the list of possessions, Rise to Power's ring among them.
5. A pregnancy the old one doesn't know of yet isn't carried over to the family.
6. Not tried with a real AI or in the Windows client.
