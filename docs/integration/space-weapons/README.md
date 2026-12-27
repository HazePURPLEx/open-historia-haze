# Superweapons in space: the plan

27 December 2026, thread "Create space superweapons". **Nothing is in the game.** The owner asked for a planet destroyer whose work is seen, a moon ship that houses people, and several dozen more from science fiction ideas. The list, the rules proposed and the open questions are on the page he was given; he says yes to them before anything is built.

- `look/` holds the trial looks: `knell.js` (the weapon), `breaking.js` (a world that comes apart, driven by one number, `part`), `moonship.js`, and `stage.html`, which draws one picture of them when `draw(seconds)` is called (`?what=break` or `?what=moon`). It is a test page and stays out of the game. Serve the repo's root and open it.
- All three are made with `works/real/kit.js`, so this branch has the new looks of the great works (`claude/project-thread-jgl6m7`) merged in.
- The field a world leaves behind has to be the one made in "Make space look less bland", not a second kind.
- Not measured: how fast they are on a graphics card or in Firefox. The broken world is over 1.3 million triangles, about 840,000 of them the small stones; that is the first thing to bring down.

## The bell is out (27 December, 22:41)

The owner does not want a bell shape for the planet destroyer. `look/knell.js` and the film that uses it are only kept until the film is made again. Two shapes stand in its place, for the owner to pick from, in `look/destroyers.js`: a claw of three blades that closes round the planet (`stage.html?what=claw`) and a ring with nine spears that slide into it (`stage.html?what=spears`). Neither is in the game, and the plan page still shows the bell.
