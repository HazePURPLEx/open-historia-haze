# The night: the scene screen rebuilt

The owner's go-ahead: HazePURPLEx, 24 Dec 2026, 20:08: "get this feature into ingame … EVERY part covered, it works correctly with other scenes / updating stats etc. Spend time getting it right." Old saves don't matter (20:08): build for new games, but never crash where a record is missing.

The look he played and shaped with Claude A is `/home/claude/bar/screen` (`page.tpl.html`, `close2.js` = the tension bar, `mk.py` shows where the fill bar's code comes from: `../depth/index.html`). Its sums are placeholders: **the sums are below.**

## Lines nobody crosses

- **No picture of the sex, still or moving, and nothing that stands for it.** The pictures are the 24 scenes as they are (kissing, holding, lying close, covers on), matched to positions by `smallScenes.js`. No new ones, no thrusting or rocking, no covers off. No bar slides back and forth: the tension bar only fills, its strings sway.
- The explicit writing is the AI's, by the Bedroom's own rules. New words of ours on the screen are plain and not explicit.
- **Adults only, she can always say no.** `sceneGate.js`, `partnerTurn`, `went`, "Stop here", limits: untouched, and they win over every bar. A beat with no sexual contact moves no bar.
- **Nothing hidden, no penalties, no hidden dice.** Every effect is said on the screen in a line ("Her +14, she loves this pace"). Nothing ever drops or fails as a punishment. The pregnancy number shown is the very number used.
- No rule or limit he hasn't got here. If something isn't settled below, take the simplest reading, and write it under "Picked" at the end of this file.
- **Not one more AI request than today,** and a beat's request no longer than today's by more than 200 characters (measure it before and after). No real AI in tests.
- No matching on words in free text. Practices, powers, bands and labels by their exact names or fields only.
- Nothing flashes; under three changes a second. No gradients, no purple.
- Every option on today's screen stays on it.

## How it is kept

As now, **everything is folded from `world.scene.beats`**, so Take that back and Write that again undo exactly their effects. A beat keeps what he set for it, in one new field, `how`:

```js
beat.how = {
  closeness: "tease" | "close" | "all",
  pace: "gentle" | "steady" | "hard" | "rough",
  position: "Missionary",          // a Bedroom practice by name, or ""
  where: "inside" | "anal" | "swallowed" | "elsewhere" | "",   // only in a beat he finishes in
  whom: "Nadia",                   // who he is with (several women), else the only one
  held: true | absent,             // he held back
  gift: "Black lace set" | absent, // brought out in this beat
}
```

The scene keeps the last of them as its settings (`scene.closeness`, `scene.pace`, `scene.position`), so leaving and coming back changes nothing. Between nights, one record on the world, written as the scene ends and undone with it:

```js
world.sceneKeeps = {
  him: { load: 0..120, most: 100.., date },
  women: { [name]: { fill: 0..100, after: "guilty"|"glowing"|"hooked"|"", known: { pace: true, closeness: true }, nights: n, date } },
}
```

## The one engine: `src/runtime/sceneNight.js` (pure, bare node)

```js
nightOf(world, scene, { date }) => Night | null      // as it stands after its last beat; what the screen draws
nightAhead(world, scene, { asked, how, date }) => Ahead   // before a beat is written: what it reaches, who peaks, the line for the AI
withNight(beat, ahead, { world, scene, how }) => beat     // the answer held to it (takes the place of withBarsPushed)
nightKeeps(world, scene, { date }) => world               // at the end: sceneKeeps, and what each night record needs
riskOf(world, name, date, fill) => { pct, why }           // the same sum expecting.js uses
```

`Night`:

```js
{
  step: "mood"|"close"|"together"|"peak"|"after",
  him: { at: 0..100, finishes: n, sensitive: bool },
  women: [{ name, at: 0..100, finishes: n, sensitive: bool, part }],
  tension: { at: 0..100, why: ["She's married", "The first time with her"] },
  closeness, pace, position,                         // what is set now
  comfort: { at: 0..100, past: bool },               // at the same scale as closeness: tease 30, close 62, all 95
  spot: { position: "" | name, closeness: "" | word, found: bool, on: bool, tried: n, of: n },
  creamer: { on: bool, at: 0..100, stage: "" | "Wet" | "Soaked" | "Creamy" | "Everywhere" },
  load: { at: 0..120, empty: bool, rounds: n },      // percent of the most he can hold; rounds: his stage's
  fill: { [name]: { at: 0..100, risk: 0..100, why: "" | "condom" | "pill" | "never" | "carrying" } },
  swallowed: { [name]: 0..100 }, anal: { [name]: 0..100 },   // 0: not shown
  tags: ["He's sensitive", …], last: { her: +14, him: +11, line: "Her +14, she loves this pace. Him +11." },
}
```

## The sums (every number a starting point, in one table at the top of the file)

**A press** is a beat with sexual contact. Him and her:

- `him += 100 / lasts × closeness(.65, .9, 1.15) × pace(.6, 1, 1.3, 1.6) × (1 + .35 × tension) × position(favours him 1.15, both 1, her .9) × The Grip on 1.15 × friction × his drive(.8, .9, 1, 1.15)`
- `lasts`, in presses at a steady pace, by how attractive she is and his stage (first, second, third, later); between rows by straight line, unrated as 5:

  | | first | second | third | later |
  | --- | --- | --- | --- | --- |
  | 5 or less | 6 | 7 | 8 | 9 |
  | 7 | 3 | 5 | 7 | 9 |
  | 9 | 2 | 4 | 6 | 8 |
  | 10 | 2 | 3 | 5 | 8 |

  In his first stage an older woman counts 2 more (10 at most). Each round after the first lasts a quarter longer. **He always gets at least two presses in a round.** A band's old pull on him (virgin 1.3, tight 1.25, accommodating .9) stays.
- `her += base × closeness(.7, 1, 1.15) × pace × (1 + .35 × tension) × her attraction to him(.8 + .04 × score) × liked position 1.2 × her spot 1.5 × her favourite pace 1.35 × The Creamer's stage(1, 1.06, 1.12, 1.18, 1.24) × he has finished inside her 1.2 × sensitive 1.25 × older 0.8 until her first × friction × her drive`. Tune `base` by playing hundreds of nights in bare node: with ordinary play she finishes about as often as he does up to one and a half times, her first somewhere around her fourth to eighth press; a night on autopilot (All in, Rough, no changes) must come out clearly worse for her than one that finds what she loves.
- Going further is quicker for both. **Past her comfort is allowed** and says so. Comfort starts where `takesOf` puts it and climbs 6 a press; what lasts is `sceneEase.js`, as now.
- **What she loves** (a pace, a closeness) is hers for good, from her name as `herSpot.js` does it, and shown once it has been tried. The two spots are one: her position (`herSpot.js`) **at** her closeness.
- **Friction:** each press in the same position, closeness and pace adds .05 to both, .25 at most. Holding back at the edge doubles it. Changing any of the three lets it go: her bar gets it at once as a push (friction × 40), and it says so.
- **At 100 he stops there: the peak.** Two choices, Hold back or Let go, and Let go asks where, by the Bedroom's finishes. The AI is told he is on the edge, not that he finishes, until he lets go. His own typed words may do it too (`came`): then where is the finish it named, else inside her where the position is one of sex, else elsewhere.
- **At 100 she finishes** in that beat, as now, and starts again at 15 with two beats of being very sensitive. Both in one beat is a moment of its own: say so, and keep it as one.
- Hold back: his bar to 72, then 79, 86, 92; load +4, tension +.05.

**Tension**, 0 to 1. It starts from what is so, each with its reason shown: a boyfriend .10, engaged .18, married .25 (the lover's record: `partnerRole`; other partners .10); he suspects .08; days apart .02 each to .12; the first time with her .15; her first time with him behind her partner's back .08; his tattoo on her .08, half as much again where she is with someone else; the openers "Keep it down", "In the back of the car", "A dare", "Against the door" .06; how last time left her (glowing .05, hooked .10, guilty .10). A press adds .04, .07, .10, .14 by pace. Bringing out lingerie or anything he gave her: .12 the first time, .05 after. A Mirror's move .08. **When he finishes it falls to a third.**

**The Creamer** (the power, if he has it and it isn't Off): `+5, 8, 11, 14` by pace a press, half of it on Low. Stages from 0, 22, 50, 78. Each makes going further easier (comfort +4 a stage), her climb quicker (above), and is told to the AI in one word.

**His load:** full after two days, 110 after four, 120 after six; between, by straight line. A finish takes `100 / his stage's rounds` (household tiers: 3, 4, 6…; no limit: a sixth). Empty, the night goes on: he can still finish, and nothing is added anywhere. **The night no longer ends by itself at the limit.** Each night he empties it, he holds 5 more for good (200 at most), which is what a finish's size is measured by.

**Her fill bar:** goes up only by what left his in a finish inside her. Condom: he finishes, it stays empty, and it says why. Pill: fills, risk 0. Drains by half each night after. Swallowed and anal have small bars of their own, shown once above 0, nothing to do with a child. With several women each has hers.

**A child:** `risk = min(.5, the day's chance (expecting.js) × (.35 + 1.45 × fill/100))`, 0 at an empty bar. Shown beside the bar as it moves, and exactly what is rolled for that night. His setting for new pregnancies stays his: where it is Never the number is 0 and it says so. Nights with no fill (time skips) are as today.

**Positions** favour him, her or both: a field on the practice (`favours`), with starting ones for the names we know, his to change in the Bedroom.

**After a night with someone taken:** hooked where she finished twice or more and is drawn to him (7 or more); glowing where she finished; guilty where she didn't. Shown at the end with its reason, kept for next time (tension above; hooked starts her bar at 15 and she may text first; guilty: she wants to talk first, which is a turn of hers, not a loss).

**Her attraction to him** moves after a night by what happened, half a point at most, shown.

## From his plan, gone over line by line (24 Dec 20:15; these were missing above)

- **A 10/10:** his bar jumps the moment they are together: it starts that round at 5, at 15 for 9 or more, at 25 for 10. After Virgin Phase half of that.
- **The first time he lasts with a 10/10** (five presses or more in a first round) is a moment the game marks and she remembers. In his first stage, finishing early is told in her own way, kind, flattered or teasing: part of the story, never a failure.
- **Older women** lead more (her turn comes oftener), and a night with one counts as two towards his next stage. Older: ten years or more older than he is by their recorded births; no births recorded, the band "mature".
- **Ready again:** his score for her 9 or more, he is sensitive for one beat and not two. Her attraction to him sets how often she makes the first move and how soon she is ready again, as `sceneDrive.js` has it.
- **Piercings she has** (his ledger, status done; by the kind's exact words in the ledger): the tongue quickens his bar by 1.2 where her mouth is on him; nipples and clit hood hers by 1.15 in the positions where `sceneLedger.js` already has them felt. Said in the line.
- **Things he gave her:** the first time out tension +.12, after that +.05; and her bar +10 at once. (We have no way of telling lace from a toy without reading words, so they do the same.)
- **How full he is when he lets go** is told to the AI in one word (light, usual, a lot, more than usual), so the writing matches the bar.
- **A shower together:** a choice after a finish. It clears the tags and her being sensitive; the bars stay as they are.
- **Both scores are shown side by side:** his for her and hers for him.
- **The voices** say what is on the screen, argue with each other, and hint at what she loves when it isn't found yet; a taken woman's compares him with her partner. All in the two short lines of the same answer.
- **Boyfriend, engaged, married:** `partnerRole` is free text, so it isn't read for this. The lover's record gets a small field of its own (`tie`: dating, engaged, married), filed with it from now on and his to change on her page; empty counts as dating.
- **His own words on the way:** the bar for his load and hers show as in the picture he approved; no hearts beating, no waves, no sparks, no drips, no outline of a body (he turned each of them down).

Standing rules of his that hold here too: nothing he didn't ask for; no rule or limit added without telling him; what he writes in the box happens as written, unless she says no; the game doesn't judge what he wants by the words in it (B-42: buttons send exact commands, the answer says what happened); English only; the game's presets stay his to see and change in the Bedroom.

## Who has which files

| | | |
| --- | --- | --- |
| **1 Engine** | `night/engine` | `sceneNight.js` (new), `sceneBars.js`, `sizeImpact.js`, `sceneEase.js`, `herSpot.js`, `bedroom.js` (favours), their tests, the thousand nights |
| **2 Story and records** | `night/story` | `gameplay.js` and `gameplaySchemas.js` and `gameplayPrompts.js` (scene parts only), `scene.js`, `sceneDrive.js`, `expecting*.js`, `reachedHer.js`, `sceneRecap.js`, `sceneNights.js` |
| **3 Screen** | `night/screen` | `GameUI/scene*.jsx`, new `GameUI/night/*`, `smallScenes.js`, catalog strings for them, the update notice, START-HERE |
| **4 The rest of the game** | `night/links` | every other place that reads a night (People, her page, log, bests, phone, affairs, calendar, skips, Advisor card, Undo, exports), and playing whole nights in the real game |

Another's file: don't touch it; write what you need from them at the end of this file under "Asked for", and tell Claude A in your hand-back. Claude A joins the branches into `night/all`.

## Picked

(add here: what wasn't settled, and what was chosen)

- (4) **The lover's `tie`** goes only with a partner: no `cheatingOn`, no tie. `partnerTieOf(lover)` (household.js) gives it: "", or dating where nothing is said, or engaged, married.
- (4) **What a night's row in the log may carry** (household.js keeps these and drops anything else): `fill` (0 to 100, how full she was when it ended; 0 is written, no `fill` at all means "as today") and `older: true` (an older woman's, two towards his next stage however the stages are counted; with several, on the older one's row).
- (4) **Undo** puts `world.sceneKeeps` back whole with the night's own entry; it is private to him in a shared game, and moves with a woman who is renamed.
- (4) **Held back** counts for his best by `how.held`, or a move that starts "Hold back": once a beat.

- (2) **How far the AI may move a bar: not at all.** The number the answer gives for one is not read (sceneNight.js). It can still have her stop, say no, pause or talk, and then no bar moves; and his own words can finish him.
- (2) **A scene starts** at tease and steady, with no position picked, as on the page he approved. The old words: slow is gentle, intense is hard.
- (2) **`asked` keeps the pace and protection only**, as before; closeness and position are in `how` and in the night's own line. The story so far is told his moves without their brackets, which is where the room for the voices came from.
- (2) **His own words that take them to another position** (the answer names one, and he hasn't just picked one) take the setting with them.
- (2) **She asks him to slow down, and he does:** where her turn is "slows" and he has it at hard or rough, the beat is played at steady and the setting shows it. Written again, it is asked for as he had it.
- (2) **Somebody new to it, or not used to him yet** (B-63: experience "none" and no night with him, or used to him under 40) slows a rough start: hard or rough, or a button that says so, in the first three beats of contact.
- (2) **Worn out** (B-63): she rests till her stamina is 40 again, two beats or so. Resting gives her 15 a beat.
- (2) **An older woman leads** as soon as it has been two beats since she last did.
- (2) **Guilty:** the night's first turn is hers, to talk. No contact in that beat, and it goes on from there.
- (2) **How drawn to him she is** is his looks and Magnetism, and what their nights have added (`drawn`). How many nights and how the last one went used to move it as well: gone, or it would have moved more than what is shown.
- (2) **A shower** is their time together: no contact, no bar.
- (2) **Last night's in her counts tonight too:** the chance on her night goes by the whole bar as it is shown, not by tonight's part of it.
- (2) **The write-up comes after the night is saved.** It holds nothing up: he can start another scene meanwhile. If he undoes the night before it arrives, it is dropped. If it fails or he leaves, the plain card stands.
- (2) **A voice's line** is 160 letters at most, two a beat, and only from a voice the Bedroom has, by its exact name.
**The engine (1).** All of it is in `SUMS`, at the top of `sceneNight.js`, or said beside it.

- **Tuned:** her `base` is 8.5. Her pace counts 0.85, 1, 1.1, 1.2 (his .6 to 1.6): with his numbers a rough night beat one that found what she loves. Each time after her first tonight takes a quarter longer, as his rounds do: without it she finished three or four times to his one.
- **What she loves is never the slower way for her:** at her pace the pace counts as Rough does, and at her spot the closeness as All in, before the 1.35 and the 1.5.
- **Her own timing (B-63):** experience none .75, some 1, plenty 1.2; how used to him she is .8 to 1.2. Virgin and Tight no longer quicken her.
- **His powers (B-63), by exact name, unless set Off:** Regeneration Protocol and Mend each take a beat off his being sensitive; Slow Time makes him last a quarter longer.
- **The game's bars are the only ones:** a number the AI answers for a bar is not read. Who it says finished is.
- **A press before any position is picked** is only warming up: his bar moves at .35, hers at .6, and there is no friction, comfort or Creamer. So `position` must stay "" until he picks one. A position the answer names in `acts` counts as picked.
- **While he is sensitive his bar waits.** That is what "ready again" means. Every beat counts it down, one without contact too.
- **The first press of a round** takes him to 95 at the most; pressing Finish early is still his to do.
- **At the edge** any other press leaves him at 100. Hold back anywhere under 72 only makes his bar wait: no load, no tension.
- **Closeness and pace** where nothing is set: Close, Steady. No stages set: as in the second.
- **Every bar starts** at 5; his jump is 15 and 25; all of his halved after the first stage.
- **Slow down, Speed up, Fuck harder, Fuck rough** move the pace itself, and it stays there.
- **`favours` and `where` on a practice:** his choice first, then ours for the names we know (`favoursOf`, `whereOf` in bedroom.js). `where` says which bar a finish goes to; a name we don't know is elsewhere.
- **A condom** keeps the fill and anal bars empty, not the swallowed one, and makes that night's chance 0 whatever was left from before.
- **Risk is a whole percent,** shown and rolled alike. `why` has one more word, `days`: not one of the days it can happen (or too soon after a birth, or her age).
- **The first time a gift is out** is the first time ever, kept in `sceneKeeps.women[name].out`.
- **`sceneKeeps` also keeps** `scene` (so a night is only written once), and for her `drawn` (what their nights have added to how drawn to him she is: never down, 2 at most in all), `out` and `lasted`.
- **With several women** the tension takes the strongest of each reason. One he isn't with moves at three quarters, half or .15 of a press, by her part in the beat.
- **`how` has two more fields:** `shower` and `protection` (as it was for that beat).
- **Rough on a new partner** still holds back how used to him she gets only by the Fuck rough button, as today; the pace alone doesn't.

- (2) **How far the AI may move a bar: not at all.** The number the answer gives for one is not read (sceneNight.js). It can still have her stop, say no, pause or talk, and then no bar moves; and his own words can finish him.
- (2) **A scene starts** at tease and steady, with no position picked, as on the page he approved. The old words: slow is gentle, intense is hard.
- (2) **`asked` keeps the pace and protection only**, as before; closeness and position are in `how` and in the night's own line. The story so far is told his moves without their brackets, which is where the room for the voices came from.
- (2) **His own words that take them to another position** (the answer names one, and he hasn't just picked one) take the setting with them.
- (2) **She asks him to slow down, and he does:** where her turn is "slows" and he has it at hard or rough, the beat is played at steady and the setting shows it. Written again, it is asked for as he had it.
- (2) **Somebody new to it, or not used to him yet** (B-63: experience "none" and no night with him, or used to him under 40) slows a rough start: hard or rough, or a button that says so, in the first three beats of contact.
- (2) **Worn out** (B-63): she rests till her stamina is 40 again, two beats or so. Resting gives her 15 a beat.
- (2) **An older woman leads** as soon as it has been two beats since she last did.
- (2) **Guilty:** the night's first turn is hers, to talk. No contact in that beat, and it goes on from there.
- (2) **How drawn to him she is** is his looks and Magnetism, and what their nights have added (`drawn`). How many nights and how the last one went used to move it as well: gone, or it would have moved more than what is shown.
- (2) **A shower** is their time together: no contact, no bar.
- (2) **Last night's in her counts tonight too:** the chance on her night goes by the whole bar as it is shown, not by tonight's part of it.
- (2) **The write-up comes after the night is saved.** It holds nothing up: he can start another scene meanwhile. If he undoes the night before it arrives, it is dropped. If it fails or he leaves, the plain card stands.
- (2) **A voice's line** is 160 letters at most, two a beat, and only from a voice the Bedroom has, by its exact name.
- (3) **What shows on the right** goes by the bar: the edge is his bar at 100; from a finish of his it is Afterwards; where she peaks and he hasn't, the step above says The peak and he carries on as he was. Take her to bed opens Together with "Choose a position" lit, as no position is picked for him.
- (3) **Before they are together** the first moves are on top, as on his page, with today's Pace, Hold back, the two harder buttons and what fits now still under them, since they are there from the first beat today. The positions, his size and the rest work from the start too: his page had them greyed until Together, which would be a new limit.
- (3) **At the peak** End scene, Cancel, Back to chat, his own typing box and Stop here stay beside Hold back and Let go. Where he finishes is asked only there (it used to be offered from 85).
- (3) **The voices** at the peak: his opens Let go, hers is Hold back, as on his page. Everywhere else a press sends "Follow <its name>: <its line>". His is called by its card, hers "Her voice".
- (3) **Protection** is None, Condom or Pill. A condom is the night's own; the pill is her own record, the one on her page, and stays from one night to the next.
- (3) **The picture** is seen from nearer when it is wide. Lying under the covers together they wear what the others in bed do; on the edge of the bed there are no covers, so only the top half is off (he keeps his jeans, she a bra and hers). A change of picture goes behind a plain veil for a third of a second.
- (3) **The ending** stays until he presses Done, and he can press it before the write-up is there. The cells, where they show, are over it first and go by themselves or by Skip.

## Asked for

(what one agent needs from another: who asks, whom, what)

- (4 asks 1) `bedroom.js` normalizePractice to keep `favours` ("him", "her", "both"): the Bedroom's page has the choice already, and it is dropped until then.
- (4 asks 1 or 2, whichever writes the night's end) `fill` and `older` on each woman's row of the night, by the names above, beside `came`.
- (4 asks 1) one function that says how a woman stands on a day between nights (her fill after draining, how last time left her and whether that was the last night she had, what is found out), from `sceneKeeps` alone, for her page to show the same numbers as the screen.
- (2 asks 4) `advisor.jsx`: don't send the pending summary to the chat by itself while `sceneBusy === "end"` (one condition in the effect on `pendingSceneCompletion`, and `sceneBusy` among what it watches). The night is saved with a plain card first and the written one takes its place under the same id, so without it the plain card shows in the chat for as long as the AI writes. And clear it (`flushSceneCompletion`) only where its `at` is the one sent, not its id alone, so a written card is never cleared unsent.
- (2 asks 4) `theNight.test.js`: its pretend write-up reads `store.world.scene.with`, but the scene is off the world by then, so every write-up there fails quietly. Take the names from the request or the test.
- (2 asks 3) `playSceneBeat({ move, how: { closeness, pace, position, whom, gift }, protection })`. Leave out of `how` what he hasn't touched. Let go is `Finish: <the practice's name>`, the shower is `Take a shower together`, and Hold back, Slow down, Speed up and the gift's own words are read from the move. A beat has `voices: [{ by, text }]`, and `runOfScene` gives closeness, pace and position.
- (2 asks 3) Nothing may end the night by itself: `NIGHT_OVER` and what sends it go (`nightLimit().over` is always false now).
- (2 asks 3) The end's card has it all in `completion.scene.ends[name]` (sceneNight.js nightEnds: after, why, from, to, fill, risk). `endScene({ onCounted })` is called with the card once everything is saved, before the write-up.
- (2 asks 1) `olderThanHim` (sceneNight.js) and `isOlder` (sceneDrive.js) are the same rule: use mine, as yours can't be imported here without going round in a circle.
- (2 asks 1) What last night left her with stops counting once a night a time skip told has come since: `leftWith` (afterHim.js) says so. The tension and hooked's start read `keep.after` by itself.
- (1 asks 2) `scene.js`: keep `how` on a beat with `howOf` and the scene's `closeness`, `pace`, `position` with `closenessOf`, `paceOf`, all from `nightSums.js` (import sceneNight.js there and it goes round in a circle).
- (1 asks 2) `gameplay.js`: `nightAhead(world, scene, { asked, how, date, turn })` with her turn, `ahead.line` in place of `barsText`, `withNight(answered, ahead, { world, scene, date })` in place of both `withBarsPushed` and `withBarsHeld` (it leaves a beat without contact alone by itself), and `spotText(scene, household, move, { closeness: ahead.how.closeness })`. His finishing no longer ends the night.
- (1 asks 2) the night's end: `nightEnds` for the last screen, before `nightKeeps`; `nightKeeps` once, after the night is filed, beside `withNightCame`. It writes `fill` and `older` on the rows.
- (1 asks 2) `expecting.js`: for a night whose row has `fill`, roll `riskPct(chance, fill) / 100` (nightSums.js) in place of the chance.
- (1 asks 2) `sceneDrive.js`: `olderThanHim` for whose turn it is. B-63 (3) and (4), a first-timer who slows a rough start and a rest that lasts, are hers to decide there.
- (1 asks 3) draw `last.why` (every reason, for a tap on the line), `last.moments` (spot, lasted, early, together) and `women[].his` and `.hers` (both scores). `SHOWER_MOVE` is the shower's exact move. And three words for the catalog, from `nightSums.js`: Tease, All in, Gentle (i18nCatalog.test.js waits for them).
- (1 asks 4) `standsOn(world, name, date)` and `loadNow(world, date)` are the ones for her page. On the Bedroom's page, show `favoursOf(practice)` where nothing is set, not "both the same", and add a choice of `where` for a finish.
- (2 asks 4) `advisor.jsx`: don't send the pending summary to the chat by itself while `sceneBusy === "end"` (one condition in the effect on `pendingSceneCompletion`, and `sceneBusy` among what it watches). The night is saved with a plain card first and the written one takes its place under the same id, so without it the plain card shows in the chat for as long as the AI writes. And clear it (`flushSceneCompletion`) only where its `at` is the one sent, not its id alone, so a written card is never cleared unsent.
- (2 asks 4) `theNight.test.js`: its pretend write-up reads `store.world.scene.with`, but the scene is off the world by then, so every write-up there fails quietly. Take the names from the request or the test.
- (2 asks 3) `playSceneBeat({ move, how: { closeness, pace, position, whom, gift }, protection })`. Leave out of `how` what he hasn't touched. Let go is `Finish: <the practice's name>`, the shower is `Take a shower together`, and Hold back, Slow down, Speed up and the gift's own words are read from the move. A beat has `voices: [{ by, text }]`, and `runOfScene` gives closeness, pace and position.
- (2 asks 3) Nothing may end the night by itself: `NIGHT_OVER` and what sends it go (`nightLimit().over` is always false now).
- (2 asks 3) The end's card has it all in `completion.scene.ends[name]` (sceneNight.js nightEnds: after, why, from, to, fill, risk). `endScene({ onCounted })` is called with the card once everything is saved, before the write-up.
- (2 asks 1) `olderThanHim` (sceneNight.js) and `isOlder` (sceneDrive.js) are the same rule: use mine, as yours can't be imported here without going round in a circle.
- (2 asks 1) What last night left her with stops counting once a night a time skip told has come since: `leftWith` (afterHim.js) says so. The tension and hooked's start read `keep.after` by itself.
- (3 asks 4) `advisor.jsx`: give the ending what is being written, `<SceneEnding text={sceneDraft.text} … />` (it works without: the write-up comes in whole when it is saved). And `setSceneHidden(false)` in `finishScene` is fine as it is.
- (3 asks 2) the voices on the edge (his bar at 100): have his want to let go and hers ask him to wait, as that is what pressing them does there.
