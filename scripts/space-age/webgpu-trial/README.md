# The street test: WebGL beside WebGPU

Not part of the game, and never sent to players. A small Windows app with the game's own Electron that shows a night street drawn by Three's WebGL renderer and by its WebGPU one, and what each picture costs on the computer it runs on.

- `street.js`: the shapes and lamps, the same for both. `look.js`: the surfaces, written once in Three's node language (TSL). `page.js`: the three ways of drawing.
- `leanNodes.js`: lets WebGL draw those surfaces more cheaply. With few surfaces it costs what ordinary ones do; with a crowd in the street it doesn't (see "Traps"). Three's own handler sends every value anew for each thing drawn; with that handler the processor needed about four times as long.
- `people.js`: the made worlds' crowd in this street. Who they are and where they go is `src/Game/Space/made/crowd` as it is; only its surfaces are written once more for both ways. Change them together with `crowd/figures.js`.
- `filmGpu.js`: `src/Game/Space/made/film.js` for WebGPU. Change both together, or the two pictures stop matching.
- `liss.js`: the Liss' canal street as the made worlds draw it (WebGL only). In the full test each piece of high graphics is left out once by itself (`made.effect` in `made/scene.js`).
- `trial.js`: walking, places, clocks and the full test, for any page. `app/`: the window, its panel, and `trials.json`, the list of pages.

## What the numbers mean

Pictures per second and the processor's time are measured without the screen's limit. A timer on the graphics card also counts the time in which the card waits for the processor. So the full test measures the card a second time: it gets long plain work first (`plug.js`), by whose end the whole picture lies ready, and the same work alone is taken off again. That is the column "Graphics card". It holds for WebGL. For WebGPU it doesn't work and can come out below zero.

## What was found (2026-12-30, RTX 3070, Windows, 1920 x 1009)

Advice: stay with WebGL.

- The processor needs the same for each thing drawn, 8 to 9 microseconds: WebGPU in the night street 9 to 10 ms for about 1,100 things, the Liss' street in WebGL 6 to 8 ms for about 830.
- The card needs at most 7 to 8 ms with WebGPU and probably 8.4 to 9.4 ms with WebGL for the same picture. The difference isn't proven.
- The Liss' street at maximum needs 11 to 12 ms of the card. Four samples for smooth edges are about 6 of them, shadows thrown anew 1.3, the water's mirror 1.1, everything else under 0.7. Two samples cost nearly as much as four. The likely cause is the stencil of the film's target: Direct3D 11 can't resolve one on the card, so it was fetched back for every picture. `resolveStencilBuffer: false` in `made/film.js` stops that. Measured afterwards on the same PC: maximum 119 to 135 pictures per second instead of 59 to 66, the card 6.2 to 6.8 ms, the four samples 1.2 to 1.6. (The night street was measured before that and uses the same film in WebGL, so its card time of 8.4 to 9.4 ms is too high as well.)
- WebGPU doesn't help against stops at the start. They come from what is made and compiled after he can already walk.

What would open the question again: the Liss' street still needs over 10 ms of the card once its edges are cheaper, or a wish for hundreds of real lamps or many thousands of people moved by the card. Then compare one real street in both ways, with the WebGL side written by hand.

## Traps

- Never let a render target with samples resolve its stencil (`resolveStencilBuffer: false`). On Windows that alone took half of the picture's time.
- The night street's WebGL is still not a fair measure of the processor. With the crowd it sends about 2,600 small updates of its values in each picture, the Liss' street about 110. Don't quote its pictures per second.
- "Processor" is the time spent in drawing calls. It also holds any wait for the browser's graphics process, so a long time there needn't be work of ours. Count the WebGL calls before believing it.
- Without a graphics card only counts and errors mean something, never speeds.
- Three's `info.render.drawCalls` in WebGPU starts anew with each animation frame unless `autoReset` is off.
- Differences under about 0.3 ms are noise.

## Measuring what an effect costs

Let a page's `make` return `pieces` ({ id: what it is }) and `piece(id, on)`, as `liss.js` does with `made.effects` and `made.effect`. The full test then leaves out each one by itself in every place and shows what it saves. An id in `adds` is measured the other way round, as something added (the shadows, which cost only while he moves). For a new app with a newer Liss street: merge that branch, build, and try the full test once with `--soft`; shader errors show in the console.

## Building

`node scripts/space-age/webgpu-trial/build.mjs <new folder>` makes the app's own files; with `liss` behind it, only the Liss' street. For Windows: unpack `electron-v<version in package-lock.json>-win32-x64.zip` from Electron's releases, delete `resources/default_app.asar`, put the made folder there as `resources/app`, rename `electron.exe`.

To try it without a graphics card: start Electron on the made folder with `--soft`. Its speeds then say nothing: WebGL and WebGPU are drawn by two different programs. `shoot.mjs` photographs single views.

To add a page: a folder under `app/pages` with an `index.html`, and a line in `trials.json`. Any page gets its pictures per second; one that calls `startTrial` gets the buttons and the full test too.

## Next: the playable city

Asked for once its stops at the start are cured (nothing built yet). A page of its own like `liss.js`, but made from `src/Game/Space/made/doings/cityWalk.js` with shops, club and trains; places inside the gun shop, the restaurant, the club and beside a train as `views`; and a line in `trials.json`. It should also write down every picture that took over 30 ms with the place where it happened: `trial.js` has each picture's time in `step` (`whole`) and the place in `him.eye`. Build it alone with the page's name behind `build.mjs`.
