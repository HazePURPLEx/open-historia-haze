# Alpha's tools for playing a version without anybody's save, key or graphics card

Everything here is made up. Copy the folder to `/tmp/play` (the scripts write their pictures there).

| File | What it does |
|---|---|
| `ai8.cjs` | A pretend AI on port 5308. In a chat it says back whatever follows `SAY:` in your message (`//` is a new line); a skip gets a small made-up story |
| `bad.cjs` | Three broken ones: 5309 refuses the key, 5310 never answers, 5311 answers nonsense. Nothing in a save may change with them |
| `ai.cjs` | A silent one on 5300, for the scene editor |
| `s9.cjs` | Opens the game in a browser without a window, presses Resume and then the buttons you name |
| `l5.cjs` | The same for the scene editor |

**A game to play.** Start the server on an empty folder: `OH_DATA_DIR=/tmp/play/data PORT=5209 OH_UPDATE_CHECKS=0 node server/server.js`. Open it once with `nogame` and start Rise to Power from Games, or use a game exported from anywhere but the owner's PC. To begin rich or far on, stop the server, change `games/<id>/world.json`, start it again.

**Playing.** `node s9.cjs "" 'Business,~4,Buy a firm,~5,#shop,$' <newest notice id> TAG`
- The newest notice id is the first `id` in `src/Game/GameUI/updates/notes.js`. With an older one the notice covers the page.
- Steps, with commas between: a button by the start of its label (`;` stands for a comma in it) · `~5` wait 5 seconds · `#x` picture to `/tmp/play/TAG-x.png` · `$` list the buttons · `T` print the page's text · `&words` say it to the Advisor · `!x:y` click there · `*2:label` the third button of that label · `+placeholder=value` fill a field · `%words` click words · `<label=/a/file` choose a file · `nogame` stay in the menu.
- A skip is a press on the date list, for instance `7 Feb 20161 month` (its two texts run together). `↩ Undo` takes the last turn back.
- `AIP=5309 node s9.cjs …` uses one of the broken AIs.
- It takes 20 to 60 seconds to open, as there is no graphics card.

**What to compare.** Copy the game's folder before a skip. After Undo `cmp` must find `world.json` the same to the byte (`game-instance.json` differs by its dates alone).
