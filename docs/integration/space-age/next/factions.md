# Factions: people up there who want something of their own (step 5)

**27 December 2026 · Claude, "Build factions in space" · `claude/project-thread-d03c50`.** Built on `space/one-map` `088c1f563`. New games only.

## For the owner
Colonies, companies and countries up there now come to want something of their own. They ask for loads of food, metal or fuel, and for things like a council or a dock. You give it, trade it or say no, and each answer says what it does before you press it. Happy ones bring you more. Unhappy ones stop work for a season, and at the worst say a year ahead that they will leave. They never attack, and those who left can be won back. The Factions tab is there from the first day of a new game and says who will come and why.

## How it plays
- **Five kinds.** Companies, once his rockets have carried for others for a year. Groups of countries, once two have a base on the Moon. The people of a city of 50,000, or of a town that has gone hungry for a year. People born round other stars, sixty years after the first came there. And those behind a governor who was forgotten, below.
- **Goods first.** Their first wish is for loads of one of the lines: companies want fuel, countries want metal, people want what they go shortest of, by the size of what is theirs. It comes out of the store of their star first, and the Earth sends the rest at its price. Goods are asked for again after five years; every other wish comes once.
- **Light.** One of them asks in a month at most, and two wait at once at most, beside the governors' own questions. Two and a half years lie between two wishes of the same people.
- **On strike** their goods stop as well as their money: what they have over stays with them, and their own needs are met. Ninety days, and not again for two years.
- **Leaving.** Said at least 366 days before, never in the skip it is said in, never in their first five years. Nova Prime is never one of them. What left stands where it stood, in sea green on a world and in the galaxy. It costs him nothing, needs nothing of his stores, and trades a fifth.
- **A leader of their own** is one who grew up there: he or she takes the post of whoever governs it for him.
- **A rich find** between two of his colonies (`surprises.js`) is felt by those who speak for themselves: +6 for getting it, +2 for sharing, -6 for losing it.

- **A forgotten governor.** Whoever governs a region of the galaxy (a person, not an AI) wants to hear from him now and then: a visit, a yes to what they ask, or a present, once in eight years. After eight years with nothing they lose a point of loyalty a month, and "What you need next" and their card say so. About five years later those they govern stand behind them as a faction, and about three years after that they leave, with a year's warning like all the others. They take the region and his colonies round its stars, never the Sun's own worlds and never Nova Prime. A present costs a year of their pay, £24m, and helps at once; so does another governor. Once content, they are no faction any more. Those who left are won back as any other.

## Where it is
- `theirs.js`: the record, the wishes and what each does. `factions.js`: how they come about, ask, strike, go and come back. `Factions.jsx`: the tab. Numbers: `FACTION_DIALS` in `dials.js`.
- `economy.js`: `flowOf` knows strikes and those who left; `coverFor(world, colony, line, date)` is `coverAt` for one colony; `goodsFor` and `withGoods` take any line out of store, and `metalFor` and `withMetal` use them.
- `settled.js`: a holder of the kind `left`, whose `name` is the faction's id. `governors.js`: `feelsForgotten`, `presentFor`, `withPresent`, and the loss in `moods()`; a sector's post keeps `seen` and `gift`. Numbers: `FACTION_DIALS.governor`. Those who left are no longer governed, built for or paid for.

## Tests
- `factions.test.js`, 21 tests: a year in one skip, in months, weeks and days is the same record and money, with a strike and a warning in it; every wish given, traded and refused; Undo.
- All of the space age and its screens: 366 pass.
- Not run: the full suite. `i18nCatalog.test.js` fails until the strings below are in the catalogue.
- In the game (Chromium): a new game, the tab on its first day; a game set forward to 2046 with six of them, two asks answered by pressing, a town on Mars and two regions that left. Not in Firefox, and no skip pressed in the game itself.
- AI requests: unchanged. The space line and the galaxy Advisor's sheet leave the factions out, and tests hold them to that.

## For the notice
Title: **They speak for themselves**
- Colonies, companies and countries up there come to want something of their own: loads of food, metal or fuel, a council, a dock.
- Give it, trade it or say no. Each answer says what it does before you press it.
- Happy ones bring you more. Unhappy ones stop work for a season, and may say they will leave, always a year before.
- Somebody who governs a region of the galaxy for you wants to hear from you now and then. Forget them for years, and those they govern stand behind them.
- They never attack. Those who left can be won back.
- Open Space and press Factions.

