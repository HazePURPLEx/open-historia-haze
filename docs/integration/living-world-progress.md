# Living World integration · 19 December 2026

## Combined worker checkpoint

Branch living-world-integration started at 304ddae3c25b1e5df2d367fbb03150f6262c6700. Each input shares cb6e0ae265062fa0ba4e2ede791fcabf39894816. No extra patch applied. Use git diff --name-status cb6e0ae REV for the exact file inventory.

| Input | Revision | Independent tests |
| --- | --- | --- |
| Advisor | e4f629453fbb8c5a7486dc99411f86a67de2db57 | advisorExecution 15/15 |
| Autonomous Life | 2bf59b3359549053cbf6b0f8b64a1dd9f7e6642c | autonomousLife, delegateInitiative, expansionTeam, mirrorInitiative 10/10 |
| Event Intelligence | 2db0c490620bb501eba5c28634e7753094338033 | eventIntelligence, enterprise 33/33 |

Baseline focused suite from living-world-integrator.md passed 186/186. Kept all three notices, both CEO strings and the autonomous expansion review in the same enterprise date loop as launch and distribution. Test via node --test src/runtime/NAME.test.js for the names above. No provider calls.

Pending verification. Advisor robotics registration currently creates a generic company, which the forecast cannot see. The direct affordability question also needs a read-only answer. Verify the combined writers, saves, notices and production build before promotion.

## Integration fixes after 8334de0236abf4cf545e4d3d2c0b4c7459994746

Verified that checkpoint by fetching its tree from GitHub. The three original branch heads are parents. The combined code now answers “Could we afford a £20m robotics company?” locally. Funding a registered Advisor robotics business activates a manufacturer on the same account ID. Existing Ventures manufacturing prerequisites and timing apply. A signed or recruited company director may run it from their start date. The factory does not put that director on a second payroll. Recruitment is projected separately for the narrator. A planner launch has no authority to commission equipment.

Run the four-part order from living-world-integrator.md with £30m and an eligible signed CEO, or ask to recruit an excellent CEO for that company. In the funded scenario test the company receives £20m and commissions a line for £75,000 on 15 January. The personal balance is £10m and the company has £19,925,000 before payroll or production. This supersedes the earlier isolated Advisor test which did not run the factory. The February calendar launch is independent.

The new livingWorldIntegration tests compare a month, daily steps, and a reload on day three, repeat the same interval, reverse two orders and check six months of production. They call the actual domain writers and exclude other game-wide expenses. The real browser Apply and Discard workflow remains separate. Autonomous expansion tests now require the CEO's existing contract instead of signing twice. The earlier lifeSkipSlim city assertion failed on cb6e0ae. The replacement asserts required country resolution and preserves empty-set filtering. No country simulation scope changed.

643 focused checks passed on the combined source. Run in Bash with Node 24 and installed dependencies.

```bash
node --test --test-concurrency=3 tests/intimacy-qa/scene.test.js src/runtime/{sceneContinuity,sceneDrive,sceneDrive.play,continuityLive,privateContinuity,personalLife,affairs,relationshipDecisions,relationshipUpdate,relationshipFollowUp,scene,sceneHer,sceneLedger,sceneNights,recordChanges,commitments,roboticistIntegration,advisor*,livingWorldIntegration,character,autonomousLife,delegateInitiative,expansionTeam,mirrorInitiative,mirrors,pathOrders,enterprise,eventIntelligence,companyDesk,investors,schedule,gameState.turnCommitSwitch,turnCommit,rollbackArchiveCache}.test.js src/Game/AI/{lifeFocus,parkedTurn,jump*,jsonSalvage,skip*,lifeSkip*,heldTurnReplay}.test.js src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js src/runtime/i18nCatalog.test.js
node scripts/demo/autonomousLife.mjs benchmark
node scripts/demo/skipKnowsDemo.mjs --quiet
```

The join, pass, unrecruited and benchmark variants passed, as did skipKnowsDemo. One local benchmark showed 9.38 ms for 30 quiet days and 6.65 ms for 365. Save growth was 1,243 and 3,510 bytes. Mirror prompt lengths were 1,430 and 1,440 characters. These are isolated fixture measurements, not whole-turn latency. No paid requests.

## Verification of gameplay commit 65bca398e10022b68693cfc32c7244a3d85efa51

Fetched and compared the published tree and checked all three workers with git merge-base --is-ancestor. Their GitHub heads were unchanged. The next commit adds only this evidence. No promotion or scenario edits.

Production build succeeded in 2m31s with an 8 GB Node heap and a disposable output path. Vite reported large bundles and overlapping static and dynamic imports. Served that build with node server/server.js on loopback using temporary OH_DATA_DIR. Chromium loaded the game and displayed the Advisor notice at [1200 pixels](../screenshots/living-world/review1200.png) and [375 pixels](../screenshots/living-world/review375.png). The browser check used reduced motion and blocked external requests. Scenario tests read the 5.4.1 archive through JSZip. Browser playthrough, live provider timing, and a complete saved-turn Apply/Discard sequence through the UI remain unverified. The focused tests include parked-turn restoration and mocked response recovery, not the full repository suite.

### Local PowerShell smoke test

Use a separate checkout if the current folder has uncommitted work. From a clean repository run

```powershell
git fetch origin
git switch living-world-integration
git pull --ff-only origin living-world-integration
npm ci
$env:NODE_OPTIONS = "--max-old-space-size=8192"
npm run build
$env:OH_DATA_DIR = Join-Path $env:TEMP ("oh-living-" + [guid]::NewGuid())
$env:OH_HOST = "127.0.0.1"
$env:PORT = "3001"
node server/server.js
```

Open http://127.0.0.1:3001 and import a copy of Fate London Roboticist 5.4.1. For a provider-free run use the following from a second shell in the checkout.

```powershell
node --test src/runtime/livingWorldIntegration.test.js src/runtime/advisorExecution.test.js
node scripts/demo/autonomousLife.mjs benchmark
node scripts/demo/skipKnowsDemo.mjs --quiet
```

Next integration check before promotion is a disposable in-browser campaign with a mocked delayed provider. Park a turn, switch campaigns and return, then verify Apply, Discard, rollback, the first briefing and Changes. Compare screenshots and balances. Keep the candidate branch and cb6e0ae available for rollback.
