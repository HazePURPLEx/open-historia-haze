# What the AI reads: how much is sent, and a first cut

**27 December 2026 · Claude (thread "Shorten what the AI reads") · `claude/project-thread-y3gk15`.** Built on `try/editor` `6e420a337`. The first cut was joined on the owner's yes (`9a126afd5`). The next five have the owner's yes too (27 December, 18:33).

## For the owner
A skip in one person's life still carried leftovers of the country game. This takes them out: a skip gets 3 to 5% smaller, and nothing that works goes. The adult age rules, the other safety rules and the scenario's own rules are word for word the same. It could not be tried on a real AI.

## What is sent (characters: instructions, message and answer form together)

| Fate: Rise to Power 1.2, a skip of 30 days | New game | August 2016 | January 2019 |
|---|---|---|---|
| Skip, no Action: before | 101,509 | 126,797 | 135,345 |
| Skip, no Action: after | 97,370 | about 122,660 | 131,206 |
| Skip with one ordinary Action: before | 136,255 | 161,706 | 170,176 |
| Skip with one ordinary Action: after | 129,402 | about 154,850 | 163,323 |
| Advisor, one question (unchanged) | 137,474 | 168,659 | 179,850 |
| Text to one person (unchanged) | 19,914 | 24,389 | 24,226 |
| Scene, one beat (unchanged; only its size was looked at) | 36,626 | not measured | not measured |

The later games were played month by month with a pretend AI that files people, companies and ventures, so a real game will differ. Four characters are about one token.

## What changed
All of it only in a life (`lifeMix`) whose countries are at peace (`lifeCalm`), except the third line, which is any life.
- `src/Game/AI/lifeOrderWords.js` (new): the page "How to Record What His Orders Do" said shorter, 16,046 to 11,859 characters. Every operation, weapon, claim and field is kept. A line it does not know is sent as it stands.
- `lifeSkipText.js`: the opening and [What a Polity Is] said for one person (they said the player runs a polity); [City Coordinates] left out.
- `gameplaySchemas.js` `withoutCountryGame`: no power-bloc, strategy, traits or perceptions among the political operations offered (their shapes were already left out).
- `gameplaySchemas.js` `withoutCountryGame`: no `diplomaticOutreach` at peace. `impacts.createdChats` is the same letter. Kept at war (peace offers) and for a shared game's host.
- `gameplay.js`: no `projectOps` while the board is empty and no Action is queued. Its rules were already left out then.

Answers are still read with the full schema, so an answer that writes one of these anyway is read as before.

## What could get worse
- A country can no longer write to him in a skip without an event that has it write.
- Governments cannot open the first project on an empty board in a skip without an Action.
- A weaker AI may follow the shorter page less closely when an Action founds a party or changes a government. Not tried: it needs a real AI.

## Tests
- `lifeOrderWords.test.js` (new): each long line is still in the source, every weapon named, every form's example passes the engine's own check.
- The tests round it (skips, life, folded skip, politics, projects, shared games, prompt cache): 618 pass. Four tests that quoted the changed lines were brought up to date.
- The full suite with the first cut joined: only the 23 known failures. Played with a pretend AI: an Action that builds, an Action that founds a party, a country's letter. All were saved.
- AI requests: the same number; each skip is smaller, the other kinds are unchanged.

## Players see
No visual change, and no notice: nothing a player would notice.

## The next cuts (27 December, evening; joined as one commit, and each its own commit on `claude/project-thread-y3gk15` up to `c52e3f872`, so any one can still be taken out)
Only in one person's life. Exact text before and after was given to the owner.

| Cut | Commit title | Smaller by, new game |
|---|---|---|
| Government with no bodies yet: how to set up the first, all of it from then on | "a government with no bodies yet is told in three lines" | 946 |
| Weather: the zones that have any, the rest clear | "the weather where there is any, not every climate zone" | 1,059 |
| Layout of replies and charts | "how replies and charts are laid out, said shorter" | 2,374 |
| Empty sections; the science figures by name | "nothing told where there is nothing, science figures by name" | 1,311 |
| Difficulty explained once in a skip | "the difficulty explained once" | 435 |

