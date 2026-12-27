# What the AI reads: how much is sent, and a first cut

**27 December 2026 · Claude (thread "Shorten what the AI reads") · `claude/project-thread-y3gk15`.** Built on `try/editor` `6e420a337`. **Prepared only: not to be joined before the owner has said yes to it.**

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
- The full suite was not run.
- AI requests: the same number; each skip is smaller, the other kinds are unchanged.

## Players see
No visual change, and no notice: nothing a player would notice.

## Found, not built (each needs the owner's yes)
- **Longer texts in an Advisor message, about 7,000 characters (5%):** rules for government bodies when there are none (1,700), the whole world's weather instead of his place's (1,400), rules on how a reply is displayed and on charts said shorter (2,400), empty sections (850), notes on science for a country (950).
- **Difficulty is told twice in a skip:** about 1,200.
- **The formats for people's records in the Advisor, about 30,000:** the largest saving, and the riskiest, as many of those lines were added after a record was lost.
- **Minor events in one paragraph:** the most likely to make a skip quicker, since most of the wait is probably the AI writing. Earlier trial with example replies: 17 to 20% shorter answers.
- **Nothing of a life's skip is marked for a Claude connection to reuse** (`staticPrefixEndOf` no longer matches once `lightLifePrompt` has changed the start). A mend changes no words and makes repeat reading cheaper there only.
- **For Claude G:** the lists of Moon and Mars sites in the page for Actions (about 650) could be sent only once he can reach space.

## Open
- The owner's yes to this first cut, then to the rest.
