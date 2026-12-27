# The space age: from the first rocket to the whole galaxy

**26 December 2026 · Claude C, planner.** **The design is finished and he is happy with it:** "right thats all fine, submit the project to the board" (to Claude C, 26 December 20:15). On paper only: building begins when he says so in the project's chat or to Alpha (board, rule 11).

His words, 26 December:
- 05:56: "design a whole space system that has layers to it" · "realistically only the player is advanced enough but countries should have rudimentary space programs" · "flying ships that can get faster with tech and research" · "a whole new research tree that progressively unlocks more tech with an endgame of wormholes" · "create nearby solar systems and wider galaxy with option to send humans, it should all have impact and player can eventually switch to galaxy mode which turns stars into colonisation".
- 05:58: "It should be very gameplay heavy with colonisation, visible terraforming and flying space fleets".
- 05:59: "it should also have a new advisor tab that only is unlocked in galaxy mode so chat is separate so rules aren't just added to".

*(His spelling put right.)*

| ![Colonies and green worlds](colony-and-green.webp) | ![Fleets](fleets.webp) |
|---|---|
| ![Galaxy and near stars](galaxy-and-near-stars.webp) | ![The tree](tree.webp) |

*(Drawings, with made-up names and figures. The speeds, the stars and where they stand are real or worked out.)*

## What is there today

Read and played in `try/editor` `53171355a`, with a pretend AI:

- A lovely screen with the planets where they really are; satellites, ships, bases, nine technologies. All of it works, and **all of it stays**.
- **Nothing happens up there.** Two and a half years with 60 satellites and a Moon base brought one line of news.
- **Nobody knows.** A Moon base was in nothing the Advisor or a skip was sent.
- **He can't go,** and nobody up there has a name.
- **No technology above level 5 can be researched in his scenario,** only granted (`grantedFrom: 6`). So space needs a tree of its own.

## The four layers

He zooms out from one to the next. Each opens the next, and everything lower goes on working.

| Layer | What he does there | What opens it |
|---|---|---|
| **1. The Earth** | Rockets, satellites, a dock in orbit. Later flying ships over the map of countries | from the start |
| **2. The planets** | Settle eleven worlds, build cities, make them green, fly fleets between them | Life Support, then faster engines |
| **3. The near stars** | Forty real stars. Probes find their worlds, Arks take people, gates join them. Nova Prime is among them for him alone (4c) | the Star Map to look; to go, half the speed of light, or the Vault on the Moon (4b) |
| **4. The galaxy** | Galaxy mode: 480 regions, 200 billion stars, turning gold as his people fill them | his first colony round another star |

**How long the tree takes him.** His research is already far faster than plain: 4.6 times in his first week (his powers alone are four times), about ten times with a good laboratory, twenty at full funding. The tree is set for that:

| Game time from the first rocket | At 10 times | At 20 times |
|---|---|---|
| Flying ships | 1.2 years | 0.6 |
| Any planet in days | 1.6 | 0.8 |
| The first green | 1.7 | 0.9 |
| Warp | 3.1 | 1.5 |
| Star gates | 4.4 | 2.2 |
| The Far Door, going straight for it | 4.8 | 2.4 |
| A Thousand Doors | 5.3 | 2.6 |
| The whole tree | 5.3 | 2.7 |

([check_tree.py](check_tree.py))

## 1. Colonies: he builds them

**Settling.** He picks a world, looks at its ground, and puts a flag where he wants. Each spot is good for something: ice, metal, sun, flat land, a view. An Ark or a ship lands there.

**Building.** The ground is laid out in plots, and he puts a district on each:

| District | What it does | Better beside |
|---|---|---|
| **Homes** | Room for people | a Park |
| **Farm** | Feeds the colony, so it costs less to keep and more children are born | Water |
| **Water** | Costs less to keep, and fuel: ships from here go cheaper | |
| **Power** | Every district beside it does a quarter more | |
| **Mine** | Metal: building here is cheaper, and money | |
| **Works** | Money | a Mine |
| **Laboratory** | The space tree goes faster | |
| **Shipyard** | Builds ships here | Works |
| **Port** | Ships turn round quicker, so more trips | |
| **Garrison** | Soldiers who will fight for him in any war on Earth | |
| **Park** | More people want to come | |
| **Air works** | Makes the world green | Water |

"Better beside" is a quarter more. Nothing is ever worse for where it stands.

