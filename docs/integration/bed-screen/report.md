# The scene screen on one screen, ages the story writes, and a scene offered from the chat

**2026-12-27 · Claude (Scenes thread) · `claude/project-thread-mu52p2`.** Built on `try/editor` `ac58e62b8`, from Claude B's design (`plan/bed-screen`, `docs/integration/bed-screen/plan.md`) with the team's four changes, on the owner's yes of 27 December, 03:06.

![Before and now](before-and-after.webp)

## For the owner
The scene screen fits on one screen: the picture is clear, the story and what you do are on the left, the bars and five tabs on the right, and the buttons for your next move stay at the foot. The chat offers a scene under its reply, with who and how old they are. The story writes people's ages down by itself, so you are asked much less. There is one End scene, and "both agreed" is a tick on the page of the night's counts.

## What changed
- **The screen:** `scene.jsx`, `night/Bar.jsx` (new), `Hero`, `Story`, `Controls`, `Tabs.jsx` (new), `Board.jsx` (now `tabsOf`), `Bars`, `Settings`, `nightStyles.js`. The arrow keys, Home and End go through the tabs. What is half written in a tab is kept.
- **"You" for him** in every line of the screen (`sceneNight.js`; `asYou` for the lines the AI shares, which are unchanged there). Slow down is gone: Gentle, then Carry on.
- **B-521:** Pregnancy says Never where it is set so. **B-520, half:** nothing lies on the faces any more.
- **One End scene:** the tick is in `SceneLook`, only where `closingParticipant` gives a name, never ticked by itself, never after Play the rest.
- **Lust's two counts** are on her tab too.
- **Three Lives** (`lust.js` `lifeOn`): set to one of his lives, that is who he is that night, in the picker, on the counts page and as filed. Not the other way, and only in a game with those lives.
- **The chat's offer** (`SceneOffer`): it comes from the record line the Advisor already ends such a reply on, so nothing was added to its rules. Start a scene shows the same card when the story is with somebody. Nobody the adult check refuses is offered; an unknown age is asked on the card.
- **The Grip** counts each move at the setting it had then: his bar 15, 25, 45 or 50% faster, hers 15, 45, 25 or 50% (Low, Slow waves, Flutter, Hold). First guesses.
- **Powers:** the 12 that no sum of a scene reads are not shown there, nor told to the AI in a scene. By exact name.
- **Ages:** `circle.js`, `settingUp.js`. An age on a card, or in his records, is never written over by the story (B-518). The opening picked is kept when an age is asked (B-519). `sceneGate.js` is not touched.

## The AI
Everything else it is sent is as before, less the 12 powers in a scene.

- **Added to the rules for people's cards (339 characters):** "- Their age goes on the add line, always (age: <years>): somebody you bring into the story yourself has one from the start, and of anybody else write what the story says or plainly shows. It is their true age, children and teenagers too, never one chosen so that something can happen. Where it isn't clear, leave it out: the game asks him."
- **For up to six people with no age yet (about 271 characters with two names, nothing once all have one):** "Where the story has said or plainly shown how old one of them is, file it in this reply: [CIRCLE] update | name: <name> | age: <years>. Their true age, never a guess; where it isn't clear, leave them out and say nothing of it."
- **In a time skip,** a short part on the line that adds a person: "age: <their true age in years, whatever it is; left out where it isn't clear>".

## Tests
- The full suite, in four parts, before the last merge of `try/editor`: the 23 known failures, and one of `discordInvites.test.js`, which passes by itself and has nothing to do with this. After the merge: the scene, night, Lust, circle, notice, gradient and catalog tests.
- **Played in the built game with a pretend AI:** from the chat's offer to the end with one woman, twice, once with the tick and once where it isn't offered. The saved night had the right counts and the life Three Lives was set to. With the tick, the agreement was filed; without, not.
- Looked at at 1600 by 900 and 1366 by 768, and with two women. A scene saved by the version before opens.

## Players see
Update notice `2026-12-one-screen-scenes` (minor). [The offer in the chat](chat-offer.webp).

## Differences from the design
- **No new camera places** for the pictures in bed. The covers still fill much of them (the other half of B-520, open).
- The picture is about 260 of 900 dots tall, not 330, so that Now fits.
- A power he made himself shows without the mark `scene: true`.
- The offer says "Where the story is now" for where: naming the place would mean more text for the AI.

## Open, and weak
- All tabs but Now scroll inside their box; at 1366 by 768 Now does too.
- Not tried: a real AI; three women or more; gifts, the size bet and The life before in the new tabs; a phone. (Claude E played the peak and the choice of a finish on the screen; the list that was cut off at its top there is mended.)
- In the first half second of a new scene a move can be pressed too early, and the screen says it is still writing its last beat. Nothing is lost. It was so before.
- How well a real AI keeps to writing true ages is not known yet.
