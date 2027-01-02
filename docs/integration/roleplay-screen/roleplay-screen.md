# Roleplay screen: being with somebody

**2 January 2027 · the thread "Create a better roleplay screen" · branch `claude/project-thread-6qq5v4`.** Built on `try/editor` `0ad96a1c`.

## For the owner

You can be with anybody you have met, seen through your own eyes, and say or do anything you type. They answer with what they say, what they do and how they look. The card beside them shows how they are with you and what they will remember. It opens from the map of London, from a person's page and from a talk in space. Your yes to putting it into the next test version: 2 January, 18:45.

The evening screen has become this screen, so there is no second one beside it.

## Not asked for, or decided by us

1. **Two small cuts in what the AI is told**, needed for the approved words to be true. A line he *did* stands in the conversation as `[face to face, in the pub …]` where a spoken one has `[said face to face, …]`. And the last line of the request is `Answer.` after something he did, where it is `… has spoken to you. Answer.` after something he said. No word was added.
2. What they do is kept in the conversation as a line of its own, so they know it later, as with what they say.
3. The buttons that weren't on the trial page: Train together, Arm wrestle (gym), Look round together, Walk along together, Show them your phone. "Take the report back" of the trial isn't there: it belonged to that one story.
4. A rival, a colleague or anybody else he has met and isn't close to can be met too, from their page. That begins in the street. At work, those against him can be picked as well.
5. A round is two drinks at the game's price, and one of them counts as his. It is paid once they have answered.
6. Sitting down, a dance and a kiss cost no request, as before. A hug now does, because it is answered. Whether they want to is the game's own word, as before.
7. "Spend the evening" is now called "Be with them" everywhere.
8. In the scene player (`player.js`), with Reduce motion on, the camera goes to its place before the people are posed, so that somebody who looks at the camera does.

## What changed

- **On the owner's word of 2 January, 18:20 (3D optional, no long loading screen):** there is no loading screen. One can say and do everything at once, over their photo or initials, and the picture comes over it when it is ready. "Turn 3D off" at the top, and "3D picture when you are with somebody" in Settings, General, Display (on to begin with, `talk_picture_3d`): off, nothing in 3D is loaded. Whoever will be seen first is dressed once and not after two stand-ins (`openPlayer`, `first`): about a sixth sooner here, 27 seconds for 32, on a machine without a graphics card. How long it takes on a real one isn't measured.

- `src/Game/GameUI/evening/Evening.jsx` is the picture, `WithThem.jsx` all that stands over it, `eveningMoves.js` `throughHisEyes` the view of one person from in front. A dance, a hug and a kiss show both of them.
- `src/runtime/talk/told.js` has the words, `faces.js` the seven faces, `doHere.js` the buttons, `evening.js` the places.
- The two new fields, `does` and `face`, are added to one request only (`faceToFaceTool`), when `here.does` is set. A text, a call and a talk in a street of a colony are asked as they were.

## Tests

- **The requests**, out of the real game with a pretend AI (`tools/ask.mjs`): a text, a call and a talk in a street are the same to the letter, before and after. Being with somebody differs by the approved words, the two fields and the two cuts of point 1.
- **Played in Chromium:** a pub, at home, at work, the street; from somebody's page and from a bar on the map of London; said and done; a round paid; how they are with him changing; the end; Reduce motion; a window 700 pixels wide.
- **Tests:** new ones in `src/runtime/talk/evening.test.js`. The full suite, run in parts. What fails was failing on `try/editor` already: the 22 language packs, two in `rules.test.js` (they come from the owner's own commits), one in `skipNights.test.js` and one in `scripts/scenarios/roboticist67.test.js` (each run without these changes too). The time limit in `doings.test.js` was missed once while the machine was full and holds when it is run alone.
- **Changed test:** `phoneTexts.test.js` looked for the old name of the schema an answer is checked against.
- **Not run to the end:** the four `head-shape` tests (240 heads, about 20 seconds each): 60 heads passed, then they were stopped. Nothing they read was changed here.

- **After that change:** the 66 test files that touch what it changed. Played: an answer before the picture was there, 3D off and on in the middle, a hug with it off and then seen.

- **On `try/editor` `9db5f64be`, merged in:** the 460 test files that touch any of it. Only the two known ones in `rules.test.js` fail. The requests were captured again, before and after, with the same result; the words match the page the owner approved to the letter. The pub played again.

## Players see

The update notice `2027-01-be-with-them`.

## Open

- The pub shows the scene maker's café, as the evening did.
- A gym, a shop and a street have no room in the scene maker: there he sees them before a plain wall.
- Arm wrestling, a handshake and the like have no movement yet. One reads them and sees the face.
- Small smiles hardly show on most heads. Laughing, surprised, worried and sad do.
- It uses the scene maker's rooms, as the evening did, and not the Fate Engine, which has no such rooms yet.
- Not checked: the built Windows client, a real AI, the speed on a real graphics card.
