# The empty galaxy, to be tried (the first part of 150)

**Since the one map (27 December): the galaxy's own map mode, its button and `?spaceTrial=galaxy` are gone.** See `next/one-map-b.md`.

Written 27 December 2026 by helper Four. It shows nothing of a save and writes nothing to one.

## How to open it

Start the game as always, then add `?spaceTrial=galaxy` to the address (with the slash before it: `/?spaceTrial=galaxy`) and open a game played as one person. It opens on the galaxy. Without that address nothing is different: there is no button and no setting.

- Drag it, turn the wheel, double-click; press a region for its card, and **Look closer** to go in.
- **Whole galaxy** and **The Sun** are the ways back. The map modes at the bottom right go to and from it, and he finds it where he left it.
- The line at the left, over the buttons, says how many frames a second it ran at while it moved. That is the figure to send back.

![The whole galaxy in the game, with the Advisor beside it](galaxy-trial.webp)

## What it is

- **The arms are where they were measured** (Reid and others, 2019), and the nebulae and the centre where star maps have them: every figure and its page is in [stars-checked.md](stars-checked.md). Nobody has measured the far side of the galaxy, so there the arms are the same curves carried on.
- **480 regions** of 4,500 light years, the Sun in the middle of its own. They are named by the arm they are on ("Perseus Arm 12"), or The Core, The Gap (between arms) and The Rim.
- **Stars**: 130,000 over the whole of it, and finer ones in as he comes closer. It is drawn only while something moves; standing still costs nothing.
- **It is a map mode**, beside Political, so the Advisor, the phone, Events and the skip all work next to it. Find me, Search and a link to a place on the Earth bring him back to the Earth.

## What was chosen, and is easy to change

- The drawing he saw had a switch at the bottom left (Earth, Planets, Near stars, Galaxy). Here it is one more button among the map modes at the bottom right, as [fits.md](fits.md) has it. The near stars (149) will need a place of their own.
- The centre is told as 27,000 light years: the last measurement is 26,996.
- "None of its 480 regions is yours yet" stands where the drawing has "61 of 480 regions yours".
- The shape is in `src/Game/Space/galaxy/shape.js` for now; 150 takes `REGIONS` from there into `src/runtime/space/age/galaxy.js`.
- There is no update notice: nobody meets it without the address. Its line belongs in `2026-12-space-age` when 150 opens it to him.

## Checked

- The near tests: 154 pass, six of them new (`src/Game/Space/galaxy/shape.test.js`).
- In a new game of Rise to Power 1.1, at 1920x1080 and 1366x768: it opens on the galaxy, the drag, the wheel, a region's card, the Advisor and Events beside it, to Political, Atlas, the Net and Space and back, Find me, and Search.
- Nothing more is sent to the AI: nothing of it is in any prompt.

## Weak, or not known

- **It has not run on a real graphics card.** Here the processor draws it, at 9 to 11 frames a second at full size. That says little about a PC: his figure decides whether 150 goes on as it is.
- Close up (4,000 light years across) it is quiet: dark, with stars. The near stars and his own regions will fill that.
