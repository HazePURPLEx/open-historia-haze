# Living Atlas · integration checkpoint

Work on `atlas/integration` only. Read [the plan](https://github.com/HazePURPLEx/open-historia-haze/tree/atlas/plan/docs/integration/atlas) and the live agents/board first. No trunk merge or live model calls. This is a trial, not a release.

Base `3b5cc532d47b7749b6cdcfce5d9452572c5f866d` plus [data](data.md) `623772e38a9bc068d1fcb2970cffe582768740df` and [style](style.md) `4ac6df58e8fd56fe4b85499c2a65a937c17409d2`, combined at `3345a654ea8b9a3c35c04f6e19ecb2b9ececbc6b`.

## Try it

Use the normal build, then from the project root run `node scripts/demo/atlas/host/stage.mjs /path/to/packs london tokyo rio`. Omit cities without a file. See data.md for the reference extracts. The script checks sizes and SHA-256 before replacing files under dist. Repeat after rebuilding. No archives or private saves in Git. Run the local Node server and enter a disposable Roboticist 6.6 game on the flat political map. Use the compass in the map controls to switch Atlas on and off. The preference lives in browser storage per game.

## If taking over

Check the latest commit and claim the host row before editing. Verify the production build and Range serving, political order, complete and missing packs, cleanup and mobile controls. Compare with the same base using the checklist in atlas/plan. Finish the host test suite, record remaining gaps here and update the board. Keep the normal map playable with Atlas off. The pack manager and changes to marker grouping belong to later owners.
