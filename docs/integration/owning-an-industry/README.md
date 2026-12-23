# Owning an industry

Branch `feature/owning-an-industry`, from the trunk `01b49c1f`. Claude C, 23 December 2026. The last step of the
[business plan](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/business-rework/plan.md): what a
company is known for, buying firms that come with their people, and owning the chain. Claude A built its steps 1 and 2.

## What he sees

**One sentence at the top of each company.** "A leader in the United Kingdom, known in France. 4,500 people work for it. Known for: cheap."
Under its figures, what it's known for and which of his others supply it, with what that saves.

![A company's card](card.webp)

**Buy a firm.** A country, a trade, and the three there are to buy. His the moment he presses it, and one Undo puts the money and the firm
both back. His Advisor does it too, and an Action does it whatever he can pay.

![Firms for sale](firms-for-sale.webp)

![On a phone](phone.webp)

![The notice](notice.webp)

## How it works

| | |
|---|---|
| **Known for** (`firmKnown.js`) | His word: cheap, the best, good to work for, not to be crossed. Each leans the company's own sums, and none is a punishment. Where he hasn't said, it's read from what it pays and charges, and changes no sum. What it has abroad goes with it |
| **Firms for sale** (`firmsForSale.js`) | In every country and 27 trades, a small, a middling and a large one: always the same three, until he buys one and another comes up. No chance in it. Each is a company like any other of his, run by its manager |
| **What one costs** | Five years of what it makes, which is what the game says any company is worth, so there's nothing to be made by buying and selling on. Half where the country's growth is under 25 |
| **A listed company he takes over** (`enterprise.js`) | Comes with its people, from its own sales and earnings: Brewhouse Group is 4,358 people in Yorkshire, and earns what it earned. One he took over before today gets its people at the next count. Where he already has 60 companies, it stays an income |
| **Owning the chain** (`suppliedIn`, `ventures.js`) | Each supplier takes a tenth off what a company costs to run, a quarter at most, and never more than the supplier takes in |
| **What a country gets** (`industry.js`, `countrySums.js`) | Cheap and leading its trade: prices ease. Good to work for: pay rises. Big in two other countries: his own gets trade. Gone the day the company is |
| **What he holds over it** (`grip.js`) | A trade he leads with two suppliers of his behind it: they can't do without him. One not to be crossed: they're careful of it. Good to work for: his staff count for up to half as much again |

Two of his in one trade in a country now count together for "a leader" and "a giant".

## Money, saves and the AI

- **Money:** a firm is paid for once, by him or by a company of his, never by both. Where he hasn't enough, nothing is bought.
- **Saves:** `known`, `suppliedBy` and `bought` on a company, `firms` on a country's numbers. A save from before opens the same, and every sum of
  a company known for nothing is what it was.
- **AI:** the Advisor 539 characters more, and 123 more with three companies using all of it. A skip nothing more, or 43 with those three; 83
  where he queued an Action. That is inside the plan's 720 to 1,050 for business.

## Checked

23 tests of its own. 1,028 in the 100 files that touch any of it all pass. Six months cut four ways come to the same. Nine firms run for three
years: makers hold steady, and chains grow as his own do. Two whole skips with a stand-in AI: his Action bought a chain of 154 gyms, and the
story's own line bought nothing.

## Not done, and why

- **"Good times bring customers"** from the plan. His businesses are counted before the country's days in a skip, so it would come out
  differently by how he cuts his skips. It needs the two in one loop.
- **Every size is a first guess.** They are together at the top of `firmKnown.js`, `industry.js` and `firmsForSale.js`.
