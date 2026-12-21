# Advisor records lost to a "Filed:" label: review of the 6.6 save, and the fix

**21 December 2026 · Claude (Opus 5.5), asked by the owner · branch `fix/advisor-filed-records` · on trunk `8719ea39`.**

## For the owner
In your 6.6 game the Advisor (GLM 5.3 Flash) put "Filed: " in front of every record line it wrote. The game only reads a record line that starts with its tag, so none of those lines was saved by the reply. Sometimes the background check for missed records caught them. In 8 replies nothing was saved, the Natalie Massenet contract among them. The game now reads a known tag after a one-word label. A deal's terms now go in before the line in the same reply that signs it. No deal pays someone already on your company's payroll. Your save was not changed.

## What the save showed (`zandar-zandarian-fate-london-roboticist-6-6-game1`, 11 March 2016)
- **Lost records.** 18 Advisor replies carry "Filed: [TAG] …" lines. None was filed by the reply itself: no record change has the reply's own id. The background check rescued 10. Eight saved nothing, among them:
  - the refund-policy release (22 February);
  - the press line from the Olympia talk;
  - the 10% equity and board-seat terms (29 February);
  - the final contract (4 March): the salary, equity, board seat, control and council terms, and her circle card as CEO.
- **Lost terms.** Even without the label, the contract reply began with `[DEAL] update | status: accepted`. That signed the deal first, and its own terms were then dropped from a deal no longer open (`applyDealOps` read the lines in order).
- **Wrong kind of record for the salary.** The contract also gave the salary as `[DEAL] offer … from: him | amount: 300000 | every: year | per: CEO salary`, with nothing saying who pays. Filed, a signed deal pays that every skip as money to him. Meanwhile the company's payroll already pays her £300,000 as CEO (Zandarian AI Ltd's directors). Employment deals are meant to carry no money (`advisorEmployment.js agreement`).
- **Checked and fine:**
  - The company side is right: Natalie is CEO on the payroll at £300,000, his stake is 90%, and the company account holds £682,956.
  - His cash of £35 is his own pocket.
  - The three deals marked "walked away" on 11 March were his own clicks in the Deals tab.
- **Cosmetic, not changed.** 4 of 69 scene headers read "[2016-2016-…". That is the model's own header style; nothing reads it.

## The fix
| Where | Change |
|---|---|
| `src/Game/AI/householdFiling.js` | `unlabelRecordLines`: a one-word label (optionally bold or quoted) in front of one of the record tags `hasRecordLines` knows is taken off, outside ``` fences only. It goes by the tag alone, not by the label's words. Applied in `fileHouseholdReply`, so every caller gets it. |
| `src/Game/AI/main.jsx` | The Advisor's answer goes through `unlabelRecordLines` as it arrives, so the step parser (`collectAdvisorReply`), the stray-line filing, the missed-records check and the shown reply all see plain record lines. |
| `src/runtime/deals.js` | `applyDealOps`: lines that sign, refuse or end a deal come after the same reply's other lines, which otherwise keep their order. `withDealsPaid` and `dealsWorth`: a signed deal with someone who is a salaried director of one of his companies (exact name) is not paid or counted by the deal. The payroll pays them. |
| `notes.js`, `catalog-en.json` | Update notice `2026-12-advisor-records-kept` (minor, three lines). Screenshots: [desktop](advisor-filed-records/records-desktop.png), [phone](advisor-filed-records/records-phone.png). |

Replayed on the save, against the deal as it stood before he signed, all nine lines of the 4 March reply now file:
- the deal is signed with the Equity, Board, Control and council terms;
- Natalie is added to the contacts and her circle card is updated;
- the record lines are removed from the shown reply;
- a week of deal payments pays her nothing, because she is on the payroll.

## Tests
- New: `src/Game/AI/householdFilingLabels.test.js` (3) and two in `src/runtime/deals.test.js`. Together with advisorActions, householdFilingProposals, i18nCatalog, updateNotices and noGradients: all pass.
- Full suite: in the push message.
- AI requests: unchanged. No prompt text was added or removed, and nothing here calls a model.

## Open
- **Salaries by the wrong route.** The model can still give a salary as a deal's money. For anyone not on his payroll, such a line still pays by the deal, and in the direction it states: without "he pays: yes", money to him. Only the owner can decide whether the Advisor should be told to hire through the employment terms (Employer, Role, Annual salary) rather than a `[DEAL] offer`.
- **Not tried with a real model.** This hasn't been run with GLM or DeepSeek, or in a browser with the save.
- **Records still missing in the save, which the owner can redo in-game:**
  - Natalie's circle card still reads "Applicant…", stage "talking";
  - her deal card's Equity and Board terms;
  - Z-ed's 22 February refund-policy release;
  - the note on the Akeroyd ban.