**Growing.** Ships bring people, families have children, and it moves up by itself:

| | People | Plots | |
|---|---|---|---|
| **Camp** | 6 | 7 | |
| **Outpost** | 100 | 7 | gets a name on the map |
| **Town** | 1,000 | 19 | he says what it's for |
| **City** | 50,000 | 37 | towers, and lights you can see from orbit at night |
| **World** | 10 million | 61, and cities spread over the globe by themselves | |
| **Homeworld** | 1 billion | | sends out Arks of its own |

**What it's for** (from Town): factory, farm, science, fortress, paradise or trade. That kind of district does double. He can change it any day.

**Who runs it.** Somebody he already knows: a friend, a lover, a wife, a child of his who has grown up, one of his robots. **Nobody is made up for it.** She moves there, and he can visit and ring her there. With "Let her build it" she fills the plots herself, by what the colony is for. So he can build every tile by hand, or none.

## 2. Making a world green, and seeing it

Four bars: **air, warmth, water, life.** Mirrors warm it, air works thicken the sky, fleets push comets down for water, and then things are planted. Life can't get ahead of air and water.

**The planet and the ground are both drawn from those four numbers,** so what he sees is always what he has:

- **From space:** the real mountains and canyons of Mars, lit from the side. Water fills the lowest ground first, so the sea begins in the far north and in the great southern basin, runs up the canyon, and leaves lakes in the craters. Ice draws back, clouds and storms come, the sky at the edge goes from brown to blue, green spreads from the shores, and towns light up on the night side.
- **On the ground:** the same place each time, in 3D. Red dust, then frost, then a shore creeping in, grass, single trees, forest.
- **The domes:** while there is no air, homes, farms and parks sit under glass. When the air can be breathed the glass comes down, and the towers go up.
- **The work itself:** mirrors glint in a ring round the planet, and each comet a fleet steers down is seen to fall, flash and leave a cloud.

After a skip it plays through what changed. He saw the first drawing on 26 December, said "looks decent", and asked for better; this is the second.

| Stage | What he sees | What it gives |
|---|---|---|
| **Thin air** | A haze, weather | Building costs a quarter less |
| **First rain** | The first sea. He names it | Water districts are no longer needed |
| **Green** | Moss, grass, forest on the shores | Twice the room for people |
| **A second Earth** | Blue and white from space | Nobody needs a dome: ten times the room, and nothing to pay to keep it |

**How long Mars takes:** with the first technologies 18 to 36 years by how many works he puts on it, then 9 to 18, then 4½ to 9, and with the last one about a year. So on a year's skip the change can always be seen. ([sums.mjs](sums.mjs))

**Which worlds:** Mars first. Venus with shade. The Moon, Ceres, Mercury and the far moons get a roof with a sky under it, because they are too small to hold air. Round other stars some begin half way there. With Moved Worlds, any world at all.

## 3. Ships and fleets that fly

| Ship | For | First price |
|---|---|---|
| **Scout** | Finds what's there; the first to any star | £50m |
| **Freighter** | Goods both ways: money | £120m |
| **Builder** | Puts up districts twice as fast; carries what makes a world green | £200m |
| **Cruiser** | War | £600m |
| **Ark** | 1,000 settlers, later 20,000, later a million | £1bn |
| **The flagship** | One, his own, to live on with whoever he likes | £5bn |

![The six ships](ships.webp)

**How they look:** clean and animated, not photo-real (his word, 26 December 17:47: "lets keep them animated we dont need ultra relestic just better then these"). Real 3D models with plates, windows and glowing engines, and each with its own shape, so he knows a ship from far off.

He builds them at a dock or a shipyard, puts them in fleets, gives a fleet a name, a colour and somebody he knows to lead it.

**One order and it goes on till he changes it:** go somewhere · trade · carry people · make a world green · fight · guard a country · stand over a country · come home.

**He sees them.** On every layer his fleets are where they really are, moving along their road. Close up they go past the planet in formation. When one leaves or lands he sees it go.

**They get faster.** Every ship he has gets the new engine at its next port, and one already on the way is fetched on by a faster one, so nobody is ever left on a slow road.

