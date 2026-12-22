# Open Historia Haze: start here

**Every agent reads this file first, then [AGENTS.md](AGENTS.md).** This file says what the project is, what is being worked on and what the owner has decided. AGENTS.md says the rules every change must keep. [CONTEXT.md](CONTEXT.md) is the game's glossary: the words to use for its maps and settings, and the words to avoid.

The integrator keeps this file up to date after every merge into the trunk. If something here is out of date, say so in your report; do not quietly work around it.

**Several agents work here at once. Read the live [agent board](https://github.com/HazePURPLEx/open-historia-haze/blob/agents/board/BOARD.md) next, and claim your work on it before you write code.** It says who is doing what right now, who is pushing to the trunk, and what waits on the owner:

```bash
git fetch origin "+refs/heads/agents/board:refs/remotes/origin/agents/board"
git show origin/agents/board:BOARD.md
```

*Last updated: 21 December 2026, after the press officer, with the agent board added.*

## The project

Open Historia Haze is the owner's fork of Open Historia: a JavaScript, React and Vite game, played in the browser (`npm run dev`) and as a desktop app (`npm run electron`, which serves `dist/` and so needs `npm run build` after a pull). An AI Advisor and AI time skips play the world. The owner is **HazePURPLEx**. His git remote is called `haze`.

The main campaign is **Fate: London, Roboticist 6.6** (`scenarios/Fate-London-Roboticist-6.6-Scenario.zip`, built from 6.5 by a script outside the repo; 6.6 changes only Magnetism, Dick's Long Distance and her voice card). The player is one man from 2115 woken in London on 1 January 2016, with secret powers (Absolute Mind, Magnetism, Lightning and more), a voice of his own ("Dick", heard in every reply), and a secret identity, the Emperor. It is a life sim, a power fantasy and an adult game. Nation games, where the player runs a country, are played too and must keep working.

The developer documentation starts at [docs/README.md](docs/README.md). Before any gameplay work, read [docs/Astra-Learning.md](docs/Astra-Learning.md): a feature works only once it carries a player's decision from the Advisor's chat into every screen it touches.

## Where the work is

| Branch | What it is |
|---|---|
| **`fix-advisor-integration`** | **The trunk.** Everything finished is here, and the owner plays it. Branch from it as it is on GitHub. |
| `agents/board` | The live board: one file, `BOARD.md`, no code. Never merged into the trunk. |
| `native-events/integration` | Checkpoint 3b. Included in the [final integration](docs/integration/native-events/final-review.md). |
| `native-events/core`, `/effects`, `/cards`, `/qa` | The native event builders' own branches: already merged into `native-events/integration`. |
| `patches/attraction-prompt` | Integrated. Drops the old "noticed, and nothing more" looks line from his character sheet, which contradicts "How people take him". |
| `patches/roboticist-6.5-first-impressions` | **Not to be merged.** Reviewed 21 December: it decides by word lists. "How people take him" replaced it. |
| `persistent-world-changes` | The original (19 Dec). Superseded by `persistent-world-changes-2`. |
| `business/integration` | The Roboticist business overhaul, milestone 1: merged 21 December. Report: `docs/integration/business/integration.md` (checkpoint 6). |
| `business/plan`, `/growth`, `/management`, `/finance` | The plan and its three workstreams: merged through `business/integration`. |
| `fix/advisor-filed-records` | Merged 21 December, through `business/integration`. |
| `feature/jax-autonomy` | Merged 21 December. |
| `fix/skip-reply-recovery` | Merged 21 December. |
| `experiment/skip-output-1b` | A report only (Codex): one-paragraph routine events cut replies 17–20%, but it advises keeping the current stories. Its `timing.py` reads an exported debug log and totals where skip time goes. |
| `experiment/skip-prompt-1a` | A measurement report only (Codex): a quiet week's skip sends about 126,000 characters; a compact version saves about 9%. Nothing to merge yet. |

The other 70 or so branches are history, already merged or dropped. Ignore them. Branches cannot be deleted from an agent's sandbox (the proxy refuses it); the owner deletes them himself.

## In the trunk now (newest first)

- **22 Dec · Votes he can swing (piece 1 of the rise to power).** The Mayor of London and the EU referendum of 2016 move with what he does, and time stops on the day. New shared pieces: the day-by-day loop (`src/runtime/countryDays.js`), the reader of `[PUSH]` and `[COUNTRY]` lines (`src/runtime/powerLines.js`) and what a renamed or taken country means to each system (`server/polityChanged.js`). [Report](docs/integration/first-vote/README.md).
- **22 Dec · What he says he does is done (B-41).** No word in his message holds a record line any more ("don't", "if", "maybe"). The Advisor puts what he only asked about after `[ONLY ASKED]` (`household.js` `FILING_CHECKLIST`), and `vetAdvisorReply` holds that for his "do it"; a message that is all questions still buys nothing by itself. `classifyRequest` is left to the order executor of games that keep no records.
- **22 Dec · What he means on the scene screen (B-42, B-45).** Only the screen's own commands, by their exact words, are commands (`src/runtime/sceneDrive.js` `moveKindOf`); any other move is read by the beat's AI, whose answer says how it went (`went`) and can only hold a beat back. With several women each has her own `part`, bar and say. Never match his words against a list here. Report: [docs/integration/scene-moves](docs/integration/scene-moves/README.md).
- **22 Dec · He puts his property on the map (B-37 to B-40).** A property stands where he clicks (`lng`, `lat` on the item, set only by him: `placeProperty.js`, `Map/placingProperty.js`), and is not drawn or asked about until he has. Who lives there (`residents`) is picked from his circle and shows there. An island no longer stops the game. Report: [docs/integration/place-property/README.md](docs/integration/place-property/README.md).
- **22 Dec · Storylines of his own life.** An event of his life may carry `thread`, by its number in the list the skip was sent or a new name; the open ones are worked out from the saved events (`src/runtime/lifeThreads.js`) and told to the next skip and the chief Advisor, and shown on the Character screen. Report: [docs/integration/life-threads/README.md](docs/integration/life-threads/README.md).
- **22 Dec · The Atlas no longer flashes blue, or loads in blocks each time, when he zooms.** A small world map (`FAR_SOURCE`, heights at levels 0 to 3) lies under the near heights at every zoom, so a tile not yet come shows the land, softer; every map keeps 12 zoom levels of tiles, not 5 (`World.jsx`; a phone 5); and the satellite pictures under the Atlas are not fetched. Report: [docs/integration/atlas/README.md](docs/integration/atlas/README.md), "Zooming fast".
- **22 Dec · World news brings no rules up in an Advisor message (B-30).** In a life sim's talk `turnAbout` (`ruleSections.js`, `hisLife`) reads only the latest events of his own life, and those saved without a kind, for the `[WHEN NAMED: …]` sections. Skips and country games read as before. `repro/request-size` on the board measures it: about 11,000 characters less in a fresh 6.6 game.
- **22 Dec · What he only asks moves no money, and one purchase is paid once (B-35).** `isLastingLine` (`advisorProposals.js`) knows a money line by what it is, so it is held with the thing it buys. `paidOnce` (`character.js`) drops a `spend` line for a thing the same reply also buys at that price. The record check is told that what the Advisor turned down did not happen; its prompt is no longer than it was.
- **22 Dec · Every strike is seen (B-33, B-34, B-36 on the board).** What crosses the map never sets off from its own target (`strikes.js` `setsOffFromTarget`, `isInPlace` for what comes down where it is); a one-person player's sets off from his own place; one with no known start is drawn where it lands (`strikePlaces.js`). An event keeps 16 strikes, not 8. A life skip with orders is offered aircraft and keeps them whatever the scenario's wars have, with no air force made. A "launch site" said to be of space is on the ground (`markerFamilyOf`), so no phantom rocket.
- **22 Dec · Skips remember lasting changes at home.** An event of a life-sim skip may carry `changeSubject`, copied from its headline (`src/runtime/worldChanges.js`); the last word on each subject per country goes to the next skip and the chief Advisor, and "World changes" lists them. Worked out from the saved timeline each time, never kept twice. The owner agreed to its cost (about 450 characters a skip, up to 1,200 more, in his Advisor messages too, once changes are recorded) on 22 December. No search by word. Report: `docs/integration/persistent-world-changes/review.md`.
- **22 Dec · The Living Atlas.** An optional look for the flat political map, off until its button is pressed: deeper country colours over real ground and sea depths, and every street in the world streamed from OpenFreeMap as he zooms in (no key, nothing downloaded); with no network, the world map. Code: `src/Game/Map/atlas/`. Report: [docs/integration/atlas/README.md](docs/integration/atlas/README.md).
- **22 Dec · Regular money, nights taken out, managers, five screen fixes (B-22, B-24, B-25, B-26 on the board).** Regular money keeps a count and a unit (`every: 3 months`), read by `paySchedule.js`, which deals use too; one it cannot read is held and pays nothing. `[HOUSEHOLD] night remove | name | date` takes a night out. A manager lets go of people it hired itself (`managerHired`) before the money runs out, never below `staffOrder`. The map mode bar drops its words where a drawer leaves no room (`wordless` in `MapModeSelector.jsx`). Report: `docs/integration/regular-nights-managers/README.md`.
- **22 Dec · The light one-person skip covers Actions too.** An Action no longer brings back the rules for running a country: `lightLifePrompt(…, { orders })` gives one page of what his orders may do to the world, with the skip's own lines for buildings, orbit, strikes and politics. About 44,000 characters fewer a skip. Report: [docs/integration/lean-skips/README.md](docs/integration/lean-skips/README.md).
- **22 Dec · The people in his life stand where they are on the map.** Only what is within 1 km of him is set round him; the rest stand at their own spots (`lifeOnMap.js` `around`). The map knows no city districts, so the 6.6 file pins its ten places in `character.places`, which is never sent to the AI. Report: [docs/integration/people-on-the-map/README.md](docs/integration/people-on-the-map/README.md).
- **22 Dec · Moving into a home he owns, and asking about it (B-27).** A line that changes where he lives (`homeOfLine`, by its form) is held for "do it" while he only asks, as a purchase is. The diary's home set to a property of his marks it as his home on the sheet too (`withHomeNamed`). The Advisor's scoped steps judge a move by his records, not by the verb; they run only in a game that keeps no personal records. Report: [docs/integration/advisor-moves/README.md](docs/integration/advisor-moves/README.md).
- **22 Dec · Actions happen once, in every part of a long skip, and can pass a law (B-16, B-17, B-19, B-23).** Each Action is settled by whether an event of the skip cites it, never by the answer's `clearActions`; one no event cites waits, with its record lines. Every part of a long skip is told the Actions still to come. `law pass | …` with an Action's id makes a law in a one-person game. The 6.6 file's dated events keep their note to the AI in square brackets. Report: [docs/integration/ventures/actions-once.md](docs/integration/ventures/actions-once.md).
- **22 Dec · His Actions change his records (B-6, B-11 to B-15, B-18, B-20).** A skip's record line that ends `| action: <id>`, with the id of an Action he queued, is filed as his Advisor's own lines are: a girlfriend or wife, a signed deal, money, people, a child, a power, a venture. Every other line keeps the limits it had. Code: `src/runtime/hisActionLines.js`, `src/Game/AI/hisActionFiling.js`. Also: a manager hires whom the company can go on paying; a deal's schedule has a count and a unit (`scheduleOf` in `deals.js`); a failed skip shows first in the Timeline panel. Report: [docs/integration/ventures/actions-in-records.md](docs/integration/ventures/actions-in-records.md).
- **22 Dec · Press officer, shares, a friend called Georgia (B-7, B-8, B-9 and B-21 on the board).** His no wins over his officer's yes; an officer he can't pay leaves and the summary says so (`pressOfficerLeft`). **The owner: his company never pays the press officer; his money and his companies' stay separate.** On the stock market he can buy only what the public holds (`publicPart` in `investors.js`), and a float's percent is of the whole company. A friend known by exactly a country's name is the friend. Report: `docs/integration/press-shares/README.md`.
- **22 Dec · Nights in a time skip count.** The skip names a night with a woman he has been with before (`night | with: … | dates: …`), and `src/runtime/skipNights.js` logs it, so Dick's count and mood follow. Never a first night, never anyone under 18 on the day of the night, and his stage does not move by it. Such a night is marked `skip` and gives way to a fuller word on the same day (the Advisor's line, a report, a scene).
- **21 Dec · An Action never fails (B-10 on the board).** The skip's prompts, the difficulty rule and the 6.6 scenario file no longer call his orders attempts, and an event in which one fails does not count as its answer. Means, reach, the era's science and the difficulty decide only what he left open. **A new 6.6 game must be started from the new `scenarios/Fate-London-Roboticist-6.6-Scenario.zip`:** a game takes its prompts from its scenario. Test: `src/Game/AI/actionsNeverFail.test.js`.
- **21 Dec · Ventures fixed (B-1 to B-5 on the board).** An AI that runs a venture counts as its staff in every sum (`withAiStaff`, never a place people visit); an app run by its manager grows as before the business update, with its crowd once at quality 90; his own Action to hire or set marketing wins over any manager, where the skip's line names the Action by its id (`action: <id>`), and those he hired stay (`staffOrder`); a journalist's event card goes to his press officer. Code: `src/runtime/ventures.js`; tests `aiStaff.test.js`, `ventureOrders.test.js`, `ventureGrowth.test.js`. Report: [docs/integration/ventures/ai-staff-and-actions.md](docs/integration/ventures/ai-staff-and-actions.md).
- **21 Dec · The day's work reviewed.** Fixed: his wealth counted a company under a holding twice; a listed holding's base worth grew with its own price; an investor card named the wrong payee; a company in a secret identity's name counted in a public holding; the press officer left where no Fortune is kept; a journalist's event card still came to him with one. Names from the owner's save were taken out of the day's tests and report. Shared rules: `parentsAmong`, `sharesAmong`, `worthAmong`, `holderFirmOf`, `withGroupWorths` in `src/runtime/character.js`.
- **21 Dec · A press officer.** Hired on the Press tab or by the Advisor (`[PRESS] officer | name | salary`, `dismiss`), kept as `deals.pressOfficer`, paid from his Fortune each time skip (one he cannot pay leaves). Every interview request and invitation is accepted for him the day it comes; in a skip they may pitch one outlet, no bigger than one likely to say yes; the story sends journalists to them. Code: `withPressOfficer`, `withOfficerAnswers` in `src/runtime/press.js`; test `src/runtime/pressOfficer.test.js`.
- **21 Dec · A country's chat on his phone is no person.** In a one-person game, a chat with a country (a council's letter came as a note from "United Kingdom") reaches his phone under its own title, marked with the country: no People card, not among his people. Every time skip tells the AI that anyone writing to him texts under their own name. Code: `withChatsOnPhone` in `src/runtime/phoneChats.js`; test `src/runtime/phoneCountryChats.test.js`.
- **21 Dec · People: a Known stage** between Met and Talking, for someone he knows but is not in touch with. The Advisor, skips and the stage menus offer it; texting each other moves one on to Talking. Code: `STAGES` in `src/runtime/circle.js`; test `src/runtime/circleKnown.test.js`.
- **21 Dec · Holding companies are valued from what they own.** A company is worth its own plus its share of each of his companies under it, down the tree (`held` keeps the part from below, so nothing counts twice). The empire totals count top companies only; a subsidiary's owner is its holding, which is paid when part of it is sold. Code: `withHoldingWorths` in `src/runtime/character.js`; test `src/runtime/holdingWorth.test.js`.
- **21 Dec · Business overhaul, milestone 1** (four agents; [integration report](docs/integration/business/integration.md)). A week in charge of a company adds up:
  - A manager's hiring and marketing decisions hold through a skip.
  - The company desk shows customers, payroll and cash by period.
  - A one-off payment is paid once, and money with no schedule waits for him.
  - An investor's offer is answered once on either screen, and shows who will own what before he says yes.
  - A company with an open offer can still come to him with other deals.
  - Company cash reconciles to its books.

  One item is open: a browser check on a new 6.6 game. The owner is starting a new game, so old saves need no testing or migration.
