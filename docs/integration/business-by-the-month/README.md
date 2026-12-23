# Businesses that grow by the month, however he skips

**Piece 2 of [the one plan](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/THE-PLAN.md), Claude C's half. BUGS.md B-49. 23 December 2026.**

A business used to do one round of hiring and opening for each skip. Now every business does its books on fixed days, and a skip only decides how many of them go by.

| What changed | Where |
|---|---|
| The books are done on the 1st, 8th, 15th and 22nd, on the day a launch or planned release falls, and the day after one put out by hand. The record keeps how far they are done (`ventures.books`) | new `businessDays.js` |
| A skip runs all its books days, then files them as one: one row of history, one money line for each business | `settleBusiness` in the same file, called once from `gameplay.js` |
| "What it will be at the end of this skip" runs the same function on a copy, so it can't differ from what happens | `ventureForecast` in `gameplay.js` |
| Client firms hire ahead once a month, and keep those they hired | `ventures.js` (`hiredOn`) |
| A company's policy goes by the same days. `companyWindows` is gone | `companyDesk.js` |
| The Ventures page shows the next count | `ventures.jsx` |

**A café run by its manager, 360 days**

| Skipped as | Staff before | Staff now |
|---|---|---|
| one skip | 6 | 108 |
| two of 180 days | 12 | 108 |
| twelve of 30 | 108 | 108 |
| weeks, single days, or uneven | differed | 108 |

Café, store, security firm, restaurant, app and shop: the same staff, places, customers, quality and bank balance to the penny, over 360 and 1,080 days, in six different cuts. A company under a hired CEO the same.

**Whole skips with a stand-in AI**, 6.6, to 1 March 2016: the company's bank holds £38,820.14 in one skip, £38,820.13 in two, £38,820.13 by weeks. The penny is tax, rounded once a skip. The trunk gave £28,680.59 or £36,102.31.

**What the AI is sent:** 137,141 characters for a skip of 60 days, the same as the trunk. In two skips 136,674 and 137,286, against 136,676 and 137,266.

**Worth knowing**

- A short skip with no books day in it leaves a business as it was. Its days are in the next count.
- What he changes between two counts (a price, a hire) holds for the whole of the next count.
- A game already going starts its books from its own date. Nothing before that is paid again.
- An app with heavy marketing runs out of money in its second or third year. The trunk does the same, so it is not from this.
- Business is settled beside `countryDays.js`, not in it. When the country's jobs need staff by the day, `settleBusiness` gives each books day in `steps`.

![The Ventures page](ventures-desktop.webp) ![On a phone](ventures-phone.webp) ![The notice](notice-desktop.webp) ![On a phone](notice-phone.webp)
