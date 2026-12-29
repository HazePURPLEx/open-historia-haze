# Rules only the admin can change

The owner of the game can lock a rule in one scenario, or make it global, in the game itself: Scenario Designer, Rules & AI. Everybody else can read those rules, not change them.

## What wins

1. **Global rules**: in every game and every scenario.
2. **The scenario's locked rules**: in that scenario and every game started from it.
3. **What was changed in the scenario** (`world.builtInRules`), by anybody.

A new version of a scenario that has locks here is taken only with its locks. When the admin unlocks the last rule, the scenario is signed as having none, so players can take that version too.

## The four rules that always hold

"Adults only.", "No family.", "No real people." (over its box the page says "This effects all characters") and "A no is kept to." are the owner's to write, in the game, on Global rules. All four are one list in `src/runtime/rules/locks.js` (`ALWAYS`). While a place is empty, the page says "Not written yet" and nothing else, and the AI is told the owner's own sentence for it (the first two are in `src/runtime/bedroom.js`), and for the last one the title alone: empty, or deleted again, never means allowed. Once the owner has written one, the title and the owner's words are told. What is told now stands in the list of built-in rules, under Fate scenes, marked "Always on". The game's own checks of ages and family hold whatever the words say.

## What is kept and not sent yet

What the owner keeps on Global rules holds at once in the games on the owner's own computer, and stays "not sent" until "Send to all players". It is kept signed (`<data>/rules/draft.json`), and it holds only with the admin's key as the game knows it: the public lines have to be in the client. A file written by hand, or a key somebody else has made, changes nothing. Newer rules from outside win over it until the owner keeps something again.

## What is in the signed file

Plain data, and nothing else: rule texts, numbers, and "left out". `server/gameRules.js` reads it strictly and refuses the whole file for anything it doesn't know. Nothing in it is run, shown as HTML, or used as an address or a file name. `server/gameRules.test.js` keeps it that way. A file that is refused changes nothing: the last good one stays.

A number's id is one letter, a dash and a name (`n-asks`, `g-seeds-days`). A kind of number the game gets later needs nothing here: Global rules takes them all from `EVERY_NUMBER` in `src/runtime/rules/numbers.js`, and the reader takes any such id with a number. So an older version of the game, which doesn't know the new kind yet, still takes the rest of the file. `server/gameRules.test.js` tries every number there is.

Rule texts are told to the AI in place of the game's own words. A number, or "left out", sets a check the game already has. The file can't add a check.

## The admin's keys

- **Made in the game** by the owner: Rules & AI, Global rules, "Admin...". There are two: the admin key and a spare one, each under its own password. They stay on the owner's computer (`<data>/rules/admin.json`); the spare key is a file saved once, to be kept elsewhere.
- **No Claude, and nobody else, ever makes, sees or stores a key, a password or the GitHub pass.** They must never be in this repository, a client, a log or a chat.
- **The two public lines** the page shows go into `server/adminKeys.js` (`ADMIN_KEY`, `SPARE_KEY`). They can only check a signature. Until they are there, no locked or global rule from outside is taken and none can be saved.
- **A lost or stolen key**: "Admin...", then the spare key file. Every game takes the new key with the next rules that are sent. Games in progress stay open; a scenario with locks has to be opened and saved once more by the admin, and given out again.
- "Admin..." is there for everybody to see, and does nothing without the key. There is no other way in, and none may be added.

## Sending and fetching

"Send to all players" signs the rules and puts them as `rules.json` in a small public repository of the owner's, `HazePURPLEx/fate-rules`, with a GitHub pass that reaches only that repository. Each game asks for the file once, as it starts, and keeps it. A file with a number no higher than the kept one is refused. With update checks switched off on the installer's privacy page, nothing is asked and the kept rules hold.

For a player who is never online: before a client is built, copy the newest `rules.json` to `server/globalRules.json`.

## What it can't stop

- Somebody who changes the game's own code. It is open, so a rebuilt copy can leave all of this out.
- Somebody who takes every trace of the locks out of a scenario and gives it on as another one. The global rules still hold there. (Not over a scenario that has them here: such a file is refused as a new version of it.)
- Somebody who puts the signed locks of another scenario, or an older signed set of its own, into a scenario they give on. Only what the admin has signed can stand there.
- Somebody who is offline, or has update checks off, and deletes the kept global rules (`<data>/rules/global.json`): there are none until the next fetch, or only the copy that came with the client.
- A small AI that doesn't listen to its rules. What is marked "Check" is held to by the game itself.
- The website and the Android app have no server of their own: they show a scenario's locks and keep to them, but don't check the signature or fetch global rules.

## Where it is

| | |
|---|---|
| `server/gameRules.js` | Signing, checking, keys, fetching, sending |
| `server/adminKeys.js` | The public lines and the address of the rules file |
| `server/libraryStore.js` | Keeps a scenario's and a game's locks through every save (`withLocks`), and refuses changed ones |
| `src/runtime/rules/locks.js` | What is locked and what wins |
| `src/Game/GameUI/GlobalRules.jsx`, `BuiltInRules.jsx`, `RuleRow.jsx` | The page |

The id of an AI rule is made from its text (`scripts/rules/build.mjs`). When the game's own words for a rule change, a lock on the old words does nothing any more. Global rules says so beside the rule; make it global again from its section.
