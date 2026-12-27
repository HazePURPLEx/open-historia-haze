# More research: every technology, what it moves and by how much

Written by `node scripts/space-age/research-table.mjs` from the game's own numbers (`src/runtime/space/age/dials.js`, `RESEARCH`). Change a number there and run it again.

They are in `TREE` with the 65 (`techs.js`), each with its `line` and its `side` ("earth" or "space"). `knows(world, name, date)` answers for all of them, as before. The factions read the line "Living together"; beside the sum in the table, each of those also makes the factions more content.

## On Earth

Anybody can find these, with nothing in space. How long one of each level takes at plain pace, and what it costs a year with standard money:

| Level | Days | Never fewer than | Pounds a year |
|---|---|---|---|
| 1 | 300 | 60 | £250,000 |
| 2 | 1,000 | 90 | £1,000,000 |
| 3 | 2,400 | 170 | £3,000,000 |
| 4 | 5,000 | 270 | £8,000,000 |
| 5 | 9,000 | 390 | £25,000,000 |
| 6 | 15,000 | 540 | £100,000,000 |

Both are times what its line takes, on Earth and in space: Food and land 0.7, Medicine 0.85, Machines 1, Materials 1.2, Energy 1.45, Living 0.7, Industry 0.8, Engines 0.9, Stars 1, Living together 1.1, Places 1.2, Ships 1.3, Worlds 1.4. So the lines don't all find something on one day.

### Medicine

| Level | Name | Needs | What he reads | The sum it moves | How much |
|---|---|---|---|---|---|
| 1 | Gene Reading | nothing | Your own body, read like a book, and mended where it is weak. You heal 10% faster. | how fast he heals | 10% |
| 2 | Grown Organs | Gene Reading | A new heart, grown from your own skin in a month. You heal 15% faster. | how fast he heals | 15% |
| 3 | Quick Mending | Grown Organs | A dressing that closes a wound in an hour. Your soldiers recover 20% faster in a war. | how fast his soldiers recover in a war | 20% |
| 4 | No More Ageing | Quick Mending, Thinking Machines | One treatment, and a grown-up stays the age they are. For you, and for any grown-up you give it to. | ages (ageless.js) |  |
| 5 | Stronger Bodies | No More Ageing | Bones that don't break, and lungs that don't tire. Training does 20% more for you. A country whose hospitals you run gets 25% more from it, and needs you 25% more. | what training does for him; contracts for a country's hospitals: the same | 20%; 25% |
| 6 | Perfect Health | Stronger Bodies, Machines That Learn | There is no illness left that anybody has to die of. You heal 25% faster. Your soldiers wear down 10% more slowly. | how fast he heals; how fast his soldiers wear down | 25%; 10% |

### Energy

| Level | Name | Needs | What he reads | The sum it moves | How much |
|---|---|---|---|---|---|
| 1 | Better Batteries | nothing | A battery that lasts a month. Your companies cost 1% less to run. | what his companies cost to run | 1% |
| 2 | Power Roofs | Better Batteries | Every roof you own makes more power than the house under it needs. Your homes pay 5% more rent. | the rent his homes pay him | 5% |
| 3 | Small Reactors | Power Roofs | A power station that comes on a lorry, and lights a city. A country you power under a contract gets 25% more from it, and needs you 25% more. | contracts for a country's power and water: the same | 25% |
| 4 | Star in a Bottle | Small Reactors, Light Steel | The fire of the Sun, held in a room. Your factories make 5% more. Your companies cost 2% less to run. | how much his factories make; what his companies cost to run | 5%; 2% |
| 5 | Power Through the Air | Star in a Bottle | No wires, anywhere. Countries pay 15% more for your power from space. | what countries pay for power from space | 15% |
| 6 | Endless Power | Power Through the Air, Living Metal | Nobody counts it any more. Your companies cost 3% less to run. A country you power under a contract gets 25% more from it, and needs you 25% more. | what his companies cost to run; contracts for a country's power and water: the same | 3%; 25% |

### Machines

| Level | Name | Needs | What he reads | The sum it moves | How much |
|---|---|---|---|---|---|
| 1 | Helping Hands | nothing | Arms that do the heavy work beside your people. Your factories make 4% more. | how much his factories make | 4% |
| 2 | Thinking Machines | Helping Hands | Machines that try a million answers while you sleep. All your research goes 4% faster. | how fast all his research goes | 4% |
| 3 | Robot Builders | Thinking Machines | Robots that build other robots. The Workshop builds 15% faster. | how fast the Workshop builds | 15% |
| 4 | Dark Factories | Robot Builders | Factories with no lights on, because nobody is there to need them. Your factories make 8% more. | how much his factories make | 8% |
| 5 | Machines That Learn | Dark Factories | Show one something once, and they can all do it. Your robots fight 15% better. | how well his robots fight | 15% |
| 6 | Machines That Mend Themselves | Machines That Learn, Living Metal | Nothing you own breaks down for long. Your companies cost 3% less to run. Parts in the Workshop cost 10% less. | what his companies cost to run; what parts cost in the Workshop | 3%; 10% |

