# Every screen, and where it goes

*Step 2 of [one look for every screen](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/one-look/plan.md). 24 December 2026, Claude C and C2, on trunk `82b1b5df`. Nothing is moved by this: it is so that nothing is lost when it is.*

**The whole list, part by part, is [every-part.md](every-part.md)** (C2's): 20 screens, 111 tabs, 585 parts, each with what it reads, what it does, how he gets there and where its code is. She walked them in the running game, on a computer and a phone; its top says which parts she couldn't see there.

## What it shows
1. **On a phone held upright, Household, Week Planner and Science can't be opened:** there is no button for them, and 76 parts are out of reach. Turned on its side (on a screen wider than 700) the computer's
   whole bar is there, and they open. The Inner Circle opens only from one of his people, on the World map or through a link.
   - **Two buttons there do nothing:** "Household record" and "Plan a date" on a person's page shut the page and show nothing, and can leave the map's card hidden until he opens another country or the phone.
     Put right with People and Plan, which open on a phone.
2. **186 parts are shown in two places or more.** Most only show one record twice. These become one:

| Twice now | One, in |
|---|---|
| Somebody: a page in the Inner Circle, a record in the Household, a card in the phone's Contacts, a card in Power | **People**, one page |
| What happened with them: Household's Chronicle, the page's "What's happened", the phone's Memories | **People**, on their page |
| Agreed nights: Lovers & Log's "Standing arrangements", the Shadow Ledger's "Arrangements" (two records) | **People**, on their page |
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

3. **Some are two records, not one shown twice.** A change to one isn't seen in the other, so they are joined with care: first shown on one page, each from where it is kept, and nothing of either thrown away.
   What happened with somebody (four of them), what she likes and won't do, how they feel about him, a lover's partner and whether it's over, tattoos and piercings, the three Mirrors, an enemy, an Advisor's
   contact, where he lives, a country's money, and starting a business (three forms that make three different things). Each with its keys: every-part.md, "The pairs that are really separate records".
4. **One thing nobody would find:** pressing his name by the date opens Character, and nothing says so.
5. **23 parts are never drawn in his kind of game.** They are for games of countries and stay there, or no screen draws them at all.

## Where everything goes
| Button | Page | From | 
|---|---|---|
| **You** | Overview | Character: Overview and the header's stats |
| | Body and looks | Character: Body & Health; his own marks, from Household: Personal life |
| | Powers | Character: Powers |
| | Things | Character: Possessions (outfits, suits), Properties |
| | Work and study | Character: Education & Work |
| | Who you are | Character: Identities |
| | The Mirrors | Character: The Mirrors. Each one's page is hers under People, and this leads there |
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
| **Power** | as it is | Power, and the Advisor's report on a country, now only on the World globe's panel |
| **Science** | Research | Science: Tree, Research, Labs & scientists, Discoveries, Rivals, Settings |
| | Workshop | Character: Workshop |
| | Robots and AIs | Character: Robots, and the AIs of Workshop |
| | Projects | Actions and Projects: Projects |
| **Plan** | The week | Week Planner; Character: Schedule |
| | Actions | Actions and Projects: Actions, with the standing goal |
| | Promised | Character: Decisions, Storylines |
| | What changed | every "Changes" list |

**Their own, as now:** the windows that open by themselves (setting up an AI, the update notice, another AI answered), the map, the time panel, Events, the Advisor, the phone with everything in it, Rostra (inside the phone), the game menu, its settings and what opens from it, an interactive event, and the scene screen (Claude B's).

**For Claude A:**
- Whether Properties is a page of its own under You, and whether the book goes with the ledgers or with People.
- **Government Finances** in his game is a treasury in his own name, "Not assessed", in 2026 dollars, not Britain's. It is left out of Power here. Is it wanted at all?

## Found on the way, and not put right here
- Power's "Another country" lists JAX, and countries that have lost all their land.
- The window for setting up an AI says time skips "fall back to canned events" without one (`apiSetupPrompt.jsx`). They don't: a skip stops and says no model can answer.
- Ending an affair doesn't change what her own card says of it.

## The links, once each screen is on the window
A person, a company, a place, a law, a vote and an event each have one kind of link (`GameUI/window/Link.jsx`), and Back goes where it was pressed. Today only some of these exist, each by a way of its own: a person to the Inner Circle (`personOpen.js`), a country to Power (`openPower.js`), a page of Character (`characterTabs.js`), an event (`turnReveal.js`). A company can only be opened by its page, not by itself: that comes with Business.