- **21 Dec · Advisor records kept.** A record line the model labels ("Filed: [DEAL] …") is filed. A deal's terms are read before the line that signs it. Nobody on his payroll is paid again by a deal. Report: `docs/integration/advisor-filed-records.md`.

- **21 Dec · Actions happen as written.** A queued Action is an author instruction: the skip, the difficulty rule, the Advisor's Action tab and venture user figures all keep what it says. Not covered yet: staff and marketing figures (see the board). Code: `buildHappenedOrdersBlock` in `src/Game/AI/promptContext.js`, `src/runtime/difficulty.js`, `src/Game/AI/advisorRequestModes.js`.
- **21 Dec · Fewer wasted AI replies.** A phone text missing a field that may be empty is kept (`withPhoneTextDefaults`), and a skip event with no title takes one from its description (`withEventTitles`). Both in `src/Game/AI/gameplaySchemas.js`.
- **21 Dec · Event cards close.** An answered card has an × and otherwise clears after the next skip. Code: `src/runtime/nativeEvents/host/dismissed.js`.
- **21 Dec · How people take his powers.** When someone sees a power at work, knows his secret or meets what the Emperor did: most are drawn in (some reach out like groupies, offering themselves; women of power seek him out), some are awed and think him a god, some are scared, and now and then an opportunist wants revenge, protection or a favour. No cult forms on its own. Code: `powerReactionsText` in `src/runtime/powersInPlay.js`.
- **21 Dec · Dick on his own.** In ordinary conversation, Dick now and then rings the pussy of a woman who is plainly an adult and flirts with it uninvited, between the conversation's lines: wingman advice, heckling, gossip. Only talk; it changes nothing she says or does. Code: `bookBlock` in `src/runtime/dicksBook.js`.
- **21 Dec · Roboticist 6.6.** The scenario's own words agree with the game: Magnetism draws people in and sways their decisions (it no longer says it never makes anyone want him), Dick's calls are dirty talk, her voice is heard on his calls. The game side: a call says only what his power says she feels (the warm flutter), and ratings out of 10 are never said aloud.
- **21 Dec · Skip reply recovery** (Codex). When the AI's skip reply repeats a label in an empty field and spreads it over several lines, the game now repairs that one glitch instead of asking for the whole skip again. Code: `src/Game/AI/jsonSalvage.js`. Notes: [docs/integration/skip-reply-recovery/README.md](docs/integration/skip-reply-recovery/README.md).
- **21 Dec · JAX autonomy.** The chief Advisor takes research goals (a technology, worked through its prerequisites, or a whole field), builds a research AI and assigns it, and reports standing orders from the save with no AI call ("What are my standing orders?"). "What did I miss?" stays the Advisor's own catch-up, in character. Code: `src/runtime/researchOrders.js`, `localResearchRequest` in `src/runtime/advisorActions.js`. Guide: [docs/integration/jax-autonomy-guide.md](docs/integration/jax-autonomy-guide.md).
- **21 Dec · Native events.** The Roboticist has 13 private event cards in the Advisor and timeline. See the [handoff](docs/integration/native-events/final-review.md) for the local rules, tests and limits. The character description now agrees with the decisions rule for attractiveness.

