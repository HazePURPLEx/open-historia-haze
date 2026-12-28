# Open rules: every built-in rule on the rules page

**27 December 2026 · thread "Show every hidden rule" · `claude/project-thread-te3449`.** On top of `try/editor` `031d5c322`. The owner's yes for the test version: 27 December, 21:47. Joined as round 12.

## For the owner
Every rule the game tells the AI stands on the scenario's Rules & AI page, in its exact words, to change or delete, but for 20 passages marked "Always on" where the AI is told one of the four fixed lines. So do eight numbers the code keeps to. Real and made-up politicians are treated the same, and both can be in any ordinary scene. The plain list, with whose idea each rule was, is the document "Every rule in Fate" (https://claude.ai/artifact/LPZTubrVoKUYuzrSn7mG7n).

![Simulation Rules](pictures/1-simulation-rules.png)
![Fate scenes, before called Rules for intimacy scenes](pictures/2-always-on.png)
![A politician in an ordinary scene](pictures/3-ordinary-scene.png)
![A real politician's page, with the look button](pictures/4-politician.png)

## What changed
- **The list.** `scripts/rules/build.mjs` collects every passage from the code into `src/runtime/rules/catalog.js` (4,415). Run it after changing anything the AI is told: `rules.test.js` fails when the list is out of date. `table.mjs` says which file belongs to which page, and `node scripts/rules/unlisted.mjs` lists the texts of the code that belong to none, to look through for anything the AI is sent.
- **A scenario's own changes** are `world.builtInRules`: a JSON text of rule id to the player's words, "" for deleted. They are copied into games made from it. `src/runtime/rules/builtIn.js` puts them in at the one place every request passes (`callAI` and `submitAIBatch` in `src/Game/AI/main.jsx`), and only when something was changed. A change reaches the prompt, the form of the answer, what the game says in the conversation, the look-ups and the language line, never an answer the AI gave.
- **The numbers** are `src/runtime/rules/numbers.js`. Deleted means no limit.
- **The box of what is always on** is four short lines (`sceneRules.js` FIXED_RULES). The words sent are `bedroom.js` ADULTS_ONLY, the same as before without "Never a robot". They stand in full in the list, marked "Always on". No rule can reach into them.
- **Everybody in power the same:** one look button, one page (`lookAlone.js` lookFor, `inPower/known.js`, `inPower/leaders.js`).
- **Ordinary scenes:** `src/SceneMaker/js/page/ordinary.js`. With a politician of the list, a real leader in office or the player's family in it, a scene in the maker is dressed, on their feet or sitting. It goes by clothes, joins and poses, never by words.
- The page "Rules for intimacy scenes" is called "Fate scenes" now, at the owner's word (27 December, 21:41). The heading the AI is sent, `SCENE_RULES_HEADING`, is as it was.
- A robot's own rule is gone. A robot needs a card that says Adult, as everybody does.

**New check, said to the owner:** the scene maker now goes by the leaders of other countries as well as the 67 names. Before, only the 67 were known there.

## What the AI is sent
A skip is the same to the byte with nothing changed on the page (2 requests, 168,279 characters, before and after). An Advisor message differs in one thing: the line "4. Never a robot." is gone, so the no is number 4 (130,242 characters before, 130,223 after). The new page itself adds nothing. The age, family and consent checks in the code are untouched; `sceneGate.js` differs only in what it says of a robot without a card.

## What the judgement of real and made up gets wrong
- Anybody real who isn't on a list counts as made up: MPs, business people, journalists, most of the past.
- A leader abroad counts only while the country's record has them in office. The day they leave, they don't.
- Somebody the player made up with the same full name as one of the 67 counts as real.
- `drawable` and Lust and the web go by the 67 only; the maker goes by both lists.

## Weak spots
- The caps on how many of a thing there can be, and the rules listed in the document as not changeable, are still in the code only.
- How an answer must be laid out (the JSON form, "answer by calling the tool"), the reminders about it, and what the game writes back when an answer can't be read are added as a request leaves, so they aren't on the page. They are not rules of play.
- The instructions for building a new scenario (politics, map, history of a world) aren't on the page.
- Many passages are written for a machine and are hard to read. The owner sees them as they are.
- Before the start form is sent, a made-up politician's look button asks for the player's date of birth first and a real one's doesn't. After it they are the same.
- Not looked at: phone width, Firefox, politicians' phone contacts in a new game, a real AI.

## Tests
The full suite on the version joined with `b8848df6d`: 16,804 tests, 26 failures. 23 are the known language packs, one is `i18nCatalog.test.js`, which asks for the strings below and passes once the manager has added them, and two were mended after it (`roundCarrier.test.js`, `difficulty.test.js`, run again and passing). On `031d5c322` only the tests of what changed were run (60 pass); Alpha runs the full suite there.

## Notice lines (not in `notes.js`)
- Every rule the game gives your AI is on the scenario's Rules & AI page now. Change one, delete one, or put it back.
- The numbers the game keeps to are there too, such as how many things a month wait for your answer.
- Politicians and your family can be in any ordinary scene you make: a speech, a dinner, a walk.
- Everybody in power has the same page and the same buttons.

## New strings (not in `catalog-en.json`)
"Fate scenes" · "Built into the game" · "What the game itself tells your AI. Change or delete any of it for this scenario. Words in { } are filled in by the game." · "Find a rule" · "No rule here has that in it." · "Your words for this rule" · "Your number for this rule" · "Keep" · "Change" · "Delete" · "Put back" · "Deleted here" · "Changed here" · "Always on" · "The same in every scenario" · "How long a passage can be" and the text under it · "Numbers the game keeps to" · the eight texts of `NUMBERS` · the headings in `catalog.js` · `CHECKED_TOO` · `FIXED_RULES` · "That doesn't go in a scene with X." · "There is no X-ray with X in the scene." · "X needs a card that says Adult first." · "X can't be on your web."

"Edit their portrait" and "Edit your portrait" are still in the catalogue and aren't used any more.

What `i18nCatalog.test.js` asks for, exactly:

```
Numbers the game keeps to

Your number for this rule

Always on

Put back

Deleted here

Changed here

Find a rule

No rule here has that in it.

The same in every scenario

Built into the game

What the game itself tells your AI. Change or delete any of it for this scenario. Words in

are filled in by the game.

What the game itself tells your AI. Change or delete any of it for this scenario. Words in { } are filled in by the game.

How long a passage can be

Each passage you write has its own limit. What the game itself tells your AI is in each section, under "Built into the game".

At most {n} things a month wait for your answer: requests, offers, crises. The rest is told as news.

About {n} people in your life move a step towards what they want in a month.

A bar on your You screen that nothing has built for {n} days loses a point a week, never under where it began.

A leader does what you ask once your say in their country is {n} of 100, or when they owe you one.

The black market takes cash only.

A time skip opens at most {n} new projects for the other countries.

Each of the other countries has at most {n} projects open at once.

A time skip founds at most {n} new government bodies by itself.

Rules built into the game

```

## Second part: the rest made changeable (not joined yet, waits for the owner's yes)

The catalogue now holds 4,741 passages.

- **How the AI lays out its answers** (Simulation Rules): 10 passages, with a warning in the group. `asHeSays(text)` in `src/runtime/rules/builtIn.js` applies the changes to texts added after the prompt is built.
- **Making a new scenario** (Pre-Game History): 316 passages in four groups. `designing(form)` makes a request from the Scenario Designer go by the scenario open there.
- **The most of each thing you can have** (Simulation Rules): 32 numbers, `MOSTS` in `src/runtime/rules/numbers.js`. A new cap belongs there: `mostOf(id)` says whether one more may be added, `keptOf(id)` how many a record keeps. A lowered number refuses new ones and throws nothing away; a deleted one is no limit (at most 10 people in a scene).

Still only in the code: a name's length (60 letters), 8 colour strips on a piece of clothing, 10 people in a scene, and the fixed rules of play the owner's list names (a power's recovery day, giants needing a warehouse, one text a person in a skip, looks' ages, underwear). The four always-on rules and the age and family checks are unchanged.

**Checks.** Full suite, 16,702 tests: the 23 known failures, the missing strings below, and three tests that named an old constant, since mended and passed. With nothing changed on the page a skip (2 requests, 168,279 characters) and an Advisor message (130,225 characters) are the same as before, byte for byte. In the browser: the number field opens, Delete and Put back work on a layout passage. Not tried: a real AI with a changed layout.

Pictures: `pictures/5-most.png`, `6-answers.png`, `7-scenario.png`.

**Notice line:** "The most of each thing you can have, how the AI lays out its answers and how a new scenario is made are on the Rules & AI page too."

**New strings:**

- Return only one JSON object matching this JSON Schema. Do not use markdown or prose outside the object.
- How the AI lays out its answers
- The most of each thing you can have
- Take care here: with a wrong change the game may not be able to read the AI's answers. "Put back" mends it.
- You can have at most {n} companies of the Ventures page.
- A company can wait to open in at most {n} new countries at once.
- Your sheet holds at most {n} businesses.
- A company has at most {n} directors.
- The deals book holds at most {n} deals.
- You can own at most {n} possessions.
- You can have at most {n} powers.
- You can have at most {n} secret identities.
- Your sheet holds at most {n} jobs.
- Your sheet holds at most {n} studies.
- The Blood Roll holds at most {n} rivals.
- You can hold at most {n} boroughs.
- Your People page holds at most {n} people.
- You can have at most {n} wives.
- You can have at most {n} girlfriends.
- Your records hold at most {n} lovers.
- You can have at most {n} children.
- You can have at most {n} groups of your own.
- You can have at most {n} AIs.
- There can be at most {n} copies of one AI.
- You can have at most {n} robots of one kind.
- You can have at most {n} formations.
- A country has at most {n} laws in force.
- At most {n} things are researched at once.
- Your diary holds at most {n} plans.
- A post of yours on Rostra has at most {n} letters.
- A scene in the scene maker has at most {n} people, and never more than 10.
- Somebody in the scene maker has at most {n} ready parts, such as horns or wings.
- Somebody in the scene maker has at most {n} drawn parts.
- Somebody in the scene maker has at most {n} copied body parts.
- A description you write of somebody in the scene maker has at most {n} letters.
- Your own rules for the scene maker have at most {n} letters.
- A post is at most {{postMost}} characters.
- Each post: author (a person's full name, never a country, a government or a people), role (their office or what they do), country (the exact map name of the polity they belong to, or empty), date (YYYY-MM-DD inside the period), text (at most {{postMost}} characters, written as that person would post it), quote (a post's id from above, "#n" for an earlier post of your list, or empty), {{POST_REACH_AND_MENTIONS}}.

**Mended after the first hand-over:** with "cash only" deleted, the phone's Shop still said it and greyed out dearer things. The phone puts its own small world together and left the scenario's rules out. It has them now, and it was looked at in a game. The other pages that ask for such a number pass the whole world, and the 32 new numbers don't depend on what a page passes.

## Third part: one set called "Adult rules" (from `df1793704`, not joined)

- A set of its own in the Guidance column, folded shut like the others: 28 checks of the code under the four rules, each with what sets it off, what happens and where it is, and the 26 passages the AI is told about them. Those passages stand in no other set any more. The search box finds them there.
- The box with the four rules on the page "Fate scenes" is gone.
- Only what is shown changed. The checks, `fixed.mjs` and the catalogue are untouched. The list is `src/runtime/rules/adultRules.js`; no check reads it. `adultRules.test.js` fails when a check that asks `sceneGate` or `adultsEligible` in `src/runtime` isn't in it, or when a name in it is no longer in its file. Checks elsewhere have to be added by hand.
- 20 of the 26 passages are always on, as before. The other 6 can still be changed or deleted, as before.
- Written down as it is: starting a written Fate scene has no check for real people in the code; the AI is told the rule.
- A skip and an Advisor message are the same as before, byte for byte.

**Notice line:** "Everything about adults only, no family, no real people and a no is in one set, Adult rules, with what sets each off."

**New strings:**

- What the AI is told
- When it is told
- In the code
- What sets it off
- Adults only, no family, no real people, and a no is kept to. Everything the game does for these four, what sets it off and what then happens. They are always on, in every scenario.
- Adults only
- No family
- Adults only and no family, both at once
- No real people
- A no is kept to
