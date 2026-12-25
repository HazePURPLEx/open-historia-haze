# The inventory on his body: design and job board

**Status, 25 December 17:10: approved by the owner. For the main team to build.** Reviewed again the same evening by Claude B against the code and corrected: see "What the review changed" at the end. Designed by Claude B at his request.

What he asked for: "a proper body type inventory system that works with the advisor and has body parts where items can be allocated", and "a option where your taking items like drugs, smoking, drinking etc."

What he has already decided:
- the body places below: yes;
- no limits on carrying;
- no numbers on items, unless they help the Advisor (they do not: a few words do it better);
- the amount he takes matters;
- one small downside: the hangover;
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
| `slot` | where it **goes** when it is on: one of the places below. Kept when it comes off, as today |
| `place` | where it **is** now: a place below, or empty when it is not on him |
| `inside` | the id of the thing it is in (a bag, a holster) |
| `holds` | true when things can go in it |
| `about` | what it is for, in a few words, for the Advisor. Never a number |

Places: `head eyes ears neck under top coat back right-hand left-hand right-wrist left-wrist fingers waist holster legs feet pockets scent`.

- One thing each in `head eyes coat back holster waist feet` and in each hand and wrist: putting another on takes the first off, and it goes home. Any number in `under ears neck fingers pockets` and in bags.
- `top`, `legs` and a suit keep today's rule (`REPLACES`): a new top takes off the top, a suit takes off the trousers and **stays over the shirt**, trousers take off the suit. A suit shows in `top` beside the shirt, and in `legs`.
- **Outfits change clothes only.** They never take off a bag, a holster, what is in his hands or pockets, or a hidden thing. (Today a change of outfit takes off every accessory that is not in it: with bags and holsters among them, his gun would stay at home without a word.)
- While he wears an identity, its own gear is used, as today (`identityTab.jsx` puts things on as well).
- Gloves leave the hands free to hold something.
- Things in a bag go where the bag goes. A bag cannot be in itself, straight or by way of another bag.
- **`wearing` and `carried` stay and are worked out from `place` and `inside`,** so everything that reads them now (home life, people, encounters, multiplayer, the phone) keeps working and moves over later or never.
- What others see: what he wears and holds (`seenOn` and `presenceCharacterBlock` know nothing of hands today), never what is hidden, in pockets or in a bag. A holster is not seen while something is on in `coat`.
- **Old saves:** coat, top, bottoms, shoes, suit and scent go to their new slot by their old one. Accessories stay on him and are listed as "Needs a place", one press each. The place is never guessed from the name. Nothing is lost or taken off.

### 2. Taking things

One record in place of `world.high`: `world.taken [{ who, what, amount, step, date }]`, `who` empty for him. Rows of `world.high` are read into it once.