Taken back one at a time, four of the five come out cleanly with `git revert`. The layout one touches lines next to the empty sections one in `lifeAdvisor.js` and `main.jsx`, so leaving out only that needs a small mend by hand.

With the first cut: an Advisor message 137,474 to 131,784 (three years in: 179,850 to 174,309); a skip 101,509 to 96,935 (135,345 to 130,771); a skip with an Action 136,255 to 128,967 (170,176 to 162,888).

`lifeAdvisorShort.test.js` covers the Advisor's cuts as one commit of its own: leaving a cut out means leaving its test out too. Tests round them pass (advisor, life, prompts, government, science, Rostra, difficulty).

## Mend after the five (27 December, evening; joined until the rule below is in)
Played by Alpha: the game refuses every [GOVERNMENT] line of one person (`fileGovernmentReply`, `playerIsPerson`), whatever office he holds; the Government screen is locked for him and a time skip leaves the lines out. So the short text told the AI to do what the game refuses, as the long one had before it. Now `advisorGovernmentBlock({ person })` tells one person nothing of it, and only shows bodies the scenario gave him. An Advisor message goes from 131,784 to 131,057. Whether a person who leads a country should be able to found one is the owner's choice; the rule is not changed.
Left as they are: two passing words on "his government" (the filing checklist and a field's description), and the time skip's own block, which appears only where the scenario gave him bodies.

## Government bodies for one who leads a country (27 December, evening; waits for the owner's yes to these words)
The owner chose "Let me found them if I lead a country". One person founds and changes the bodies of state (council, court, treasury...) of every country he leads, by the same record as its laws (`directLawCountries`): in office, behind a front, or held by his army.
- **Where:** a line to the Advisor, an Action in a time skip, or Power > The country > "Your government here", which now shows as soon as he leads that country, with none set up yet too.
- **Whose:** each body keeps its country (`country` on the card; a country's own game has none). With two countries, two bodies may have the same name: the second becomes "The Cabinet of France". A scenario's body with no country on it is any leader's.
- **Out of office:** its bodies stay as they were, only to read. The time skip isn't told of them, changes none and marks none quiet. Back in office they are his again.
- **What the AI is told** (`governmentHand`, `advisorGovernmentBlock`, `skipGovernmentBlock`): nothing while he leads no country, as with the mend. Leading one with none set up: 750 characters in an Advisor message, and 396 in a skip that has an Action. With bodies: about 1,800 and 2,340 with two of them.
- **Unchanged:** a country's own game, and a shared game.
- **Tried with a pretend AI:** a council and a treasury founded by the Advisor's line; the skip gave the council its deed and opened the planned treasury; out of office the same skip changed neither; an Action founded the council in the skip; one for France was refused. Tests: `src/runtime/governmentHand.test.js`, and 3,585 nearby.
- **Pictures** (pressed through in the built game): [leading the country](pictures/government-leading.jpg), [out of office](pictures/government-out-of-office.jpg).
- **Notice line, for whoever adds it:** "Lead a country and its government is yours: found a council, courts or a treasury, by asking the Advisor, with an Action, or on the Power screen under The country."
- **Strings** are in the catalogue: "Its institutions", "Your government here", "You can set up and change institutions here once you lead this country."

## Found, not built (each needs the owner's yes)
- **The formats for people's records in the Advisor, about 30,000:** the largest saving, and the riskiest, as many of those lines were added after a record was lost.
- **Minor events in one paragraph:** the most likely to make a skip quicker, since most of the wait is probably the AI writing. Earlier trial with example replies: 17 to 20% shorter answers.
- **Nothing of a life's skip is marked for a Claude connection to reuse** (`staticPrefixEndOf` no longer matches once `lightLifePrompt` has changed the start). Looked at and left alone: only the first 9,800 characters of such a skip are the same from one to the next, so a mend alone saves almost nothing. The unchanging rules would have to move to the front, which changes what the AI gives weight to.
- **His powers, 15,000 in every skip and 11,800 in every Advisor message,** are the scenario's own words. Only the owner should shorten them.
- **For Claude G:** the lists of Moon and Mars sites in the page for Actions (about 650) could be sent only once he can reach space.

## Open
- Nothing here has been tried on a real AI. Watch for an Action done differently from how it was written, and untidy replies.
