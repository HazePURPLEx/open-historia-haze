# Ages and marks: Adult, Child or Ageless in place of typed ages

**2026-12-27 · Claude (thread "Drop age requirement for JAX") · `claude/project-thread-rlgiaq`.** Built on `try/editor` `f536b4841`. Checked by Claude F.

**Where it is:** everything is in commit `de6eda3b8` (branch `claude/project-thread-n5ytme`, and the same on this one, which adds only this report). Handed to Alpha to join into `try/editor`. To see whether it is in: `git fetch origin try/editor && git merge-base --is-ancestor de6eda3b8 origin/try/editor && echo in`. Not in the client: nothing goes there without the owner's yes.

![JAX, an adult and a child](marks.webp)

## For the owner
JAX is Ageless: nobody asks for his age, on his card, for how he looks or in a scene. Everybody else carries Adult or Child on their page, so you needn't find out anybody's date of birth. You learn their real age and birthday once you know them: they work for you, they are a friend, family or a partner (or were), or you have met them and get on well. Somebody of 17 turns Adult by themselves on their 18th birthday.
The AI may write adult or child where it doesn't know the years, as you agreed. Nothing is waiting on you.

## What the owner asked for
On 27 December 2026: no age for JAX, who is immortal; the same ready for androids, should they come; everybody marked Adult or Child from the start, their real age learned by knowing them better; how they look and scenes opened by the Adult or Ageless mark. Then a yes to building it, and a yes to the AI's words below. Which closeness shows somebody's age was our pick; the owner was told, and has not asked for another.

## Check it by hand
Start a **new** game of Rise to Power (an old save doesn't have JAX's facts). A pretend AI is enough; no paid calls.
1. People, Your circle, JAX: "Ageless" beside the name, no age anywhere, "Edit how they look" opens. Start a scene with JAX: no age is asked.
2. People, Haven't met, anybody: "Adult" and no number. Make them a friend: the number shows, and their birthday is in the calendar.
3. Add somebody by hand with "Adult or child" left at "Not said": no mark; looks and scenes ask first. Set Adult: they open.
4. Add somebody who turns 18 within the week: Child, no looks, no scene, no romance to choose. Skip the week: Adult by themselves. Undo: Child again.
5. Add somebody as Child, then try to make them Adult or 30 on the form: refused, with the reason. A scene with them, alone or with JAX, is refused too.

In code: `node --test src/runtime/marks.test.js`.

**To make somebody else ageless** (a character of a scenario who is no human being, and an adult in form and mind): put `human: false, ageless: true, grown: "adult"` on their card in the scenario's data, as `scripts/scenarios/rise-to-power.mjs` does for JAX, and build the scenario again. All three, or the game asks for an age.

## What changed
Two pieces, each a commit of its own, and one small mend after the merge (`dd3db9cfb`).

**Ageless (`c135d9203`)**
- Three facts on a card, set in the scenario: not human, ageless, and adult in form and mind. JAX has them in Rise to Power (`scripts/scenarios/rise-to-power.mjs`, the zip and the bundled copy rebuilt; nothing else in them differs). The build of the scenario stops if anybody else in it has no date of birth.
- His page says Ageless in place of an age, "Your secret agent" and "Put them on your web", and no longer says that nothing is written down about him.

**A mark for everybody (`91c148a17`)**
- `sceneGate.js` `markOf` is the one answer: child, adult, ageless, or nothing. Changing how somebody looks, scenes, the chat's offer of a scene, the bedroom's lists and the web all ask it.
- `marks.js` says what is shown; `circle.js` `knowsAge` says when he knows the age itself; `ages.js` `atLeast` is the youngest somebody can be, for the places that need a number.
- The form on a card has "Adult or child" and an age that may be left empty. An age he hasn't learned yet says so.
- Birthdays in the calendar are only of people whose age he knows.
- The policy, `docs/agents/adult-content.md`, says how the game knows and what Ageless means.

## What always blocks
**Read `markOf` in `src/runtime/sceneGate.js` with care before changing anything here; the rest leans on it.** Claude F has read it.
- An age under 18 anywhere in the records, or a Child mark, blocks before anything else is looked at, whatever the other marks say.
- Ageless counts only with all three facts. One missing: asked, as before. A human can't be made ageless, and neither the form, a story line nor an Action can add it.
- A Child can't be made Adult by the form or by a line of the story. Only the date does it.
- No mark and no age: asked, as before. A missing mark is never taken for Adult.

