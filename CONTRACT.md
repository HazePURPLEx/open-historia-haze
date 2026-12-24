# The animation maker: who builds what, and what passes between us

The owner of the game (he plays it, he can't code) wants a tool in which he makes his own animations of two people, for his game later. **It is not to go in the game yet.** His words, 24 December, 01:42:

> 1) its still very scuffed and hard to create animations 2) The clothing looks poor 3) I want to remove the whole candle and bed it just makes it feel like a adult scene, sometimes the intimacy scene may just involve talking or dancing 4) I want it to look better, cleaner and easier to use 5) More freedom 6) Underwear options 7) Make cloths look better with morphs 8) The ability to link words to animations in game 9) The ability to simulate better link between two people 10) Kissing for example should have both open mouth and use tongues 11) them dancing should include legs interconnecting and not feel like wodden 12) Should feel like a real connection, not just two animations sticking 13) body parts feeling realstic to change, like if you want to make bum bigger it shoudnt look square with clothing 14) perhaps if you recall your earlier custom scenes layout the background with windows that was nice … a bedroom perhaps or living room?

"work on it for like 2-3 hours and really refine it and make it the best thing ever." He disliked an earlier one as "very bland" and another as "very cartooney". He liked real-looking people. **Build what he asked for and nothing on top of it.**

The version he has now (flat shadows, 2D) runs at `/home/claude/maker/old/` (`http://127.0.0.1:3300/old/`). Take from it whatever is good. We are making it again with **real 3D people in real rooms**, in three.js 0.188 (WebGL2, `app/node_modules/three`). Everything runs in his browser, with no server and nothing loaded from the internet.

**And, 01:45 and 01:46, above anything below that says otherwise:** "I want it to be a sandbox tool so the player is given to freedom to create what they want and we can include basic 4 but they can create there own custom scenes as they desire" · "it must work with our game which is javascript embaded aslong as it doesnt kill the peformance of our game then its fine".
- **A sandbox.** We ship four basics, no more: **Talk, Hug, Dance, Kiss**, and a blank start. They are there to show what it can do and to be changed. The work goes into the tools: anything the four do, he must be able to make himself, from nothing, easily, and things we never thought of. His own **scenes**: a place he sets out (the furniture can be moved, turned and put away), the two people as he made them, and as many moves as he likes in a row.
- **It will be put into his game later.** So: plain ES modules, no framework, nothing global (no `window.x`, no listeners left on `document`, styles under one class `.maker`), everything mounts into one element and `dispose()` gives every bit of it back. Loaded only when opened. Nothing is drawn when nothing moves or the page is hidden; at most 60 pictures a second, 30 on a weak machine; quality drops by itself. Aim: 5 ms of work in a frame on an ordinary laptop, code under 250 KB compressed, all files under 10 MB. A small player on its own (`stage` + `people` + `mover`, no page) must be able to show a saved move, as the game will do that far more often than it opens the maker.

## The look
Soft, warm, real: two adults in ordinary clothes in a room in the evening, big windows behind them with the city and rain outside, lamps on. Natural, a little cinematic; never cartoony, never shiny plastic, never a strip club. The window light at their backs does a lot of the work.

## What always holds
- **Both are adults and always look it.** Made from MakeHuman's `young` (25) or older macros, never `child` or `baby` targets. At the end of every slider, all of them at once, she is still at least 1.50 m, he 1.60 m, with grown-up proportions (seven heads tall or more).
- **Nobody is ever undressed.** The lowest layer is plain, opaque, everyday underwear (his boxers; her bra and briefs) and it cannot be taken off. The skin under it isn't in the files at all: cut those faces out when baking. No nipple or genital shapes in any mesh, morph or map.
- **Nothing sexual** in what we ship: no sex positions or motions among the starting moves, names, pictures or examples. Talking, sitting, dancing, hugging, kissing (open mouths and tongues, as he asked), holding, lying close to talk or sleep: yes.
- Nobody looks like a real, named person.
- No gradients in the interface, no purple. Plain English in it, British spelling, no jargon.
- MakeHuman's data is CC0: `src3d/mh/makehuman/data` (base.obj with helper meshes for tights, skirt, hair, teeth, tongue, eyelashes; morph targets; the default rig and weights) and `src3d/mpfb2/src/mpfb/data` (rigs, weights, textures). Don't copy the *code* of either (AGPL/GPL); reading how a format works is fine. No other site can be reached: npm, PyPI and GitHub only. No WebFetch, nothing that asks for approval.

