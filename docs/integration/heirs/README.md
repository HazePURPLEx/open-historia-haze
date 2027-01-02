# Heirs: your children carry on

**2 January 2027 · the thread "Let your children carry on" · `claude/project-thread-b3rfnk`.** Built on `try/editor` `bd8bc06bf`.

**The owner said yes to all of it on 2 January 2027, 17:36:** the rules below, old age, the will and the two lines for the AI, word for word.

## For the owner
Open Love life, then Family tree. Beside the tree stands who can carry on for you. Press "Carry on as them", choose whether you hand over and live on or die that day, and from then on you play them, on the same day. Money, homes, companies, space, projects, enemies and the people who work for you go on with them. You stay on the tree. Undo takes all of it back. It works in any scenario where one plays a person, and can be done again from heir to heir.

## The rules in it
1. Who: anybody of your blood on the family tree who is alive and 18 or over by their day of birth. Children first, then grandchildren, then brothers, sisters, parents and others.
2. Goes on, whole and at once: money, what is owed, cash, homes and things, companies, regular income and bills, everything in space, projects and science, deals, enemies, and everybody who works for you.
3. Stays with the old one: body, powers, secret names, studies, job, offices in countries, love life, chats and plans. Money under a secret name becomes the heir's ordinary money.
4. The heir's bars (Charm, Fame and so on) begin where the scenario has them begin. The heir's own trade becomes their job, with pay 0.
5. The heir's grown partner, if there is one, is with them from the first day. Whoever the old one was with isn't.
6. Nobody can hand over while in space or while the Earth is stopped, nor in a shared game.

7. Old age: "Some day between 80 and 100 you die of old age. The game stops and asks who carries on. A switch turns this off." The switch is the rule itself on the Rules & AI page, with the family's.
8. The will: "You can name who carries on. If you named nobody, you pick when it happens."
9. "There is no tax on what you leave." "One heir gets everything. What you want the others to have, you give them while you live."
10. Nobody of 18 yet: "Time runs on to the day your oldest child turns 18, and they carry on from there."

Small picks of ours in 7 to 10:
- The day is worked out from who he is, so it is the same after Undo. It isn't shown before it comes.
- Somebody who has stopped ageing doesn't die of old age. With nobody of the family alive, he lives on.
- In space, or with the Earth stopped, it waits until he is back.
- Taken over when over 80, or a game begun over 80: the day falls within the years up to 100, or within five years where fewer are left.
- Time can't go on, by a skip or by itself, until somebody carries on. Undo and the switch still work.
- The years until a child is 18 are worked out by the game alone, also with the AI on. His jobs end on the day he died. Votes and things that fall due don't stop them.
- With no child under 18, the oldest grandchild or other relative under 18 is waited for.

## What the AI is told
Nothing is sent to it by handing over. In the requests that are made anyway:
- **New words, one heading:** "Others of his family (3): Daniel Marsh (Grace Adeyemi and Rowan Marsh, born 2028-08-08); …". Without it, the heir's brothers and sisters stood under "His grandchildren and those after them", which is wrong. Only in a game where somebody has carried on.
- Known words with new contents: the heir's name as the player; the old one and the family among his friends as "between them: His father", "His mother", "His aunt", "His relative", with "status: DEAD" where so.
- **Two lines before the scenario's own rules**, only once somebody has carried on: "Elin Marsh is a woman: where this says he, him or his of the player, read she, her or hers." (only for a woman) and "Elin Marsh carries on from Rowan Marsh, her father, since 11 January 2054. What is written here about who the player was before that day is about Rowan Marsh." After several, the last sentence names the first one played. They are on the list of rules, and changeable there.

## What changed
- `src/runtime/heirs/`: who can go on, what goes on (`succession.js`), what two of a family are to each other (`kin.js`). What the old one had is kept whole under `world.succession.before`.
- `src/Game/AI/carryOn.js`: the turn of it; a restore point first, one write, no request.
- `src/Game/GameUI/people/Heirs.jsx`, `FamilyTree.jsx`, `family.css`: the list, the question, "Husband" and "Boyfriend". The map's buttons no longer lie over the tree.
- `src/runtime/family/` and `src/runtime/nature/`: the player may be a woman, and brothers and sisters have lines of their own.
- `src/runtime/household.js`, `HouseholdTabs.jsx`: grandchildren are told apart from the rest of the family.

- `src/runtime/heirs/end.js`: the day, the will, who is next of age, the two lines. `dueStops.js`, `votes.js` and `live/` stop on the day; `gameplay.js` refuses to go past it, and takes `waitsFor` for the years until a child is 18; `aiSwitch.js` `byTheGameAlone` keeps those from the AI.
- `src/Game/GameUI/main/WhoCarriesOn.jsx`: the question, and a card under Today where it is put away.

## Tests
- `src/runtime/heirs/end.test.js`: 6 tests. Played in the built game with a pretend AI: a month's skip ended on the day, a second was refused, Undo; named in the will, died, carried on, a week with the two lines in every request word for word; then time running by itself stopped on the day, 3 years (11 s) and 17 years (63 s) to a child's 18th birthday with no request at all, and Undo twice brought the save back exactly.
- `src/runtime/heirs/succession.test.js`: 10 tests, all pass.
- The full suite with all of it, on `try/editor` `0ad96a1c2`, without `src/SceneMaker`: only known failures (23 language ones, two of `rules.test.js`, one of `skipNights.test.js`), and a time limit of `doings.test.js` that passes alone. One test of `engineHolds.test.js` reads the code by its words and was brought up to them.
- Before that, the first part once, with `try/editor` `bd8bc06bf` joined in, without `src/SceneMaker` (nothing there is touched): beside the known language pack failures, three fail that fail on `try/editor` by itself too (two of `rules.test.js`, one of `skipNights.test.js`). Two that this work broke are mended and pass: the new record is the host's alone in a shared game, and `succession.js` is named in the native events' privacy test, as it leaves that key untouched. One of `doings.test.js` has a time limit and missed it while everything ran at once; by itself it passes.
- Played in the built game in Chromium with a pretend AI, before that join: handed over, reloaded, a month, Undo twice, then dying. After Undo every file of the save was the same as before, but for when and how often it was played.
- AI requests: none of its own. What changes in the others is above.

## Players see
Notices `2027-01-family-carries-on` and `2027-01-old-age-and-will`.

![The tree and who can carry on](pictures/tree.jpg)
![What is asked](pictures/ask.jpg)
![Afterwards, handed over](pictures/after.jpg)
![Afterwards, died](pictures/died.jpg)
![The heir's own page](pictures/you.jpg)
![Old age](pictures/old-age.jpg)
![The will](pictures/will.jpg)
![Named in the will](pictures/named.jpg)
![Nobody of 18 yet](pictures/nobody-18.jpg)

## Open
1. The game's own screens still say "he" in places, also of a daughter.
2. `scripts/rules/build.mjs` was out of date before this: the two lines were put into `catalog.js` by hand, and nothing else in it was touched.
3. The Advisor's old conversation stays as it is.
4. Papers and worn things pass on like everything else in the list of possessions, Rise to Power's ring among them.
5. A pregnancy the old one doesn't know of yet isn't carried over to the family.
6. Not tried with a real AI or in the Windows client.
