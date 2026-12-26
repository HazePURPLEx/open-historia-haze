# Three scene fixes: a seat, a kiss, and a quicker editor

**26 December 2026 · Claude E, with two workers · `claude/project-thread-fk59se`.** Built on `try/editor` `304e8bef9`. His yes to all three: 26 December, number 6 of his list.

## For the owner
- **Sitting** takes the nearest free seat, not the floor. Getting up again puts them in front of it.
- **The long kiss** with one of your heads: both mouths stay shut. It looks like the slow kiss, only longer.
- **The editor opens sooner.** It gets ready while you play, whenever you leave the mouse and keys alone for three seconds. It holds memory for as long as it waits (see below), so it is only done for somebody who uses the editor, and not on a phone or a weak computer.

![Sitting, before and now](sitting.jpg)

![The long kiss, before and now](long-kiss.jpg)

## What changed
- `page/seats.js` `takeSeat`: the nearest free seat; two are at least half a metre apart. A footstool counts as a metre further away than it is, and the edge of a desk only when there is nothing else. If two hold each other and one sits down, the other comes along. Plain, "Sitting on the floor" and the ready scenes are as they were.
- `move/ready.js`: nobody slides off the back of a chair any more, and they get up in front of a chair, not behind it.
- `move/face.js`, `move/play.js`: with one of his heads in the pair, `lipsStayShut`. Without one, 1,052 moments are the same to the last figure.
- `SceneMaker/js/main.js` `getReady`, `letGo`; `GameUI/makerReady.js`: the room, the people and most of what draws them are made on a canvas nobody sees, a piece at a time. Opening the editor takes them over, even half done. Given back when he leaves his game. After the editor shuts, it begins again 15 seconds later.

- `GameUI/makerReady.js` `sceneOpened` (Alpha's find): it isn't begun, nor gone on with, while a scene is on the screen, so that two rooms aren't being made at once. What was ready before the scene opened stays, as the editor is often opened from there.

## How much quicker
On four slow cores with no graphics card, so only good for comparing: until both are there and dressed, 4.8 s before, 2.1 s got ready. Of the 44 graphics programs that opening makes, 31 are made beforehand. The page looks the same either way, dot by dot.

## Tests
- All 201 near tests of the scene maker, the game's part of it and Escape pass; the notice's too.
- Not run: the full suite and the main build (Alpha's).
- AI requests: unchanged. Nothing here sends anything to the AI. Nothing in a save changes.

## Players see
The notice `2026-12-scenes-sit-and-kiss`.

## Open
- **Memory while it waits:** about 300 MB by the browser's own count of what the page holds, on this machine; not measured on his PC.
- While it gets ready there are a few stops of a quarter to three quarters of a second here (slow cores, no graphics card). They come only when nothing has been touched for three seconds. Not seen on a real graphics card.
- A hug on a café chair looks cramped. For her, the edge of a desk (only used when every seat is taken) wasn't looked at.
- The first opening ever, before he has used the editor, takes as long as it did.
