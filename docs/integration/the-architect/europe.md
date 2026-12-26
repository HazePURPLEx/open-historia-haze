# The European Union (part 5d)

Where his countries come together: `src/runtime/theUnion.js` for the sums, with every figure at its top, `GameUI/web/TheUnion.jsx` for its side of the House's page. Its votes are kept with every other House's (`world.house`, `theHouse.js`), the Union in place of a country. The plan is `docs/integration/the-architect/countries/README.md` on `plan/architect`.

![Europe's page: the Parliament, the countries' table, and a law as it stands](europe.webp)

**Two things have to say yes:**

| | What is counted | It takes |
|---|---|---|
| **The Parliament** | 751 seats by group, his women there with up to 4 friends each | More for than against, as in every House |
| **The countries' table** | 28 members, one vote each | 16 of them with 65% of the people; 21 if nobody of his is at the Commission |

- **A country votes as he asks** when he leads it, has somebody in front of it, or has half its House or its circle.
- **The rest** go by one word: most for, split or most against. His to say, or the Advisor's in the reply he gives anyway (`[HOUSE] … | countries: …`).
- **Four countries of his** with more than 35% of the people stop a law.
- **Everybody has to agree** on sanctions, their end, a new member, and a law he marks as tax or foreign policy: each country of his brings one more round, so it takes half the table, and one of his against it stops it.
- **Who sits there** is his to say, on her page: any woman of his in Politics from a member country; at the Commission only one at the world's level.
- **Britain out,** by the game's own record of members: 27, 15 and 705 seats. Britain in: 28 and 751, whatever history did.

**What comes of it, two weeks later:** a law in every member, kept once under "European Union" · money for a country of his · sanctions on a country, or an end to them · a new member · who leads the Commission, he or a woman of his, and then laws come from there.

## Tested

`theUnion.test.js`, 13 tests, among them the plan's own: a law won with four big countries and lost with three; stopped by four; Britain in and Britain out; the same cut into two skips. Its page was looked at in the game at 1440 and 390 wide, on an old save with twenty-four invented women and two countries of his.

**Saves:** three small fields on a vote, and `leads`, in `world.house`. **Money:** none real. **His AI:** nothing while no vote stands; while one does, the House's own line, with about 50 characters more to the Advisor. A European law is told as any law is.

**Put right on the way:** a save has no name of his at hand (`person.name`), so he couldn't pick himself as the next Prime Minister on the House's page, and a president who is he himself could refuse him. His name goes with each vote now (`him`).

## Not done, not settled

- **"Europe is his: no member makes trouble for him without the others":** decided by the owner, 26 December 2026. While the Parliament and the table are both his, no member arrests him or keeps a warrant for him, none brings sanctions on him, and none comes to another's side when he goes for one; the one he goes for still fights. It ends the day either is his no more. `europeIsHis`, `quietIn` (`theUnion.js`), and [once-a-month.md](once-a-month.md).
- **The Parliament votes on what needs everybody too.** That is how I read "two things have to say yes".
- **My figures:** what money does (public money up "large", growth "medium", and it wears off) and what sanctions do (as the calendar has Iran's lifted, the other way round).
- **Nothing in the game takes Britain out on a day.** It leaves when the story's own record says so (B-196).
- **Not played:** no skip with a vote of Europe's in the game itself, no real AI.

## What is his opens Politics

Half a House, 30 voices in a circle, or Europe with both its Parliament and its table: that is Politics at the national level there, and at the world's for Europe (the plan, 6b and 6c). `withHeld` in `theHouse.js` counts it with every seat he says and on every day, and `theWeb.js` has it among the open doors. It is no second woman at the door: it only takes it higher. The day it isn't his any more, it is shut.
