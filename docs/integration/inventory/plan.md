# The inventory on his body: design and job board

**Status, 25 December: waits for the owner's yes. Nobody builds any of it before that.** Designed by Claude B at the owner's request; the main team builds it once he approves.

What he asked for: "a proper body type inventory system that works with the advisor and has body parts where items can be allocated", and "a option where your taking items like drugs, smoking, drinking etc."

What he has already decided:
- the body places below: yes;
- no limits on carrying;
- no numbers on items, unless they help the Advisor (they do not: a few words do it better);
- the amount he takes matters;
- small downsides are fine if they do not make the game less fun;
- other people can join in;
- no major slowdowns.

![The screen on a PC](screen-pc.png)
![The screen on a phone](screen-phone.png)

The pictures are a mock-up with sample items.

## What is wrong today (tried on `try/editor` at `8512dd07`)

- `belongings.js` has seven places. Gloves, a cap, a watch and a ring all go in one "accessory" pile; `slot: hands` and `slot: head` are ignored.
- A weapon, gear or a document can only be "carried". "In the shoulder holster" is forgotten. A thing located in his backpack counts as not with him.
- `item use` only takes one off. One glass uses up the whole bottle. Cigarettes and drink do nothing. Weed used through the Advisor does nothing, though weed taken from the phone's Shop makes him high.
- What he takes has no amounts. Skips and scenes are not told of it.
- His scene figure does not wear what he has on.

## The design

### 1. Where a thing is

Each possession gets, besides what it has now:

| Field | Meaning |
|---|---|
| `place` | one of the places below, or empty |
| `covers` | a second place it takes up (a suit: `top` and `legs`; gloves: both hands) |
| `inside` | the id of the thing it is in (a bag, a holster) |
| `holds` | true when things can go in it |
| `about` | what it is for, in a few words, for the Advisor. Never a number |

Places: `head eyes ears neck under top coat back right-hand left-hand right-wrist left-wrist fingers waist holster legs feet pockets scent`.

- One thing each in `head eyes under top coat back holster waist legs feet` and in each hand and wrist: putting another on takes the first off, and it goes home. Any number in `ears neck fingers pockets scent` and in bags.
- Gloves leave the hands free to hold something.
- Things in a bag go where the bag goes. A bag cannot be in itself, straight or by way of another bag.
- **`wearing` and `carried` stay and are worked out from `place` and `inside`,** so everything that reads them now (home life, people, encounters, multiplayer, the phone) keeps working and moves over later or never.
- What others see: what he wears and holds, never what is hidden, in pockets or in a bag. A holster is not seen while something is on in `coat`.
- **Old saves:** coat, top, bottoms, shoes, suit and scent go to their new place by their old slot. Accessories stay on him and are listed as "Needs a place", one press each. The place is never guessed from the name. Nothing is lost or taken off.

### 2. Taking things

One record in place of `world.high`: `world.taken [{ who, what, amount, step, date }]`, `who` empty for him. Rows of `world.high` are read into it once.

