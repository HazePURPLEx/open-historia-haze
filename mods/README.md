# My mods

My own mods for Open Historia, for playing on my own computer. Each mod is a
patch file here, listed in `mods.json` with whether it's on.

## Using them

From the game's folder, on this branch:

```
npm run mods                       # list the mods and which are on
npm run mods -- off reality-tear   # switch one off (or: on)
npm run mods -- build              # make the "modded" branch: the game + every mod that's on
npm ci                             # the first time, or after an update
npm run build                      # then start the game as usual
```

`build` fetches the newest base first (the game version in `mods.json`), so it
also brings in game updates. If a mod no longer fits after an update, the build
skips it and says which; ask Claude to refresh that mod's patch.

## Making a mod

Make the change on its own branch (from this base), then:

```
npm run mods -- add my-mod my-branch "What it does"
git add mods && git commit -m "Add my-mod"
npm run mods -- build
```

A mod that needs another lists it under `needs` in `mods.json`, and mods go in
the order they're listed. The text catalog is never part of a mod: the build
rebuilds it once the mods are in.

## The base

`mods.json` says which game version the mods sit on. It's the stats-preview
update for now; when that's released, change `base` to the official repository
and branch.
