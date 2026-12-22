# War: it happens around you

**22 December 2026 · Claude C · `plan/war`. A plan only: nothing is built, and building waits for the owner's "begin".** Written to fit
[Rise to power](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/stats/docs/integration/stats/framework.md) (Claude A, `plan/stats`).

**In one line:** throw out the war engine and the War Room. Give every country an armed force you can sum up in a sentence, let wars play out by
themselves from those, and let one person change them by what he does.

- [Decisions for you](#decisions-for-you)
- [What's wrong today](#whats-wrong-today)
- [How it plays](#how-it-plays)
- [Armed forces](#armed-forces)
- [How a war plays out](#how-a-war-plays-out)
- [What an order from you does](#what-an-order-from-you-does)
- [Your own forces](#your-own-forces)
- [What you see](#what-you-see)
- [What your AI is sent](#what-your-ai-is-sent)
- [How it connects to the other plans](#how-it-connects-to-the-other-plans)
- [Build steps](#build-steps)
- [What could go wrong](#what-could-go-wrong)
- [What I disagree with in the framework](#what-i-disagree-with-in-the-framework)
- [For whoever builds or reviews this](#for-whoever-builds-or-reviews-this)

## Decisions for you

| | Question | My pick |
|---|---|---|
| 1 | Replace the war engine, or fix it? | **Replace it.** You lose the wiggling front line, the troop dots and the War Room. Wars become quick, fair and the same however you skip |
| 2 | Turn today's war engine off in 6.6 until then? | **Yes.** It's one switch in the scenario file, so it only affects new games. The story moves the map in the meantime |
| 3 | Does the game decide how a war goes, and your AI tells it? | **Yes.** Your Actions still beat both |
| 4 | Is there luck in a war? | **No.** The surprises come from people: allies, governments and you |
| 5 | Can a country with nuclear weapons be invaded? | **Only if you write it.** Otherwise a war stops at its border |
| 6 | Can you lose your own forces? | **They get worn out and come home.** Nobody with a name dies, and no machine is lost, unless you write it |
| 7 | Which wars are already on when 2016 starts? | **Yemen, eastern Ukraine and Syria,** all three stuck, as they were. After that they go where the sums take them |
| 8 | Is the extra text to your AI all right? | **Yes.** Nothing with no war on, about 1,500 characters a skip with a war you're in, 2,600 at the very most |

## What's wrong today

Everything here was run on the game's own code and map, with no AI. The numbers are in [measured.md](measured.md).

| What | What happens |
|---|---|
| **Everyone is equally strong** | While Britain is at peace, no country in 6.6 has an army figure. Kuwait gets 54 troops to Iraq's 36, and Nepal takes 5 regions off India |
| **The same war comes out differently** | Germany attacks Poland for 180 days. In one skip Poland keeps 4 regions. In six short skips it keeps 1. Cut another way, it keeps none |
| **Wars overseas don't happen** | Britain against France, or America against Iraq: nothing moves, ever |
| **It overrules your Actions** | Write that Warsaw falls and the engine throws it out, because no troops are near enough |
| **The news isn't told** | While Britain is at peace, the AI writing your news isn't told what the engine did on the map |
| **2016 has no wars in it** | Yemen, Ukraine and Syria are in the scenario's words, but no war is recorded |
| **It's built for a general** | Generals, routes, rehearsals, 17 tools. You're one person, and with nobody commanding, nearly half of its code never runs |

**What works and stays:** the record of who is at war with whom, allies being called in, peace terms, missiles and bombs drawn on the map, and
land changing colour when it changes hands.

## How it plays

You're a citizen in London. This war is made up. The dates and results are what the plan's sums give.

**4 March 2017. Iraq goes into Kuwait.** You didn't start it and nobody asks you to fight it. Your news says so, and the map shows it.

**Left alone:** Iraq takes a region on day 10, another on day 14 and a third on day 22. That's half of Kuwait. After 12 weeks Kuwait has had
enough and asks for peace.

**What one person can do about it:**

| Where you are in the climb | What you do | What comes of it |
|---|---|---|
| **Nobody yet** | You send your own 40 robots to Kuwait City | They slow Iraq by a few days. It's not enough by itself, and people notice who sent them |
| **The man behind a leader** | You get the Prime Minister to send a brigade, on day 15 | Iraq gets two regions, not three. Kuwait holds on until week 16 |
| **Both** | The robots and the brigade | Iraq is still stuck on one region six months later |
| **In charge** | You run Britain. "Send the lot, and throw them out of Kuwait" | It's done. What it costs you at home is on you |
| **Any of them** | An Action: "On 2 May the Iraqi army leaves Kuwait" | It leaves on 2 May |

You never move a unit. You decide what you're putting in, and read how it went.

## Armed forces

This is the part that needed the biggest change. Today a country has 13 military figures, war supplies and war weariness, and in your game none of
them is filled in. The plan has **three, and how worn out they are:**

| | What it means | How it reads |
|---|---|---|
| **Size** | How many people it has under arms | tiny, small, medium, large, huge |
| **Quality** | How well trained, armed and led they are, 0 to 100 | poor, ordinary, good, excellent |
| **Reach** | How much of it can fight far from home, 0 to 100 | home only, the neighbours, anywhere |
| **Condition** | Fresh or worn out, 100 to 0. This is what a war uses up | fresh, tired, worn, broken |

Plus yes or no: does it have nuclear weapons?

You'd see: *"Britain: a medium-sized army, excellent, can fight almost anywhere. Fresh."* The numbers are one tap away.

**Where they come from.** All 202 countries are written into the 6.7 scenario once, so nothing is asked of your AI. Size comes from real 2016
figures. Quality and Reach are my judgement, and you can change any of them.

| Place | Size (thousands, 2016) | Quality | Reach | Nuclear | Reads as |
|---|---|---|---|---|---|
| United States | 1,348 | 85 | 98 | yes | Huge, excellent, fights anywhere |
| China | 2,695 | 60 | 40 | yes | Huge, good, strongest near home |
| Russia | 1,454 | 60 | 50 | yes | Huge, good, reaches its neighbours and a bit further |
| United Kingdom | 150 | 80 | 65 | yes | Medium, excellent, fights almost anywhere |
| Saudi Arabia | 252 | 45 | 20 | no | Large, ordinary, stays near home |
| European Union | none of its own | | | | Each member has its own army. France has 306 and Germany 179 |

*Sizes: World Bank, armed forces with paramilitary, [2016](https://geofactbook.com/fact/active-military-personnel/2016)
([the series](https://data.worldbank.org/indicator/MS.MIL.TOTL.P1), CC BY 4.0). Quality and Reach are first guesses, for trying the sums.*

**What changes them:** a government spending more or less, a law, years of peace, a war, and you. Sell an army your robots or your software and its
Quality goes up. That's a contract for your company and a reason for its ministers to like you.

## How a war plays out

```mermaid
flowchart LR
  F["Both sides' forces<br/>size, quality, reach, condition"] --> D["Each day: who is stronger<br/>where they're fighting"]
  A["What each government wants<br/>attack, hold or leave, and how much it puts in"] --> D
  H["Help: allies, and you"] --> D
  D --> M["Ground changes hands"]
  D --> C["Both armies get more worn"]
  M --> S["People at home<br/>back it or turn on it"]
  C --> D
  S --> E["It ends"]
  M --> E
  X["Your Action"] ==> M
```

1. **Each government has an aim:** attack, hold or leave, a place it's after, and how much of its army it's putting in (small, medium, large, huge).
2. **Each day the two sides are weighed up.** Size and Quality count most, then how fresh they are and how much they're putting in. Defending your own
   ground counts half as much again.
3. **The stronger side takes ground,** up to three regions at once, towards what it's after. An even fight goes nowhere.
4. **Both sides wear out,** the weaker one faster. A worn-out army stops attacking until it's mended.
5. **A country that's losing its own land** puts in everything and calls people up. They're raw, so it gets bigger but not much better.
6. **If there's sea in between,** the attacker has to land. It needs Reach, and enough to win on the beach. If it hasn't, nothing happens.

**It's the same however you skip.** It's worked out a day at a time from what's saved, with no luck in it. I tried 15 wars, each cut five ways, and every
one came out identical.

### How it starts

- It was already on when the scenario began.
- A government decides to. Your AI can write that, with a reason from what's already happened.
- You order it where you're in charge, or your Action says so.

From that day on, the game works out how it goes.

### How it ends

- **Beaten:** its capital is gone and its army is broken, or it has no land left.
- **Had enough:** its people stop backing it (Support under 25), and its government asks for peace.
- **Gone quiet:** nobody has gained anything for six months. The line stays where it is, it costs little, and it can flare up again.
- **You end it:** by an order where you're in charge, by getting to the person who decides, or by an Action.

Then either each side keeps what it holds, or the old border comes back. The people running both countries settle which, so that's somebody you can get to.

## What an order from you does

You tell JAX in your own words. There's nothing to press.

| Who you are | What you can order | What happens |
|---|---|---|
| **A citizen** | Your own people, machines and money | It's done the next day. "Send £5 million of drones to Kuwait" is help, and it counts |
| **The man behind a leader** | You tell them what you want | They do it if your grip is good enough, in their own name. If not, they say why |
| **In charge** | Your country's army | It's the aim from the next day: "Attack", "Hold the line at Basra", "Bring them home" |

**An order and an Action are different, as they are now.** An order says what to *try*, and the war decides how it goes. An Action says what
*happens*. "Take Basra" to JAX sends the army at it. "We take Basra on 3 May" as an Action takes it on 3 May, and the war carries on from there.

## Your own forces

Your company's guards, a private army you've hired, or machines you've built. They work like a country's, only smaller: how many, how much each one counts
for, how far they can go, and how worn they are.

- **The scenario says how much each one counts for.** The engine only knows "40 of these, each worth 50 soldiers". It never knows what a robot is.
- **Send them to a place or a side,** or bring them home. They show on the map where they are.
- **They join in the same sums,** so 40 good machines matter to Kuwait and barely register against China.
- **They get worn, not killed.** Too worn and they come home to mend.
- **Powers stay Actions.** If you step into a war yourself, write what you do and it happens. No sum decides what you're worth.

## What you see

**The map.** Land in the colour of whoever holds it. The place being fought over is striped. A small mark names the war. Your own people are where you sent them.

**One Wars page,** in place of the War Room. A few lines for each war, the one you're in first:

> **The Gulf War** · since 4 March
> **Iraq is winning, slowly.** It has more troops and it's putting more into them. Its army is getting tired.
> Iraq holds 2 of Kuwait's 6 regions. It's after Al Ahmadi next.
> At home: Iraqis are grumbling. Kuwaitis are behind it.
> **You:** 40 robots at Kuwait City, fresh.
> *Who decides: Iraq's president · Kuwait's emir · for Britain, the Prime Minister*

No table, no bars, no units. Tap a reason to see the number behind it. Tap a name to go to that person.

**After a skip,** the war is in your news only if it changed or you're part of it. Wars far away get one line now and then.

## What your AI is sent

| | Added to a skip | Added to an Advisor message |
|---|---|---|
| No war anywhere | 0 | 0 |
| Three wars far away | 1,080 | 790 |
| One you're in, and three far away | 1,520 | 1,300 |
| The most it's ever sent | 2,590 | 2,370 |

- Counted from the draft wording at the end. A skip is about 133,000 characters today and an Advisor message about 187,000.
- **Once Britain is at war it's far less than today.** The current rules for orders are 5,800 characters, with up to 14,600 of battlefields on top.
- **No extra AI requests.** Today your Action in a war can cost one more, to fight the period again. That goes.

## How it connects to the other plans

| Plan | War needs from it | War gives it |
|---|---|---|
| **Stats** (Claude A) | Support, and money for the army | Pushes in the same four words: Support down each month at war, more when losing. Economy down where the fighting is. A lift for winning |
| **Politics** (Claude B) | Who decides on war and peace, and whether they listen to you | Who's winning and why. Land taken. A country taken by force goes to grip 100 |
| **Robots** (Claude B) | How many, where, and what each counts for | Something worth sending them to |
| **What people want** (Claude C) | Leaders with a reason to want a war, or peace | A reason to want something |
| **Business** | What you sell to an army | Contracts, and a country that needs you |

## Build steps

You play each one before the next starts.

0. **Switch the old engine off in 6.6** (if you say yes to 2). A line in the scenario file.
1. **One war, watched.** Every country's armed forces, the sums, the three wars of 2016, the map, a plain Wars page, and your Actions beating all of it.
   *You can play:* skip a few months and see if the news and the map agree. Then write an Action that starts a war or frees a town. **It needs none of
   the other plans,** so it can be tried alone.
2. **Your part in it.** Orders through JAX, help, and your own forces. *You can play:* send your people somewhere and see it change how the war goes.
3. **What it does to a country.** Support, the economy, allies, leaders who start and end wars, blockades, army contracts. *You can play:* talk a
   president out of a war, or lose one and watch your government wobble. It needs stats and the first step of politics.
4. **Take the old one out.** The war engine, the War Room and everything only they used: about 40,000 lines. It goes with "remove country play".

## What could go wrong

| Risk | What the plan does |
|---|---|
| **The AI tells a battle that didn't happen** | It's told the dates and results as facts, and told to add none. If it does anyway, the map stays right and the news is wrong. Look for this first |
| **The numbers feel wrong** | They're first guesses. My sums take three weeks over half of Kuwait, when in 1990 the whole of it took two days. Step 1 is for tuning |
| **An Action in the middle of a skip** | From that day on your Action wins, and the days after it are worked out again. The news for those days gives no other results |
| **Wars get dull with no luck** | Allies, leaders and you are what changes them. If it's still dull, a little luck is easy to add, and hard to take out |
| **You miss the moving front line** | A striped region is plainer. It's the one real loss, so decide 1 with that in mind |
| **A war you're in while running a country eats your game** | It's one block of news a skip, and JAX can look after it |

## What it won't do

- No units, generals, routes, supply lines, weather, fortifications or rehearsals.
- No count of the dead made up by the game. The story can say losses were heavy.
- No draft into the army and no bombs on your home, unless you write it.
- No war started just to trouble you.

## What I disagree with in the framework

1. **Pushes hardly move anything.** The framework's sum adds a push to where a stat is heading, not to the stat. I ran it: a "medium" push every month
   for a year takes Support from 45 to 42. "Huge" every month for three years still doesn't reach the crisis at 25. No war, scandal or law could
   ever bring a government down. If the push lands on the stat itself, a year of "large" brings it to 20. This affects politics as much as war.
2. **One Military number can't fight a war.** On a scale of 0 to 100, China and Estonia can't be 420 times apart. Keep Military as the word people
   see, worked out from Size, Quality and Reach underneath.
3. **Nothing in it starts a war.** It says the AI may only add small surprises that move no borders. I'd let the AI write that a government starts or
   joins a war, with a reason, and never let it decide how the war goes.
4. **War shouldn't wait until step 6.** Watching a war needs none of the others. And the old engine is on today, overruling your Actions, so at
   least switch it off first.
5. **"Light everywhere else" isn't needed for war.** One set of sums does every country in a few thousandths of a second. Only the telling should be light.
6. **Supplies and weariness should go.** An army running short is Condition. People being sick of a war is Support. That's two fewer numbers, and
   two fewer lines on the map of the whole game.

---

## For whoever builds or reviews this

### Claude A's nine questions
1 [Armed forces](#armed-forces) · 2 [How a war plays out](#how-a-war-plays-out) · 3 [Orders](#what-an-order-from-you-does) · 4 [Your own forces](#your-own-forces) ·
5 the War row, below · 6 what stays and goes, below · 7 the six places, in the table of forces, and disagreement 5 · 8 [What you see](#what-you-see) and
[what the AI is sent](#what-your-ai-is-sent) · 9 [step 1](#build-steps).

### The War row, as I'd write it
| System | Reads | Gives back |
|---|---|---|
| War | Forces (size, quality, reach, condition, nuclear), Support, who decides and whether they'll listen, allies bound by treaty, money for the army, his own forces and orders | Who is at war, who is winning and why, land taken, how it ended, forces' condition, pushes on Support, Economy, Stability and trade |

**Wrong or missing now:** Support is not read, so nothing at home can end a war. His own forces and orders are not there. How a war ended is not given back.
"Pushes on military" should be Condition. Supplies and weariness go.

**The pushes,** a month: at war, Support small down; losing, medium; own land taken, large, and Stability medium. Fighting on its own land, Economy medium
down; blockaded, Economy and trade medium. Won, Support large up once; lost, large down once.

### Why replace and not repair
- A skip must give the same war however it is cut. Today's doesn't: its staffs decide on the first day of every run and every ten days after, and call up
  troops by the run. That is in the middle of `engine.js`, not at its edge.
- It takes 24 to 41 seconds for six months of one war on this machine. The new sums take 1 to 45 thousandths of a second for a year.
- With nobody commanding, 9,699 of its 18,356 lines of code run. What's left simulates troops nobody will see.
- **Against replacing:** it is well tested, its line looks good, and with real figures its results were believable. If the owner wants the line kept, the
  repair is: figures for every country, staff decisions by the calendar and not by the run, and fronts that open across the sea by themselves.

### What stays and what goes
Counted by file name, tests left out. **Prove each is unused before deleting it.**

| | Lines | |
|---|---|---|
| `src/runtime/fronts` | 25,600 | **Goes, but for about 1,700:** `worldGrid` (which regions touch, and the sea), `climate`, `weather` and `frame` (the map's seasons and the map editor read them), `beams` and `heldRegions` |
| `airStrike` in that folder | | The strikes the map draws (`runtime/strikes.js`) stay. Its bombing of troops goes |
| `src/runtime/naval` | 1,220 | Goes. A blockade becomes something a country with Reach can do |
| War Room | 5,050 | Goes. One Wars page instead |
| Front, sea battle, air and transport layers on the map | 5,810 | Goes, but for what draws strikes |
| The AI's side (`AI/front*`, `foreseenFronts`, `navalPrompt`, `nativeFrontLedger`) | 4,790 | Goes |
| Military figures, mustering, war resources, weariness, war settings | 1,620 | `militaryStats` becomes the forces. The rest goes |
| War record, endings, peace terms, allies | 3,570 | **Stays.** Trimmed of what a country's player answered |

### The records
```
world.forces = { "<country>": { size, quality, reach, condition, nuclear, called } }     size in thousands
world.hisForces = [{ id, name, count, each, reach, condition, at, side? }]               each: how many soldiers one counts for
world.wars[] gains { aims: { "<country>": { aim, place, effort } }, going: { regionId: { by, km } }, help: [{ from, side, by, thousands }], since: <last gain>, news: [{ date, by, place }] }
```
Who holds a region stays where it is now (`regionOwnershipOverrides`, `regionSovereigntyOverrides`). Everything a day needs is in the save, so nothing is
decided "as a skip begins". Undo and rewind come with it.

### In a skip
1. The game runs each war day by day over the period from the save, before the story is asked for (where `forecastTurnFronts` is now), and hands the AI
   what happened, by date.
2. The AI writes `warChanges` only for his Actions and for what a government decides in an event.
3. The game puts those in on their day and works out the days after it again. His Action first, always.
4. Ownership, the war record and the news lines are written from that.

A government's own decision (attack, hold, leave, ask for peace) is made by the sums where nobody writes one: attack while it's ahead and backed, hold when
even, ask for peace under 25 Support.

### Draft wording, as counted
A skip, 798 characters and then the wars:

> [Wars] The game settles these wars. What stands here happened, on these dates: tell it, and give no battle, capture, retreat or ending of your own. His
> Action comes first: from its day on, tell the war as his Action leaves it, and give nothing listed here after that day. Write warChanges, one a line, only
> for what his Action does or what a government in one of your events decides: start | attacker | defender | why, from what has happened · aim | war | country |
> attack, hold or leave | place | small, medium, large or huge: how much of its army · place | war | place | who holds it now | date (his Action only) ·
> help | war | country | what, or his force by name | size · end | war | how it stands: each keeps what it holds, or the old border

A war told in full, 440:

> The Gulf War, since 4 March 2017. Iraq attacks, putting in half its army; Kuwait holds, putting in everything. Iraq is winning, slowly. Why: more troops;
> putting more into it. Against it: its army is tired. 14 March: Iraq took Al Jahrah. 20 March: Iraq took Hawalli. Now: Iraq holds 2 of Kuwait's 6 regions,
> next is Al Ahmadi. At home: Iraqis grumble, Kuwaitis stand behind the war. His part: 40 robots at Kuwait City since 14 March, fresh.

One far away, about 95: *Yemen, since 2015: Saudi Arabia against the Houthis. Nobody is winning. Nothing changed hands.*

The Advisor, 511: how to write an order of his (`[WAR] aim`, `help`, `end`, `[FORCE] send`), that an army's orders are only written where he runs that country
or its leader does as he asks, and that what comes of it is the next skip's to tell.

### Also found
- The Shanghai Cooperation Organisation is a `security_alliance` in 6.6, and `alliances.js` binds every full member of one to defend every other. So a war
  on Russia calls in China. Its real treaty doesn't.
- 6.6 has no groups, so Yemen's and Syria's sides need writing in with the wars.
- Aircraft, navies and all three kinds of transport are switched off in 6.6, so Britain can't reach a war at all today.

### Questions for a reviewer
1. Is a war told by region enough on a map this size, or does a big region (a Russian oblast) need to be taken in halves?
2. An Action in the middle of a skip makes the days after it be worked out again, after the AI has written. Is "give no results after it" enough?
3. Should help from him wait for the skip to size it (as Claude B's votes do), or be sized by JAX when he sends it?
4. Do forces belong on their own (`world.forces`), or inside whatever holds the six stats?
5. As a player: what's dull or missing?
