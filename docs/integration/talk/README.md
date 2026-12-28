# Talking to people in a colony

Walk up to somebody in a city of yours, press E and talk by typing. Branch `claude/project-thread-0klfud`, on `cecbba01c` with the walk's commits of `claude/project-thread-k1efaj` picked on top. **The owner said yes to the words for the AI and to the look on 28 December, 19:03 (decision card).** Not joined: the walk is not in the game yet, so this joins with it.

## What works
- **The same person as on the phone.** `speakFaceToFace` (`src/Game/AI/gameplay.js`) is the phone's own request with other words about how they speak and where they are (`src/runtime/talk/told.js`). What is said goes into the same conversation, folded up on the phone as a call is. One request for each thing said; none for walking, looking, strangers' lines or buying.
- **Who is where** (`talk/where.js`): partner at home, or at work by day where they live there; friends in the bar of an evening; a dealer in an alley after six.
- **Strangers** (`talk/passing.js`): lines the game writes, each only where it is true (a new park, a shortage, pirates, open air or domes, the hour).
- **Dealer** (`talk/dealer.js`, `turf/sellers.js`): the black market's drugs at its prices, through `buyFrom` of the shop. The AI can write one line, `[DEAL] price: lower`; the game decides what that is worth. Undo covers it.
- **In the city** (`src/Game/Space/talk/`): `spots.js` finds room for a bar, an alley and a front door in any city (under a dome while there are domes), `bar.js` builds them, `night.js` makes evening and night, `facing.js` says whom he can talk to, `TalkPanel.jsx` is the screen, `looks.js` who is drawn how.

## Limits the owner has to know of
- The dealer comes down 5% a time, 15% at most, once a day, and stands there only from six in the evening until seven in the morning.
- Somebody he stops and talks to gets a card among his people and stands in his phone from then on.
- The dealer of a city stays the same for forty years.
- At most eight people are drawn at once: those who matter most to him first.
- What somebody says never gives him money or things; only Buy does.

## Switching it on in a walk
```js
const colony = colonyBy(world, id), people = everybodyNow(world, colony, { date, hour });          // runtime/talk/about.js
const walk = createWalk({ …, sun: sunAt(hour) }), town = createTown({ walk, city, solid, people, hour, near, made });   // Game/Space/talk/town.js, night.js; near: where he is; made: the looks he saved
for (const one of town.folk) …draw one.drawn, one.name, one.age at one.x, one.z, one.turn; give it one.made = { group } and one.eyes   // a dealer: dealerWears(look)
// each picture: town.follow(me); const { near, passes } = town.see(me);  → <TalkHint name={near.name} />, and passes.says over their head (class oh-talk-passing)
// E: town.stepUp(me, near), then <TalkHere one={near} colony={id} hour={hour} onAnswer onClose />; while it is open: town.face(dt, me, one) in place of walker.step
```
`TalkHere` does the rest: the AI, the prices in his money, buying, the cards, Undo, and `data-talking` on the body. `scripts/space-age/talk-test/talk.jsx` shows all of it but `TalkHere`, which needs a game. It hands in `hour`: the game has no hour of its own yet.

Somebody killed out there (the hand weapons): `spokenTo(world, colony, one, date)` first, which gives a stranger or the dealer a card, then that card's `status` "dead". From then on they are not there, on the phone and in the town alike. The card's `died` is the day: `withRecordChange` writes it on any card that turns dead, whoever changed it (`circle.js` `withDeathDays`). A card that is made and turns dead in one go is new to it, so there the caller writes `died` itself, as `onFoot.js` `withKilled` does for a dealer shot before anybody spoke to them. A new dealer comes three months later.

E is also the ship's key: whichever is nearer has it, and while `document.body.dataset.talking` is set no key belongs to the walk.

The generated rules list (`src/runtime/rules/catalog.js`) clashes on every branch: take either side and run `build.mjs` once.

## Since the joining began (28 December, evening)
- **Who is set down:** only whoever the game's own check (`sceneGate.js` `ageSaid`) says is grown up; somebody whose age nobody has written down is not, until it is. They are reached by phone as before. Tested for every hour of three days.
- **Any game:** no dealer where the game has no life of his own to keep (the Personal screens feature off and no character record); prices in the money of his Fortune; the purse of whoever he is just then, in cash or from the bank as `n-cash` says; a lost dome's plot is no place of work, nor is one still being built.
- **Rules & AI page, "People in your colonies":** `t-down` 5, `t-down-most` 15, `t-dealer-years` 40, `t-dealer-new` 3 months.
- **New things said in the street** (`passing.js`): a lost dome, one mended, a shooting (`age.told` "shot"), a death, those who aren't of the Earth, the Liss trading, a holiday of `age.legend`. Written by the game. When he stops the one who said it, the AI is told that sentence, as with every other.
- **Words to the AI mended:** "You have never spoken before" only until they have answered once; "come up to you in the bar" and "in the park" where that is so; the price in the game's own money.
- **Still open:** the rules list is rebuilt at the joining. (The hour, the light and stopping time during a talk are in the walk since `266bb867b`.)

## Played in the whole game (28 December, 20:15)
With a pretend AI, in Chromium, a saved game of 1 January 2026 with a girlfriend and a friend whose cards say they live in Mars Base: Walk here, the girlfriend at work in the farm, a talk, Esc back to walking and to the colony's page; at 20:00 the friend and the keeper in the bar, the dealer in the alley, a bag bought (two presses, one bag, 900 to 875), Undo under You, Settings, Record of changes. The hour was set by hand in that build; the walk's own clock came after it and has not been played from here.

Found and mended:
- Whoever works where there is no dome (factories, mines, power) was nowhere by day. They are out in the streets now, and are told so.
- An answer to his face stood on the phone as an unread text.
- What he bought in the alley landed at home. It is in his pocket, unless he has some at home already: it goes with that.

## To do when it joins
- The update notice: talking is in the walk's, `2026-12` "Walk here".
- People he knows need finding: the nearest alley between low houses can be 300 m from the bar.
- `scripts/rules/table.mjs` has the two new files and `catalog.js` is rebuilt. Two passages of the phone (PLANS, FEELINGS) have new ids, as a word in them now depends on whether they talk or text: a scenario that changed either of those two has to change it again.

## Checked
- `node --test src/runtime/talk/talk.test.js src/Game/Space/talk/talk.test.js`: 11 pass. Strings, rules list: pass (the list was checked with `fixed.mjs` of `34f229488~1`, and the owner's file put back).
- `src/noGradients.test.js` and `graphicsGivenBack.test.js` fail on this branch only because of the older walk under it; both are mended in `ec5d4bace` of the walk's branch.
- `tools/ask.mjs`: the four kinds of talk through the real game with a pretend AI. A request is as long as a text on the phone (13,700 to 15,300 characters). It also goes through `inGame.js`: a failed answer said again stands once, a card only once he has spoken, 900 → 876.25 for a bag of weed at 5% off, and back to 900 with Undo.
- Mended on the way: a word face to face made a barman somebody he is "in touch" with (`people.js`); now only texts and calls do.
- In Chromium: `scripts/space-age/talk-test/build.mjs <folder>`, then `try.mjs <folder>` (walks up, talks and walks on with the keyboard) and `shoot.mjs <folder> <pictures>`.
- Not checked: with a real AI; how fast it runs on a real graphics card.

Pictures: `pictures/`. The answers in them are examples written by hand.