## Open
- What the AI may be told of them is off and not on this branch. The words prepared before are on `space/next-told`: the space line grows from 457 characters at most to 897, and a message in the galaxy chat is held to 4,500. They must say goods as well before the owner sees them.

## New strings
- They rule themselves
- See who they are
- Those who speak for themselves think better of you for getting it, and worse for losing it.
- Brings you, in trade
- They build here for themselves now, and pay their own way. You get some trade out of it. Win them back and it is yours to build again.
- Carries for others on your rockets, into orbit
- into orbit
- , in trade
- Asks for nothing now
- Once your rockets have carried for others for a year.
- Groups of countries
- Once two countries have a base on the Moon.
- The people of your cities
- People born round other stars
- Those behind a governor
- Let them rule themselves
- Let them go their own way with you
- Pay them to stay
- Send it to them
- Give it to them
- Trade it
- Let them build it
- They go on
- with what is theirs, unless you win them round.
- They want something of their own. None of them ever attacks you.
- Nobody up there wants anything of their own yet. In time they will.
- Happy ones bring you more and grow faster. Unhappy ones stop work for a season, and their goods stop with them. In the end they may leave, and always say so a year before.
- Who may come yet
- Who they will be
- ‹ All of them
- They have gone their own way since
- They have spoken for themselves since
- They bring you
- What they want now
- They
- They are going
- They leave on
- , with what is theirs. A present or a visit can still change their minds.
- Winning them back
- What was theirs stands where it stood. They come back to you as they were, and forget what you refused them.
- Ask them back
- Win them back,
- They will talk to you from
- What you did for them
- before long
- What they think of you
- They like you a little better every month.
- They like you a little less every month.
- It stays as it is.
- What you can do
- Send them a present,
- They like you better at once. Once a year.
- Go and see them, and they remember it for five years.
- Whatever they have of you, their governor has as well. Another governor, one who stands by you, calms them too.
- They like it when one of their own governs them, or somebody you know, and not an AI.
- They say they will leave you
- They feel forgotten, and grow less loyal every month. In the end those they govern stand behind them.
- Governing so far away, they want to hear from you now and then: a visit, a present, or a yes to what they ask.
- They last had something of you on
- They have been there since
- They feel forgotten, and grow less loyal every month. In the end those they govern stand behind them. They last had something of you on
- They feel forgotten, and grow less loyal every month. In the end those they govern stand behind them. They have been there since
- Governing so far away, they want to hear from you now and then: a visit, a present, or a yes to what they ask. They last had something of you on
- Governing so far away, they want to hear from you now and then: a visit, a present, or a yes to what they ask. They have been there since
- Rules itself,
- One region more rules itself now, and trades with you.
- Rules itself
- {{Number}} billion
- {{Number}} million
- Carries for others on your rockets, to {{placeSaid}}
- to {{placeSaid}}
- {{countries}} country with a base on the Moon
- {{countries}} countries with a base on the Moon
- {{filter}}, on {{placeSaid}}
- {{big}} world
- {{big}} worlds
- , on {{placeSaid}}
- Not at work until {{daySaid}}
- {{moneySaid}} a month, in trade
- Leaving on {{daySaid}}
- They {{asksSaid}}
- Once {{people}} people live in one, or a town has gone hungry for a year.
- {{round}} years after the first of them came there. None of them has ever seen the Earth.
- Once somebody who governs a region of the galaxy has heard nothing from you for {{round}} years, and has had enough.
- You get {{moneySaid}}
- The goods they asked for, {{monthSaid}}
- A present, {{monthSaid}}
- You refused them {{thing}}, {{monthSaid}}
- They have gone their own way since {{daySaid}}.
- They have spoken for themselves since {{daySaid}}.
- Win them back, {{moneySaid}}
- They will talk to you from {{daySaid}}.
- Next they will want {{value}}, from about {{monthSaid}}.
- Next they will want {{value}}, before long.
- from about {{monthSaid}}
- Send them a present, {{moneySaid}}
- They can have another from {{daySaid}}.
- Rules itself, {{peopleSaid}}, on {{placeSaid}}
- {{value}} of {{REGION_COUNT}} regions yours
- {{gone}} regions more rule themselves now, and trade with you.
- {{name}}, for {{thing}}
