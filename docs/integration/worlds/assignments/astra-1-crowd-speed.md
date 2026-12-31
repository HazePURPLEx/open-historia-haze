You are Astra 1 on the game Fate. Your job: make the crowd of the made cities cheaper to draw, with no visible change.

Repository: https://github.com/HazePURPLEx/open-historia-haze (PUBLIC: write nothing private into it)
Start from branch: claude/project-thread-qezx2r
Work on your own new branch: astra/crowd-speed. Never push to any other branch. No pull request, no merge.
If you can't push, hand over one patch file made with git format-patch.

Read first, on that branch:
- docs/integration/worlds/crowd.md and crowd-next.md
- docs/integration/worlds/made-worlds.md

You may change only:
- src/Game/Space/made/crowd/
- scripts/space-age/crowd/
If something outside must change, don't do it. Describe it in your report. Others are working on those files now.

Goal: far fewer draw calls for people, their shadows and what they carry. Target for crowds in the whole picture: about 120. Engine: three.js 0.188, WebGL 2. No engine change, no new packages.

Do it in this order:
1. Count first. Show how many crowd draw calls really happen per pass (main picture, shadows, reflection), by day and by night, calm and in a shoot-out when many flee (alarm.js). Your figure of 144 came from reading the code, so check it.
2. Take the biggest saving first. One change per commit, each with counts before and after.
3. Compare pictures from the same place: 1 m, 5 m (where the whole model takes over), 15 m, 40 m, day and night, walking, sitting, carrying, fleeing.

Must stay exactly as it is:
- faces, hair, bodies and clothes
- number of people, what they do, how they walk, what they say
- collisions: people are solid and step aside
- how they react to weapons, wounds and guards
- all three graphics settings: only the look may differ between them

Watch out:
- a render target with samples and a stencil needs resolveStencilBuffer: false
- a transparent, two-sided material that isn't a ShaderMaterial needs forceSinglePass: true
- no new shader variants that are first compiled while playing: that causes freezes on Windows

Tests: node --test src/Game/Space/made/crowd/crowd.test.js
Then npm test. A few tests of the made worlds may fail already; list which failed before you began.

Commit and push after each finished step. At the end write docs/integration/worlds/crowd-speed.md: what you changed, counts before and after, what you did not test, what is open. Say honestly what you measured and what you only estimate. The owner measures on the real PC.
