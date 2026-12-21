# Handoff: working with Haze on space-layer

Read this first if Haze asks you to pick up where the last Claude session stopped. It covers who you're working for, the rules he has set, his current scenario, what was built most recently, and what's still open. Last updated 18 December 2026.

## Who you're working for

Haze (GitHub: HazePURPLEx) is a QA tester and scenario author for this fork of Open Historia. He plays his own Fate scenarios as Zandar Zandarian.
- **Now (from 18 December 2026):** a new game of **Fate: London, Roboticist**, scenario version **5.6**. Zandar is born 19 March 1997, a master roboticist, and **JAX** is his Advisor. See "The Roboticist scenario" below.
- **Before that:** the older **Fate: London** ("A New Life: London") game. There his holding company was **Z Corpo Ltd** (Z-Bills, Z-Bills Help, Z-Gym), with **Natalie Massenet** as CEO. In the new game he was weighing names like "Zandarian Corpo"; ask what he settled on.

**His setup:**
- Model: DeepSeek V4.1 Flash Fast through Command Code, as an OpenAI-compatible provider. Sometimes Gemma through Ollama.
- **Nothing is ever tested with his real model.** You only have a stand-in AI. Tell him so every time you hand something over.
- Commandcode almost never caches prompts, so every token sent is paid for.
- DeepSeek thinks at length (40–60k characters of reasoning) even when the game's "Model reasoning" setting is off. That thinking is where most of a time skip's wall-clock time goes.
- He plays locally from his **`~/openhistoria-qa`** folder. He updates by pulling space-layer there (`git pull haze space-layer`, his remote is called `haze`), then `npm run build`. Remind him to pull after every fix: twice he reported a bug that was already fixed, because his build was older.

He writes quickly with typos. Reply in plain words, keep it short, and tell him what will actually happen in the game. Be honest about what was measured and what was guessed.

**Things he has said that still apply:**
- "dont add stuff i didnt ask u" and "Don't ADD RUBBISH LIKE THIS": no rules, limits, scores, penalties or features he didn't ask for. If you think one would help, ask first.
- "I dont want to add rivals or main women turning up, i want to leave it to play but robots are is fine."
- Sexual text stays short and plain, and his own crude wording stays his. Everything sexual is 18+ only; the age check (`sceneGate`) stays.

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
- The full run used in December 2026:
  ```bash
  node --test src/Game/AI/*.test.js src/runtime/*.test.js src/Game/GameUI/**/*.test.js src/*.test.js
  ```
  On 18 December it gave **8,224 passes and 24 failures**, all of them language/i18n catalogue tests. They are not yours. Compare your failures against that baseline rather than trying to fix them. (An older, wider run had 63.)
- One press test ("pitch is answered") fails now and then because it depends on random ids. It is not caused by recent work.
- A cloud session *can* build (`npx vite build`, about 2.5 minutes) and run the server (`OH_DATA_DIR=<folder> PORT=<port> OH_UPDATE_CHECKS=0 node server/server.js`), then take screenshots with Playwright. Every change that looks different needs screenshots.
- `src/runtime/i18nCatalog.test.js` needs `@babel/parser`, which may be missing.

## The Roboticist scenario (Fate: London, Roboticist)

The scenario is a zip file that Haze imports. It is not in this repo: he has the latest, **5.6**. If he asks for changes, ask him to upload his current zip, unpack it in its own folder, edit `scenario.json`, and re-zip it in the same file order. Bump the version in `scenario.eyebrow`, `heroTitle`, `name` and `id` (`fate-london-roboticist-5-6` style), and set `exportedAt`. Each start-form line must be at most 600 characters.

**The story, as he set it up:**
- **His parents.** His mother died of a rare blood disease, because the drug that would have saved her was priced out of reach by **Haverstock Pryce** (CEO **Julian Marchbank**). His father died after weeks on life support. Because the son was already known as a genius, their deaths were a national story in 2015, and some people remember it. He is never blamed. It is meant as a tragic, Dr Doom-style start without copying Doom.
- **Delphine Marchbank**, Julian's wife, is on a People card (attraction 10).
- **The mind from 2115** arrived 18 years late: ten months too late for his mother and thirteen weeks too late for his father. The scenario is called Fate, and this is the point.
- **The opening scene** is the Waterloo Bridge storm at New Year. The boy is on the ledge about to jump when lightning strikes him, people see it happen, and that is the merge (and where his powers come from). It is a five-beat set piece. He had the JAX "Day Zero" line removed: don't put it back.
- **Robots.** His robots are far ahead of anything else, and the world is massively shocked by them.
- **The Bedroom voices.** Dick and her pussy are heard by him only, unless he switches on the **Open Ears** power (settings Off, On).

**What each version added:**

