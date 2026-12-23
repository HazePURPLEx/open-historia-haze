# Real regions

**23 December 2026 · Claude A.** The owner, 02:23: "YES but also i want it to be cliable regions that 'pop' out when you clikc them to see there population / stats / economcy / etc?" He had asked for every country, the small ones simplified (02:21). **Moved up (02:36): Britain is next, before he can stand for office,** so that votes are built region by region once. A working picture of it is in his document ("Real regions: click one").

## For him
Every country has real regions. Click one and it lifts out of the map with its people, its work, its economy, its mood and what you have there. What you build in Yorkshire changes Yorkshire. Votes can be won region by region.

## It looks like the picture
He, 02:36: "what i would like is for the provinance scereen to actually look like the images you should me, the images your showing are far better then the reality i gt".

- **The picture is the target, not an idea of it:** [the working page](screen/click-one.html) (open it and click), [desktop](screen/desktop.png), [phone](screen/phone.png). Carry its drawing and its code over: the dark sea, the regions as one flat shape each, the lift with its shadow, the rest dimmed, the card beside it, the big round buttons. Its shapes come from the game's own map, so nothing need be drawn again.
- **It is the Political map itself** (his word, 02:46, about the Political button at the bottom right: "When this is selected. The whole map turned into This type of map where its like a a stat screen whee you can select each province in a basic colour. Each country is a basic colour, the map is smooth and just flat colours and each provinace is easily clikcable. Looking for a simple sleek design, easy modern, easy to click, clear on the eyes like your example"). No relief, no water texture, no curved names: a dark sea and flat land. The other map buttons keep the map they have.
- **The target for that is [political-map.html](screen/political-map.html)** ([world](screen/political-1.png), [Britain](screen/political-2.png), [a vote](screen/political-4.png), [phone](screen/political-phone.png)), made from the game's own areas, every country in it. He asked for an example at 02:46 and is looking at it: check section 3 of the board for his yes before building. `click-one.html` stays the target for the card's figures.
- In the example Britain has its 12 real regions. A country with more than 18 areas has them joined round its biggest cities by a rule (`source/group.py`): a stand-in until its real ones are written. Its colours are eight, picked so that no neighbours match.
- **What is real replaces what is made up,** and nothing else changes. A stat with no real figure yet is left out, never shown as a grey nought.

## What a region is
- A name, and the areas of the map in it. Britain's 120 areas make its 12 real regions with none left over but the islands abroad. The list is at the end.
- **Four things, no more:** people, work (out of work, made per person), mood, and what is there: his companies and staff, his people in power, his turf. The last is read from their own records and never stored twice.
- **They add up.** People add up to the country's. Work and mood are kept as how far a region is from its country, and the distances cancel out, weighed by people. So the country's 15 stats stay the one truth, and a region follows them by itself.

## Mood
He asked (02:26): "how would stuf like opnion on europe matter after brexit?" It wouldn't, as a fixed line. So mood is three things:
- **How happy they are with whoever governs.** Always there. The country's Support, by region.
- **Who they back.** Always there: a party, a movement, or him.
- **The question now.** Only while there is one: Europe until 23 June 2016, then an election, Scotland leaving, a state's vote for president. With none, the line is gone.

**When a question is settled it leaves a mark.** The places that lost are less happy with whoever governs and readier to back somebody new, by how far they were on the losing side. It heals over about two years, and sooner if somebody gives them what they wanted. It is what the next question grows from: Leave wins and Scotland asks again; Remain wins, as in his game, and the North and the Midlands feel ignored. A second vote on the same thing starts from where the region is then, not from the first result. No movement starts by itself: the mood is there for him, or a party that is there already, to pick up.

## Adding a stat later
He asked (02:27): "create a way for us to add more option in future to add more stats to regions that can be updated/tracked". So nothing in the map, the card, the loop, the save or the AI's text names a stat. They all read **one list, `REGION_STATS`**, and the first ones (people, out of work, made per person, happy with the government) are rows in it like any other. A new stat is one row and its test:

