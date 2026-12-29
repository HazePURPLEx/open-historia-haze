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

## 3. Show the tyre marks and dust

Checkpoint 2 is 92d1640. Done — rover/trail.js leaves paired, shaped prints at 18 cm intervals on dry ground from the trailing wheels. It recycles 1,200 prints and 280 dust particles. Dust falls with the world's pull. Traces clear when the landing scene changes its local coordinate origin or the ship lifts off. The key strip moves below the view on narrower screens after an overlap seen on Mars.

Tests — all 9 rover tests pass, including loss of contact, buffer limits and dust settling. In a Chromium test scene using createLanding, createAfoot, useFoot, FootScreen and useSeat, the Kestrel stood on Mars. Walked up, pressed E, drove, toggled M and Tab, braked and exited. Both overlays paused movement. The first Moon capture reached the ground but timed out drawing the picture.

Open — repeat the capture with effects on all three worlds. The full suite is running. Verify visual quality, list any limitations and attach the captures to #3. No Windows run yet. To test locally, use the steps in section 2 and the tests in section 1.

## 4. Refine the drive and fit the English catalogue

Checkpoint 3 is 2eb9242. The Moon run now also reached E, drove, turned, toggled both overlays and exited. The initial labels needed entries in the catalogue. The owner is handling that file, so the lander now uses existing words. E shows Drive on approach and Get out at the wheel, dimmed while moving. The proposal for a longer prompt belongs in #3. The three files shared with others still only carry the connections.

Done — gravity now changes the load uphill and downhill. Clearance includes the upper layers of the walking collision map. A blocked parking search cannot repeat every frame. Tests passed (19) with `node --test src/Game/Space/rover/*.test.js src/Game/Space/seat/seat.test.js src/runtime/space/age/onFoot.test.js`. Includes 11 rover tests, plus map and menu keys and the existing on-foot Undo test. The label extractor found no unknown labels in rover/keys.jsx.

Open — complete Nova Prime, screenshots, film and suite. This sandbox denies Node's os.networkInterfaces() with uv_interface_addresses error 1 outside the game too. In npm test the unmodified server returns 500 at /api/server/network, so the agent server startup tests fail. Do not alter them. No Windows, real GPU or whole campaign Undo check.

## 5. Use the same ship exit for parking and the first step out

Checkpoint 4 is df175e4. A wooded Nova Prime site showed that the landing camera's changing sight line could select two different exits. The rover stood about 18 m away on the far side. The first walk now reuses the door and hull that were sampled at touchdown. Later walks still choose a fresh exit.

Tests passed — 39 with `node --test src/Game/Space/rover/*.test.js src/Game/Space/land/*.test.js src/Game/Space/seat/seat.test.js src/runtime/space/age/onFoot.test.js`. This includes a new check that moving the local coordinate origin keeps the wheels and boarding point together. All 24 update notice, style and catalogue checks also passed.

In progress — repeat Nova Prime at longitude −28.82, latitude −38.8 with the Kestrel, then attach the best pictures and a short recording. Compare the failed server groups with the unchanged base checkout. The full test run is still in progress.

## 6. Show the drive on three worlds

Checkpoint 5 is 9150f30. The screenshots in src/Game/Space/rover/proof are from that revision. Nova Prime and the Moon passed the full landing, boarding, turning, M, Tab, braking and exit check. Mars reached the turn again. The silent film shows the earlier Mars drive from 2eb9242, cropped to the scene, 44 frames at 10 fps. drive.webp previews mars.mp4. These files are for the review and have no game imports.

How to repeat — in Chromium use a Kestrel, land on clear ground and follow section 2. For these captures a temporary test page mounted the real landing scene, walker, key handlers and overlays, starting low over a suitable site. The full campaign and Windows app still need a human run.

Open — finish npm test and the build. The unchanged base also failed the server checks in this environment. All 43 Advisor route tests passed in isolation after a timed check failed in both checkouts. Record the totals and update PR #3. No gameplay work left pending the results.
