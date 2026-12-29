# Evenings: an ordinary evening with somebody, on Earth and in space

**29 December 2026 · thread "Link scenes with space" · branch `claude/project-thread-ooc989`.** Built on `claude/project-thread-smw9wf` `e781f31ab`. For the version after 0.0.30. The plan the owner said yes to: "Evenings together, in space too" (step 1).

## For the owner
You can spend an ordinary evening with your partner, a friend or your crew: sit down, dance, hug, kiss, talk, say goodnight. It happens in a bar or at home, in the rooms of wherever you are. "Go to my place" opens the Fate page exactly as it was. Dates, Take her out and the other buttons open an evening first.

## What changed
- `src/runtime/talk/evening.js`: the evening worked out from the records: where it is, what they say yes to, who it can be with, whether "Go to my place" is there. No AI.
- `src/Game/GameUI/evening/`: the screen, its pictures (the scene maker's ready moves), how it is asked for (`askForEvening`), its host in `main.jsx`.
- `src/runtime/talk/told.js`: the six phrases for where the two are, word for word as agreed.
- `TalkPanel.jsx`: takes buttons under the words, and lines from the game. `TalkHere.jsx` and `TalkAboard.jsx`: "Spend the evening".
- Entrances that opened the Fate page and open an evening now: a date in the week, "Take her out", "Be where she is", "face to face" in At home, a person's page, the phone, Nova Prime. "Start a scene" went from the top of the Advisor to The bedroom.
- The Fate page, its rules and its checks are not touched. Its picker opens with the person chosen; the evening writes nothing to it but who comes and the date's id.

## Things the plan didn't say (for the list of the version)
- How close somebody must be: sitting down with anybody who can stand you; a dance or a hug with a friend or somebody fond of you; a kiss with a partner, or somebody as good as one. Somebody cold towards you sits down and no more. Said on the screen when they say no.
- Family can dance and hug, and there is no Kiss button.
- On a walk, a woman who is yours by your records is drawn as a woman whatever her name is (one was drawn as a man).
- With a man, the picture has the two sitting or standing; there are no dance, hug or kiss moves for two men yet, so those buttons aren't shown.
- By day an evening counts as seven o'clock. Time stands still during it.
- A date is ticked off once something was done or said. Leaving at once leaves it in the week.
- Whoever is on another world can't come: you are told, with "Come home" beside it.
- An unknown age is asked for, as before.

## Left as they were
- "See her with" on The Net and the offer in the Advisor's chat still open the Fate page: the plan didn't name them.

## AI
One request for each thing he says, as in a talk on a walk; sitting, dancing, a hug and a kiss send nothing. New words: the six phrases only.

## Open
- Station people, and alien partners and children, are later steps.
- On a walk in the park the evening has no picture of its own: they stand before you, and "Sit down together" goes to the bar.

## Tried
- In the built game, with a pretend AI: the bar on Mars with a girlfriend (every button, one thing said), "Go to my place", a date from the week ticked off, an evening with a male friend.
- On a scratch page with the game's own screens, not on foot in the game: a gunner in the mess, a girlfriend at home and in the park of a colony.
- Not tried by hand: The Net, the phone, Nova Prime. Their buttons call the same thing.

## After Claude E's look
- Sitting: his left hand is on his knee, not in the back of the bench (`eveningMoves.js handDown`), at home and aboard too.
- On another world it is dark outside during an evening (`roomView.js`, `dark`). Only an evening asks for it: other scenes and the scene maker have the day they had.
- Two men stand half a step closer.
- Left for later: "The mess" shows a lounge; more of a ship in that lounge; glasses on the bar's tables; the picture going down behind the panel.
