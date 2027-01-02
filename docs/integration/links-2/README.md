# Links 3, 4, 5, 9 and 10: what one builds works together

**2 January 2027 · links role ("Connect the game's systems") · `claude/project-thread-5sex27`.** Built on `try/editor` `d647f47c4` and on the AI's words (`76c65b661`), which join first.

**Waits for the owner's yes to the numbers** (one page and one card, shown on 2 January). Link 3's lists alone change nothing yet and have no number.

## For the owner
The people of your colonies and your finished superweapons count when you demand a country. When life is bad in the country your rockets fly from, more people ask to move to your colonies, and taking them costs less. Your channels can speak for your movements and religions, and in a vote once a month. Rostra has posts the game writes itself about big moments. Every number is on the Rules & AI page.

## What changed
- **Link 5**, a demand: `takeover.js`, two gains in rows that were there, with their names under them. 1 in 100 colonists, 10 for each finished superweapon.
- **Link 10**, Rostra: `links/posts.js`. A million customers, a million followers, a borough, a war that is over, and the accounts in space. Two a month at most, by the calendar.
- **Link 9**, settlers: `links/leaving.js`, read by `space/age/economy.js`, `space/program.js`, `space/age/fleets.js` and the line in the fleets window. Support or stability under 40: half as many again ask to go, and the fare is 10% less. One commit of its own (`67c14e68b`), because these files belong to the systems role.
- **Link 4**, channels: `links/channels.js`, a button at the movement (Power) and at the religion (map). 1 in 100 listeners joins, once a month for each. In a vote (`stepIn.js`) a channel may speak again the next month; other companies still once.
- **Link 3**: three more lists in `elsewhere.js` (`space`, `people`, `money`). Nothing shows them yet: each needs its line in `PAGES` of `Elsewhere.jsx`, on the new main screen. The business page's list already says what a channel brings.
- Mended on the way: a launch site on Shetland counted as Norway.

**Not asked for, or easy to miss:**
- The two posts a month now cover the posts from space too, which had their own pace before.
- Reports of a war that is over come from an account called "Rostra News".
- A bad life is read once, as a skip begins. If support changes inside a year's skip, the settlers of that year go by how it was at its start, so a year in one skip and twelve months can differ there.
- Where only superweapons stand in the row "Who you are", the AI's line about an open demand leaves that row out, so it learns nothing new.
- Hired rockets fly from the United States, so Britain's mood counts once there is a launch site in Britain.

## Tests
- The full suite, in parts. Outside the scene editor: 17,861 tests, 26 failed, all known: 22 language packs, the institution translations, two in `rules.test.js`, one in `skipNights.test.js`. Scene editor: 2,440 pass (run before the links, which touch none of it).
- A late change to `links/posts.js` (the post below) was run with its own tests and those of live time, 18 pass.
- **What the AI is sent: the same, letter for letter.** `scripts/demo/nativeEvents.sh`, both variants, two skips each; and the played save below, two skips of 12 days, before and after the links (`tools/game-speed/skip.mjs`). An open demand was not among them.
- Undo of each press gives back what was there; tested.

**Played in Chromium with a pretend AI.** A rich save (a colony of 3 million, a podcast of 12 million, a movement, a religion, all put in by hand): a demand on France, the channel for the movement, the religion and the EU referendum, the button grey until June and then back, a post on Rostra, 3,000 in place of 2,000 asking to leave Britain. A new game: one month, a movement begun, nothing out of place.
- Found by playing and mended: a million followers reached by a press had no post.

## Players see
The notice `2027-01-works-together` (minor). Pictures of everything in `pictures/`.

## Open
- Not looked at on screen: the new rows on the Rules & AI page, phone width, a superweapon in a demand (tests only).
- The lists of link 3, and the ways C and D between Earth and space, wait for the new main screen to be in `try/editor`; A and B also for BASE READY.
