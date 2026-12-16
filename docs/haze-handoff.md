# Handoff: working with Haze on space-layer

Read this first if Haze asks you to pick up where the last Claude session stopped. It covers who you're working for, the rules he has set, what was built most recently, and what's still open.

## Who you're working for

Haze (GitHub: HazePURPLEx) is a QA tester and scenario author for this fork of Open Historia. He plays his own Fate scenarios, mainly **Fate: London** ("A New Life: London"), as Zandar Zandarian, a young genius in Hackney.
- Zandar's holding company is **Z Corpo Ltd**, which owns Z-Bills, Z-Bills Help and Z-Gym. JAX runs the day-to-day.
- **Natalie Massenet** is Z Corpo's CEO.

**His setup:**
- Model: DeepSeek V4.1 Flash through Commandcode, as an OpenAI-compatible provider. Sometimes Gemma through Ollama.
- Commandcode almost never caches prompts, so every token sent is paid for.
- DeepSeek thinks at length (40–60k characters of reasoning) even when the game's "Model reasoning" setting is off. That thinking is where most of a time skip's wall-clock time goes.
- He updates with `git pull haze space-layer`, then `npm run build`. His remote is called `haze`.

He writes quickly with typos. Reply in plain words, keep it short, and tell him what will actually happen in the game.

## Standing rules

**Git:**
- Push only to branches of `HazePURPLEx/open-historia-haze`. Never open pull requests to `Open-Historia/open-historia`.
- `space-layer` is the main branch. `war-layer` and `design-layer` also exist.
- `release` is touched only when Haze asks. It is space-layer without War Command, and the default Fate must stay on it.
- Before every push to space-layer:
  ```bash
  git fetch -q origin '+refs/heads/space-layer:refs/remotes/origin/space-layer' && git rebase origin/space-layer
  ```
  Other Claude sessions push to the same branch. While one is mid-change, stay read-only, then build on top of its work.

