# Finance and ownership · Agent 4 handoff

**21 December 2026 · Claude (Opus 5.5), Agent 4 · branch `business/finance` · built on trunk `8719ea39` (checked live before branching) · see the branch head for the commit.** Plan: [README](README.md) on `business/plan`. Mock AI only, invented test data only. Not merged anywhere.

## For Agent 1, in short
- **One-off payments.** A single payment kept as `once` or `one-off` is now paid on signing and never again. On the base, £30,000 had paid £59,137.58 over two months.
- **Unclear schedules.** A new amount with no readable schedule is held as "how often not yet said" and is never signed or paid.
- **One decision per investor offer.** An investor's offer is decided once, by `resolveBusinessOffer`, for the Investors tab and for any deal linked to it by `offerId`.
- **Sale or issue, said by `into`.** A yes moves the money and the ownership together or not at all. `into: "him"` is a sale out of his stake. `into: "company"` is an issue that dilutes every holder (90/10 becomes 81/9 plus the new 10) for every new offer. An offer saved before this keeps its old result, as `corporation.test.js` pins it (see Open, 2).
- **Company cash over a window.** `companyCashDelta` reports it from posted lines, or `null` where the books can't show it all.
- **The shared week holds.** Its finance half gives £1,410 company cash, £300 his, £410 cash change, 90/10, and no open copy of the offer, refused from either screen.
- **Two things for you.**
  - The catalog needs the 25 strings listed below.
  - The skip and the Advisor still write `[DEAL] add` copies of investor offers with no id, so those copies are not linked (see Open, 1).

## 1 · Failures reproduced on `8719ea39` (synthetic fixture)
| # | Fixture | Base result | Expected | This branch |
|---|---|---|---|---|
| 1 | A deal for £30,000 `every: "once"` (also `"one-off"`), signed 1 Jan, settled to 1 Mar | stored as `every: "month"`; **paid £59,137.58** | £30,000 once | £30,000 on signing, £0 after (also on a retried window) |
| 2 | An investor offer and a deal copy of it (same party) | refusing on Investors leaves the deal "talking"; walking away on Deals leaves the offer "offered" | one answer closes both | closes both **when linked by `offerId`**. An unlinked copy is left alone; no linking by name |
| 3 | 90/10 (him, Pat), 10% offer taken into the company | him 81, **Pat 10, investor 9** | issue: 81 / 9 / 10 | 81 / 9 / 10 for every new offer (`basis: "company"`). An offer saved before this keeps 81 / 10 / 9, as `corporation.test.js` pins, and the preview says so |
| 3b | the same, money to him | him 81 (always a part of his part) | sale: 10% of his stake → 81; 10 points → 80 | 81 for an old offer (`basis` unset, as kept before); 80 for `basis: "company"` (every new offer) |
| 4 | Accept retried | £51,000, unchanged | unchanged | `alreadyResolved`, unchanged |
| 5 | Company books after 45 posts | 40 kept; no window total, and no sign that one is incomplete | a total, or null when unverifiable | `companyCashDelta` → total, or `null` |

Each row is a test in the files below (invented data).

