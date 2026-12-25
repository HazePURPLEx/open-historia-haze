# Your body and looks, as something people see (R-1): the plan

**25 December 2026 · Claude B.** Two pages. Nothing is built until the owner says "begin".

## What you'd get

**1. A proper page in place of the text box** (You, Body and looks). You set each of these yourself:

| | |
|---|---|
| **Body** | height, build (slim, lean, athletic, muscular, big), how defined you are |
| **Face** | face, eyes, hair and its colour, beard, skin |
| **Marks** | scars, tattoos, piercings, each where it is |
| **How you dress** | in a few words, as now; what you have on comes from your things |
| **In your own words** | anything else. Your text of today goes here, untouched |

**2. One mark for how you look, 1 to 10, picked by you.** It's the rating you have now, at the top of the page. The game never works it out, and never changes it.

**3. People who have seen you know how you look.**

| Who | Today | After |
|---|---|---|
| The Advisor, a time skip | your text and your mark | the same, shorter and clearer |
| A scene, a call | your mark | your mark, and what they can see |
| **Texts** | nothing | somebody who has met you, or has your photo, knows how you look |
| **Group chats** | nothing | the same, said once for the group |
| **The dating app** | your text, and "about one in three would like him, whoever he is" | your mark counts. They still choose for themselves |

Somebody who has never seen you isn't told. When you send them a photo, they are from then on.

**4. Your figure in the scene maker matches.** A button on the page, **"Make my figure match"**, sets its height, build, definition, hair, eyes, skin and beard. After that you change the figure by hand as you like. It's for you alone, never the women, and it never happens without that button.

**5. Training shows.** Every training session you keep, planned or a routine, counts:

- 12 sessions: a step more defined.
- 40 sessions: a step more built. You can switch this one off, to get leaner and no bigger.
- It says so on the page, with what changed and when. You can undo it or set it by hand.
- Your Fitness number goes on being moved by routines as it is now.
- It stops at the top step. **It only ever adds:** a missed week takes nothing away.

**6. No downsides.** The rule that says "about one time in four he is treated as a face, not a person" goes. Nothing like it comes back.

## What gets put right on the way

- Two places search your text for words such as "athletic", "muscular" and "attractive". That's guessing from keywords, which you've ruled out. They'll read the page's own settings.

## What it costs the AI

| Request | Today | After, about |
|---|---|---|
| A time skip | your text, your mark, and the "cost" rule | **smaller**: the cost rule alone is longer than the new line |
| The Advisor | the same | smaller |
| A text or a group chat | nothing | **one line more, about 150 characters**, only for people who have seen you |
| The dating app | your text | about the same |

No new requests. I'd measure every one before and after and show you.

## What stays

- Every person chooses for themselves. A 10 makes people notice; it never decides for them.
- Nobody under 18 is ever told your mark or reacts to your looks.
- Your saves: the page opens filled with your own text and mark. Nothing is guessed out of the text, so height and the rest are empty until you set them.
- Rise to Power, 6.6 and 6.7 stay as they are.

## In what order, each one playable

1. The page and the mark; the Advisor, skips and scenes told from it; the cost rule and the keyword guessing gone.
2. Texts, group chats and the dating app; who has seen you.
3. "Make my figure match".
4. Training.

**What might not come out well:** the figure can match height, build, hair and colours, not your face as you'd describe it. And whether people *mention* your looks more is up to the AI: I can tell it, I can't make it.

## Three things to decide

1. **Who counts as having seen you?** My pick: anybody you've met in person or been in a scene with, anybody you've sent a photo to, and your matches.
2. **Training: 12 and 40 sessions a step?** Faster or slower is one number.
3. **Do changes of hair, clothes and marks in the story show by themselves** (you write "I shave my head", and the page follows)? My pick: yes, it says so on the page, and you can undo it.

## Where it is in the code

`character.js` (`body`, `looks`, `looksText`), `powersInPlay.js` (`looksWords`, `COST`), `sceneDrive.js` (`POWER_SAYS.appeal`, `herAttractionOf`), `privateContinuity.js` (`physique`), `gameplay.js` (the dating app's and the phone's requests), `schedule.js` (`training` plans and routines), and the scene maker's own shape (`names.js`: `height`, `muscle`, `weight`, `abs`).