## Space, size, names
- Metres. **Y up, floor at y = 0.** At yaw 0 a person faces **+Z**, which is towards the usual camera; yaw 90 faces **+X** (screen right). Angles in degrees in saved poses. The open floor is x -1.8..1.8, z -1.2..1.4; the windows are along the back, about z = -2.6.
- `who` is `"him"` or `"her"` everywhere.
- **Bones: MakeHuman's default rig names** without face and toe bones: `root, spine05, spine04, spine03, spine02, spine01, neck01, neck02, neck03, head, clavicle.L, shoulder01.L, upperarm01.L, upperarm02.L, lowerarm01.L, lowerarm02.L, wrist.L, finger1-1.L … finger5-3.L, upperleg01.L, upperleg02.L, lowerleg01.L, lowerleg02.L, foot.L, toe.L` and `.R`: the very list `BONES` in `old/js/people.js`. In three.js the same names. `.L` is the person's own left (their +X when they face +Z).

## Who makes what
All in `/home/claude/maker/app`, one folder and one git repository shared by four people working at once. **Touch only your own files.** Commit often and only your own files: `git add <your files> && git commit -m …`. If git says another commit is running, wait two seconds and try again.

| | Files | What |
|---|---|---|
| **A-1, the people** | `js/people/*`, `assets/people*`, `work/a1/` | Bodies, faces, hair, clothes, underwear, body sliders |
| **A-2, the movement** | `js/move/*`, `work/a2/` | Posing, the link between them, kissing, dancing, playing it back, the starting moves |
| **A-3, the page** | `index.html`, `style.css`, `js/page/*`, `work/a3/` | Everything he presses: making, the row of poses, words, saving, people, clothes, phone |
| **Alpha, the place** | `js/stage/*`, `assets/rooms*`, `js/main.js`, `CONTRACT.md` | Rooms, light, camera, picture quality; joining, testing, publishing |

### A-1 gives: `js/people/people.js`
```js
export const loadPeople: (onProgress?) => Promise<People>
People.create(who) -> Person
Person = {
  root,                 // THREE.Group, add it to the scene. At the origin; bones place everything.
  bones,                // { [name]: THREE.Bone }, driven by A-2 (local quaternions, and root's position)
  rest,                 // { [boneName]: { head:[x,y,z], tail:[x,y,z] } } standing, arms a little out, for the shape they have NOW
  radii,                // { [boneName]: metres }: how thick the body with its clothes is there, for contact; for the shape now
  mouth, eyes,          // { [name]: [x,y,z] } in the head bone's space: lips' middle, chin, forehead, nose tip, left/right eye, crown
  setShape(shape),      // sliders, below. Rebuilds the mesh, rest and radii at once (under 60 ms)
  setLook(look),        // { hair, hairColour, skin, wear: { under, top, bottom, onepiece, shoes }, colours: { top, bottom, … } }
  setFace(face),        // every frame, cheap. All 0..1: open, wide, round, smile, press, tongue, browUp, frown, blinkL, blinkR; and
                        // lookX, lookY -1..1
  update(dt),           // hair and loose cloth settle; call after the bones are set
  version               // goes up when rest or radii change
}
export const SHAPES   // [{ key, label, group, min, max, default, who? }]: height, weight, muscle, shoulders, bust, waist, stomach, hips, bum, thighs, legs, arms, neck…
export const WARDROBE // { him: { under:[{key,label}], top:[…], bottom:[…], onepiece:[…], shoes:[…], hair:[…] }, her: {…} }
export const COLOURS, SKINS, HAIR_COLOURS
```
**First thing, within ten minutes, for A-2:** `assets/skeleton.json` = `{ him: { rest, radii, mouth, eyes }, her: {…} }` for the two default adults (him 1.80 m, her 1.67 m).

