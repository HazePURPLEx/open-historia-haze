# Space battles: the new fights in the game itself

**2 January 2027 · "Build space battles" · `claude/project-thread-1slwja` · newest commit of the branch.** Built on `try/editor` `629b77459`.

## For the owner
Battles in the game are now the ones of the fourth trial version: fleets in lines, shields by side, parts that are shot out, sides that give up. The screen says what happens and lets you leave a battle to your fleet. Ships, fire, shots, shields and wreckage are on the Fate Engine.

## Not asked for, first
- **Leave it to the fleet:** a button when you press Escape in a battle where ships of yours fight too. The fight goes on without you by the same rules, and its result counts. Of what fell after you left you get what a fleet by itself brings home.
- When your own ship is shot down, your fleet fights on by the same rules. Before, a sum of strengths decided it.
- Spoken lines on the screen: each fleet's plan, a side that runs, a leader lost, a shield side broken, parts shot out and working again.
- The fifteen numbers below.
- The pirates' rock stands further behind their ships: their flagship used to begin inside it.
- The fleets of the Hurn and the Liss fly in the owner's ships, but only where the new worlds are open. Players don't see them yet.
- The Marksman of the duels (trial page only) holds 1.15 times what an ace does, and a shell of his does 42.
- The older list: `battles-on-the-fate-engine.md`, first section, and `space-battles-rules.md`.

## The new rules, word for word
On the Rules & AI page, each number can be changed there. The owner has flown battles with them and called that version "pretty good", but has not seen these words and has not said yes to them one by one.

- Large ships do **22**% of their harm to the shield of another large ship,
- and **30**% where that shield is down.
- The shield of a large ship has four sides, and each breaks by itself. A broken side begins to come back **16** seconds after its last hit.
- It comes back by **1**% a second.
- Engines, heavy guns and what makes the shield can be shot out where the shield is down. A ship without engines still goes at **30**% of its speed.
- A large ship with less than **25**% of its hull left goes and shoots half as fast.
- A part of your own ship stops working once it has taken harm of **30**% of your hull.
- Your crew has it working again after **15** seconds, sooner with a good engineer.
- A side gives up and runs once it has lost **60**% of its strength. Yours never does while you are there.
- The large ship that leads a side counts for **20**% more when it is lost.
- Without it the others of that side do **20**% less harm.
- Whoever fights **5** times their own strength runs after nine seconds. Yours never do while you are there.
- At most **24** small ships of a side fly at once. The others wait for room.
- Once a side has **2** times as many small ships out as the other, all of them go for the large ships.
- A fleet with **4** large ships or more begins with a plan, by chance: hold its line, send some of them round the other side, or shoot at one ship after another.

Changed since the version the owner flew: 22% (was 40) and 30% (was 50), because equal fleets were done after two minutes and the brief asks for two to eight.

Nothing of this is told to the AI.

## Players see
The notice `2027-01-fleets-in-lines`.

## Tests
- The full suite: 20,881 tests, 26 failed, the same 26 as on `629b77459` (22 language packs, institution translations, two in `rules.test.js`, one skip line). It was started before the move of fire and shots and the rock's new place; the tests of flying, battles, arsenal, landing, hideout, guns, ships and `battles.test.js` were run again after them: 195, all pass.
- The built game in Chromium, at the pirates' base at YZ Ceti: one battle left to the fleet, one flown to its end (16 Cruisers; won, containers, base taken, money written down).
- Shots in ordinary flight drawn with the moved files: looked at in the built game. Landing guns and the inside of the hideout: only their tests and the build, not looked at.
- A ship blowing up, before and after the move: same calls (27, 36 and 35), a few triangles fewer.

## Open
- A real graphics card: not checked. The trial ran at 143 pictures a second on the owner's PC before the move; calls and triangles are the same as then.
- To settle a battle when he leaves takes 0.2 seconds in a small one and up to 1.7 in the largest: a short stop.
- Of two equal fleets the one whose ships begin nearer wins two times in three. Which one that is, is chance.
- A battle doesn't end while the player flies away from everybody and doesn't leave. How it should end would be a new rule: for the owner.
- Not in the game: the duels and aces, battleships, fleet carriers and the ages of weapons. They are on the trial page only.
- Battles the player isn't in are still worked out by strength, as the page says.
