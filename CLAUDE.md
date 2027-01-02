# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

**Do not include unrequested features, debug hotkeys, easter eggs, hardcoded bypasses, or undocumented logic.**

Read and follow the instructions for every coding agent working in this repository (the owner's rules, which branch to start from, update notices, pictures in pull requests):

@AGENTS.md

**The editor:** read [Editor rules](docs/agents/editor-rules.md).

In short: **every change players will notice ships with its update notice** (an entry in `src/Game/GameUI/updates/notes.js`, and a theme of its own for a major update), written without being asked, in the same pull request. How to do it: [docs/update-notices.md](docs/update-notices.md).

## Commands

Node 22 (`^20.19.0 || >=22.12.0`), then `npm ci`.

```bash
node scripts/fetch-map-assets.mjs    # once: the world map files, which are not in Git

node server/server.js                # the API, on :3000 (PORT, OH_DATA_DIR and OH_HOST change it)
npm run dev                          # Vite with hot reload; proxies /api to :3000, so run both

npm run build                        # dist/, about 3 minutes; server/server.js then serves the game on :3000
NODE_OPTIONS=--max-old-space-size=4600 npm run build    # if it runs out of memory
npm run electron                     # the desktop app, from dist/

node --test src/runtime/ages.test.js                                   # one test file
node --test --test-name-pattern="worked out from a birth" src/runtime/ages.test.js    # one test, by part of its name
npx eslint src/runtime/ages.js       # lint one file; npm run lint does the whole tree
npm test > full.log 2>&1             # the full suite: about 15 minutes, 16,600 tests, 23 known failures
```

While working, run the tests beside what you changed and the three notice checks in AGENTS.md. The 23 known failures are all translations, so after a full run this should print nothing:

```bash
grep -E '^ *not ok' full.log | grep -v 'interface pack covers\|every shipped language'
```

- To play the built game with a pretend AI: [tools/play-driver/README.md](tools/play-driver/README.md).
- To record what a time skip sends the AI: `scripts/demo/nativeEvents.sh <output.jsonl>`.

## Architecture

A React 19 and Vite client (`src/`), a small Express server (`server/`), and a language model that tells the world's story. The full map is [docs/architecture.md](docs/architecture.md); every subsystem's page is listed in [docs/README.md](docs/README.md). Several pages are over 100 KB: search them for the symbol you need.

**One client, two backends.** The client reaches saved data only through same-origin `/api/*` calls. On the desktop `server/server.js` answers from files (`server/libraryStore.js`); in the web and Android builds `src/runtime/web/router.js` intercepts `fetch` and answers from IndexedDB. A changed route or store usually needs both. `VITE_OH_WEB` and `VITE_OH_NATIVE` are compile-time literals set in `vite.config.ts`.

**`server/` never imports from `src/`.** The installed app does not carry `src/`. Code both sides use lives in `server/`, and the client imports it from there.

**State.** A scenario is the starting position; a game is a copy of it that changes in play. A game is a handful of JSON documents: `world` (nearly everything, the player's own life included), `game` (clock, country, difficulty), `events`, `actions`, `chat`, `advisor` and others. `src/runtime/gameState.js` holds their defaults, normalizers and read/write helpers, and `normalizeWorldState` is the single normalizer for `world`. Writes announce themselves with events, and the HUD (`src/runtime/runtimeStore.js`) and the map (`src/Game/Map/useWorldState.js`) update from those: panels don't poll.

**Rules of play are plain modules in `src/runtime/`** (money, businesses, people, ages, wars, `net/`, `space/`), and the screens in `src/Game/` draw what they work out. The game does the sums, never the model.

**A time skip.** `src/Game/AI/gameplay.js` (`simulateTimelineJump`) builds the prompt, calls the model through `runJsonTask`, validates the answer against `gameplaySchemas.js`, and folds each event's `impacts` into the world with `applyEventImpactsToWorld`. Impacts are the only way events change the world's map, units and countries. It takes a restore point as it goes, which is what Undo goes back to. The interface loads this code lazily (`gameplayLazy.js`), never with a static import, to keep it out of the first download. Details: [docs/ai-overview.md](docs/ai-overview.md), and [docs/ai-prompts.md](docs/ai-prompts.md) before touching any prompt.

**The Advisor.** `src/Game/AI/main.jsx` holds the chat and the calls to each AI provider. What a message changes is filed as structured record lines (`src/runtime/advisorFiling.js`, `advisorCommands.js`), using the same logic the panels use, and kept with an undo in `recordChanges.js`.

**Other large parts:**

| Path | What it is |
|---|---|
| `src/Game/GameUI/window/` | The one window every screen opens in, and the trail that goes back |
| `src/SceneMaker/` | The Three.js page for making and posing people; its files are built by `tools/scene-maker-*` and served from `public/scene-maker/` |
| `src/Game/Map/`, `PoliticalMap/`, `Space/` | The MapLibre map, the flat political map, and space |
| `src/Editor/` | The map editor (OpenLayers), at `?editor=1` |
| `scripts/scenarios/rise-to-power.mjs` | Builds the owner's campaign into `scenarios/` |

## Things that catch people out

- **Tests run in plain Node with no bundler.** A tested module, and everything it imports, can't touch a `.jsx` file, `gameplay.js`, or an unguarded `import.meta.env.X` (write `import.meta.env?.X`). Put logic that needs a test in a plain module of its own.
- **Some tests read source files as text** to guard a rule, so a rename or a move can fail a test far away.
- **The React Compiler is on.** Follow the rules of hooks, and don't add memoization by hand that fights it.
- **`public/lang/catalog-en.json` is sorted by UTF-16 code unit.** Add new strings by hand; `scripts/i18n/build-catalog.mjs` rewrites thousands of other lines too.
- **Never commit map files** (`*.pmtiles`, the seed geojson and json): they live on the `map-data` release. The release tags, installer names and app ids listed in [docs/conventions.md](docs/conventions.md) section 8 must never change.
- **New source files open with the licence banner,** and comments say why, not what: [docs/conventions.md](docs/conventions.md) section 5.