**Code:**
- **No text heuristics or word lists.** Match by exact id, exact data or exact name only.
- **Every player-facing change needs its update notice**, as AGENTS.md and docs/update-notices.md say:
  - Add an entry at the top of `NEW_UPDATES` in `src/Game/GameUI/updates/notes.js`. Extend the newest entry if it's the same batch and unreleased; otherwise add a new id `YYYY-MM-<slug>`.
  - Add new interface strings to `public/lang/catalog-en.json`, kept sorted by JavaScript string order (not Python's sort). Never add template strings that contain `${...}`.

**Content:**
- Never call ATLAS "AGI".
- Every woman character's free choice always applies. Don't invent sexual content, and decline sexual stereotypes tied to race, religion, nationality or age.

**Save and scenario files he uploads:**
- Unpack each one in its own temporary folder.
- Keep the JSON in its original format. Scenario files are minified, so use `separators=(',',':')` and `ensure_ascii=False`.
- Re-zip in the original file order.

## Checking your work

You can't run the game in a cloud session.
- Check syntax with `bun build --no-bundle <file>`.
- Run the tests near what you changed with `node --test <files>`.
- Across `src/runtime`, `src/Game/Map`, `src/Game/AI` and `src/Game/GameUI` there were **63 failing tests before this work started**. They are not yours. Compare your failures against that baseline rather than trying to fix them.
- `src/runtime/i18nCatalog.test.js` needs `@babel/parser`, which may be missing.

## What was built most recently (December 2026)

All of it is on space-layer, with update notices.

**Businesses** (`src/runtime/ventures.js`, `src/runtime/character.js`, the company and ventures screens):
- **Directors.** Five board roles: CEO (growth), CMO (marketing), CFO (costs), CTO (updates) and COO (customers per member of staff).
  - Each has a 1–5 rating that scales its effect, and an editable salary.
  - Their bonuses apply to every business owned by a company with its own bank account, whether JAX runs it or the player does.
  - Any other title, such as "non-executive", gives no bonus.
  - Directors listed in "Run for him" are told to the AI, so the CEO handles company matters instead of messaging Zandar.
- **Marketing** is a dropdown of five levels (none, light, standard, heavy, national), and JAX picks one when he runs the business.
- **Premises.** A property can be the head office or home of a business, and the company pays its rent and upkeep.
- **Staffing.** Each kind of business needs staff per customer. Short-staffing slows growth and quality.
- **Realism.**
  - Each kind of business has a market size, which can be overridden with "Customers it can reach".
  - Customers leave each month (churn), more so at high prices and low quality.
  - Unpaid wages hurt quality, and staff walk out.
  - Businesses have no countries. Expanding abroad only counts if "Customers it can reach" is raised.
- **Places and client work.** A kind in `VENTURE_KINDS` may have a `type`. A `place` (café, club, gym) holds so many regulars a location and grows by opening more; a `client` firm (agency, security) takes on what its staff can handle and grows by hiring. `usualOf` fills in their prices, staff and rent; `priceOver` says when they charge too much. He wants the genius to win: no rivals or disasters added by the game.
- **Company worth** follows five years of its ventures' profit (`withCompanyWorths`).
- **Tax.** 20% on company profits and 30% on personal income, both editable. Cash stays untaxed.

**Romance:**
- **One stage per person** (`STAGES` in `src/runtime/circle.js`): met, talking, dating, girlfriend, wife, ex, friend or family. `syncPeople` in `people.js` keeps the card and the Household's girlfriends and Brides the same, whichever was changed. Two-way texting moves someone to talking once. A time skip can never make a girlfriend or wife; the Advisor does it only on his word. `group` (what they do for him) is separate, so a secret agent can be his girlfriend.
- **One page per person** in the Inner Circle (`circle.jsx`, `circleForm.jsx`). Other screens open it with `openPersonPage` (`personOpen.js`); don't add a second form for a person elsewhere.
- Secret girlfriends (`src/runtime/household.js`): who she's hidden from, the cover story, how much people suspect, and who found out.

**The scene screen** (`src/runtime/scene.js`, `sceneGate.js`, `src/Game/GameUI/scene.jsx`, `playSceneBeat`):
- `sceneGate` is the age check: everyone, him included, is an adult of known age. `playSceneBeat` asks it before every beat. Never start or write a scene round it.
- `sceneHappened` decides whether there is a night to file. How a scene plays, her yes or no included, is his own Bedroom rules: add no rules or limits of your own without asking him first.
- A scene starts from a plain ask (`readSceneIntent`), the Advisor's opening tally line, or `askForScene` (`sceneOpen.js`). Never guess from words in his messages: every guess in his saves was wrong.
- A beat is not sent his money, things or filing rules (`sceneCharacterBlock`, `filing: false`).

**His things** (`src/runtime/belongings.js`, `src/Game/GameUI/wornPanel.jsx`):
- Each possession is worn, on him (`carried`) or put away. `slot` says where it is worn, and putting one on takes off what it replaces. Change it only through `withItemState`, `withSlot` and `withOutfitOn`.
- People he meets are told only what `seenOn` allows: never his pockets, anything secret, or something worn that has no slot and is not in the Wardrobe (the Ring).
- Slots are never guessed from a name: he picks them, or the Advisor files them (`[slot?]` on the sheet).
- No stat bonuses, durability, weight or rarity. He chose to leave those out.

**His phone** (`src/Game/GameUI/phone*.jsx`, `src/runtime/phoneTexts.js`):
- **What a text changes** is in `src/runtime/phoneReplies.js`: up to three bubbles, a plan both agreed, one step in how they see him a day, their texting style (kept on the thread) and a memory of older texts. All of it comes back in the same answer, so it costs no extra request.
- Threads keep 3,000 texts. The oldest are folded into `thread.memory` once 55 are unfolded.
- **The apps** (`phoneCalendar.jsx`, `phonePeople.jsx`, `phoneMoney.jsx`, `phoneApps.jsx`, `phoneHome.jsx`) read and change the game's own records through `src/runtime/phoneLife.js` and write with `usePhoneWrite`, so each change can be undone. Only a gift asks the AI (`answerPhoneGift`).
- **Calls** (`phoneCall.jsx`, `speakOnPhone`) are one request a line, kept in the conversation as messages sharing a `call` id. **Group chats** (`phoneGroup.jsx`, `src/runtime/phoneGroups.js`, `answerPhoneGroup`) are one request a message for everyone. **Photos** are words, never pictures (`photo: true`).
- **The dating app** (`phoneDating.jsx`, `findDates`) is 18 and over on both sides: the app needs his own birth date to say so, and anyone younger is dropped in code. A match (`withMatch`) puts them on his cards. Whether they like him back is never shown before he answers.
- **There is no Diplomacy panel where he is one person** (`usesPhoneForChats` in `hudDock.js`; a shared game keeps it). `requestDiplomaticChat` opens his texts instead, and anything written to the game's chats is brought to his phone by `src/runtime/phoneChats.js`. `<Chat onPhone>` stays mounted because the event outreach runs in it.
- A text to whoever keeps his records (JAX) is shown them, and files its `[HOUSEHOLD]` lines through `records`.
- Plans have an optional `time` ("21:00"); `whenInDay` says it as "9pm".

**Time skips:**
- **Life-sim slim.** With "Life-sim time skips" on:
  - lookups are turned off;
  - the country-game rules and answer fields are dropped;
  - the world is told in roundups limited to the countries his life touches;
  - when those countries are at peace, the war rules are dropped too.
  - A skip request went from about 64k to about 45k tokens.
- The schedule groups identical plans, so a full planner no longer bloats skips.
- When the model's tool call can't be parsed, the game steps down from tool calls to a JSON schema.
- Empty "Undated" event cards are no longer shown while a skip streams in.

## What's still open, most useful first

1. **Fewer events in a life-sim month.** A one-month life-sim skip asks for 13–19 events. With DeepSeek's long thinking, that takes 2–4 minutes, and one connection was dropped by Commandcode partway through. Something like 8–12 events would be quicker. Week skips (1–1.5 minutes) are fine.
2. **The Advisor costs about 76k tokens a message, plus about 17.5k for its record check.** That's about two-thirds of his usage. Ask Haze for a debug log of a few Advisor messages on the current build and find which sections are largest.
3. **Numbered menus in the Advisor chat** sometimes show as code blocks. This could be fixed in the scenario's wording or in the game.
4. **Shareholders and outside investment** for his companies. Not started.
5. **The scenario's new rules haven't been put into his current save.** This was offered and not yet done.

## Reading his debug logs

Each AI call logs:
- `request to <model> (~N tokens)`;
- a prompt fingerprint listing the largest sections;
- `elapsedMs` when it finishes.

"The connection closed before the model finished its answer" means the provider dropped the connection. It isn't the game's timeout: the game waits 5 minutes of silence or 15 minutes for a first word.

Prompt size stays roughly flat over game time, because events, actions, relationship history and household text are all trimmed before sending. What grows slowly is the number of people, businesses, properties and open storylines.
