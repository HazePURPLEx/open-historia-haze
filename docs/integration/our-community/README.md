# The Community page: our own scenarios

**27 Dec 2026 · the thread "Link the game to our community" · `claude/project-thread-4yk5af`.** First version joined into `try/editor` at `06a4bcba8`; the two mends below are built on `a433b97c1`. Written for somebody who has seen none of our chats.

## For the owner
The Community page shows your own scenarios, from your own GitHub, and none of Open Historia's. The Rise to Power that comes with the game counts as in your library, so the page offers to play it instead of adding a second one. Nothing on the page is called "the Hub" any more.

## How the page gets its list
1. The page asks for [community/index.json](../../../community/index.json) **on the `try/editor` branch on GitHub**, live, each time (`server/ourCommunity.js` holds the address). A change to the list reaches every player as soon as it is on `try/editor`; it needs no new build.
2. Each entry (a "post") has a number that never changes, a title, a description, a cover, and the address of a scenario zip in `scenarios/`. That address holds the commit the zip was last changed in, so **a new version is a new address**. That is how the game sees there is an update.
3. Import downloads the zip through the game's own server and stamps the library's copy with the post's number, the address and the file's date (`hubOrigin`, explained at the top of `server/hubProvenance.js`). Editing the scenario marks the stamp as edited, and an edited copy is never offered an update.
4. The game compares its copies' stamps with the list: same address, "In your library"; another address with a later date, "Update"; an older one, nothing (`src/runtime/hubPosts.js` `hubUpdateReason`).

**The scenarios that come with the game** are unpacked in `server/seed/bundled/` and brought into the library when the game starts (`server/bundledScenarios.js`). One that is on the page too has a `community.json` there, with the same stamp an import would give it. Games from before this are given the stamp on their next start, if the player hasn't changed the scenario. Fate (adult sandbox) isn't on the page, so it has none.

## A new version of a scenario
Do this **after the scenario's commit is pushed, and before Alpha joins the branch**, in the same branch:
1. Commit and push the new zip (`scripts/scenarios/rise-to-power.mjs` writes both the zip and the unpacked copy). Pushed first, because the list points to that commit.
2. If the file has a new name, or the scenario is new, change `SCENARIOS` in `scripts/community/build-index.mjs`. A scenario keeps its number for good; a new one takes the next. `bundled` is its folder in `server/seed/bundled`, if it ships with the game.
3. Run `node scripts/community/build-index.mjs`, and commit what it writes: `community/index.json`, the cover, and `community.json` in the seed folder.
4. Run `node --test src/runtime/ourCommunity.test.js server/bundledScenarios.test.js`. It fails while the list and the file differ.

Join the branch with a merge, not a squash: a squash would leave the list pointing to a commit that is on no branch.

## What else is ours
- `src/runtime/communityLinks.js`: the Discord, Reddit, GitHub and bug-report addresses. An empty one hides its button. Only GitHub is filled in.
- `COMMUNITY_TAKES_POSTS` in `server/ourCommunity.js` is false: Publish, Like and Comment are hidden, as the repository takes no issues and nobody checks strangers' files. No "Suggest changes" either.
- Our posts are numbered from 1,000,001, so a scenario from the original's hub is never taken for ours, and an import of ours is never reported to the original's counter.
- A game saved to a file always carries a scenario of ours inside it, as the list names only the newest version.
- **Still from Open Historia, on purpose:** the editor's shared flags, basemaps and detailed maps, the music list, the translation models, and every copyright and licence line. Those pickers still say "the community hub", which is what they read.

## The two mends (27 Dec, evening)
- **The built-in Rise to Power counts as in the library.** Before, the page said "Not in your library" and an import made a second one with the same name and picture. Its card in Scenarios now says "Community".
- An Update from the page replaces that copy, and later game updates go on updating it in place, unless the page's file is the newer one or the player has edited theirs.
- **"The Community page" instead of "the Hub"** in the licence line, the publish form, the update notes, the errors and the suggestions. The licence is the same: CC BY 4.0.

## Tests
- The files that touch any of this: all pass, 6 of them new. Two tests held the old wording or call and were changed. The string list (`i18nCatalog.test.js`) fails until the strings below are in. The full suite was not run.
- In the built game, a new install: the page says "In your library" and "Play your copy", and the library holds one Rise to Power. The live list was still an older version then, and no update was offered.
- AI requests: untouched.

## Players see
![The Community page](community.webp)
![A scenario on it](detail.webp)

For the notice: "The Community page knows the Rise to Power that comes with the game, and offers to play it."

New strings for `catalog-en.json` are in [strings.json](strings.json).

## Left
- A Discord or Reddit address from the owner goes into `communityLinks.js` (asked on 27 Dec, no answer yet).
- Whether other players may post scenarios is the owner's choice: it needs GitHub's Issues on, and somebody checking the files.
- The browser-only version doesn't bring scenarios with it, so nothing is stamped there.
- Not looked at: Firefox; the Windows test client.
