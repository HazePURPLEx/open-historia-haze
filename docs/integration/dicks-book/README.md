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
| **How many women** | three different sums: his book, the Bedroom, the stat | one: anybody on his log or his lovers, there with another, or with a child of his |
| **A night taken out** | one time and only some counts came off | all it brought |
| **A woman renamed** onto a name the log had | her old line stayed under the old name | the two lines are one |

A call was never counted as a night, and isn't.

## His page (You, The ledgers)
- **His aim** first: how many he has got pregnant, how many are on the way and born, and by whom, with the week and the day due. From `feature/expecting`, and never one she
  hasn't told him of. The way to "When one may begin" is under it.
- **His numbers**: the same sums as every other page. Names lead to their pages. In the one look, with his red ribbon.

## What he should know
- **His stage isn't touched.** It goes by the scenes he has played, as it always did.
- **His numbers can change once, for nights he has had already:** "Nights" and "Mostly" can go down where a shared night was counted for each woman, and "Women" can go up.
- **Nothing more is sent to the AI:** a week's skip and a message about two of them are the same size as before, to the character.
- **In a save:** a night can now hold how many times it was, its counts, or that it was another woman's line of a shared night. All optional; an old save opens as it was.

## Where
`src/runtime/household.js`, "What the log adds up to": `nightsOf`, `nightsCount`, `womenHad`, `actTotals`. Any page that says how many asks these. `dicksBook.js` `aimOf`, `boastsOf`.
`GameUI/dickTab.jsx`.
