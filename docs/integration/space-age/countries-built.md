# The space age: the countries' programmes (147), and the Earth after 2025 (154)

**27 December 2026 · Helper Two · `claude/project-thread-gd8lma`.** Built on `space/age`, with `b068d6402` (colonies, and the fleets seen flying) merged in.

## For the owner
Space has a **Countries** page: how far each has come, from satellites to people on Mars. They do what they really did, on the day they did it, and go on slowly after that, never a step you couldn't take yourself. Give one a space technology of yours and it goes a step further within the year, and needs you. Now and then one asks for places on your rockets or room at your base: sell it, give it, or say no.

After 2025 nothing had to be added. Elections come up by themselves, and whoever the story puts in office takes over and stays.

![The countries](countries-page.webp)

## What changed
- `runtime/space/age/programmeRows.js`, `programmes.js`: what really happened, and the rules (the part `countries`). Where each day was looked up: [programmes-checked.md](programmes-checked.md).
- `Game/Space/CountriesPage.jsx`, `countries.css`: the page. `openSpace({ others: true })` opens it. **Give it to a country** is on a found technology's card too.
- `waiting.js`, `grip.js`, `techAtWork.js`: what they ask is counted with everything else that waits for him, what they have of him counts in "What you hold over them", and a technology given here works for them as one shared from Science does.
- `spaceView.js`, `skyScene.js`: the International Space Station and China's own go round the Earth, from the days they were lived in.
- The notice `2026-12-space-age` has a page of theirs, `lands`.
- `age/parts.js`: `onDay` is given `room(world)`, how many more things may be asked of him this month. Use it for any ask of yours, and never import `waiting.js` in a part.
- `votesLater.test.js`: leaders put in office after the last real year stay.

![The notice](notice-countries.webp)

## Picks he may want otherwise
- **How fast they go:** real history up to today, then their own plans (America on the Moon in 2028, China in 2030, India's first crew in 2028), then about twelve years a step. Only the 22 with a programme go on by themselves; the rest stay at satellites unless he helps.
- **Asks:** one at the most every three months, only while there is room among what waits for him and never more than two open. A no isn't asked again for three years, and nothing else comes of it.
- **Prices, a first guess:** £4m a month for rides, £9m for room at his base. Given for nothing, they need him half as much again.
- **Giving and stopping:** what a country has done with his help stays done. A technology shared on the Science screen and then stopped takes its step back; one given on the Space screen doesn't.
- News of a country's step only where people go up or further, or where he helped.

## The Earth after 2025
- Every skip already lets the story name who holds an office, and already lists the elections due. In January 2030 the list held America's, France's and Germany's, all overdue.
- Played with the pretend AI from 1 January 2030: it named a new president of America and of France and a new prime minister of Japan. All three took office, and still held it after two more skips, in May 2031.
- So no line was added for the AI.

## Tests
- Full suite: the 23 known failures, and 80 more in the first run, all one cause: the countries' file loaded `waiting.js`, which closed a ring of imports round `warRecord.js`. It now asks for nothing in that ring (`withThe.js` is a file of its own, and `settle.js` hands each part `room`). Those 80 were run again and pass, with the space, waiting, grip, office and Net tests. The full suite was not run a second time. After the merge the same 80 and the space tests were run again and pass, and the Space screen and the notice were looked at.
- Ten years in one skip, by the month and by the week come to the same steps, asks and money (`programmes.test.js`).
- Played: Life Support given to Japan, a skip to 5 May 2016, Brazil's ask answered with a sale, no errors on the page.
- AI requests: none of the technologies, countries' steps, asks or sales is in what a skip sent.

## Open
- **Power and metal:** a country can't ask for either yet. That waits for `sales.js` from 146 (`withSale`, `needsFromSpace`); each is then one more entry in `KINDS`.
- **Gates** come with 149.
- Not played by me: an old save, and Undo.
- In a game that begins in 2016 the pretend AI was not run all the way to 2030: the days between were worked out by the game's own rules, without a story.
