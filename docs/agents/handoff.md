# The handoff report

Every agent ends a piece of work with this report, saved as `docs/integration/<topic>/<what>.md` on its branch, and told to the owner in a few plain lines. The next agent, the integrator or the owner must be able to pick the work up from it alone.

Write it for a person, not a machine: plain words, short sentences, no file paths where a sentence will do. Put code names in the sections for agents, not in what the owner reads.

## Template

```markdown
# <Topic>: <what this piece of work is>

**Date · agent · branch · commit.** Built on trunk `<commit>` (check it with `git ls-remote origin fix-advisor-integration`).

## For the owner
Two to five plain sentences: what a player can now do or see, and anything waiting on him.

## What changed
- One line a change, with the file or module it lives in.

## Tests
- The commands run, and their results.
- Against the baseline: the full suite's 23 known failures, and any other failure named and explained.
- AI requests: unchanged (how it was shown), or what grew and why the owner agreed.

## Players see
The update notice's id, and screenshots for anything that looks different. Or "Nothing yet: behind a setting" / "No visual change."

## Open
- What is not done, what is not checked, and the questions only the owner can answer.
```

## Rules for a report

- **Never claim what you did not run.** "Not checked" is fine; a guessed result is not.
- **Name every failure** outside the known 24.
- **Say where your work meets another agent's,** and what you assumed about their side.
- **Reviewing another agent's work:** give each finding a severity (P0 blocks a merge, P1 before anyone plays it, P2 and P3 can wait), where it is, what goes wrong, and the fix.