## 2 · Interfaces: confirmed as proposed, with these details
**3. Finance → chat and panels.** `resolveBusinessOffer(world, { offerId, decision, date, player, leader, into })` in `src/runtime/businessOffers.js` returns `{ world, status, offerId, reason }`.
- **Statuses** are `accepted`, `refused`, `alreadyResolved` (reason: the offer's status), `needsTerms` and `blocked`. The last three return the same world object.
  - `needsTerms` reasons: `into` (no choice of where the money goes) and `noAccount` (an issue into a company with no account).
  - `blocked` reasons: `noSuchOffer`, `decision`, `expired`, `noCompany`, `noStake`, `noVenture` and `payment` (the money did not move by exactly the amount).
- **`into` is the operation.** `"him"` is a sale out of his own stake: he is paid, taxable, and only he and the buyer change. `"company"` is an issue of new shares: the company account is paid, not taxable, and every recorded holder is diluted by the same factor. A whole-venture sale ignores `into`, as before.
- **What the percent means.** `basis: "company"` means points of the whole company. New offers from `offersComing` carry it, since they were always priced on the whole company's worth. An old offer with no `basis` keeps exactly what it always did: a part of his part, out of his stake alone, both as a sale and into the company (`dilutes: false` in the preview). Nothing old is reinterpreted, and the preview says which applies.
- **Preview and result.** `offerPreview(world, offerId, { into })` is the same calculation the yes uses, so the Investors card shows the result before he chooses.
- **Linked deals.** A deal stores `offerId` and keeps its own deal id. Taken, a linked deal is signed with no money of its own, because it was paid once on the offer. Refused, it is declined. Any other deal with the same party is untouched.
  - **How a deal gets linked:** `linkDealToOffer(world, dealId, offerId)`, or a deal line carrying `offer: <exact open offer id>`. Never by a name.
  - **What chat cannot do:** a deal line saying `status: accepted` on a linked deal signs nothing (note: "decided on the investor's offer, not here").
  - **Walking away** from a linked deal, on the Deals tab or by a line, refuses the offer as well. The other side pulling out marks it `gone`.
- **Existing routes:**
  - The Investors tab's Take and Refuse call `resolveBusinessOffer`, so a blocked yes shows its reason.
  - The legacy `acceptOffer` and `refuseOffer` (and so `[INVESTOR] accept/refuse` lines) route through it too, so old callers keep working with the corrected maths.
  - **For you:** decide whether chat should call `resolveBusinessOffer` directly after your authority checks, or keep going through `applyInvestorOps`.

**4. Reports.** `companyCashDelta(world, company, from, to)` in `src/runtime/businessAccounts.js`.
- **What it counts:** posted lines dated in `(from, to]`, in pounds rounded to pennies. A company is found by name, its ending ignored ("Ltd", "Limited"), as `companyAccountOf` does.
- **It returns `null` for:**
  - an unknown company, or one without an account;
  - a backwards window;
  - any undated line;
  - books at the 40-line cap whose oldest kept line is after `from`, so lines may have been cut.
- **Two companions:**
  - `reconcileCompanyCash(before, after, company)` gives `{ opening, credits, debits, closing, lines, matches }`, where `matches` is `opening + credits − debits === closing`.
  - `personalCashDelta(world, from, to)` gives his ledger's bank change over the same window.

**2. Growth → accounts.** No change from me. Money still posts only through `withMoneyIn` and `withMoneyOut`. What a company cannot pay goes unpaid and is not posted (tested: £140 due, £100 held, £100 posted, and the books reconcile).

## 3 · What changed
| File | Change |
|---|---|
| `src/runtime/deals.js` | `isOnce` and `UNCLEAR`: `once`/`one-off` become a payment on signing. A new amount with no or unreadable `every` is held as `unclear`: `monthlyOf` is 0, it is never signed (`needsSchedule`), and it shows "(how often not yet said)". `offerId` is kept and linked by exact id. Linked deals can't be signed here, and walking away or "they pulled out" closes the offer too. |
| `src/runtime/investors.js` | Offers keep `basis` and `operation`, and new slice offers carry `basis: "company"`. `acceptOffer` (slice) routes through `resolveBusinessOffer`. `refuseOffer` declines linked deals and takes a date. |
| `src/runtime/businessOffers.js` (new) | `resolveBusinessOffer`, `offerPreview`, `ownershipOf`, `linkDealToOffer` and `linkedDeals`. |
| `src/runtime/businessAccounts.js` (new) | `companyCashDelta`, `reconcileCompanyCash` and `personalCashDelta`. |
| `src/Game/GameUI/investors.jsx` | The ownership-after preview under the choice of where the money goes. Take and Refuse go through the shared decision and show why nothing happened. |
| `src/Game/GameUI/deals.jsx` | A linked deal says to take it on Investors, and offers only Walk away (which refuses both). An unclear amount says "(how often not yet said)", with no Sign button. |

The money functions in `character.js` are unchanged.

## 4 · Tests
- **New:** `src/runtime/businessOffers.test.js` (10) and `src/runtime/businessAccounts.test.js` (6), plus 5 in `src/runtime/deals.test.js`. They cover:
  - issue 81/9/10 once, with the retry paying nothing;
  - an old offer into the company keeping 81/10/9;
  - a sale of 81 (part of his part) or 80 (points);
  - refusal from either screen, with an unrelated deal kept;
  - every route that leaves the world unchanged;
  - a chat line unable to sign a linked deal;
  - linking only by exact id;
  - new offers' `basis`;
  - the shared week from both screens, plus a reload;
  - the window's edges;
  - trimmed and undated books giving `null`;
  - an unpaid cost still reconciling;
  - a silent balance change not reconciling;
  - £30,000 once over two months, plus a retry;
  - a monthly contract running to its end;
  - unclear amounts, never signed or paid;
  - an old stored "month" kept as saved;
  - a refusal, with a second walk-away changing nothing.
- **The plan's list on this branch** (the 18 files that exist): 143 pass, 1 fails. The failure is `i18nCatalog`, for the 25 strings below.
- **`node --test src/Game/GameUI/*.test.js`:** 1,079 pass.
- **Full suite** (`npm test`'s command, on this branch's code at `10912bbb`): 13,788 tests, 13,760 pass, 25 fail. That is the 24 known failures by name (22 language packs, institution translations, the multiplayer projection test) plus `i18nCatalog`, for the strings in section 5. Before the change for old offers, `corporation.test.js` also failed; it passes now.
- **AI requests:**
  - **Mock 6.5 skips:** `scripts/demo/nativeEvents.sh` on `8719ea39` (`/tmp/business-base.jsonl`) and on this branch (`/tmp/business-finance.jsonl`) give 2 calls each, with identical payload hashes (`963cc5f3cc63`, `7b12e70f99a6`) and sizes.
  - **Where the prompt text can differ:** the deal text the Advisor reads changes only for an offer whose schedule is `once`, which now reads "£30,000 on signing" instead of "£30,000 a month", or `unclear`. Same state, same prompt otherwise. No instruction text was added.
  - **Not verified:** the 6.6 business chat, skip, background-check and summary paths were not captured with the mock.

## 5 · Interface strings for the catalog (Agent 1)
From the catalog test, exactly:
- **The three `{{name}}` variants of the "At that price" line** (the "You'd go from…" part moved into the preview).
- **Deals tab:** "(how often not yet said)", "This is their offer on your Investors tab. Take it there; walking away here refuses it on both.", and "How often this money is paid hasn't been said. Edit it, or ask, before you sign."
- **Investors tab:**
  - "New shares: everyone who owns {{name}} now owns a little less of it."
  - "You sell part of your own shares: nobody else's change."
  - "{{fmt}} to you, taxed."
  - "{{fmt}} into {{name}}'s account."
  - the nine reasons: "That offer is no longer there.", "That offer has run out.", "Choose where the money goes first.", "That company has no account of its own to take the money. Take it yourself instead.", "That company is no longer yours to sell a part of.", "You hold none of it to sell.", "That's no longer yours to sell.", "The money could not be paid in, so nothing changed.", "Nothing was decided."
- **Deal history lines:** "He refused the offer", "He refused {{who}}'s offer", "Sold to {{who}} for {{money}}", "Settled through {{who}}'s offer: {{text}}".

**Suggested update wording, for your combined notice:**
- "An investor's offer is answered once, wherever you see it."
- "Before you say yes, it shows who will own what."
- "A one-off payment is paid once."
- "Money with no schedule waits until you say how often."

## 6 · Players see
Synthetic screenshots:
- **Investors, issue:** [desktop](finance/investors-issue-desktop.png), [phone](finance/investors-issue-phone.png).
- **Investors, sale:** [desktop](finance/investors-sale-desktop.png), [phone](finance/investors-sale-phone.png).
- **Deals:** a linked copy and an unclear amount, [desktop](finance/deals-desktop.png), [phone](finance/deals-phone.png).

These were rendered with the screens' own code and stubbed world state, outside the app.

## Open
1. **Copies with no id.** The skip and the Advisor still open deal copies of investor offers (`[DEAL] add | with: <the investor>`), and the deal and investor blocks show no offer ids. Such copies stay unlinked: two screens, two answers, as on the base. Options:
   - (a) the Deals tab shows open investor offers directly, rather than copies;
   - (b) the skip's deal grammar never opens a deal for an investor it lists;
   - (c) show offer ids in those blocks, which costs prompt tokens.
   **Agent 1 to decide**, since it touches prompts and shared paths.
2. **Old offers.** An old offer (no `basis`) keeps its documented result. Sold to him, it gives 9 points of his 90. Taken into the company, his stake still falls to 81 while the other holders keep theirs and the investor gets 9. That is the half-sale, half-issue the plan names, and `corporation.test.js` ("a slice he takes keeps the share of the whole it gave them") pins it. Both are preserved, not reinterpreted. **For the owner, through Agent 1:** whether old open offers should become true issues, which would mean changing that test.
3. **Agent 2: income counted once.** Deal payments post through `withDealsPaid` as before. A deal linked to an offer carries no `pay` once taken, so it is never paid twice.
4. **A related fix on its own branch.** The owner's 6.6 save showed two more deal problems, fixed on the separate `fix/advisor-filed-records`: lines read after the one that signs, and no deal pay for a salaried director. Its `deals.js` changes will need merging with this branch. They touch different functions: `applyDealOps` ordering and `withDealsPaid`.
5. **Not done here:**
   - no browser run in the real app;
   - no 6.6 mock capture;
   - not tested against other agents' branches;
   - no `npm run build`.