A possession that can be taken has `use` (`drink`, `smoke`, or a drug's id), `left`, and `unit` ("glasses"). An old one gets its `use` from the Advisor or from his press on the screen, never from its name. The six drugs are known by id as now.

| Drinks that day | Step | How he comes across |
|---|---|---|
| 1 to 2 | fine | nobody can tell |
| 3 to 4 | tipsy | warm, chatty, a bit louder |
| 5 to 7 | drunk | loud, honest, rambling |
| 8 or more | very drunk | slurred, and everybody knows |

- Drugs keep the `feel` text they have in `drugs.js`; a second one of the same that day makes it "very high". Tobacco has no step.
- A six-hour skip takes one step off. A new date clears it.
- It colours how he is described and answered. It never changes his own words, stops or alters an action, or touches a stat.
- He need not own it: four pints in a pub are paid for and counted.

### 3. The Advisor's lines (exact form, no word lists)

```
[CHARACTER] item wear | name: Black beanie | place: head
[CHARACTER] item hold | name: Phone | hand: right
[CHARACTER] item put in | name: Pistol | inside: Shoulder holster
[CHARACTER] item take | name: Bottle of whisky | amount: 2 | with: <name>
[CHARACTER] take | use: drink | what: Pint of bitter | amount: 4
```

`item unwear`, `carry`, `leave`, `outfit wear` and the rest stay as they are. `item use` on a thing with a `use` does the same as `item take`, so older habits of the AI work. A line that cannot be carried out says why in the usual filing note.

His sheet says what is worn and where, in his hands, in his pockets, in each bag, and what nobody else sees. One line is added only on a day he has taken something. **Budget: up to 300 more characters for the Advisor and 150 for a skip,** measured with `scripts/demo/nativeEvents.sh` before and after. More than that needs the owner first.

### 4. Other people

Offering stays as `canOffer` and `TAKES > yes|no` have it: known to be 18 or over, not a real person, not a robot, told plainly what it is, and free to say no. Nothing is ever given to somebody unknowing. The same for drink and tobacco.

**Sex scenes** (`docs/agents/adult-content.md`): they are not told about drink or drugs, and `sceneGate` does not start one on a day when either of them is drunk, very drunk or high, and says so in one line. Fine or tipsy changes nothing.

### 5. Three small downsides, each with its own switch (to be approved)

- **Rough morning:** the day after "very drunk" he looks and sounds it, and people may tease him. One line, gone the next day, no stat touched. A skip that passes over that day passes over this too.
- **What did I do?** the Advisor can tell him about last night, only from what is on record.
- **Smell of smoke:** people close by may notice, as they do a scent. That day only.

No addiction, no police, no numbers.

### 6. No slowdown

Measured on a machine with **no graphics card** (software drawing), so a normal PC should be quicker; not measured on his:

| | |
|---|---|
| First picture ever: code, stage, person, clothes, drawing | about 5 s |
| Most changes of clothes after that | about 1 s |
| Files read from his own disk | 7.5 to 8.2 MB |
| One saved picture | about 10 KB |

- His figure is a **still picture**, never a live 3D view. It is made only while the Things page is open and only when his looks or clothes changed, then the 3D is given back at once (`sceneStage.jsx` already does this).
- The last picture shows meanwhile, and everything can be pressed. Where 3D does not run: a plain drawn outline.
- Pictures are kept in the browser's store by a key of looks and clothes, the last 20 of them. **Never in the save.**
- Nothing of it is loaded by the map, a skip, the Advisor or the start of the game.

## The job board (none given out)

| # | Job | Main files | After | Done when |
|---|---|---|---|---|
| 1 | **The body places.** Fields, places, bags, old saves, `wearing`/`carried` worked out from them. Time one picture of him on a PC with a graphics card | `belongings.js`, `character.js` | first, alone | an old save opens with everything still on him; the near tests pass; the time is in the report |
| 2 | **One system for taking things.** `world.taken`, amounts, steps, wearing off; `drugs.js` moves into it | new `taking.js`, `drugs.js`, the skip in `gameplay.js` | 1 | one glass takes one glass; six hours takes one step; a new day clears it |
| 3 | **The Advisor understands it.** The lines above, his sheet, what others see | `character.js`, `advisorFiling.js`, `advisorSetup.js`, `person.js` | 1, 2 | the five lines work; the size is within budget |
| 4 | **The new screen.** Press or drag, PC and phone; outfits, search, hidden, "Needs a place" and the list all stay | `wornPanel.jsx`, `characterScreen.jsx` | 1 | matches the pictures; every one of today's buttons is still there; pictures in the pull request |
| 5 | **His picture.** Still, saved, outline as fallback, nearest clothes by a table from place and his own choice | `sceneStage.jsx`, `figureMatch.js`, new `figurePicture.js` | 1 | nothing 3D is loaded until the page opens, and it is gone after |
| 6 | **Scenes wear what he has on.** New scenes only; he can still change it there | `figureMatch.js`, scene opening | 5 | saved scenes are unchanged |
| 7 | **Shop and starting things.** Hats, gloves, bags, holsters, drink, tobacco; Rise to Power's things get places | `shop.js`, `phoneShop.jsx`, `scripts/scenarios/rise-to-power/` (then run its script, never edit the zip) | 1, 2 | his words in the scenario are unchanged |
| 8 | **Sharing.** In person, by text, through the Advisor; the scene gate | `drugs.js` offers, `phone.jsx`, `sceneGate.js` | 2, 3 | under 18 or age unknown is refused; no is kept to |
| 9 | **The three downsides** and their switches | `taking.js`, settings | 2, 3 | off means nothing is sent |
| 10 | **Play it through** with the pretend AI: twenty things said, an old save, phone width, opening time. Then the update notice | tests, `updates/notes.js` | all | no paid AI call was made |

2, 4 and 5 can go at the same time once 1 is joined. 3, 7 and 8 meet in `character.js` and `drugs.js`: one after another.

## For the owner to decide

1. The screen and the places.
2. The three small downsides: keep all, or drop any.
3. New scenes dress his figure in what he has on (suggested: yes).
4. Up to 300 more characters to the AI for the Advisor and 150 for a skip (suggested: yes).