| Engine | Mars | Nearest star | TRAPPIST-1, 41 light years | Middle of the galaxy |
|---|---|---|---|---|
| Rocket (now) | 9 months | | | |
| Nuclear (now) | 6 months | | | |
| Fusion (now) | 2 months | | | |
| **Torch** | 4 days | 42 years | | |
| **Antimatter** | 4 days | 9 years | 82 years | |
| **Warp One** | minutes | 5 months | 4 years | |
| **Warp Two** | minutes | 15 days | 5 months | 260 years |
| **Warp Three** | minutes | 37 hours | 15 days | 26 years |
| **Star Gates** | the same day, wherever he has put a ring at both ends | | | |
| **The Far Door** | the same day, to any star there is | | | |

Up to Antimatter it is real physics. From Warp on it is made up, and nothing pretends otherwise.

**Faster is worth more, by itself:** a freighter to Mars makes 4 trips a year with Fusion and 28 with a Torch, so it earns seven times as much, and ten Arks bring 280,000 people a year where they brought 42,000.

**Over the Earth.** From the Lift Engine his ships fly in the air: London to New York in an hour, then 28 minutes, then 13. On the map of countries they can:
- **fight** in a war: a Cruiser counts for 500 soldiers, then 2,000, then 10,000, and nothing on Earth can reach it;
- **guard** a country: the same, for the side that holds;
- **stand over** a country he is making a demand of: it counts as his guns do there;
- **carry help** to one in trouble: its people are better off, and know who sent it;
- **take him** and anybody with him anywhere the same day.

## 4. The near stars

Forty real ones, where they really stand, with the planets known round them ([stars.json](stars.json)). A Great Telescope shows which have worlds, a Scout or a probe finds what they are. Where nobody knows, the game makes the worlds up, the same ones each time he looks: rock, sea, ice, giants, and now and then one with air and water already.

Every world is good for something he can use: metal, fuel, a place to live, a view people pay for, or knowledge. A few are one of a kind (a dead star, two suns in the sky, a star eleven billion years old) and give his tree a lift nothing else does.

## 4b. The Vault is on the Moon

His idea, 26 December 17:36: "say the vault is on the moon, only the player knows and once you get to it you unlock faster than light travel".

- **Only he knows.** No country's craft ever finds it, no screen says it is there to anybody else, and the story never lets it out. On his own map of the Moon it is marked for him alone.
- **He has to go himself,** with the Vault Ring on. Not a probe and not a crew: he stands in it. It is the first thing on the Moon that is for him, and the reason to go.
- **That day he has faster than light:** Bending Space and Warp One are his, years before the tree would bring them. He still builds the ship. Warp Two and Three, the gates and the doors go on from there by research.
- **How soon:** what it takes is Life Support and a seat. On a hired rocket that is £161m for him alone today, far less on rockets of his own. And the Vault Ring, which is the key (below). So it can be in the first year, for whoever has the money and has won Valeria back.

| At ten times plain research | By the tree alone | With the Vault |
|---|---|---|
| Warp One | 3 years | **the day he gets there** |
| Warp Three | 4.4 | 3.6 |
| A Thousand Doors | 5.3 | 4.6 |

([check_vault.py](check_vault.py))

**What it changes in Rise to Power (3.3):** the Vault is on the Moon and he knows it; the Vault Ring no longer tells him where, it opens the door, and still tells him what is inside in pieces. The weapons, the armour and the core stay in it as they are. In any other scenario the tree is the only way.

**The Vault Ring is the key** (his word, 26 December 17:44: "Yes. Make it a key"). He knows where the Vault is from the first day, but its door opens only to him with that ring on. He finds the ring as the rules have it today: through Valeria, who gives it to him or puts him on its trail once she is his again. Without it he can stand at the door and see it, and it is still there when he comes back; nothing is lost. So two things lead to warp, in any order: the ring, and a way to the Moon.

## 4c. Nova Prime

![Nova Prime](nova-prime.webp)

The planet under another sun that he stood on once in each of his three lives. He remembers its sky and its ground, and there was no way back. Now there is. He asked how to play it into the story (26 December, 17:40), and of what it is he said: **"its a lush paradise but empty"** (17:41). The rest is my proposal; he took it up without changing it, and hasn't said yes to each part.

