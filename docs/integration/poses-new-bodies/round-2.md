# Scenes and the scene maker: round 2

**27 December 2026 · worker under Claude E · branch `claude/project-thread-p9ldpx`.** Joined with `try/editor` `338441d51` and with `claude/project-thread-fk59se`.

## For the owner
The scene maker was used as a player would in the built game: a new scene, poses, joining, undo, save, open again, faces and clothes, on a big window, a laptop and a phone. Most of it works well. What was wrong and is mended is below.

## What changed
- **Hug:** her elbow is at her shoulder, no longer beside her head. Her hand lies lower and further round on his neck. (`move/starts.js`, `move/made.js`: scenes made from now on; one already saved keeps its own hand.)
- **A knee up on the sofa:** the knee stays on the seat and doesn't sink into it. When both do it, the second one sits a little further off. (`move/ready.js`)
- **Kneeling down from the sofa:** in front of it; the lower legs were inside it. (`move/ready.js`)
- **Saved scenes open from the People page,** under "Yours so far" (B-557). (`people/ScenesPage.jsx`, `sceneStage.jsx`)
- **A night that stopped at a kiss** ends on the two of them in the living room, not on an empty bed (B-557). (`runtime/smallScenes.js`, `night/Ending.jsx`)
- **On a phone** the scene's name has its own place; one letter and a half of it showed. The three buttons with only a picture have their names for a screen reader. (`SceneMaker/style.css`)
- **B-556** (his head cut off in the kiss picture) is in `report.md`: it came after the round 1 commit that was checked.

![Before above, now below](round-2.webp)
![The scene maker: before on the left, now on the right](editor.webp)

## Tests
- Move, small scenes, night, page, gradients and strings: 163 of 163 pass, after joining.
- How smooth the scenes are, four couples: as in round 1 (hand 23 mm at most, elbow 25).
- Seen in the built game: opening a saved scene, kneeling, the phone. The full suite was not run.
- AI requests: unchanged, nothing here is sent.

## Players see
Lines for the notice (not in `notes.js`):
- Scenes you saved can be opened from People, Make a scene.
- Hugs, sitting with a knee up on the sofa and kneeling down in front of it look right.
- A night that ends at a kiss ends on the two of you, not on an empty bed.

No new strings.

## Open
- **The end of a night at a kiss was not seen in the game,** only tested in code.
- **B-557, a typed place without a room of its own (a boathouse) is drawn as the city flat.** Choosing a room from what he typed would be word matching, so it is left. For the owner to say: let him pick the picture's room himself, or leave it.
- **A kiss with a wide-brimmed hat:** the brim goes into the other one's forehead. Mending it well means the hat tips back, which is the hats' side.
- **Laced fingers with a tall man and a short woman:** her elbow still sticks out. Holding the hands lower was tried and changed nothing.
- **In shorts with a knee up on the sofa** the cloth of the shorts tears at the fold (clothes). His shin through the front of the cushion was looked for in "Sitting" with two couples and not seen there; which pose was it?
- Arm in arm for a tall man, and B-330 (a leg through a leg) are still to do.
