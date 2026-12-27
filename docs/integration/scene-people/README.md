# The people in the scene maker: start here

**27 December 2026 · Claude E, who led this part (heads, bodies, clothes, hair, poses, the scene editor).** For whoever takes it over and has seen none of our chats. Read [AGENTS.md](../../../AGENTS.md) first: it has the owner's rules and says where work goes. This page says what there is, where it lives, how to check it and what is left; the pages it points at have the details.

## What it is, for the owner

The 3D people of the game: who they are by face, body, hair and clothes, how they stand, sit, hug and dance, and the editor where you change all of it. They show in scenes, in the small moving pictures beside a scene, on portraits and in the look editor.

## What was built since 26 December

Everything below is on the branch `claude/project-thread-fk59se`, and from there in the test version, `try/editor`. To ask whether something is in the test version: `git fetch origin && git merge-base --is-ancestor <commit> origin/try/editor && echo yes`. **None of it is in the client (`release`):** the owner wants one big update later, on their word.

| What | Read | State on 27 December, 20:15 |
|---|---|---|
| The owner's own heads, made in Meshy, on our bodies; how to add one | [heads/add-a-head.md](../heads/add-a-head.md), [heads/README.md](../heads/README.md) | 35 heads in the test version; Owen and Seraphina's own in `6aa5a0384`; Sophie Sterling's and Valeria's own in the last round |
| Everybody without a look of their own starts from one of those heads | [heads/how-people-get-faces.md](../heads/how-people-get-faces.md) (start there), [heads/default.md](../heads/default.md) | in the test version; beards and brows by name in the last round |
| Mixing features, "Surprise me", make-up, beards, glasses, hats, eyes that meet, mouths that open | [mixing](../heads/mixing.md), [surprise](../heads/surprise.md), [make-up](../heads/make-up.md), [beards](../heads/beards.md), [glasses](../heads/glasses.md), [hats](../heads/hats.md), [eyes](../heads/eyes.md), [mouths](../heads/mouths.md) | in the test version |
| Face has a button and a page of its own in the editor | [heads/face-panel.md](../heads/face-panel.md) | in the test version |
| Sizes of heads, arms and hands on tall, short and heavy people | [proportions/report.md](../proportions/report.md) | in the test version |
| Clothes and hair, all rounds, and how to make a garment or a hairstyle | [hair-and-clothes/README.md](../hair-and-clothes/README.md) | rounds 1 to 3 in the test version, 4 in `6aa5a0384`, 5 in the last round |
| Poses for the new bodies: hugs, kisses, on the lap, on the sofa | [poses-new-bodies/README.md](../poses-new-bodies/README.md) | rounds 1 and 2 in the test version, 3 in the last round |
| Finer hands, hairline, necks | [looks-130](../looks-130/README.md) | in the test version |
| Your own moves, from a file made with Meshy's Text to Motion | [own-moves](../own-moves) | in the test version |
| The editor's memory and speed | [editor-memory/report.md](../editor-memory/report.md) | in the test version |

**"The last round"** is the newest commit on `claude/project-thread-fk59se`, on top of `6aa5a0384`. If a line above says that something isn't in the test version yet, ask with the command above: it may be by now.

A warning about the test version between `f536b4841` and the joining of poses round 3: in a kiss a broad couple's arms press 44 mm into each other. Round 3 mends it.

## Where it lives

All in `src/SceneMaker/js`. The first line of every file says what it does.