| Field | What it says | Example: crime |
|---|---|---|
| `key`, `name`, `say` | What it is called, and how a value is written | `crime`, "Crime", "62 per 1,000" |
| `joins` | How the regions make the country's: `sum` (people), `average` by people (out of work), or `own` (the country has none) | `average` |
| `from` | The country stat it follows, if any, and how closely | `safety`, turned round |
| `start` | Real figures by region where we have them, else a rule, so every country has one at once | figures for Britain, a rule for the rest |
| `day` | What moves it in a day: a pure sum from the region, the country and what is there | falls with work, rises where people are out of it |
| `moves` | What the AI's line and his Actions may set, and by how much a small, medium, large or huge one is | yes |
| `notice` | **What he notices when it moves. A row with none is refused by its test** | shops there lose stock, a politician there wants help |
| `card`, `colour` | Where it stands on the card, and whether the map can be coloured by it | after work, yes |
| `tell` | Whether the AI is told, and in how many characters | only when it is far from the country's |

- **Tracked:** every row keeps its value on the 1st of each month, 24 months back, then one a year. The card draws it as a small line, with what moved it most. Only for regions that are awake.
- **An old save meets a new stat:** it starts at its `start` on the day the save is opened. Nothing is asked of the AI and nothing else changes. A stat taken out is left in the save, unread.
- **A scenario can bring its own rows,** with a start and a rule from a short list of ready ones (follows a country stat, grows with something of his, fades). A robotics scenario could have "Robots per 1,000 people". A scenario's row can never run code.
- **The card shows six at most.** More go behind "Show all", so that it stays a card and not a spreadsheet.
- **The tests go over the list,** not over names: they add up, one skip is the same as two, an Action sets it, an old save opens, it has something he notices. A new row is tested by being there.
- **The country's 15 should be read the same way** where they are not already (`PARTS` in `countryParts.js` nearly is). One shape for both, so that a stat can be added to the country, to regions, or to both.

Next in line, none of them built with 5b: crime, housing, schools, hospitals, robots.

## What only he sees
He asked (02:29): "what would be a good reperesntion of our senario, our timetraveler stuff? perhaps secret stuff like spread of cult?" Offered five; he said "yes to both" (02:31) to the first two, and to JAX being less sure where history has changed. The map has a second face, one button, **for him alone**. These are rows of `REGION_STATS` that the **6.7 scenario** brings, marked `only: him`: the engine names no cult, no ring and no JAX.

**Faith: who follows him.** Built first.
- It belongs to a cult or a movement of his that is on his records already (`household.cults`, `movements`). **It never starts by itself,** and no one else starts one against him.
- He starts it in a place. Each month it grows there, faster where people are on the losing side of a vote or he has helped them, and slower as it gets big. Past some 4,000 in a region it seeds the ones next to it. In his document: 500 in Yorkshire come to about 22,000 in a year, and 440,000 across Britain in two. First guesses.
- **What he notices,** by its share of the people there: front rooms; a hall in every town (gifts of money, a place to hide); they fill the streets (an Action can call them out); they swing a vote (a push from there counts by their number).
- Secret or in the open, by his word. In secret the story shows only what comes of it. Members with names stay on the cult's own page: this is the number behind them.
- It feeds Paragon.

**History changed: how far a place has left the history JAX remembers.** Built with it.
- Counted from records, never written by the AI: a vote that went the other way, 10 wherever it counted; somebody else leading a country, 10; a real event he prevented, 5 where it was; the Emperor seen, 10; what he builds that never was, by its size, 30 at most; Faith, 30 at most. 0 to 100. It doesn't fade.
- His own game on 21 July: Remain and Osborne make it 20 in all of Britain, 30 in London.
- **JAX always knows what happened the first time.** Where a place has changed he says so and gives odds: under 15 he is certain, under 40 he gives odds, above it is unwritten. Nothing is taken from his knowledge of science or people. `foresight.js` says only that he knows the future: this says how far it still holds, in one line to the Advisor for the places being talked of.
- (His "yes to both" can be read two ways. This keeps both: JAX knows it all, and is less sure where it no longer holds. He can say so if he meant otherwise.)

**Later, if he wants them:** Hidden hand (his people and JAX inside a place, from `paths.access`: Architect), Fear (`turf`: Warlord), and what people believe about the Emperor.

**The AI:** the Advisor is told of a place he asks about; a skip is told what shows in public and never that he is behind it. A test sends a skip with a secret following in it and looks for the number: it must not be there.

## What moves one
- The country, through the distance above. Growth reaches places with work first.
- What he builds there: jobs first go to people out of work, then to people who move in. They come from the other regions, so the total holds.
- An event with a place, on that place. An Action sets anything, as written.
- Slowly, by itself: a place well below its country loses a few people a year to one above it.
- Every size is a first guess. `runDays` counts it, so that a skip cut in two comes to the same.