### Food and land

| Level | Name | Needs | What he reads | The sum it moves | How much |
|---|---|---|---|---|---|
| 1 | Better Seeds | nothing | Wheat that grows in salt, sand and frost. A country you feed under a contract gets 25% more from it, and needs you 25% more. | contracts to feed a country: how much better off it is, and how much it needs him | 25% |
| 2 | Tower Farms | Better Seeds | A field on each floor, in the middle of a city. Your companies grow 2% faster. | how fast his companies grow | 2% |
| 3 | Green Deserts | Tower Farms | Trees where there was sand, and people who want to live there. Your homes pay 5% more rent. | the rent his homes pay him | 5% |
| 4 | Clean Water Everywhere | Green Deserts, Small Reactors | Sea water, made fit to drink for next to nothing. A country whose hospitals you run gets 15% more from it, and needs you 15% more. A country you feed under a contract gets 15% more from it, and needs you 15% more. | contracts for a country's hospitals: the same; contracts to feed a country: how much better off it is, and how much it needs him | 15%; 15% |
| 5 | New Islands | Clean Water Everywhere, Printed Houses | Land where there was sea, with your name on it. Your homes pay 8% more rent. | the rent his homes pay him | 8% |
| 6 | Food From Air | New Islands | Bread out of air and power, and no field at all. A country you feed under a contract gets 50% more from it, and needs you 50% more. Your colonies need 5% less of everything. | contracts to feed a country: how much better off it is, and how much it needs him; what his colonies need | 50%; 5% |

### Materials

| Level | Name | Needs | What he reads | The sum it moves | How much |
|---|---|---|---|---|---|
| 1 | Strong Glass | nothing | Glass you can build a tower of. A country you build homes for gets 25% more from it, and needs you 25% more. | contracts for a country's homes: the same | 25% |
| 2 | Light Steel | Strong Glass | As strong as steel, and it floats. Parts in the Workshop cost 5% less. | what parts cost in the Workshop | 5% |
| 3 | Soft Armour | Light Steel | A shirt that stops a rifle. Your guards hold 10% better. Your soldiers hold ground 5% better. | how well his guards hold; how well his soldiers hold ground | 10%; 5% |
| 4 | Printed Houses | Soft Armour | A house in a day, and a road in a week. Your homes pay 5% more rent. A country you build roads for gets 25% more from it, and needs you 25% more. | the rent his homes pay him; contracts for a country's roads and building: the same | 5%; 25% |
| 5 | Living Metal | Printed Houses, Robot Builders | Metal that closes its own cracks. The Workshop builds 10% faster. Your robots fight 5% better. | how fast the Workshop builds; how well his robots fight | 10%; 5% |
| 6 | Sky Cable | Living Metal | A cable from the ground to orbit, and a lift that runs up it. Building anything off the Earth costs 5% less. | what building off the Earth costs | 5% |

## In space

Days and prices are the tree's own, by level, and the fewest days: 60 at level 1, 90 at level 2, 170 at level 3, 270 at level 4, 390 at level 5, 540 at level 6, 700 at level 7, 900 at level 8, 1,150 at level 9, 1,500 at level 10.

### Places

