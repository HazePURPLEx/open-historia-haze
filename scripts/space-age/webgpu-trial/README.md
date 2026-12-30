# The street test: WebGL beside WebGPU

Not part of the game, and never sent to players. A small Windows app with the game's own Electron that shows a night street drawn by Three's WebGL renderer and by its WebGPU one, and what each picture costs on the computer it runs on.

- `street.js`: the shapes and lamps, the same for both. `look.js`: the surfaces, written once in Three's node language (TSL). `page.js`: the three ways of drawing.
- `leanNodes.js`: lets WebGL draw those surfaces at the price of ordinary ones. Three's own handler sends every value anew for each thing drawn; with it the WebGL side was three to five times slower for the processor and the comparison unfair.
- `people.js`: the made worlds' crowd in this street. Who they are and where they go is `src/Game/Space/made/crowd` as it is; only its surfaces are written once more for both ways. Change them together with `crowd/figures.js`.
- `filmGpu.js`: `src/Game/Space/made/film.js` for WebGPU. Change both together, or the two pictures stop matching.
- `liss.js`: the Liss' canal street as the made worlds draw it (WebGL only). In the full test each piece of high graphics is left out once by itself (`made.effect` in `made/scene.js`).
- `trial.js`: walking, places, clocks and the full test, for any page. `app/`: the window, its panel, and `trials.json`, the list of pages.

## What the numbers mean

Pictures per second and the processor's time are measured without the screen's limit. A timer on the graphics card also counts the time in which the card waits for the processor. So the full test measures the card a second time: it gets long plain work first (`plug.js`), by whose end the whole picture lies ready, and the same work alone is taken off again. That is the column "Graphics card".

## Building

`node scripts/space-age/webgpu-trial/build.mjs <new folder>` makes the app's own files. For Windows: unpack `electron-v<version in package-lock.json>-win32-x64.zip` from Electron's releases, delete `resources/default_app.asar`, put the made folder there as `resources/app`, rename `electron.exe`.

To try it without a graphics card: start Electron on the made folder with `--soft`. Its speeds then say nothing: WebGL and WebGPU are drawn by two different programs. `shoot.mjs` photographs single views.

To add a page: a folder under `app/pages` with an `index.html`, and a line in `trials.json`. Any page gets its pictures per second; one that calls `startTrial` gets the buttons and the full test too.
