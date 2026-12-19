# Advisor execution handover

Branch `rework-advisor-execution`, based on `cb6e0ae265062fa0ba4e2ede791fcabf39894816`. Integrate separately from event generation. No new dependencies or scenario changes.

## Checkpoint 1

Use single-player chief Advisor chat. Try the following with £20m of personal funds and Sophie available.

> Jax, establish a robotics business, invest £20 million, appoint the best available CEO and have Sophie organise a public launch next month.

Check the business account and personal statement, director list, planner and Advisor receipt. Establishment registers a company with the existing setup period. An appointment needs an eligible signed agreement or a Ventures candidate. A tie needs a name. With no candidate, explicitly ask to recruit an excellent CEO for the named company. A launch books a social event. It does not commission a factory, invent attendance or collect donations.

Ask “What's that company's balance?” using “Show that company's balance” if needed. Try “move the previous project to Friday afternoon” and “cancel the previous project”. Use Changes to undo the latest message. “Retry” runs pending steps of the latest partial receipt in the same turn.

The automated demonstration in src/runtime/advisorExecution.test.js includes a signed agreement. Run `node --test src/runtime/{advisor*,commitments,roboticistIntegration,recordChanges,companyDesk}.test.js` from a Bash shell with dependencies installed. Checkpoint 1 passed 107 tests locally. No model calls.

Next checks cover the actual 5.4.1 archive with unavailable contacts, recurring conditions, custom AI pacing and saved references.
