# Somebody else out there: the first signs, and the first visit

Built 28 December on `claude/project-thread-i68cu4`, on top of the seven goods. Joined nowhere. The owner's yes to the order of the meetings: 28 December, 17:18. The plan he reads is the Claude Doc "alien races"; who the races are stands in `THE-RACES.md` in the project files.

## What happens
1. **A relic.** The first town off the Earth with 1,000 people finds a thing nobody on the Earth could have made. At a town on the Moon it is found adrift in space, never in the ground.
2. **A signal**, once he has the Antimatter Engine. Nobody can read it.
3. **A white ship**, once a place off the Earth has 50,000 people. It stands past the last planet on the map. He is asked: let it watch (+5 with the Liss for 20 years) or raise his guns (−15 for 20 years; it leaves). Not answered by the time they visit: he let it watch.
4. **The visit**, once people of his live at another star. From then on the Liss are met, and the card of the solar system shows what they think of him, reason by reason.

They come in this order, at least 6 months apart, on the first of a month, by what he has done and never by a date. All seven numbers are on the Rules & AI page ("Those who aren't of the Earth"). None of it is told to any AI.

## Where it is
- `src/runtime/space/age/others.js`: the one record of everybody up there, `age.others`, with their marks and the mood. Young peoples and the great powers use it.
- `src/runtime/space/age/meetings.js`: the four signs. Numbers: `src/runtime/rules/numbers.js`, `SPACE_OTHERS`.
- `src/Game/Space/others/NotOfTheEarth.jsx`: the card. `Choices.jsx`: the question. `zoom/shipsOn.js`: the ship on the map.

## Things the owner didn't ask for by name
- 6 months between two signs. If the relic or the ship is deleted on the rules page, what follows it never comes either.
- What the Liss think of either answer, for how long, and that they begin at 55 of 100.
- An unanswered ship counts as let watch.

## Checked
- `meetings.test.js`: the order, the months between, each answer, a year in one skip and in 365, his own numbers, and that no AI is told.
- 50 years played by script: relic 2020, signal 2022, ship 2027, visit 2027 or 2028. That is today's pace; with the slower climb it should be later (about 2022, 2026 to 2029, 2031 and 2035).
- Looked at on the space map in Chromium, 1600 by 900, with a world from that script.

## Not done
- The white ship is the picture "Design how the aliens look" made for it, drawn from their own model. The other ships of the Liss come with the battles.
- Not played by hand in a whole game yet. Talking and trading with the Liss: built by "Design space diplomacy and coalitions".