### A-2 gives: `js/move/move.js`
```js
export const blankPose, STARTS, copyPose, PARTS, LINKS, FACES
export const createMover: ({ ground, places }) => Mover     // ground(x,z) = height there (sofa seat, bed, floor); places from the stage
Mover.attach(who, person)                                   // a Person, or skeleton.json's stand-in
Mover.pose(pose)                                            // solve one pose, put both people into it. Returns { parts: { him:{[part]:[x,y,z]}, her:{…} } }
Mover.grab(who, part) / Mover.drag([x,y,z]) / Mover.turn(deg, axis) / Mover.release()   // while editing; the other gives way, links hold
Mover.compile(animation) -> { length, sample(t), poseAt(t) }  // sample puts both people into it at that moment, alive
Mover.blend(fromPose, toAnimation, seconds)                 // one move flows into the next
```
An **animation** is what is saved: `{ v: 1, name, words: [], what: "", place: "living"|"bedroom"|"plain", poses: [{ time, hold, ease, him, her, links: [], both }], sound: null }`. The words are his; `what` is one line saying what it is. The figures' looks are saved with it: `people: { him: { shape, look }, her: {…} }`. A-2 decides what is inside `him`, `her` and `links`, writes it at the top of `move.js`, and never lets an old one fail to load. A **scene** is `{ v: 1, name, place, furniture: [{ id, x, z, yaw, away }], people, moves: [animation or its id] }`.

### A-3 gives: `js/page/page.js`
`startPage({ stage, people, mover })`: everything on the screen but the 3D.

### Alpha gives: `js/stage/stage.js`
```js
createStage(canvas) -> { scene, camera, places, setPlace(id), ground(x,z), setView(name), orbit(dx,dy), pan(dx,dy), zoom(k), frame(boxes), furniture(list?), moveFurniture(id,{x,z,yaw,away}), dispose(),
  toScreen([x,y,z]) -> [px,py], toWorld(px, py, throughPoint) -> [x,y,z] /* on the plane facing the camera through that point */,
  pick(px,py), render(dt), picture(w,h) -> dataURL, quality }
```
`places`: `[{ id, label, spots: [{ id, label, kind: "seat"|"lie"|"stand"|"lean", at:[x,y,z], yaw }] }]`. Ids: `plain`, `living`, `bedroom`.

`js/main.js` joins them. **Until the others' parts are there, build against stand-ins in your own `work/` folder**: capsules on `skeleton.json` are enough for movement; boxes for the page.

## Working on this machine
Two cores, 8 GB, no graphics card, and four of us on it. The rules matter, or we all crawl.
- The app is at `http://127.0.0.1:3300/` (files under `app/`; `/work/a1/…`, `/old/…` too). It is already running: don't start another.
- Pictures: `bash /home/claude/maker/tools/shot.sh "<path>" /home/claude/maker/shots/<you>-x.png [--w 1366 --h 850] [--mobile] --wait 3000 --do "some js" --shot other.png`. It takes turns by itself. Drawing in software is slow (a second or more a frame), so step the clock by hand and take stills; never judge smoothness by its frame rate. Use small sizes (900x560).
- Blender 5.3 as a Python module: `python3 script.py` with `import bpy`. Anything over 20 seconds goes through `bash /home/claude/maker/tools/heavy.sh …`, one at a time for all of us.
- **Look at your pictures** (Read them) and be hard on them. Would he say it looks poor, wooden, cartoony, square? Then it isn't done.
- Aim for a real laptop or phone: under 150,000 triangles for the two of them together, 12 MB for all of the people's files, no work in every frame that a phone can't do.

## Reporting
When a piece another of us needs is ready, say it in your message to Alpha (`SendMessage` to `main`), two lines. At the end: what is done, what isn't, what you'd do next, pictures' paths. Say plainly what doesn't work.