| Version | What changed |
| --- | --- |
| 4.2–5.2 | Parents' backstory and the national story, the "too late" line, Delphine Marchbank, the shock at his robots, then the Waterloo Bridge storm as the opening scene, made a five-beat set piece, and JAX's "Day Zero" line removed |
| 5.3 | An EVENT > happens straight away with its record lines (never an Action card, never record lines inside a card); JAX makes things the way he asks (a separate app means a separate app); what he makes with his own hands works exactly as he says, with no side effects, trials, licences or testing raised by anyone |
| 5.4 | Arousal bars in numbers, because sex lasted far too long. Foreplay 5–15 a beat. Once he is inside her, her bar goes up 20–30 a beat (30–40 deep, rough or harder), so she usually comes within 3–4 beats. His bar goes up 10–20 a beat (25–35 in the Virgin Phase). |
| 5.5 | Bar speeds handed to the game itself (`src/runtime/sceneBars.js`), so the 5.4 numbers came out of the scenario |
| 5.6 | One line added: the AIs he builds are his own work, JAX only sets them up on his word, and they work openly in his companies and ventures |

## What was built on 17–18 December 2026

All of it is on space-layer, with update notices and catalogue strings.

**Companies and money:**
- **Corporation page** (`src/Game/GameUI/corporation.jsx`, `src/runtime/corporation.js`), the first tab in the Business group:
  - An empire card shows his empire at a glance.
  - The company tree has "Part of" (a business's `parent`) and "Owned by" choices.
  - A shareholders bar shows him in gold, people he gave shares to in teal, investors in blue and the public in green.
- **Giving shares** (`src/runtime/investors.js` `giveShares`, `takeShares`): he gives a named person a percentage out of his own stake, and can take it back. The Advisor can file `[INVESTOR] give | company | to | percent` and `take | company | from | percent`. Ownership only, no payouts (open question 4).
- **Social media manager** (`src/runtime/socialManager.js`): a staff role, chosen by its exact title. He picks which accounts it posts on (company and personal only), how often and in what tone. It posts by itself after every time skip, with no approval step (he said approving "defeats the purpose"). Posts say "Put out by X, your social media manager". Companies have their own Rostra accounts (`co:<name>`).
- Investor offers already told are marked so a skip never retells them as new.

**Time skips and the Advisor:**
- **"I've had it"** button on a skip's question about a meeting. It marks a plan he has already played as done (`withPlanDone`).
- **Press guard.** Pieces already out are listed to every skip as done, so nothing prints, airs, reruns or pulls them again. Added after The Independent printed the same story three times. `[PRESS] out | outlet | date | headline` files a piece the story ran.
- **Retold headlines** with the exact same title within the last 80 events are dropped (`dropRetoldHeadlines`).
- **Fixes from his save review:**
  - Fields put in the wrong place in a skip's answer are moved where they belong (`liftOwnFields`).
  - Record lines he types himself in the chat are filed once.
  - A skip may no longer appoint a director without him: only someone he hires or appoints himself.
  - His social accounts are never ventures.
  - A Rostra post written as a list is joined into one.
- **His age said plainly** (`bornText`): in words and figures. Where his birth day of the month is close to his age, the AI is told the 19 in "19 March" is the day, not his age. This was added after the AI took him for 19.

**Scenes:**
- **Only he hears the voices** (`src/runtime/sceneHearing.js`). Each beat is told by the Open Ears setting: off means no woman hears, answers, reacts to or mentions them; on means the women in the scene do.
- **More action.** The `sceneBeat` prompt in `src/Game/AI/defaultPrompts.json` now asks for mostly physical action, with each beat moving things on and the talk and voices alongside it.
- **"Fuck harder" and "Fuck rough"** buttons beside Hold back. Each sends that as his move; she reacts as herself.
- **After End scene,** a chat reply's empty tally (`[Her: 0 | Him: 0]`) no longer reopens the scene screen on the same game day (`sceneEndedOn`). It shows the "Play it on the scene screen" button instead. Before, every chat reply while they were still in bed opened a new one-beat scene.

**Questions he asked that needed no code:**
- A woman's band is set in Household → Bedroom tab → "Who's in which band", on her card, or through JAX.
- Attractiveness is not a secret: it is hidden only for someone with no birth date or under 18.

## What was built earlier in December 2026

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
4. **Shares he gives people pay nothing yet.** They are ownership on paper only. Asked him whether they should take a share of the profits; no answer yet.
5. **A hint where Attractiveness is hidden.** The setting only shows for someone with a birth date who is 18 or over (`canRateLooks`). Offered a line like "Add their date of birth to rate their looks"; no answer yet.
6. **Scenes end on their own only after his 3rd finish** in the Virgin Phase (his stamina tiers: "Virgin Phase 0 x3"). Asked whether a scene should end after one finish instead; no answer yet. The count also depends on the AI marking a finish as his in the beat.
7. **The game's bar speeds (`src/runtime/sceneBars.js`) are a first guess**. Ask him after a few scenes whether climaxes now come at the right time.

## Reading his debug logs

Each AI call logs:
- `request to <model> (~N tokens)`;
- a prompt fingerprint listing the largest sections;
- `elapsedMs` when it finishes.

"The connection closed before the model finished its answer" means the provider dropped the connection. It isn't the game's timeout: the game waits 5 minutes of silence or 15 minutes for a first word.

Prompt size stays roughly flat over game time, because events, actions, relationship history and household text are all trimmed before sending. What grows slowly is the number of people, businesses, properties and open storylines.
