# Driving after landing

29 December 2026 · Codex Rover · codex/rover · based on try/editor f8165293a (verified with git ls-remote). Each section ships in its named commit.

## For the owner

“I get out of my ship, walk to the rover, drive over a ridge and get out beside it.” This is local movement in the landing scene. It should leave the campaign, AI requests and Undo history alone.

## 1. Simulate six sprung wheels

Done in rover/drive.js. The world's pull sets the ride height, traction and time in flight. Fast turns widen as grip runs out. Five overlapping circles stop the body against the landing scene's solids. Water uses walking's half-metre depth.

Tests passed with `node --test src/Game/Space/rover/*.test.js` (5). Weight, bump, lunar corner, braking, reverse, frame timing, wall, rock and water. No visual change. No game imports yet.

Open at this step — connect the existing model and the walker, entry, exit, camera and keys. Then add tracks and dust. Check all three worlds in Chromium, capture film and pictures for the draft, run the suite against the 27 known failures. Notice and English catalogue text go only in the PR.
