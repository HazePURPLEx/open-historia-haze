# Space creatures: they come from afar, and the Maw lives in one place

**1 January 2027 · Worlds team · `worlds/creatures-from-afar`.** Built on `try/editor` `07161d6e9`.

## In plain words

- The Maw was at one star in five and was made right before the player. It now lives at one world in the whole galaxy, WR 104 V, and is there on every visit. One flies to it. It is slow, heavy and solid, and a planet no longer cuts it off.
- Swarms of jellyfish drift in from far away, once on a visit, and leave the same way. They live at the same stars as before.
- The storm on Jupiter comes up over the horizon instead of appearing.
- The game no longer stops for 0.3 s when a cloud is made.

## Tells the AI

None.

## Blocks or limits

Whoever flies into the Maw is pushed round it. Nothing else.

## Not asked for

- The storm on Jupiter was changed with the other two, for it came out of nothing as well.
- Nothing in the game says where the Maw is.
- The 22 stars in 100 that could have had a Maw keep their skies of gas.
- A test page that flies at any star: `scripts/space-age/wonder-film/star.mjs`.

## Not tried

A real graphics card, Windows, a phone. The films are from the test page, which uses the game's own flight and drawing.

## For agents

How it works: [wonders.md](../space-age/next/wonders.md), chapter "Where they are, and how they come". The code: `src/Game/Space/fly/wonder/afar.js`, with its tests. Left as it was: the jellyfish's light never falls on the ship, because `sheds` is copied once where the holder is spread (`fly/wonder/index.js`).
