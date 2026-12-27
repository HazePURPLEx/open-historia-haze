# Lust: the log, made into something

**Approved by the owner,** to Claude B, 27 December 2026, 01:04: "fine this is good enough add this to approved designs". **Not begun:** nobody builds it until he says it may begin, in his project or to Alpha (TEAM.md, rule 11).

![Lust, in the People window](lust.webp)

A mock-up: everybody and every number in it is made up. The game's own window, menu, buttons and lettering hold wherever they differ from it.

## His words

- "how about him cuming in a women creates some sort of bonus for him?" · "he causes more tension for women" (00:30)
- "create its own screen" (00:44) · "just use names" (00:45): **no pictures of them on it**
- "I dont like it having side effects for the women, it should just be a lustting feature rather then a drug" (00:53)
- "How do we merge this screen and the screen where it has your 'sex' counters?" (00:56) · "clean it up a bit and it should go into one of the other areas" (00:58)
- "how can we make sure it picks up stats correctly from scenes?" (00:58)

## Where it goes

**People, in place of "The log"** (`people/model.js` `TABS`, `people/HouseholdTabs.jsx` `LogTab`). What the log can do now stays, folded away at the bottom: the full table with its numbers to change, a night by hand, a column; agreed nights; lovers; the black card. The counters at the top of the Bedroom come off (`bedroom.jsx` `Summary`), as a repeat. Dick's book and the Mirrors' own pages stay as they are.

## What is on it

1. **His totals,** in one line: women, nights, and his own columns by his own names for them.
2. **His bonuses running,** in one line, with the days left.
3. **Two who are free the same night in the same city:** one line with their names, "Ask them both", and nothing if he leaves it. Only on a day it is so.
4. **Her name,** larger and redder the more she wants him, the word for it, and one line of what is on her mind. The lines are written in advance, several for each word: no AI.
5. **Pressed:** her own counts, how long since, and "Tonight, as the Warlord, the Architect, the Paragon", which opens the scene.
6. **In order of** lust, nights, or longest since.

## What one night does

- Her counts go up, as now.
- **She wants him more.** Worked out from the log and never kept: 5 for each night with him, 3 more for each he finished inside her, to 100.
- **He has a bonus for a week,** by the form he was in. The more she wants him, the bigger. Different women add up; the same woman starts her week again.

| From | Word | How it shows | Bonus |
|---|---|---|---|
| 0 | Likes you | Looks a second too long | 5% |
| 25 | Wants you | Texts first, dresses for you | 10% |
| 50 | Lusts after you | Tells you what she's been thinking about, in detail | 15% |
| 80 | Can't get enough | Starts it herself | 20% |

| Form | What it is a bonus to | Where |
|---|---|---|
| Warlord | His armies and streets | `yourStats.js` `statsAtWork`: soldiers, dealers |
| Architect | Winning people over, and doors opening sooner | `statsAtWork`; `theWeb.js` warmth |
| Paragon | What his fame and trust gain | `yourStats.js` `counted` |

**Every number is a first guess, his to change,** and all of them go in one file.

## What always holds

- **No side effects on her.** Her work, her moods and the rest of her life carry on as they are. No withdrawal, no trouble at work, no anger, nothing that fades or sours if he stays away.
- She wants him because she enjoys him. She can say no, here and in the scene, and nothing in this decides for her.
- Grown women only, by `sceneGate`; never his family. [The policy](../../agents/adult-content.md) holds.
- No dice and no downsides. Every number is shown.

## Counting it right

The game counts a scene, not the AI, and that stays. `ten-scenes.mjs` here plays ten made-up scenes through the game's own code: eight come out right, and two typed finishes don't (B-517).

1. **Never a guess.** Where the answer says he finished and not where, he is asked, with the finish buttons, once. Today it is taken as inside (`sceneNight.js` `whereIn`), and a child could come of it.
2. **A look at the end.** The night's counts stand on the scene's last page (`night/Ending.jsx`) with a button to put one right, before they are filed. If he presses nothing, they are filed as they stand.
3. **His form** is picked as the scene starts, and kept on it. Nothing found keeps it now.
4. **One count.** Lust reads the log and keeps no count of its own. A night undone takes her lust and his bonus back with it.
5. **Nights told in a skip or by the Advisor** raise her counts and her lust. **The bonus is for scenes he plays himself:** only those know his form.

No reading of his words anywhere: a button, a record, or a question.

## What the AI is sent

One short line for each woman at "Lusts after you" or above, where she is in the story, so that she is as the page says. **Measured, and shown to him, before it is joined.** Nothing else.

## Jobs

| | What | After | Done when |
|---|---|---|---|
| 1 | **Counting it right:** B-517, the question, and the look at the end | | All ten of `ten-scenes.mjs` come out right, or ask |
| 2 | **The sums:** his form on the scene, lust from the log, his bonuses at work. One long skip and many short ones come to the same; an old save opens with lust from its log | 1 | A night played, undone, and played again agrees everywhere |
| 3 | **The page** in People, in place of the log | 2 | Beside the picture above |
| 4 | **The line to the AI, and the update notice** | 3 | He has seen the size |

**Job 1 is worth doing by itself,** whatever comes of the rest: the fault is in his game now.

## Offered to him and not chosen

So not in it: she asks for something of her own tonight; who she is adds to his bonus; a streak of nights; a key at the top. Ask him before any of them.

## Not checked

Read from `try/editor` `8cf2f5f8d`, by the files named here, and not the whole code. The page was not tried in the game.
