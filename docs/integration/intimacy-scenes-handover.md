# Handover: Opus High | Live scenes and sex drive (`intimacy-scenes`)

The plan this branch carries out is [one-to-one-rework.md](one-to-one-rework.md), the "Opus High" section. All four
checkpoints are in the live scene: what the player sees, what they can do next, and what the following night starts
from now change. It is not a new screen or a list of numbers.

## What a player now experiences

| In a scene, before | Now |
| --- | --- |
| The model wrote her reaction; whatever it said counted | The game decides her turn first, from her drive, what she likes and refuses, the place, her discretion and the turns before. The model writes the prose for that decision. |
| Two fixed buttons, "Check in with her" and "Let her lead" | Moves that fit her right now, with Stop always present. After a stop or a no he is not offered more. When she asks for privacy, "Go somewhere private" is offered. |
| The same move met the same way | Said twice, she answers differently. Asked to check in twice, she answers by taking over. The same move a third time, she shows him rather than saying it again. |
| She never started anything | A familiar partner with high desire starts it her own way (her spot as the plan). One much keener than him takes over. A satisfied partner, shown his skill while his abilities are on, takes her turn. |
| Every evening led to sex | With low desire or stamina, a partner who values time together chooses an evening together. The beat then counts no acts and no peaks, whatever the reply says. |
| An affair played anywhere | An undisclosed affair at a public venue: she proposes somewhere private first. |
| Nights did not carry over | Each adult has a drive. Time apart restores interest (faster for a high libido) and his stamina, without starting anything. A good night leaves her satisfied and wanting more. The next meeting opens knowing one move that went well, or that they stopped early. |
| No drive control | Drive (in her panel): Low, Medium, High or Very high for each of them, or "As written" to go back to the save's own words. |

Screenshots (rendered from the real component, Roboticist save) are in
`docs/screenshots/intimacy-scenes/`:
- `scene-familiar.png`: a familiar partner takes the initiative.
- `scene-low.png`: low desire, so she chooses time together.
- `scene-affair.png`: at a public bar she asks for privacy.
- `update-notice.png`: the update notice.

## Commits (all pushed to `intimacy-scenes`)

| SHA | What |
| --- | --- |
| `84eab99` | Drive engine, partner turns, beats keep her turn, scene screen, first notice, tests |
| `f893a56` | gameplay.js: playSceneBeat and sceneVariables (separate commit, as the plan asks) |
| `f6a8f09` | Privacy she can act on, no asking for more after a stop, repeated move escalates, skill and initiative, demo script |
| `366b3d8` | gameplay.js: a group scene plays as before |
| `e223c82` | His stage from played scenes in the fixtures; Virgin Phase versus Mastery demo |
| `39dadd2` | Major update notice with its own theme (herTurn); screenshots |
| this commit | Handover, demonstration output, Integration patch |

## Field map

`world.sceneDrive` is new, top level, and kept through `normalizeWorldState` (tested by reload):

```
sceneDrive: {
  baseline:   { [person]: { libido: 0-100, by: "you" } }      // only what the player set in Drive
  encounters: [{ scene, with: [names], date, stopped,
                 people: { [person]: { desire, stamina, satisfaction, stopped, highlight? } } }]  // at most 60
}
```

`person` is `"Him"` for the player (the name is never assumed) or her name as the scene has it. Each beat of
`world.scene` gains `turn`:

```
turn: { kind, response, reason, action, sexual, initiative, plan?, beat }
  kind:     begin | stop | pause | checkin | lead | private | together | slower | faster | liked | limit | intense | move
  response: welcomes | leads | initiates | redirects | slows | pauses | declines | reassures | rests | stops | together | private
  sexual:   false means no contact in this beat: acts and came are emptied, bars are not pushed
```

Where each number comes from:

