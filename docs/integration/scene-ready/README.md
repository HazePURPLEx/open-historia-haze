# The intimacy screen, ready for his own moves

*"The intamacy system create it, keep 90% of the features but try to lmake it ready to link to our animaator" (HazePURPLEx, 24 December).
On `feature/scene-ready`, for him to look at. The maker stays out of his game until he says so, so this is not in the trunk.*

![His dance, played while the story is told](dance.jpg)

## What it does

- **A picture of the two of them** at the top of a scene, once he has made a move. They stand together in the room; a move he plays is shown there.
- **His own moves** are gold buttons, by the name he gave them. Typing the words he gave a move plays it too ("dance with her."). They must be those
  words, not part of a sentence. The screen's own words ("Stop", "Slow down") come first.
- **The story is told what it is:** his line for the move, in place of what he would have typed. One request, as any move was.
- **Make a move of your own** opens the scene maker over the game. What he makes is kept by the game's server beside his games (`makerStore.js`).
- **Somebody made in the maker** with a person's name in "Who they are in your game" is who is seen in that person's scenes.
- **Describe somebody,** in the maker's People: he types what they're like and his own AI, whichever he uses in the game, fills in the look. One small
  request each time he presses it, and only then. The maker's own rules and his words go out, nothing of his game. Always a made-up adult, always
  dressed (`gameplay.js` `describeSomebody`).
- **When it goes further, the picture goes to the window** and the rain, and the story carries it as today: in "Together" and "The peak", and as soon
  as one of the screen's own bedroom buttons is pressed. It comes back with his next move, or afterwards.

![The window](window.jpg)

## The end of a night

*"sperm animation plays reaching a egg during end scenes" (24 December, 03:48).* When he ends a scene his AI writes the night up, which takes a while.
In place of that wait, over the whole screen: the night under the microscope (`cells.js`, `sceneEnding.jsx`). Only cells, at their real sizes and
speed. It shows where he finished, nothing was used, and she isn't already carrying or on birth control (`reachedHer.js`). It stops where one touches
the egg: whether it took is hers to find out, by `feature/expecting`, so it isn't given away. With new pregnancies set to Never the line under it
says that nothing will come of it. It goes by itself once the night is written up; Skip closes it. Drawn in code: 12 KB, nothing to fetch.

![Under the microscope](ending.jpg) ![On a phone](ending-phone.jpg)

## What stayed and what moved

Everything the screen had is there: the five steps, her move, what he does, the bars, holding back, pace, positions, powers and voices, asks, gifts and
bets, pregnancy and protection, what she likes, playing the rest of the night. What moved: his typing box is higher, and the extra choices are in
tabs instead of one long page. With no move made, there is no picture and nothing of the 3D is loaded.

![Below the picture](below.jpg) ![On a phone](phone.jpg)

## Where it is

| File | What |
|---|---|
| `src/SceneMaker/`, `public/scene-maker/` | The maker, copied from its workshop by `tools/into-game.sh`: change it there, not here |
| `src/runtime/sceneMoves.js` | Which move answers to what he typed, what the story is told, who is shown |
| `src/runtime/makerKeep.js`, `server/makerStore.js` | What he makes, kept: `/api/maker/scenes` and `/api/maker/people` |
| `src/Game/GameUI/sceneStage.jsx` | The picture, and the maker's window |

**What it costs the game:** about 200 KB of code and 5 MB of pictures and figures, fetched only when a scene with a move opens or the maker does. It
draws nothing while nothing moves or the screen is hidden, and gives everything back when it shuts. `three` 0.188.0 is a new package:
`npm install` once after pulling.

## Checks

Eight tests of its own; 107 in the files a scene touches. Looked at on a computer and a phone in a page that holds only this screen.
**Not done:** the full suite, the whole game built and played, the real AI.

## 24 December, afternoon

A scene with several women shows all of them (`othersFor`, runtime/sceneMoves.js; `joinedBy`, SceneMaker/js/page/others.js): they take the places a move has for more women, and whoever is left stands near by. Somebody he has made for her name is who is shown; the rest get an ordinary look each. Played in a build with three women; his own save and AI not tried.

![Everybody in the room](everybody-in-the-room.jpg)
![The new hair, and Copy a colour](new-hair.jpg)