- **21 Dec · People notice him.** "How people take him" is the last thing the Advisor reads, and time skips get it too. The pull is shown most of the time: decisions sway his way and many people want him. The cost about one time in four: he is treated as a face, not a person. Interest goes on the person's Inner Circle card (`feels`). People rated 8 to 10 on their profile catch his eye, and Dick says so. His always-on powers are named in turn, the most overdue first. Code: `src/runtime/powersInPlay.js` (`presenceText`), `src/runtime/strikingPeople.js`.
- **21 Dec · Dick's calls.** `CALL > <her name>` (sent from Dick's page) plays a dirty phone call between Dick and her pussy's voice about what he will do to her, built from her records. Her voice is set once and kept. It is talk, never a scene. Code: `src/runtime/dicksBook.js` (`callOf`, `callBlock`).
- **20 Dec · Events.** An event filed as "It happened" keeps the player's own words, every event of his says where it happened, and a country's map point is in its main body of land.
- **20 Dec · Phase 1B.** Plans, travel and household history stay consistent across time skips.
- **20 Dec · Politics stage 1.** Records follow the story: office changes as compact lines, elections in a life skip, bad seat counts no longer sink a batch.
- **20 Dec · Roboticist 6.3 to 6.5.** Election dates and the governments of 1 January 2016, the Lightning power, and the Emperor's opening (struck by a hundred blue and gold bolts on live television).