## Changed when it was checked (Claude F)
- **An age under 18 written on their own card beats a mark.** "15-year-old neighbour" with an Adult mark, and no date of birth, came out as Adult. It is a child now: refused, not asked, and no age of 18 or over can be typed while those words stand there. An age said of a relative ("her 9-year-old son") is not theirs. (Beside a date of birth of their own it counted for nothing then; since the evening it counts there too, see the end.) (`ages.js` `statedAges`, moved from `household.js`, and `childByCard`: a number with "years old" or "aged", no list of words.)
- **No Bedroom rules in a child's chat.** In a chat with somebody he has as a contact, only the household's records were asked whether they are grown, never their card. A child of 11 by their date of birth had the rules in what the AI was sent, before these marks too. Every chat asks `saidUnderAge` now.
- **A child by the mark is told to the AI as "a child",** in the place where an age stands. Nothing is said of adults.
- The list of our Community page points to the new Rise to Power.

## The AI
**Switched on, on the owner's yes** to these exact words (a decision card, 27 December, 19:40 UTC; `MARKS_ASKED` in `circle.js`). At most 235 characters more. The one other thing sent is from the check: "a child" in the place of an age, for a child by the mark (7 characters each).

- Rules for people's cards, 124 characters more: "Where it isn't clear, leave it out: the game asks him." becomes "Where the years aren't clear but it is plain which they are, write grown: adult or grown: child instead, just as truly. Where neither is clear, leave both out: the game asks him."
- In a time skip, 58 more: "left out where it isn't clear" becomes "where only that is plain, grown: <adult or child> instead; neither where it isn't clear".
- In the reminder about people without an age, 53 more: ", or grown: <adult or child> where only that is plain".

The reminder itself is sent less: JAX is off it, and so is anybody with a mark whom he hardly knows.

## Tests
- The full suite on the merged branch: the 23 known failures (22 language packs, the institution translations); the catalog's test, which then waited for the eight strings below (they are in since, and it passes); and one in `comingUp.test.js`, mended since: it had a birthday shown of somebody he has only met. That test now has him on warm terms with her, and checks that without it her birthday isn't shown. Two very slow head-shape files of the scene maker had not finished when this was written; nothing under `src/SceneMaker` is changed here.
- `marks.test.js` (new, 18 tests) tries it both ways: JAX and marked adults go through; every blocked case stays blocked.
- After the last small mend, the tests of people, the circle, the phone, setting up and birthdays again: none failed. ESLint: no errors.
- `scripts/scenarios/roboticist67.test.js` has one failure ("the map shows those wars"), the same on `try/editor` without this work.
- One conflict in the merge, in `phoneLife.js`: group 5's birthdays "not of strangers" and this one's "only of those whose age he knows". The second holds the first in it.

Played in a new game of Rise to Power with a pretend AI, one week and back:

| Who | What was tried | What happened |
|---|---|---|
| JAX | his page, his form, how he looks, a scene, a story line giving him an age of 3000 | Ageless throughout, nothing asked, the scene opened and went on; the line changed nothing |
| Harriet Penrose, a known adult not met yet | page, scene picker | Adult, her age hidden, allowed |
| Nova Reed and Theo Lark, brought in by the AI as adults (Theo in the middle of a skip) | page, picker | Adult, allowed |
| Kit Reed, brought in as a child | a scene alone and together with JAX, the form at 30, a story line making him Adult and 25 | refused each time, still Child |
| Isla Reyes, born 8 January 1998, a friend | 1 January, then 8 January 2016 | Child · 17 with no looks, scene or romance; then Adult · 18 with no line written |
| Sam Vale, nothing said | page, picker | no mark, asked; Adult once set on the form |
| Undo of the week | everybody again | Theo gone, Isla Child · 17, Kit and JAX as they were |

