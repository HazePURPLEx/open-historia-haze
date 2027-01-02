# Payday: what one can't pay stays owed, and money comes once a month

**2 January 2027 · thread "Add debts and a monthly payday" · `claude/project-thread-9fme6q`.** Built on `try/editor` `db6afbec4`. The owner's yes: 1 January 2027, 15:40, "Yes to all 4".

**It waits for one thing: the owner's yes to the exact words of the three new lines on the Rules & AI page (below).**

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
- **The AI is still told that the game pays "every time skip"** (`characterSheetText`, `skipCharacterBlock`). New words to it need the owner's yes, so they were left. Nor is it told of debts.

