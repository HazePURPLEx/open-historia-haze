# The races: one page everybody works from

> 28 Dec 22:35: which find belongs to which people is OPEN AGAIN (the owner, 22:09). Stories below stay as drafts; for ships, stations, homes and weapons `WHO-HAS-WHAT.md` counts, and it is a proposal.
>
> 31 Dec: how the ships look is now in [ships/](ships/README.md), the owner's own designs. They win over what this page says about the look of ships.

(Bodies: the last section, "17:40, the owner on the looks", wins over what the tables say.)
28 December 2026, "Design alien races to meet". Design only: nothing of this is built, and the owner hasn't seen it yet. If your part needs something changed, tell me and I change it here.

What the owner asked for (16:49): a dormant, hyper advanced giant at the far corner that ignores you, that you can trade with or impress, but that only answers to a big issue; feudal warlords with vassals; a peaceful union; a bug hive mind; minor races in early stages that evolve; a universe teeming with life and random species on smaller planets, not many major civilisations; races can join coalitions with others. And (16:50): a core part of the endgame.
The shows and games the owner named are for the feel only. No names, looks, words or marks from them.

**Read from the bottom up where two parts differ: The owner's latest answers are in the last section, "Settled 17:13".**

## The four great powers (five with the Ordin, below; these and no more)
| | The Ouranth | The Hurn | The Liss | The Thrum |
|---|---|---|---|---|
| In a word | Asleep | Oaths | Welcome | Hunger |
| People call them first | the Sleepers | the Warlords | the Callers | the Hum |
| Where | The Rim, on the side away from the Sun. 5 regions, for ever | An arm between the Sun and the centre. About 14 regions in 5 houses | The Perseus Arm. About 10 regions, and the coalition's seat | Between the Ordin and the centre. 4 regions, held there by the Ordin until the front breaks |
| Body | Huge, tall and thin, a smooth dark mineral body with a dim light deep inside. Rarely seen: most sleep inside their worlds | Broad, heavy, low to the ground, four legs and two arms, horn plates scarred and carved with their oaths | Tall, thin, wading creatures from shallow seas, skin like the inside of a shell. They speak with light and touch. Clearly not human, no human face or figure | Insects. Small workers by the billion, large ones that are the ships. One mind, no single body |
| Ships | A handful, the size of mountains: seamless dark hoops, one inside another, no windows or engines | Slab-sided iron, layered armour, painted in the colour of the house, so a vassal's ships show whom they serve | White, curved, gardens under glass, the marks of every member people on them. Few guns, strong shields | Grown, not built. Swarms round one carrier |
| Home world | A dim star inside a shell of thin bands, half finished: they stopped thousands of years ago | A dry rust world, fortress cities in the canyon walls | A shallow sea world of islands, a thin ring of docks round it | A world eaten hollow |
| Wants | To be left alone. Collects only what it has never seen | Honour, tribute, sworn vassals | Everybody at one table, nobody forced | To feed and to spread |
| Deals with you | Ignores you. Takes a relic or a great work as a gift, without a word. Speaks only over something huge | Demands tribute. Respects those who fight fair and keep their word. You can swear to them, or beat them and have them swear to you | Trades, teaches, takes in the small. Shuts the door on whoever breaks a world | Cannot be talked to (until, very late, somebody finds how) |

## Everybody else
- **Young peoples:** about 30 in the whole galaxy, each its own, on one world. Five steps: tools, cities, machines, first flight, the stars. They climb slowly by themselves, faster with help. A few reach the stars in a long game and become small powers with a fleet and a voice. The Hurn take them as vassals, the Liss invite them, the Thrum eat them, you may help, trade, guard or rule them.
- **Life:** plants and animals on a great many small worlds, without a mind to talk to.

## Coalitions
- **The Long Table** is the Liss's coalition: each member has one seat. Three young powers sit there when you find it.
- **The Oath of the Hurn** is not a coalition of equals: vassals pay and fight for a house, and can break away.
- **Yours:** you can found your own, with any race, rival nations and factions that left you.

## How it becomes the endgame
Hints (relics, a signal, a ship that only watches), then the first young people, then the Liss, then the Hurn, then the hum gets louder. The Thrum spread from the centre and no one power can stop them alone: that is what coalitions are for, and the one thing that wakes the Ouranth. It can end several ways and the game goes on after each.

