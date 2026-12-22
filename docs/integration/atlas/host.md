# Living Atlas · integration checkpoint

Work on `atlas/integration` only. Read [the plan](https://github.com/HazePURPLEx/open-historia-haze/tree/atlas/plan/docs/integration/atlas) and the live agents/board first. No trunk merge or live model calls. This is a trial, not a release.

Base `3b5cc532d47b7749b6cdcfce5d9452572c5f866d` plus [data](data.md) `623772e38a9bc068d1fcb2970cffe582768740df` and [style](style.md) `4ac6df58e8fd56fe4b85499c2a65a937c17409d2`, combined at `3345a654ea8b9a3c35c04f6e19ecb2b9ececbc6b`.

## Try it

Use the normal build, then from the project root run `node scripts/demo/atlas/host/stage.mjs /path/to/packs london tokyo rio`. Omit cities without a file. See data.md for the reference extracts. The script checks sizes and SHA-256 before replacing files under dist. Repeat after rebuilding. No archives or private saves in Git. Run the local Node server and enter a disposable Roboticist 6.6 game on the flat political map. Use the compass in the map controls to switch Atlas on and off. The preference lives in browser storage per game.

## If taking over

Check the latest commit and claim the host row before editing. Verify the production build and Range serving, political order, complete and missing packs, cleanup and mobile controls. Compare with the same base using the checklist in atlas/plan. Finish the host test suite, record remaining gaps here and update the board. Keep the normal map playable with Atlas off. The pack manager and changes to marker grouping belong to later owners.

## 22 December 2026 · Astra 1 covering Astra 3

Active on `atlas/integration` at the owner’s request. Latest pushed and tested code `85b6726926b191bbdcbbe5b748cd69668afd75ce` combines Astra 3’s `200b47fb9b07e3694af9d129abc5c06fc3244cc3` with trunk `8c0ca5d2d592fd223d8df4e4b9e9e3914b70cbad` on the topic branch only. Both update notices retained. No changes pushed to trunk. The remote tree matched the local test tree.

- `node --test src/Game/Map/atlas/{data,style,host}/*.test.js src/runtime/lifeOnMap.test.js src/runtime/mapSettings.test.js src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js src/runtime/i18nCatalog.test.js` in Bash passed all 58 with none skipped. The five host tests are present. They use a map double.
- The staging script expects **london-20261221.pmtiles**, **tokyo-20261221.pmtiles** and **rio-20261221.pmtiles**. Rename the extracts in the external pack directory after following data.md. All three passed size and digest checks in isolated staging.
- Reproduce the disposable 6.6 save with `OH_DATA_DIR=/tmp/native-events-atlas NE_VARIANT=business node --import ./docs/integration/phase-1b/env.mjs scripts/demo/nativeEvents.mjs seed`. Use the same isolated OH_DATA_DIR for the local server. Block external traffic and mock every model request. No player data.
- If taking over, check subsequent commits first. The next task at this checkpoint is production browser testing. Build with `npm run build`, stage after building, check the compass in the flat political view, Range responses, Thames and Hackney, then switch off and remove packs. Run `npm test` and compare `bash scripts/demo/nativeEvents.sh /tmp/capture.jsonl` with and without NE_VARIANT=business on both revisions. No release approval.

## Verification checkpoint · 22 December, before Claude C

**Latest pushed code** `15fea372112d54e786f68bf285b4d45e5c4ab08a`. Test changes only since `85b67269`. The owner requires Claude C’s `fix/regular-nights-managers` to land first. Fetch that trunk only after it lands, integrate into this branch, preserve both notices and use `compact={wordless}` in MapModeSelector. Verify the bar with a drawer open. Mark ready on the live board for Claude A. No trunk merge now.

- Full `npm test` before test corrections ran 13,926 cases. 13,885 passed, 36 failed, 3 skipped and 2 todo. The 24 documented cases and ten Discord Unix socket EPERM failures are independent of Atlas. Two assertions expected the old source spelling of the season layer order and label cutoff. They now require the actual Atlas props, original layer order and original label cutoff when disabled. `node --test src/Game/Map/seasonTint.test.js src/Game/Map/labels/polityTextScenarioLifecycle.test.js` passed 14/14 after updating. Rerun full suite after the next trunk intake.
- Two 7-day mock timeline jumps from 1 January per run. The two JSONL request logs on trunk and Atlas compared byte for byte. SHA-256 for 6.5 was `a68ad6ee5f155d7069fe8f7ccc790bf9679fcf3e8b736c25e2600b6375aa60b0`. 6.6 business was `d12c4e0a01d7b51ea609ad83d96d9ef69570fdc7f252854f9d7ada6a9bdc268c`, also identical when localStorage supplied the Atlas preference 1 for native-events-baseline. One jumpForward request per skip with identical prompt, history and format hashes. Node harness only. No provider tokens consumed or tokenizer estimate. 6.6 archive SHA-256 `d88f31d183bcc9847409fd86cadcf3d9c1a224b65c405ba30f224717b939d12f`.
- MOCK main Advisor via advisorRoute.test.js route() with an owned Hackney flat and [SCHEDULE] home set | where: Hackney flat. “I move to Hackney flat today.” recorded once, lifeOnMap after JSON reload moved from London to −0.055, 51.545 and undo restored London. “Could I move to another flat in Hackney?” gave zero writes. Identical results on both inputs. Longer wording from the plan blocked on both. Reported separately as B-27 on agents/board. No command processing changes.
- Default build exhausted the sandbox's 2 GB Node heap. Retrying with `NODE_OPTIONS=--max-old-space-size=8192 npm run build`. This affects the build process only. Browser evidence still pending at this checkpoint.