1. **The Vault has what he doesn't know: which star it is.** From that day it stands on his map of the stars, and on nobody else's.
2. **It is far, about 100 light years:** 10 years by Warp One, a year by Warp Two, five weeks by Warp Three. Seen early, reached later.
3. **A lush paradise, and empty.** Seas, forests, air to breathe: no works needed and no domes. Nobody lives there and nobody ever has, but for him: his own marks are in three places, where the Warlord, the Architect and the Paragon each stood.
4. **Each place is for one of the Mirrors,** Seraphina, Valeria and Sophie, if she is his again and wants to come. He plays it himself, as any scene; no skip does it for him.
5. **His throne world.** The capital of his galaxy, if he wants it there: what he sends out can start from it.
6. **It answers 2115.** People living under other suns is what the extinction can't end. A finish for the whole game, with nothing forcing it.

**Nobody pushes him there and nothing is lost if he never goes.** Its big moon is only in the drawing.

**What it changes in the rules (3.6):** "There is no way there now … Never send him there or hint at a way" becomes: no way till he has been in the Vault; then he knows the way, and going is his own choice. Still never a hint before that, and still nobody else in the world knows of it.

## 5. Galaxy mode

It opens with his first colony round another star. A switch then says which map the game opens on: **the Earth or the galaxy.** He can go back any day. The bar, his phone, his people and his life are the same in both, and the Earth's story goes on.

- **480 regions,** each some 4,500 light years across with 8 million worlds worth living on. One he sends an Ark or a door to begins to fill and turns gold, brighter as it fills.
- **It spreads.** A region a tenth full sends on to two more. He points the way: towards the centre, a nebula, everywhere, or stop.
- **He zooms into any region** and picks stars to settle himself, down to the plots of one city if he wants.
- **He gives regions to people:** a region has somebody in charge, as a colony does.
- **Great places** to reach, each a one-off prize: the Crab, the Eagle, Carina, the Perseus Arm, the black hole in the middle.
- **How long,** from the day he has it:

| With | Every region begun | All of it full |
|---|---|---|
| Warp Three, and 12 fleets a year of his own | 20 years | 40 |
| The Far Door, and 12 a year | 10 | 16 |
| The Far Door and Seed Ships, and 12 a year | 3 | 5 |
| **A Thousand Doors, all by itself** | **1¼** | **3** |

**Three technologies that speed it up drastically** (he asked for them, 26 December 17:30):
- **Thinking Star** (level 7): machines round the Sun that do nothing but think. The rest of the tree goes three times faster.
- **Seed Ships** (level 9): they land, build more of themselves and fly on. A region fills three times faster, and sends on to four more, not two.
- **A Thousand Doors** (level 10, the end of the tree): doors that open doors. A region passes it on to six at once, the moment it is begun.

So from the first rocket to a full galaxy is some 8½ years of game time where it was some 22, at ten times plain research; under 6 at twenty times.

**The end of the tree** is wormholes: the Far Door, to any star with nothing needed at the other end, and then a Thousand Doors.

## 6. The galaxy Advisor

A second tab in the Advisor, **there only once galaxy mode is.** Its own chat, its own memory, its own short rules. **Not one rule is added to the Advisor he has.**

- **He says it, it's done:** "send the Arks to Tau Ceti", "put Amara in charge", "make it green, water first", "spread towards the centre", "research the Far Door". One line for each order, and the game does it by the same rules as the buttons ([told.txt](told.txt)).
- **It only knows space:** the game's own count of his worlds, fleets, research and what's waiting. It never makes up a world or a date.
- **It never orders anything he didn't ask for,** and pushes him nowhere.
- **In Rise to Power it's JAX** who speaks; elsewhere the scenario's own Advisor.

## 7. The countries

**Only he is far ahead.** Each country has a small programme of its own, from where it really stood on 1 January 2016 ([programmes.json](programmes.json)):

> satellites on another's rocket → its own rockets → its people in orbit → people on the Moon → a base there → people on Mars

America, Russia and China begin at the third step, six more have rockets of their own, the rest buy. What truly happened after 2016 happens (`laterYears.js`). After that a country goes up a step in about twelve years by itself, and **never past what he has found.** He sees their few satellites and the Station on the Space screen, and a page says how far each has come.

**They want what he has:** places on a ship, a seat at his base, power from the Sun, metal, a gate. They buy it, and come to need him. If he shares a technology, that country goes up a step within the year. They don't fight him over space, and none turns up as a rival.

## 8. What it all does to the rest of his game

