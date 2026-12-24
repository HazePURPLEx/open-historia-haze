# Every part of every screen

*By C2, 24 December 2026, on trunk `82b1b5df`: what is on each screen now, facts only. Where each goes is [every-screen.md](every-screen.md).*


**Walked in the running game, on trunk `82b1b5df`:** at 1440 by 900 and at 390 by 844 with touch: Character (all 27 tabs), the Inner Circle, Power (every tab, the ways to the top, the unit designer), the Phone (every app, Rostra inside it), Actions and Projects, Government Finances, Timeline, Events, the Advisor, the game menu, every page of Settings, Campaign Lore, Cheats, the Political map and its cards, and an interactive event's offer. At 1440 only: Household, Week Planner and Science (they don't open on a phone held upright), and a town's card and a country's panel on the globe. The scene screen is Claude B's and was left alone.

The made-up game was first given people, deals, plans, robots, wars, a counted vote and two finished turns, so that more would show.

**On a phone every control on the screens that open can be reached** (tried one by one by a script: slid into view, and the spot under the finger checked).

### What the walk put right
| On screen, and not on the list till now | Where |
|---|---|
| A power's switch: Off, Low, Full, or its own words | Character › Powers |
| "What you remember of the next six months" | Character › Ventures, above the trading mandates |
| Shared memories | Household › Personal life |
| Repost | Rostra, under each post |
| The request kind "Diplomatic draft" | the Advisor |
| "No model in your Fallback list can answer": no skip runs without an AI | Timeline |
| Discord and Reddit | the menu's Tools |

| The list said | It is |
|---|---|
| Moon and Mars can't be reached on a phone | They are there once World is on |
| On a phone nothing leads to the Inner Circle's list | A tap on one of his people on the World globe opens the whole list |
| Expand is for the desktop | It is on the phone too |
| A phone always has Power on the map | Only on the Political map; not on World, the Moon or Mars |
| Atlas is a panel of map layers | One switch |
| "Spend money here" on any province | Only in a country he leads |
| The globe's unit card shows his own formations | It shows the old game's units |
| Performance mode is under General | Under Map |
| A group chat can be deleted | He can leave it |
| Home's routines: meal, exercise, hobby… | Three: Family evenings, Hobby afternoons, Mornings off |
| Personal life reads `world.paths` | It reads `household.personal` and `household.appearance` |

### On the list, and not seen
Each of these is from the code only.
- **Needs a real AI:** what an Advisor's reply can hold (Actions it could queue, letters, records saved, charts, papers), texts and calls being answered, suggestions, a skip while it runs, events told one by one with Intervene, an interactive event under way, new storylines, ratings.
- **The made-up game has nothing for it:** clashes, days away, an outfit for today's plan, mortgages behind, shares given away, management decisions to approve, earlier offers, robots that talk, the full length club and bests; private reports, their projects and private preferences (Personal life), group nights; somebody to catch up with, a plan asked for from a person's page; wants and debts on a person's page; politicians he has met, a crisis, what he has set up in a country, laws in force abroad; the latest benefit, archived projects, projects abroad; votes and wars to come on the Timeline; "Waiting for you", "Your businesses" and event cards on Events; the map's Make a law, Spend money here and Send robots here; a unit, a group or a badly placed mark on the globe.
- **Never provoked:** a skip that failed or was held, undoing a turn, and the notices (another AI answered, the Agent is waiting, a request too long, simpler borders, no WebGL).

**Marks:** TWO PLACES = the same thing is shown elsewhere too · NOT ON PHONE = can't be reached or pressed at 390 by 844, held upright (on its side, on a screen wider than 700, the whole desktop bar is there and all of it opens) · CAN'T BE FOUND = no button leads there, or only a typed command · DEAD = code no screen ever draws.

**In all:** 20 screens, 111 tabs or views, 585 parts. TWO PLACES 186 · NOT ON PHONE 76 · CAN'T BE FOUND 1 · DEAD 23.

| Screen | Parts | Two places | Not on phone | Can't be found | Dead |
|---|---|---|---|---|---|
| The game screen (what is always up) | 36 | 5 | 4 | 1 | 7 |
| The map | 27 | 9 | 1 | 0 | 0 |
| Timeline (skip time) | 16 | 6 | 0 | 0 | 0 |
| Events | 22 | 7 | 0 | 0 | 0 |
| Actions and Projects | 22 | 1 | 0 | 0 | 0 |
| Advisor | 26 | 8 | 0 | 0 | 0 |
| Rostra | 11 | 4 | 0 | 0 | 0 |
| Game menu and settings | 29 | 6 | 0 | 0 | 0 |
| Opened from the menu | 7 | 0 | 0 | 0 | 0 |
| Interactive event | 5 | 0 | 0 | 0 | 0 |
| Character | 180 | 59 | 0 | 0 | 1 |
| Household | 43 | 25 | 43 | 0 | 0 |
| Inner Circle | 22 | 7 | 2 | 0 | 1 |
| Week Planner | 11 | 6 | 11 | 0 | 0 |
| Phone | 41 | 17 | 1 | 0 | 0 |
| Science | 12 | 2 | 12 | 0 | 0 |
| Power | 33 | 16 | 0 | 0 | 0 |
| Cards on the World globe | 28 | 4 | 0 | 0 | 2 |
| Screens of a game of countries | 8 | 4 | 2 | 0 | 6 |
| Code no screen draws | 6 | 0 | 0 | 0 | 6 |

## The pairs that are really separate records

From the code. In these, a change in one place is **not** seen in the other. Every other pair marked TWO PLACES reads the same record.

