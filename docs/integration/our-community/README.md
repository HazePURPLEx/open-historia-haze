# Community: our own instead of Open Historia's

**27 Dec 2026 · the thread "Link the game to our community" · `claude/project-thread-4yk5af`.** Built on `try/editor` `338441d51`.

## For the owner
The Community page now shows your own scenarios, from your own GitHub, and none of Open Historia's. Rise to Power 1.2 is on it, and Import and Play work. The GitHub button leads to your repository. The Discord, Reddit and Report a Bug buttons led to Open Historia's, so they are gone until you have addresses of your own.

## What changed
- `server/ourCommunity.js`: where our community is, and whether it takes posts (`COMMUNITY_TAKES_POSTS`, false). Our posts are numbered from 1,000,001, so no copy of an original hub scenario is taken for ours.
- `community/index.json`: the list, in the form of the hub's own index, written by `scripts/community/build-index.mjs` from the scenario file. The game reads it from `try/editor`. **It is there only once this is joined:** until then the page says the hub can't be reached.
- `hubPosts.js`, `hubFiles.js`, `hubProvenance.js`: the page's posts come from that list; our files are accepted by the download and the stores. An import of ours is never reported to the original's import counter.
- `communityLinks.js`: the Discord, Reddit, GitHub and bug-report addresses. An empty one hides its button.
- `communityHub.jsx`: Publish, Like and Comment are hidden, as the repository takes no issues; with only featured scenarios, the search and filters are left out. Square covers keep the face.
- `ScenarioSuggestions.jsx`, `libraryBar.jsx`: no "Suggest changes" on a scenario from our community.

**Kept from Open Historia on purpose:** the editor's shared flags, basemaps and detailed maps, the music list and the translation models; the wiki and privacy pages; every credit and licence line. A scenario downloaded from Open Historia's hub earlier stays and plays, but is offered no more updates.

**A new version of a scenario:** commit and push the file, name it in the script, run the script, commit what it writes. `src/runtime/ourCommunity.test.js` fails while the list and the file differ.

## Tests
- 2,181 tests in the files that touch any of this: 4 failed. Three tests held the old page and were changed to the new one, and pass. The fourth is the string list, which passes once the strings below are in.
- `src/runtime/ourCommunity.test.js`: 6 new, all pass. The full suite was not run.
- In the built game, a new install: the page opened, and Rise to Power was downloaded from GitHub and imported. The only addresses asked were our repository's and GitHub's avatar. The list and its cover were served from this branch, as they aren't on `try/editor` yet.
- AI requests: untouched.

## Players see
![The Community page](community.webp)
![A scenario on it](detail.webp)

For the notice: "The Community page now shows our own scenarios, starting with Fate: Rise to Power, and its links lead to our own GitHub."

New strings for `catalog-en.json`: `Discover worlds made by our community.`, `From our community`, `Open on GitHub ↗`, `Open our Reddit`.

## Open
- A Discord or Reddit address from the owner goes into `communityLinks.js`.
- Whether other players may post scenarios (GitHub's Issues on, and somebody checking the files).
- Not looked at: the menu inside a running game, where the Discord and Reddit tiles and Report a Bug are gone; Firefox; the Windows test client.
