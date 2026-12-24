# Science that counts

*For HazePURPLEx, 24 December, 01:52: "work on improving the science system later which its actually impact to the player perhaps advanced research adn tech that can effect the game". Claude A. On `feature/science-that-counts`, for him to look at before it goes in.*

**Before:** a discovery raised its field's own bar, or a figure of the old country sheet that no war and no country has read since the rework. Robotics did nothing for the Workshop, Energy Weapons nothing for his soldiers, Product Manufacturing nothing for his companies.

**Now** everything he has found is at work, for good, from its day (`src/runtime/techAtWork.js`). Only for the better: nothing costs or punishes.

| Field | What it does | Ten points of it |
|---|---|---|
| Body | heals sooner; training does more | 40% sooner; 30% more |
| Mind | research and study go faster | 20% |
| Social | name, charm, influence, connections rise faster | 30% |
| Money | his companies cost less, grow faster | 10% less; 15% faster |
| Craft | Workshop builds sooner; factories make more for less; robots fight better | 40%; 20% and 8%; 15% |
| Shadow | suspicion falls faster, rises more slowly | 40% |
| The Vault | all his own soldiers and robots fight and hold better | 20% |

Points: the highest tier found in a field in full, each further one three quarters of the last. Two tier 4s and a tier 2 are about eight. Some of the tree's technologies do one thing more, by their exact names (`OWN`): Robotics, Energy Weapons, Lattice Warden Armour, Fusion Core Restoration, Product Manufacturing, Lobbying and so on. A field nobody has heard of makes things (Craft).

**Shared with a country** (Science, Discoveries, "Share with a country…", or `[SCIENCE] share` as before): that country's own numbers move to it at their own pace, as they do to a company of his or a contract, up to 20 on a part; and it depends on him, which counts in My standing and in taking it over. Only what he has found, from the day he shares it, for as long as he does.

**The AI is sent nothing new.** Saves: nothing kept that wasn't; what is worked out is worked out each time. **Tests:** `techAtWork.test.js` (14).