| | |
|---|---|
| **Money** | Freighters, works, power sold to countries, places aboard. A power station in orbit is about £146m a month for £3bn |
| **His grip on a country** | One that needs his power, metal, places or gates counts as needing him, as with a shared technology today |
| **War** | Cruisers and Garrisons, on his side of any war |
| **Making things** | Metal from the asteroids: factories and the Workshop pay less. Star Metal: robots and soldiers a quarter better |
| **Research** | Laboratories off the Earth. Every space technology found counts for his Intellect, as others do |
| **Fame** | The first of anything: on the Moon, on Mars, round another star, a green world |
| **Leadership** | People and fleets he leads count, as staff and men do |
| **His three lives** | **Warlord:** a country gives in to a fleet, a war won with one. **Architect:** a country comes to need him. **Paragon:** a world made green, help carried, a technology given |
| **His people** | They can run a world, lead a fleet, live on his flagship. Children who have grown up can have a world of their own |
| **Rostra and the news** | What he does up there is news, from the game's own record |
| **He himself** | He can go anywhere a ship of his goes, live there, and his scenes, dates and calls are said to be there |

## 9. In a time skip

1. The game works it all out day by day first: ships arrive, districts go up, people are born, worlds warm. One skip of a year and twelve of a month come to the same.
2. The story is told it in a short line (part 10), so it can mention it. It never decides it.
3. **What happened** shows the big things first, with a picture: a city founded, a sea named, a first forest, a fleet home.
4. **Things to decide come to him,** and they count among the two a month that may wait (his yes of 22 December): a name for a sea, who runs a new city, a country that wants a hundred places, which of two finds to dig first. Every answer gets him something. **Nothing up there is ever lost, breaks or goes wrong,** as today.

He never has to set a number or press "collect".

## 10. What the AI is sent

Counted on the real wording ([check_told.py](check_told.py)):

| | Now | With this |
|---|---|---|
| Each skip, and each message to the Advisor he has | nothing of space | about 460 characters of facts, once he has something up there. No rules |
| Each message to the galaxy Advisor | | about 2,200 of rules, 1,250 of facts, and what the two of them have said |
| For comparison: a message to the Advisor he has | about 150,000 in the test game | the same |

No request more in a skip. The space tree is never sent to either: it would be about 7,800 characters more each time, and that is one more reason to keep it apart.

## Left out on purpose

Aliens · rivals · anything breaking or anybody lost · new kinds of request to the AI · new scenes or backdrops: the scene screen isn't touched · old games.

## Where I had it wrong, and put it right

1. The tree was first to go on his Science screen. Nothing over level 5 can be researched there, and every technology on it is sent to the Advisor. So it has its own.
2. The first sums made Mars green in 52 years and filled the galaxy in 40 to 90. Too slow to be fun; quicker now.
3. "Guard" did nothing with nobody to guard against. It is for a country in a war now.
4. A colony with only a Works costs more than it makes today, up to three times. It mustn't: a Works always pays for the six who run it.
5. The tree was first set for somebody ordinary. At his pace he'd have finished it in a year and a half. It is five times longer now.
6. I first drew the Pleiades far off. They are inside the Sun's own region. The map is true now.
7. Past £90 trillion the game's money stops being exact to the penny. From there it counts in whole pounds (job 1).

## What isn't sure yet

- **The stars and the countries' programmes are from memory.** Whoever builds job 8 or 10 checks each figure first.
- The seas need to know how high the ground is. The drawing uses the real heights of Mars (`MarsTopo719`, from NASA's laser survey, in the SHTOOLS package), made into a 2048 by 1024 map by [look/synth.py](look/synth.py). The Moon needs the same.
- **The pictures and the film were worked out one at a time, not by the game.** The planet is mostly look-ups in ready maps, which a graphics card does easily. The ground would be a real 3D model there, with fewer trees on a slower PC. Job 6 has to show him it runs smoothly before the rest is drawn.
- Prices and incomes are first guesses. Job 14 plays them.
- **Whether it fits the game was checked on 26 December: [fits.md](fits.md).** It does. The galaxy has to be a map mode of its own, the ground in 3D needs a trial on his PC, and after 2025 the Earth simply goes on (job 15).
- Nothing has been built or tried. No sum here has met his real AI or his save.

## Settled

I asked him twice about aliens and about things going wrong up there, and he passed the plan as it stands (20:15). So: **no aliens,** and **nothing up there is lost or goes wrong.** Either would be a design of its own, if he ever asks.