![On a phone, and the contact card in the game's phone](phone.webp)

No "0", "NaN" or empty age was seen on any of these pages or in what the AI was sent.

- After switching the AI's words on: the 368 test files that touch the cards, setting up or the AI's text. Two tests held the old words and now hold the new; otherwise only the known ones and the catalog's.

## Players see
The notice `2026-12-adult-child-ageless` and the eight strings are in, added when it was checked.

The lines it was written from:
- JAX is Ageless: nobody asks how old he is any more.
- Everybody's page says Adult, Child or Ageless, so you no longer have to find out dates of birth.
- Get to know somebody and you learn their real age and birthday.

The strings, in `public/lang/catalog-en.json`:
- Adult
- Adult or child
- Age, if you know it (or the date or year they were born)
- Ageless
- Nobody to ask yet. Anyone you meet whose page says Adult or Ageless can be picked here.
- Put them on your web
- Their page has to say Adult or Ageless first: (with a space after the colon, as in `bedroom.jsx`)
- You'll learn how old they are as you get to know them.

## Open
Waiting for the owner's yes, so don't build it without:
- **A simpler card for JAX:** without the black card, the web and what else makes no sense for him. Asked, not answered yet.
- **Androids.** Only the mark is ready for them. They need a "built" date of their own, not a birthday: an ageless person with a date of birth less than 18 years ago is refused as under 18, on purpose. Always with an adult's face and body.

Never tried:
- **The real AI.** Everything was played with a pretend one. To watch: does it write `grown: adult` or `grown: child` where the years aren't clear, and does it hesitate over JAX in a scene? The scene AI's fixed rule says never anyone whose age is not certain, and is unchanged. If it hesitates, that needs a line for it and the owner's yes to the words.

Known, and left as it is:
- An age written in words on a card ("fourteen", "a teenager") is not read: with no other age they are asked about. Beside an Adult mark, the mark stands.
- Somebody marked Child with no date of birth stays Child, as there is no birthday to wait for, until an age under 18 is written for them.
- The AI is told people's exact ages; only the player's own pages hide them.
- The scene screen calls everybody "she" and "her", JAX too, as it did before.
- Old saves: not looked at, as decided.

## Closed on 27 December, 20:45: words on a card (B-590), by Claude F
Found by Alpha and "Test finished work with Alpha". Stricter only; no new words are read, only the ages `statedAges` already read.
- **An age under 18 in a card's words is a child's, whatever stands beside it:** an Adult mark, a birth date, an age on another record. Before, a birth date of an adult won. (`ages.js` `childByCard`, `sceneGate.js` `markOf`)
- **With no birth date the words become the card's Child mark the moment the card is read** (`circle.js` `normalizePerson`). Before, a line could give an age of 25, or replace the words and then say adult; so could the form after the words were rewritten. None of that lifts it now.
- **Beside a birth date of an adult the words count as long as they stand.** No line of the story or the Advisor takes them off, nor does a change to the same person's contact or profile (`people.js` `syncPeople`). The player can, on their page: the words may be of somebody's children or of long ago. The scene then says "What is written on her card says they are under 18."
- **What it costs:** a grown-up with a birth date whose notes say "two girls, aged 9 and 12" is refused until the player rewords that. A card with no birth date marked by words that were about somebody else can only be taken off by the player and made again.
- **Tests:** two new in `marks.test.js`; the 132 test files that touch cards or ages pass (1,466). Two skips of a month: the same save, the same text to the AI, Undo exact. Rise to Power's own people are all as they were.
- **Still open, B-596:** words with no plain age ("a teenager", "schoolgirl, 15", "16/f", "nearly 17") are not read as one. With no mark the game asks; with an Adult mark, from the AI or on the form, they pass.

## Closed on 27 December, 21:15: three places that never asked, by Claude F
Found by "Test finished work with Alpha" on `db093eeb0`. Stricter only. One question, `saidUnderAge` (or `underAges`, the same for many names at once), now stands in front of all of these:
- **What the Advisor is asked.** A child is no longer listed among those still without a band or an attraction. The whole household block is made without whatever is for adults alone: nobody under 18 is told of as a wife, a girlfriend, a lover or somebody he is talking to, nor with a band, a number or a black card (`household.js` `toldOfAdults`). A child's own chat is told none of it either.
- **What a line may write.** A band, an attraction, looks or a black card for a child are left out of a `[HOUSEHOLD]` line, and the rest of the line is kept. A line that makes one a girlfriend or a Bride isn't filed. The same for a line that gives an age under 18 itself.
- **The black card.** A child's page has no button to give one, the list on the Lust page doesn't offer them, and `refusedByHand` refuses it by any other way. One sent as a present or handed over in a skip isn't kept as held. One already there can still be taken back.
- **What is there already** comes off a child's records at the next change or skip (`people.js` `settleAges`): band, attraction, experience, size and the black card, nothing else. Where an adult's birth date or mark stands beside the words that say under 18, nothing is deleted, as only the player can tell which is wrong; it is told to nobody meanwhile.
- **What a line asked and didn't get is said** under the reply as "Not saved", also an age refused for a marked child.
- **Looked at besides:** the dating app takes nobody under 18, and a match never writes over the card of a child of that name (new). Lust, the web, the scenes, the three identities, texts and stages asked already. Affairs come from the lovers' list, which asks. Wants stay: they are what anybody is after in their life (a job, a debt paid), a child too.
- **Tests:** `ratedAdults.test.js`, 25: a child by mark, by birth date, by words and by an age on the records, each with an adult beside them who must still get everything. 1,466 tests near ages and people and 1,919 near filing and the pages pass. Two skips of a month: the same save, the same text to the AI, Undo exact.
- **Looked at in the built game by Alpha:** a marked child's page, with a band, a number and a black card put on their records beforehand. A month's skip took all three off. The page still showed the band's row, and its "Nickname and band" form a box for one: both are gone now for anybody under 18.
- **Open, B-597:** "Minor aristocracy" or "a minor celebrity" in somebody's profile reads as under 18, so she is refused for scenes and now loses her band where she has no birth date or mark. It is an old check (`household.js` `adultOnRecord`) and was left, since changing it makes the check looser: that is the owner's to say. Until then, reword the profile.
- **Beyond the three gaps:** the reply now says "Not saved" when a line about a child was left out or an age was refused (the tester's suggestion); girlfriend and Bride lines, presents and dating matches ask the same question (Alpha asked for it). The owner asked for none of these in so many words.
