# Driving after landing

29 December 2026 · Codex Rover · codex/rover · based on try/editor f8165293a (verified with git ls-remote). Each section ships in its named commit.

## For the owner

“I get out of my ship, walk to the rover, drive over a ridge and get out beside it.” This is local movement in the landing scene. It should leave the campaign, AI requests and Undo history alone.

## 1. Simulate six sprung wheels

Done in rover/drive.js. The world's pull sets the ride height, traction and time in flight. Fast turns widen as grip runs out. Five overlapping circles stop the body against the landing scene's solids. Water uses walking's half-metre depth.

Tests passed with `node --test src/Game/Space/rover/*.test.js` (5). Weight, bump, lunar corner, braking, reverse, frame timing, wall, rock and water. No visual change. No game imports yet.

Open at this step — connect the existing model and the walker, entry, exit, camera and keys. Then add tracks and dust. Check all three worlds in Chromium, capture film and pictures for the draft, run the suite against the 27 known failures. Notice and English catalogue text go only in the PR.

## 2. Connect the rover to the landing and the walk

Checkpoint 1 is 4223b50 on GitHub. Draft PR #3 targets try/editor. On this machine HTTPS Git reads work, pushes use GitHub's Git Data API. Check the tree against the local commit before advancing the branch without force.

Done — the model in human/rover.js is unchanged. rover/model.js groups its six tyres separately. rover/ride.js parks, steers, follows the local coordinate changes, places the camera over terrain and checks both sides for a safe exit. The only shared hooks are in land/scene.js and walk/afoot.js and useFoot.js. The ship keeps the same rover when boarded again until takeoff. No save, history or AI writer added.

How to play — land, use E to leave the ship, approach on foot, E to board. W drives, S reverses, A/D steer, Space brakes. Once stopped press E to leave. Try the mouse, M and Tab while driving. Walk back to the ship and reboard.

Tests — all 8 rover tests pass. The first Space run passed all 292 tests discovered before the last 3 were added. Chromium reached a lunar landing. Visual and input checks still in progress.

Next — dust, tracks, look at the pictures, verify the controls and physical fit on Moon, Mars and Nova Prime, record the drive and run the full suite. Player notice and key text still due in #3.
