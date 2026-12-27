# The game is called Fate, and is played alone

**27 Dec 2026 · the thread "Link the game to our community" · `claude/project-thread-4yk5af`.** Built on `abbf8ca01`. Written for somebody who has seen none of our chats.

## For the owner
The game is called Fate on the start screen, in the side menu, in the window's title and while it loads or updates. Lobbies is gone, with every way of playing with others. A small "Based on Open Historia" under the menu's buttons links to the original. Inside a game, the bar at the top left says the scenario, and under it who you are and the date.

![The menu and the bar inside a game](fate.webp)

## The name
Changed: the page's and the window's title, the web app's name, the loading and update screens, the side menu, the update history's heading, chat notifications, the settings' fallback name, a few help texts, what Discord shows on hovering the picture, and the texts of the desktop app's own messages. In `electron/main.cjs`, `SHOWN_NAME` is what the player reads; `APP_NAME` finds the saves' folder and must not change.

**The test client** is "Fate Test" in its Start menu, on the desktop, in Windows' list of apps and in its messages. Its program, folders, id and release files keep the old names, as the saves and the updates are found by them. The app updates its own files without the installer, so **a copy that is already installed keeps its old shortcut name until the installer is run again**; the installer then renames the shortcut. Not tried on Windows.

**Left as it is, on purpose:** every copyright and licence line, scenario licence texts included; the credit; folder names (`Downloads/Open Historia`, `%APPDATA%`), addresses, ids and storage keys; the normal client's and the beta's installers; Android's app name; everything the AI is sent.

**Doubtful, left, for the owner or the next team:**
- The AI's prompts call the game Open Historia (`src/Game/AI/defaultPrompts.json` and some more; the player can read them in the prompt editor), and so do the instructions for a player's own Agent (`server/agentFolder.js`). Nothing the AI is sent was to change.
- Old update notices say "Open Historia" where they tell of that time ("Open Historia 2.5").
- The Community notice in `notes.js` (`2026-12-our-community`) says "Open Historia's Discord" and "from Open Historia before". True, and a mention the owner may not want.
- **Discord still says "Playing Open Historia"**: that name belongs to the original developer's Discord application, whose id we use. Ours needs an application of the owner's own (`DISCORD_APPLICATION_ID` in `server/discordPresence.js` and `electron/main.cjs`). The "Play Open Historia" button beside it, which led to the original's site, is gone.
- The map editor's text about the official list of detailed maps speaks of "the Open Historia team", which is who reviews it.
- The wiki and privacy pages (`public/wiki`, `public/privacy`) are the original's.
- The logo is the same.

## Playing alone
**Taken off the screen:** the Lobbies button and page (host, join by code, public list), the bar and lobby over a shared game, the pop-ups for Discord invitations, and going back to a hosted game after a reload. Deleted: `LobbiesTab.jsx`, `PublicLobbies.jsx`, `HostCostFields.jsx`, `DiscordInvites.jsx`. The update history no longer lists six updates that were all about playing with others (`src/Game/GameUI/updates/takenOut.js`); the notices stay in the files, as an id that shipped is never used again.

**Still there behind it, with nothing that opens it:**
- `src/multiplayer/`. About 60 files of the single-player game import from it (`client/sharedGameBridge.js` answers "not in a shared game"; `host/projection.js` and `host/heldSeats.js` do real work), so it can't simply be deleted. The lobby and round bar (`ui/SharedGameOverlay.jsx`, `ui/GameRules.jsx`) are no longer mounted.
- Short texts such as "In a shared game the host keeps the laws", which show only in a shared game.
- The server's Discord inbox, the hidden engine window in `electron/`, and `electron-builder.multiplayer.yml`.
- **The normal client's installer** has a box, "Let Discord open the game from a friend's invitation" (`build/installer.nsh`, `registerDiscordLaunch` in `electron/main.cjs`). Take it out with the big update. The test client never registered it.
- Single lines in old notices that mention shared games in passing.

**Importing a game or scenario somebody else made works as before.** None of that code was touched.

## The bar inside a game
The scenario's name without its version on top (`src/runtime/scenarioTitle.js`: a number with a point in it, at the very end), and the player or country with the date under it. The game's own name is no longer there; it is on the Games page.

## Tests
- Every test that reads a changed file or the name: 3,839 run. Two held the old wording and are mended. One fails without this change too, on `abbf8ca01`: `scripts/scenarios/roboticist67.test.js`, "the map shows those wars". The string list fails until the strings below are in. The full suite was not run.
- In the built game, a new install: the menu, the credit's link, the history and the bar inside a new Rise to Power game were looked at. No page error, and no other "Open Historia" on those screens.
- Not looked at: Windows, Firefox, phone width (the credit is in the side menu, which a phone doesn't have).

## For the notice
"The game is now called Fate. It is played alone: Lobbies is gone. Inside a game, the bar at the top left shows the scenario, you and the date."

New strings for `catalog-en.json`: [strings.json](strings.json).