| Quantity | Source |
| --- | --- |
| libido (long-term) | Drive setting. Otherwise, for him, the Bedroom's own words ("a strong, constant drive" in the Roboticist gives 90). For her, her record's words ("passionate", "shy", "high libido"…), offset per person so two silent records differ. Otherwise 50. |
| desire (now) | The last meeting's level, returning towards libido with time apart (`desireAfterDays`; time constant 0.8 + (100 − libido)/25 days). Plus a plan for tonight, time apart for someone attracted (after a real meeting only), and attraction. |
| attraction | His: her card's 1–10. Hers: his looks, Magnetism as set, nights together, how the last one went. |
| stamina | 100, or the last meeting's level recovering within about a day; recovery abilities speed it up (`staminaAfterDays`). |
| satisfaction | 50, or the last meeting's level fading over about 5 days, longer with Echo on (`satisfactionAfterDays`). |
| his strengths (`strengthsOf`) | Powers as set: recovery (Regeneration, or the Bedroom's "fast recovery"), skill (Absolute Mind; Three Lives when not Off), appeal (Magnetism unless Off; looks 8 or more), afterglow (Echo On). Mastery is his stamina stage, 0 to 1. A power set Off gives nothing. |

His strengths change only her satisfaction, her initiative and his own drain, and only while she is receptive. The
Bedroom's bars keep their own bonuses (Creamer, Grip, attraction, first stage) and are not touched, so nothing is
counted twice.

## Exported functions (`src/runtime/sceneDrive.js`; pure, run in bare node)

- **Projection.**
  - `driveAtStart(world, scene, {date})`: each adult as the scene begins.
  - `driveOfScene(world, scene, {date})`: folded over the beats' turns, giving `{start, now, turns, strengths}`.
- **Accepted-turn update.**
  - `afterTurn(people, turn, beat, {name, strengths, pace})`.
  - `partnerTurn(state, his, move, context)`: the decision.
  - `nextTurn(world, scene, move, {date, discretion})`: preview her turn without committing anything.
- **Elapsed time.** `desireAfterDays`, `staminaAfterDays`, `satisfactionAfterDays`.
- **Persistence.**
  - `encounterOf`, `withEncounterKept` (rewritten from the beats after each accepted beat) and `withoutEncounter` (cancel).
  - `lastEncounterText` (for the beat) and `lastTimeOf` (for the screen).
- **Screen.** `contextChoices`, `libidoOf`, `withLibido`, `withoutLibido`, `libidoStep`, `wantWord`, `youWantWord`, `tiredWord`.

The drive is always the beats' projection, so these hold without extra code:
- Undo or take back removes the beat, and with it the beat's effect.
- Regenerate decides the same turn again, deterministically, and leaves one encounter.
- Preview (`nextTurn`) writes nothing.
- A model reply cannot set `turn`, `sceneDrive` or relationship records: `beatFromAnswer` takes the game's turn and nothing else from the reply (tested).

## Consent and the gate

- `sceneGate` is unchanged and still runs before every beat. The Roboticist's start form sets his date of birth (19 March 1997) when a campaign begins, so he is 18 from the first scene. The fixtures use that date.
- Stop and pause are granted at once, whatever her desire.
- A written limit is declined, with no contact in that beat.
- Desire, attraction, past nights and his powers never decide consent; they only shape what a willing partner does.
- No penalties are added: no fatigue imposed on him beyond his own stamina (which his recovery restores), no jealousy, discovery, pregnancy or loyalty changes.

## Tests

```bash
node --test src/runtime/sceneDrive.test.js src/runtime/sceneDrive.play.test.js
```

- **`sceneDrive.test.js`** (11): the pure model.
- **`sceneDrive.play.test.js`** (18), on `scenarios/Fate-London-Roboticist-5.4.1-Scenario.zip`, each beat committed exactly as playSceneBeat commits it, with a mock reply:
  - the premise from the save; first versus familiar; high versus low desire (with a lying reply); abilities on versus off; his stage
  - repeated input; stop (with a lying reply); regenerate, take back and cancel; the scene's own record never read as the last meeting
  - date rollover; resume after reload; affair in public and going private; no asking for more after a stop; first meeting not counted as time apart; skill bringing initiative
  - a model reply unable to overwrite records
  - the gameplay.js wiring, checked from source as the repo's other scene tests do

Existing scene tests still pass. One `scene.test.js` test ("a scene leaves how she feels…") fails on the base commit too, and passes alone: it depends on run order. Full suite (`npm test`, at `a48ba77`): 13,409 tests, 13,362 pass and 44 fail. None of the 44 is new: every failure either fails on the base commit `567e2d4` or is in the earlier known baseline. Two were checked on the base commit directly: the run-order scene test, and "trading is settled once even when there is no venture" (personalPaths). `npx vite build` passes.

## Demonstrations

```bash
node scripts/demo/sceneDriveDemo.mjs
```

Output: [intimacy-scenes-demo.txt](intimacy-scenes-demo.txt). For each case it shows her turn and why, what was counted, the moves offered, and each adult's drive. Highlights:

- **First versus familiar.** First night: "welcomes it… a first night: curious and a little nervous". Seventh night: "starts it herself, her familiar way [her move] (plan: the window seat)".
- **High versus low desire.**
  - High: she reaches for him first.
  - Low: she settles in with him, talking. The reply claimed sex and a peak; neither was counted. Offered: "Stay close and talk | Stop here".
- **Abilities on versus off (Mastery stage).** Her satisfaction is 92 versus 88; two days later she starts at 87 versus 75.
- **Virgin Phase versus Mastery.** Her satisfaction is 83 versus 88.
- **Repeated input.**
  - Check in: she reassures him. Check in again: she takes the lead.
  - "Kiss her" three times: welcomes, says she likes it slower, then shows him.
- **Stop.** The reply claimed two peaks; nothing was counted. Next day: "they stopped when one of them asked to, and that was respected".
- **Regenerate.** The same turn again, one encounter. Taken back, her satisfaction returns to 53.
- **Date rollover.** His stamina is back to 100 the next day. Her desire is 47 the next day and 86 after a week. The next meeting recalls "Slow kisses down her neck".
- **Resume after reload.** The next turn is the same.
- **Affair.** Public bar: she proposes somewhere private. Her flat: she makes the first move.

## For Integration ([intimacy-scenes-integration.patch](intimacy-scenes-integration.patch); applies cleanly to this branch, tested)

1. **Undo history.** `"sceneDrive"` in `RECORD_SECTIONS`, its normaliser and its label "Drive". A record undo then takes drive changes with it. Take-back and cancel already handle the drive locally.
2. **sceneEnd.** `nightToKeep` receives the scene's encounter, and the kept night stores `went` (the move that went well) or `stopped`. `nightsRemembered` tells the next scene and the day-after texts. sceneEnd stays Integration's; the patch changes only that one argument in `endScene`.
3. Nothing else is needed. The encounter is already written per beat, so ending a scene leaves it as it stood.

## Limitations and next steps

- Her turn is for one-to-one scenes. Group scenes play exactly as before.
- Her choice wording comes from a small set of phrasings per response, rotated so it doesn't repeat. The model still writes the prose of each beat. On-screen choice labels and her turn's wording are not yet in the translation catalog; the panel's own labels are.
- Move reading is by keywords (stop, check in, lead, private, her written likes and limits). A custom move that names none of these is read as an ordinary move at the scene's pace.
- The Drive control is per person. There is no per-scenario default beyond what the save's words say.
- Physical-detail recognition is Astra 2's, as the plan says. Not touched here.
