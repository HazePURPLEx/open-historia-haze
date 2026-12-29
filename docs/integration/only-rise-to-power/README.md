# The game comes with Rise to Power alone

Asked for by HazePURPLEx, 29 December 2026: the old versions go, and only Rise to Power stays.

## What changed

- **Fate (adult sandbox) 2.0** is deleted: `server/seed/bundled/fate/`.
- **Modern Day** is no longer put in a new player's list (`startWithoutBuiltInScenario` in `server/libraryStore.js`, called by `server/server.js`).
- **A new scenario** ("Create Scenario") still starts from the plain world map. It takes it from the game's own files (`server/seed/default/`) when Modern Day isn't in the library.

## What stays

- **Rise to Power 1.2**, not a letter changed.
- **Anything a player already has**: scenarios and games on a computer that had the game before stay as they are, the sandbox and Modern Day too.
- **`server/seed/default/`**: the borders, cities and colours new scenarios begin with.
- **The nine London Roboticist files in `scenarios/`** (5.4.1 to 6.7). They don't come with the game and aren't on the Community page. Rise to Power is built from 6.7, and about 25 tests read the rest.
- **The browser version's own start** (`src/runtime/web/`), which has Modern Day.

## Tests

Tests that read the sandbox now read Rise to Power. One is gone: it checked the sandbox's choices of starting money, and Rise to Power has none. Three tests that opened games on Modern Day make a scenario of their own first.

## Not done

A shared or exported game that was played on Modern Day travels without its map, because every install used to have it. On a new install it now arrives without one, as it already did for a player who had deleted Modern Day.
