# Flying up to a world: what it cost, and what was mended

**30 December 2026 · branch `worlds/approach-speed`.** Asked for: the slowdowns near planets and at high speed, found on Venus.
No graphics card was at hand. The times are those of drawing in software, at 640 × 360, in two versions of the game at the same place: good for "how much less work", not for pictures a second.

## One picture, before and now (ms)
| Height | Venus | Mars | The Moon |
|---|---|---|---|
| Out in space (100 km and more) | the same | the same | the same |
| 25 km | 1356 → 577 (−57 %) | −45 % | −46 % |
| 6 km | 1681 → 1440 (−14 %) | −21 % | −34 % |
| 1.5 km | 1432 → 1390 (−3 %) | −29 % | −27 % |
| 0.2 km | 1604 → 903 (−44 %) | −62 % | −55 % |

Out in space the shader asks for less noise on each point (Mars and the Moon 25 to 39 % less, Venus 10 to 20 % less from afar), but the measured time did not change.
The longest stop of the noise picture, while the ground is being made: about 90 ms → 27 ms.

## What cost the time, and the mends
- **The world was worked out behind the ground.** On the way down there are two pictures: the world as seen from space, and the ground laid over it. The first was worked out for every point, also where the ground hides it. Now the ground is made first, and `fly/planet.js` stops at once where it hides all (`COVERED`; `over` comes by way of `land/scene.js` and `fly/scene.js`).
- **Details too small to see.** `grain` in `fly/planet.js` leaves out what is finer than a point of the picture, craters that can't reach a point, grass where none grows, and the lean of the ground where the Sun is down.
- **Rock layers on level ground.** `walk/groundLook.js` read its pictures for beds and gullies everywhere. Now only where there is bare rock.
- **The picture never got lighter while the ground was being made.** The game lowers its sharpness by itself where the computer can't keep up, but that stood still for as long as a ground was in the making, which on Venus is most of the way down. Now only the time spent on the making is left out (`making` in `land/inGame.js`).
- **The noise picture in one go** (`walk/stuff.js`) is made in steps.

## Rules for whoever adds to it
- Pictures read inside an `if` need `textureGrad`, with the slopes taken outside it: Windows' compiler flattens the `if` otherwise.
- In software `discard` saves nothing: end the shader with `return`.
- What the ground draws must keep its alpha at 1 where it hides the world, or the world behind is worked out again.

## Checked
- Pictures of old and new side by side at every height, on all three worlds: the same to the eye. Small differences on steep rock only.
- Played in the built game, together with PR 359: from 760 km over Venus down to 500 m, no fault in the log. (That build still made the lava's drawing programs here; PR 366 does that now, for all of it, so it was taken out of this branch.)
- Joined on trial with PR 359 and PR 366: no drawing program is made in the middle of a picture on the way down to Venus.
- Not checked: a real graphics card, Windows, a phone, the full test suite.

## Left
- 1.5 km over craters on Venus is hardly faster: there most of the picture is ground, and all of it is seen.
