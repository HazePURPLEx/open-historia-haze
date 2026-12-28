# A wrong age, put right by telling the Advisor

**2026-12-28 · `claude/project-thread-rlgiaq`, on `try/editor` `bdda36d1d`.** NOT JOINED. Second round: Claude F's three gaps and two faults of `29f07e76b` are mended. It goes back to Claude F, then Alpha, then the owner. It replaces `8e4d541ad`, which is taken out again on this branch.

## What changes, for the owner
Not asked for in so many words:
1. The game now keeps a note on each card, for itself (`adultBefore`): the name and birth date this person had while they were an adult. It isn't shown on the page or in "Saved to your records", and isn't sent to the AI.
2. When a wrong age is put right, sentences in their records that say they are under 18 are taken out with it. The rest stays.
3. The Advisor is told one new line (below).

Asked for:
1. Tell the Advisor "her age is wrong, she's 32", and it is right at once, on her card and in every other record. It works for anybody the save had down with an adult age before the mistake.
2. The same works by typing the age on their page.
3. One adult age can be changed to another by telling the Advisor, and so can the age of somebody who never had one.

Stays as it is: somebody who was under 18 from the start of their record stays so until their 18th birthday. If somebody's very first age was wrong and under 18, Undo on that reply takes it away.

## The exact new words to the Advisor (nothing taken away)
> - When he says that an age on the cards is wrong, put it right at once, without questions: [CIRCLE] update | name: <name> | age: <the age he says>. Never do it of your own accord. Somebody who has been under 18 since their record began stays so until their 18th birthday: say so, and write no line.

It is with the other card rules (`circle.js`) and on the Rules & AI page. A refused age is said under the reply: "<Name> has been under 18 since their record began, so their age stays as it is until their 18th birthday".

If a small model doesn't write the line, nothing changes. He can then type the age on their page, which needs no AI.

## How it decides (`src/runtime/ageRight.js`)
- `adultBefore` on a card, `{ name, born }`, is written by the game alone, when `markOf` has them as an adult and an age or birth date is written of them. A mark alone doesn't count. It is put on before anything of a reply, skip, text, scene write-up or his own edit is filed, so it goes nowhere but with that very card. A card made anew has none, whatever its number or name, also in the same reply. It counts only under the name it was written for.
- `withAgeRight` changes a child's age only where that note makes them an adult on today's date. Afterwards `markOf` is asked again: if anything still says child (a child of his, for one), nothing is changed.
- Somebody whose birth year may still make them 17 is neither adult nor child, and no line changes them.
- An `add` line and anything read off a skip never change an adult's age.
- On the page, typing in the age box is what puts it right, also when it is the age already there. What she is to him stays as it was.
- Reading the note back out of the history of changes is gone: it couldn't tell one person from the next with the same number.

## What this leaves
- **Somebody marked Adult with no age, then written as under 18**, can't be put right this way. That goes for JAX too, who has no age by the scenario's own facts. Undo on that reply takes it away.
- **A slip already in a save from before this** can't be either, as there is no note yet. Undo works while the history has it.
- **As in the test version, not changed here:** a card he takes off by hand and makes again takes any age. Typing an age by hand over a birth year that may still be 17 passes. A profile's age follows an adult's card of the same name. And if he saves something else on her page while a slip stands, without typing her age, the romance is taken off.
- "She's 18" is kept as a birth year, as everywhere, and a scene asks their age once more. Where the birth date from before gives that age, it comes back instead.

## Tests
`ageRight.test.js` (13): eight kinds of slip on three kinds of adult, through the real filing; skips; Undo; eight kinds of child against eleven lines in a row, forged notes, the page and an earlier date; and each of the three gaps and the two faults. Claude F's `att` scripts, run on this and on `try/editor`: no case ends as an adult that doesn't there, but the one meant to (G2, an adult of 32 put right), and none of 350 random runs. The page's own save was run with stand-ins for the browser. Related test files: 9,813 of 9,837 pass and 23 fail, all there before: 22 language packs, and the list of rules, out of date on `try/editor` since the owner's own edit of `fixed.mjs` (left alone; only the new line was added by hand). The build finishes. Not done: played in the browser, a real AI.

## If it is joined
Update notice, a line: "Got an age wrong? Tell your Advisor, or type it on their page, and it's put right everywhere." And `docs/agents/fate-content.md` needs a sentence that an adult written down wrongly can be put right.
