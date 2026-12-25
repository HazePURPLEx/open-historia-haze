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

**What the Advisor writes (job 42),** each through both ways a reply is filed (`character.js`, `advisorFiling.js`):

```
[CHARACTER] item wear | name: Black beanie | slot: head
[CHARACTER] item carry | name: Phone | hand: right
[CHARACTER] item carry | name: Pistol | in: Shoulder holster
[CHARACTER] item use | name: Bottle of whisky | quantity: 2 | takes: drink | per: 20
[CHARACTER] spend | amount: 20 | on: four pints | drinks: 4
```

`takes` and `per` are for the first time, for a thing that hasn't been told what it is. A bag he hasn't got: the thing is on him, and the reply says so.

**Who is told, and only on the day** (`drugs.js`): whoever is with him or on a call (`besideHimText`, and that he has smoked), whoever he texts, that they can't see it (`textedHighText`), the Advisor (`highText`), a skip as it begins (`startsHighText`). Two drinks or fewer: nobody. What is in his hands is told with what he wears. The scene screen is told none of it.

**Size,** Rise to Power as it starts: the Advisor 281 characters more, a skip 17 on the sheet and 122 in the rules. The budget is 300 and 150 for all the inventory's jobs together, so there is little left. On a day he is drunk about 170 more.

**Sharing (job 47).** Through the Advisor: `with: <names>` on `item use`, each has the same as he does. By text: `answerPhoneText({ offer })` takes a drug's id or that of any drink or smoke of his; they are told plainly what it is, and only their yes takes it. Only a person on his cards known to be 18 or over, never somebody who truly lived nor a robot (`mayOffer.js` `canOffer`); anybody else is refused, and the reply says so. For the new screen's button: `takeable(world, itemId)`, then the phone's own offer.

**Scenes:** none starts, and a skip has no night, on a day when either of them is drunk or high (`mayOffer.js` `soberGate`, asked in `advisor.jsx` and `skipNights.js`).

**The hangover (job 48).** The day after eight drinks or more, that day alone: whoever is with him, the Advisor and a skip are told in one line. The switch is on his sheet's settings (`settings.noHangover`); off, nothing is sent. `had` on a row keeps the most he had drunk, as some of it wears off the same night.

**Not here yet:** the buttons (job 43).

**Tests:** `src/runtime/taking.test.js`.
