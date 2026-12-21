# Company management and reporting

21 December 2026 · Agent 3 · business/management · based on `8719ea392727637d2c2788d55c9f799a05bc9b3c`

## First reproduction and interface agreement

“Let Lou hire up to the staff we need at Arc, keep the app ad-free and leave promotion off.”

Synthetic app Note at Arc opens with 205,000 users, 40 staff on £36,500 a year, automatic management, explicit marketing none, ambitious CEO and £500,000 in the bank. From 2 to 9 January 2016 the policy selects 41. With the structured skip line `venture update | name: Note | staff: +1 | audience: 210000 | marketing: heavy` growth closes at **42**, £29,400 payroll. With just staff +1 the automatic pass returns to 41. The CEO overrides explicit marketing none with heavy even with no skip line. A £100 day then a £700 week shows +£600 instead of £0 change per day.

After integration expect one target of 41, one £28,700 payroll calculation, no marketing cost, unrelated audience update preserved, and £0 change per day.

Confirmed as written in business/plan. Agent 3 returns `{ world, notes, controls }` with locks by venture ID, including deliberate holds, and adds `companySummary(world, player, company, { cashDeltaOf })` with nullable period fields. Agent 1 passes controls into growth and injects posted cash from Agent 4. Agent 2 honours each lock in both prediction and settlement, preserves unrelated updates and retains dated history. No extra postings or model requests. Agent 1 owns notices, catalogue and shared calls.