A possession that can be taken has `use` (`drink`, `smoke`, or a drug's id), `unit` ("glasses"), `per` (how many in a full one) and `left` (how many in the open one). `quantity` stays the number of bottles: two bottles are `quantity: 2`, and when `left` reaches 0 one bottle goes and the next is full. An old one gets its `use` from the Advisor or from his press on the screen, never from its name. The six drugs are known by id as now.

| Drinks that day | Step | How he comes across |
|---|---|---|
| 1 to 2 | fine | nobody can tell |
| 3 to 4 | tipsy | warm, chatty, a bit louder |
| 5 to 7 | drunk | loud, honest, rambling |
| 8 or more | very drunk | slurred, and everybody knows |

- Drugs keep the `feel` text they have in `drugs.js`; a second one of the same that day makes it "very high". Tobacco has no step: see Smoking below.
- A six-hour skip takes one step off (very drunk to 6 drinks, drunk to 3, tipsy to 0), **but only from what he had before the skip:** what he drinks in the skip itself counts in full when it lands.
- A new date clears it. Each one taken is filed on the date of its own row, so a night out in the middle of a week's skip is over when it lands, and one on the last night gives the hangover.
- Undo must give it back: `recordChanges.js` keeps `high` today and has to keep `taken`, `place`, `inside` and `left`.
- It colours how he is described and answered. It never changes his own words, stops or alters an action, or touches a stat.
- He need not own it: four pints in a pub are paid for and counted.

### 3. The Advisor's lines (exact form, no word lists)

```
[CHARACTER] item wear | name: Black beanie | slot: head
[CHARACTER] item carry | name: Phone | hand: right
[CHARACTER] item carry | name: Pistol | in: Shoulder holster
[CHARACTER] item use | name: Bottle of whisky | quantity: 2 | with: <name>
[CHARACTER] spend | amount: 20 | on: four pints | drinks: 4
```

These are the lines the AI knows already, with one more field each. **No new verbs:** `take`, `pack` and `pocket` already mean "take it with him" (`CARRY` in `character.js`), so an `item take` for a drink would only put the bottle in his pocket. `item use` on a thing with a `use` counts `quantity` in glasses, not bottles. The pub's drinks go on the `spend` line that pays for them.

`advisorFiling.js` refuses any field it does not know and checks what he typed against its own verbs: the new fields must be let through there, or the lines are dropped. A line that cannot be carried out says why in the usual filing note.

His sheet says what is worn and where, in his hands, in his pockets, in each bag, and what nobody else sees. One line is added only on a day he has taken something. **Budget: up to 300 more characters for the Advisor and 150 for a skip.** Tried with 17 things on him: about 55 more on his sheet and 245 more in the rules, so there is nothing to spare; replace old rule text rather than add to it. Measure it with `scripts/demo/nativeEvents.sh` before and after. More than that needs the owner first.

### 4. Other people

Offering stays as `canOffer` and `TAKES > yes|no` have it: known to be 18 or over, not a real person, not a robot, told plainly what it is, and free to say no. Nothing is ever given to somebody unknowing. The same for drink and tobacco.

**Ordinary talk** in person, on the phone and by text is told when he is tipsy or more, or high (`presenceCharacterBlock`; today only the Advisor and the phone are told).

**Sex scenes** (`docs/agents/adult-content.md`): they are not told about drink or drugs, and one is not started on a day when either of them is drunk, very drunk or high; one line says so. Fine or tipsy changes nothing. **The check goes where a scene starts, not into `sceneGate`:** that is also asked by `canOffer`, the Mirrors, lives, pregnancies and others, where being drunk must change nothing.

**Smoking.** Whoever is with him when he smokes is told so in one line: most people take no notice; a few find it cool and a few think it a bad habit, whichever fits who they are, and they stay the same about it. The AI judges that from the person, as it judges what they make of his clothes: no dice, no number, no word list, and nobody likes him less on the sheet for it. Nothing is sent when he has not smoked.

### 5. One small downside, with its switch

- **Hangover:** the day after "very drunk" he looks and sounds it, and people may tease him. One line, gone the next day, no stat touched. A skip that passes over that day passes over this too.

That is the only one. No addiction, no police, no numbers.

### 6. No slowdown

Measured on a machine with **no graphics card** (software drawing), so a normal PC should be quicker; not measured on his:

| | |
|---|---|
| Things page opened after his clothes changed: everything loaded and drawn | about 5 to 6 s, each time |
| Another change of clothes while the page is still open | about 1 s |
| Page opened with nothing changed | at once: the saved picture |
| Files read from his own disk | 7.5 to 8.2 MB |
| One saved picture | about 10 KB |

- His figure is a **still picture**, never a live 3D view. It is made only while the Things page is open and only when his looks or clothes changed. The 3D is kept while the page is open and given back when it closes (given back after each picture, every change would cost the 5 to 6 s again).
- The last picture shows meanwhile, and everything can be pressed. Where 3D does not run: a plain drawn outline.
- Pictures are kept in the browser's store by a key of looks and clothes, the last 20 of them. **Never in the save.**
- **What a thing looks like is never read from its name.** A possession gets `looks` (a scene maker piece and colour): set by us for the Shop and the starting things, by him with one press for anything else. Until then the figure shows a plain one for that slot.
- Nothing of it is loaded by the map, a skip, the Advisor or the start of the game.

## The job board

| # | Job | Main files | After | Done when |
|---|---|---|---|---|
| 1 | **The body places.** Fields, places, bags, old saves, `wearing`/`carried` worked out from them. Time one picture of him on a PC with a graphics card | `belongings.js`, `character.js` | first, alone | an old save opens with everything still on him; a shirt stays on under a suit; an outfit change leaves the bag and the holster; the near tests pass; the time is in the report |
| 2 | **One system for taking things.** Smoking too. `world.taken`, amounts, steps, wearing off; `drugs.js` moves into it | new `taking.js`, `drugs.js`, the skip in `gameplay.js` | 1 | one glass takes one glass; six hours takes one step, never from what was drunk in that skip; a new day clears it; Undo gives it back |
| 3 | **The Advisor understands it.** The lines above, his sheet, what others see | `character.js`, `advisorFiling.js`, `advisorSetup.js`, `person.js` | 1, 2 | the five lines work through `advisorFiling.js` too; ordinary talk is told, smoking included; the size is within budget |
| 4 | **The new screen.** Press or drag, PC and phone; outfits, search, hidden, "Needs a place" and the list all stay | `wornPanel.jsx`, `characterScreen.jsx` | 1 | matches the pictures; **each** bag and holster opens, not only one backpack; every one of today's buttons is still there; pictures in the pull request |
| 5 | **His picture.** Still, saved, outline as fallback, clothes from `looks`, with a "looks like" press | `sceneStage.jsx`, `figureMatch.js`, new `figurePicture.js` | 1 | nothing 3D is loaded until the page opens, and it is gone after |
| 6 | **Scenes wear what he has on.** New scenes only; he can still change it there | `figureMatch.js`, scene opening | 5 | saved scenes are unchanged |
| 7 | **Shop and starting things.** Hats, gloves, bags, holsters, drink, tobacco; Rise to Power's things get places | `shop.js`, `phoneShop.jsx`, `scripts/scenarios/rise-to-power/` (then run its script, never edit the zip) | 1, 2 | his words in the scenario are unchanged |
| 8 | **Sharing.** In person, by text, through the Advisor; the scene gate | `drugs.js` offers, `phone.jsx`, where a scene starts (`advisor.jsx`, `gameplay.js`, `skipNights.js`) | 2, 3 | under 18 or age unknown is refused; no is kept to |
| 9 | **The hangover** and its switch | `taking.js`, settings | 2, 3 | off means nothing is sent |
| 10 | **Play it through** with the pretend AI: twenty things said, an old save, phone width, opening time. Then the update notice | tests, `updates/notes.js` | all | no paid AI call was made |

2, 4 and 5 can go at the same time once 1 is joined. 3, 7 and 8 meet in `character.js` and `drugs.js`: one after another.

## What the owner decided (25 December, 17:10)

1. The screen and the places: fine as they are.
2. Downsides: the hangover only. "What did I do?" and the smell of smoke are out.
3. New scenes dress his figure in what he has on: yes.
4. Up to 300 more characters to the AI for the Advisor and 150 for a skip: yes. More than that needs him first.

5. Smoking (17:48): "some think its cool, some bad habit but most ignore".

## What the review changed (25 December, evening)

| The first version | Now |
|---|---|
| `item take` for a drink: today's code reads it as "take it with him" | `item use`, with `quantity` |
| A pint in a pub had no way to be paid for | on the `spend` line |
| One field for where a thing goes and where it is: taken off, it forgot where it goes | `slot` and `place` |
| A suit took his shirt off | today's rule kept |
| A change of outfit took off his bag and holster | clothes only |
| A six-hour skip sobered him from what he drank in it | only from before it |
| Two bottles could not be told from two glasses | `quantity`, `per`, `left` |
| People in ordinary talk were never told he is drunk | they are |
| The scene rule sat in `sceneGate`, which much else asks | where a scene starts |
| "About 1 s" for a change of clothes, with the 3D given back each time | 5 to 6 s then; the 3D is kept while the page is open |
| The figure was to know a jumper by itself | `looks` |
| Some 520 more characters to the AI, over his 300 | about 300 |
