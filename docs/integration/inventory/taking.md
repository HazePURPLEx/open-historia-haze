# What he drinks, smokes and takes (inventory, job 2; board job 41)

One record for drink, tobacco and the drugs, his and anybody else's: `src/runtime/taking.js`. The drugs' own file (`drugs.js`) uses it.

**On the world:** `taken: [{ who, what, amount, date }]`. `who` is "" for him, else a name. `what` is "drink", "smoke" or a drug's id. It holds the last day anything was taken and the day before (for the hangover, job 48). An older save's `high` is read as this, and its Undo still works.

**On a thing of his:**

| Field | Is |
|---|---|
| `takes` | "drink", "smoke" or a drug's id. The plan calls it `use`, but a thing already has a `use` (what a home is used as), so it is `takes`. The six drugs are known by their id |
| `unit` | what one is: glasses, cigarettes |
| `per` | how many in a full one |
| `left` | how many in the open one. Not there when it is full |

`quantity` stays the number of bottles. When the open one is empty one goes, and the next is full.

**How it is taken:** `item use | name | quantity` takes that many glasses, not bottles. `spend | amount | on | drinks: 4` is drinks bought where they were drunk; he need not own them. Either may say `date:` (a day in the skip); a day that hasn't come yet is read as today.

**How drunk:** 3 drinks in a day tipsy, 5 drunk, 8 very drunk. Worked out from the amount, so it isn't kept (the plan had a `step`). A second one of the same drug that day is "very high". Tobacco has none.

**How it wears off:** a skip that ends on the same day takes one step off what was drunk before it (very drunk to 6, drunk to 3, tipsy to 0), before the skip's own drinks are filed. A new day clears everything.

**It never** changes a number of his, his words or what he does.

**To ask it:** `drunkNow(world, who, date)`, `highNow`, `smokedOn`, `amountOf`, `takesOf(item)`, `amountLeft(item)`.

**Not here yet:** the Advisor and the skip aren't told of `takes`, `drinks:` or how drunk he is (job 42), and there is no button (job 43).

**Tests:** `src/runtime/taking.test.js`.
