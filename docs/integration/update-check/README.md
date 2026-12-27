# Update check: the "Check for updates" button and what stands behind it

**27 December 2026 · Claude (thread "Test the update check") · branch `claude/project-thread-gqnhc3`.** Built on `try/editor` `1a9697e56`.

## For the owner
The button in Help already asked our own GitHub, and each app only ever asks for its own builds: the normal client for the normal client's, the test client for the test client's.

What was wrong is behind the button. A new version could be out while the game, as it opened, decided it was up to date. That was true of the test client on the day this was written, and it would probably have happened to the normal client with the one big update. It is mended here, and the mend also works for copies already installed.

The button also gives a true answer now when there is no internet, when update checks were switched off in the installer, and in the browser copy.

## How it works (for somebody new)
There are two installed Windows apps. Both are built by GitHub and published on this repository's releases page.

| | Normal client, "Open Historia Fate" | Test client, "Open Historia Fate Test" |
|---|---|---|
| Built when | something is pushed to `release` | something is pushed to `test-client` |
| "Is there a newer one?" | `desktop-stable/latest.json` | `desktop-test/latest.json` |
| The small update (only changed pieces) | `desktop-stable-chunks` | `desktop-test-chunks` |
| The whole installer | `desktop-stable` | `desktop-test` |

- **As the game opens** it looks for the small update, then the whole installer, and installs what it finds before the game starts.
- **While it is open** it reads `latest.json` every three minutes. The button does the same at once. A newer build brings up a banner across the top with "Update now".
- **The browser copy** (the game started from its folder) is not an installed app and cannot update itself.

## What was wrong, and the mend

**1. A version published without its small update was not seen (the serious one).** One GitHub release holds 1,000 files, and the small update is about 490 files a version. When a version did not fit, the "newest small update" note was left naming the version before, and an installed app read that as "nothing newer" and never looked at the installer. In the open game the banner did say there was a new version, but "Update now" answered "No newer version in the update feed" and then only offered a download link.

Seen live at about 20:09 on 27 December: test versions 0.0.13 and 0.0.14 were out, and the note still said 0.0.12. The log of 0.0.13 says why: "would hold 958 files, and a release holds 1000".

- The publishing script now puts up a note saying "this version comes as the whole installer" when the pieces do not fit. **Copies already installed understand it**, because their code already treats a note of a kind it does not know that way. (`scripts/publish-update-chunks.mjs`)
- The app itself now also looks at the installer when the small update has nothing newer, and never steps back a version. (`electron/layeredUpdate.cjs`)
- The test client's old pieces are cleared after one hour instead of six, so a day of many versions fills up less. (`.github/workflows/desktop-test.yml`)

**2. The normal client's release could announce a version before its installer was up.** They now go up in order: installers, then the files that announce them. (`.github/workflows/desktop-installer.yml`)

**3. The button's answers.**
- No internet, or GitHub down: it could say "You are up to date" from an answer it had kept. Now: "Could not check for updates. Check your internet connection and try again."
- It could repeat an answer up to three minutes old. Now a press asks GitHub.
- Update checks switched off in the installer: it said it could not check. Now it says they are switched off, and how to switch them on.
- Browser copy: plainer words.

**4. Links.** The Android update cover's "Download the beta" went to the original project's app: gone. The phone app's update addresses and the website's "Get the app" also went to the original project: they name ours now. The normal client's update screen showed "Download Native" and "Download the beta", and neither exists in this project, so both led to pages that do not exist: hidden (`OTHER_BUILDS_PUBLISHED` in `electron/main.cjs` brings them back).

## Before the big update of the normal client
- **The mends must be in what is pushed to `release`.** The publishing script is taken from that branch, so joining this branch into `try/editor` first is enough.
- The normal client's small-update release holds 587 files. Test version 0.0.12 has 270 pieces that are not there yet, and that is Windows alone; the Mac and Linux builds of the same version add their own. The script stops at 950, so it may well not fit for at least one of them. That is now harmless: those players download the whole installer (about 300 MB) once.
- After releasing, look at the log of "Publish the update chunks" for Windows, and at `payload-win.json` on `desktop-stable-chunks`. Its `build` must be the new one, whether it names pieces or says `"format":"installer"`.
- The Mac build of the last three releases (15, 16 and 17) was cancelled, so Mac players are told of build 17 and there is none for them. Not touched here.

## Tests
- Against the real releases, with the app's own update code before and after (only the installer's downloader was a stand-in): a test client on 0.0.12 said "up to date" before and is offered 0.0.14 now; a normal client on 0.0.17 is up to date; one on 0.0.16 is offered 0.0.17, as before.
- In the built game, in a browser, with the server told it is an installed app: the button pressed with a newer version, up to date, without a connection, with checks switched off, and as the browser copy. All five answers right. Picture: `button.webp` (newer version, no connection, browser copy).
- The publishing script run against a pretend GitHub that is full: it puts up the "whole installer" note.
- The test files round these parts pass, with new tests for the mends. One fails until the strings below are added: `src/runtime/i18nCatalog.test.js`. The full suite was not run.
- AI requests: untouched.

## Players see
Notice line to add: **"Check for updates" now tells you when it could not reach the internet, and a new version is no longer missed when the game opens.**

Strings to add to `public/lang/catalog-en.json`:
- `Could not check for updates. Check your internet connection and try again.`
- `This copy of the game does not update itself. Only the installed app checks for updates.`
- `Update checks are switched off on this computer. To switch them on, run the installer again.`

No longer used: `Could not check for updates. Try again.` · `This build does not support in-app update checks.` · `Download the beta` · `Want the latest features early? The beta is a separate app: it installs beside this one and keeps its own saves.`

## Open
- **Not tried on a real Windows PC**: no installed app has yet taken an update through the "whole installer" note. The next test version that does not fit will be the first.
- The wiki pages, the sitemap page and the website's preview picture still link to the original project (`public/wiki/`, `public/sitemap/`, `index.html`). Outside this job.
