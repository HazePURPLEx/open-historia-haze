# Science that counts

*For HazePURPLEx, 24 December, 01:52: "work on improving the science system later which its actually impact to the player perhaps advanced research adn tech that can effect the game". Claude A. On `feature/science-that-counts`, for him to look at before it goes in.*

**Before:** a discovery raised its field's own bar, or a figure of the old country sheet that no war and no country has read since the rework. Robotics did nothing for the Workshop, Energy Weapons nothing for his soldiers, Product Manufacturing nothing for his companies.

**Now** everything he has found is at work, for good (`src/runtime/techAtWork.js`), and so is what his own numbers say he knew already. Only for the better: nothing costs or punishes. Found in the middle of a long skip, it helps the research after it at once, and his companies and wars from the next skip.

| Field | What it does | Ten points of it |
|---|---|---|
| Body | heals faster; training does more | 40% faster; 30% more |
| Mind | research goes faster (a course still ends on its day) | 20% |
| Social | name, charm, influence, connections rise faster | 30% |
| Money | his companies cost less, grow faster | 10% less; 15% faster |
| Craft | Workshop builds faster; factories make more for less; robots fight better | 40%; 20% and 8%; 15% |
| Shadow | suspicion falls faster, rises more slowly | 40% |
| The Vault | all his own soldiers and robots fight and hold better | 20% |

Points: the highest tier found in a field in full, each further one three quarters of the last. Two tier 4s and a tier 2 are about eight. Some of the tree's technologies do one thing more, by their exact names (`OWN`): Robotics, Energy Weapons, Lattice Warden Armour, Fusion Core Restoration, Product Manufacturing, Lobbying and so on. A field nobody has heard of makes things (Craft).

**Ten that did next to nothing, and what each does now:** Self-Defence (guards hold 20% better), Firearms Training (guards fight 20% better), Strategic Thinking (all his soldiers 10% better), A Second Language and Polyglot (companies abroad grow 10% and 25% faster), Style and Grooming (charm rises 25% faster), Persuasion (his part in a vote counts 15% more), Community Organising (movements grow 25% faster), Practical Trade (Workshop parts 15% cheaper), Computing (businesses online grow 10% faster).

**And the fourteen after them:** Basic Fitness (training 15% more), Community Coaching (leadership), Screen Performance (Public profile), Patient Advocacy (reputation), Investigative Reporting (connections) and Ring Precision (control of the ring), each rising 25% faster; Music Production (music, 25%), Expert Author (books, 50%) and Professional Qualification (firms that work for clients, 25%) growing faster; Investing (investors offer 15% more); Basic Tradecraft and Driving Mastery (suspicion falls 10% and 15% faster); Advanced Combat (soldiers wear down 20% more slowly) and Pilot's Licence (they advance 15% faster). Medical Skill and Clinical Research also have his soldiers recover 50% faster in a war, since a healing power of his hides most of what they do for him; the screen says so beside it.

**His soldiers** are his guards, robots and units, on whichever side of a war they stand. A country's own army, one he leads or any other, is the better for a weapon he shares with it (up to 20 points of its quality, as a contract for its army gives), but never against his own.

**Shared with a country** (Science, Discoveries, "Share with a country…", or `[SCIENCE] share` as before): that country's own numbers move to it at their own pace, as they do to a company of his or a contract, up to 20 on a part; and it depends on him, which counts in My standing and in taking it over. Only what he has found, from the day he shares it, until he stops (the ✕ beside the country).

**The AI is sent nothing new:** measured on Fate 6.7, every block is the same length, with other numbers in it. **Saves:** one with nothing found goes on exactly as it did (Fate 6.5, 6.6 and 6.7, old code against new). One small thing is kept, only once something is found: the part of a rise that is less than a whole point (`person.owed`), so that many small rises come to as much as one big one. **Tests:** `techAtWork.test.js` (26).
