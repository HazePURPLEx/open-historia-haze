# Dick's book: every count, and his aim

*"Dick needs some improvement, his goal is to spread his sperm, would love to make sure sex stats are tracked for him correctly" (HazePURPLEx, 24 December).*
`feature/dicks-book`, from `feature/one-look-you`.

## What was wrong, and is right now
Found by filing each kind of night as the game files it and reading what every page then says (`src/runtime/nightsCounted.test.js`).

| | Said before | Says now |
|---|---|---|
| **A scene with two of them**: what was done | once for each woman: six was twelve | once |
| **A second scene the same day**, the same report | one night on her page, two elsewhere | two everywhere |
| **A report of a group's night**, each with acts of her own | two nights | one |
| **The Advisor's line "Mia, with Ava"** | Mia's alone: Ava was on no list | a night of each; Ava's own line after it takes its place |
| **A skip's line "with: Ava and Mia"** | lost | kept, as one they shared |
| **An arrangement with several** | a night of his for each of them | one night a day of his, one each of theirs |
| **How many women** | three different sums: his book, the Bedroom, the stat | one: a night on the log, a first night on her record, or a child by him. Where some have no night on the log, the page says how many |
| **A night taken out** | one time and only some counts came off | all it brought |
| **A woman renamed** onto a name the log had | her old line stayed under the old name | the two lines are one |

A call was never counted as a night, and isn't.

## B2's round
She filed nights every way the game does, in 400 made-up lives, on this branch and the one before it, and compared every page. **14 finds, 12 put
right,** each now a test:
- "with: none", "with: her sister", his own name, one of his children: each had counted as a woman. Now somebody counts by a record of hers and never by a
  word on a line. **And nobody a card says is under 18 has a night, a lover's record or an arrangement filed, by her own line or another's.**
- A line of hers that names nobody was a second night beside the shared one. They are one, in any order.
- A card given the log's other spelling left the old name among his lovers and the mothers. The two records are one now, and one scene with both is one night.
- A night taken out left the night another woman was only on by it, and her first night's date.
- The arranged nights put away after three months had taken "Nights with more than one" to 0, and where the stage goes by nights, the stage down. Now
  every sum is the same before and after, by the way it is done (`withNightsPutAway`). The same for the oldest past two thousand.
- A line of the log he types lower took too much off "Mostly". A child with no mother written down is said so.
- His page took three seconds with 60 women and 2,000 nights. The sums take under a tenth of one, with 250.

Her random lives also caught a fault of mine she hadn't: a skip's night with a woman was not filed if she had ever been named on another's. In all 400,
every page agrees, and **his stage is never lower than before** unless he takes a night out.

**Left:** a report where two women have the very same acts counts them once, as the game files a scene; where they differ it adds them (nothing in the
line says which is meant). His personal bests keep a night he takes out.

## His page (You, The ledgers)
![His aim, on a computer and on a phone](his-aim.jpg)
(No picture of the rest of it here: it is for him.)

- **His aim** first: how many he has got pregnant, how many are on the way and born, and by whom, with the week and the day due. From `feature/expecting`, and never one she
  hasn't told him of. The way to "When one may begin" is under it.
- **His numbers**: the same sums as every other page. Names lead to their pages. In the one look, with his red ribbon.

## What he should know
- **His stage isn't touched.** It goes by the scenes he has played, as it always did.
- **His numbers can change once, for nights he has had already:** "Nights" and "Mostly" can go down where a shared night was counted for each woman; "Women", and the
  Partners stat with it, can go up or down (somebody on his list of lovers with no night yet no longer counts).
- **Nothing more is sent to the AI:** a week's skip and a message about two of them are the same size as before, to the character.
- **In a save:** a night can now hold how many times it was, its counts, or that it was another woman's line of a shared night; and the log what the nights put away came
  to (`earlierGroups`, `earlierStage`, `twice`). All optional; an old save opens as it was.

## Where
`src/runtime/household.js`, "What the log adds up to": `nightsOf`, `nightsCount`, `womenHad`, `groupsCount`, `actTotals`, `withNightsPutAway`. Any page that says how many asks these. `dicksBook.js` `aimOf`, `boastsOf`.
`GameUI/dickTab.jsx`.