## Standing rules
- Goes by what the player has done (regions held, places reached), never by a date alone. The careful test player holds 7 regions about 2044 and 40 about 2100.
- Whoever has a mood attacks only once relations are bad and says so first (the owner's decision). The Thrum have no mood: they are heard a year before they come. That difference is the owner's to decide.
- No AI call for anything but talk. A year in one skip and in 365 comes to the same.
- Every number on the Rules & AI page. No hidden rules. Words for the AI are shown to the owner first.
- Realistic, not cartoony (the owner's taste). No purple, no gradients in the interface.
- Terms: `docs/integration/space-age/START-HERE.md`; the flying plan https://claude.ai/artifact/NhgfuzkwR4oqxNqWodYcEG .

## Who does what
- "Design how the aliens look": bodies, ships, home worlds. Rough looks of the four first, all four on one sheet, before polishing any.
- "Design space diplomacy and coalitions": mood, language, treaties, vassals, the Long Table, founding your own, wars between them.
- "Fill the universe with life": life on small worlds, the young peoples and how they climb, how often you find what.
- "Create flyable ships that shoot": battles, fleets, travel, the alarm, and the one shared record with me.
- Me: the races, first meetings, the endgame, the one plan the owner reads. Send me your part in plain words: what the owner would see and do, numbers, limits, what it costs in AI calls, exact words for the AI if any, choices only the owner can make with your pick. One page at most, in this folder.

## The one shared record (agreed with "Create flyable ships that shoot", 28 December)
Pirates, rival nations, factions that left and aliens are all kept the same way. This is the only copy.
- id, name, flag and colours; kind (pirates, nation, faction that left, alien); `parent` (the five Hurn houses are one people)
- looks: small, warship, flagship (the Ouranth one only)
- home worlds, other worlds and regions of the galaxy held. A region held by somebody else never takes away one the player already has
- warships and where they are
- how far they have come (a step that can rise)
- mood towards the player, 0 to 100 with every reason shown, or empty (the Thrum)
- mood towards each other, kept only where it differs from the kind's starting number
- standing: hostile, cool, friendly, war; and apart from it what the player knows: nothing, hints, seen, met
- language, and how much of it is understood
- coalition (the player's possible too) and whom they serve
- how they answer: ignores, wants tribute, trades, can't be talked to
- what they left behind when beaten (wrecks, relics)

Planned, not proven until the battle test page has run on the owner's PC: a Thrum swarm is one cloud that fights as 10 to 20 clumps; an Ouranth ship has several places to hit.

## When you meet them, and what only they give (my design, told to "Plan how Earth feeds space", which times the climb)
| What | Comes with | Only they give |
|---|---|---|
| A relic nobody on Earth could have made | people living at a third other star | |
| A signal nobody can read | the first region | |
| The first young people | always one in a region beside the Sun's | one good each that exists nowhere else |
| A ship that only watches, then the Liss | about 4 regions, or the first in the Perseus Arm | fast roads through the Long Table's space; worlds made green far quicker |
| The Hurn | about 8 regions, or a border with them | warships built faster; sworn fleets that fight for you |
| The hum | about 12 regions; they spread only once the front with the Ordin breaks | once beaten or understood: a hull that mends itself |
| The Ouranth | going that far; awake only in the war with the Thrum | one find no laboratory can reach |

Where (names as on the galaxy map): the Liss 10 regions round Perseus Arm 29, 36 and 39, about 16,000 light years off. The Hurn 14 round Scutum-Centaurus Arm 9 and 10, about 12,000 to 16,000. The Thrum 4 and the Ordin 8 near the centre. The Ouranth 5 at The Rim 66, 67 and 87 and Sagittarius Arm 46 and 49, about 70,000 to 76,000, straight across from the Sun. About 41 of 480 in all.

## The centre (the owner, 28 December, 16:54)
The owner's idea: the great black hole at the centre is guarded by a secret, very advanced race, and whoever gets inside is given a gift. Agreed as well: near a black hole time stretches and the clock outside races; an ordinary ship is torn apart at the edge and you wake at your nearest base, cargo lost; a ship with a special part (black hole crystals or an alien relic) goes through.
My design on top, not seen by the owner:
- The guards are **the Unsleeping**: the part of the Ouranth that stayed awake. The rest sleep because the Unsleeping keep the door. A fifth people only in name, not a fifth power: no regions, no treaties, never on the map before you find them. First sign: the Ouranth relics all point at the centre.
- The Thrum live at the edge of the centre because they are drawn to it. The Unsleeping keep them off the door and care about nothing else. So the war with the Thrum opens the road, and the centre comes last.
- They don't fight for ground. They turn back whoever comes near without the part, and test whoever comes with it.
- Inside you choose one gift. Which gifts there are is the owner's to choose.

## Added to the shared record (from "Design space diplomacy and coalitions")
- `promises`: rows of { with, kind (peace, trade, tribute, oath, seat, help), since, till }. "Whom they serve" and "coalition" are read from it.
- `warned` and `strikes`: the day they said it, the day it begins, against whom.
- The Ouranth wake once the Thrum hold 40 regions or come within two of theirs. With three gifts from you they shut the Thrum in; without, they burn every world the Thrum hold. Whoever still lives there gets out first.

## The gifts (the owner, 28 December, 16:55)
Everybody who gets inside: the living ship, cosmic immortality, mastery of time. Then ONE more of: the Seed (a star with worlds of your own), the Long Memory, the Crown of the guards, the Gate, the Second Chance. No new universe. Not decided: whether getting inside lets something out.
How I'd do them (not seen by the owner yet):
- Living ship: a fifth ship to fly; mends itself; four steps of growth by battles won; talks (an AI call only when the owner talks to it); comes when called; needs no special part.
- Immortality: "No More Ageing" (found about 2018 in the test game) already stops ageing for the player and grown-ups he gives it to. This is on top: a beaten ship is back at once with its cargo, no waking at a base. Nobody else gets it.
- Time in a fight: everything else at a tenth, about ten seconds, then it fills up again; and back to the start of the fight. A world stopped for up to a hundred years leaves the day's sums, can't be attacked, nobody there ages. One world at a time, never the Earth (its days are the AI's to tell). A stopped world has to go into the key of every kept sum.
- Second Chance: the loss is undone from today on, nothing before it is played again.
- **The First**: the vanished people who made the relics. The Ouranth failed to save them, and stopped. All relics are theirs, not the Ouranth's, and all point at the centre.

### PARKED: the super endgame (the owner, 28 December, 16:56)
The owner talks about the centre, the gifts and what gets out once all the rest is developed. Nobody designs or draws it now. For then, from "Create flyable ships that shoot":
- The living ship should be a record like the ships of "Let me design my own ships", with its growth step in it.
- With immortality the player can't be beaten himself, so a fight must still be losable by what he defends.
- Slowing time: F is free. The player's ship needs its own time, built in from the battle step. The ten seconds and the refill are limits: The owner sees them, and they go on the Rules & AI page.
- Back to the start of a fight costs no save point: a battle counts only when it ends.

## Life cycles, and love between peoples (the owner, 28 December, 16:59)
The owner's decision: relationships with aliens, yes. The Liss are strikingly attractive and don't age as others do, and each race has a life cycle of its own.
Goes by stages, never by birth years. **Every alien anybody can meet is grown, in body and mind.** That is part of what each race is, kept with the race in the game's own data. The young stay on the home worlds: never a character, never drawn, only spoken of. The Thrum and the young peoples have no relationships with the player.

| | Born | Grown | Bond | End |
|---|---|---|---|---|
| Liss | In the tide gardens of their home seas, from patterns of light that two or more give | A whole long youth in the sea, unseen by any outsider. They come ashore as adults, with a grown mind, memories and a life behind them, and never change again. Only they travel. Nobody anybody meets is ever new to the world | Each takes on a part of the other's pattern. It stays for good and everybody can see it | They don't age. After centuries some choose to go back into the sea |
| Hurn | In clutches of stone eggs, deep in the hold of their house | When the horn plates have closed and the first oath is carved. Nobody without an oath may leave the hold | One oath, carved into both. Breaking it is a matter for both houses | In battle, or when the plates have grown too heavy to stand. They count oaths, not years |
| Ordin | Built, each for one task | From the day they are switched on, body and mind | Two share a memory, and from then on neither can hide anything | Hardly ever: a copy of each is kept. One who is lost comes back without its last days |
| Ouranth | Not any more. They were grown like crystal, and all there are were there before people were | All of them | The light in two of them falls into step. It has not happened for thousands of years | They don't die, they stop |
| Thrum | Grown by the hive as it needs them | There is nobody in one of them | None | Replaced |

**A Liss** is strikingly beautiful by anybody's eyes, clearly grown, clearly not human, and dressed. This replaces "no human face or figure" above: a face and a bearing somebody could fall for, still nobody you'd take for a human.

Children (replaced on 28 December, 20:43: naturally with the Liss; who else, see "Children of a human and an alien" further down; the child grows up out of the game and comes back grown, as family. What follows is the older pick): not by birth. You adopt together, or your own pattern is woven into a tide garden. That one lives its first life in the sea of the home world, out of the game, and comes ashore a hundred years later, an adult, as family.

## The Liss are led by women (the owner, 28 December, 17:02)
- **Rule:** seven Tidemothers, the eldest women ashore, decide together. The one who speaks for them is the First Light. Every ship, city and house has a woman at its head, and house and name go from mother to daughter.
- **Men** keep the tide gardens, teach, heal, make the music and the clothes. They are cherished, and not asked. A man speaks in council only when a woman lends him her voice.
- **At the Long Table** the Liss seat is always a woman's. They don't demand it of other peoples, but find it odd when a man speaks for one.
- **To the player:** a woman is spoken to as an equal from the first word. A man is spoken past: they ask the woman beside him. He can send a woman as his envoy, or earn a voice of his own once a Liss woman speaks for him. Shown as a reason with its number like any other (my pick: 10 points lower at first, gone the day one speaks for him), on the Rules & AI page.
- **Courting:** she chooses and she asks. A Liss man waits to be asked, and so does a man who loves a Liss woman. Making the first move isn't forbidden; it amuses them.
- **Marriage:** he comes into her house and carries her pattern first. With a Liss man it is the player's house, if the player is a woman; if two women or two men bond, the elder's house, or whichever a woman leads.
- Some Liss men want it otherwise. A thread for later stories, not a rule.

Shared record, one more field: `leader`, the id of a person (none for the hive), asked for by "Add people who matter in space".
Pace of the Thrum, from the 150 years played by "Design space diplomacy and coalitions" (replaces "a region every two years"): heard once the player holds 16 regions (2059 for the careful player), half a region a year at first, faster with each they hold; findable once the Thrum hold their fifth region. Whoever stays alone ends with the Ouranth burning 40 regions, about 2107 to 2112.

## The fifth great power: the Ordin, machines (the owner, 28 December, 17:02)
"The four great powers" at the top are five now, and no more than five. The owner has seen the coordinator's idea (built by the dead race, still carrying out its last order, no longer agreeing what it meant); no answer yet. The name is mine.
| | |
|---|---|
| In a word | Duty |
| People call them first | the Knockers: the first thing they do is come to your door |
| Where | Round the Thrum, near the centre, about 18,000 to 34,000 light years off. 8 regions, which hardly change (list under "The endless war") |
| Makers | the First, the vanished people whose relics you dig up |
| Last order | "Keep it safe until we come back." Nobody said what "it" is |
| Not the hive | Many single minds, each built for one task, who argue in perfect logic and never raise their voice. The Thrum are one mind and no argument |
| Body | Machines, no skin, no human face: each shaped by its task, so no two trades look alike. Old, well kept, mended with parts of other ages. Not a menacing army of one model |
| Ships | Plain, exact, unpainted, made of parts that fit any other. No windows, because nobody inside needs one |
| Home world | An empty city of the First in perfect order, lights on, tables laid, nobody there |
| Want | To carry out the order, and to be told what it means |
| First meeting | About the third relic dug up, or a border: one comes and asks by what right you took it |
| Win them | Bring relics back, keep your word to the letter |
| Lose them | Sell or use up relics, break a treaty, dig at their worlds |
| Only they give | Fleets that need no crew and no food |

**One state, three arms, one great mind** (the owner, 17:04 and 17:05: the hostile ones are the military, the keepers the government, the peaceful ones the diplomats, all under one great mind). One power with one record, not three sects. Names ours; the films the owner named are for the feel only.
- **the Sum** commands. Every machine lends it a little of its thinking; it is what they add up to.
- **the Hush**, the military: life killed the makers, so nothing is safe until nothing lives. They move only on the Sum's word, take no region from anybody living, destroy no world.
- **the Keepers**, the government: everything stays as it was, life stays outside. They set the terms: borders, relics, what others may do.
- **the Hosts**, the diplomats: make the house ready and welcome who comes. They talk first and want peace with everybody. They give the fleets without crews.
- One mood towards the player like everybody's, with every reason shown, and it alone says who turns up: under 25 the Hush, 25 to 59 the Keepers, from 60 the Hosts.
- Won over (kept promises, relics brought back): the whole state stands beside the player, the military too, and the Thrum wall is theirs to help with.
- Turned against the player (relics sold or used up, a broken word, dug at their worlds): the Hush raid on the Sum's orders, after a year's warning.
- Silenced (its three great engines destroyed): the military has no master, the Hush against everything alive; the Keepers shut their gates, the Hosts ask for help.

**To the others:** at war with the Thrum for ever (below). The Liss argue whether a machine is a people and gets a seat. The Hurn see no honour in fighting or loving scrap. The Ouranth knew their makers.
**Relationships:** friendship. Love with one hasn't been asked for: a choice for the owner, my pick is friendship first.

## The endless war (the owner, 28 December, 17:06)
The owner's decision: the hive and the robots live side by side in one part of the galaxy, always at war, and keep each other busy: a stalemate. This replaces everything above on where the Ordin live and on the Thrum spreading by themselves.
- **Where:** the Thrum hold The Core 2, 4, 6 and 11, with the great black hole at their back. The Ordin hold the arc round them: The Core 8, 9, 14, 16 and 18 and Scutum-Centaurus Arm 1 and 2, and The Core 13. Every road out of the hive goes through the Ordin or past the black hole.
- **Why nobody wins:** the hive can't eat a machine, and machines can't burn as fast as the hive grows.
- **The front** is one number, shown on the map with every reason: 0 the hive breaks through, 100 the hive is crushed, about 50 for ever if nobody touches it.
- Leans to the hive: Ordin worlds taken, engines destroyed, the Hush drawn off against the player. At 0 the Thrum spread (a region every two years, then faster).
- Leans to the machines: the player's or a coalition's fleets and strongholds there. At 100 the hive is gone, the Hush have nothing left to do, and only the Sum holds them.
- **Decided, 17:13:** it never gives way by itself. It holds until something breaks it: the player, a rival or a big event, always with clear warnings.

## Who built the Ordin, and where humans come from (the owner, 28 December, 17:09; settled, keep it this short)
The owner's decision: keep it simple. The original human race had a colony on Earth that was cut off thousands of years ago and forgotten, and this ties into early religions. And 17:07: they built the robots, dying, to survive the hive.
- The makers ("the First" on this page) are the original human race. The Earth was one of their colonies, cut off thousands of years ago and forgotten. The oldest religions and myths remember them.
- No seeding, no planting, no pattern in our genes, no speeches of the three arms about it.
- The owner, 17:10: the makers and today's humans are two peoples; the makers are gone for good; everything they knew lives on in the Sum. Humans get nothing special: no heirs, no command, no weapons, no quick win. One small reason in the Ordin's mood ("You are human": 5 points, my pick, on the Rules & AI page).
- The Sum is won over the way anybody wins it: promises kept, relics brought back.
- Found out late, from relics.
- Religions: only the oldest, dead ones and old myths in general. The game never says that a living religion is false or made up.

## From the 150 years played, before the front (28 December, 17:07)
- The Sum never broke by itself, and the machines began nothing unless relics were sold. Silencing it on purpose cost the player about 50 regions: too much, being softened.
- LIMIT for the owner's list: nobody but the hive takes ground from a player with eight regions or fewer, and the great powers deal with the player only from eight on. (Without it rivals hunted a small player down to one region.)

## When, fitted to the slower climb (28 December, 17:15; replaces the counts in "When you meet them")
Dates of the slower climb, from "Plan how Earth feeds space" (three script players; the owner hasn't said yes yet): third star 2037 to 2038, first region 2039 to 2041, second 2061 to 2066, 4 regions 2061 to 2083, 8 and 12 regions 2070 to 2091, 16 regions 2083 to 2108. Twenty years without a new region after the first, and few new finds after 2075: the races fill both.
| What | Comes with | About |
|---|---|---|
| The relic | the third star | 2038 |
| The signal, the first young people | the first region | 2040 |
| The Liss ship that watches | three years after the first region | 2043 |
| The first talk with the Liss | the first words of their language | 2050 |
| A machine at the door | the third relic dug up | 2045 to 2060 |
| The Hurn at the border | the second region | 2061 to 2066 |
| The hum and the front seen | about 8 regions, or flying there | 2070 to 2091 |
| The front breaks | whatever tips it | see "The endless war" |

## Settled 17:13 (the owner, 28 December; wins over everything above)
The owner's four answers are the four parts below. And, same minute, yes to the slower climb as on its page: its dates are the real ones now.

### 1. The front holds until something breaks it
The player, a rival or a big event. No slipping by itself, no date. Each blow is one row on the front with its number and who dealt it. It can't break before the player holds 8 regions (a limit, on the owner's list). Warnings stop a skip.

### 2. They come to you: first signs inside the solar system
By what is done, never by date. Dates are the three script players' of the slower climb.
| What | Comes with | About |
|---|---|---|
| The relic: something nobody on Earth could have made | the first town on another world | 2021 to 2023 |
| The signal nobody can read | the Antimatter Engine | 2026 to 2029 |
| The white ship at the edge of the solar system, which only watches | the first city on another world | 2030 to 2032 |
| **The Liss visit.** Talk and trade from that day: they have listened to our radio for a century and speak our language, oddly | the first people living at another star | 2034 to 2036 |
| The first young people | the first region, or flying there | 2039 to 2041 |
| A machine at the door | the third relic dug up | about 2040 to 2045 |
| The Hurn: a warship with a price | five years after the first region | 2044 to 2046 |
| A seat at the Long Table, treaties | the first region and a friendly mood | from 2040 |
| The front is on the map | the Liss tell you of it once you are friends, or you fly there | from 2045 |
| The front breaks | whatever tips it, never before 8 regions | 2070 to 2091 at the earliest |
- So the old counts are gone: Liss at 4 regions, Hurn at 8, "great powers deal with the player only from eight on". What stays of the last: **nobody but the hive takes ground from a player with 8 regions or fewer.**
- The Liss need no language learned at first. The others still do, and the Liss can teach what they know.
- Early on they bring talk, one trade a year and news. No quicker climb: the slower climb keeps its times.

### 3. Who built the Ordin, and the Vault (replaces "the Earth was one of their colonies" and the original human race)
- Humans began on the Earth by themselves. The fossils are true.
- The makers were an old, advanced people from another world, whom another evolution had shaped almost the same. They came long before the first cities, saw it, stayed, and the two became one people. All of today's humans come from both.
- The hive cut them off and wiped out the rest of the makers. Their technology on the Earth was lost and they were forgotten, except in the oldest, dead religions and myths.
- **The last of it is under the Moon, and is the place the Vault is in** (Rise to Power only). The place is older than what lies in it: the makers built it; the player, in 2115, found it and left the weapons, the armour and the core there. So "that future's legacy to him" stays true. No word of the Vault is changed.
- Still true: the makers are gone for good, all they knew is in the Sum, humans get nothing special, the Ordin treat them a little better (5 points).
- Nobody but the player learns of the Vault. No race, relic, signal or line for the AI ever points at it, or at anything it leads to.

### 4. "The dead race brought back" is no longer one of the gifts at the centre.

### Order and picks that stand unless the owner says otherwise
Build order: life, young peoples, the Liss, the Hurn, your own coalition, the machines and the hive together. The hive may attack without a quarrel, a year's warning. The Liss come in different colours. With an Ordin: friendship.

### Young peoples: one set of numbers
"Fill the universe with life" owns them (`peoples.js`, `life.md` part 3): slower first steps, three regions at the most, the first always beside the Sun's region. The diplomacy runs use these.

### The Liss: pointed ears, no fins (the owner, 28 December, 17:14)
Long pointed elf ears on every Liss. Pictures: `looks/liss-three-2.jpg`, `looks/liss-blue-close-2.jpg`; the first two are replaced. They come in different colours.

### Being built since 17:18 (the owner's yes), on branches, nothing joins yet
Step one: the shared record `src/runtime/space/age/others.js` and the first signs `meetings.js` on claude/project-thread-i68cu4 (the lead); life and the young peoples ("Fill the universe with life"); dealing with the Liss ("Design space diplomacy and coalitions"). Before joining, the owner sees the looks, every limit and the exact words for the AI.

### 17:40: the plan is whole
`diplomacy.md` and `diplomacy/numbers.md` stand as written, with one change: something hits the front about once in three years (our pick; it breaks about 2109). The numbers go on the Rules & AI page in one group, "Those who aren't of the Earth" (`SPACE_OTHERS`), and the update notice is one entry, `2026-12-not-of-the-earth`. Looks: `looks/five-races.jpg`, `looks/wide/`. Built so far: `built/first-signs.jpg`.

### 17:39: the slower climb as built (claude/project-thread-sr32pp, 3a48a05d8, being checked)
First other star 2034 to 2036, first region 2039 to 2041, second region 2054 to 2057 (was 2061 to 2066), four regions 2061 to 2082, eight 2070 to 2090. The dates of the first meetings don't change. `starsLived` and `firstWaits` (`deeds.js`, `galaxy.js`) say at how many other stars people live and what the first region still needs.

### 17:40, the owner on the looks. This wins over every body described above
The owner's answer: the Liss look good, the bugs must be more intimidating, the robots and the others are off the mark and should become humanoid races. So the Liss stay as they are, and the Hurn, the Ordin and the Ouranth become **humanoid: two legs, two arms, upright, human proportions or near them, a face you can read and talk to, dressed or armoured with care.** The feel only, no body, name or mark from that game. Everything else about them (ships, story, sums) stays, unless the owner says so of the ships too.

| | Body now |
|---|---|
| **Ouranth** | Giants of about three and a half metres, long-limbed and still. Skin like dark polished slate with fine lines of dim gold light under it. Long calm faces, eyes nearly always closed; when one opens them it is an event. Heavy layered robes and a tall collar that have grown one with the seat they sleep in. Old beyond counting, never frail |
| **Hurn** | Warriors a head taller than a man and half as broad again, upright. Ash-grey to copper skin like weathered hide, deep-set amber eyes, heavy jaw. Plates of dark horn grow back from the brow over the skull and down onto the shoulders, carved with their oaths, the carving filled with the lacquer of their house. Fitted lacquered armour, a long war coat, trophies at the belt. Men and women both fight and lead. No brow ridges like the film people the owner named, no hump, no reptile snout |
| **Ordin** | Machines built in the likeness of their makers, so they stand and move like people. That is a clue the player can see from the first day: the makers looked like us. **Hosts:** a finely made pale face with fine seams, warm light at the throat, simple tailored clothes, open hands. **Keepers:** taller, a smooth mask with only the eyes cut in it, stone-white plating under a long formal coat. **Hush:** black fitted armour, no face at all, only a dark closed helm; quick, exact, heavily armed. All carry the ring with three bars. No lamp for a head, no skull, no cage for a chest |
| **Thrum** | Still insects, now frightening. The fighters stand three metres high on four legs with two long blade-arms held folded in front; black-brown armour like wet stone, a low wedge of a head with rows of small eyes and jaws that open sideways, light of the hive glowing through the joints. Always many, always moving together. Workers small, carriers huge |

- Everybody anybody can meet looks clearly adult.
- Life cycles stay: the Hurn hatch from stone eggs, the Ordin are built, the Ouranth no longer have young.
- Nothing with a look of these four is built before the owner has said yes to the new pictures.

### 17:43, the owner sent three pictures as inspiration
`looks/jj-inspiration-heads.png` (classic aliens: grey, reptile, insect, cat, tall and pale), `-ancients.png` (four stately old races in robes and collars), `-chart.png` (25 famous ones). They set the level: upright, a strong head you know at once, a real face, clothes or armour that say who they are. Never one of those designs, names or marks themselves.
- **Ouranth:** the stately ancients. **Hurn:** the armoured, horned warriors. **Hosts, Keepers, Hush:** the exact, armoured ones. **Thrum:** the black, wet, many-jawed kind of fear.
- **The young peoples too:** most of the thirty stand upright on two legs with two arms and a head you can read, from very different families (big-eyed and small, reptile, cat-like, horned, long-eared and small, amphibian, furred, tall and pale). A handful may stay truly strange. The Berrotur, the first anybody meets, are among the upright ones. Their ways of living and what they prize stay. No romance with any of them, as before.

### 17:45: the young peoples' bodies, and region 110
26 of the thirty stand upright, in 14 families; four stay strange. The Berrotur: "Upright, broad and as grey as river stone, with a wide lined face, small dark eyes and a low crest like a row of pebbles. Their legs have no knees, so they walk slowly, swaying, and their towns have ramps and no stairs." Region 110, beside the Sun's, is the Berrotur's: the Liss don't hold it. (Whoever gives the Liss their regions takes another one bordering theirs instead.)
Ruling a people and "green kills" aren't in the code at all until the owner has chosen.

### 18:12: the Ordin, after the owner's 17:44 and 17:45 (Celestials for the feel; amazing, never cartoony). Wins over the Ordin and Thrum rows of 17:40
- **All Ordin are faceless and armoured from head to foot.** A dark helmet with three upright lines of light, and a ring behind the head: the head itself is their sign, the ring with three bars. No pale human face for the Hosts. No part of the story needs one. (Changed 31 December: [the Hosts have human faces](#the-hosts-have-faces-the-owner-31-december).) They still stand and move like people, which stays the first clue to who built them.
- **Sizes:** a Host about 3 metres, ivory armour and a robe. A Keeper larger than a Host, graphite coat, double ring. **A Hush about 32 metres**, black plate with small lit windows. The Sum as big as a mountain.
- So a Hush never steps inside a base or a room: it stands outside, over the town. Hosts and Keepers come to the door and speak.
- **Thrum:** the hunter is black, wet and eyeless, with a queen. (Not rows of small eyes.)
- Pictures: `looks/ordin/hush-giant.jpg`, `looks/ordin/hush-close.jpg`. The races' home worlds are with "Add exotic planets to space" now.

### 18:32: the three Ordin bodies (the owner, 28 December: all three; replaces the sizes and the ring of 18:12)
Pictures: `looks/ordin/three-bodies-to-pick.jpg`, `heavy-giant.jpg`, `heavy-close.jpg`.
- **Hush:** body B, heavy: huge shoulders, fists, the head sunk behind a high collar. About 25 metres.
- **Keepers:** body A, sleek: tall and calm, armour close to the body, a plain helmet.
- **Hosts:** body C, the coat of long plates and half a ring behind the head. About 3 metres, so one can talk to them.
- No two look quite alike (helmet, shoulders, plates, wear, metal). Faceless, with three lines of light, as before. (Changed 31 December: [the Hosts have human faces](#the-hosts-have-faces-the-owner-31-december).)
- 18:35 the owner: new space features work by the game itself. The AI is only for talking to people and for the big moments of the story. So of the AI words in the plan, the talks stay; whatever else was meant for the AI in a skip is told by the game.
- 18:54, from "Design how the aliens look": the **Keepers are about 25 metres** as well. Hosts stay about 3. Pictures `heavy-giant`, `soldiers-all-different`, `keepers-court`, `diplomats-first-meeting`, all three in `three-arms.jpg`. **The owner said yes, 18:57. Settled (looks only).**

### 18:45: the young peoples are good-looking (the owner: attractive, each with a mark of beauty)
Each has its own mark of beauty; the words are in `peoples.js`. The Berrotur: polished grey stone skin with veins of gold, dark hair, a row of small bright stones from the brow back. `life/berrotur-2.jpg` (shown to the owner, no yes yet). `berrotur.jpg` is turned down. The same bar holds for everybody one can meet: attractive, never a joke.

### 18:45: The owner's yes to all the home worlds
"Add exotic planets to space" puts them on the map: `race-worlds/`. A home shows its look from the day its people is met. For the great powers only where nobody of the player's lives on that world. Hurn rows are `hurn-1` to `hurn-5`.

### 20:45: the faces the owner sent from Meshy (names and peoples are ours to pick)
Design only, nothing built. Full text with limits: the plan, "The faces you sent". Pictures under `looks/`, licences in `/mnt/project-files/licences/meshy/README.md`.
- **Ilvane of the Many Faces** (Lilac Seer): the First Light of the Liss, only one of her. Four forms, changed at will: lilac seer, blue peacemaker, green healer, red war leader.
- **Thaleira** (Verdant Sovereign): queen of the green Liss on a forest world; they grow what others build. Does not always agree with Ilvane, whose green form was the pattern of Thaleira's mother. Comes herself after whoever destroys a living world.
- **Caelor** (Scarred Elder Elf): old Liss war marshal, aged in a war against the hive that the Liss don't talk about.
- **Nyvaren** (Violet Shadow Elf, 28 Dec 21:39; whose he is: ours, told to the owner, no word yet): leads the violet Liss who left. Their world lay close to the hive and was given up in the old war to save the rest; then all agreed never to speak of it. They live on their ships: spies, raiders. Flies the dark blue Neon Mech Dragon. Steals or raids for the player where nobody can prove it, one thing every 6 months; asks for a port to hide in. Captured, never killed. Being violet is where a people comes from, not a sign of being bad.
- **Maelis** (Violet Elven Gaze, no colours in the file): his sister, stayed with Ilvane, her envoy to the player. Whose side she is on is drawn when a new game begins; her page lists what the player has found out. Colours by us: violet, a little lighter than his, silver hair. The peace between them: take Caelor, Nyvaren and Maelis back to that world.
- **The Hurn's look** (wins over the horn plates of 17:40 and `looks/hurn/`): men black as cooled lava with fire showing through, horns, armour (Infernal Warlord); women pale, taller, wide horns, a tail (Ashen Hornfiend). A man's oaths glow in his skin, a woman's are rings in her horns. **Drovhan of House Dhorn** and **Yskarra of House Varr**.
  - **Empress Vharenne** (Inferno Empress; the owner sent it 28 Dec 22:53; name, role and story ours): sits on the one throne the five houses share. Pale like all their women, but without horns: a woman's oaths are rings in her horns, so whoever takes the throne has them cut off and is bound to no house. The crown sits where they were. Leave her without horns.
  - **Tharsika** (Ember Queen): leads the house that lives nearest the lava, and wants the throne. She walked into the fire of their home mountain and came out again, dark like their men, with fire in her hair. Her crown is what the fire left of her horns. Some of the houses call it a sign, others a trick. Drovhan and Yskarra each have to choose; which way isn't settled.
- **Empress Oressa of the Naiun** (Azurefin Empress): cities on the deep sea floor, no regions; old rivals of the Liss.
- **Emperor Othraun of the Naiun** (Frostwarden Of The Deep; the owner, 28 Dec 22:42, as their emperor; name and story ours). Oressa's husband. Born where the ice meets the trench, so both of those follow him; she brought the deep city and the reef. Their marriage ended the last war in the sea, about 300 years ago, and it is still what holds the four together. Made for peace, grown into real respect; they don't always agree. She speaks to the world above, he keeps the deep and has not come up since the wedding. She would take the seat at the Liss's Table one day; he thinks the 200 metres were already too much to give. He speaks little. His trident is the owner's find and stays; nobody else's has one. To meet him the player goes down to him; a promise from Oressa alone is only half the sea's word. Looks: first standing or on a throne, walking later.
- **The envoy of the Naiun** (Sea Emissary; the owner, 28 Dec 22:43): pale sea green, a cape of blue scales, a long wine-red robe. Soft-spoken, curious about everything dry. The first one a player meets: comes up out of the water with Oressa's invitation, and brings one down. No name yet.
- **The Naiun are four peoples of one sea** (the owner's fish, 28 Dec 22:38; ours, a proposal). Each keeps the colours it was sent in, no tinting, so one sees at once who somebody is:
  - **The deep city** (Oressa's own kind, mauve, with fins). Oressa's body: the mermaid gown Emerald Enchantment, the black dummy replaced by her skin, her bust on top. A noblewoman of the city: the sea-blue gown (guofeng woman), with mauve skin and a face and fins of her own people instead of the painted one; clearly another woman than Oressa. A man is missing.
  - **The reef** (Coralfin Sentinel, teal, coral armour): warm shallows, loyal, her guards and soldiers. They live closest to the Liss, so they know them best and quarrel with them most.
  - **The ice** (Frostfin Sorcerer, pale blue, torn robe, long tail): from seas under ice; few, old, slow to speak; the sages of the court, Othraun's mother people. They read the currents and remember every promise, the one with the Liss too.
  - The lady of the ice (Icebound Sovereign) leads them: Othraun's older sister, the only one he listens to besides Oressa.
  - **The trench** (Razorfin, black and red; base off): from the deepest dark. They follow Othraun, not Oressa, and are his fighters. Some never forgave him the marriage and left: outlaws, who take ships that rest on the water. Not monsters: one can deal with them.
  - With them: Othraun's general (Frostbound Warden, changed) and the gliding hunters (Void Herald). He and Oressa receive guests in one hall (Throne Of The Abyssal Court). In the water the women of the city have tails (Blue Fantasy Mermaid; Oressa's is silver with pearls).
  - **The great beast** (abyssal leviathan, green, light in its throat): an animal, very old, one to a sea. The reef sings to it, the trench hunts it. "Fill the universe with life".
  Nothing of this has an effect in the game. If raids or taking sides ever get one, that goes on the owner's list first.
- **The Ennu** (Silent Visitor): the greys of the old stories, and the ones people call the Watchers. (So the Liss are first called the Callers: theirs is the first voice we hear.) **They have no planet** (the owner, 29 December, 00:23). They live on their ships. The families gather in homes that drift between the stars, each a smooth black drop inside a thin ring; no home is ever on the map, and nobody is told where the next one goes. No town, no ground, no landing on a world of theirs; one meets them at a station. If asked where they come from, they answer that they left so long ago that it stopped mattering. About 2.5 m tall.
- **Seraphel of the Velune** (Iridescent Dawn): moth-like, from a world of endless dusk, carry news and deals.
  - Bodies (the owner's finds of 28 Dec 22:50, roles ours): most Velune look like the Gilded Moth Oracle, four arms, cream and gold; Seraphel gets a finer body like it. The eldest (tall, violet and teal, own face) keeps the lamps of their home world. The Blazing Butterfly Mech is their soldier. Lunara Moonwing is from their oldest tale, the one who lit the first lamp: a statue and a light at feasts, nobody one meets.
  - **The Unlit** (Nocturne Seraph; leader Void Warden): one swarm followed a dying star's light and it went out while they flew round it. They came back black and thin, no longer drawn to light, and put it out. The spots in the leader's wings are lamps he took. The Velune don't speak of them. An enemy with a story, not designed as a rule or a fight yet. Their ship is the Crimson Voidwing.
  - Theirs too (the owner, 28 Dec 22:54; roles ours): Glasswing Automaton, their small ship; Aurora Crystal Moth, an animal that gathers in swarms round lamps and goes dark when the Unlit are near.
- **Ozhara of the Kessari** (Diadem of the Scaled Empress), sent 20:43, on the plan's page since 21:20: lizard people from a desert world. They lend money, run the black markets and sell secrets about every race; good friends, dangerous to owe. Fits "Add jobs and bounties". Picture `looks/ozhara/`.

- **The Orrukai** (Mercerany Kai thi Clade 7, the owner, 28 Dec 22:39; ours, a proposal; the file's own name isn't used, it belongs to its maker's world): a people of soldiers for hire. Blue skin with glowing veins, six gold eyes, a trunk with a curled tip, field vest and backpack. Their world is long gone, so they live in companies, not in a state: no regions, no fleet, no side. They work for anybody who pays and keep a contract to the letter; breaking one is the worst thing an Orrukai can do. One meets them in the bar of a station, as guards of a freighter or of pirates, as crew, or on the other side of a job. The glow of the veins shows their mood, so they are bad at cards and know it. Weapon: rifle 12 in field green, bought from humans, like most of what they wear. Hiring them, and what they cost, isn't designed: "Give your ship a crew" and "Add jobs and bounties"; any number goes on the owner's list first.
- **Jiro Ash** (Crimson Ronin, sent 21:20): bounty hunter, a mask nobody has seen behind; works for whoever pays, comes for the player when there is a price on their head (hunting for a price isn't built; "Add jobs and bounties"). First called Kuro Ash; changed, because a known anime character is Kuro, "Sleepy Ash".
- **Ruzhan** of the Kessari (Serpent In A Suit, 28 Dec 21:43; ours, told to the owner as "Vesk", a name that Starfinder's lizard people have; no word yet): Ozhara's right hand, runs the black market in person. The Kessari come in many shapes, snake and lizard. Where the goods come from he doesn't say. He is also the one who comes when a loan is late.
  - **Two halves** (the owner's four finds of 28 Dec 22:58; names and roles ours). The city: diadems, suits, debts. The clans of the desert: bone, shell, torn cloth, no money; a word is a debt there. Each thinks the other has forgotten what a Kessari is. Ozhara's guard are snakes from the clans, because in the city everybody can be bought.
  - **Gorzhun** (The Gatorfather; the file's name isn't used): owns what is sold on the black market. Ozhara lends the money, Ruzhan stands between the two, and neither is quite sure whom he works for.
  - The clans: a warrior (lizardfolk warrior), a shaman who reads the weather and buries the dead (maru shaman; the feathers and woven patterns lean on real native peoples' dress, so they become strips of brass and shed scales in patterns of our own), and the old one of the desert (Traditional Watercolor Ink Fantasy), who tells fortunes and is the only one Ozhara owes anything.
- **The guardian of the Liss** (Aurora Wing Mecha): a white and gold giant with wings and a turquoise shield, about 20 m, asleep under the sea by their city; comes when their home is attacked. Gets a head, chest and wings of our own (the file looks too much like Gundam), and its lettering comes off.
- Humans (28 Dec 21:45 to 21:47): **Ines Varga** (Serene Gaze), a pilot to hire, with "Give your ship a crew"; **Celeste Moreau** (Sapphire Butterfly Updo), runs the open station, takes no side, hears everything, with "Add space stations to the game". A **stag beetle** as big as a horse (Midnight Stag Beetle), a wild animal far from the hive, with "Fill the universe with life". Picture: `looks/people-and-machines/ines-celeste-beetle.jpg`.
- The owner, 21:45: go with what we recommend. So owners, names and stories of finds are ours to settle, and one that doesn't fit can be left out. Limits, AI words and looks before a join still go on the owner's list.
- **The Ouranth's look** (Gilded Seraph, 28 Dec 21:53; proposed, told to the owner): REPLACES the slate giants in layered robes of 17:40 and "eyes nearly always closed". A tall floating being without a face, about 3.5 m: white shell, gold rings that turn slowly, petals like mother of pearl. The petals are closed for years; they open when it speaks, and that is an event. Still grown like crystal, still no young, still as slow as before.
- **Ilvane's wings** (Celestial Dragon Wings; proposed): dark, with stars in their skin. Only in her war leader's form: they unfold as she turns red and fold away with it. No other Liss has any.
- **The one the hive sends ahead** (Abyssal Harbinger; proposed): black shell, a glowing blue core, about twenty trailing arms. It floats over a colony before the swarm comes. It is the PICTURE of a warning the game gives anyway and has no effect of its own; if it ever gets one, that goes on the owner's list first.
- **The hive's swarm ship** (Alien Fighter; proposed): grown, wet skin, a slow pulse of violet light.
- **Sovra** (Gilded Cyber Empress): the voice of the Ordin, the one face they built, because nobody likes talking to a helmet. Speaking to her is speaking to the Sum and all three arms at once. Never lies, never forgets; what she hears all hear. The wheels in her crown turn faster the more of them listen. Turned against the player, the face goes still and only the voice is left. The three bodies stay faceless, as the owner said yes to. (Changed 31 December: [the Hosts have human faces](#the-hosts-have-faces-the-owner-31-december).) No new limits.
- **Thaleira's garden** (Large Elven Fish Pond): where she receives the player on her world. Picture `looks/thaleira/garden.jpg`.
- **Sylwen** (Verdant Elixir Enchantress): Thaleira's healer, born by the sea, so not green. Proof of licence still to come.
- Proposed, no word from the owner yet: the white battle suit (Cyber Sentinel) for the player, and guard robots (Aurora Sentinel) for colonies, stations and the ship. Made by people, nothing to do with the Ordin. Picture of all four: `looks/people-and-machines/`.

New faces are gathered and go on the plan's page together now and then, not one at a time.

**Children of a human and an alien** (asked for by the owner, 20:42): they come naturally with the Liss, and with science for the other peoples. Our pick, no word from the owner on it yet. Everything about them waits until the faces are in.
Since 23:16 (wins over the line above and over "with science for the others"): the owner leaves it open. For now: with the Liss yes, by birth; with the Hurn and the Naiun rare and only through science; with the Kessari, Velune, Ennu, Thrum, Orrukai and Ordin none.
**Relations with the queens stay open ended:** no goal, target, counter or achievement for winning one over. They are people with their own lives, and what comes of it comes of it.

## Daily life: their worlds go on without the player (the owner, 28 December, 21:11)
The owner's idea: once the races and assets are in, each people gets days of its own, so nobody just stands waiting for the player. **Writing only. It's built once the races and their models are in.** The game's own rules do all of it, no AI. Shown to the owner: one example, a day in Drovhan's hall, on the plan's page "The faces you sent".

### One system for humans and aliens
It stands on what "Bring space colonies to life" has: the hour (`Game/Live/clock.js`), who is about (`runtime/talk/about.js`, `where.js`), at most eight people drawn at once. A people differs only in its data. Humans get the same rows, with their own round.

1. **A place has its people.** A hall, a town, a station: twelve known by name, worked out from the place's id like `locals.js`, so a save carries nothing. Each has a home, a work, two friends, and one they can't stand.
2. **A round of the day.** For each people, and each kind of work in it, rows of `{ from, at, does }`. Where somebody is comes from who they are and the hour. `partOfDay` (day, evening, night) stays for humans, and each people has parts of its own, because the Velune are up while others sleep.
3. **What happens between them.** Each place and each quarter of a year has a few things that begin on one day and end on another: a quarrel, a bond, a debt, a feast, a loss, somebody new. They are worked out from the place and the quarter alone, never from the quarter before, so nothing has to be counted on from the start and one long skip gives the same as many short ones. What stands between two people today is whatever has begun and not ended.
4. **They remember.** Whoever took part says so when spoken to, in sentences the game writes. Only what the player saw or changed is kept in the save, with its day, and it wins over what was worked out.
5. **Only near him in full.** Who is in the same place as he: walks, work, voices. The rest of that world: where they are, when he asks. Other worlds: nothing, until he comes or somebody writes to him.
6. **Nobody waits.** Whoever he looks for may be out, asleep or in the middle of something. Someone there says where they are and when they'll be back. Something urgent of the player's is always heard at once, at any hour (no waiting as a penalty).
7. Only grown ones, as everywhere. The Thrum have no persons, so no day. The young peoples are seen from outside, by their step (fires, fields, towns, ships), without names.
8. The AI is told nothing new. If a talk should know what somebody is doing or whom they quarrel with, that is one line more, and the owner sees its exact words first.

### Each people's round
| | Early | By day | Evening | Night | What happens between them |
|---|---|---|---|---|---|
| **Hurn** | Drums. They rub ash into their skin and train in the yard | Forge, ships, the guard at the eggs. At noon the leader hears quarrels, and what can't be talked out goes to the ring | Feast. Oaths are sworn at the table | They sleep in the hall, the nearest to the fire the most trusted. A watch on the wall | A duel, always until one yields; an oath sworn or broken; a boast somebody has to make good |
| **Liss of the sea** | They sing the sun up from the terraces | Tide gardens, council, schools. At noon everybody lies in the shallows | Trade and guests, then stories told in light on their skin | Half of them sleep, half keep watch, and they change over | Somebody is lent another's voice; a pattern is shared; somebody goes back into the sea |
| **Green Liss** | They walk round their trees and speak to each one | Growing, grafting, mending. Quiet at noon | They eat in the crowns | The paths glow. Healers work at night | A tree falls ill; two families graft their houses together; a wanderer from the sea is asked to leave or to stay |
| **Naiun** | They go down before the sun | Glass and pearl works, and farms, in the dark | They rise with the dusk | Market on the surface, under the stars. The Empress hears whoever has swum up | A debt of honour; a city's light goes out and all go to help; somebody falls in love with the surface |
| **Ennu** | Always aboard, no planet. No day. They watch in turns | Once a day all of them stand still for nine minutes and share what each has seen | In a station: they sit, watch, buy one small thing | The same | Two of them saw the same thing differently, and it is argued over for weeks, politely |
| **Velune** | They fold up in dark lofts and sleep | Asleep. One keeps the door | Lamps are lit. News is told and sold | They fly, trade and dance round the largest light until morning | Somebody flew too near a light; a piece of news turns out false, and who sold it is shunned until it's put right |
| **Kessari** | They lie on the warm stones and wake slowly | Debts are counted. At noon it's too hot and all go underground | Bazaar and auctions | Black market, and secrets | A debt is bought by somebody worse; a bidder is cheated; two lenders agree on a price and nobody else knows |
| **Orrukai** | They wake before everybody and clean their weapons | On duty for whoever pays | Card games in the bar, badly | Two always stay awake | Two friends are hired by the two sides of one fight; an old contract comes due |
| **Ordin** | No day, but shifts. Hosts ready the house | Keepers walk the wall. Hush come home from the front and are mended | Hosts receive | Once a day all are silent while they share with the Sum | Two who shared a memory disagree; a Host asks to be given a name; a Hush doesn't come home |
| **Ouranth** | A single day of theirs is about a year | One moves a hand between two visits of the player | | | Next to nothing, and whoever comes twice sees what has changed |

### What it needs from others
- "Bring space colonies to life": rounds as data by people, in place of the three fixed parts of a day; a place that isn't a colony of the player's.
- "Add people who matter in space": leaders (Drovhan, Yskarra, Ilvane, Thaleira) have a round too, and are away while they travel or fight.
- "Talk to people in your colonies": sentences for what somebody is doing and for what has happened, in `passing.js`.
- "Design how the aliens look": a few movements for each people (work, fight, feast, sleep), and rooms for them.

### Its limits, for the owner's list
Twelve known by name in each place; eight drawn at once (as in the colonies now); two or three things a quarter in each place; a duel ends when one yields.

### How it fits the code (from "Bring space colonies to life", 28 December, 21:13; its shape wins)
- A row is `{ from, at, does, what }`. `from` is an hour, 6.5 too; the last row runs past midnight. `at` may be a list: `whereAt` picks one by name and date. `at` is a word the place's own plan can find. Today there are only home, work, park, street, bar and alley (`talk/town.js`, `spots.js`); a hall's yard or ring needs its own there.
- `localsAt` changes everybody at once every five years, with human names. So the twelve go one by one: seat n of a place has its own year in which somebody new takes it, worked out from place and seat, and the names come from that people's own list. Friends and quarrels are between seats, for as long as both are still held by the same two.
- The list of who is about has to change when anybody's row does, not only with the part of the day (`goesOn` in `walk/company.js`). Small, theirs.
- **The big part: nobody walks from one place to the next yet.** They leave and appear where the player isn't looking. Flying, dancing and trading need walking and movements first.
- `everybodyNow` needs `{ id, name, people, plots }` of a place; walking there needs a plan as `hisCity.js` makes one.
- Eight drawn at once is `MOST` in `talk/town.js`. For a feast, more bodies without names further off, if the speed allows (to be measured on a real graphics card).
- `about.js`, `where.js` and `passing.js` were written by "Talk to people in your colonies".

From "Talk to people in your colonies" (21:14), who write the sentences when it's time:
- The AI does get something new, against point 8 above: a street sentence somebody has just said is passed on when the player stops them (`opened` in `told.js`), and so are where they stand and the part of the day (`spotTold`). So the exact words for quarrels, feasts, a hall's yard and each people's parts of the day are shown to the owner before they go in, or left out of what the AI gets.
- Whoever is spoken to gets a card in People. From then on the card is who they are: a seat that passes to somebody new never renames them and never sets them down twice (`about.js` goes by name).
- A row can say "fixed" for somebody with a place of their own (bar keeper, dealer). The dealer comes from `localsAt` too, so he moves with the seats when they change one by one.

## Who has what (the owner, 28 December, 21:24)
`WHO-HAS-WHAT.md` beside this file: ships, stations, weapons, armour, guards and homes of every race, with the empty places. No race may look poorer than the player.
Two more finds, proposed, no word from the owner yet: the silver robot (Crimson Sentinel) as the Ordin's soldier on foot, about 2.5 m, beside the three bodies the owner said yes to; and the stalker (Crimson Circuit Stalker), which the hive leaves in ships and stations it has taken, grown out of the wreck itself, hunting whoever comes aboard in the dark. It stands beside the black hunter and doesn't replace it.

## How they are ruled (28 December, 23:28)
By "Design governments for the alien races", asked for by the owner at 23:19. Design only, the owner hasn't answered yet. All of it: `governments/GOVERNMENTS.md`. It adds to this page and changes nothing the owner decided. New names and facts that count from here on: Tharsika's house is Ovrane, the two others without a name are Keld and Durrow; Thaleira holds one of the seven Tidemothers' seats; the violet Liss once had an eighth chair, now empty; the Velune's eldest keeps the first lamp but doesn't rule; one of the Ouranth is always awake and watches, and still ignores everybody. What the Sum asks after five relics, and any answer to it, never points at the Moon or the Vault.

## New faces (28 December, 23:55; names and stories ours)
- **Maelis**, Nyvaren's sister, now has the owner's own body and face: white hair, violet skin, black armour with violet light, a long rifle with a blue rose, a raven crown. Her story stays as it was: she stayed with Ilvane as her envoy, and nobody knows how much she tells her brother. The rifle and the crown were gifts from him; she carries the one and keeps the other in a drawer until she has chosen.
- **Captain Tamsin Rook** leads the pirates. Human, forty or so, dark hair shaved on one side, a red scarf, a brown coat and an arm of metal. She lost the arm to the space police and laughs about it. She keeps her word to whoever pays, and robs whoever doesn't. Behind her stands a man in black iron with a hood; nobody aboard has seen his face or heard him speak, and she tells a different story about him every time.
- **Urrashan**, lord of the desert clans of the Kessari: black scales, horns, a cloak that trails in the sand. He holds none of the hundred shares and has never set foot in the city, but every road to it runs through his land. Ozhara pays him for that and calls it a gift.

## The Hosts have faces (the owner, 31 December)
Wins over "All Ordin are faceless" (28 December, 18:12 and 18:32) and over "the one face they built" under Sovra.
- **The Hosts have human faces,** as in the target pictures of their capital: [cities/ordin.md](cities/ordin.md). Pale, with fine seams, plainly machines.
- Our reading, not said by the owner: only the Hosts. The Keepers keep a smooth mask and the Hush a closed helmet, as the pictures show them.
- Our suggestion, no word from the owner yet: the Hosts share a few faces among them, and Sovra's is like no other. So she stays special.
- Sizes and everything else about the three bodies stay as they were.
