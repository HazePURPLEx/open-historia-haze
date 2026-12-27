# The scene screen in bed, on one screen

**Handed in on his word,** to Claude B, 27 December 2026, 02:56: "can you submit your design for the team". The design is finished; he liked it at 02:11 ("Right thats a lot better") and settled the rest after. **Not begun:** nobody builds it until he says it may begin, in his project or to Alpha (TEAM.md, rule 11).

![The new screen, on Now](bed-screen.webp)

A working drawing: the person and every number are made up. The picture and the two tall bars are the game's own. The game's own lettering and buttons hold wherever they differ from it.

## What is wrong now

Played on `try/editor` `8cf2f5f8d`, one woman, the pretend AI, 1600 by 900 and 1366 by 768.

1. In bed the covers fill nearly half the picture, and the leaving buttons lie over their faces (B-520).
2. About 128 buttons, 14 of them in view, on a page over three screens tall.
3. The story's own choices are below the bottom edge: he scrolls for them every turn.
4. Pace is asked in two places: four buttons that set it, and three more that say it, two of them shown before he has kissed her.
5. Two buttons end the scene, and don't say how they differ.
6. "He" and "you" are mixed.
7. "Pregnancy: Possible" while new pregnancies are set to Never (B-521).

## The new screen

Nothing scrolls but the story, on 1600 by 900. From the top:

1. **A bar:** her name, the five steps, and the leaving buttons (Play the rest, End scene, Cancel scene, Back to chat), each with its line of what it does. What Play the rest would come to is said when it is pointed at or reached by key, and before it is pressed.
2. **The picture,** across the whole top as he shaped it on 24 December. Nothing lies on it but the two voices, when they speak.
3. **Left:** the story, the typing box, the story's choices straight under it, Write that again, Take that back, the tags.
4. **Right:** You, her and your load as bars; **Tension and her fill bar at full height, side by side;** five tabs; and at the foot, always in the same place, Stop here, Hold back, Fuck harder, Fuck rough and Carry on.

**The two tall bars stay as they are** (`tensionBar.js`, `fillBar.js`), moving, at their full height. I drew them thin at first, and he asked for them back: "why did you remove the cool bars they were cool" (02:09).

### Where everything goes

Nothing is taken out but twelve powers and what is under "What works differently". Each part shows only where it applies, as now.

| Tab | What is in it (`night/Board.jsx`, `Controls.jsx`) |
|---|---|
| **Now** | Closeness, pace, the position he is in (it opens Positions), what fits now, how she took his last move and why, why the tension is what it is |
| **Positions** | Change position with its three marks, All together, Use your size, The life before, his own moves and Make one |
| **Powers** | Only the nine that do something in a scene (below): a switch, or a list where it has more than on and off; the voices |
| **Her** | All her facts, moments, discretion, protection, her drive, things you gave her, ask her for |
| **You** | Stage and the bar to the next, tonight, held back, the most you hold, your drive, the size bet, how deep, his own bar, what is counted tonight |

![The new screen, on Powers](bed-screen-powers.webp)

### Which powers show

His word, 27 December, 02:14: "can you also remove any powers show here that are irrelevent to the scenes screen?"

- **Shown, 9:** The Creamer, The Grip, Slow Time, Regeneration Protocol, Mend (`sceneNight.js`), Magnetism (`sceneDrive.js`), Open Ears (`sceneHearing.js`), and Three Lives and Echo, which are marked as only for a scene.
- **Not shown, 12:** Teleportation, Bio-Adaptive Camouflage, Shield, Plasma Swords, Lightning, X-ray Vision, Null-Gravity Aura, New Face, Rewind, Past Lives, Kinetic Engine, Fortune Thread. No sum of a scene reads them. They stay on his own Powers page, set as he left them.
- **By exact name, or the mark `scene: true`,** in one list beside the sums. Never by words in what a power says it does. One he makes himself shows here if it has the mark.
- **Still for him to say:** each reply is told what every power with a setting does, the twelve too, so one left on can still turn up in the story. Leaving them out as well would make that part 2,800 characters in place of 5,600, on the test copy. It sends the AI less, never more. Not to be done without his yes.

**Her move, "She loved that", a fault and Try again** come between the story and the typing box, so they are never out of sight. How many exchanges, and "Writing response…", go beside the steps.

**The other parts of the night use the same frame,** or the screen would jump as the night goes on. What he presses in them stays as it is: the first moves, Take her to bed, Hold back or Let go and where he finishes, Go again, a shower, End the night. At the peak there are no tabs, as now. The ending page is not touched.

**Several women:** a bar each, and one tall fill bar for whoever is picked, with their names as buttons over it; Her becomes Them. **Not drawn or tried yet:** the builder shows him a picture before it is joined.

## What works differently

- **Slow down goes:** Gentle, then Carry on, does it. **Fuck harder and Fuck rough stay,** one press each, sending what they send now: "fine go with your suggestion", 27 December, 02:14.
- **One End scene.** It ends as "both agreed throughout" does wherever that button would show today (`closingParticipant`), and as the plain one does anywhere else.
- **"You" everywhere** for him, in every part of this screen.
- **Pregnancy says Never** when it is set to Never.
- **The Grip brings them both on faster** (below).

