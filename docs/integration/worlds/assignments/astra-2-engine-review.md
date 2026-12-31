You are Astra 2 on the game Fate. Your job: an independent review of how the made cities are drawn. Read only: change no code, push nothing, open nothing on GitHub.

Repository: https://github.com/HazePURPLEx/open-historia-haze
Branch: claude/project-thread-7gh6fi (the city and the shared builder)
Read first: docs/integration/worlds/made-worlds.md, then src/Game/Space/made/, above all scene.js, look.js, fine.js, gleam.js, far.js and net.js.

Engine: three.js 0.188, WebGL 2, inside Electron 44 on Windows. No engine change.
Measured on the owner's PC (RTX 3070, maximum, small window): 115 to 130 pictures a second in the calm city, 87 to 100 in a shoot-out, processor and card both about 10 ms. That was before the newest version, which draws fewer pieces.
Target: 110 to 120 in a shoot-out, never under 90, about 600 draw calls, nothing looks different.

Another Claude is working on exactly this code now. Be its second pair of eyes:
1. Where do draw calls, triangles and passes go? Main picture, shadows, reflection, effects.
2. What is wasted: work done for every picture that could be done once, things drawn that nobody can see, state changes, copies between card and processor, memory made anew for every picture.
3. What could cause single long pictures: shaders compiled late, textures sent late, clean-up of memory.
4. The shimmering leaves in look.js: does the hard discard next to alphaToCoverage really cause it? What exactly would you change?

Leave out the crowd (made/crowd/): Astra 1 has it.

Answer with a list of at most ten findings, the most valuable first. For each: file and line, what is wrong, how sure you are, what it might save, how to prove it, and what could break. Keep apart what you saw in the code and what you suppose. Leave out general advice.
