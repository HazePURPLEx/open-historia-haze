# Every screen, and where it goes

*Step 2 of [one look for every screen](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/one-look/plan.md). 23 December 2026, Claude C and C2, on trunk `82b1b5df`. Nothing is moved by this: it is so that nothing is lost when it is.*

**The whole list, part by part, is [every-part.md](every-part.md)** (C2's): 17 screens, 105 tabs, 533 parts, each with what it reads, what it does, how he gets there and where its code is.

## What it shows
1. **On a phone four screens can't be opened:** Household, Week Planner and Science have no button there, and the Inner Circle opens only on one person, through a link. That is 74 parts he has only at a computer.
2. **175 parts are shown in two places or more.** Most are harmless (a balance on the phone too). These are really two of the same thing, and become one:

| Twice now | One, in |
|---|---|
| Somebody: a page in the Inner Circle, a record in the Household, a card in the phone's Contacts, a card in Power | **People**, one page |
| What happened with them: Household's Chronicle, the page's "What's happened", the phone's Memories | **People**, on their page |
| Agreed nights: Lovers & Log's "Standing arrangements", the Shadow Ledger's "Arrangements" (two lists that don't know each other) | **People**, on their page |
| Lovers and Affairs (the same list, edited in one and shown in the other) | **People** |
| Protection detail, Confidential network, a cult's Chapter duties (one form, three times) | **People**, on whoever does it |
| Cults: edited in Household, shown in each of three ledgers | **People**, a page of its own; the ledgers link to it |
| Starting a business: "Start a business" and "Start a venture" on one page | **Business**, one form |
| Shares: "Listed companies" and "Simulated shares" | **Business**, the market |
| Companies: as a tree (Corporation), as records under it, and as cards (Ventures) | **Business**, one list, one page each |
| Money: Overview, Wealth and the header, with the same sums | **Business**, Money; You keeps one line that leads there |
| His week: Schedule, Week Planner (and the phone's Calendar, which stays) | **Plan**, The week |
| What changed in his records: Schedule, Settings, Household's Changes | **Plan**, What changed |
| His own army: My standing and Wars | **Power**, Wars; My standing leads there |

3. **Two things nobody would find:** pressing his name by the date opens Character, and nothing says so; and on a phone the Inner Circle's list is behind "Back to everyone" on a page he can only reach by a link.
4. **Nine parts are never drawn in his kind of game** (Chat, Laws, Government, the bell and the flag on the bar, the War Room's disc, the old map's legend, the Character screen's two dropdowns, "Talk to"). They are for games of countries and stay there.

## Where everything goes
| Button | Page | From | 
|---|---|---|
| **You** | Overview | Character: Overview and the header's stats |
| | Body and looks | Character: Body & Health |
| | Powers | Character: Powers |
| | Things | Character: Possessions (outfits, suits), Properties |
| | Work and study | Character: Education & Work |
| | Who you are | Character: Identities |
| | The Mirrors | Character: The Mirrors and each one's page |
| | The ledgers | Character: Shadow, Warlord's and Paragon's Ledgers, the book |
| | Settings | Character: Settings |
| **People** | Everyone | Inner Circle's list; Household: Roster; what is due soon |
| | Somebody's page | Inner Circle: a person's page; Household: Her record, Personal life, and hers from Lovers & Log, Affairs, Chronicle, Bloodline |
| | Family | Household: Bloodline, Home |
| | The log | Household: Lovers & Log, Chronicle |
| | Cults | Household: Cults |
| | Settings | Household: Settings |
| | *The Bedroom* | *Claude B's, left as it is* |
| **Business** | Your companies | Character: Corporation, Ventures; a company's own page has its accounts, directors, products, investors, deals and press |
| | The market | Character: Ventures (listed companies, firms for sale) |
| | Money | Character: Wealth |
| | Deals | Character: Deals, Investors |
| | Press | Character: Press |
| **Power** | as it is | Power; Government Finances from Actions and Projects |
| **Science** | Research | Science: Tree, Research, Labs & scientists, Discoveries, Rivals, Settings |
| | Workshop | Character: Workshop |
| | Robots and AIs | Character: Robots, and the AIs of Workshop |
| | Projects | Actions and Projects: Projects |
| **Plan** | The week | Week Planner; Character: Schedule |
| | Actions | Actions and Projects: Actions, with the standing goal |
| | Promised | Character: Decisions, Storylines |
| | What changed | every "Changes" list |

**Their own, as now:** the map, the time panel, Events, the Advisor, the phone with everything in it, Rostra (inside the phone), the game menu, its settings and what opens from it, an interactive event, and the scene screen (Claude B's).

**To settle with Claude A's pictures:** whether Properties is a page of its own under You; whether the book goes with the ledgers or with People; and what a phone's bar shows, as six buttons don't fit beside the phone and the Advisor. The safe way is one button that opens the six.

## The links, once each screen is on the window
A person, a company, a place, a law, a vote and an event each have one kind of link (`GameUI/window/Link.jsx`), and Back goes where it was pressed. Today only some of these exist, each by a way of its own: a person to the Inner Circle (`personOpen.js`), a country to Power (`openPower.js`), a page of Character (`characterTabs.js`), an event (`turnReveal.js`). A company can only be opened by its page, not by itself: that comes with Business.