| What | Kept in | What to mind |
|---|---|---|
| Agreed nights and arrangements | `household.arrangements` (Lovers & Log; the skip logs a night for each) · `household.forms`, kind `terms` (Shadow Ledger; what he offers and her answer) | Not the same thing: one has a rhythm and counts nights, the other is a deal with an answer. One page, two kinds of line |
| What happened with somebody | `household.chronicle` · `circle.people[].deeds` · `household.log` (nights) · `household.personal[].memories` | The phone's Memories already gathers the first two with plans, gifts and texts (`phoneLife.js memoriesOf`), but only for somebody with a card. It leaves out the nights and the `personal` ones |
| What she likes, and what she won't do | `household.profiles[].likes`, `.limits` (Inner Circle page) · `household.personal[].preference`, `.limit`, `.boundary` (Household › Personal life) | Two answers to the same question can disagree |
| How they feel about him | `circle.people[].standing`, `.feels`, `.loyalty` (words) · `household.personal[].trust`, `.affection`, `.satisfaction`, `.rapport` (numbers) · a cult member's `devotion` | None of these moves another |
| Her partner, and who it is kept from | `circle.people[].partner` · `household.lovers[].cheatingOn`, `.partnerRole`, `.partnerKnows`, `.deceiving` | A lover's partner isn't copied to her card |
| Over with her | `circle.people[].stage` (ex) · `household.lovers[].status` (ended) | Ending an affair doesn't change her card |
| Tattoos and piercings | `household.forms`, kinds `tattoo` and `piercing` (Warlord's and Paragon's Ledgers) · `household.appearance` and a person's own `personal[].appearance` (Personal life) · `character.body` (free text) | Three lists of marks |
| His body | `character.body` · `household.bedroom` | The Bedroom is Claude B's |
| Where he lives | `person.home` and `person.at` (country and place) · `schedule.settings.home` (town, on Schedule) · a home among `character.possessions` | `person.js` reads across the first two, but they can be set apart; owning a home changes neither |
| A business | `character.businesses` (the company, its account) · `ventures.ventures` (what it sells; `owner` names the company) · `ventures.enterprise.firms` (a robot factory's works) | Joined by name or id. They are parts of one business, not copies. Merge the pages, keep all three |
| Starting one | "+ Start a business" makes a venture, and a company with it if he asks (or a factory) · "+ Start a venture" makes a venture only · Corporation › Add makes a company only | Three forms with three results. One form has to offer all three |
| An enemy | `character.rivals` (the Blood Roll) · that person's card in `circle.people` | No link: somebody can be at war with him and "warm" on their card |
| A Mirror | `household.mirrors[]` (whose she is, her husband, the money, his secret, what she is doing) · her card in `circle.people` | Joined by name only |
| A contact of the Advisor's | the Advisor's own contacts (`advisor.json`) · `circle.people` | "+ Contact" makes no card, and a card makes no contact |
| Messages with one person | `phone.messages` · `rostra.threads` · the Advisor's chats · `chat.json` | The phone lists all four. Each stays a conversation of its own |
| His days | `schedule.plans` (once) · `schedule.entries` (every week) · `household.arrangements` (nights) · `advisorOrders.commitments` (orders, reminders) | The Week Planner shows the first three; the orders are on Schedule. A plan made from an invitation carries the order's id, so remove them together |
| A country's money | `countrySums` (Power, the map) · `countryStats`, `nationalTreasury` (Projects' budget, Government Finances) | Two sets of numbers for one country. Nothing links them |
| "Gifts" | `character.gifts` (what he gave the world) · `household.profiles[].gifts` (what he gave her, from the phone) | One word for two things: only the names clash |
| "Rivals" | `character.rivals` (enemies) · `science.rivals` (other powers' breakthroughs) | The same |
| "Projects" | `world.projects` · `science.research` · `character.builds` | Three kinds of work, if they share a page |
| Units | `hisUnits` (Power) · `world.units` (the World globe's unit cards) | Separate on purpose: the second is the old game's |

**Looks like two, is one:**
- Brides and girlfriends, contacts, profiles and the cards share notes, how things stand, how they met, since when and last seen. `people.js` keeps those in step at every save, and does it by **exact name**, so a merged page must rename through `withRenamed`.
- Lovers and Affairs are both `household.lovers`.
- Protection detail, Confidential network and Chapter duties are all `paths.orders`.
- Listed companies and Simulated shares are both `ventures.enterprise.market`.
- Movements (`character.movements`), cults (`household.cults`), his own army (`hisUnits`), laws, and turf and enemies on an identity's page are one record each.
- Support and stability are copied from `countrySums` to the country's own record by the game.


## The game screen (what is always up)

What stands over the map with no panel open. On a phone the bar holds Actions and the Phone only (hudDock.js); in a game of countries it also has Chat, Rostra, Laws and the bell.


### The game screen (what is always up) › The bar, bottom left

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| The game screen (what is always up) › The bar, bottom left | Chat | toggles the Diplomacy panel | always there; hidden while the war room is open | `chat.jsx:5866` Toolbar | a game is open; not in a one-person game (his phone has the conversations) | **DEAD** in his kind of game |
| The game screen (what is always up) › The bar, bottom left | Actions | toggles Actions | always there; hidden while the war room is open | `chat.jsx:5869` Toolbar | a game is open | – |
| The game screen (what is always up) › The bar, bottom left | Phone (its badge: what is new) | toggles the Phone | always there; hidden while the war room is open | `chat.jsx:5874` Toolbar | a game is open; one-person game | – |
| The game screen (what is always up) › The bar, bottom left | Rostra | toggles Rostra | always there; hidden while the war room is open | `chat.jsx:5875` Toolbar | a game is open; a game of countries, social media on | – |
| The game screen (what is always up) › The bar, bottom left | Laws | toggles Laws | always there; hidden while the war room is open | `chat.jsx:5877` Toolbar | a game is open; a game of countries; desktop only | **DEAD** in his kind of game (Power has them) |
| The game screen (what is always up) › The bar, bottom left | Government | toggles Government | always there; hidden while the war room is open | `chat.jsx:5879` Toolbar | a game is open; a game of countries with an institution; desktop only | **DEAD** in his kind of game (Power › The country has it) |
| The game screen (what is always up) › The bar, bottom left | Power | toggles Power | always there; hidden while the war room is open | `chat.jsx:5881` Toolbar | a game is open; one-person game; desktop only | **TWO PLACES** the map's Power button |
| The game screen (what is always up) › The bar, bottom left | Household | toggles Household | always there; hidden while the war room is open | `chat.jsx:5884` Toolbar | a game is open; desktop only | **NOT ON PHONE** no button on a phone |
| The game screen (what is always up) › The bar, bottom left | Character | toggles Character | always there; hidden while the war room is open | `chat.jsx:5886` Toolbar | a game is open; desktop; on a phone it is the phone's Character app | – |
| The game screen (what is always up) › The bar, bottom left | Inner Circle | toggles Inner Circle | always there; hidden while the war room is open | `chat.jsx:5890` Toolbar | a game is open; desktop only | **NOT ON PHONE** no button on a phone |
| The game screen (what is always up) › The bar, bottom left | Week Planner | toggles the Week Planner | always there; hidden while the war room is open | `chat.jsx:5894` Toolbar | a game is open; desktop only | **NOT ON PHONE** |
| The game screen (what is always up) › The bar, bottom left | Science | toggles Science | always there; hidden while the war room is open | `chat.jsx:5896` Toolbar | a game is open; desktop only | **NOT ON PHONE** |
| The game screen (what is always up) › The bar, bottom left | Notifications (bell) | toggles the notification centre | always there; hidden while the war room is open | `chat.jsx:5899` Toolbar | a game is open; a game of countries | **DEAD** in his kind of game |

### The game screen (what is always up) › The date, top right

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| The game screen (what is always up) › The date, top right | « Events | togglePanel("history") | always there | `time.jsx:4391` DateWidget | a game is open | – |
| The game screen (what is always up) › The date, top right | His name and the date | game.country, gameDate; a phone or a game with no flag button: pressing it opens Character › Overview (or the country drawer) | always there | `time.jsx:4419` DateWidget | a game is open; pressing: one-person game or a phone | **CAN'T BE FOUND** nothing says it can be pressed<br>**TWO PLACES** Character has its own button |
| The game screen (what is always up) › The date, top right | » Timeline | togglePanel("skip"); shows a ring while a skip runs | always there | `time.jsx:4456` DateWidget | a game is open | – |

### The game screen (what is always up) › Corners

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| The game screen (what is always up) › Corners | ☰ Open game menu | opens Settings (the game's); in a shared game a list: Game menu, Players | always there | `main.jsx:1055` Main | a game is open; always | – |
| The game screen (what is always up) › Corners | Advisor | toggles the Advisor drawer | always there | `main.jsx:245` Main | a game is open; always | – |
| The game screen (what is always up) › Corners | The flag | toggles the country drawer | always there | `other.jsx:163` | a game is open; a game of countries, or no flat map | **DEAD** in his kind of game (`!powered`) |
| The game screen (what is always up) › Corners | War room (red disc) | toggles the war room | always there | `main.jsx:298` Main | a game is open; his country's troops are on a battlefield, fronts on | **DEAD** in his kind of game with wars that play out by themselves, unless his country has a battlefield |
| The game screen (what is always up) › Corners | Search place: type, suggestions ("In world"), Go | flies the map to a town, region or country | always there | `search.jsx:448` | a game is open; always | **TWO PLACES** phone › Maps for his own places |
| The game screen (what is always up) › Corners | ⌂ Exit Game, and beside it the game, who he plays and the date (on a phone ⌂ alone, under ☰) | leaves to the main menu | always there | `libraryBar.jsx:-` | a game is open; always | **TWO PLACES** ☰ › Game Management goes there too |

### The game screen (what is always up) › The map switch, bottom right

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| The game screen (what is always up) › The map switch, bottom right | Political, World (sea and ground), Diplomatic | map setting mapMode, kept for each game | always there | `MapModeSelector.jsx:228` MapModeSelector | a game is open; Diplomatic only without the flat map | – |
| The game screen (what is always up) › The map switch, bottom right | Find me | flies to where he is | always there | `MapModeSelector.jsx:146` MapModeSelector | a game is open; World map, his place known | – |
| The game screen (what is always up) › The map switch, bottom right | Moon, Mars | setMapBody: leaves the flat map | always there | `MapModeSelector.jsx:288` MapModeSelector | a game is open; on a phone only once World is on: beside the Political map there is no room for them | – |
| The game screen (what is always up) › The map switch, bottom right | Living Atlas: one switch, real ground, sea and streets on or off | a map setting on the device; from the Political map it goes to World | always there | `../Map/atlas/host/AtlasControl.jsx:40` | a game is open; always | – |
| The game screen (what is always up) › The map switch, bottom right | Show the legend | diplomatic legend | always there | `MapModeSelector.jsx:321` MapModeSelector | a game is open; Diplomatic map | **DEAD** in his kind of game |

### The game screen (what is always up) › Notices

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| The game screen (what is always up) › Notices | Loading screen | game's name, scenario, cover | by themselves | `main.jsx:1000` Main | when they apply; a game opening | – |
| The game screen (what is always up) › Notices | "No AI is set up": Configure, Not now | opens Settings › AI | by themselves | `main.jsx:1013` Main | when they apply; nothing to call the AI with | – |
| The game screen (what is always up) › Notices | How was that? (rating of what the AI wrote) | telemetry | by themselves | `generationRatingToast.jsx:-` | when they apply; now and then | – |
| The game screen (what is always up) › Notices | Another AI answered | the fallback list | by themselves | `fallbackSwitchNotice.jsx:-` | when they apply; the first one failed | – |
| The game screen (what is always up) › Notices | Your Agent is waiting: Open the folder, Use API key | agentClient | by themselves | `agentWaitingNotice.jsx:-` | when they apply; an Agent is asked | – |
| The game screen (what is always up) › Notices | The request was too long for the model | prompt limits | by themselves | `promptLimitNotice.jsx:-` | when they apply; it was | – |
| The game screen (what is always up) › Notices | Borders drawn from a simpler file | the map's files | by themselves | `bordersFallbackNotice.jsx:-` | when they apply; they failed to load | – |
| The game screen (what is always up) › Notices | WebGL not available: Reload | the browser | by themselves | `main.jsx:175` Main | when they apply; the map can't be drawn | – |
| The game screen (what is always up) › Notices | The update notice, its pages, Close | notes.js; seen is kept on the device | by themselves | `updates/UpdateNotice.jsx:-` | when they apply; after an update | **TWO PLACES** the main menu's logo opens the history of them |

## The map

Two maps: the flat Political map (PoliticalMap/, his kind of game opens on it) and the World globe (Map/). A phone puts the flat map's card at the bottom.


### The map › Political map, top left

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| The map › Political map, top left | "Click a country" / "Now click a province" (Tap on a phone) | clicking opens the card | the map switch › Political | `PoliticalMap.jsx:252` PoliticalMap | one-person game with the flat map; nothing picked | – |
| The map › Political map, top left | Colour the map by: Plain, and a button for each layer (how people feel, votes, those who follow him…) | mapLayers(world); kept for each game | the map switch › Political | `PoliticalMap.jsx:254` PoliticalMap | one-person game with the flat map; the whole world, or a country with provinces | – |
| The map › Political map, top left | Key | the layer's colours; Warzone, Damaged | the map switch › Political | `PoliticalMap.jsx:256` PoliticalMap | one-person game with the flat map; a layer or a war | – |
| The map › Political map, top left | Watch : … (a war) | plays it on the map | the map switch › Political | `PoliticalMap.jsx:259` PoliticalMap | one-person game with the flat map; a war since the last look | – |
| The map › Political map, top left | Watch the count : … | plays a vote's night | the map switch › Political | `PoliticalMap.jsx:260` PoliticalMap | one-person game with the flat map; a vote just counted | – |
| The map › Political map, top left | +, −, Whole world | zoom; goHome | the map switch › Political | `PoliticalMap.jsx:264` PoliticalMap | one-person game with the flat map | – |
| The map › Political map, top left | Power | openPower() | the map switch › Political | `PoliticalMap.jsx:267` PoliticalMap | one-person game with the flat map; phone only, and only on the Political map: on World, the Moon and Mars a phone has no Power button | **TWO PLACES** the bar's Power on a desktop |
| The map › Political map, top left | Look back | the last thing watched | the map switch › Political | `PoliticalMap.jsx:268` PoliticalMap | one-person game with the flat map; any | – |

### The map › Playing a war or a count

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| The map › Playing a war or a count | Pause / Play / Again, the day slider, To the end, ✕, the count so far | wars[].line, votes[].night | Watch …; the war's box › Watch the war; Events › "Watch it on the map" | `Player.jsx:22` Player | while it plays | – |

### The map › A country's or province's card

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| The map › A country's or province's card | ✕ | back to the world, or closes the province | clicking the map; "Or pick a province" | `PlaceCard.jsx:42` PlaceCard | one-person game with the flat map | – |
| The map › A country's or province's card | Held by, At war and how much is held, warzones, damage, rebuilding | regionOwnershipOverrides, wars, regions.damage | clicking the map; "Or pick a province" | `PlaceCard.jsx:47` PlaceCard | one-person game with the flat map; any | – |
| The map › A country's or province's card | The country's or province's figures (a row opens to what it is made of) | countrySums, regions | clicking the map; "Or pick a province" | `PlaceCard.jsx:54` PlaceCard | one-person game with the flat map | **TWO PLACES** Power › The country |
| The map › A country's or province's card | Crises | countrySums crises | clicking the map; "Or pick a province" | `PlaceCard.jsx:55` PlaceCard | one-person game with the flat map; any | **TWO PLACES** Power › The country |
| The map › A country's or province's card | Yours here: robots, properties, businesses, people, movement, followers; › opens each | hisPlaces(world); openHis → Character tab, Inner Circle, Power, Household | clicking the map; "Or pick a province" | `PlaceCard.jsx:58` PlaceCard | one-person game with the flat map; a province | **NOT ON PHONE** › on his family (household) opens nothing on a phone |
| The map › A country's or province's card | Only you see this | what he knows that nobody else does | clicking the map; "Or pick a province" | `PlaceCard.jsx:62` PlaceCard | one-person game with the flat map; any | – |
| The map › A country's or province's card | What happened here | regions[].log | clicking the map; "Or pick a province" | `PlaceCard.jsx:63` PlaceCard | one-person game with the flat map; any | – |
| The map › A country's or province's card | Or pick a province | the same as clicking | clicking the map; "Or pick a province" | `PlaceCard.jsx:65` PlaceCard | one-person game with the flat map; a country with provinces | – |
| The map › A country's or province's card | All of … | back to the country | clicking the map; "Or pick a province" | `PlaceCard.jsx:69` PlaceCard | one-person game with the flat map; a province | – |
| The map › A country's or province's card | The war's box: day, places held, whose armies, what he sent, Watch the war | wars | clicking the map; "Or pick a province" | `WarBox.jsx:12` | one-person game with the flat map; at war | **TWO PLACES** Power › Wars |
| The map › A country's or province's card | Spend money here → what on, how much | regions, the country's sums; withSpending | clicking the map; "Or pick a province" | `SpendHere.jsx:27` | one-person game with the flat map; a province of a country he leads | – |
| The map › A country's or province's card | Send robots here → which | character.builds | clicking the map; "Or pick a province" | `RobotsHere.jsx:29` | one-person game with the flat map; a province, robots free | **TWO PLACES** Character › Robots › Give it a job |
| The map › A country's or province's card | Stand here | openPower(standing, stand: place) | clicking the map; "Or pick a province" | `PoliticalMap.jsx:276` | one-person game with the flat map; a province of a country that votes | – |
| The map › A country's or province's card | Power | openPower(this country) | clicking the map; "Or pick a province" | `PoliticalMap.jsx:277` | one-person game with the flat map; a country | – |
| The map › A country's or province's card | Make a law | openPower(votes) | clicking the map; "Or pick a province" | `PoliticalMap.jsx:278` | one-person game with the flat map; a country he leads | **TWO PLACES** Power › Votes and laws |

### The map › World globe: his things

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| The map › World globe: his things | Him | opens Character | the map switch › World | `../Map/LifeLayers.jsx:147` LifeLayers | one-person game | **TWO PLACES** Political map's card |
| The map › World globe: his things | His people | opens the Inner Circle (its list, on nobody): on a phone held upright, the only way straight to the list | the map switch › World | `../Map/LifeLayers.jsx:147` LifeLayers | one-person game; their place is known | **TWO PLACES** Political map's card opens that person's page |
| The map › World globe: his things | His homes, businesses, robots | opens Character (on no tab) | the map switch › World | `../Map/LifeLayers.jsx:147` LifeLayers | one-person game; placed | **TWO PLACES** Political map's card opens the right tab |

## Timeline (skip time)


### Timeline (skip time) › Timeline

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Timeline (skip time) › Timeline | A skip finished in another campaign: Apply the time skip, Discard | the parked turn | The date › »; Settings › none | `time.jsx:1761` TimelineSkipPanel | always; one waits | – |
| Timeline (skip time) › Timeline | A skip that went wrong: what wasn't carried out, Retry, Continue without them, Retry the whole skip, Keep it and move on, Discard the turn | the held turn | The date › »; Settings › none | `time.jsx:1821` TimelineSkipPanel | always; one is held | – |
| Timeline (skip time) › Timeline | "No model in your Fallback list can answer… Fix it in Settings › AI" | no skip runs without an AI | The date › »; Settings › none | `time.jsx:1821` TimelineSkipPanel | always; no AI set up | – |
| Timeline (skip time) › Timeline | Votes and wars to come | voteCards(world) | The date › »; Settings › none | `time.jsx:1834` TimelineSkipPanel | always; any near | **TWO PLACES** Power › Votes and laws |
| Timeline (skip time) › Timeline | A scene is in progress: Return to the scene | activeInteractive | The date › »; Settings › none | `time.jsx:1843` TimelineSkipPanel | always; one is | – |
| Timeline (skip time) › Timeline | An interactive event is on offer: Play it out | interactiveOffer | The date › »; Settings › none | `time.jsx:1859` TimelineSkipPanel | always; one is | **TWO PLACES** Events, on that event's card |
| Timeline (skip time) › Timeline | ↩ Undo last turn, how many can be undone | restore points | The date › »; Settings › none | `time.jsx:1873` TimelineSkipPanel | always; any | **TWO PLACES** Events › Rollback turn |
| Timeline (skip time) › Timeline | You have a plan first: Stop on that day / Stay and play it, Skip past it, I've had it | schedule.plans | The date › »; Settings › none | `time.jsx:1933` TimelineSkipPanel | always; a plan inside the skip | – |
| Timeline (skip time) › Timeline | Skip to your next plan | schedule.plans | The date › »; Settings › none | `time.jsx:1943` TimelineSkipPanel | always; any | – |
| Timeline (skip time) › Timeline | The lengths: 6 hours, 1 day, 3 days, 1 week, 1 month, 3 months, 6 months, 1 year, each with the date it lands on | runJump(days) | The date › »; Settings › none | `time.jsx:1967` TimelineSkipPanel | always; a stopping vote shortens them | – |
| Timeline (skip time) › Timeline | Auto-jump | runJump(365, auto) | The date › »; Settings › none | `time.jsx:1975` TimelineSkipPanel | always | – |
| Timeline (skip time) › Timeline | Custom: a number, hours/days/weeks/months/years, Go, "Lands on" | runJump | The date › »; Settings › none | `time.jsx:2013` TimelineSkipPanel | always | – |
| Timeline (skip time) › Timeline | AI requests used today | counted on the device | The date › »; Settings › none | `time.jsx:2084` TimelineSkipPanel | always | **TWO PLACES** Settings › AI requests |
| Timeline (skip time) › Timeline | Simulating…, Cancel, Open the Agent folder, Use API key | the running skip | The date › »; Settings › none | `time.jsx:2093` TimelineSkipPanel | always; while it runs | **TWO PLACES** Events shows the same |
| Timeline (skip time) › Timeline | Turns could be faster: Yes, No thanks | the AI's settings | The date › »; Settings › none | `time.jsx:2104` TimelineSkipPanel | always; a slow method | – |
| Timeline (skip time) › Timeline | The story is ahead of the date: Catch up | sends oh:catch-up | The date › »; Settings › none | `catchUp.jsx:10` | always; a scene ran past the date | **TWO PLACES** Week Planner, under the Advisor |

## Events


### Events › The latest turn

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Events › The latest turn | ‹ Round … › | older and newer turns | The date › «; opens by itself after a skip; Settings › Events; an interactive event › Back to the timeline | `time.jsx:2193` TimelineHistoryPanel | always; more than one kept | – |
| Events › The latest turn | Standard, Expanded, Compact | how cards read, kept on the device | The date › «; opens by itself after a skip; Settings › Events; an interactive event › Back to the timeline | `time.jsx:2458` TimelineHistoryPanel | always | – |
| Events › The latest turn | Browse earlier events | → Earlier events | The date › «; opens by itself after a skip; Settings › Events; an interactive event › Back to the timeline | `time.jsx:2463` TimelineHistoryPanel | always; any | – |
| Events › The latest turn | Your week: folds | schedule.recaps | The date › «; opens by itself after a skip; Settings › Events; an interactive event › Back to the timeline | `YourWeek.jsx:88` | always; one-person game, after a skip | – |
| Events › The latest turn | Waiting for you: each opens its Character tab (deals, investors, press, ventures) | openCharacterTab | The date › «; opens by itself after a skip; Settings › Events; an interactive event › Back to the timeline | `YourWeek.jsx:44` | always; any | **TWO PLACES** those tabs |
| Events › The latest turn | Your businesses, Your companies, What came of it | the recap | The date › «; opens by itself after a skip; Settings › Events; an interactive event › Back to the timeline | `YourWeek.jsx:55` | always; any | **TWO PLACES** Character › Ventures, Corporation, Press |
| Events › The latest turn | Where you were, Your plans, You, Your routines, Money, People, Nights | the recap | The date › «; opens by itself after a skip; Settings › Events; an interactive event › Back to the timeline | `YourWeek.jsx:125` | always; any | **TWO PLACES** Schedule, Week Planner, Wealth, Household › Log |
| Events › The latest turn | Event cards: the choices, Remind me, Dismiss | world.nativeEvents | The date › «; opens by itself after a skip; Settings › Events; an interactive event › Back to the timeline | `nativeEvents/NativeEventsHost.jsx:-` | always; "Event cards" on | **TWO PLACES** Character › Schedule reminders |
| Events › The latest turn | "This turn could not be saved as a restore point…" | – | The date › «; opens by itself after a skip; Settings › Events; an interactive event › Back to the timeline | `time.jsx:2492` TimelineHistoryPanel | always; it couldn't | – |
| Events › The latest turn | Report this turn | saves the log as a file | The date › «; opens by itself after a skip; Settings › Events; an interactive event › Back to the timeline | `time.jsx:2512` TimelineHistoryPanel | always; a turn the engine had to fill in | – |
| Events › The latest turn | ↩ Rollback turn / Undo scene completion | restore points | The date › «; opens by itself after a skip; Settings › Events; an interactive event › Back to the timeline | `time.jsx:2544` TimelineHistoryPanel | always; any | **TWO PLACES** Timeline › Undo last turn |
| Events › The latest turn | Search events, All events and a chip for each category | the list only | The date › «; opens by itself after a skip; Settings › Events; an interactive event › Back to the timeline | `time.jsx:2580` TimelineHistoryPanel | always; enough events | – |
| Events › The latest turn | Each event's card: date, whose it is, links to places, Watch it on the map, map changes, documents, quotes | events | The date › «; opens by itself after a skip; Settings › Events; an interactive event › Back to the timeline | `time.jsx:2614` TimelineHistoryPanel | always | **TWO PLACES** phone › News (public ones) |
| Events › The latest turn | A place's name | flies the map there | The date › «; opens by itself after a skip; Settings › Events; an interactive event › Back to the timeline | `time.jsx:744` TimelineHistoryPanel | always; it has one | – |
| Events › The latest turn | Interactive event: Play it out, Let it pass | interactiveOffer | The date › «; opens by itself after a skip; Settings › Events; an interactive event › Back to the timeline | `time.jsx:1020` TimelineHistoryPanel | always; one is on offer | **TWO PLACES** Timeline |
| Events › The latest turn | Next event, Skip to end | revealed one by one | The date › «; opens by itself after a skip; Settings › Events; an interactive event › Back to the timeline | `time.jsx:2651` TimelineHistoryPanel | always; not all shown | – |
| Events › The latest turn | ✋ Intervene here → Stop here, Keep going | ends the round at this event | The date › «; opens by itself after a skip; Settings › Events; an interactive event › Back to the timeline | `time.jsx:2726` TimelineHistoryPanel | always; while events are being revealed | – |
| Events › The latest turn | … events kept off the timeline | record.filedEvents | The date › «; opens by itself after a skip; Settings › Events; an interactive event › Back to the timeline | `time.jsx:844` TimelineHistoryPanel | always; any | – |
| Events › The latest turn | What changed: a line each for money, people, country, wars, votes | changedLines(world) | The date › «; opens by itself after a skip; Settings › Events; an interactive event › Back to the timeline | `whatChanged.jsx:9` | always; any | – |
| Events › The latest turn | See how the country is doing | openCharacterTab("country") → Power › The country | The date › «; opens by itself after a skip; Settings › Events; an interactive event › Back to the timeline | `whatChanged.jsx:16` | always; the country moved | – |
| Events › The latest turn | What the engine changed: … notes | the turn's receipt | The date › «; opens by itself after a skip; Settings › Events; an interactive event › Back to the timeline | `time.jsx:1044` TimelineHistoryPanel | always; any | – |

### Events › Earlier events

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Events › Earlier events | Search, category, Newer, Older, Jump to event, the cards | events (all kept) | Events › Browse earlier events | `time.jsx:2266` OlderEventsBrowser | always | – |

## Actions and Projects

A panel at the bottom left with two tabs; its height can be dragged. On a phone it is over the bar, full width.


### Actions and Projects › Actions

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Actions and Projects › Actions | Drag the top edge (double-click: back to usual) | height kept on the device | Bar: Actions. Links: Advisor's reply › Open Actions | `actions.jsx:981` ActionsPanel | always | – |
| Actions and Projects › Actions | Actions, Projects (how many) | the two tabs | Bar: Actions. Links: Advisor's reply › Open Actions | `actions.jsx:1468` ActionsPanel | always | – |
| Actions and Projects › Actions | ✕ Close | closes | Bar: Actions. Links: Advisor's reply › Open Actions | `actions.jsx:1486` ActionsPanel | always | – |
| Actions and Projects › Actions | 🎯 Set a standing goal; the goal, Edit, Clear goal, Save | world.playerGoals; its hint is written for a government ("What is your government steering toward?") | Bar: Actions. Links: Advisor's reply › Open Actions | `actions.jsx:820` ActionsPanel | always | – |
| Actions and Projects › Actions | Assess progress, how far it has come, Assess again | playerGoals[].progress (an AI request) | Bar: Actions. Links: Advisor's reply › Open Actions | `actions.jsx:619` ActionsPanel | always; a goal | – |
| Actions and Projects › Actions | Brainstorm | opens the Advisor with words ready | Bar: Actions. Links: Advisor's reply › Open Actions | `actions.jsx:1531` ActionsPanel | always | – |
| Actions and Projects › Actions | Suggestions: ask for them, each: + queue it | world.actionSuggestions (an AI request) | Bar: Actions. Links: Advisor's reply › Open Actions | `actions.jsx:1566` ActionsPanel | always | – |
| Actions and Projects › Actions | Each queued Action: Edit, ✕ Delete, Expand; Overdue, It happened | actions.json | Bar: Actions. Links: Advisor's reply › Open Actions | `actions.jsx:396` ActionsPanel | always | – |
| Actions and Projects › Actions | It happened | the Action is told as done | Bar: Actions. Links: Advisor's reply › Open Actions | `actions.jsx:1716` ActionsPanel | always | – |
| Actions and Projects › Actions | The box, Improve action text / Stop, Submit | actions.json (Improve is an AI request) | Bar: Actions. Links: Advisor's reply › Open Actions | `actions.jsx:1724` ActionsPanel | always | **TWO PLACES** the Advisor's cards queue Actions too |

### Actions and Projects › Projects

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Actions and Projects › Projects | ＋ New project → name, what is it for, budget, visibility, Plan it → Start, Edit, Discard | world.projects (planning is an AI request) | Actions › Projects. Links: Advisor's reply › Open Projects; oh:open-government-finances | `projects.jsx:1826` ProjectsBoard | always | – |
| Actions and Projects › Projects | The latest benefit | projects[].benefits | Actions › Projects. Links: Advisor's reply › Open Projects; oh:open-government-finances | `projects.jsx:1828` ProjectsBoard | always; any | – |
| Actions and Projects › Projects | Government Finances → its page | nationalTreasury, projectFinance: in his game that is a treasury in his own name, "Not assessed", in 2026 dollars | Actions › Projects. Links: Advisor's reply › Open Projects; oh:open-government-finances | `projects.jsx:1831` ProjectsBoard | always; a game with money | – |
| Actions and Projects › Projects | The budget and what is committed | countryStats, projects | Actions › Projects. Links: Advisor's reply › Open Projects; oh:open-government-finances | `projects.jsx:1864` ProjectsBoard | always; a game with money | – |
| Actions and Projects › Projects | Search, sort, Running / Closed, Tags | the list only | Actions › Projects. Links: Advisor's reply › Open Projects; oh:open-government-finances | `projects.jsx:1881` ProjectsBoard | always; any project | – |
| Actions and Projects › Projects | Archive closed projects, Archived projects, Restore | projectRecoveryArchive | Actions › Projects. Links: Advisor's reply › Open Projects; oh:open-government-finances | `projects.jsx:1919` ProjectsBoard | always; any | – |
| Actions and Projects › Projects | Each project: progress, cost, benefits, milestones; Ask advisor / What do we know?, Our options, Show on map, Activity, budget, Plan it, Funding, visibility, Abandon | world.projects | Actions › Projects. Links: Advisor's reply › Open Projects; oh:open-government-finances | `projects.jsx:540` ProjectsBoard | always | – |
| Actions and Projects › Projects | Projects abroad | the same, others' | Actions › Projects. Links: Advisor's reply › Open Projects; oh:open-government-finances | `projects.jsx:1981` ProjectsBoard | always; any known | – |

### Actions and Projects › Government Finances

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Actions and Projects › Government Finances | Back to projects, Refresh record; Overview, Agreements, History | the view | Projects › Government Finances; oh:open-government-finances | `projectFinance.jsx:512` ProjectFinancePanel | not a shared game; a game with money | – |
| Actions and Projects › Government Finances | Treasury, revenue, spending, debt; borrow on the market, record a loan; Ask the Advisor | nationalTreasury; nationalTreasuryView | Projects › Government Finances; oh:open-government-finances | `projectFinance.jsx:541` ProjectFinancePanel | not a shared game; a game with money | – |
| Actions and Projects › Government Finances | Each agreement: earmark, release, return, spend, draw, repay | projectFinance.facilities | Projects › Government Finances; oh:open-government-finances | `projectFinance.jsx:608` ProjectFinancePanel | not a shared game; a game with money; any | – |
| Actions and Projects › Government Finances | Pay for a project, View project, Source event, Show more | projectFinance, projects | Projects › Government Finances; oh:open-government-finances | `projectFinance.jsx:668` ProjectFinancePanel | not a shared game; a game with money | – |

## Advisor

A drawer on the right whose edge can be dragged; the whole screen on a phone. The "ask" buttons elsewhere open it with words ready in the box (askAdvisor).


### Advisor › The chat

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Advisor › The chat | Drag the edge | width kept on the device | The Advisor button. Any "ask" button on another screen; phone › a contact's chat; an identity's "His chat"; Actions › Brainstorm; a quick command | `advisor.jsx:2810` AdvisorPanel | always; desktop | – |
| Advisor › The chat | Clear → Clear? | empties this conversation | The Advisor button. Any "ask" button on another screen; phone › a contact's chat; an identity's "His chat"; Actions › Brainstorm; a quick command | `advisor.jsx:2841` AdvisorPanel | always | – |
| Advisor › The chat | ✕ Close | closes | The Advisor button. Any "ask" button on another screen; phone › a contact's chat; an identity's "His chat"; Actions › Brainstorm; a quick command | `advisor.jsx:2867` AdvisorPanel | always | – |
| Advisor › The chat | The start form: his name, presets, boxes; Edit the form, Later, Send to the Advisor | world.startForm | The Advisor button. Any "ask" button on another screen; phone › a contact's chat; an identity's "His chat"; Actions › Brainstorm; a quick command | `advisor.jsx:2939` AdvisorPanel | always; a new game, until it is sent | – |
| Advisor › The chat | The starting records could not be…: Restore the ticked ones | missingKit(world) | The Advisor button. Any "ask" button on another screen; phone › a contact's chat; an identity's "His chat"; Actions › Brainstorm; a quick command | `advisor.jsx:2925` AdvisorPanel | always; some are missing | – |
| Advisor › The chat | "As …": Be yourself | character.wearing | The Advisor button. Any "ask" button on another screen; phone › a contact's chat; an identity's "His chat"; Actions › Brainstorm; a quick command | `advisor.jsx:2986` AdvisorPanel | always; while he is an identity | **TWO PLACES** Character › Identities |
| Advisor › The chat | The story is ahead of the date: Catch up | oh:catch-up | The Advisor button. Any "ask" button on another screen; phone › a contact's chat; an identity's "His chat"; Actions › Brainstorm; a quick command | `advisor.jsx:2988` AdvisorPanel | always; it is | **TWO PLACES** Timeline, Week Planner |
| Advisor › The chat | Show earlier messages | advisor.json | The Advisor button. Any "ask" button on another screen; phone › a contact's chat; an identity's "His chat"; Actions › Brainstorm; a quick command | `advisor.jsx:1094` AdvisorPanel | always; many | – |
| Advisor › The chat | Each message; a chart, a paper on your desk (Read it) | advisor.json, world.reports | The Advisor button. Any "ask" button on another screen; phone › a contact's chat; an identity's "His chat"; Actions › Brainstorm; a quick command | `advisor.jsx:900` AdvisorPanel | always | – |
| Advisor › The chat | An Action he could queue: Discuss, Put it on my Actions / Proceed, Cancel, Undo | actions.json | The Advisor button. Any "ask" button on another screen; phone › a contact's chat; an identity's "His chat"; Actions › Brainstorm; a quick command | `advisor.jsx:360` AdvisorPanel | always; the reply has one | **TWO PLACES** Actions |
| Advisor › The chat | What it changed in Projects or Actions: Open Projects, Open Actions; Retry missing entries | projects, actions | The Advisor button. Any "ask" button on another screen; phone › a contact's chat; an identity's "His chat"; Actions › Brainstorm; a quick command | `advisor.jsx:228` AdvisorPanel | always; it did | – |
| Advisor › The chat | A letter it wrote: Text … / Draft to … | openTextsWith, or Diplomacy | The Advisor button. Any "ask" button on another screen; phone › a contact's chat; an identity's "His chat"; Actions › Brainstorm; a quick command | `advisor.jsx:492` AdvisorPanel | always; the reply has one | **TWO PLACES** phone |
| Advisor › The chat | 📍 Place … here | puts troops on the map | The Advisor button. Any "ask" button on another screen; phone › a contact's chat; an identity's "His chat"; Actions › Brainstorm; a quick command | `advisor.jsx:535` AdvisorPanel | always; a unit to place | – |
| Advisor › The chat | 🏛️ An institution's action | world.institutions | The Advisor button. Any "ask" button on another screen; phone › a contact's chat; an identity's "His chat"; Actions › Brainstorm; a quick command | `advisor.jsx:589` AdvisorPanel | always; the reply has one | – |
| Advisor › The chat | Saved to your records: … +more, Undo; Check this message for records; New in this message: + name | world.recordChanges | The Advisor button. Any "ask" button on another screen; phone › a contact's chat; an identity's "His chat"; Actions › Brainstorm; a quick command | `recordChanges.jsx:287` | always; the reply filed something | **TWO PLACES** the Changes lists |
| Advisor › The chat | Play it on the scene screen / No, carry on here | askForScene | The Advisor button. Any "ask" button on another screen; phone › a contact's chat; an identity's "His chat"; Actions › Brainstorm; a quick command | `advisor.jsx:3030` AdvisorPanel | always; he typed the start of a scene | – |
| Advisor › The chat | Event cards | world.nativeEvents | The Advisor button. Any "ask" button on another screen; phone › a contact's chat; an identity's "His chat"; Actions › Brainstorm; a quick command | `advisor.jsx:3036` AdvisorPanel | always; on | **TWO PLACES** Events |
| Advisor › The chat | The scenario's quick commands (Use a power, Rewind, Menu on, Menu off, End scene, Discover, New identity, Become…, Be myself, Explore paths) | puts the words in the box | The Advisor button. Any "ask" button on another screen; phone › a contact's chat; an identity's "His chat"; Actions › Brainstorm; a quick command | `advisor.jsx:3045` AdvisorPanel | always; world.quickCommands.advisor | – |
| Advisor › The chat | Go back to a moment | rewind.js moments | The Advisor button. Any "ask" button on another screen; phone › a contact's chat; an identity's "His chat"; Actions › Brainstorm; a quick command | `advisor.jsx:3105` AdvisorPanel | always; a power that turns time back, a moment kept today | – |
| Advisor › The chat | Start a scene, Return to the scene (at the top) | scene start; world.scene | The Advisor button. Any "ask" button on another screen; phone › a contact's chat; an identity's "His chat"; Actions › Brainstorm; a quick command | `advisor.jsx:3106` AdvisorPanel | always; the bedroom is kept | – |
| Advisor › The chat | Request: Chat, Action, Project, Public statement, Diplomatic draft | what the message asks for | The Advisor button. Any "ask" button on another screen; phone › a contact's chat; an identity's "His chat"; Actions › Brainstorm; a quick command | `advisor.jsx:3038` AdvisorPanel | always; canUseTypedModes | – |
| Advisor › The chat | The box, the microphone, Send | an AI request; speech on the device | The Advisor button. Any "ask" button on another screen; phone › a contact's chat; an identity's "His chat"; Actions › Brainstorm; a quick command | `advisor.jsx:3060` AdvisorPanel | always | – |

### Advisor › Who he is talking to

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Advisor › Who he is talking to | The list: the chief, groups, contacts, his identities' chats, cults' channels | advisor threads | The Advisor › the name at the top | `AdvisorRecipients.jsx:169` AdvisorRecipients | always | **TWO PLACES** phone › Messages |
| Advisor › Who he is talking to | + Group, + Contact: name, title, type, a link to somebody in politics, personality, Save recipient | advisor contacts | The Advisor › the name at the top | `AdvisorRecipients.jsx:174` AdvisorRecipients | always | **TWO PLACES** phone › New group |
| Advisor › Who he is talking to | Edit, Retire / Restore, drag to order, Show retired | the same | The Advisor › the name at the top | `AdvisorRecipients.jsx:190` AdvisorRecipients | always | – |

### Advisor › Scene start and scene screen

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Advisor › Scene start and scene screen | (Claude B's: one row.) Who, where, the beats, the bars, his moves, powers, End scene, Cancel, Take that back, Back to chat | world.scene, sceneDrive, household | "Start a scene" on many screens; the Advisor | `scene.jsx` SceneScreen | the bedroom is kept | – |

## Rostra

The social network. In a one-person game it is an app on his phone; otherwise its own panel on the bar.


### Rostra › Home

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Rostra › Home | Write a post: words, quote, photo, story, poll, about a venture, which account, Post | world.socialFeed, rostra | Phone › Rostra; Bar: Rostra (a game of countries); a globe card › Check in Rostra | `social.jsx:749` SocialPanel | the social media feature | – |
| Rostra › Home | For you, Following | rostra.follows | Phone › Rostra; Bar: Rostra (a game of countries); a globe card › Check in Rostra | `social.jsx:1024` SocialPanel | the social media feature | – |
| Rostra › Home | Stories: + Add story, open one, reply | socialFeed (stories) | Phone › Rostra; Bar: Rostra (a game of countries); a globe card › Check in Rostra | `rostraPages.jsx:56` | the social media feature | – |
| Rostra › Home | How many posts a skip writes: Fewer, Normal, More | kept on the device | Phone › Rostra; Bar: Rostra (a game of countries); a globe card › Check in Rostra | `social.jsx:1040` SocialPanel | the social media feature | – |
| Rostra › Home | Each post: like, reply, repost, quote, open, its author | socialFeed, rostra.marks | Phone › Rostra; Bar: Rostra (a game of countries); a globe card › Check in Rostra | `social.jsx` SocialPanel | the social media feature | – |

### Rostra › Explore

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Rostra › Explore | Search people and posts, what is being talked about, people to follow | socialFeed | Rostra › Explore | `rostraPages.jsx:279` ExplorePage | the same | – |
| Rostra › Explore | Places: a country's or region's people, Load new posts | an AI request | Rostra › Explore | `rostraSearch.jsx:225` | the same | – |

### Rostra › Notifications

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Rostra › Notifications | Likes, replies, follows, quotes | rostra.notes | Rostra › Notifications | `rostraPages.jsx:321` NotificationsPage | the same | **TWO PLACES** phone's lock screen |

### Rostra › Messages

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Rostra › Messages | New message, threads, a thread's box, Send | rostra.threads (an AI request) | Rostra › Messages | `social.jsx:175` MessagesList | the same | **TWO PLACES** phone › Messages shows them |

### Rostra › Profile

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Rostra › Profile | His accounts (himself, companies, identities), a line about each, posts, replies, likes, whom he follows | rostra.accounts | Rostra › Profile | `rostraPages.jsx:193` MyProfile | the same | **TWO PLACES** Character › Corporation, a social manager's settings |

### Rostra › Somebody's page

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Rostra › Somebody's page | Follow, Message, their posts | rostra | any name in Rostra | `rostraPages.jsx:139` ProfileView | the same | **TWO PLACES** Inner Circle, for people he knows |

## Game menu and settings


### Game menu and settings › Game menu

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Game menu and settings › Game menu | The game's name, who he plays, the date; × Close | library, game | ☰ | `settings.jsx:3769` SettingsMenu | always | – |
| Game menu and settings › Game menu | Game › Game Management | openLibraryTab("games") → the main menu | ☰ | `settings.jsx:3672` SettingsMenu | always | – |
| Game menu and settings › Game menu | Game › Campaign Lore | opens Campaign Lore | ☰ | `settings.jsx:3675` SettingsMenu | always; not a shared game | – |
| Game menu and settings › Game menu | Tools › Cheats | opens Cheats | ☰ | `settings.jsx:3717` SettingsMenu | always; not a shared game | – |
| Game menu and settings › Game menu | Tools › Events / Timeline | opens Events | ☰ | `settings.jsx:3720` SettingsMenu | always | **TWO PLACES** the date › « |
| Game menu and settings › Game menu | Tools › Discord, Reddit (its four tabs are Game, Tools, Settings, Help; it opens on Tools) | links | ☰ | `settings.jsx:3725` SettingsMenu | always | – |
| Game menu and settings › Game menu | Tools › AI debug console | opens it | ☰ | `settings.jsx:3725` SettingsMenu | always | **TWO PLACES** main menu, Settings › Advanced |
| Game menu and settings › Game menu | Settings › General, Sound, Map, AI, Advanced | opens the settings at that page | ☰ | `settings.jsx:3683` SettingsMenu | always | – |
| Game menu and settings › Game menu | Help › Wiki, Check for updates, Report a Bug, Privacy, links | links; app update | ☰ | `settings.jsx:3695` SettingsMenu | always | – |

### Game menu and settings › Settings: General and Sound

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Game menu and settings › Settings: General and Sound | UI language, Translate with my AI, AI chat language | device; world.language | ☰ › Settings; main menu › Settings | `settings.jsx:3130` SettingsWorkspace | always | – |
| Game menu and settings › Settings: General and Sound | Windowed / Maximized / Fullscreen, the vault door every time, the player's focus, display currency | device; game settings | ☰ › Settings; main menu › Settings | `settings.jsx:3134` SettingsWorkspace | always | – |
| Game menu and settings › Settings: General and Sound | Interface appearance (themes, colours) | device | ☰ › Settings; main menu › Settings | `settings.jsx:3153` SettingsWorkspace | always | – |
| Game menu and settings › Settings: General and Sound | Reduce motion | device | ☰ › Settings; main menu › Settings | `settings.jsx:3157` SettingsWorkspace | always | – |
| Game menu and settings › Settings: General and Sound | Privacy: Discord presence, count my visits | device | ☰ › Settings; main menu › Settings | `settings.jsx:2894` SettingsWorkspace | always | – |
| Game menu and settings › Settings: General and Sound | Music, volume, Sound effects, downloaded music: Clear | device | ☰ › Settings; main menu › Settings | `settings.jsx:2809` SettingsWorkspace | always | – |

### Game menu and settings › Settings: Map

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Game menu and settings › Settings: Map | Map mode | device, per game | ☰ › Settings › Map | `settings.jsx:3193` SettingsWorkspace | always | **TWO PLACES** the map switch |
| Game menu and settings › Settings: Map | Performance mode, basemap, detailed maps, Browse and download maps… | device; map files | ☰ › Settings › Map | `settings.jsx:3209` SettingsWorkspace | always | – |
| Game menu and settings › Settings: Map | Labels: font, Hide country labels, how far in they show | device | ☰ › Settings › Map | `settings.jsx:3236` SettingsWorkspace | always | – |
| Game menu and settings › Settings: Map | Seasons and weather, Weather effects | device | ☰ › Settings › Map | `settings.jsx:3259` SettingsWorkspace | always | **TWO PLACES** Atlas |
| Game menu and settings › Settings: Map | 3D Globe, 3D Terrain; idle rotation, camera movement during events | device | ☰ › Settings › Map | `settings.jsx:3273` SettingsWorkspace | always | **TWO PLACES** Reduce motion sets the last two |

### Game menu and settings › Settings: AI and Advanced

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Game menu and settings › Settings: AI and Advanced | Models: the list, ↑ ↓, Edit, Reset, ✕, + Add a backup, Fill…, Clear list | device | ☰ › Settings › AI, Advanced; "No AI is set up" › Configure | `settings.jsx:1289` FallbackListSection | always | – |
| Game menu and settings › Settings: AI and Advanced | Connections: name, key, endpoint, Edit, ✕, + New connection | device | ☰ › Settings › AI, Advanced; "No AI is set up" › Configure | `settings.jsx:1382` FallbackListSection | always | – |
| Game menu and settings › Settings: AI and Advanced | Model reasoning | device | ☰ › Settings › AI, Advanced; "No AI is set up" › Configure | `settings.jsx:1476` FallbackListSection | always | – |
| Game menu and settings › Settings: AI and Advanced | AI requests: no limit, today's count, daily limit, Countries write to me between time skips, group chats, lookups, Cancel all | device | ☰ › Settings › AI, Advanced; "No AI is set up" › Configure | `settings.jsx:1575` FallbackListSection | always | **TWO PLACES** Timeline shows the count |
| Game menu and settings › Settings: AI and Advanced | Limit AI generation, long skips in segments, show events as written, stop when my events fail, batch background tasks | device | ☰ › Settings › AI, Advanced; "No AI is set up" › Configure | `settings.jsx:3295` FallbackListSection | always | – |
| Game menu and settings › Settings: AI and Advanced | Per-task models | device | ☰ › Settings › AI, Advanced; "No AI is set up" › Configure | `settings.jsx:3327` FallbackListSection | always | – |
| Game menu and settings › Settings: AI and Advanced | Record AI telemetry, Rate AI generations, the debug console | device | ☰ › Settings › AI, Advanced; "No AI is set up" › Configure | `settings.jsx:3343` FallbackListSection | always | – |
| Game menu and settings › Settings: AI and Advanced | Network: Let other devices connect; Storage: Clear download cache | the server | ☰ › Settings › AI, Advanced; "No AI is set up" › Configure | `settings.jsx:3367` FallbackListSection | always | – |
| Game menu and settings › Settings: AI and Advanced | Diagnostics: Copy log, Save, Save log + game, View, Clear, Keep a log, Detailed | device | ☰ › Settings › AI, Advanced; "No AI is set up" › Configure | `settings.jsx:3376` FallbackListSection | always | – |

## Opened from the menu


### Opened from the menu › Campaign Lore

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Opened from the menu › Campaign Lore | Which history (world, or his own), dates, what to include; Generate preview, Download Markdown, Download JSON, Copy record | events, consolidatedHistory, actions, chats | ☰ › Game › Campaign Lore | `campaignLore.jsx:237` | not a shared game | – |

### Opened from the menu › Cheats

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Opened from the menu › Cheats | GM & History: GM Console, Simulation Reminders, Roll Back Turn, Event Editor, Interactive Event, History Document | world, events, restore points | ☰ › Tools › Cheats | `cheats.jsx:168` CheatsPanel | not a shared game | – |
| Opened from the menu › Cheats | Simulation: Play As Country, Difficulty | game.country, difficulty | ☰ › Tools › Cheats | `cheats.jsx:171` CheatsPanel | not a shared game | – |
| Opened from the menu › Cheats | Countries & Territory: Annex Country, Annex Regions, Country Editor, Add Country, Region Inspector, Groups, Puppet States | polityOverrides, regionOwnershipOverrides, politicalActors | ☰ › Tools › Cheats | `cheats.jsx:173` CheatsPanel | not a shared game | – |
| Opened from the menu › Cheats | Military: Force Manager | world.units | ☰ › Tools › Cheats | `forces.jsx:-` | not a shared game | – |
| Opened from the menu › Cheats | Map: Map Feature Editor, Add Map Feature, Clear Map Features | markers, customCities | ☰ › Tools › Cheats | `cheats.jsx:180` CheatsPanel | not a shared game | – |

### Opened from the menu › AI debug console

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Opened from the menu › AI debug console | Every AI call: its prompt, answer, cost | telemetry on the device | ☰ › Tools; main menu; Settings › Advanced | `debugConsole.jsx` DebugConsole | always | – |

## Interactive event


### Interactive event › The scene

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Interactive event › The scene | The moment, his angle, Play it out, Let it pass | world.interactiveOffer | Timeline › Play it out / Return to the scene; Events › Play it out; Cheats › Interactive Event | `interactive.jsx:345` InteractivePanel | one is on offer or under way; on offer | – |
| Interactive event › The scene | The moves so far, ↶ Take back | world.activeInteractive | Timeline › Play it out / Return to the scene; Events › Play it out; Cheats › Interactive Event | `interactive.jsx:284` InteractivePanel | one is on offer or under way; under way | – |
| Interactive event › The scene | Choices, his own move, Play, End the scene, Set aside | an AI request each | Timeline › Play it out / Return to the scene; Events › Play it out; Cheats › Interactive Event | `interactive.jsx:304` InteractivePanel | one is on offer or under way; under way | – |
| Interactive event › The scene | See it on the timeline; ✕ Leave | opens Events; closes | Timeline › Play it out / Return to the scene; Events › Play it out; Cheats › Interactive Event | `interactive.jsx:269` InteractivePanel | one is on offer or under way | – |

### Interactive event › Read again

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Interactive event › Read again | The scene and his decisions, Source event, Close | events[].interactiveTranscript | An event's card › Explore interactive event | `interactive.jsx:124` InteractiveTranscript | an event that was played out | – |

## Character

His sheet, full screen. Tabs in groups: You · Money · Business · Women · Secrets (and Politics only where there is no Power screen). It opens on Overview, or on the tab a link asked for. On a phone the groups are a row along the top and the pages a strip that slides sideways. Every change goes through `write` → `world.character` and is entered in Changes.


### Character › Frame

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › Frame | Name, age, date of birth, where he lives | game.country, character.born, person.home, schedule.settings.home; a move in unread news waits until he has read it | Bar: Character. Phone: the phone's Character app. Map: a click on him or his things (Map/LifeLayers.jsx). A link that names a tab: `openCharacterTab(tab)` | `characterScreen.jsx:100` CharacterHeader | life game (world.character or the Personal screens feature) | **TWO PLACES** Power's header has his name and country |
| Character › Frame | His number stats (Wives, Children, Public profile…) | person.stats, person.values | Bar: Character. Phone: the phone's Character app. Map: a click on him or his things (Map/LifeLayers.jsx). A link that names a tab: `openCharacterTab(tab)` | `characterScreen.jsx:102` CharacterHeader | life game (world.character or the Personal screens feature); stats with a number and no maximum | – |
| Character › Frame | Fortune, and how it moved this month | person.values.fortune, character.ledger of the last 30 days | Bar: Character. Phone: the phone's Character app. Map: a click on him or his things (Map/LifeLayers.jsx). A link that names a tab: `openCharacterTab(tab)` | `characterScreen.jsx:113` CharacterHeader | life game (world.character or the Personal screens feature) | **TWO PLACES** Overview › Worth, Wealth, phone › Bank |
| Character › Frame | ✕ Close | closes the panel | Bar: Character. Phone: the phone's Character app. Map: a click on him or his things (Map/LifeLayers.jsx). A link that names a tab: `openCharacterTab(tab)` | `characterScreen.jsx:117` CharacterHeader | life game (world.character or the Personal screens feature) | – |
| Character › Frame | Group and page lists (two dropdowns) | openTab | Bar: Character. Phone: the phone's Character app. Map: a click on him or his things (Map/LifeLayers.jsx). A link that names a tab: `openCharacterTab(tab)` | `character.jsx:505` | life game (world.character or the Personal screens feature); only with the Politics group (no Power screen) | **DEAD** in his kind of game: `canBrowsePolitics` needs `!powered`, and a one-person game always has Power |
| Character › Frame | Group buttons and page buttons | openTab(key); each group remembers its last page | Bar: Character. Phone: the phone's Character app. Map: a click on him or his things (Map/LifeLayers.jsx). A link that names a tab: `openCharacterTab(tab)` | `character.jsx:517` | life game (world.character or the Personal screens feature) | – |
| Character › Frame | "In a shared game the host keeps the character sheet." | inSharedGame | Bar: Character. Phone: the phone's Character app. Map: a click on him or his things (Map/LifeLayers.jsx). A link that names a tab: `openCharacterTab(tab)` | `character.jsx:528` | life game (world.character or the Personal screens feature); shared game | – |

### Character › Overview

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › Overview | His stats, each a bar with what builds it ("Built by…", "Fading: no routine keeps it up") | person.stats and values, schedule.entries, science.settings.fields | Character opens on it. Links: the flag or the country's name (main.jsx toggleCountry) | `characterScreen.jsx:141` OverviewTab | life game; stats with a maximum of 100 | – |
| Character › Overview | Card "Worth": Fortune, cash on him, companies' accounts, businesses, possessions | netWorthOf(character) | Character opens on it. Links: the flag or the country's name (main.jsx toggleCountry) | `characterScreen.jsx:199` OverviewTab | life game | **TWO PLACES** Wealth has the same sums |
| Character › Overview | Card "Each year": in, out, tax, each month, how long his money lasts | yearlyMoney(character), deals.pressOfficer, hisUnits | Character opens on it. Links: the flag or the country's name (main.jsx toggleCountry) | `characterScreen.jsx:207` OverviewTab | life game | **TWO PLACES** Wealth, phone › Bank "Each year" |
| Character › Overview | Card "Education & Work" | character.studies, character.jobs | Character opens on it. Links: the flag or the country's name (main.jsx toggleCountry) | `characterScreen.jsx:214` OverviewTab | life game | **TWO PLACES** Education & Work |
| Character › Overview | Card "Wearing now", and "On you" | character.possessions, wearing | Character opens on it. Links: the flag or the country's name (main.jsx toggleCountry) | `characterScreen.jsx:219` OverviewTab | life game | **TWO PLACES** Possessions › You |
| Character › Overview | Card "Powers", ready or not (first 8) | character.powers | Character opens on it. Links: the flag or the country's name (main.jsx toggleCountry) | `characterScreen.jsx:224` OverviewTab | life game | **TWO PLACES** Powers |
| Character › Overview | Card "Health", injuries, next birthday | character.health, born | Character opens on it. Links: the flag or the country's name (main.jsx toggleCountry) | `characterScreen.jsx:231` OverviewTab | life game | **TWO PLACES** Body & Health |
| Character › Overview | Card "Money in and out" (last 6) | character.ledger | Character opens on it. Links: the flag or the country's name (main.jsx toggleCountry) | `characterScreen.jsx:236` OverviewTab | life game | **TWO PLACES** Wealth, phone › Bank |

### Character › Body & Health

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › Body & Health | Date of birth, Save | character.born | Character › You | `character.jsx:594` CharacterPanel | life game | – |
| Character › Body & Health | Your body and look, Save | character.body (what the Advisor describes him by) | Character › You | `character.jsx:595` CharacterPanel | life game | **TWO PLACES** The Bedroom has a body text of its own |
| Character › Body & Health | How good-looking you are (1 to 10) | character.looks | Character › You | `character.jsx:599` CharacterPanel | life game | – |
| Character › Body & Health | Condition, Save | character.health.condition | Character › You | `character.jsx:605` CharacterPanel | life game | – |
| Character › Body & Health | Injuries: Add, Edit, Remove | character.health.injuries | Character › You | `character.jsx:607` CharacterPanel | life game | – |

### Character › Education & Work

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › Education & Work | Studies: Add, Edit, Remove | character.studies | Character › You | `character.jsx:611` RecordList | life game | – |
| Character › Education & Work | Jobs: Add, Edit, Remove | character.jobs; a working job pays each skip | Character › You | `character.jsx:613` RecordList | life game | – |

### Character › Powers

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › Powers | "Ready to add": Add it / Add its switch | adds a ready-made power to character.powers | Character › You | `character.jsx:315` CharacterPanel | life game; while some aren't on his sheet | – |
| Character › Powers | His powers: Add, Edit, Remove | character.powers | Character › You | `character.jsx:628` CharacterPanel | life game | – |
| Character › Powers | A power's switch: Off, Low, Full, or its own words | character.powers[].setting; withPowerSetting | Character › You | `character.jsx:633` CharacterPanel | life game; a power that has settings | **TWO PLACES** the scene screen has the same switch |
| Character › Powers | Use → "What do you do with it?" → Use it, Cancel | asks the Advisor in his words (askAdvisor), or goes back to a kept moment (`act: back`) | Character › You | `character.jsx:296` CharacterPanel | life game; a power that is ready | – |
| Character › Powers | Open the workshop | openTab("workshop") | Character › You | `character.jsx:296` CharacterPanel | life game; a power with act "build" | – |

### Character › Schedule

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › Schedule | Reminders of event cards | world.nativeEvents | Character › You. Link: phone › Calendar has none; Week Planner has none | `schedule.jsx:190` ScheduleTab | life game; event cards on ("Event cards" in the game's settings) | – |
| Character › Schedule | His week, day by day: plans, where he is, nights | schedule.entries, away, plans; household.arrangements | Character › You. Link: phone › Calendar has none; Week Planner has none | `schedule.jsx:195` ScheduleTab | life game | **TWO PLACES** Week Planner, phone › Calendar |
| Character › Schedule | Standing orders: Agree to the day, She said yes/no, Revoke, Cancel, Yes, Keep it | world.advisorOrders; withInviteAnswer, withSuggestionAccepted, withCommitmentCancelled | Character › You. Link: phone › Calendar has none; Week Planner has none | `schedule.jsx:208` ScheduleTab | life game; any given to the Advisor | – |
| Character › Schedule | Clashes | schedule.clashes | Character › You. Link: phone › Calendar has none; Week Planner has none | `schedule.jsx:210` ScheduleTab | life game; any | – |
| Character › Schedule | What his routines build, and what the last skip kept or moved | schedule.entries, kept, gains, person | Character › You. Link: phone › Calendar has none; Week Planner has none | `schedule.jsx:217` ScheduleTab | life game | **TWO PLACES** Events › Your week "Your routines" |
| Character › Schedule | Where you are on a day with nothing planned, Save | schedule.settings.home | Character › You. Link: phone › Calendar has none; Week Planner has none | `schedule.jsx:220` ScheduleTab | life game | – |
| Character › Schedule | "What a routine built fades slowly…" (tick) | schedule.settings.fade | Character › You. Link: phone › Calendar has none; Week Planner has none | `schedule.jsx:226` ScheduleTab | life game | – |
| Character › Schedule | Places, Appearances, Work, Routines: Add, Edit, Remove, Pause (each its own list) | schedule.entries | Character › You. Link: phone › Calendar has none; Week Planner has none | `schedule.jsx:238` ScheduleTab | life game | **TWO PLACES** Week Planner shows and stops them |
| Character › Schedule | Days away: Add, Edit, Remove | schedule.away | Character › You. Link: phone › Calendar has none; Week Planner has none | `schedule.jsx:259` ScheduleTab | life game | – |
| Character › Schedule | Diary: the days that were, Show all | schedule.diary | Character › You. Link: phone › Calendar has none; Week Planner has none | `schedule.jsx:276` ScheduleTab | life game | – |
| Character › Schedule | Changes to the schedule: All records, Undo, Show 20 more | world.recordChanges | Character › You. Link: phone › Calendar has none; Week Planner has none | `schedule.jsx:289` ScheduleTab | life game | **TWO PLACES** Settings (character), Household › Changes, under each Advisor reply |

### Character › Storylines

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › Storylines | Each open storyline, who is in it, since when; Let it go / Take it up again | events with a `thread`, world.lifeThreads | Character › You | `storylines.jsx:27` StorylinesTab | life game | **TWO PLACES** Events shows each event's storyline |
| Character › Storylines | Gone quiet | the same, not moved for a while | Character › You | `storylines.jsx:80` StorylinesTab | life game; any | – |
| Character › Storylines | Show / Hide the finished ones | the same | Character › You | `storylines.jsx:81` StorylinesTab | life game | – |

### Character › Decisions

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › Decisions | Add a decision | world.deals.decisions (told to every skip and reply) | Character › You | `deals.jsx:332` DecisionsTab | life game | – |
| Character › Decisions | Edit, × | withDecision, withoutDecision | Character › You | `deals.jsx:340` DecisionsTab | life game | – |

### Character › Settings

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › Settings | The stat that holds your Fortune (its key) | character.settings.fortuneStat | Character › You | `character.jsx:647` CharacterPanel | life game | – |
| Character › Settings | Possession categories | character.settings.categories | Character › You | `character.jsx:648` CharacterPanel | life game | – |
| Character › Settings | Tax on your companies' profits (%) | character.settings.taxCompany | Character › You | `character.jsx:653` CharacterPanel | life game | – |
| Character › Settings | Tax on what you earn (%) | character.settings.taxPersonal | Character › You | `character.jsx:654` CharacterPanel | life game | – |
| Character › Settings | Changes to the sheet: All records, Undo, Show 20 more | world.recordChanges | Character › You | `character.jsx:656` CharacterPanel | life game | **TWO PLACES** Schedule, Household › Changes, under each Advisor reply |

### Character › Wealth

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › Wealth | "You are … now: what you earn goes to him" | character.wearing | Character › Money. Links: phone › Bank has none | `character.jsx:540` CharacterPanel | life game; while he is an identity | – |
| Character › Wealth | Worth in all, bank, cash, companies' accounts, businesses, possessions | netWorthOf | Character › Money. Links: phone › Bank has none | `character.jsx:543` CharacterPanel | life game | **TWO PLACES** Overview, phone › Bank |
| Character › Wealth | Business income, pay, regular money, costs a year | yearlyMoney | Character › Money. Links: phone › Bank has none | `character.jsx:551` CharacterPanel | life game | **TWO PLACES** Overview, phone › Bank |
| Character › Wealth | Regular money: Add, Edit, Remove | character.regular | Character › Money. Links: phone › Bank has none | `character.jsx:558` CharacterPanel | life game | – |
| Character › Wealth | Money in and out (last 60) | character.ledger | Character › Money. Links: phone › Bank has none | `character.jsx:561` CharacterPanel | life game | **TWO PLACES** Overview (6), phone › Bank (40) |

### Character › Possessions

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › Possessions | Today's plan and its outfit: Get dressed | schedule.plans, character.outfits; withOutfitOn | Character › Money | `wornPanel.jsx:44` | life game; a plan today with an outfit | – |
| Character › Possessions | His figure: press a place, pick what is on it | character.possessions[].slot, wearing | Character › Money | `wornPanel.jsx:54` | life game | – |
| Character › Possessions | Also wearing, On you: ✕ takes off or leaves at home; Take with you… | possessions[].wearing, carried | Character › Money | `wornPanel.jsx:73` | life game | – |
| Character › Possessions | Not seen | things worn under others | Character › Money | `wornPanel.jsx:87` | life game; any | – |
| Character › Possessions | Outfits: put on, ✕ forget, Save what I'm wearing | character.outfits | Character › Money | `wornPanel.jsx:96` | life game | **TWO PLACES** Week Planner picks one for a plan |
| Character › Possessions | Sort … things: Worn as… | possessions[].slot | Character › Money | `wornPanel.jsx:113` | life game; things with no place yet | – |
| Character › Possessions | Search his things, Sort | the list only | Character › Money | `characterScreen.jsx:348` PossessionsTab | life game | – |
| Character › Possessions | Each category with its worth: Add | character.possessions, settings.categories | Character › Money | `characterScreen.jsx:358` PossessionsTab | life game | – |
| Character › Possessions | A thing's card: Wear / Take off, Take with you / Leave at home, Edit, Remove, Place it / Move | character.possessions; placing → map | Character › Money | `characterScreen.jsx:256` PossessionsTab | life game; Place it only for a property | **TWO PLACES** Properties has the same card for homes |
| Character › Possessions | Suits: + New suit, name, Put it on, Remove, a pick for each part | character.suits, character.builds | Character › Money | `suits.jsx:81` | life game | **TWO PLACES** Workshop builds the parts |

### Character › Properties

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › Properties | Where you live: the steps from a room up, Next, its cost | homeKindOf(character) | Character › Money | `characterScreen.jsx:447` PropertiesTab | life game | – |
| Character › Properties | Move up → name, Buy it and move in, Just buy it, Not now | buys and then picks a spot on the map (placeProperty) | Character › Money | `characterScreen.jsx:438` PropertiesTab | life game | – |
| Character › Properties | Worth, still owed, yours, rent, mortgages | character.possessions with property fields | Character › Money | `characterScreen.jsx:482` PropertiesTab | life game | – |
| Character › Properties | Behind on a mortgage | possessions[].arrears | Character › Money | `characterScreen.jsx:488` PropertiesTab | life game; any | – |
| Character › Properties | Add a property | character.possessions | Character › Money | `characterScreen.jsx:495` PropertiesTab | life game | – |
| Character › Properties | Each property's card: Move / Place it, Edit, Remove | character.possessions, `placeProperty` (closes this and arms the map) | Character › Money | `characterScreen.jsx:500` PropertiesTab | life game | **TWO PLACES** Possessions › Property; on the map as a mark |

### Character › Corporation

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › Corporation | Empire: companies, worth, your part, makes a year, in their accounts, staff, products, share prices | character.businesses, ventures, deals.floats | Character › Business | `corporation.jsx:31` CorporationTop | life game | – |
| Character › Corporation | Each company in a tree: "Part of" | withParent | Character › Business | `corporation.jsx:113` CorporationTop | life game; two companies or more for the picker | – |
| Character › Corporation | Who owns it: Take back | deals.gifts; takeShares | Character › Business | `corporation.jsx:133` CorporationTop | life game; shares he gave | – |
| Character › Corporation | Give shares: who, %, Give | giveShares (deals.gifts) | Character › Business | `corporation.jsx:134` CorporationTop | life game | – |
| Character › Corporation | Its products: result a year, staff, Owned by | ventures[].owner | Character › Business | `corporation.jsx:70` CorporationTop | life game | **TWO PLACES** Ventures |
| Character › Corporation | Yours directly | ventures with no company | Character › Business | `corporation.jsx:172` CorporationTop | life game; any | – |
| Character › Corporation | The companies as records: Add, Edit, Remove | character.businesses | Character › Business | `character.jsx:578` | life game | **TWO PLACES** Ventures › Your businesses (companyDesk) lists them again |
| Character › Corporation | Business account: balance, makes a month, tax, worth, premises | businesses[].bank, ventures | Character › Business | `companyAccount.jsx:189` | life game | **TWO PLACES** Ventures › company card, phone › Bank |
| Character › Corporation | Directors: + Add a director (you or someone, role, rating, salary), salary ✎, Helps with, × | `[CHARACTER] business update` lines | Character › Business | `companyAccount.jsx:200` | life game; has an account | – |
| Character › Corporation | A social manager's settings: Posts on, How often, Tone | businesses[].directors[] | Character › Business | `companyAccount.jsx:123` | life game; a social media manager | **TWO PLACES** Rostra has the accounts |
| Character › Corporation | An amount: Pay yourself, Put money in | `[CHARACTER] business` money lines; businesses[].bank, person fortune | Character › Business | `companyAccount.jsx:253` | life game; has an account for Put money in | – |

### Character › Ventures

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › Ventures | + Start a business: kind, name, capital, owned by, strategy, run by, Found it / Start it, Not now | ventures, businesses, enterprise | Character › Business. Links: Events › Your week "Waiting for you" | `companyDesk.jsx:66` | life game | **TWO PLACES** + Start a venture below; Corporation › Add |
| Character › Ventures | Each company's card: manager, cash, free to spend, bottleneck, last period | companySummary(world) | Character › Business. Links: Events › Your week "Waiting for you" | `companyDesk.jsx:160` | life game; any company | **TWO PLACES** Corporation |
| Character › Ventures | Management decisions; Approve | policy.review; authoriseProject | Character › Business. Links: Events › Your week "Waiting for you" | `companyDesk.jsx:181` | life game; any | – |
| Character › Ventures | Policy and more: Strategy, Protected cash, Limit per review, Revoke authority, Manager, Delegate until, Hiring/Marketing/New sites, Keep staff/marketing, Move it | withPolicy, withPolicyRevoked, attachVenture | Character › Business. Links: Events › Your week "Waiting for you" | `companyDesk.jsx:200` | life game | – |
| Character › Ventures | Listed companies: search; stake %, Take a stake, Offer to take it over, 70% payout; shares, Buy, Sell | marketRegistry, enterprise; businessCommand | Character › Business. Links: Events › Your week "Waiting for you" | `companyDesk.jsx:340` | life game | **TWO PLACES** "Simulated shares" below (enterprise.jsx) trades the same accounts |
| Character › Ventures | What you remember of the next six months: sectors, companies best to hold | marketRegistry (sectorOutlook, picksOf) | Character › Business. Links: Events › Your week "Waiting for you" | `companyDesk.jsx:293` | life game; he knows the future | – |
| Character › Ventures | Trading mandates: who, budget, keep at least, sector, Give the mandate, Stop | enterprise.mandates | Character › Business. Links: Events › Your week "Waiting for you" | `companyDesk.jsx:292` | life game | – |
| Character › Ventures | Companies: net worth, external shares | world.enterprise | Character › Business. Links: Events › Your week "Waiting for you" | `enterprise.jsx:147` | life game; robotics or production firms | **TWO PLACES** Corporation › Empire |
| Character › Ventures | Simulated shares: Buy/Sell, shares, limit, Place order, Cancel order | enterprise.market; businessCommand | Character › Business. Links: Events › Your week "Waiting for you" | `enterprise.jsx:152` | life game | **TWO PLACES** Listed companies above |
| Character › Ventures | Private firm: Request private terms, Accept agreement | enterprise.private | Character › Business. Links: Events › Your week "Waiting for you" | `enterprise.jsx:168` | life game | – |
| Character › Ventures | A production firm: Launch and commission, recurring orders, Expand production, Orders and delivery, Leadership and automation, Investment and books | enterprise.firms; businessCommand | Character › Business. Links: Events › Your week "Waiting for you" | `enterprise.jsx:43` | life game; a robotics/production business | – |
| Character › Ventures | Going, into your Fortune a month, next count | ventures.ventures | Character › Business. Links: Events › Your week "Waiting for you" | `ventures.jsx:498` VenturesTab | life game; any going | **TWO PLACES** phone › Business |
| Character › Ventures | + Start a venture → its form: name, kind, stage, owner, how it makes money, price tiers, staff, marketing, Run by, Paid in cash, Save | withVenture | Character › Business. Links: Events › Your week "Waiting for you" | `ventures.jsx:505` VenturesTab | life game | **TWO PLACES** + Start a business above |
| Character › Ventures | Buy a firm: country, trade, who buys, Buy for … | firmsOnSale; new venture | Character › Business. Links: Events › Your week "Waiting for you" | `firmsForSale.jsx:27` | life game; he has a home country | – |
| Character › Ventures | Each venture: figures, standing, tiers, breakdown, trend | ventures.ventures | Character › Business. Links: Events › Your week "Waiting for you" | `ventures.jsx:509` VenturesTab | life game | **TWO PLACES** phone › Business (shorter), Power map's business marks |
| Character › Ventures | Edit, Hand it to … / Take it back, Open another, Cancel the opening, Close it, Remove | withVenture, withoutVenture | Character › Business. Links: Events › Your week "Waiting for you" | `ventures.jsx:524` VenturesTab | life game | – |
| Character › Ventures | Launch now, a day → Set the day, Put on hold, Take off hold / Clear the day | withLaunch | Character › Business. Links: Events › Your week "Waiting for you" | `ventures.jsx:415` VenturesTab | life game; not out yet | – |
| Character › Ventures | Known for…, Supplied by: One of yours, × | withKnown, withSupplier | Character › Business. Links: Events › Your week "Waiting for you" | `ventureStanding.jsx:37` | life game; a firm of a trade | – |
| Character › Ventures | Open in another country: which, Open there for …, Cancel | withOpenIn, withoutOpenIn | Character › Business. Links: Events › Your week "Waiting for you" | `ventureAbroad.jsx:39` | life game; out, and may open abroad | – |
| Character › Ventures | + Plan a release or update: what, size, day, private test, Ship it / Plan it; × | withPlannedRelease, withoutRelease | Character › Business. Links: Events › Your week "Waiting for you" | `ventures.jsx:562` VenturesTab | life game; not closed | **TWO PLACES** Week Planner shows the day |
| Character › Ventures | Show / Hide the closed ones | the list only | Character › Business. Links: Events › Your week "Waiting for you" | `ventures.jsx:565` VenturesTab | life game; any closed | – |

### Character › Workshop

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › Workshop | Build something: name, what it can do, how big, how many, Build it | `[CHARACTER] build` line; character.builds, fortune | Character › Business. Links: Powers › Open the workshop, Robots › Build more | `workshopTab.jsx:58` WorkshopTab | a power that builds, or something built | – |
| Character › Workshop | What he has built, ready or when | character.builds | Character › Business. Links: Powers › Open the workshop, Robots › Build more | `workshopTab.jsx:75` WorkshopTab | a power that builds, or something built | **TWO PLACES** Robots, Possessions |
| Character › Workshop | Improve it → what's better, Build Mark …, Cancel | `[CHARACTER] build improve` | Character › Business. Links: Powers › Open the workshop, Robots › Build more | `workshopTab.jsx:92` WorkshopTab | a power that builds, or something built | – |
| Character › Workshop | Show it off → where, who to mention, Show it off | press.jsx ShowOff; showBuild (deals.press) | Character › Business. Links: Powers › Open the workshop, Robots › Build more | `workshopTab.jsx:93` WorkshopTab | a power that builds, or something built; ready | **TWO PLACES** Press lists it |
| Character › Workshop | Turn it into a product | a new venture | Character › Business. Links: Powers › Open the workshop, Robots › Build more | `workshopTab.jsx:94` WorkshopTab | a power that builds, or something built; ready, no product yet | **TWO PLACES** Ventures |
| Character › Workshop | Your AIs: name, what it is good at, Build it | character.ais (withAi) | Character › Business. Links: Powers › Open the workshop, Robots › Build more | `ais.jsx:120` | a power that builds, or something built | – |
| Character › Workshop | Each AI: tier, how many, job, which venture/company, specialty, permissions, Pause/Resume, role, Remove | character.ais | Character › Business. Links: Powers › Open the workshop, Robots › Build more | `ais.jsx:31` | a power that builds, or something built | **TWO PLACES** Robots › Its mind uses them; Ventures › Run by |
| Character › Workshop | What your AIs do for your research | science.research | Character › Business. Links: Powers › Open the workshop, Robots › Build more | `ais.jsx:103` | a power that builds, or something built; AIs on research | **TWO PLACES** Science |

### Character › Robots

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › Robots | The old box: Open it, then name the little robot, Mend it | withCompanionFound; `[CHARACTER] worker repair` | Character › Business | `robotsTab.jsx:156` RobotsTab | a power that builds, or something built; until it is mended | – |
| Character › Robots | Each robot or squad: opens to its voice, mind and what it has done | character.builds, wars, forces | Character › Business | `robotsTab.jsx:114` RobotsTab | a power that builds, or something built | **TWO PLACES** map › Robots here |
| Character › Robots | Text them / Text it | closes, openTextsWith (phone) | Character › Business | `robotsTab.jsx:142` RobotsTab | a power that builds, or something built; it can talk | – |
| Character › Robots | Give it a job / Change its job: what, where, with, Save, Take it off | `[CHARACTER] worker job` | Character › Business | `robotsTab.jsx:143` RobotsTab | a power that builds, or something built | – |
| Character › Robots | Give it a voice | `worker voice` | Character › Business | `robotsTab.jsx:144` RobotsTab | a power that builds, or something built; ready | – |
| Character › Robots | Give it a mind: tier, or one of your AIs | `worker brain` | Character › Business | `robotsTab.jsx:145` RobotsTab | a power that builds, or something built; ready | – |
| Character › Robots | Rename it | `worker name` | Character › Business | `robotsTab.jsx:146` RobotsTab | a power that builds, or something built | – |
| Character › Robots | It's not a robot / It's a robot | `worker mark` | Character › Business | `robotsTab.jsx:147` RobotsTab | a power that builds, or something built | – |
| Character › Robots | … with no job ▾, Other things you built ▾ | the lists only | Character › Business | `robotsTab.jsx:187` RobotsTab | a power that builds, or something built; any | – |
| Character › Robots | Build more in the Workshop | openTab("workshop") | Character › Business | `robotsTab.jsx:201` RobotsTab | a power that builds, or something built | – |
| Character › Robots | Ask what they've been doing | closes, askAdvisor | Character › Business | `robotsTab.jsx:202` RobotsTab | a power that builds, or something built; any robots | – |

### Character › Press

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › Press | + Pitch someone: who, about, odds, Send the pitch | pitchPress (deals.press) | Character › Business. Links: Events › Your week "Waiting for you" | `press.jsx:228` PressTab | life game | – |
| Character › Press | Throw a party: guests, cost, mention, Throw it | throwParty | Character › Business. Links: Events › Your week "Waiting for you" | `press.jsx:229` PressTab | life game; none waiting | – |
| Character › Press | Hire a press officer: name, salary, Hire; Let them go | deals.pressOfficer | Character › Business. Links: Events › Your week "Waiting for you" | `press.jsx:125` PressTab | life game | – |
| Character › Press | Each piece: Call it off, × , Accept / Say yes, Turn it down / Say no | answerPress, withoutPress | Character › Business. Links: Events › Your week "Waiting for you" | `press.jsx:186` PressTab | life game | **TWO PLACES** Events › Your week "What came of it" |
| Character › Press | Play the interview / Play the night | playedOut, then askAdvisor | Character › Business. Links: Events › Your week "Waiting for you" | `press.jsx:199` PressTab | life game; tonight's | – |

### Character › Deals

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › Deals | + Add a deal: with, about, venture, points, money, paid into, ends, Save | withDeal (world.deals.deals) | Character › Business. Links: Events › Your week "Waiting for you" | `deals.jsx:296` DealsTab | life game | – |
| Character › Deals | Refuse investment | resolveBusinessOffer | Character › Business. Links: Events › Your week "Waiting for you" | `deals.jsx:301` DealsTab | life game; an investor's offer is open | **TWO PLACES** Investors |
| Character › Deals | Each deal: standing, you want, they want, next, so far | world.deals.deals | Character › Business. Links: Events › Your week "Waiting for you" | `deals.jsx:183` DealsTab | life game | – |
| Character › Deals | Counter → Send your terms | counterDeal | Character › Business. Links: Events › Your week "Waiting for you" | `deals.jsx:219` DealsTab | life game; open | – |
| Character › Deals | Sign it / Accept their terms → Sign it, Not yet | acceptDeal | Character › Business. Links: Events › Your week "Waiting for you" | `deals.jsx:224` DealsTab | life game; open | – |
| Character › Deals | Walk away / End it, Edit, Remove | walkAway, withoutDeal | Character › Business. Links: Events › Your week "Waiting for you" | `deals.jsx:236` DealsTab | life game | – |
| Character › Deals | What has happened so far | deals[].history | Character › Business. Links: Events › Your week "Waiting for you" | `deals.jsx:245` DealsTab | life game; any | – |
| Character › Deals | Show / Hide the finished ones | the list only | Character › Business. Links: Events › Your week "Waiting for you" | `deals.jsx:309` DealsTab | life game; any | – |

### Character › Investors

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › Investors | Offers: Take the money / Sell it, Ask for more, Refuse, where the money goes | world.deals.offers; resolveBusinessOffer, askMore | Character › Business. Links: Events › Your week "Waiting for you" | `investors.jsx:199` InvestorsTab | life game | **TWO PLACES** Deals shows them with Refuse |
| Character › Investors | Each company: worth, share price and its line | businesses, deals.floats | Character › Business. Links: Events › Your week "Waiting for you" | `investors.jsx:204` InvestorsTab | life game | **TWO PLACES** Corporation |
| Character › Investors | Look for investors, Float it on the stock market, Sell shares, Buy shares | seekOffers, floatCompany, tradeShares | Character › Business. Links: Events › Your week "Waiting for you" | `investors.jsx:140` InvestorsTab | life game; by worth | – |
| Character › Investors | Put it up for sale | seekOffers(venture) | Character › Business. Links: Events › Your week "Waiting for you" | `investors.jsx:209` InvestorsTab | life game; any venture | – |
| Character › Investors | Earlier offers | deals.offers | Character › Business. Links: Events › Your week "Waiting for you" | `investors.jsx:214` InvestorsTab | life game; any | – |

### Character › The Mirrors

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › The Mirrors | The ring: which of the three are his again | household.mirrors | Character › Women | `mirrorsTab.jsx:49` MirrorsTab | household.mirrors | – |
| Character › The Mirrors | Each Mirror: what she knows, her husband, what wins her, put away, what she has been doing | household.mirrors, circle | Character › Women | `mirrorsTab.jsx:62` MirrorsTab | household.mirrors | **TWO PLACES** her own page |
| Character › The Mirrors | Where is she?, Cross her path / Go to her | askAdvisor | Character › Women | `mirrorsTab.jsx:75` MirrorsTab | household.mirrors | – |

### Character › Her page (by her first name)

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › Her page (by her first name) | How much she craves him, since when | household.mirrors[].craving | Character › Women. Link: old name `hers` opens the Paragon's | `sophieTab.jsx:93` MirrorTab | that Mirror is in household.mirrors | – |
| Character › Her page (by her first name) | See to her, Tease her, Cross her path | askAdvisor | Character › Women. Link: old name `hers` opens the Paragon's | `sophieTab.jsx:100` MirrorTab | that Mirror is in household.mirrors | – |
| Character › Her page (by her first name) | Your secret: Remember it / Put it away | household.mirrors[].secret | Character › Women. Link: old name `hers` opens the Paragon's | `sophieTab.jsx:110` MirrorTab | that Mirror is in household.mirrors; any | – |
| Character › Her page (by her first name) | In front of people: lines to say | askAdvisor | Character › Women. Link: old name `hers` opens the Paragon's | `sophieTab.jsx:117` MirrorTab | that Mirror is in household.mirrors; any | – |
| Character › Her page (by her first name) | At your disposal: Ask what she can do | askAdvisor | Character › Women. Link: old name `hers` opens the Paragon's | `sophieTab.jsx:129` MirrorTab | that Mirror is in household.mirrors; she knows him | – |
| Character › Her page (by her first name) | The women she picks: The three of you, Ask who she has found | household.mirrors[].picks; askAdvisor | Character › Women. Link: old name `hers` opens the Paragon's | `sophieTab.jsx:135` MirrorTab | that Mirror is in household.mirrors; any | – |
| Character › Her page (by her first name) | Her husband, the money put away: Have some sent over, Ask her to leave him | askAdvisor | Character › Women. Link: old name `hers` opens the Paragon's | `sophieTab.jsx:149` MirrorTab | that Mirror is in household.mirrors; any | – |

### Character › The book (by his name for it)

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › The book (by his name for it) | Ask him, Who has caught his eye? | askAdvisor | Character › Women | `dickTab.jsx:60` DickTab | bookOwner(world) | – |
| Character › The book (by his name for it) | Mostly, his regular | household.log, sceneNights | Character › Women | `dickTab.jsx:66` DickTab | bookOwner(world) | – |
| Character › The book (by his name for it) | Word of him, Still feeling him, Spoilt for anyone else | household.bedroom.body, log | Character › Women | `dickTab.jsx:74` DickTab | bookOwner(world); his length is set | – |
| Character › The book (by his name for it) | The full length club | household.profiles[].allOf | Character › Women | `dickTab.jsx:92` DickTab | bookOwner(world); any | – |
| Character › The book (by his name for it) | His calls: Put the call through, Make good on it / Call her back | household.dick.pacts; askAdvisor | Character › Women | `dickTab.jsx:101` DickTab | bookOwner(world) | – |
| Character › The book (by his name for it) | What they say about him | household.dick.reviews | Character › Women | `dickTab.jsx:131` DickTab | bookOwner(world) | – |
| Character › The book (by his name for it) | Personal bests, Size bets, Where it has happened | household.bests, bets | Character › Women | `dickTab.jsx:142` DickTab | bookOwner(world); any | – |
| Character › The book (by his name for it) | What they want from him: Give it to her | household.forms; askAdvisor | Character › Women | `dickTab.jsx:175` DickTab | bookOwner(world) | – |
| Character › The book (by his name for it) | Titles | household.dick.names | Character › Women | `dickTab.jsx:184` DickTab | bookOwner(world) | – |

### Character › Identities

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › Identities | You are him now: His chat, Be yourself; his money, gear (Wear / Take off), turf, enemies, who knows | character.wearing, identities | Character › Secrets. Links: under the Advisor's chat while he is one of them | `identityTab.jsx:41` IdentitiesTab | life game; while he is one | – |
| Character › Identities | Each identity's card: looks, voice, fame, money, who knows | character.identities | Character › Secrets. Links: under the Advisor's chat while he is one of them | `identityCards.jsx:48` | life game | – |
| Character › Identities | Become, Be yourself, His chat, Edit, Remove, Add | character.wearing; openIdentityChat opens the Advisor | Character › Secrets. Links: under the Advisor's chat while he is one of them | `identityCards.jsx:86` | life game | – |
| Character › Identities | Tell her who you are | askAdvisor | Character › Secrets. Links: under the Advisor's chat while he is one of them | `identityCards.jsx:75` | life game; a woman who has had him as this man | – |

### Character › Shadow Ledger

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › Shadow Ledger | Confidential network: which delegate, assignment, office, Give order, Recall, Brief … | world.paths (network) | Character › Secrets | `pathOrders.jsx:78` | life game | **TWO PLACES** the same form is the Warlord's Protection detail and a cult's Chapter duties |
| Character › Shadow Ledger | Families, children, what they give a month, its reach | shadowLedgerOf(household) | Character › Secrets | `shadowLedgerTab.jsx:42` ShadowLedgerTab | life game | – |
| Character › Shadow Ledger | Each family: head, through whom, stands, reaches, his children there, one on the way | household.lovers (voice architect), children, pregnancies | Character › Secrets | `shadowLedgerTab.jsx:60` ShadowLedgerTab | life game | **TWO PLACES** Household › Affairs (where it is edited), Bloodline |
| Character › Shadow Ledger | The Roster: Try for a child, Take her off | household.forms (kind trying) | Character › Secrets | `threeForms.jsx:255` | life game | – |
| Character › Shadow Ledger | Arrangements: Offer it; each: Edit, her answer, Remove | household.forms (terms) | Character › Secrets | `threeForms.jsx:275` | life game | **TWO PLACES** Household › Lovers & Log "Standing arrangements" is another list with the same word |
| Character › Shadow Ledger | Training: Ask her, Remove | household.forms (training) | Character › Secrets | `threeForms.jsx:279` | life game | – |
| Character › Shadow Ledger | His cults (the Architect's) | household.cults | Character › Secrets | `threeForms.jsx:157` | life game; any | **TWO PLACES** Household › Cults |

### Character › Warlord's Ledger

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › Warlord's Ledger | Turf: Add turf, Contested, Held, Lost, Edit, Remove, Its story | character.turf | Character › Secrets | `warlordsLedgerTab.jsx:217` WarlordsLedgerTab | life game | **TWO PLACES** Identities › his turf |
| Character › Warlord's Ledger | Enemies, turf held, turf a month | character.rivals, turf | Character › Secrets | `warlordsLedgerTab.jsx:211` WarlordsLedgerTab | life game | – |
| Character › Warlord's Ledger | The Blood Roll: Add an enemy, At war, End it, Edit, Remove, Its story | character.rivals | Character › Secrets | `warlordsLedgerTab.jsx:216` WarlordsLedgerTab | life game | **TWO PLACES** Identities › his enemies |
| Character › Warlord's Ledger | Protection detail: who, assignment, Give order, Recall | world.paths (command) | Character › Secrets | `pathOrders.jsx:89` | life game | – |
| Character › Warlord's Ledger | Conquests, photos: Ask her, Delete, Show all | household.log, forms (photo) | Character › Secrets | `threeForms.jsx:215` | life game | **TWO PLACES** Household › Lovers & Log |
| Character › Warlord's Ledger | Orders, Videos, Tattoos: ask, Edit, Remove | household.forms | Character › Secrets | `threeForms.jsx:231` | life game | – |
| Character › Warlord's Ledger | His cults (the Warlord's) | household.cults | Character › Secrets | `threeForms.jsx:157` | life game; any | **TWO PLACES** Household › Cults |

### Character › Paragon's Ledger

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Character › Paragon's Ledger | Gifts out, countries reached, parties, royalties | character.gifts, movements | Character › Secrets | `paragonsLedgerTab.jsx:266` ParagonsLedgerTab | life game | – |
| Character › Paragon's Ledger | Gifts: Give something to the world, Release it, Edit, Remove, Its story | character.gifts, science.discoveries | Character › Secrets | `paragonsLedgerTab.jsx:272` ParagonsLedgerTab | life game | **TWO PLACES** Science › discoveries |
| Character › Paragon's Ledger | Movements: Found a movement, Edit, Remove, Its story | character.movements | Character › Secrets | `paragonsLedgerTab.jsx:273` ParagonsLedgerTab | life game | **TWO PLACES** Power › movements |
| Character › Paragon's Ledger | What he says, what he does; Piercings: ask, Remove | household.forms | Character › Secrets | `threeForms.jsx:313` | life game | – |
| Character › Paragon's Ledger | His cults (the Paragon's) | household.cults | Character › Secrets | `threeForms.jsx:157` | life game; any | **TWO PLACES** Household › Cults |

## Household

A panel at the bottom left, 640 wide. On a phone the bar has no Household button and nothing else draws it: any link to it closes what was open and shows nothing (chat.jsx Toolbar draws it only with the desktop button).


### Household › Frame

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Household › Frame | ✕ Close | closes the panel | Bar: Household. Links: Inner Circle page › "Household record"; map mark of his family (openHis.js, LifeLayers); Household › her page | `household.jsx:846` HouseholdPanel | household records, or the Personal screens feature; desktop only | **NOT ON PHONE** the whole Household |
| Household › Frame | Eleven tab buttons | openTab(key); opens on Roster every time | Bar: Household. Links: Inner Circle page › "Household record"; map mark of his family (openHis.js, LifeLayers); Household › her page | `household.jsx:849` HouseholdPanel | household records, or the Personal screens feature; desktop only | **NOT ON PHONE** |
| Household › Frame | Due soon (births, arrangements) | dueSoon(household, date) | Bar: Household. Links: Inner Circle page › "Household record"; map mark of his family (openHis.js, LifeLayers); Household › her page | `household.jsx:854` HouseholdPanel | household records, or the Personal screens feature; desktop only; anything due, on every tab but Settings | **NOT ON PHONE**<br>**TWO PLACES** Events › Your week |
| Household › Frame | "In a shared game the host keeps the household." | inSharedGame | Bar: Household. Links: Inner Circle page › "Household record"; map mark of his family (openHis.js, LifeLayers); Household › her page | `household.jsx:860` HouseholdPanel | household records, or the Personal screens feature; desktop only; shared game | **NOT ON PHONE** |

### Household › Roster

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Household › Roster | Brides, Girlfriends, Talking to: each name opens her page in the Inner Circle (or her record here if she has no card) | household.brides, girlfriends, contacts; openPersonPage | Household opens on it | `household.jsx:865` HouseholdPanel | desktop only | **NOT ON PHONE**<br>**TWO PLACES** Inner Circle has the same people, phone › Contacts |
| Household › Roster | Black cards: Give a black card to…, Give | household.contacts[].card, character.possessions | Household opens on it | `household.jsx:872` HouseholdPanel | desktop only | **NOT ON PHONE** |
| Household › Roster | Who holds one: name, Take it back | the same | Household opens on it | `household.jsx:873` HouseholdPanel | desktop only; any | **NOT ON PHONE** |

### Household › Her record

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Household › Her record | Back | to the tab | Inner Circle page › "Household record"; a name in Lovers & Log, Bloodline, Cults, Black cards | `household.jsx:687` ProfileView | desktop only | **NOT ON PHONE** |
| Household › Her record | Edit nickname and band | household.profiles | Inner Circle page › "Household record"; a name in Lovers & Log, Bloodline, Cults, Black cards | `household.jsx:689` ProfileView | desktop only | **NOT ON PHONE** |
| Household › Her record | What is recorded about her, in lines | profileLines(household, name) | Inner Circle page › "Household record"; a name in Lovers & Log, Bloodline, Cults, Black cards | `household.jsx:700` ProfileView | desktop only | **NOT ON PHONE**<br>**TWO PLACES** Inner Circle page |
| Household › Her record | Together: nights, first, last, regular, what she likes, what she won't do, latest nights | household.log, chronicle, profiles | Inner Circle page › "Household record"; a name in Lovers & Log, Bloodline, Cults, Black cards | `household.jsx:643` ProfileView | desktop only; any night | **NOT ON PHONE**<br>**TWO PLACES** Inner Circle page (likes, limits), Character › Warlord's Ledger |
| Household › Her record | Start a scene with her | askForScene | Inner Circle page › "Household record"; a name in Lovers & Log, Bloodline, Cults, Black cards | `household.jsx:713` ProfileView | desktop only; the bedroom is kept | **NOT ON PHONE**<br>**TWO PLACES** Inner Circle page, phone text, Week Planner |
| Household › Her record | Text, and the scenario's quick commands | openTextsWith; askAdvisor(commandText) | Inner Circle page › "Household record"; a name in Lovers & Log, Bloodline, Cults, Black cards | `household.jsx:720` ProfileView | desktop only; world.quickCommands.person | **NOT ON PHONE**<br>**TWO PLACES** Inner Circle page |
| Household › Her record | Links to the tab each thing is kept on | openTab, or openPersonPage | Inner Circle page › "Household record"; a name in Lovers & Log, Bloodline, Cults, Black cards | `household.jsx:726` ProfileView | desktop only; any | **NOT ON PHONE** |

### Household › Personal life

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Household › Personal life | Whose plans? | household.personal (by the person's card) | Household › Personal life | `PersonalLife.jsx:24` PersonalLife | desktop only; not in a shared game; someone in his circle | **NOT ON PHONE** |
| Household › Personal life | Trust, affection, plans kept, loyalty | household.personal[] | Household › Personal life | `PersonalLife.jsx:29` PersonalLife | desktop only; not in a shared game | **NOT ON PHONE**<br>**TWO PLACES** Inner Circle page (how they see you, loyalty) |
| Household › Personal life | Private reports; Recall protection | paths.orders (assignmentsFor) | Household › Personal life | `PersonalLife.jsx:32` PersonalLife | desktop only; not in a shared game; any | **NOT ON PHONE**<br>**TWO PLACES** Warlord's Ledger › Protection detail |
| Household › Personal life | Their projects: Pay for places, Join in the afternoon, Pass | household.personal[].projects; personalAction | Household › Personal life | `PersonalLife.jsx:40` PersonalLife | desktop only; not in a shared game; any | **NOT ON PHONE** |
| Household › Personal life | Invite them to an activity, on a day | personalAction invite → schedule | Household › Personal life | `PersonalLife.jsx:60` PersonalLife | desktop only; not in a shared game | **NOT ON PHONE**<br>**TWO PLACES** Inner Circle › Plan to see them, phone texts |
| Household › Personal life | What you know about them: ambition, interest, declines, busy through, Save | household.personal[] | Household › Personal life | `PersonalLife.jsx:64` PersonalLife | desktop only; not in a shared game | **NOT ON PHONE**<br>**TWO PLACES** Inner Circle page (Wants) |
| Household › Personal life | Your appearance and what they know: whose, mark, design, place, meaning, Save appearance, They see it, Explain | household.appearance (his), personal[].appearance (theirs) | Household › Personal life | `PersonalLife.jsx:94` PersonalLife | desktop only; not in a shared game | **NOT ON PHONE**<br>**TWO PLACES** Warlord's Ledger tattoos, Paragon's piercings, Character › Body |
| Household › Personal life | Private preferences and shared history: Save boundaries, Confirm this encounter, Record refusal | household.personal[].preference, limit, encounters | Household › Personal life | `PersonalLife.jsx:116` PersonalLife | desktop only; not in a shared game; adults who may | **NOT ON PHONE**<br>**TWO PLACES** Inner Circle page (likes, won't do), The Bedroom |
| Household › Personal life | Shared memories | household.personal[].memories | Household › Personal life | `PersonalLife.jsx:116` PersonalLife | desktop only; not in a shared game | **NOT ON PHONE**<br>**TWO PLACES** phone › Memories shows other ones |

### Household › Home

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Household › Home | Home and family routines: Family evenings, Hobby afternoons, Mornings off: Activity, Repeat, equipment to practise with, Reserve time, Pause routine | homeAction → schedule.entries | Household › Home | `HomeLife.jsx:15` HomeLife | desktop only; not in a shared game | **NOT ON PHONE**<br>**TWO PLACES** Character › Schedule routines, Week Planner |
| Household › Home | Family commitments: Include agreed care / Pause care | household.pregnancies, children | Household › Home | `HomeLife.jsx:40` HomeLife | desktop only; not in a shared game; any | **NOT ON PHONE**<br>**TWO PLACES** Bloodline |
| Household › Home | Private parentage: who has learned it, Record disclosure | the same | Household › Home | `HomeLife.jsx:53` HomeLife | desktop only; not in a shared game; a secret child | **NOT ON PHONE** |

### Household › Cults

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Household › Cults | Found a cult | household.cults | Household › Cults | `cults.jsx:212` CultsTab | desktop only | **NOT ON PHONE** |
| Household › Cults | Each cult: Open its channel (Advisor thread), Edit, Disband, rules and duties, members (Edit, Remove, Add a member) | household.cults | Household › Cults | `cults.jsx:124` CultsTab | desktop only | **NOT ON PHONE**<br>**TWO PLACES** Warlord's, Shadow and Paragon's Ledgers show them |
| Household › Cults | Chapter duties: officer, duty, shared goal, repeat, endorsement, volunteers, Give order, Recall | world.paths | Household › Cults | `pathOrders.jsx:111` | desktop only | **NOT ON PHONE**<br>**TWO PLACES** the same form as Protection detail and Confidential network |

### Household › Bloodline

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Household › Bloodline | Pregnant: Add, Edit, Remove, Find | household.pregnancies | Household › Bloodline | `household.jsx:878` RecordList | desktop only | **NOT ON PHONE**<br>**TWO PLACES** Shadow Ledger, Affairs, Home |
| Household › Bloodline | Children: Add, Edit, Remove, Find | household.children | Household › Bloodline | `household.jsx:880` RecordList | desktop only | **NOT ON PHONE**<br>**TWO PLACES** Shadow Ledger, Affairs, Home |

### Household › Chronicle

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Household › Chronicle | What has happened, newest first: Add, Find, Edit, Remove, Show all, Show more | household.chronicle | Household › Chronicle | `household.jsx:882` ChronicleList | desktop only | **NOT ON PHONE**<br>**TWO PLACES** phone › Memories, Inner Circle page "What's happened" |

### Household › Lovers & Log

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Household › Lovers & Log | Lovers: Add, Edit, Remove, Find | household.lovers | Household › Lovers & Log | `household.jsx:886` LogTable | desktop only | **NOT ON PHONE**<br>**TWO PLACES** Affairs is the same list |
| Household › Lovers & Log | Times and stage | household.log, settings.tiers | Household › Lovers & Log | `household.jsx:578` LogTable | desktop only | **NOT ON PHONE**<br>**TWO PLACES** The Bedroom |
| Household › Lovers & Log | The log: a row a woman, a column a thing; numbers can be typed over | household.log | Household › Lovers & Log | `household.jsx:593` LogTable | desktop only | **NOT ON PHONE** |
| Household › Lovers & Log | Group nights | household.log.groups | Household › Lovers & Log | `household.jsx:609` LogTable | desktop only; any | **NOT ON PHONE** |
| Household › Lovers & Log | Log a night (name, date, Log it), Add column | household.log | Household › Lovers & Log | `household.jsx:613` LogTable | desktop only | **NOT ON PHONE** |
| Household › Lovers & Log | Standing arrangements: who, what, how often, from, until, counts, Active | household.arrangements | Household › Lovers & Log | `household.jsx:891` LogTable | desktop only | **NOT ON PHONE**<br>**TWO PLACES** Character › Schedule, Week Planner show the nights |

### Household › Affairs

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Household › Affairs | Add an affair | household.lovers | Household › Affairs. Named (no link) on the Shadow Ledger | `affairsTab.jsx:174` AffairsTab | desktop only | **NOT ON PHONE** |
| Household › Affairs | Each affair: Pause, Resume, End it, Edit, Its story | household.lovers | Household › Affairs. Named (no link) on the Shadow Ledger | `affairsTab.jsx:98` AffairsTab | desktop only | **NOT ON PHONE**<br>**TWO PLACES** Lovers & Log, Shadow Ledger |

### Household › Bedroom

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Household › Bedroom | (Claude B's: one row.) His summary and stages, his body, rules, how scenes are played, bar, bands, who is in which, labels, voices, practices | household.bedroom, settings, profiles | Household › Bedroom | `bedroom.jsx` BedroomTab | desktop only | **NOT ON PHONE** |

### Household › Changes

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Household › Changes | Every change to his records: this panel's or All records, +more, Undo, Show 20 more | world.recordChanges | Household › Changes | `recordChanges.jsx:327` RecordChangesList | desktop only | **NOT ON PHONE**<br>**TWO PLACES** Character › Settings and Schedule, Government › Changes, under Advisor replies |

### Household › Settings

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Household › Settings | Who keeps the records and the log, private channels, stat names, the keeper's letters, Save settings | household.settings | Household › Settings | `household.jsx:748` SettingsForm | desktop only | **NOT ON PHONE** |

## Inner Circle

A panel at the bottom left; Expand makes it wide with the list beside the page. On a phone the list and the page take turns.


### Inner Circle › Frame and list

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Inner Circle › Frame and list | + Add | opens an empty form | Bar: Inner Circle. Phone held upright: a person's mark on the World globe (the list); a person on the Political map's card or in Power › Politicians (that person). Map: a person's mark. Links: `openPersonPage(name)` from Household, Power › Politicians, phone › Contacts (desktop) | `circle.jsx:384` CirclePanel | world.circle, a character sheet, or the Personal screens feature; not in a shared game | – |
| Inner Circle › Frame and list | Expand / Shrink | width, kept on the device; on a phone it is there too and makes it only a little taller | Bar: Inner Circle. Phone held upright: a person's mark on the World globe (the list); a person on the Political map's card or in Power › Politicians (that person). Map: a person's mark. Links: `openPersonPage(name)` from Household, Power › Politicians, phone › Contacts (desktop) | `circle.jsx:385` CirclePanel | world.circle, a character sheet, or the Personal screens feature | – |
| Inner Circle › Frame and list | ✕ Close | closes the panel | Bar: Inner Circle. Phone held upright: a person's mark on the World globe (the list); a person on the Political map's card or in Power › Politicians (that person). Map: a person's mark. Links: `openPersonPage(name)` from Household, Power › Politicians, phone › Contacts (desktop) | `circle.jsx:386` CirclePanel | world.circle, a character sheet, or the Personal screens feature | – |
| Inner Circle › Frame and list | Filters with counts (Everyone, family, friends, work…) | circle.people | Bar: Inner Circle. Phone held upright: a person's mark on the World globe (the list); a person on the Political map's card or in Power › Politicians (that person). Map: a person's mark. Links: `openPersonPage(name)` from Household, Power › Politicians, phone › Contacts (desktop) | `circle.jsx:390` CirclePanel | world.circle, a character sheet, or the Personal screens feature | – |
| Inner Circle › Frame and list | Find someone | the list only | Bar: Inner Circle. Phone held upright: a person's mark on the World globe (the list); a person on the Political map's card or in Power › Politicians (that person). Map: a person's mark. Links: `openPersonPage(name)` from Household, Power › Politicians, phone › Contacts (desktop) | `circle.jsx:399` CirclePanel | world.circle, a character sheet, or the Personal screens feature; enough people | – |
| Inner Circle › Frame and list | The people, in parts that fold; each with title, status and what they are to him | circle.people | Bar: Inner Circle. Phone held upright: a person's mark on the World globe (the list); a person on the Political map's card or in Power › Politicians (that person). Map: a person's mark. Links: `openPersonPage(name)` from Household, Power › Politicians, phone › Contacts (desktop) | `circle.jsx:413` CirclePanel | world.circle, a character sheet, or the Personal screens feature | **TWO PLACES** phone › Contacts, Household › Roster, Power › Politicians "People you know" |
| Inner Circle › Frame and list | The list itself, on a phone held upright | no button: a tap on one of his people on the World globe opens it; or "Back to everyone" on a person's page | Bar: Inner Circle. Phone held upright: a person's mark on the World globe (the list); a person on the Political map's card or in Power › Politicians (that person). Map: a person's mark. Links: `openPersonPage(name)` from Household, Power › Politicians, phone › Contacts (desktop) | `circle.jsx:413` CirclePanel | world.circle, a character sheet, or the Personal screens feature; phone | – |

### Inner Circle › A person's page

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Inner Circle › A person's page | What they are to you (Not met yet, friend, girlfriend, bride…) | circle.people[].stage; moves her household record too | A name in the list; any link that names a person | `circle.jsx:141` PersonPage | life game | – |
| Inner Circle › A person's page | Secret, Inner Circle, Secret Agent; standing; how attractive | circle.people[] | A name in the list; any link that names a person | `circle.jsx:145` PersonPage | life game; set | – |
| Inner Circle › A person's page | Text | openTextsWith → phone | A name in the list; any link that names a person | `circle.jsx:152` PersonPage | life game; alive | **TWO PLACES** phone, Household › her record |
| Inner Circle › A person's page | Talk to | opens the Advisor's chat with them | A name in the list; any link that names a person | `circle.jsx:153` PersonPage | life game; alive, and no phone in this game | **DEAD** in his kind of game, which always has the phone |
| Inner Circle › A person's page | Plan a date / Plan to see them | openPlanWith → Week Planner | A name in the list; any link that names a person | `circle.jsx:154` PersonPage | life game; alive, with a stage | **NOT ON PHONE** closes this and opens nothing, and the map's card then stays hidden till another country is tapped or a panel opened |
| Inner Circle › A person's page | Start a scene | askForScene | A name in the list; any link that names a person | `circle.jsx:156` PersonPage | life game; the bedroom is kept, a partner, met, adult | **TWO PLACES** Household, phone text, Week Planner |
| Inner Circle › A person's page | Edit → the whole form (who they are, you and them, what they want, what they're like, working for you, the rest) | circle.people[], household | A name in the list; any link that names a person | `circle.jsx:157` PersonPage | life game | – |
| Inner Circle › A person's page | The scenario's quick commands | askAdvisor | A name in the list; any link that names a person | `circle.jsx:159` PersonPage | life game; world.quickCommands.person | **TWO PLACES** Household › her record |
| Inner Circle › A person's page | Doing now, orders, no word since, powers or skills, the deal | circle.people[] | A name in the list; any link that names a person | `circle.jsx:162` PersonPage | life game; works for him | – |
| Inner Circle › A person's page | Species, appearance, how you met, you and them, between you, secret, found out | circle.people[], household | A name in the list; any link that names a person | `circle.jsx:170` PersonPage | life game; set | **TWO PLACES** phone › Contacts (part of it) |
| Inner Circle › A person's page | Wants, so far; Owes you | circle.people[].wants, told | A name in the list; any link that names a person | `circle.jsx:178` PersonPage | life game; alive | – |
| Inner Circle › A person's page | How they see you, loyalty, what you see in them, who they're with, personality, their life, likes, won't do, where, last seen, notes | circle.people[] | A name in the list; any link that names a person | `circle.jsx:184` PersonPage | life game; set | **TWO PLACES** phone › Contacts, Household › her record |
| Inner Circle › A person's page | What's happened: Show all | circle.people[].deeds, chronicle | A name in the list; any link that names a person | `circle.jsx:195` PersonPage | life game; any | **TWO PLACES** phone › Memories, Household › Chronicle |
| Inner Circle › A person's page | Household record: … | openHouseholdOn | A name in the list; any link that names a person | `circle.jsx:208` PersonPage | life game; anything kept | **NOT ON PHONE** closes this and opens nothing, and the map's card stays hidden as above |
| Inner Circle › A person's page | Remove | withoutPerson | A name in the list; any link that names a person | `circle.jsx:211` PersonPage | life game | – |

## Week Planner

A wide panel over the map. Not drawn on a phone at all.


### Week Planner › The week

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Week Planner › The week | This week, Next week | the view | Bar: Week Planner. Links: Inner Circle page › Plan a date / Plan to see them | `weekPlanner.jsx:201` WeekPanel | the Personal screens feature or his records; desktop only | **NOT ON PHONE** |
| Week Planner › The week | Copy my last week | schedule.plans | Bar: Week Planner. Links: Inner Circle page › Plan a date / Plan to see them | `weekPlanner.jsx:203` WeekPanel | the Personal screens feature or his records; desktop only; not shared | **NOT ON PHONE** |
| Week Planner › The week | Clear week → Plans only, Plans and routines, Keep | schedule.plans, entries | Bar: Week Planner. Links: Inner Circle page › Plan a date / Plan to see them | `weekPlanner.jsx:205` WeekPanel | the Personal screens feature or his records; desktop only; any | **NOT ON PHONE** |
| Week Planner › The week | ✕ Close | closes | Bar: Week Planner. Links: Inner Circle page › Plan a date / Plan to see them | `weekPlanner.jsx:213` WeekPanel | the Personal screens feature or his records; desktop only | **NOT ON PHONE** |
| Week Planner › The week | Time to catch up (strip of people he hasn't seen) | catchUp.js on circle, schedule | Bar: Week Planner. Links: Inner Circle page › Plan a date / Plan to see them | `weekPlanner.jsx:218` WeekPanel | the Personal screens feature or his records; desktop only; any | **NOT ON PHONE**<br>**TWO PLACES** Timeline |
| Week Planner › The week | "Press + Plan on the day and time you want", Cancel | a plan asked for from a person's page | Bar: Week Planner. Links: Inner Circle page › Plan a date / Plan to see them | `weekPlanner.jsx:219` WeekPanel | the Personal screens feature or his records; desktop only; asked | **NOT ON PHONE** |
| Week Planner › The week | Work, classes, routines each day; ✕ Stop it every week | schedule.entries | Bar: Week Planner. Links: Inner Circle page › Plan a date / Plan to see them | `weekPlanner.jsx:234` WeekPanel | the Personal screens feature or his records; desktop only | **NOT ON PHONE**<br>**TWO PLACES** Character › Schedule |
| Week Planner › The week | Nights | household.arrangements | Bar: Week Planner. Links: Inner Circle page › Plan a date / Plan to see them | `weekPlanner.jsx:249` WeekPanel | the Personal screens feature or his records; desktop only; any | **NOT ON PHONE**<br>**TWO PLACES** Character › Schedule |
| Week Planner › The week | His plans by day and part of day: ↻ every week, ✕, what to wear, Start the night | schedule.plans, character.outfits; askForScene | Bar: Week Planner. Links: Inner Circle page › Plan a date / Plan to see them | `weekPlanner.jsx:262` WeekPanel | the Personal screens feature or his records; desktop only | **NOT ON PHONE**<br>**TWO PLACES** phone › Calendar, Character › Schedule |
| Week Planner › The week | + Plan → Picker: suggestions, time, something else, with, where, Add | withPlan (schedule.plans) | Bar: Week Planner. Links: Inner Circle page › Plan a date / Plan to see them | `weekPlanner.jsx:286` WeekPanel | the Personal screens feature or his records; desktop only | **NOT ON PHONE**<br>**TWO PLACES** phone texts make plans too |
| Week Planner › The week | Last time: what came of each plan | schedule.plans[].outcome | Bar: Week Planner. Links: Inner Circle page › Plan a date / Plan to see them | `weekPlanner.jsx:296` WeekPanel | the Personal screens feature or his records; desktop only; any | **NOT ON PHONE**<br>**TWO PLACES** Events › Your week |

## Phone

His phone, a frame beside the bar on a desktop and the whole screen on a phone. It opens on its lock screen.


### Phone › Lock and home screen

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Phone › Lock and home screen | Lock screen: what is new (texts, posts, money, news), each opens its app; Open | phone.messages, socialFeed, character.ledger, events | Bar: Phone. A text's popup. Links: `openTextsWith(person)`, `openPhoneConversation`, a Rostra link | `phone.jsx:264` PhonePanel | one-person game (world.person); in others Rostra has its place; any new | – |
| Phone › Lock and home screen | Cards: next plan, birthday, balance, unread texts | schedule, circle, person.values.fortune, phone | Bar: Phone. A text's popup. Links: `openTextsWith(person)`, `openPhoneConversation`, a Rostra link | `phone.jsx:287` PhonePanel | one-person game (world.person); in others Rostra has its place | **TWO PLACES** Timeline (next plan), Character › Overview |
| Phone › Lock and home screen | The apps, each with its badge | phone, socialFeed, ledger, events, ventures | Bar: Phone. A text's popup. Links: `openTextsWith(person)`, `openPhoneConversation`, a Rostra link | `phone.jsx:289` PhonePanel | one-person game (world.person); in others Rostra has its place | – |
| Phone › Lock and home screen | Dock: Messages, the keeper (JAX), Rostra | openKeeper → Advisor thread | Bar: Phone. A text's popup. Links: `openTextsWith(person)`, `openPhoneConversation`, a Rostra link | `phone.jsx:292` PhonePanel | one-person game (world.person); in others Rostra has its place | – |
| Phone › Lock and home screen | Put the phone away / the home button | closes, or goes home | Bar: Phone. A text's popup. Links: `openTextsWith(person)`, `openPhoneConversation`, a Rostra link | `phone.jsx:252` PhonePanel | one-person game (world.person); in others Rostra has its place | – |
| Phone › Lock and home screen | A text that came: open, Dismiss | phone.messages (useTextsFirst: an AI request) | Bar: Phone. A text's popup. Links: `openTextsWith(person)`, `openPhoneConversation`, a Rostra link | `phone.jsx:414` PhonePanel | one-person game (world.person); in others Rostra has its place; the phone is shut | – |
| Phone › Lock and home screen | Character | onOpenCharacter → the Character screen | Bar: Phone. A text's popup. Links: `openTextsWith(person)`, `openPhoneConversation`, a Rostra link | `apps` | one-person game (world.person); in others Rostra has its place; phone only | – |

### Phone › Messages

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Phone › Messages | New group chat | → New group | Phone › Messages | `phoneMessages.jsx:108` MessagesApp | one-person game; two or more he can reach | – |
| Phone › Messages | New text | → Contacts | Phone › Messages | `phoneMessages.jsx:111` MessagesApp | one-person game | – |
| Phone › Messages | Every conversation: people, groups, his Advisor's contacts, diplomatic threads | phone.messages, phone.groups, advisor threads, chat.json | Phone › Messages | `phoneMessages.jsx:115` MessagesApp | one-person game | **TWO PLACES** the Advisor's list of chats |

### Phone › A text thread

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Phone › A text thread | Call | → the call screen | Messages; Contacts › Text; Inner Circle › Text; Power › Message them; Robots › Text them | `phoneMessages.jsx:229` TextThread | one-person game; not dead | – |
| Phone › A text thread | The texts, calls, gifts, photos | phone.messages | Messages; Contacts › Text; Inner Circle › Text; Power › Message them; Robots › Text them | `phoneMessages.jsx:235` TextThread | one-person game | – |
| Phone › A text thread | "In your calendar" and Remove | schedule.plans made by the texts | Messages; Contacts › Text; Inner Circle › Text; Power › Message them; Robots › Text them | `phoneMessages.jsx:161` TextThread | one-person game; any | **TWO PLACES** Week Planner |
| Phone › A text thread | Worked up; Wind her up → lines; Start a scene with her | household.profiles, phone; askForScene | Messages; Contacts › Text; Inner Circle › Text; Power › Message them; Robots › Text them | `phoneMessages.jsx:272` TextThread | one-person game; a partner, bedroom kept | **TWO PLACES** Inner Circle, Household |
| Phone › A text thread | Send a photo, the text box, Send | sendText (an AI request) | Messages; Contacts › Text; Inner Circle › Text; Power › Message them; Robots › Text them | `phoneMessages.jsx:290` TextThread | one-person game | – |

### Phone › A call

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Phone › A call | What you say, Say, Hang up / Back to texts | phone.messages[].call (an AI request each) | A text thread › Call; Contacts › Call | `phoneCall.jsx:66` CallScreen | one-person game | – |

### Phone › New group, group chat

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Phone › New group, group chat | Name, two to six people, Start the group | phone.groups | Messages › New group chat | `phoneGroup.jsx:17` NewGroup | one-person game | – |
| Phone › New group, group chat | The group's messages, Message everyone, Send, Leave | phone.groups (an AI request) | Messages › New group chat | `phoneGroup.jsx:46` NewGroup | one-person game | – |

### Phone › Rostra

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Phone › Rostra | The whole of Rostra, inside the phone's frame: see the Rostra screen | socialFeed, rostra | Phone › Rostra. Links: a post named elsewhere | `social.jsx` SocialPanel | the social media feature | **TWO PLACES** its own panel in a game of countries |

### Phone › Bank

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Phone › Bank | You, and a tab for each company | character.businesses[].bank, books | Phone › Bank | `phoneMoney.jsx:64` BankApp | one-person game; a company with an account | **TWO PLACES** Character › Corporation |
| Phone › Bank | Balance, cash on you | person.values.fortune, character.cash | Phone › Bank | `phoneMoney.jsx:70` BankApp | one-person game | **TWO PLACES** Character › Wealth, Overview |
| Phone › Bank | Send money: to, how much, what for, Send | sendMoney (fortune, ledger, phone) | Phone › Bank | `phoneMoney.jsx:74` BankApp | one-person game | – |
| Phone › Bank | Each year: in, out, tax, each month | yearlyMoney | Phone › Bank | `phoneMoney.jsx:77` BankApp | one-person game | **TWO PLACES** Character › Overview, Wealth |
| Phone › Bank | Money in and out | character.ledger | Phone › Bank | `phoneMoney.jsx:84` BankApp | one-person game | **TWO PLACES** Character › Overview, Wealth |

### Phone › Calendar

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Phone › Calendar | His days: plans, routines, birthdays, votes | schedule, circle | Phone › Calendar; the home screen's card | `phoneCalendar.jsx:55` CalendarApp | one-person game | **TWO PLACES** Week Planner, Character › Schedule |
| Phone › Calendar | Add; a plan pressed: What, day, time, with, where, what to wear, Save, Back, call it off | schedule.plans; withPlan, withoutPlan | Phone › Calendar; the home screen's card | `phoneCalendar.jsx:58` CalendarApp | one-person game | **TWO PLACES** Week Planner (+ Plan, ✕) |

### Phone › Contacts

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Phone › Contacts | Search, the people in sections, Text | circle.people, household | Phone › Contacts; Messages › New text | `phonePeople.jsx:105` ContactsApp | one-person game | **TWO PLACES** Inner Circle |
| Phone › Contacts | A contact's card: next plan, how they see you, how you met, who they're with, appearance | circle, schedule | Phone › Contacts; Messages › New text | `phonePeople.jsx:60` ContactsApp | one-person game | **TWO PLACES** Inner Circle page |
| Phone › Contacts | Text, Call, Gift, Memories | → those apps | Phone › Contacts; Messages › New text | `phonePeople.jsx:78` ContactsApp | one-person game; alive for the first three | – |
| Phone › Contacts | Open their full page | openPersonPage | Phone › Contacts; Messages › New text | `phonePeople.jsx:89` ContactsApp | one-person game; desktop only | **NOT ON PHONE** left out on a phone (`fullPage={!isMobile}`), where it is the only way it could be found |

### Phone › News

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Phone › News | World, About you | events he may know | Phone › News | `phoneApps.jsx:34` NewsApp | one-person game | **TWO PLACES** Events |
| Phone › News | Share → who → the text, written | → a text thread | Phone › News | `phoneApps.jsx:41` NewsApp | one-person game | – |

### Phone › Maps

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Phone › Maps | Show where you are | flies the map there and puts the phone away | Phone › Maps | `phoneApps.jsx:76` MapsApp | one-person game; his place is known | – |
| Phone › Maps | His places by kind; each: Show on the map | character.possessions, places, schedule, ventures | Phone › Maps | `phoneApps.jsx:91` MapsApp | one-person game; any | **TWO PLACES** Search finds towns only |

### Phone › Business

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Phone › Business | A month, all told; each business: your share, quality, next month, what needs you | ventures, businesses | Phone › Business | `phoneMoney.jsx:146` BusinessApp | one-person game; any | **TWO PLACES** Character › Ventures (no link there) |

### Phone › Gifts

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Phone › Gifts | Who it's for, what to send, price, note, Send it | giveGift (fortune, phone; an AI request) | Phone › Gifts; Contacts › Gift | `phoneMoney.jsx:106` GiftsApp | one-person game | – |

### Phone › Memories

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Phone › Memories | Everyone, and what happened with each | household.chronicle, circle deeds | Phone › Memories; Contacts › Memories | `phonePeople.jsx:152` MemoriesApp | one-person game | **TWO PLACES** Household › Chronicle, Inner Circle page |

### Phone › Dating

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Phone › Dating | Who he is looking for; a profile: Pass, Like (a match opens a text) | phone.dating, circle.people | Phone › Dating | `phoneDating.jsx:14` DatingApp | one-person game; 18 or over by his date of birth | – |
| Phone › Dating | Find people | an AI request | Phone › Dating | `phoneDating.jsx:59` DatingApp | one-person game; 18 or over by his date of birth; nobody left to see | – |

### Phone › Settings

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Phone › Settings | How often people text you | phone.settings.often | Phone › Settings | `phoneApps.jsx:116` SettingsApp | one-person game | – |
| Phone › Settings | Wallpaper | kept on the device | Phone › Settings | `phoneApps.jsx:127` SettingsApp | one-person game | – |

## Science

A panel at the bottom left. The bar has it on a desktop in every kind of game; on a phone nothing opens or draws it.


### Science › Frame

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Science › Frame | ✕ Close | closes | Bar: Science | `science.jsx:270` SciencePanel | desktop only | **NOT ON PHONE** the whole of Science |
| Science › Frame | Tabs | setTab | Bar: Science | `science.jsx:273` SciencePanel | desktop only | **NOT ON PHONE** |

### Science › Tech tree

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Science › Tech tree | Locked units | world.unitTypes that need a technology | Science opens on it | `science.jsx:282` SciencePanel | desktop only; any | **NOT ON PHONE** |
| Science › Tech tree | Each field's technologies: status, Research, Edit, Remove, Add | science.tree, countryStats/person values | Science opens on it | `science.jsx:289` SciencePanel | desktop only | **NOT ON PHONE** |

### Science › Research

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Science › Research | Choose research automatically | science.settings.auto | Science › Research | `science.jsx:312` SciencePanel | desktop only | **NOT ON PHONE** |
| Science › Research | Paid from …, research costs a year | science.settings.moneyStat | Science › Research | `science.jsx:319` SciencePanel | desktop only | **NOT ON PHONE** |
| Science › Research | Each project: %/day, days left, funding, lab, Stop | science.research | Science › Research | `science.jsx:323` SciencePanel | desktop only; any | **NOT ON PHONE**<br>**TWO PLACES** Character › Workshop shows when AIs finish them |

### Science › Labs & scientists

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Science › Labs & scientists | Labs, Scientists: Add, Edit, Remove | science.labs, scientists | Science › Labs | `science.jsx:356` RecordList | desktop only | **NOT ON PHONE** |

### Science › Discoveries

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Science › Discoveries | What has been discovered: Add, Edit, Remove | science.discoveries | Science › Discoveries | `science.jsx:360` RecordList | desktop only | **NOT ON PHONE**<br>**TWO PLACES** Paragon's Ledger › gifts pick from them |

### Science › Rivals

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Science › Rivals | Tech shield | science.settings.shield | Science › Rivals | `science.jsx:364` SciencePanel | desktop only | **NOT ON PHONE** |
| Science › Rivals | Rival breakthroughs: Add, Edit, Remove | science.rivals | Science › Rivals | `science.jsx:379` SciencePanel | desktop only | **NOT ON PHONE** |

### Science › Settings

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Science › Settings | Which stats it reads, cost scale, fields, Save settings | science.settings | Science › Settings | `science.jsx:176` SettingsForm | desktop only | **NOT ON PHONE** |

## Power

A full screen. The country at the top (chips, and "Another country"); it remembers its tab and country until the page is reloaded. While he has unread events it shows nothing but "Finish reading the latest events first".


### Power › Frame

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Power › Frame | Country chips; Another country | his home, where he has a foothold; politicalActors | Bar: Power (desktop). Phone: the Power button on the Political map (none on World). Links: a country's or province's card; the date › his name goes to Character; old Politics tab names (`openCharacterTab("country")`) | `power/PowerScreen.jsx:84` PowerScreen | one-person game with a home or a cast; not on Wars | – |
| Power › Frame | ✕ Close | closes | Bar: Power (desktop). Phone: the Power button on the Political map (none on World). Links: a country's or province's card; the date › his name goes to Character; old Politics tab names (`openCharacterTab("country")`) | `power/PowerScreen.jsx:87` PowerScreen | one-person game with a home or a cast | – |
| Power › Frame | My standing, Politicians, Votes and laws, The country, Wars | tabs | Bar: Power (desktop). Phone: the Power button on the Political map (none on World). Links: a country's or province's card; the date › his name goes to Character; old Politics tab names (`openCharacterTab("country")`) | `power/PowerScreen.jsx:90` PowerScreen | one-person game with a home or a cast; Politicians and Wars only where there are any | – |
| Power › Frame | "Finish reading the latest events first" | unseen events | Bar: Power (desktop). Phone: the Power button on the Political map (none on World). Links: a country's or province's card; the date › his name goes to Character; old Politics tab names (`openCharacterTab("country")`) | `power/PowerScreen.jsx:92` PowerScreen | one-person game with a home or a cast; any unread | – |

### Power › My standing

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Power › My standing | His grip here of 100, the climb; What's in it, What you've done here | gripOf(world), votes[].pushes | Power opens on it; the map › Stand here | `power/StandingTab.jsx:17` StandingTab | one-person game | – |
| Power › My standing | Coming up: votes, elections → Votes and laws | voteCards, electionOf | Power opens on it; the map › Stand here | `power/StandingTab.jsx:47` StandingTab | one-person game; any | **TWO PLACES** Timeline, Votes and laws |
| Power › My standing | Everywhere else → that country | grip elsewhere | Power opens on it; the map › Stand here | `power/StandingTab.jsx:54` StandingTab | one-person game; any | – |
| Power › My standing | Ways to the top: Stand for something, Your movement, Take it, Your own army | waysOf(world) | Power opens on it; the map › Stand here | `power/StandingTab.jsx:41` StandingTab | one-person game | – |
| Power › My standing | Stand: what he holds (Give it up), what he runs in (Step down), council, Parliament, a party, the country → where, party, its name, who, Stand; Call the election early | votes, seats; withStand | Power opens on it; the map › Stand here | `StandPart.jsx:20` | one-person game; a country that votes | – |
| Power › My standing | Movements: Start a movement, Begin it here / somewhere else, Make it a party, who it comes out for | character.movements; withStand, withMovementSide | Power opens on it; the map › Stand here | `MovementPart.jsx:21` | one-person game; provinces known | **TWO PLACES** Character › Paragon's Ledger "Movements" |
| Power › My standing | Take it: who fronts it, in whose name, Or else, Make the demand, Call it off, your lawyer, do what you said | votes (kind rule), standoff; withStand | Power opens on it; the map › Stand here | `TakePart.jsx:40` | one-person game; not his yet, or his with a front | – |
| Power › My standing | Your own army: each unit (Make more, Make them, Let all go), Design a unit, Send it into a country (which, who, its name, Send them in), Call it off | hisUnits, forces | Power opens on it; the map › Stand here | `OwnArmy.jsx:38` | one-person game | **TWO PLACES** the same part is on the Wars tab |
| Power › My standing | Formations: Make a formation, Change, how it fights, who's in it, led by, Break it up | warOrders, formations | Power opens on it; the map › Stand here | `Formations.jsx:40` | one-person game; any force | **TWO PLACES** Wars |

### Power › Design a unit

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Power › Design a unit | Name, what they are, kind, badge, what they're good at, what else they can do, how many, how he gets them, cost, Make them, ✕ | hisUnits; withUnitMade | My standing or Wars › Design a unit | `power/UnitDesigner.jsx:70` UnitDesigner | one-person game | – |

### Power › Politicians

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Power › Politicians | People you know, Within reach, At the top: a card each | peopleInPower(world) | Power › Politicians; a country's card › Power | `power/PoliticiansTab.jsx:97` PoliticiansTab | a country with a cast | **TWO PLACES** Inner Circle (those he has met) |
| Power › Politicians | Message them, Their page in your circle | openTextsWith, openPersonPage | Power › Politicians; a country's card › Power | `power/PoliticiansTab.jsx:49` PoliticiansTab | a country with a cast; met | – |
| Power › Politicians | Get to meet them | askAdvisor | Power › Politicians; a country's card › Power | `power/PoliticiansTab.jsx:50` PoliticiansTab | a country with a cast; not met | – |
| Power › Politicians | What they want, How could I help?, What you can ask, Lately, How they lean, What you have | the cast, circle; askAdvisor | Power › Politicians; a country's card › Power | `power/PoliticiansTab.jsx:56` PoliticiansTab | a country with a cast | – |

### Power › Votes and laws

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Power › Votes and laws | Each vote's card: where each side stands, what he did, support, electors | voteCards(world) | Power › Votes and laws; My standing › Coming up; the map › Make a law | `power/VotesTab.jsx:17` VotesTab | one-person game; any near | **TWO PLACES** Timeline |
| Power › Votes and laws | To come / After that | votes further off | Power › Votes and laws; My standing › Coming up; the map › Make a law | `power/VotesTab.jsx:21` VotesTab | one-person game; any | – |
| Power › Votes and laws | Your law: words, Tell your Advisor | askAdvisor | Power › Votes and laws; My standing › Coming up; the map › Make a law | `power/VotesTab.jsx:26` VotesTab | one-person game | **TWO PLACES** The law book › Proclaim a law (where he leads) |
| Power › Votes and laws | The law book (the whole Laws panel) | world.laws | Power › Votes and laws; My standing › Coming up; the map › Make a law | `power/VotesTab.jsx:31` VotesTab | one-person game; his home | **TWO PLACES** Laws, in a game of countries |
| Power › Votes and laws | Laws in force | laws passed there | Power › Votes and laws; My standing › Coming up; the map › Make a law | `power/VotesTab.jsx:32` VotesTab | one-person game; another country | – |

### Power › The country

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Power › The country | Crisis: How would I do that? | countrySums; askAdvisor | Power › The country; Events › See how the country is doing | `power/CountryTab.jsx:52` CountryTab | one-person game; any | **TWO PLACES** the map's card |
| Power › The country | Economy, living, support, stability, influence: opens to what it's made of | countrySums | Power › The country; Events › See how the country is doing | `power/CountryTab.jsx:56` CountryTab | one-person game | **TWO PLACES** the map's card |
| Power › The country | Who runs it: leader, head of state, in power, next election | politicalActors | Power › The country; Events › See how the country is doing | `power/CountryTab.jsx:66` CountryTab | one-person game | **TWO PLACES** Politicians |
| Power › The country | What they need you for: contracts, What could I do for them? | deals.deals (state); askAdvisor | Power › The country; Events › See how the country is doing | `power/CountryTab.jsx:72` CountryTab | one-person game | **TWO PLACES** Character › Deals |
| Power › The country | Armed forces | world.forces | Power › The country; Events › See how the country is doing | `power/CountryTab.jsx:77` CountryTab | one-person game; known | – |
| Power › The country | What you've set up here (the whole Government panel) | world.government | Power › The country; Events › See how the country is doing | `GovernmentPanel` | one-person game; his own country, any institution | **TWO PLACES** Government, in a game of countries |
| Power › The country | Where you live: Move here, Yes | person.home | Power › The country; Events › See how the country is doing | `HomeHere.jsx:7` | one-person game | **TWO PLACES** Character's header, Schedule home |

### Power › Wars

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Power › Wars | Each war: who is winning, what tips it, who came in, their armies, what happened | world.wars | Power › Wars | `power/WarsTab.jsx:12` WarsTab | a war, or an army of his own; any | **TWO PLACES** the map's war box, War room |
| Power › Wars | Your part: what he sent (Bring them home), Send help, Tell an army, Send money, arms, food or people | warOrders; askAdvisor | Power › Wars | `WarPart.jsx:43` | a war, or an army of his own; a war being fought | – |
| Power › Wars | Your own army and formations | hisUnits | Power › Wars | `OwnArmy.jsx:38` | a war, or an army of his own | **TWO PLACES** My standing › Your own army |

## Cards on the World globe

Only on the World map (the globe). The flat Political map has a card of its own (above). On a phone a card and an open panel take turns: opening one puts the other away.


### Cards on the World globe › A region's card

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Cards on the World globe › A region's card | ✕ Close, the flag, the name, "Played by …" (a shared game) | closes; flags.json, polity names | World › a click on land | `../Selection/Regions.jsx:804` RegionPopup | the World map | – |
| Cards on the World globe › A region's card | Open diplomatic chat | Diplomacy, on that country | World › a click on land | `../Selection/Regions.jsx:849` RegionPopup | the World map; a game of countries | **DEAD** in his kind of game |
| Cards on the World globe › A region's card | Copy name (the country's; the region's further down) | the clipboard | World › a click on land | `../Selection/Regions.jsx:850` RegionPopup | the World map | – |
| Cards on the World globe › A region's card | Country intel (AI) | opens the country's panel on the globe | World › a click on land | `../Selection/Regions.jsx:851` RegionPopup | the World map; a country holds it | – |
| Cards on the World globe › A region's card | Whose puppet it is; Subordinate states: each opens its panel, + how many more | world.politicalActors, puppets | World › a click on land | `../Selection/Regions.jsx:882` RegionPopup | the World map; it has any | – |
| Cards on the World globe › A region's card | Region info: its towns and neighbours | the map's own files | World › a click on land | `../Selection/Regions.jsx:918` RegionPopup | the World map | – |
| Cards on the World globe › A region's card | Sovereign, Controlled by, Status, Claimants | regionOwnershipOverrides, regionSovereigntyOverrides | World › a click on land | `../Selection/Regions.jsx:960` RegionPopup | the World map; they differ | **TWO PLACES** Political map's card (Held by) |
| Cards on the World globe › A region's card | Group control, Relation, Deals | world.groups, deals | World › a click on land | `../Selection/Regions.jsx:986` RegionPopup | the World map; a group holds it | – |
| Cards on the World globe › A region's card | Talk to their leadership | handleTalkToGroup: their leader's chat | World › a click on land | `../Selection/Regions.jsx:1016` RegionPopup | the World map; a group that isn't his | **TWO PLACES** phone › Contacts |
| Cards on the World globe › A region's card | Check in Rostra | openRostraPlace: Rostra › Explore, on that country | World › a click on land | `../Selection/Regions.jsx:1031` RegionPopup | the World map; the social media feature | – |

### Cards on the World globe › A place's card

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Cards on the World globe › A place's card | ✕ Close, its name, its kind | closes; customCities, markers | World › a click on a town or a mark; Search › a town | `../Selection/Features.jsx:330` FeaturePopup | the World map | – |
| Cards on the World globe › A place's card | Owner, Population, Status, Founded, Last changed, Formerly, Events, Location | markers[], customCities, events | World › a click on a town or a mark; Search › a town | `../Selection/Features.jsx:352` FeaturePopup | the World map | – |
| Cards on the World globe › A place's card | Region › its card | opens that region's card | World › a click on a town or a mark; Search › a town | `../Selection/Features.jsx:378` FeaturePopup | the World map; its region is known | – |
| Cards on the World globe › A place's card | "No place was given for this, so it was placed near …" | markers[].approximate | World › a click on a town or a mark; Search › a town | `../Selection/Features.jsx:402` FeaturePopup | the World map; the AI named no place | – |
| Cards on the World globe › A place's card | Accept | the place stays where it was put | World › a click on a town or a mark; Search › a town | `../Selection/Features.jsx:413` FeaturePopup | the World map; the same | – |
| Cards on the World globe › A place's card | Move | the next click on the map puts it there | World › a click on a town or a mark; Search › a town | `../Selection/Features.jsx:428` FeaturePopup | the World map; the same | – |

### Cards on the World globe › A unit's card

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Cards on the World globe › A unit's card | ✕ Close, name, kind, whose, strength, what it is made of | world.units: the old game's units, not the ones he makes in Power (hisUnits) | World › a click on a unit; Search › a unit | `../Selection/Units.jsx:380` UnitPopup | the World map | – |
| Cards on the World globe › A unit's card | Unconfirmed contact | units[].covert | World › a click on a unit; Search › a unit | `../Selection/Units.jsx:421` UnitPopup | the World map; a unit seen by chance | – |
| Cards on the World globe › A unit's card | Posture, Orders, Status, Location, Detected | units[].order, events | World › a click on a unit; Search › a unit | `../Selection/Units.jsx:452` UnitPopup | the World map | – |
| Cards on the World globe › A unit's card | Request orders: the box, Request orders | puts an Action in the list (actions.json) | World › a click on a unit; Search › a unit | `../Selection/Units.jsx:469` UnitPopup | the World map; his country's unit | – |
| Cards on the World globe › A unit's card | Disband → Disband? | takes it off world.units | World › a click on a unit; Search › a unit | `../Selection/Units.jsx:502` UnitPopup | the World map; his country's unit | – |

### Cards on the World globe › A country's panel

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Cards on the World globe › A country's panel | Its flag: Change flag, Set flag | GameFlagPicker → flags.json | A region's card › Country intel, or a subordinate state | `../Selection/CountryPanel.jsx:456` CountryInfoPanel | the World map | – |
| Cards on the World globe › A country's panel | Related Events: search, Filters (by importance), Show more events | events | A region's card › Country intel, or a subordinate state | `../Selection/CountryPanel.jsx:487` CountryInfoPanel | the World map | **TWO PLACES** Events |
| Cards on the World globe › A country's panel | What this country is (tags) | tags.json | A region's card › Country intel, or a subordinate state | `../Selection/CountryPanel.jsx:582` CountryInfoPanel | the World map; any | – |
| Cards on the World globe › A country's panel | Alternative names; Sovereign regions; Controlled, not sovereign; Under foreign control; + more | aliases, regionOwnershipOverrides | A region's card › Country intel, or a subordinate state | `../Selection/CountryPanel.jsx:596` CountryInfoPanel | the World map | – |
| Cards on the World globe › A country's panel | Advisor Report / Regenerate Report | an AI request; the report is kept on the device | A region's card › Country intel, or a subordinate state | `../Selection/CountryPanel.jsx:680` CountryInfoPanel | the World map | – |
| Cards on the World globe › A country's panel | Stats | Power › The country (a game of countries: the country drawer) | A region's card › Country intel, or a subordinate state | `../Selection/CountryPanel.jsx:683` CountryInfoPanel | the World map | **TWO PLACES** Power › The country is the same country's figures |
| Cards on the World globe › A country's panel | Open Diplomacy | Diplomacy | A region's card › Country intel, or a subordinate state | `../Selection/CountryPanel.jsx:687` CountryInfoPanel | the World map; a game of countries | **DEAD** in his kind of game |

## Screens of a game of countries

None of these opens in his kind of game: they stay as they are. One row each.


### Screens of a game of countries › Their screens

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Screens of a game of countries › Their screens | Country drawer: the country's statistics, advanced statistics | countryStats; opened by the flag on the bar, or a country's panel › Stats | see each row | `countryPanel.jsx:11` | a game of countries | **DEAD** in his kind of game (it opens Power › The country instead)<br>**TWO PLACES** Power › The country |
| Screens of a game of countries › Their screens | Character › Politics: parties, elections, institutions | politicalActors; Character › Politics | see each row | `character.jsx:505` | a game of countries; a person's game without the flat map | **DEAD** in his kind of game (`canBrowsePolitics` needs `!powered`)<br>**TWO PLACES** Power |
| Screens of a game of countries › Their screens | Diplomacy: Conversations, Secret channels, Intelligence, groups | chat.json, intercepts.json; Bar: Chat, a country's card, a notification | see each row | `chat.jsx:5068` | a game of countries | **DEAD** in his kind of game (`if (onPhone) return null`)<br>**TWO PLACES** phone › Messages |
| Screens of a game of countries › Their screens | Notification centre | what is new; Bar: the bell | see each row | `chat.jsx:5899` | a game of countries | **DEAD** in his kind of game<br>**TWO PLACES** phone's lock screen |
| Screens of a game of countries › Their screens | Laws | world.laws; Bar: Laws (desktop) | see each row | `laws.jsx:220` | a game of countries | **DEAD** as a screen of its own in his kind of game; its parts are in Power › Votes and laws<br>**NOT ON PHONE** |
| Screens of a game of countries › Their screens | Government | institutions, politicalActors; Bar: Government (desktop) | see each row | `government.jsx:230` | a game of countries | **DEAD** as a screen of its own in his kind of game; its parts are in Power › The country<br>**NOT ON PHONE** |
| Screens of a game of countries › Their screens | War room: the front, the troops, orders, its rail of tools (warRoomRail.jsx, Map/WarRoomTools.jsx) | world.fronts, units; the red disc | see each row | `warRoom.jsx:1041` | a game of countries; his country's troops on a battlefield, fronts on | – |
| Screens of a game of countries › Their screens | After-action report | fronts' engagements; by itself after a battle | see each row | `afterAction.jsx:110` | a game of countries; fronts on | – |

## Code no screen draws

Not in any game. Listed so that nobody moves it.


### Code no screen draws › Never drawn

| Screen, tab | Part or button | Reads → does | How he gets there | File, component | Shows when | Marks |
|---|---|---|---|---|---|---|
| Code no screen draws › Never drawn | Scenario fronts | nothing imports it | nowhere | `ScenarioFrontsPanel.jsx:-` | never | **DEAD** |
| Code no screen draws › Never drawn | Scenario military | nothing imports it | nowhere | `ScenarioMilitaryPanel.jsx:-` | never | **DEAD** |
| Code no screen draws › Never drawn | SophieTab | nothing draws it | nowhere | `sophieTab.jsx:-` | never | **DEAD** |
| Code no screen draws › Never drawn | TickIcon | nothing draws it | nowhere | `rostraParts.jsx:-` | never | **DEAD** |
| Code no screen draws › Never drawn | NoticeButton | nothing draws it | nowhere | `updates/updateKit.jsx:-` | never | **DEAD** |
| Code no screen draws › Never drawn | The update notices' template | to be copied, never shown | nowhere | `updates/themes/ThemeTemplate.jsx:-` | never | **DEAD** |
