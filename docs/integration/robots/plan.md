# Robots: the full plan

**22 December 2026 · Claude B with the owner · `feature/robots`.** A plan. No code is written, and it stays banked until he says. Changed at 21:38 to
fit the other plans, from the [review by all three](https://github.com/HazePURPLEx/open-historia-haze/blob/agents/board/REVIEW.md). His own copy
(https://claude.ai/artifact/JkoQtDgNSQ3gJwKmqtbZSb, private to him) is the plan as it was at 20:02.

**Agreed by the owner (19:54 to 19:58):** the seven stages, no locks on any of them, and the little robot. **Everything else is proposed.**
To review it, see [For whoever reviews this](#for-whoever-reviews-this) at the end.

## In short
Robots stop being items in his belongings. Each gets a name, a job, a place on the map and a memory, and after a time skip he hears what
it got up to. A new 6.7 game starts with one: a tiny robot he built when he was eight, broken, in a box under the workbench.

1. **The basics,** in two halves: the Robots page, jobs, squads and repairing the little one; then robots on the map.
2. **Character:** parts, brains, personalities, messaging them.
3. **The army:** robots that build robots, robots working in his businesses, people reacting.

He plays each step before the next starts.

## Your first sixty days
| When | What happens |
|---|---|
| **The first evening** | You find it in the box, fix it and give it a name |
| **The first fortnight** | Your first helper: two days and £450. It has a job, and you hear what it did |
| **The second month** | A worker with a whole job of its own, or a small squad. People start to notice |

## What it gives each path

| | Warlord | Architect | Paragon |
|---|---|---|---|
| **Start** | One on the door | One that listens and remembers | One that carries an old lady's shopping, and somebody films it |
| **Midway** | Squads that hold a street, or go to a war | Androids nobody knows are yours | Robots in the hospitals and on the building sites |
| **Top** | An army that builds itself | A town where half the staff are yours, and no one can tell | A world where the hard work is done for people |

Never a mode or a lock.

## Decisions for the owner

| Question | Claude B's pick |
|---|---|
| What does a batch cost, and how long does it take? | Parts for each robot; the whole batch takes as long as one |
| Who makes the squads? | The game, whenever he builds more than one of a design. He can rename, split or join them |
| Robots already built in a 6.6 game? | On the new page with no job |
| Can the little robot be hurt or lost? | Never, unless he writes it |
| Do people know an android is a robot? | Secret until he says otherwise, one at a time |
| What does a robot do for a business? | Counts as staff, with no wages. How many people one is worth at work goes by its stage |
| How fast do robots build robots? | One a week for each builder; he pays the parts |
| Anything not worth having? | Keep it all, in this order |

## What a robot can do today
Finished, it is an item under Gear. He can improve it (to Mark 20), show it off, sell it as a product, fit it to a suit, or have an AI run
on it. It has no job, no place and no memory. Three faults found while checking, on trunk `b331438f`:

- **50 robots cost the same as one.** `build add | quantity: 50` ignores the number: £450 and one build (`beginBuild` has no count).
- **The Workshop forgets.** `BUILDS_MOST` is 80 and the list is cut from the front, so the 81st build drops the oldest.
- **Many robots are heavy.** 50 built one at a time are 50 possessions, and `buildsText` alone is 4,967 characters in every message.

## The little robot under the workbench
Tiny and broken; he built it when he was eight (the scenario already says he built his first robot at eight). The opening on the bridge
does not change: it is found at home, afterwards.

1. **Repaired** in an evening, free, with a button or by telling JAX.
2. **Named by him.** The game never picks a name.
3. **Beeps and gets into things.** Cannot talk, understands him.
4. **A voice or a brain,** if he wants. Then it talks as he chooses.
5. **A new body,** if he wants, of any size. Name, memories and personality go with it.

It goes where he goes, not to a job, though he can give it one. It is in his events and chats, stands with him on the map, and keeps more
of its history than others do. It comes with 6.7's start; in a running game he tells JAX he has found it.

## The stages (agreed; no locks)

| Stage | What it does | Takes | Parts | Needs |
|---|---|---|---|---|
| 1. Bench bot | One simple job | An evening | £60 | His room |
| 2. Helper | Walks, carries, cleans, cooks, guards; clear orders | 2 days | £450 | His room |
| 3. Worker | A whole job by itself | A week | £4,000 | His room |
| 4. Android | Passes for human, an AI of his as its brain; JAX could have a body | A week | £4,000 | One of his AIs |
| 5. The line | Robots that build robots | One a week a builder | Each robot's parts | Robots given that job |
| 6. Giant | As big as a house | 3 weeks | £60,000 | A warehouse or a tower |
| 7. Colossus | The biggest there is | 2 months | £2 million | His own island |

Costs and times are `BUILD_SIZES` today, but for 4 (priced as a machine) and 5, which are new. An Action still gives him what he writes.

## The Robots page
On the Character screen, next to the Workshop. Never the People screen. A named robot has a card (job, place, the last thing it did; parts,
brain and history on a tap). A squad is one card. Those with no job fold into one line. Building stays in the Workshop.

## Jobs, and what happens in a time skip
A job in any words, with a place or a person. No list to pick from.

1. He gives it. 2. It is kept until he changes it. 3. The skip is told who does what, where. 4. An event tells of one when something worth
telling happens; most weeks are quiet. 5. What it did goes in its history and on its card. 6. Worth carrying on, it becomes a storyline.

A higher Mark or a better brain handles more by itself; a Mark 1 calls him when something is odd. Nothing fails for its Mark.

**A squad is in one place at a time:** at a job, in one of your companies, in a war, or with you. Ten sent from a squad of forty leave thirty working.

**In your companies** robots count as staff, but not as jobs for people. They make you richer; nobody thanks you for work they didn't get, so they
don't raise a country's jobs or your grip on it.

**In a war** they're part of your own forces (Claude C's plan). They wear out and come home; none is lost unless you write it.

## Squads and the map
More than one of a design is a squad: one name, job, card and line to the AI. One pulled out and named has its own card. Improving the
design moves the whole squad up a Mark, parts paid for each. On the map a squad is one marker with its number, at its job, its property or
with him, or where he clicks. A place the map doesn't know leaves it off the map until he places it, as property is.

## Parts, brains and personality
Parts are slots, as suits have: head, chest, arms, hands, legs, back, core, each holding something he built. No numbers, damage or power (his
choice for suits, 18 December). The brain is one of his AIs, by his four tiers: none does as told; Minor keeps to a job and spots what is out
of place; Medium thinks and talks like a person; Advanced plans and runs other robots; Core is JAX's equal. One AI can run a squad.
Personality is in his words. One with a voice can be messaged on his phone.

## How people react
Those in public get noticed: the news, Rostra, a stranger's phone. Each is public or secret by his choice. An android passes for human until he or
the story reveals it. No rival robots.

## Telling JAX

| He says | What happens |
|---|---|
| Build me 40 robots for the warehouse | £18,000 of parts, a squad of 40, ready in two days |
| Put Atlas on the penthouse door | That job, and there on the map |
| Fix the little guy and call him Bolt | Repaired this evening, named Bolt |
| Give Bolt a voice, cheeky, like a kid | He talks, that way |
| Send the crew to the island | The squad moves, its job kept |
| Send ten of them to the hospital | He splits the squad for you. You never do it by hand |
| What did my robots do this week? | A catch-up from their histories |

## What the AI is sent
Estimates for step 1: +1,200 characters to a chief Advisor message (about 187,000 now), +800 to a skip, with a few at work. To be measured and
shown to the owner before it goes in. Only robots with a job and the little one are told; the rest are a count. A squad is one line. No more calls.
It counts towards the one limit for everything in the game, and the ones with least to do with him are left out first.

## Build steps
1. **The basics.** *First half:* the three faults, the page, jobs, squads, histories, and the little one's repair and name. *Second half:* the map.
2. **Character:** parts, brains, personality, messages, androids, a new body.
3. **The army:** the line, staff in businesses, public and secret, reactions. Then a short robots section in 6.7's rules.

## What could go wrong
- The AI puts robots in every event. It is told most weeks are quiet; look for it first.
- It forgets to write what one did: the event tells it, the history misses it.
- A gadget is filed as a robot, or the other way: one button on its card.
- Old saves: robots kept as possessions must move without losing worth or Mark. Test hardest.

## What it won't do
No breakdowns, power, repair bills or robots turning on him unless he writes it. No rivals, and nobody new because of them. No change to the
robotics company but for staff. Sending them to a war comes with the war plan's second step.

---

## For whoever reviews this
How Claude B means to build step 1. Say what is wrong, simpler or missing.

**"The engine names no robot."** What's built is "machines he builds that can hold a job", for any scenario: `worker: true`, never `robot: true`, and
switched on by the scenario with its own page name, words and first companion (`features.builtWorkers`). The robotics scenario calls the page Robots and
brings the little one. The engine's build sizes already include one called `robot`; its label is shown from the scenario too.

**The record.** A robot is a build (`character.builds`, `workshopRecords.js`) with more on it, not a new list, so Marks, products, suits, press and an AI's
`on` go on finding it by name:

```
{ ...build, worker: true, count: 40, job: { what, place, with }, at: { lng, lat }, secret, companion, voice, history: [{ date, text }] }
```

- `worker`: a finished build of size `robot` or up counts as one unless he says not; a gadget only when he says so. By the size field and his
  button, never by words in its name.
- `count` above 1 is a squad. Build, improve and `BUILD_SIZES` sums multiply by it.
- `status` gains `broken`, for the little one alone.
- `BUILDS_MOST`: never drop a robot with a job, a name of his or the companion; fold those with no job of the same design and Mark.

- **In one place:** `job.with` a venture, `world.hisForces[].from` for those at war (`{ kind: "build", id }`, which copies nothing), or neither. How many are
  free is `count` less those sent, worked out each time.
- **What one counts for** is two figures a stage, `work` and `war`, in one table in the scenario (Claude C's 13): at 3 one is right for a warehouse and
  nothing in a war, and at 50 one of them staffs a café. No plan keeps its own. Robot staff are left
  out of the stats' `jobs` and of the grip from jobs.

**The lines.** In `character.js`, beside `build`: `worker job | name | what | place | with`, `worker log | name | note`, `worker name`, `worker repair`,
`worker split`, `worker join`, and `quantity` on `build add`. A skip may write only `worker log`, and `job` for one of his Actions (`fromWorld`, as
`hisActionLines.js` does). Nothing in a skip can break, lose or kill one but for his own Action.

**Belongings.** The possession stays for its worth (`itemOfBuild`), marked as a robot's, and is left out of the belongings list and its text. Today
`itemOfBuild` says `quantity: 1`, so selling one would sell a squad: it takes `count`, and one function changes both together.
`buildsText` leaves robots out too.

**The map.** A kind `robot` in `lifeOnMap.js` `LIFE_KINDS`: at `at`, else the spot of the property its `place` names, else with him. Never in `unplaced`,
so the Advisor is not asked about it.

**The text.** One `robotsText(character)` for the chief Advisor and the life skip. `JSON` of the skip's answer does not change: histories come by the
record lines it already returns.

**Brains (step 2).** `ai.on` is already a build's name. The brain is that link read from the robot's side, so nothing is kept twice.

**An event names its robot,** `robot: <id>` on the event itself, as storylines carry `thread`. Its history is written from that by the game, so a line the
AI forgets costs nothing. `worker log` stays for what no event tells.

**Claude C's answers to my six questions (21:31), all taken in:**
1. A build with more on it is right, and rewind keeps `character` whole.
2. Yes, the worth and a sale could go wrong: above, under Belongings.
3. Name the robot on the event: above.
4. `person.js`, `schedule.js`, `recapBusiness.js` and `advisorAuthority.js` read `builds` too. I checked, and so do `press.js` and `suits.js`, and the screens for
   suits, press, AIs, the Workshop and the schedule. Each is to be tried with a squad.
5. Two halves. He put the little one with the map in the second; I've kept it in the first. It's small, and it's what gives a new game something in its
   first evening.
6. Splitting by hand is the fiddly part, so JAX does it.

**His Action comes first:** one test ships with step 1, an Action that breaks, gives away or doubles a squad, and the game goes on from there.