### The Grip

His word, 27 December, 02:16: "ok fix that, it should basically make both reach orgasm faster". Now it makes his bar rise 15% faster on any setting, and hers not at all, though it says it builds her up.

| Setting | His bar rises | Hers rises |
|---|---|---|
| Off | as without it | as without it |
| Low | 15% faster | 15% faster |
| Slow waves | 25% faster | 45% faster |
| Flutter | 45% faster | 25% faster |
| Hold | 50% faster | 50% faster |

**Tried in the game's own sums,** with 104 made-up women, one he knows, at a steady pace. How many presses, on average, till he is on the edge, and till she finishes:

| | Off | Now, any setting | Low | Slow waves | Flutter | Hold |
|---|---|---|---|---|---|---|
| He | 6 | 5 | 5 | 5 | 4 | 4 |
| She | 9 | 9 | 8 | 7 | 7.3 | 6.3 |

- `sceneNight.js`: `SUMS.him.grip` becomes one number for each setting, and `SUMS.her.grip` is new. For her, only the one he is with, and only in a position of sex, as his is. "The Grip" is said among her reasons too.
- A setting it does not know counts as Low, so none is slower than now.
- What the power says of itself stays, and the AI is sent nothing new. **The numbers are first guesses, his to change.**

## What stays

- Every sum but The Grip's, and what a night counts.
- What the AI is sent. The moves sent are the same words as now, less Slow down.
- She can say no as now; Stop here is always in sight. Adults only, by `sceneGate`, and [the policy](../../agents/adult-content.md) holds: the pictures stay covered.
- No flashing, no purple, no new gradients. Reduce motion is kept to.

## The camera

A better place was found for one picture, by trying it in the built game: `above-him`, looked at from `[[-.34, .88, -2.0], .8, 95, 16]`, with the camera's near edge at .005 so that the headboard isn't cut. It is the picture in the drawing. It would go into `WIDE` in `smallScenes.js`. The near edge is also read by `unCut` in `stage.js`: check nothing else in the room changes.

Further round than about 100 the room ends and the picture goes black at the right. Every other picture shown in bed needs its own place found and looked at, by eye.

## Five jobs, in order

1. **The frame:** the bar, the picture, left and right, the foot. Also the choices under the typing box, and B-521.
2. **The tabs:** the table above. The tab he was on stays as the night goes on. By keys too.
3. **Slow down goes, one End scene, "you".** Fuck harder and Fuck rough only once they are together.
4. **The camera,** for every picture in `PICTURE_OF` and those for Together (B-520). It touches no file of the others, so it can go beside them.
5. **The Grip:** the table above, with a test for each setting. It stands by itself and can go first.

**Files:** `scene.jsx` (`SceneScreen`), `night/` (`Hero`, `Story`, `Controls`, `Board`, `Bars`, `nightStyles.js`), `smallScenes.js` and `stage.js` for the camera. Lust changes `scene.jsx` and `night/Ending.jsx` too: one of them at a time.

**Done when,** in the built game with the pretend AI: one scene from start to finish at 1600 by 900 without scrolling anything but the story; every part of today's screen found again, ticked off against the table; two women; an old saved scene opened; both sizes photographed. Tests: `nightView`, `sceneNight`, `sceneCounted`, `nightCounts`, `smallScenes`. A line in the update notice.

**On a small laptop screen** (1366 by 768) every tab but Now scrolls a little. He knows.

## Beside the scenes thread's plan

[A simpler scenes screen](https://github.com/HazePURPLEx/open-historia-haze/blob/claude/project-thread-mu52p2/docs/integration/scenes-simpler/plan.md) was written the same night for the same screen. Both can't be built as they stand.

| | Theirs | This one |
|---|---|---|
| The screen | The chat with a picture, all else behind one More | The night's own look, bars in sight, all else in tabs |
| Leaving | One End scene, the rest in More | All four in the bar, one End scene |
| Starting | The chat offers the scene | Not in this plan |
| The end | Straight back to the chat | The ending page stays |

**For the screen itself, this one is the one handed in on his word:** he asked for the bars back when they were gone. **Their start from the chat, the ages and the small fixes don't clash with it** and are for him to say yes or no to by themselves. So is their end, straight back to the chat.

## For the group to say

1. Can it be built as drawn, and is anything on today's screen missing from the table?
2. Does anything here break what he has already said yes to?
3. Which comes first, this or Lust?

## Checked: every button of today's screen

All of them pressed in the built game (`c8b01e480`), one new woman, the pretend AI: none is dead. The peak, the six finishes, Go again, the shower and every way to leave too. Not pressed: several women, gifts, The life before.

- "Check in about a slower pace" and Slow down do the same thing. Slow down goes, so the other stays.
- **The eight size buttons stay as they are** (his word, 02:55: "actually leave it").