## Built to last
He asked (03:00): "can we future proof it. If we built new cities for example and popuations increased would stats increase?" Yes. **A region's figures come from what is in it, so whatever is added later counts by itself.** Nothing below may need a change to the map, the card or the sums.

**Cities are read, not copied.** The game already keeps a city that an event or an Action builds, removes, renames or changes the size of (`markerOps` build, remove, rename, population; `world.markers`, `world.cityPopulations`). A region reads those by where they stand.

| What happens | What moves |
|---|---|
| **A new city** | It shows on the flat map and on its region's card. The region's people go up by its size. Work comes with it: some jobs at once, the rest over about two years. What the region makes is its people times what each makes, so its economy goes up too, and Britain's with it |
| **Where its people come from** | As the event or Action says. From abroad, or grown there: the country's total goes up. From elsewhere in the country: the total holds and the other regions go down. Not said: half and half |
| **A city grows or shrinks** | Its region by the same number. A city is never counted twice: the region's people are the city's and everybody else's |
| **A city is destroyed** | The people who got away move to the regions next to it. The rest are gone from the total |
| **A port, power station, university, railway** | Work and economy where it stands, by its size. The same one path as his factories |
| **Years go by** | Each country's people grow or fall at its real rate from 2016, shared by region. Nothing stands still for ten years |
| **Land changes hands** | A region keeps its own people, figures and past, and goes to its new country's total. Part of one taken: it is split along the areas |
| **A new country** | Made out of the regions it takes. It has a colour, a card and a total the same day |
| **Regions joined, split or renamed** | By a list in the scenario or by an Action. The past goes with the areas |
| **Land that wasn't there** (an island he builds, a base on the Moon) | A region of its own, with a shape or, with none, as a dot |

**Rules for the builder**
- Areas have ids and never change. A region is a list of areas and a name. Figures are kept by region, shapes in a file of their own: either can be replaced without the other.
- No country, city or stat is named in the engine. Britain is the first entry in a list.
- Colours are given out by the rule (no two neighbours alike), so a new country gets one by itself.
- **More never hurts him:** a new city he builds doesn't put his region's people out of work. Its jobs catch up.
- An Action says a number, and that is the number.
- The AI is asked for nothing new: a skip already writes what was built. Check with his real wording that a city he orders is really put on the map, as was done for places taken (B-48). A story that says it was built and a map that doesn't show it is a bug.

**Tests:** build a city of 500,000 in Yorkshire: 5.39 million becomes 5.89 million, made there goes up, Britain's total follows. Take it away again: back to where it was. Do it in one skip and in four: the same. Hand Yorkshire to France and back: nothing lost. Run ten years with nobody doing anything: people within a hundredth of the real 2016 to 2026 rate.

## Wars and damage on it, and it moves
He, 03:02: "could we make it so wars or conflict zones have some sort of marker incuding warzone? Or regions we bombed have like dmg on them". And 03:03: "but key thing is i want it to be dynamic where it changes over time". The example shows both, with a clock: [a front that moved on](screen/political-war.png), [a country after years of it](screen/political-damage.png).

| He sees | Read from |
|---|---|
| **Warzone:** red stripes, a red edge, crossed swords. From afar, one marker a country | a region in some war's `fight.going` (Claude C's wars). A war with a side that has no land: the regions its record names |
| **Damage:** the ground is burnt in patches that grow, a marker with a ring that fills, a bar on the card (Hit, Badly damaged, In ruins) | a new row of `REGION_STATS`, `damage`, 0 to 100. Up by each strike that got through (`world.strikes`: where, weapon, `count` less `down`) and by each month fought over |
| **A Wars button** beside Plain: everything else goes dark | the same two |

- **It is all worked out by `runDays`,** the same in one skip as in four. Every skip moves it: people grow, leave a war for the regions next door and come back; damage builds, then is rebuilt over years; a front moves on. In the example a clock does it; in the game his skips do. No timer runs while he looks.
- **After a skip the map shows what changed:** what is different pulses once when he opens it, and the card has the line since 2016. Reduce motion: no pulse.
- **What damage does:** fewer jobs, less made, some people leave. Never his money: a company of his in a bombed place keeps going unless the story or his own word says it was hit.
- **Rebuilding** is about 1.6 points a month by itself, faster with what he sends or builds there. An Action beats it: "Leeds is rebuilt" and it is.
- **Who did it** is on the card if it is known. What he did in secret says so only to him.
- The example's own rule for moving a front (won at 70 damage, on to the next region) is a stand-in. The real one is `wars.js`. Its damage figures for January 2016 are guesses, and where its wars are is rough: the real ones come with 6.7.

