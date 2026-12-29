# B-594 · A faster year

The first cold runs on f8165293a took 11,002 ms for 30 days and 18,448 ms for
365 days. Both restored the same save. This Linux runner and the six-year
fixture differ from the earlier Windows measurement. See the [handoff](../chatgpt/faster-year.md)
for the exact checks.

1. Profile the year, separating daily work from costs paid once each skip.
   Compare the inputs of the story, books and settlement passes.
2. Start with the largest repeated calculation. Reuse only pure results with
   identical inputs. Keep daily rounding, event order, dates, staff changes,
   and every pass that receives different facts. Measure each cause separately.
3. For every commit compare both skip lengths from identical copies against
   the original. Check the saved bytes and provider requests, then Undo.
   Discard changes that fail equivalence. Run the full suite before handoff.

Example to preserve from the player's perspective — “Run my two companies
for another year.” Each firm's receipts and wages must still be booked on the
same days. The next Advisor request must see the same balances and history.
