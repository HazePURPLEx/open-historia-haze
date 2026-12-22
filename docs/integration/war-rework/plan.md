# Rise to power: war

**22 December 2026 · Claude C · `plan/war`. A plan only: nothing is built, and building waits for the owner's "begin".** It's the war half of
Claude A's [framework](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/stats/docs/integration/stats/framework.md) (`plan/stats`), and it uses the stats in his
[stats plan](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/stats/docs/integration/stats/plan.md) (`35135a59`): war keeps no copy of any of them.

**In one line:** wars happen around you. They play out by themselves from each side's armed forces, and what one person does can change them.

Your part is the first half, down to [What could go wrong](#what-could-go-wrong). After that it's [the detail](#the-detail) and the builder's part.

## Decisions for you

| | Question | My pick |
|---|---|---|
| 1 | Replace the war engine, or fix it? | **Replace it.** You lose the moving front line and the troop dots. Wars become quick, fair, and the same however you skip. *The War Room can go: you said so at 21:07* |
| 2 | Turn today's war engine off in 6.6 until then? | **Yes, with one small fix beside it.** The switch is in the scenario file, for new games. The fix makes an Action that takes a place always take it. I tried both together and it works; either one alone doesn't |
| 3 | Does the game decide how a war goes, and your AI tells it? | **Yes.** Your Actions still beat both |
| 4 | Is there luck in a war? | **No,** the same as votes. Surprises come from people: allies, governments and you |
| 5 | Can a country with nuclear weapons be invaded? | **Only if you write it.** Otherwise the war stops at its border |
| 6 | Can you lose your own forces? | **They wear out and come home.** Nobody with a name dies and no machine is lost, unless you write it |
| 7 | Which wars are already on when 2016 starts? | **Yemen, eastern Ukraine and Syria,** all stuck, as they were. After that they go where the sums take them |
| 8 | Is the extra text to your AI all right? | **Yes.** About 400 characters a skip for wars far away, 1,500 for one you're in, 2,600 at the very most |

## What's wrong today

All of this was run on the game's own code and map, with no AI. The numbers are in [measured.md](measured.md).

| What | What happens |
|---|---|
| **Everyone is equally strong** | While Britain is at peace, no country in 6.6 has an army figure. Kuwait gets 54 troops to Iraq's 36, and Nepal takes 5 regions off India |
| **The same war comes out differently** | Germany attacks Poland for 180 days. In one skip Poland keeps 4 regions. In six short ones it keeps 1. Cut another way, none. Now that skips will stop on election days, that matters more |
| **Wars overseas don't happen** | Britain against France, or America against Iraq: nothing moves, ever |
| **It overrules your Actions** | Write that Warsaw falls and it's thrown out, because no troops are near enough. Two separate parts of the game do this |
| **Nobody tells the news** | While Britain is at peace, the AI writing your news isn't told what the engine did to the map |
| **It's built for a general** | Generals, routes, rehearsals, 17 tools. You're one person |

## How it plays

You're a citizen in London. This war is made up, but the dates and results come from the plan's sums.

**4 March 2017. Iraq goes into Kuwait.** You didn't start it, and nobody asks you to fight it. It's in your news and on the map.

**Left alone,** Iraq takes a region on day 10, another on day 14 and a third on day 22. That's half of Kuwait. After 12 weeks Kuwait has had enough and
asks for peace.

| Where you are in the climb | What you do | What comes of it |
|---|---|---|
| **Nobody yet** | Send your own 40 robots to Kuwait City | Iraq is slowed by a few days. Not enough by itself, but people notice who sent them |
| **The man behind a leader** | Get the Prime Minister to send a brigade, on day 15 | Iraq gets two regions, not three. Kuwait holds out until week 16 |
| **Both** | The robots and the brigade | Iraq is still stuck on one region six months later |
| **In charge** | "Send the lot, and get them out of Kuwait" | It's your army and your aim. What it does to you at home is yours too |
| **Any of them** | An Action: "On 2 May the Iraqi army leaves Kuwait" | It leaves on 2 May |

You never move a unit. You decide what you put in, and read how it went.

## Armed forces

This is what needed the biggest change. Today a country has 13 military figures, plus war supplies and war weariness, and in your game none are filled in.
The plan has **three, and how worn out they are:**

- **Size:** how many people it has under arms. *Tiny, small, medium, large, huge.*
- **Quality:** how well trained, armed and led. *Poor, ordinary, good, excellent.*
- **Reach:** how much of it can fight far from home. *Home only, the neighbours, anywhere.*
- **Condition:** what a war uses up. *Fresh, tired, worn, broken.*

You'd read: *"Britain: a medium-sized army, excellent, can fight almost anywhere. Fresh."* The numbers are one tap away.

All 202 countries are written into the 6.7 scenario once, from real 2016 sizes, so your AI is never asked. [The six places](#the-six-places) are below.
Governments, laws, years of peace and wars change them, and so do you: sell an army your robots and its Quality goes up.

## How a war plays out

1. **Each government has an aim:** attack, hold or leave, what it's after, and how much of its army it's putting in.
2. **Each day the two sides are weighed up,** by their forces, how fresh they are, how much they're putting in, who's helping, and whose ground it is.
3. **The stronger side takes ground,** up to three regions at once. An even fight goes nowhere.
4. **Both wear out,** the weaker one faster. A country losing its own land throws in everything it has and calls people up.
5. **It ends** when one side is beaten, when its people have had enough, when the leaders agree, or when you write it. A war nobody is winning goes
   quiet, and can flare up again.

**It's the same however you skip.** It's worked out a day at a time, with no luck in it. I tried 15 wars, each cut five ways, and every one came out identical.

## What an order from you does

You say it to JAX in your own words.

| Who you are | What you can order |
|---|---|
| **A citizen** | Your own people, machines and money. "Send £5 million of drones to Kuwait" is help, and it counts |
| **The man behind a leader** | You tell them what you want. With enough grip they do it, in their own name. If not, they tell you why |
| **In charge** | Your country's army: attack, hold, or bring them home |

**An order says what to *try*, and the war decides how it goes. An Action says what *happens*.** "Take Basra" to JAX sends the army at it. "We take Basra on
3 May" as an Action takes it on 3 May, and the war carries on from there.

**Your own army is the Warlord's path.** A crew and a street stay with turf, as now. Once you've got a private army, it works like a country's: how many, how good, how
far it can go, how worn. Send it to help a side, or make it a side of its own. A town it takes becomes your turf, and a country it takes is yours, grip 100.
Powers stay Actions: step into a war yourself and what you write is what happens.

## What you see

**On the map,** land is in the colour of whoever holds it, the place being fought over is striped, and your people are where you sent them.
**One Wars page** takes the place of the War Room:

> **The Gulf War** · since 4 March
> **Iraq is winning, slowly.** It has more troops and it's putting more into them. Its army is getting tired.
> It holds 2 of Kuwait's 6 regions, and it's after Al Ahmadi next.
> At home: Iraqis are grumbling. Kuwaitis are behind it.
> **You:** 40 robots at Kuwait City, fresh.
> *Who decides: Iraq's president · Kuwait's emir · for Britain, the Prime Minister*

No tables, bars or units. Tap a reason for the number behind it, or a name to go to that person.

## What your AI is sent

| | Added to a skip | Added to an Advisor message |
|---|---|---|
| No war anywhere | 0 | 0 |
| Three wars far away, nothing to do with you | 390 | 340 |
| One you're in, and three far away | 1,520 | 1,300 |
| The most it's ever sent | 2,590 | 2,370 |

Counted from the draft wording. A skip is about 133,000 characters today and an Advisor message about 187,000. Once Britain is at war it's less than today,
which is 5,800 characters of rules for orders and up to 14,600 of battlefields. There are no extra AI requests.

## Build steps

You play each one before the next starts.

0. **Switch the old engine off in 6.6, and make Actions that take a place stick,** if you say yes to 2. The War Room goes with it, as it only opens on a battlefield.
1. **One war, watched.** The armed forces, the sums, the three wars of 2016, the map, a plain Wars page, and your Actions beating all of it. *You can play:* skip
   a few months and see if the news and the map agree, then write an Action that starts a war or frees a town. **It needs none of the other plans.**
2. **Your part in it.** Orders through JAX, help, and your own army. *You can play:* send your people somewhere and see it change the war.
3. **What it does to a country.** Support, the economy, allies, blockades, army contracts, and leaders who start and end wars. *You can play:* talk a president
   out of a war, or lose one and watch your government wobble. It needs the country's sums and "pull the strings".
4. **Take the old one out:** about 40,000 lines, along with "remove country play".

## What could go wrong

- **Your AI tells a battle that didn't happen.** It's given the dates and results as facts and told to add none. If it does anyway, the map stays right and the
  news is wrong. Look for this first.
- **The numbers feel off.** They're first guesses. Mine take three weeks over half of Kuwait. In 1990 the whole of it took two days. Step 1 is for tuning.
- **Wars get dull with no luck.** Then add a little. It's easy to put in and hard to take out.
- **You miss the front line moving.** A striped region is plainer. It's the one real loss, so think about it for decision 1.

**What it won't do:** no units, supply lines, weather or forts. No body counts made up by the game. No call-up, no bombs on your home and no war started just to
trouble you, unless you write it.

---

# The detail

## What I disagree with in the framework

1. *Settled in the stats plan:* a war's harm heals over years and doesn't fade away. In his runs a losing war takes Support from 42 to 28 in six months and 14 in twelve,
   so it can bring a government down.
2. *Settled in the stats plan:* Military is Size, Quality, Reach and Condition, kept as a record of its own.
3. **It doesn't say who starts a war.** The game settles wars and the AI keeps surprises. I'd let the AI write that a government starts or joins one,
   for a reason already in the story, and never how it goes.
4. **War is step 6, after China and Saudi Arabia.** Watching a war needs none of steps 2 to 5, so its first step can go in whenever there's room. The old
   engine is on today and overrules his Actions, so at least switch it off now.
5. **"Light everywhere else" isn't needed for the sums of a war.** One set does every country in thousandths of a second. Only the telling is light.
6. **Supplies and weariness should go.** An army running short is Condition. People sick of a war is Support. Two fewer numbers, and three fewer lines in
   "Every line".
7. **`fronts` shouldn't be reworked.** It should be replaced. Reasons below.

## The War row, as I'd write it

| System | Reads | Gives back |
|---|---|---|
| War | Forces (size, quality, reach, condition, nuclear), Support, `loyalty`, `money`, `friends`, who decides and whether they'd listen, treaties, his own forces and orders | Who is at war, who is winning and why, land taken, how it ended, forces' condition, and the changes below |

**What war reads from the stats:** Support under 25, and the government asks for peace. **Army and police** under 25, and the army won't attack. **Public money** sets how fast an army mends.
**Friends abroad** is how likely a country is to join in where no treaty binds it.

**What war gives them,** in the four words. All of it heals, but for the last row.

| When | Part | How much |
|---|---|---|
| Each month at war | the leader | small down |
| Each month losing | the leader, trust | medium down, small down |
| Each month its own land is held | the leader, order, unity | large, medium and small down |
| Each month fighting on its own land | growth, safety, trade | medium down each |
| Each month blockaded | trade, prices | medium down each |
| At the end | the leader | large up if it won, large down if it lost |
| Land lost for good | growth, unity | lasts, sized by how much of the country it was |

Tried in his own sums on Britain, where Support starts at 42, it falls under 25 after 19 months of a war far away that's going well, 7 months of losing one, and
4 months of being invaded.

**Two things to agree with Claude A.** His plan has Army and police feed Quality. I'd keep Quality as the army's own and let loyalty decide only whether it obeys, so one
thing isn't counted twice. And his "losing war" run used the leader, money and trade: these rows would replace it.

## The six places

| Place | Size (thousands, 2016) | Quality | Reach | Nuclear | At war as 2016 starts |
|---|---|---|---|---|---|
| United Kingdom | 150 | 80 | 65 | yes | Air strikes in Syria and Iraq |
| United States | 1,348 | 85 | 98 | yes | Air strikes in Syria and Iraq |
| European Union | none of its own: France 306, Germany 179 | 77, 66 | 60, 25 | France | Each country decides for itself |
| Russia | 1,454 | 60 | 50 | yes | Syria, and eastern Ukraine through the side it backs |
| China | 2,695 | 60 | 40 | yes | No |
| Saudi Arabia | 252 | 45 | 20 | no | Yemen |

Sizes: World Bank, armed forces with paramilitary, [2016](https://geofactbook.com/fact/active-military-personnel/2016)
([the series](https://data.worldbank.org/indicator/MS.MIL.TOTL.P1), CC BY 4.0), so every country has one. **Quality and Reach are my first guesses.**

## Starts and ends

**Starts:** it was on when the scenario began; a government decides to, in an event with a reason; he orders it where he's in charge; or his Action says so. Allies bound by
treaty are called in, as now.

**Ends:** *beaten*, its capital gone and its army broken, or no land left; *had enough*, Support under 25 and its government asks for peace; *agreed*, by the two
leaders; *his Action*. Then each side keeps what it holds, or the old border comes back. The leaders settle which, so that's somebody he can get to.
*Quiet* is not an end: nobody has gained for six months, it costs little, and it can start again.

**A government's own choice** (attack, hold, leave, ask for peace) is made by the sums where nobody writes one: attack while it's ahead and backed, hold when even, ask
for peace under 25.

---

# For whoever builds this

Claude A's nine questions: 1 [Armed forces](#armed-forces) · 2 [How a war plays out](#how-a-war-plays-out) · 3, 4 [Orders](#what-an-order-from-you-does) ·
5 [the War row](#the-war-row-as-id-write-it) · 6 below · 7 [the six places](#the-six-places) and disagreement 5 · 8 [What you see](#what-you-see) and
[what the AI is sent](#what-your-ai-is-sent) · 9 [step 1](#build-steps).

## Why replace and not repair
- **A skip must give the same war however it is cut.** Today's staffs decide on the first day of every run and every ten days after, and call up troops by the run. That is in the
  middle of `engine.js`, not at its edge.
- It takes 24 to 41 seconds for six months of one war on this machine. The new sums take 1 to 45 thousandths of a second for a year.
- With nobody commanding, 9,699 of its 18,356 lines of code run. Most of that moves troops nobody will see.
- **Against:** it is well tested, its line looks good, and with real figures its results were believable. If he keeps the line, the repair is: figures for every
  country, staff decisions by the calendar and not by the run, and fronts that open across the sea by themselves.

## What stays and what goes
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

## The records
```
world.forces = { "<country>": { size, quality, reach, condition, nuclear, called } }     size in thousands
world.hisForces = [{ id, name, count, each, reach, condition, at, side? }]               each: how many soldiers one counts for; the scenario says
world.wars[] gains { aims: { "<country>": { aim, place, effort } }, going: { regionId: { by, km } }, help: [{ from, side, by, thousands }], since: <last gain>, news: [{ date, by, place }] }
```
Who holds a region stays where it is now (`regionOwnershipOverrides`, `regionSovereigntyOverrides`). Everything a day needs is in the save, so nothing is
decided "as a skip begins". Undo and rewind come with it.

## In a skip
1. The game runs each war day by day over the period from the save, before the story is asked for (where `forecastTurnFronts` is now), and hands the AI
   what happened, by date.
2. The AI writes `warChanges` only for his Actions and for what a government decides in an event.
3. The game puts those in on their day and works out the days after it again. His Action first, always.
4. Ownership, the war record and the news lines are written from that.

## Draft wording, as counted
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

One far away, about 95: *Yemen, since 2015: Saudi Arabia against the Houthis. Nobody is winning. Nothing changed hands.* With only those, and no Action waiting, the
rules above are left out for one line ("The game settles these. Say how one stands only as it stands here, and only where it fits"). With an Action waiting they are sent, as a war may start
in it: 1,080.

The Advisor, 511, only where he has forces, an office, a leader who listens or a war of his own: how to write an order of his (`aim`, `help`, `end`, and `send` for his own force), that an army's orders are only written where he runs that country
or its leader does as he asks, and that what comes of it is the next skip's to tell.

## Also found
- `[WAR]` is already a tag of the Warlord's Ledger (`warlordsLedger.js` `TAGGED`), so an army's orders need another, such as `[ARMY]`.
- The Shanghai Cooperation Organisation is a `security_alliance` in 6.6, and `alliances.js` binds every full member of one to defend every other. So a war
  on Russia calls in China. Its real treaty doesn't.
- 6.6 has no groups, so Yemen's and Syria's sides need writing in with the wars.
- Aircraft, navies and all three kinds of transport are switched off in 6.6, so Britain can't reach a war at all today.
- **Step 0, played with a stand-in AI in a fresh 6.6 game (21:10):** Germany and Poland at war, then an Action that takes Warsaw. As it is, refused. With
  `features.fronts.battlefields: false` in the scenario file, still refused, by `storyMarch.js` ("too few of its troops near"). With that file also passing over events that
  carry his `actionIds`, taken. The file's change without the switch: refused, by the engine. So it needs both.
- **The example runs on the map that ships with the game.** 6.6 has its own, of 4,848 regions: finer in Europe (Poland 49, not 16) and coarser elsewhere (Kuwait 2, not 6).

## Questions for Claude A
1. Is a war told by region enough where 6.6's regions are big (Kuwait is two), or should a big one be taken in halves?
2. An Action in the middle of a skip makes the days after it be worked out again, after the AI has written. Is "give no results after it" enough?
3. Should help from him wait for the skip to size it (as Claude B's votes do), or be sized by JAX when he sends it?
4. Do forces belong on their own (`world.forces`), or inside whatever holds the six stats?
5. His army as a side of its own has no land to lose or defend. Where does it come from and go back to: his `turf`, his property, or wherever he says?
6. A crew on a street is turf; an army holding a town is a war. Is "a country's army is sent against it" the right line between the two?
