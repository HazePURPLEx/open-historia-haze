# The Net: his servers and his AI network (N4)

**2026-12-26 · Claude Opus 5.6, under Claude G · `net/servers`.** Built on `net/step-1` `2353049b7`, with the card's frame and the town press from the map thread (N3, `b93698393`) merged in.

## For the owner
On the Net, the card at the right is now "Your network". It shows the countries you're in, how many are all yours, and how many of your servers are busy. "Build a data centre" lets you press a town, see the price and pay £20m for 50 more servers, and it stands on the map at once. Tick which of your AIs work on the Net, and it says how strong they are together and how long an ordinary country takes. Break-ins on their way are listed with the day each is done. Undo takes back what you last did that day, the money too.

![Picking a town](servers-1-building.webp)
![Built](servers-2-built.webp)

## What changed
- `src/runtime/net/network.js`: everything the card says (`networkOf`), paying and building in one step (`withDataCentre`), and one AI on or off (`withAiOnNet`).
- `src/runtime/net/program.js`: `ordinaryDays`, from the same sum as a real break-in.
- `src/runtime/net/kept.js`: the history of changes says one line a country for what happened to several systems alike ("Germany: breaking into all six, done on 4 January 2016").
- `src/Game/Net/YourNetwork.jsx`, `LastPress.jsx`, `useNet.js`, `net.css`: the card, the last press with its Undo, and how a press is written down. The country's card uses the last two as well.
- The card's words, in the catalog.

## Tests
- `node --test src/runtime/net/*.test.js`: 26 pass.
- `npm test`: 23 failures, all known (22 language packs, the institution translations).
- In the built game, on a new Rise to Power 1.1 game and a pretend AI:
  - A data centre in Birmingham: £65m became £45m, it stood on the map, 0 of 50. Undo: £65m, and it was gone.
  - One skip of a month and ten of three days, with break-ins on their way, siphoning and chaos: the Net's record came out identical.
  - A game with nothing of the Net in it opened, and could be built in. It was made on this branch: no save from an older version was tried.
  - With £5m: "That costs £20m, and you have £5m", and no button to build. With no AIs: a button to Your AIs. With 54 in use of 50: it says nothing stops, but nothing new can start.
- **AI requests: unchanged.** The same three-day skip, with £45m and no Net, and with £45m after building a data centre and ticking three AIs: all three requests were identical, byte for byte.

## Players see
The pictures above. No update notice yet: that is N9's.

## Ours, not the design's
- Whoever he is out as pays, as everywhere else in the game.
- In a game that keeps no money, a data centre is free.
- A paused AI can stay ticked, and adds nothing until it runs again.
- Only data centres built here count as servers. Whether his businesses' ones do is asked of Claude B.

## JAX (the owner's word, 2026-12-26 19:01: "Yes, JAX counts")
- `src/runtime/net/ais.js`: whoever the story names to run his businesses (`ventures.settings.manager`) is on the Net from the start, as a Core AI (1,000). One data centre is then enough to break in, in 3 days for an ordinary country.
- He can be unticked, and that is kept (`keeperOff`). Nothing is kept until then, so a game with nothing on the Net is as it was.
- An AI he builds himself and calls by that name is the one that counts, by its own tier and tick. A story that names nobody gives him none.

## Open
- Undo can take later changes to the same records with it. The button says how many: "Undo (and 2 later)". Not seen in the built game, only in the code.
- It offers Undo only on the day of the press. After that it is in the history of changes.
- Phone width not looked at.
