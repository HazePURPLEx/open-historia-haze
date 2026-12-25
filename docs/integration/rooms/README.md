# The rooms (job 5), by Claude E, 25 December 2026

Branch `maker/r2-rooms`, on `try/editor` `14cfdf14`. [Now](rooms.jpg), [before](before.jpg), [in the page](in-the-page.jpg).

**He sees.** Two more places to choose under Place: a **café** (a counter with a coffee machine and cakes, a bench, tables and chairs, a menu, hanging lamps, a tiled floor) and an **office** (two desks with screens, chairs that turn, a whiteboard, a cabinet, blinds). Everything on the floor can be moved or put away, like before, and sat on where one would sit. In the living room and the bedroom: real prints where there were blank colours, a door and pictures on the wall that was bare, a built-in wardrobe in the bedroom, the sofa, the armchair and the footstool made again, the bookcase and the bedside lamps too.

**What was wrong, worst first:** the wall behind the camera had nothing on it; the pictures were plain colours; the footstool was a lump; the sofa's cushions were crumpled; the vase and the lamps had corners. The bed, the rugs, the coffee table, the plant and the standing lamp are as they were.

**How.** `tools/scene-maker-rooms`: `pieces.py` is the furniture, `art.py` draws the prints, the menu and the screens (all our own), `bake.py` works out the light and writes `rooms.bin`. `bake.py sofa` makes one piece again in seconds; the light of the two new rooms takes about ten minutes. What is fixed to a wall takes its light from the wall behind it. `see.mjs` takes pictures.

**Old scenes** open as they were: every piece keeps its name, its place, its seats and how high they are.

**What it costs.** `rooms.bin` is 2.3 MB to load, from 1.7. Triangles in the living room: about 76,000, from 46,000; the café 88,000; the office 60,000. Not timed on a real graphics card (job 22).

**Light.** The light on people is not touched. The office has a little more light from all round (`fill` in `places.js`).

**Still weak.**
- The first moment in a new room is dark, until its light has loaded (it was so in the bedroom before).
- From just inside a wall, what stands beside the camera can be seen cut open, as before.
- It is always night, and the window is the same city from the café.
- Hands rest on laps, not on the café tables.

**New words:** Café, Office, Counter, Bench, Café table, Chair, Hanging lamp, Desk, Office chair, Cabinet, At the counter, Behind the counter, Left end of the bench, Middle of the bench, Right end of the bench, Edge of the desk, At the whiteboard.

**For the notice:** *Two new places for your scenes: a café and an office. The living room and the bedroom have new furniture, doors and pictures.*

## Round 2, 25 December, 17:30

Whoever sat on the sofa was left sitting on the floor when the place was changed to the café or the office. Now they keep a seat (`page/seats.js`): two go to the sofa, the bench or the end of the bed, one to a chair, turned to each other as they were. It is one change, so one press of Undo takes it back. In **Plain** nothing stands to sit on, so there they are left as they were.
The café's bench is under the window now, facing him, with a table on either side; the office has a sofa in place of a third office chair. Feet go under a desk and a café table, and no longer up on them.

## A seat in Plain (job 37, Claude E, 25 December 2026)

Plain has nothing to sit on. Now a seat, as plain as the place, comes out for whoever sits down there or was sitting when the place was changed: a block for one, a long one for two side by side. It comes out behind them, so the floor in front stays free for getting up, and it goes when nobody sits on it in any pose of the scene. One he has moved himself is his and stays. In the Place list only while it is out.

- `page/seats.js`: `sitDown`, `tidySeats`, and Plain in `reseat`; `block` and `cube` in `stage/places.js` and `tools/scene-maker-rooms/pieces.py`.
- After a change of place the picture looks at the people again (B-310). A ready scene's own picture is dropped then, as it is of the place it was made in.
- Not changed: scenes already kept in Plain open as they were, on the floor. Between poses the seat stays where it is while one of them sits on it in another pose.

![Sitting down in Plain, and getting up to hug](seat-in-plain.jpg)