## The owner's decisions to keep

- **No keyword or word-list matching**, ever ("absolutely no keywording"). Decide by structured records, a command's exact form (`SEX >`, `CALL >`, `POWER >`) or the AI's own judgement, never by searching the player's words.
- **Power fantasy.** No balancing penalties. A cost may change how people behave, never what he can do.
- **Actions happen exactly as written** (21 December), figures included, in every scenario and at every difficulty. They are how he puts events into the game. Nothing in a skip may shrink, cap, correct or override one. To try something and let the world decide, he uses Chat.
- **The Advisor records what the player does** in every screen it touches (a purchase updates his money and purchases). That is the point of the Advisor.
- **No paid AI calls** while building. Use the mock AI and tests.
- **The player's name is chosen at the start.** Never hardcode one. The stock name "Zandar" is gone from the 6.3+ scenarios.
- **English only.** Language-pack test failures do not matter.
- **Attractiveness has both sides.** People are interested in him, and it sways their decisions. About one time in four he is treated as a face, not a person. Their interest and choices are their own.
- **Dick's calls are dirty talk** about what he will do, never a business deal. Dick also flirts with a woman's pussy on his own, as an independent, chaotic wingman: talk only, never acting on her body beyond the flutter his power describes, never changing what she says or does.
- **Cults are the player's to found.** People may worship him, but no following or cult ever forms on its own.
- **"What did I miss?"** after a skip is the Advisor's catch-up, in character, never a list from the records.
- **Native events:** "A rival takes notice" and "A familiar face" were removed. A booked calibration test passes once its diary session is done. A prototype exists from the first passed test. Tests are booked at home, in the first free slot within two weeks. Nobody can be asked to review yet: the owner switched reviewers off again after the final integration (21 December). Encounters are simulated locally from dated records. Buttons send choice IDs. Never parse the player's words for a choice.
- **Adult content** follows one policy for every agent: [docs/agents/adult-content.md](docs/agents/adult-content.md).