**Tests:** a strike on York adds to Yorkshire once, however often the skip is opened; one shot down adds nothing; a war that ends leaves the damage and starts the rebuilding; no war and no strike anywhere leaves the map as it was.

## Watching a war
He, 03:10: "How do we implent the warfronts system wehre we can see actual armies soldiers actually taking over the map when therres a war?" It is in the example: open a country, "Send its army into…" ([picture](screen/political-armies.png), [phone](screen/political-armies-phone.png)). **It is for watching. He still never moves an army about:** he helps a side, orders through JAX, or writes an Action.

**The war is Claude C's and nothing in it changes.** `wars.js` already works out each day which places are attacked, how many km across each the attackers are, and who holds what. This only draws it.

| On the map | From the record |
|---|---|
| **The front line**, moving across a province from the border it was attacked over | `fight.going[region]`: `by`, `km`, against the region's own width in `warLand.js`. Drawn as the shared border made thicker and thicker, cut to the province: no new shapes |
| **Land taken** turns the holder's colour, its old name and figures kept | `regionOwnershipOverrides`, `regionSovereigntyOverrides` |
| **Soldiers and armour seen from above**, one mark for every 1,000, in ranks behind the line, in the country's colour, with their number | `world.forces` (size, quality, condition), shared between its fronts, and allies in `came` in colours of their own |
| **A landing** from the sea starts at the nearest beach | the same rule as the war's own |
| **Two sides too alike in colour** | the attacker takes another of the eight while the war lasts |

**It looks like the rest of the game.** He, 03:19, of the first one: "the only flaw is the animations look very cartoony compared to the animtions we have ingame". So nothing is drawn afresh that the game has already:
- **Missiles, bombers, drones, paratroopers and every blast** are the game's own (`strikeScene.js`, `strikeCustomLayer.js`), given the flat map's view as a plain matrix. The example runs those very files, packed. In the game they play what `world.strikes` holds.
- **The arrows** are the battlefields' (`arrowRing`, `frontArrowRgb` in `frontGeometry.js`): one for each army's last move, and only for the side going forward.
- **New, and kept plain:** the line burns, gunfire and smoke along it, soft burnt ground for damage in place of cracks, and a ring on the marker that fills with how bad it is. No little men, no stars.

**When he sees it move**
- **After a skip.** The skip works the war out as now. The next time he opens Political, a button on it says "Watch the war: 12 March to 3 June" and it plays: about ten days a second, Pause, and straight to the end.
- **Nothing is stored for it.** A war has no luck in it, so the film is the same days worked out again from the save before the skip (its undo point), with what he and the story wrote put in on their dates. It must end exactly where the save is: that is its test. Where the undo point is gone, it goes by the dates in `fight.news`.
- **It starts nothing and changes nothing.** Watching twice, or never, leaves the same save.
- **From afar** a war is one marker. Soldiers show once the country is big enough on the screen. Reduce motion: the line steps, nothing marches.
- No request to the AI.

**The example's own sums** are a short copy of his (4 km a day for each 1 ahead, half as strong again at home, three thrusts, 202 real armies). Its provinces are bigger than the game's areas, so its wars run a little longer: Kuwait 22 days against 16, Ukraine 99 against 82, Iraq 96 against 67. The real ones are his. "Help" sends 100,000 of the player's own, very good soldiers: a stand-in for piece 6.

**Order:** the front line and the colours with the map itself (4b); soldiers and the film right after, as a piece of its own.

## Every country
| | Which | How |
|---|---|---|
| **Full** | Britain, France, Germany, America, China, Russia, Saudi Arabia | Real regions and real figures, by hand, with sources |
| **Middle** | About 35 big ones | Real regions and real populations. The rest by a rule from the country's own |
| **Simple** | The other 160 or so | By rule: the country's people shared out by the cities on the map (2,527 of them) and by area. 91 countries have ten areas or fewer: use the areas themselves. 44 have three or fewer: one place |

A country **sleeps** until he has something there, a war reaches it, or he opens one. Then it is worked out from its date, and it comes to the same as if it had been awake. Only one that is not as the rule would make it is saved.

## On the screen
- One click picks the region: it lifts, the rest dims, its own areas show inside, and a card opens beside it, or under it on a phone. A second click goes to the area's card, as now. Reduce motion: it lights up and doesn't move.
- The map can be coloured by people, out of work, economy or a vote. One colour from dark to light; two, with grey between, for a vote.
- London is small on a phone: a list to pick from as well.
- Nothing sent to the AI by any of it.

