# The test client: the test version as a Windows app of its own

**27 December 2026 · thread "Build the Windows test client" · `claude/project-thread-bfswkf`.** Built on `try/editor` `be65550c5`.

## For the owner
"Open Historia Fate Test" installs beside the normal client in one click, with a green TEST on its icon. It has its own saves and settings, and it shows the scenarios your normal client has: it looks there each time it opens and never changes anything in it. It updates itself when it is opened. The AI connection has to be set up in it once, as it keeps its own settings.

## How to send a version to it (Alpha)
```bash
git push origin origin/try/editor:refs/heads/test-client
```
About ten minutes later it is out. Nothing goes to it by itself when something is joined into `try/editor`, so it changes when Alpha means it to. The client (`release`, `desktop-stable`) is not touched by any of it.

## What changed
- `electron-builder.test.yml`, `build/installer-test.nsh`, `electron/test-assets/`: the app and its one-click installer.
- `.github/workflows/desktop-test.yml`: one Windows job, on a push to `test-client`, publishing to `desktop-test` and `desktop-test-chunks`. The installer goes up under another name first: replaced outright, there was none to download while an upload hung.
- `electron/clientLibrary.cjs`: brings in the client's scenarios at each start. New ones are copied, ones changed in the client since are copied again, one edited in the test app is never written over, one deleted in the test app stays deleted. It takes the client's downloaded map too. The client's folder is only read.
- `electron/channel.cjs`, `bootstrap.cjs`, `main.cjs`, `server/appKind.js`, `scripts/stamp-channel.mjs`: the `test` channel. Port 3100, so it runs beside an open client and keeps its settings. It leaves Discord's link handler to the client.
- `scripts/check-test-client.mjs`: run by the workflow before anything is published.

## Tests
- On GitHub's Windows machine, with a client's folder made from Rise to Power's zip: installed in 22 to 26 s from 293 MB, open in 3 to 7 s the first time and about 1 s after that, the scenarios there and each once, the client's folder byte for byte as it was. [What it opens on](opened.png).
- An update, once: an earlier build found a newer one, fetched 2.1 MB and was running it 8 s after it was opened. It took the build published before the newest: GitHub goes on giving out the old "newest version" file for some minutes after a release.
- 14 test files about the desktop app: 88 pass, 0 fail. The full suite was not run.
- AI requests: unchanged, nothing here goes near them.

## Players see
Nothing in the normal client. No update notice: this is a tool for testing.

## Open
- Not tried on the owner's PC, with his real library, or beside a client that is open.
- The installer isn't signed, so Windows may say "unknown publisher" the first time.
- A scenario on a detailed (tiled) map of its own comes in with its painted map only. None of the Fate scenarios has one.
