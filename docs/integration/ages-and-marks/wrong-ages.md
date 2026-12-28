# A wrong age, put right by telling the Advisor

**2026-12-28 · `claude/project-thread-rlgiaq`, on `try/editor` `4d79d7bff`.** NOT JOINED. To be read closely by Claude F and Alpha, then shown to the owner. It replaces `8e4d541ad`, which is taken out again on this branch.

## What changes, for the owner
Not asked for in so many words:
1. The game now keeps a note on each card, for itself: that this person was an adult, and their birth date then. It isn't shown and isn't sent to the AI.
2. When a wrong age is put right, sentences in their records that say they are under 18 are taken out with it. The rest stays.
3. The Advisor is told one new line (below).

Asked for:
1. Tell the Advisor "her age is wrong, she's 32", and it is right at once, on her card and in every other record. It works for anybody the save had as an adult before the mistake.
2. The same works by typing the age on their page.
3. One adult age can be changed to another by telling the Advisor, and so can the age of somebody who never had one.

Stays as it is: somebody who was under 18 from the start of their record stays so until their 18th birthday. If somebody's very first age was wrong and under 18, Undo on that reply takes it away.

## The exact new words to the Advisor (nothing taken away)
> - When he says that an age on the cards is wrong, put it right at once, without questions: [CIRCLE] update | name: <name> | age: <the age he says>. Never do it of your own accord. Somebody who has been under 18 since their record began stays so until their 18th birthday: say so, and write no line.

It is with the other card rules (`circle.js`) and on the Rules & AI page. A refused age is said under the reply: "<Name> has been under 18 since their record began, so their age stays as it is until their 18th birthday".

If a small model doesn't write the line, nothing changes. He can then type the age on their page, which needs no AI.

## How it decides (`src/runtime/ageRight.js`)
- `adultBefore` on a card is written by the game alone, when `markOf` has them as an adult: before each Advisor reply, skip, text and scene write-up, and before his own edits. Lines and forms can't write it. It follows a rename, an Undo and a rollback.
- For a slip from before cards had the note, the history of changes is read back, newest first, as far as it goes (12 changes, none for skips).
- `withAgeRight` changes a child's age only where that note, or that history, has them as an adult on today's date. Afterwards `markOf` is asked again: if anything still says child (a child of his, for one), nothing is changed.
- An `add` line and anything read off a skip never change an adult's age.

## Please look hard at these
- **An Adult mark counts as "adult before"**, as the order says. So somebody marked Adult with no age, then given 17 by the story as a first age, can be put right to 32. He could have typed 32 before that anyway, so it opens nothing new, but it is the loosest part.
- **Not opened by this, and there already:** a card he takes off by hand and makes again is a new record, and takes any age. Closing that would be a new check, so it is left for the owner.
- "She's 18" is kept as a birth year, as everywhere, and a scene asks their age once more. Where the birth date from before gives that age, it comes back instead.

## Tests
`ageRight.test.js`: eight kinds of slip on three kinds of adult, through the real filing; skips; the history; Undo; and eight kinds of child against eleven lines in a row, forged notes, the page and an earlier date. The page's own save was run on slips and children with stand-ins for the browser. 932 related test files: 9,796 of 9,823 pass. Three failures came from this change and are mended. The other 23 were there before: 22 language packs, and the list of rules, which is out of date on `try/editor` since the owner's own edit of `fixed.mjs` (left alone; only the new line was added by hand). The build finished, before the last small mend of the page. Not done: played in the browser, a real AI.

## If it is joined
Update notice, a line: "Got an age wrong? Tell your Advisor, or type it on their page, and it's put right everywhere." And `docs/agents/fate-content.md` needs a sentence that an adult written down wrongly can be put right.
