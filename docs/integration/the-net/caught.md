# The Net: being caught (N7, job 137)

**26 December 2026 · thread "Build breaking into countries" · `claude/project-thread-gd8lma`.** Built on N3 with `try/editor` `fbebf86c8` and N4's `net/servers` `85f3f1d86`.

## For the owner
When a country's Notice reaches 100 it has caught you. A skip, however long, stops on that day. The end of its events tells you who caught you, what they will take back and on which day, and the same warning stands on the Net's first card and on that country's own card. There you choose: hold it with 10 servers, go quiet, or let it go.

If you do nothing, the card says beforehand what that comes to. With 10 servers spare your AI holds it for you on the day. Without them you lose that one system.

![The design; the country's card; the first card; the end of a skip's events](caught-design-and-game.webp)

## What changed
- `runtime/net/program.js`: `netStop(world, { from, to })`, the day the first country not after him yet catches him and which. `settleNet(..., { unseen: true })`, as a skip settles it: one that catches him in that very skip takes nothing back in it, and where its day would have been in it, he has the 14 days from the skip's end.
- `runtime/votes.js`: `dayThatStops`, the earlier of the vote that stops a skip and that day. `daysToVote` and the time panel's dates go by it. The skip's own text goes by `voteThatStops`, as before.
- `runtime/net/told.js` (pure): what a skip did to him on the Net, a part of "What changed for you" (`whatChanged.js`), three lines at most. Its title goes to the Net.
- `Game/Net/Caught.jsx`: the warning on a country's card with its three answers (`withAnswer`), and the line on the first card. `countrySaid.js`: `caughtSaid`.

## Chosen where the plan is silent
- **The dates in the time panel** show where a skip will stop, as they do for a vote. The panel doesn't say why.
- **Caught by something nobody could foresee** (a country's intelligence service raised in the skip's own events): the skip can't stop for it, so nothing goes until he has seen the warning and had his 14 days.
- **A break-in on its way** is what they go for where he holds nothing there yet: "It will stop your break-in on its News on 29 July."
- **"Go quiet" and "Let it go" stay** once servers are holding them off.
- **Only where a skip stops for a vote** does it stop for this: a game of one, played as a person. Anywhere else the 14 days from the skip's end still hold.

## Tests
- New: `runtime/net/told.test.js`, 7. One plays two years on a weak network, 0, 9 and 30 servers spare, 1, 7, 30, 90 and 365 days at a time: every system lost or held had had its warning and its day shown before. Another: a skip cut there and carried on comes to the same as an uncut one.
- The full suite: 23 failures, the known ones.
- In the built game, on a pretend AI, from 6 January 2016: "1 year" stopped on 7 March, Egypt's day. A month on, "JAX is holding Egypt off with 10 servers." With 4 servers spare: "Egypt took back its Banks on 21 March." All three answers pressed, and Undo after each.
- **The AI is sent nothing about the Net.** The three requests of that stopped skip are the same, letter for letter, as those of a 61-day skip in the same game with nothing on the Net.

## Players see
The warnings, the three answers, and skips that stop. **No update notice yet:** the plan keeps it for N9.

## Open
- Siphons have no button until N6, so they were put in the record by hand for the play-through.
- Three siphons on a weak network raise Notice faster than it falls. While they run, a country that is being held off never loses him, and 10 servers stay busy. That is how N1's sums have it.
- Not checked: a phone, a machine with a graphics card.
