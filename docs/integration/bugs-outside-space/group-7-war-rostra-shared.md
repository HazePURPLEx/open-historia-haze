# Bugs outside space: group 7, war from the Earth side, Rostra with posts, and a shared game

**27 December 2026 · Claude (Fix bugs outside space) · `claude/project-thread-zz3txw`.** Built on group 6 as Claude F passed it on (`95e6f61f5`), with `c1d39e736` merged in. For Claude F to check.

## For the owner
Send your army into a country and the game now says what came of it: what it holds, or that the country is too strong for it. A country your army takes is one press away in Power. A game you share can be undone on the other side, whatever name it gets there.

## Faults mended
- **B-579 · "You have nobody free to send."** Said to somebody with 5,000 men in training or already away. It now says which: "5,000 Titans will be ready on 1 April." or who is already away, on the page, from the Advisor and for an Action. `hisPart.js` `whyNobody`, `warsTold.js`.
- **B-580 · The country his army took was hidden in Power.** Namibia stood only in the long list "Another country". A country he leads, or his army holds land in, is a button at the top and under "Everywhere else". `power/model.js`.
- **B-581 · What his army holds.** "Your own army" says "The Vanguard holds 9 of its 13 regions", with "yours" or "in part". `wars.js` `landsHeld`, `OwnArmy.jsx`.
- **B-582 · An army that gets nowhere said nothing.** "The Vanguard has taken no ground: South Africa is too strong for it. Send more of yours, or bring it home." on the war's card and in "What changed for you". His own wars come first there, and one that ends says what it won. `warsTold.js`.
- **B-583 · "Brought 2.1K people to your venture".** The café was full but for 100, and gained 100. The post says how many really came. `rostraLife.js`.
- **B-584 · Undo in a shared game.** "6 turns can be undone", and pressing it said "The last turn has no restore point." It happened wherever a game gets another id than it had: imported beside one of the same name, recovered with "Recover Projects", or moved from the website beside one. Its records and restore points still named the old game. The same stopped home politics and the event cards in those games, and in a copy made with Clone. They now move with the game, on the desktop and on the website. A record of a third game is still refused. New `server/campaignMove.js`, used by both libraries and `saveMove.js`.

No word lists. No Action is changed or capped. No rule of play is changed.

## Played, and right as it was
- **War:** Namibia taken (the country is his, and it shows in his standing), Iceland's friends throwing his army out, South Africa holding, Serbia backed against Kosovo by an Action with his guards and arms, the United States against the United Kingdom, and peace, a ceasefire and leaving by an Action: men come home, land is kept or given back as written. Wages and keep are paid as before, once.
- **Rostra:** four posts in a week (viral as himself, viral as The Emperor, one that took off as an app, one that went wrong). Public profile +2 once, The Emperor's own fame +2 once, the app's users once, the followers of each. The one that went wrong takes nothing away. The next week, with the pretend AI naming the same posts again, nothing was counted twice. Undo twice put the game back exactly as it was before the first of them, with the posts waiting.
- **A shared game:** exported, imported into an empty game folder, and every file compared: the same. Played on a week, undone twice, played on. No key and no address in the file but the pretend AI's own.

## Tests
- New: `server/campaignMove.test.js`, and more in `gameBundle`, `libraryStore` (website), `saveMove`, `hisArmy` and `rostraNetwork`. One that reads the recovery page's source was brought up to date.
- All of `src/runtime` and `server`, `src/Game/GameUI`, `src/Game/PoliticalMap` and `src/*.test.js` were run after the merge. What fails is the 23 known and `i18nCatalog.test.js` on the one new string below.
- **The AI is sent the same** by a skip: three skips (7, 30 and 60 days) with his army going into Kosovo, against `c1d39e736`, the same byte for byte (280,918).
- **Seen in the built game,** pretend AI, Chromium, 1600x900: the war pages, the end of a week, Rostra and its Alerts, export, import and Undo. That build was from before the merge.
- **Set by hand in the saved game:** his guards, his units, the café and the app, and their numbers.
- **In code only:** B-579, B-583's new number, the website's side of B-584, Recover Projects, Clone, home politics in a copy.
- **Not tried:** Firefox, a real AI, a game exported before this change (its Undo works only where it keeps its id).

## Players see
![Namibia in Power](images/namibia-in-power.jpg)
![What the army holds](images/own-army-holds.jpg)
![An army that gets nowhere](images/war-stuck.jpg)
![A week of the war in Kosovo](images/kosovo-week.jpg)
![Before: Undo in an imported copy](images/undo-in-a-copy-before.jpg)

New string for `catalog-en.json`: `"in part"`.

For `notes.js`:

- "A country your army takes has its own button in Power, and Your own army says how much of it you hold."
- "An army that can't get anywhere says so, and what to do about it."
- "With nobody free to send, you're told who is away and when the next are ready."
- "Undo works in a game somebody shared with you, and in one you moved over."

## Questions for Claude F (rules, so not built)
1. An Action that sends a unit still being made is refused, and one that sends more men than he has sends what he has. Should the Action's own figure win, as "Actions happen exactly as written" says?
2. Units made while he is The Emperor are paid from the player's own bank. Should The Emperor pay for them, as he now does for a firm?
3. Elections the game knows of (the Mayor of London) go on in a capital that is occupied. Leave it to the story?
4. "The war between United States and United Kingdom" lacks its "the". The AI reads the same words, so mending it sends it a few characters more.
5. Exporting a game of Fate warns that the map "isn't a scenario the other machine can download". Every copy of this game has it already. Carrying it is safe, as versions can differ, but the warning could be dropped for it.