- **`main.js`** puts the place, the people, the movement and the page together. **`player.js`** is what the game uses to play a scene without the editor. **`crew.js`** is for more than two people.
- **`people/`**: `people.js` (somebody and everything they have on), `build.js` (how big heads, arms and hands are), `figure.js` (the body and its sliders), `heads.js` and `heads-list.js` (the owner's heads), `newcomer.js` (who gets which head by name), `mixed.js` (mixing), `materials.js` (how skin, cloth and hair are drawn), `wear.js` (hats, necklaces, belts).
- **`move/`**: `mover.js` (one pose being worked on), `pair.js` (two people pulling and pushing on each other), `ready.js` (ready poses), `spots.js` (places a hand can rest), `starts.js` and `made.js` (the ready scenes), `press.js` (cloth and hair that give way), `own.js` (moves from a file).
- **`page/`** is the editor's own screen, **`stage/`** the rooms, light and camera, **`small/`** the small moving pictures.
- The game calls it from `src/Game/GameUI/sceneStage.jsx`, `scene.jsx`, `LookWindow.jsx` and `people/`.
- What the page loads is in `public/scene-maker/assets/`. Heads, clothes, hair and rooms there are **made by the tools in `tools/scene-maker-*`, never by hand**.

Two traps:

- `press.js` has every sum twice, once for the graphics card and once in plain JavaScript. Change both.
- Text for the graphics card stands between backticks. A backtick in a comment inside it stops the whole scene maker.

## How to look at it

Numbers and tests miss most faults here. Look at pictures, close up, before and after, on several bodies. From the top of the repository:

```bash
export PLAYWRIGHT=/opt/node-tools/node_modules/playwright   # where playwright is; this is a Claude cloud session's
```

| To look at | Tool |
|---|---|
| clothes, hair, one person in a pose | `node tools/scene-maker-clothes/look.mjs . spec.json out.png 400 440 5` |
| faces close to: smiles, open mouths, shut eyes | `node tools/scene-maker-expressions/see.mjs spec.json out.png 400 400 4` |
| two people in a scene or a held pose | `node tools/scene-maker-moves/shot.mjs . spec.json out.png 480 460 5` |
| a head, as in the editor's list | `node tools/scene-maker-heads/sheet.mjs --sheet out.jpg <key>` |
| people as "Surprise me" makes them | `node tools/scene-maker-heads/anyheads.mjs --sheet out.jpg` |
| rooms | `node tools/scene-maker-rooms/see.mjs spec.json out.png` |
| the editor's own page, pressed as a player would | `node tools/scene-maker-moves/page.mjs . spec.json out` |

The first lines of each tool say what goes in its spec. Give another checkout instead of `.` for a "before" picture (`git worktree add ../before <commit>`, and link `node_modules` into it). To measure instead of look: `hands.mjs`, `hidden.mjs`, `hover.mjs`, `feet.mjs`, `poses.mjs` and `sleeves.mjs` in `tools/scene-maker-moves`.

Look at least at: a short and a tall one, a thin and a heavy one, women and men; standing, sitting, legs crossed, lying on one side; dark and light skin; from behind and from the side. People stay dressed in every picture.

## Before handing it over

```bash
node --test $(ls src/SceneMaker/js/people/*.test.js)          # the slowest: split it in three and run them side by side
node --test $(ls src/SceneMaker/js/{move,page,stage,small}/*.test.js) src/runtime/i18nCatalog.test.js src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js
node tools/scene-maker-speed/soak.mjs                         # after any change to people: memory must not grow
node tools/scene-maker-cast/tiles.mjs                         # when a garment, hairstyle or hat changed: its small picture
```

What a player would notice gets a line in the update notice `2026-12-more-heads` in `src/Game/GameUI/updates/notes.js` and the same line in `public/lang/catalog-en.json`, kept sorted. The full suite and the build are run when a branch is joined into the test version.

## The owner's word on people

- **Only the heads they made, with their skins, are the base of the whole game.** The old faces are out. (27 December)
- **No work on older saves or older looks:** the big update is for new games. (27 December, 16:42)
- A finished head goes into the test version without a yes; they see a picture. **A new look, rather than a mend, needs their yes** from before and after pictures.
- **Nobody real:** no head made from a photo of a real person.
- **Every head looks clearly adult by itself,** whatever its name or label says, because heads are used in the adult parts of the game. Any doubt is a no. Compare each 3D file with its approved picture before fitting it.
- The policy for the adult parts is [adult-content.md](../../agents/adult-content.md). Nothing explicit is made here.
- The originals of the heads are on the branch `heads/originals`, never merged into the game. Meshy's ready-made moves may only be used on Meshy's own characters, so they are out; moves from its Text to Motion are fine.

## Added without the owner asking

Their rule of 27 December, 21:07: nothing they did not ask for goes into the game. These were our own choice, made before that rule. The owner was asked, and chose "Keep both" (27 December, 21:25):

- About one new man in three from 25 up gets stubble or a beard by his name, and fair or red-haired people get brows to match (`beardFor` and the brows in `people/newcomer.js`). Both can be changed on every person.
- The hair and coats made for Seraphina, Valeria and Sophie Sterling can be picked for anybody in the wardrobe.

## What is left

**People and heads**
- Only seven men among the whole heads (three white, one each Black, South Asian, East Asian and Latino): more over 45, Black and East Asian are wanted. Three women's heads for over 44.
- Everybody has the same teeth. A wide hat brim goes into the other's forehead in a kiss. Feet are a little small and knees a little high.
- Weak spots of each head: `tools/scene-maker-heads/heads.json` and [heads/README.md](../heads/README.md).

- "Surprise me" gives no man a beard yet, and some heavier men have very full cheeks.
- Seraphina's green and Valeria's red eyes are very strong. Looks of their own for the three women (hair, eyes, clothes) are made in the thread "Give three women their own looks"; the owner sees pictures before they are joined.

**Clothes and hair:** the list at the end of [hair-and-clothes/README.md](../hair-and-clothes/README.md).

**Poses and scenes** (numbers are the [board's](https://github.com/HazePURPLEx/open-historia-haze/blob/agents/board/BUGS.md))
- B-413: wrists in the dance go a little into each other for a short man with a tall woman. B-330 and B-507 can be closed.
- B-520: in Missionary the covers still take the left third of the picture. B-556: the top of his head is cut off as the kiss starts.
- A shin goes into the seat when two hug sitting on the sofa; a tall man's arms cross hers as they let go after a kiss; walking arm in arm with a tall man.
- The end of a night that stops at a kiss was changed and never seen in the built game.
- A place typed by hand that has no room of its own, such as a boathouse, is drawn as the city flat. Not asked yet: may the player pick the room?

**Never checked by us:** a real graphics card (all pictures were drawn by the processor), and phones. Firefox was tried once, on 27 December in the morning; how is in [firefox-speed](../firefox-speed).