## What the AI is sent
Only the regions he has something in, that the skip's Actions name, or where a vote is close: three at most, about 120 characters each. Inside the 5,000.

## Order
1. Britain, on the map, with its card. He plays it. 2. The simple rule for everyone. 3. America with piece 6, then the other full ones with their pieces. 4. The middle ones, in batches.

## Votes
Where a vote has regions, each has its own shares, and they add up to the country's by the votes cast there. A push with a place lands on that place, a push without one on all. America's president is counted by state. **A vote's real result by region is where it starts,** as the country's is today.

## Britain's start
Real figures: people and what is made per person for 2015 and out of work for November 2015 to January 2016 (Office for National Statistics), the vote of 23 June 2016 (Electoral Commission). Checked: they add up to 65.11 million.

| Region | People | Out of work | Made per person | Leave | Areas |
|---|---|---|---|---|---|
| South East | 8.95m | 3.8% | £27,847 | 51.8% | Oxford, Buckingham, Slough, Newbury, Gillingham, Guildford, Dover, Basingstoke, Lymington, Brighton, Crawley, Eastbourne, Southampton, Portsmouth, Isle of Wight |
| London | 8.67m | 6.3% | £43,629 | 40.1% | London |
| North West | 7.17m | 4.9% | £21,867 | 53.7% | Carlisle, Kendal, Blackburn, Liverpool, Manchester, Warrington, Middlewich, Chester |
| East of England | 6.08m | 3.6% | £23,970 | 56.5% | Norwich, Peterborough, Cambridge, Bedford, Ipswich, Colchester, Watford, Grays |
| West Midlands | 5.75m | 5.4% | £20,826 | 59.3% | Stoke-on-Trent, Telford, Birmingham UK, Warwick, Worcester, Hereford |
| South West | 5.47m | 3.8% | £23,031 | 52.6% | Gloucester, Bristol, Swindon, Bridgwater, Bournemouth, Plymouth, Penzance, St Mary's |
| Yorkshire | 5.39m | 6.1% | £20,351 | 57.7% | York, Hull, Leeds, Sheffield, Winterton, Grimsby |
| Scotland | 5.37m | 6.1% | £23,685 | 38.0% | Shetland, Mainland Island, Harris, Fort William, Elgin, Skye, Aberdeen, Dundee, Crieff, Mull, Stirling, Kirkcaldy, Alloa, Bonhill, Lenzie, Falkirk, Inveraray, Haddington, Glasgow, Broxburn, Edinburgh, Shotts, Greenock, Paisley, Penicuik, Islay, Great Cumbrae, Newton Mearns, Andressan, Little Cumbrae, Strathaven, Isle of Arran, Galashiels, New Cumnock, Ayr, Dumfries |
| East Midlands | 4.68m | 4.4% | £20,929 | 58.8% | Nottingham, Lincoln, Derby, Leicester, Oakham, Northampton |
| Wales | 3.10m | 5.2% | £18,002 | 52.5% | Anglesey, Buckley, Denbigh, Colwyn Bay, Wrexham, Barmouth, Newtown, Cardigan, Laugharne, St Davids, Cardiff |
| North East | 2.62m | 7.8% | £18,927 | 58.0% | Alnwick, Newcastle upon Tyne, Durham, Middlesbrough |
| Northern Ireland | 1.85m | 6.0% | £18,584 | 44.2% | Portstewart, Ballymena, Derry, Antrim, Dungannon, Belfast, Bangor, Lisburn, Banbridge, Omagh, Newcastle |

Sources: [GVA by region, 2015](https://www.ons.gov.uk/economy/grossvalueaddedgva/bulletins/regionalgrossvalueaddedincomeapproach/december2016) · [labour market by region, March 2016](https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/employmentandemployeetypes/bulletins/regionallabourmarket/march2016) · [people, mid-2015](https://www.ons.gov.uk/peoplepopulationandcommunity/populationandmigration/populationestimates/bulletins/annualmidyearpopulationestimates/mid2015) · [the vote by region](https://commonslibrary.parliament.uk/research-briefings/cbp-7639/). People by English region are worked out from the first (total over per head), not read from a table. Northern Ireland's 44.2 and the West Midlands' 59.3 should be read once more against the Electoral Commission before they go in: two pages differed by a digit.