## Waiting on the owner

- **JAX:** orders are recognised only in set phrasings ("Continue my research on X", "Build an advanced AI for research"); anything else goes to the Advisor as usual. The fix that fits the no-keyword rule is a `RESEARCH >` command and a "Set as research goal" button in Science. Not started.
- **`persistent-world-changes-2`:** reviewed and ready; it needs his yes to its small prompt cost.
- **Known gaps he has been told about, not yet started:**
  - reviews only come from played scenes;
  - nothing checks that time skips record what they tell, as the Advisor's chat is checked;
  - skips do not know where the last scene ended;
  - the map is bland next to Pax Historia;
  - politics stage 2 (doing politics himself in a nation game) has not started;
  - the Emperor has no Rostra account of his own.

## How to work

- **Before you start:** read this file, the agent board and AGENTS.md, and claim your work on the board. Check the trunk with `git ls-remote origin fix-advisor-integration`, because local copies of branches go stale. Branch from that commit.
- **Testing:** `node --test`. Node tests cannot import `.jsx` files or `gameplay.js`, so put pure helpers in `src/runtime/*.js`. The full suite (`npm test`, about 25 minutes) has **24 known failures**: 22 language packs, institution translations, and the multiplayer projection test. Anything else failing is yours.
- **AI requests without paying:** `scripts/demo/nativeEvents.sh` runs a fresh 6.5 game through time skips against a fixed mock AI and records the size and hash of every request. Use it to prove a change sends the AI nothing extra.
- **Budgets:** the time skip's answer format must stay under 28,450 characters (`projectOpSchema.test.js`), and a folded skip under 30,400 (`foldedSkipSent.test.js`).
- **When you finish:** write your report in the handoff format ([docs/agents/handoff.md](docs/agents/handoff.md)) under `docs/integration/<topic>/`, push your branch, and tell the owner in plain words. Only the integrator merges into the trunk.
