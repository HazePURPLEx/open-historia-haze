# Robots: the full plan

**22 December 2026 · Claude B with the owner · `feature/robots`.** A plan. No code is written. The owner's copy, the same plan without the
part for agents: https://claude.ai/artifact/JkoQtDgNSQ3gJwKmqtbZSb (private to him).

**Agreed by the owner (19:54 to 19:58):** the seven stages, no locks on any of them, and the little robot. **Everything else is proposed.**
To review it, see [For whoever reviews this](#for-whoever-reviews-this) at the end.

## In short
Robots stop being items in his belongings. Each gets a name, a job, a place on the map and a memory, and after a time skip he hears what
it got up to. A new 6.7 game starts with one: a tiny robot he built when he was eight, broken, in a box under the workbench.

1. **The basics:** the Robots page, jobs, robots on the map, squads, repairing the little one.
2. **Character:** parts, brains, personalities, messaging them.
3. **The army:** robots that build robots, robots working in his businesses, people reacting.

He plays each step before the next starts.

## Decisions for the owner

| Question | Claude B's pick |
|---|---|
| What does a batch cost, and how long does it take? | Parts for each robot; the whole batch takes as long as one |
| Who makes the squads? | The game, whenever he builds more than one of a design. He can rename, split or join them |
| Robots already built in a 6.6 game? | On the new page with no job |
| Can the little robot be hurt or lost? | Never, unless he writes it |
| Do people know an android is a robot? | Secret until he says otherwise, one at a time |
| What does a robot do for a business? | Counts as one member of staff, no wages. Nothing more |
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
| What did my robots do this week? | A catch-up from their histories |

## What the AI is sent
Estimates for step 1: +1,200 characters to a chief Advisor message (about 187,000 now), +800 to a skip, with a few at work. To be measured and
shown to the owner before it goes in. Only robots with a job and the little one are told; the rest are a count. A squad is one line. No more calls.

## Build steps
1. **The basics:** the three faults; the page, jobs, squads, histories, the map; the little one's repair and name.
2. **Character:** parts, brains, personality, messages, androids, a new body.
3. **The army:** the line, staff in businesses, public and secret, reactions. Then a short robots section in 6.7's rules.

## What could go wrong
- The AI puts robots in every event. It is told most weeks are quiet; look for it first.
- It forgets to write what one did: the event tells it, the history misses it.
- A gadget is filed as a robot, or the other way: one button on its card.
- Old saves: robots kept as possessions must move without losing worth or Mark. Test hardest.

## What it won't do
No breakdowns, power, repair bills or robots turning on him unless he writes it. No rivals, and nobody new because of them. No change to the
robotics company but for staff. No fighting on the war map yet.

---

## For whoever reviews this
How Claude B means to build step 1. Say what is wrong, simpler or missing.

**The record.** A robot is a build (`character.builds`, `workshopRecords.js`) with more on it, not a new list, so Marks, products, suits, press and an AI's
`on` go on finding it by name:

```
{ ...build, robot: true, count: 40, job: { what, place, with }, at: { lng, lat }, secret, companion, voice, history: [{ date, text }] }
```

- `robot`: a finished build of size `robot` or up counts as one unless he says not; a gadget only when he says so. By the size field and his
  button, never by words in its name.
- `count` above 1 is a squad. Build, improve and `BUILD_SIZES` sums multiply by it.
- `status` gains `broken`, for the little one alone.
- `BUILDS_MOST`: never drop a robot with a job, a name of his or the companion; fold those with no job of the same design and Mark.

**The lines.** In `character.js`, beside `build`: `robot job | name | what | place | with`, `robot log | name | note`, `robot name`, `robot repair`,
`robot split`, `robot join`, and `quantity` on `build add`. A skip may write only `robot log`, and `job` for one of his Actions (`fromWorld`, as
`hisActionLines.js` does). Nothing in a skip can break, lose or kill one but for his own Action.

**Belongings.** The possession stays for its worth (`itemOfBuild`), marked as a robot's, and is left out of the belongings list and its text.
`buildsText` leaves robots out too.

**The map.** A kind `robot` in `lifeOnMap.js` `LIFE_KINDS`: at `at`, else the spot of the property its `place` names, else with him. Never in `unplaced`,
so the Advisor is not asked about it.

**The text.** One `robotsText(character)` for the chief Advisor and the life skip. `JSON` of the skip's answer does not change: histories come by the
record lines it already returns.

**Brains (step 2).** `ai.on` is already a build's name. The brain is that link read from the robot's side, so nothing is kept twice.

**Questions for the reviewer**
1. Is a build with more on it right, or is a `character.robots` list cleaner for old saves and rewind (`MOMENT_SECTIONS` keeps `character` whole)?
2. Does leaving the possession in place risk counting its worth twice, or a sale of one from a squad of 40 selling all of them?
3. Is `robot log` enough for the history, given that an AI may forget a line? Storylines carry `thread` on the event itself. Should robots?
4. What else reads `character.builds` or possessions by name and would be surprised by a `count`? (`press.js`, `suits.js`, `moments.js`, native events.)
5. Is step 1 too big for one branch?
6. As a player: is anything here dull, fiddly or missing?
