# Evening looks: how the pictures of an evening look

**2026-12-30 · Claude · `worlds/better-scenes`.** Built on `try/editor` 96892e6f0 and on `worlds/evening-smoother` (pull request 323), which has to be joined first or with this.

## For the owner
The pictures of "Spend the evening" look like people in a room instead of figures on a stage. They stand half turned to you, talk and shift their weight; hands lie in a lap, on a knee or on the other's back; lamps light the room and what is behind everybody is a little out of focus. The camera is nearer, follows whoever gets up and cuts nobody's head off. Friends who are there too take a free seat instead of standing in front of the two of you.

## What changed
- `SceneMaker/js/stage/shot.js` (new): where a scene is seen from. Tries eleven sides, keeps heads, hands and a sitter's knees in the picture, prefers faces, and avoids heads and furniture in the way.
- `SceneMaker/js/stage/stage.js`: `compose` uses it; while a composed picture is shown the lamps are brighter, the walls darker and the far room softer (`close.js`, as it was for faces seen close). The Editor's and scene maker's own cameras go through `fit` and `lookAt` and look as before.
- `SceneMaker/js/player.js`: composes instead of fitting, every 0.3 s while people move; chooses the side in the first 2.6 s and then keeps to it. With Reduce motion only once.
- `SceneMaker/js/page/others.js`: whoever joins two who sit takes the nearest free seat within 3.2 m, knees together; those who stand keep clear of the front of the room.
- `Game/GameUI/evening/eveningMoves.js`: three ways to stand and talk, resting hands, a skirt or dress sits with both feet on the floor, a hug's hands on the back.

## Players see
Notice `2027-01-an-evening-looks-like-one`. Before and after pictures are in the thread of this work, not in the repository.

## Open
- Not seen on a real graphics card or in the Windows program: pictures were drawn without one. The far room is drawn a second time in these pictures; at the lowest quality step it is not.
- Faces still look stern in talk; the expressions belong to another piece of work.
- Skin shows in thin lines through a shirt's sleeve where the arm is raised in a hug. It did before; not mended here.
