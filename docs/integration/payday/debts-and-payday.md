# Payday: what one can't pay stays owed, and money comes once a month

**2 January 2027 · thread "Add debts and a monthly payday" · `claude/project-thread-9fme6q`.** Built on `try/editor` `1465208a8`. The owner's yes: 1 January 2027, 15:40, "Yes to all 4".

**The owner said yes to the three lines on 2 January 2027, 16:17.**

## For the owner
Wages, rent and bills are paid on the 1st of each month. What can't be paid stays owed and goes first out of the next payday's money. The phone's Bank and the Money page show the next payday beforehand. The small cards of daily life also come with the AI on, at most one a week, while time runs by itself.

The three new lines, under "Payday and what you owe", each of which can be changed or taken out:

1. Your wages, rent and bills are paid once a month, on the 1st. Without this, they are paid as the days pass.
2. What you can't pay on the 1st stays owed, and is paid first out of the next money you have on a payday. Without this, it is forgotten.
3. While you owe money, a payday leaves you {300} to live on.

## What changed
- `src/runtime/payday.js` (new): the sums, pure. `character.month` counts the days at the rate of each day, `character.debts` is what is owed, `character.taxOwed` the income tax he couldn't pay. Nothing has to be noted when a rate changes, and a running game starts counting by itself.
- `src/runtime/character.js`: `settleCharacterPeriod` cuts the days at each 1st and pays there: money in, old debts (the oldest first), regular costs, his army, mortgages, rent (a line of its own for each rented home), upkeep, tax. The bank first, then cash. `settleTaxes` takes his own tax once, after space and the Net have paid (`own`, `from`). `paydayAhead` is the next payday seen beforehand, from the same sums.
- `src/Game/AI/gameplay.js` and `src/runtime/live/liveDays.js`: a skip and running time do the same. The stress of unpaid bills goes by months of bills, so playing by the week weighs the same as by the month.
- `src/runtime/science.js`: research that goes on by itself leaves alone what this month's bills and debts come to.
- `src/runtime/rules/numbers.js`, `src/Game/GameUI/BuiltInRules.jsx`: the three lines.
- `src/Game/GameUI/payday.jsx` (new), `phoneMoney.jsx`, `character.jsx`: "Your next payday".
- `src/runtime/lifeCards/`: the cards with the AI on (`WITHOUT_AI` in `cards.js` are those that stay out). Money a card promised is paid on its own day by the payday's sums, whatever is switched. A card about a home or a job that isn't his any more is gone.

## Done without being asked
- A card about a home or a job that is gone goes too (before, a new flat could get the old one's rent).
- Cards about a parent, a friend, a partner or an ex, Sir Julian, Graham Marchbank, Harriet and JAX don't come with the AI on, nor the school friend who borrows £100: 19 of the 56.
- An army he wrote himself is paid whole or not at all, and is never a debt. A mortgage keeps its own arrears, as before.
- In the list of money in and out, several paydays in one long skip make one line for each thing.

## Left out
- No letter, lender or landlord yet: that is the next step of `THE-MONTH.md`.
- No "pay now" button, and net worth doesn't take debts off.
- What a company earns and pays still goes by the day; his own salary from it waits for the 1st.
- Research in space that goes on by itself (`space/program.js`) doesn't hold back for bills: those files belong to the rivals' thread.
- The AI: told since the owner's yes of 2 January 2027, 16:20 ("Yes, both lines"): "Payday: …" always, "Bills the player couldn't pay and still owes: …" only while something is owed, and "on the 1st of each month" for "every time skip" at wages, regular money, mortgage, a tenant's rent, a business's income and his own income tax. A company's tax is still paid every time skip, so that line says both. (That line went out in 0.0.76 before the owner had seen it; yes to it on 2 January, 17:33.) Where the payday rule is out, or nobody has a Fortune, the old words, letter for letter.

## Tests
- New: 14 tests of the payday (`src/runtime/payday.test.js`) and 4 of the cards with the AI on. Older money tests were moved to paydays, because money no longer moves between them.
- The whole suite, in parts, before today's newest test version was joined: only the 23 known failures and three older ones that fail the same way on `try/editor` `629b77459` by itself: "no secret rules …", "only the four that are always on are fixed" (both from the owner's own changes to the rules) and "the skip is told the line only where there is someone it could be for" (`skipNights.test.js`).
- With `629b77459` joined: built, played, and the tests of `src/runtime`, `server`, `src/Game/AI`, `src/Game/GameUI` and `src/Editor` run: nothing new fails, the same three older ones and the known one of the institutions. The 22 language packs and the other tests were not run again.
- Then `1465208a8` joined (London from above and others): the tests of what both sides touch pass, apart from the two older ones on the rules. Not built again. The new card of his work in London said wages come with every time skip; it says the 1st of the month now while the payday is on.
- AI requests: before the new words, the same game and two skips of 7 days compared with `try/editor`, full text: only the amount in the bank differed. The new words add 232 characters to a skip (95,943 to 96,175) and about 280 to the Advisor, and the line of what is owed while there is any.
- Played in the built game with a pretend AI: a skip of a month; running time over several paydays; a card that stops time with the AI on; no card with "Event cards" off. Playing found one crash ("Your week" after days in which no money moved), mended.

## Players see
Notice `2027-01-payday` (small). Pictures: [the next payday](pictures/next-payday.jpg), [a card with the AI on](pictures/a-card-with-the-ai-on.jpg), [the three rules](pictures/the-three-rules.jpg), [the notice](pictures/update-notice.jpg).

## Open
- Nothing waits for the owner: yes to the three lines (2 January, 16:17) and to the words for the AI (16:20).
- `rules/catalog.js`: only the lines of this work were taken from `build.mjs`; the other differences it makes are older and were left alone.
- Not checked: a shared game, a country with a Treasury (it has no payday: only a person with a Fortune has).

## Mended after the join (2 January, 18:30)
Found by "Fix bugs and playtest the game" in `0ad96a1c2`: the £300 stayed only while bills were owed, not while tax was. Now anything owed as the payday begins counts, his tax too (`character.owing` carries it to the tax, which is taken last). "Your next payday" also knows now that tax never comes out of his cash. A thousand made-up months: the payday seen beforehand and the payday itself agree to the penny. Tests: every test file that reads `character.js`, about 1,400 tests, only the two older failures on the rules. Not built.