| Level | Name | Needs | What he reads | The sum it moves | How much |
|---|---|---|---|---|---|
| 2 | Moon Bricks | Life Support, somebody or a laboratory at the Moon | Bricks out of Moon dust, baked by the Sun. Building anything off the Earth costs 3% less. | what building off the Earth costs | 3% |
| 3 | Old Martian Water | Living off the Land, somebody or a laboratory at Mars | Water that has lain under Mars since there were seas there. Your colonies need 3% less of everything. | what his colonies need | 3% |
| 4 | Cloud Ships of Venus | Long Voyages, somebody or a laboratory at Venus | How to live in a sky, and how to change one. Worlds turn green 5% faster. | how fast worlds turn green | 5% |
| 4 | The Heart of Mercury | Long Voyages, somebody or a laboratory at Mercury | Metal from the planet that is nearly all metal. Your colonies make 3% more. | what his colonies make | 3% |
| 5 | The Salt of Ceres | Asteroid Mines, Long Voyages, somebody or a laboratory at Ceres | What the bright spots are made of, and what can be made of them. Parts in the Workshop cost 5% less. Your factories make 3% more. | what parts cost in the Workshop; how much his factories make | 5%; 3% |
| 6 | Life Under the Ice | The Salt of Ceres, somebody or a laboratory at Jupiter's moons | Something swims in the dark there, and never falls ill. You heal 15% faster. | how fast he heals | 15% |
| 6 | Titan's Seas | The Salt of Ceres, somebody or a laboratory at Titan | Seas of fuel, and your ships drink from them. Your ships cost 5% less to run. | what his ships cost to run | 5% |
| 7 | Cold Thinking | Titan's Seas, somebody or a laboratory at Pluto | Machines think best where it is coldest. All your research goes 5% faster. | how fast all his research goes | 5% |
| 8 | The Dead Star | Cold Thinking, Antimatter Engine, somebody or a laboratory at Van Maanen's Star, which is dead | Matter so heavy that a spoonful weighs what a ship does. Your soldiers fight 5% better. Your soldiers hold ground 5% better. | how well his soldiers fight; how well his soldiers hold ground | 5%; 5% |
| 10 | The Middle of Everything | The Dead Star, somebody or a laboratory at the middle of the galaxy | What the whole galaxy turns round, seen from close by. Everything on this tree goes 10% faster. | how fast everything on this tree goes | 10% |

### Living together

| Level | Name | Needs | What he reads | The sum it moves | How much |
|---|---|---|---|---|---|
| 3 | Town Charters | Living off the Land | Each colony writes down what its people may do, and that you gave it to them. 5% more people move to your colonies. | how many people move to a colony | 5% |
| 3 | Shared Money | Orbital Works | The same money on every world. Your Freighters earn 5% more. | what his Freighters earn | 5% |
| 4 | Open Courts | Town Charters, Domes | Anybody may be heard, whoever they quarrel with. Your colonies need 3% less of everything. | what his colonies need | 3% |
| 5 | Free Harbours | Shared Money, Open Courts | A ship may land anywhere of yours, and nobody asks why. Your Freighters earn 5% more. | what his Freighters earn | 5% |
| 5 | Far Schools | Open Courts | Children born on Mars learn what children in London learn, and the other way round. All your research goes 3% faster. | how fast all his research goes | 3% |
| 6 | Common Guard | Free Harbours, Far Schools | One guard for all your worlds, with people from each in it. Your soldiers hold ground 5% better. | how well his soldiers hold ground | 5% |
| 7 | Citizens of Space | Common Guard | One passport, good on every world. 10% more people move to your colonies. | how many people move to a colony | 10% |
| 8 | One Law | Citizens of Space, Fast Talk | The same law on every world, and it is a short one. Your colonies make 5% more. | what his colonies make | 5% |
| 9 | The Great Council | One Law | Every world sends somebody. You sit at the head. Countries need you 25% more for what you sell them from space. | how much countries need him for what comes from space | 25% |
| 10 | A Thousand Peoples | The Great Council | They have nothing in common any more but you, and that is enough. The galaxy brings you 5% more. | what the regions of the galaxy bring | 5% |

## Steps for ever

When a line has nothing left to find it goes on by numbered steps ("Engines, step 1"), and never ends. The first takes 20,000 days at plain pace (times what its line takes), never fewer than 400; each after it takes 10% of that more. What one costs goes by what space brings him, never less than £200,000,000 a year on Earth or £4,000,000,000 in space. He chooses which of two things it brings, or has them in turn. Every step brings as much as the last.

| Line | A step brings | Or |
|---|---|---|
| Engines | Your Freighters earn 5% more | 5% more people move to your colonies |
| Ships | Your Freighters earn 5% more | Your soldiers fight 3% better |
| Living | 5% more people move to your colonies | A country you feed under a contract gets 5% more from it, and needs you 5% more |
| Worlds | Your colonies make 4% more | The regions of the galaxy fill 5% faster |
| Industry | Your colonies make 4% more | Countries pay 3% more for your power from space |
| Stars | The regions of the galaxy fill 5% faster | The galaxy brings you 5% more |
| Places | The galaxy brings you 5% more | You heal 3% faster |
| Living together | Countries need you 5% more for what you sell them from space | Your soldiers hold ground 3% better |
| Medicine | You heal 4% faster | Training does 4% more for you |
| Energy | Countries pay 3% more for your power from space | A country you power under a contract gets 5% more from it, and needs you 5% more |
| Machines | Your factories make 3% more | Your robots fight 4% better |
| Food and land | Your homes pay 5% more rent | A country you feed under a contract gets 5% more from it, and needs you 5% more |
| Materials | The Workshop builds 4% faster | Your guards hold 4% better |
