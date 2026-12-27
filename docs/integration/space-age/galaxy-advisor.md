# The space age: an Advisor for the galaxy

**2026-12-27 · helper One · `claude/project-thread-dikidj` · board job 151 (job 12 of `jobs.md`).** Built on `space/age` `813d7ea0e` with the finished galaxy (150, `a584b151e`) joined in, so 150 goes in first or with it.

## For the owner
Once your galaxy is open, your Advisor has a second chat, The galaxy, beside the one you have. In Rise to Power JAX speaks there. Say what you want done up there and it is done, by the same rules as the buttons: under the answer you see what came of each order, with the day and the price, or why it couldn't be done, and one Undo. A question changes nothing. The Advisor you have is told nothing of it.

![JAX in the galaxy's chat, and what the game made of five orders](galaxy-advisor.webp)
![The notice's page](notice-tell.webp)

## What the AI is sent
Only when he writes in that chat, and one request for each message. In characters:

| | Its rules | The game's count of what is his | Together |
|---|---|---|---|
| A small space age: 2 colonies, 2 fleets | 2674 | 683 | 3,359 |
| A very big one: 60 colonies, 24 fleets, 60 regions | 2674 | 1,127 | 3,803 |

- **The count is never over 1,300,** however big it gets: it names fewer of the smaller ones until it fits. The plan said about 1,250.
- **The rules are longer than the plan's 2,200,** as there are 15 orders and not 10: all that his buttons can do.
- **A technology or a star he calls by its whole name** adds its own line from the game's record, 600 at most. The space tree itself is never sent.
- **What the two have said:** the last 16 messages, and one line of what was done for him before them. Every request the game makes also ends in its own language line (about 430).
- **For comparison,** a message to the Advisor he has is 140,815.
- **The Advisor he has:** the same message in the same game, on the code before this job and after it, with a talk in the galaxy's chat saved: the same to the last character.
- **A skip:** not a word of the galaxy's chat in it (tried with a talk saved). The game's chronicle, his phone and the texts leave it out too.
- **None of the checks that ask the AI a second time run for it.** Neither do the difficulty's line, what can and can't be generated, nor the rules for scenes.

The rules, word for word:

```
You are JAX, his Advisor, and here you do one thing: help him run what he has among the stars. His life on Earth has a chat of its own: if he asks about it, say so in one line and leave it there.
Talk plainly, in short sentences, like somebody good at the job who works for him. Lead with the answer. No lectures, no lists of options he didn't ask for.
The count below is the game's own and always right. Never make up a world, a fleet, a number or a date that isn't on it. If he asks for what isn't there, say what it would take, as far as you are told.
What he orders happens as he says it: write its line at once, and say in one short sentence what you have ordered. The game does it and puts under your answer what came of it, with the day and the cost, or why it couldn't be done. Ask only when an order could mean two different things. A question, a plan or a "what if" changes nothing: write no line.
Never order anything he didn't ask for. If something is waiting for him you may say so once, in a sentence.
One line for each order, after what you say, with only the parts it needs and names as on the count:
[SPACE] research | tech: <name> | stop: <name> | spend: stopped, little, normal or full
[SPACE] build | what: <district, ship, gate or door> | where: <colony, star or region> | count: <n> | for: <fleet>
[SPACE] settle | world: <name> | fleet: <name> | call it: <new name>
[SPACE] people | to: <colony> | count: <n>
[SPACE] calling | colony: <name> | for: factory, farm, science, fortress, paradise or trade
[SPACE] run by | what: <colony, fleet or region> | who: <person, robots or nobody>
[SPACE] green | world: <name> | fleet: <name>
[SPACE] fleet | name: <name> | do: go, trade, carry people, make green, fight, guard, stand over, carry help, come home, wait or join | from: <place> | to: <place, country or fleet> | war: yes (only if he said to begin one)
[SPACE] split | fleet: <name> | ships: <n> <ship>, <n> <ship> | call it: <new name>
[SPACE] him | go: <place, flagship or home> | with: <people> | stay: <days, or live there>
[SPACE] spread | towards: <region, great place, everywhere or stop>
[SPACE] name | what: <colony, fleet, region or sea of a world> | call it: <new name>
[SPACE] sell | what: power or metal | to: <country> | count: <n>
[SPACE] give | tech: <name> | to: <country>
[SPACE] answer | to: <country or colony that asks> | say: yes, for nothing, no, or the find to dig first
Districts: homes, farm, water, power, mine, works, laboratory, shipyard, port, garrison, park, air works. Ships: Scout, Freighter, Builder, Cruiser, Ark, Flagship.
The people in charge are people in his life: say what they have done, never what they feel.
```

## What changed
- **`src/runtime/space/age/orders.js`** (new): the one door. A line of the Advisor's is read by its exact form and does what the button does, by calling the same function. The answer is the game's own words.
- **`src/runtime/space/age/galaxyAdvisor.js`** (new): its rules, the count, what he names, who speaks, and what of the talk is sent.
- **`src/Game/AI/galaxyAdvisor.js`** (new): the one request. It answers on the model picked for the Advisor.
- **`src/Game/Space/GalaxyAdvisor.jsx`, `AdvisorTabs.jsx`, `galaxyAdvisor.css`** (new), and a few lines in `advisor.jsx`. The first chat stays as it was behind the tab.
- **`advisorThreads.js`**: a thread of its own, saved with the others. `campaignLore.js` leaves it out.
- **Small things in the space age's own files:** `plotFor` in `colony.js` picks the best free plot for a district; an Ark's order in `fleets.js` can carry the name of the colony it will found; the note of a change in funding is in words now.
- **`NoticeTell.jsx`** (new): the notice's page. What it says is done goes through the same door.

## Our picks
- **Who speaks:** whoever keeps his records or runs his ventures, where the game knows them (JAX). Everywhere else his own Advisor, by the name he gave it.
- **The tab is there from the first colony round another star,** the day the galaxy's map opens (`galaxyOpen`).
- **Everything in one answer is one change** with one Undo. If a skip has run while it was answering, nothing is done and it says to tell it again.
- **To begin a war** the order must say so, as the button asks twice.
- **Names** can be cut short where only one begins that way: Imogen, for Imogen Thursfield.

## Tests
- Near tests: 851 pass, none fails (the space age, the Advisor, the notice, the texts' list, no gradients). The full suite was not run.
- Every one of the 15 orders said in chat gives the same world as its button, to the last figure (`orders.test.js`).
- Played on the mock AI, at 1366x768, 1920x1080 and 390 wide, and in the built game: several orders at once, one refused, Undo, a question.
- Nova Prime is never named or hinted at before the Vault, even when he asks for it.

## Players see
The page "Say it and it's done" in the notice `2026-12-space-age`.

## Open
- **Not tried on a real AI,** so how well one follows the rules isn't known. The mock was told what to answer.
- Not in shared games.
- It can't choose which of the four a world gets first when it is made green, nor the exact spot of a new base: the game picks the best. The buttons choose the spot.
- The personality he may have written for his Advisor isn't sent here.
- The phone's Messages don't show this chat.
