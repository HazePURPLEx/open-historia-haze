# Advisor repair candidate

Only on fix-advisor-integration. Base 50ba725f712ba587d9836ed4698e78d87cc747ab. The combined commit 68716b18efa072e4abaf3ef4a7b25464c8ed1a54 includes [actions](advisor-actions.md) at bf0e7e34732418eafa6c09a7314b5b52285e2d3e and [filing](advisor-filing.md) at c97af12ca46fc4784eba5d76b5086fa8bb78c2ec. Commit 09049f1a8d61495c41f094dcb32b5a24d3a142e4 adds the Advisor panel wiring, advisorSetup, AdvisorRecovery, route and startup tests, notice and English catalog. This follow-up fixes acknowledgement of a completed opening after transcript loss.

## Play on a disposable save

1. Switch to the candidate, rebuild and restart the local server. Submit the London form in Roboticist 5.4.1 or 6.0. Check for five documents, phone and laptop, four worn items and £3,000 total including £60 cash. The game supplies these before the first reply. The provider can personalise clothing names.
2. Ask “What would an £80 navy winter coat cost me?” Expect no charge. Say “I buy a navy winter coat for £80 and put it on. I pick up my passport and put it in my bag.” Check £2,920 total, one new worn coat and one carried passport. Reload and use Undo to restore £3,000 and the original outfit.
3. On an older affected save open Recover starting belongings in the chief Advisor. Select only missing starting items. The one-time repair leaves sold items unchecked and preserves the outfit. Undo via Changes.

## Verification and remaining release work

349 combined tests passed before the follow-up. A separate panel test reproduced the false failure when the world saved but the opening transcript was lost. It passed after the fix, including a purchase retry and undo. Chromium checked the notice, form, interruption, reload and selective recovery in isolation. Mock responses only. The full desktop server playthrough and complete asset build still need verification before promotion. Delayed wear is a planner entry, driver recruitment creates a follow-up, and contextual vehicle purchases require a quote. Unsupported conditions may stay pending.

To roll back, switch back to the previous branch, rebuild, restart and reopen the untouched pre-test save. Neither scenario archive changed.
