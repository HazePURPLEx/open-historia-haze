# Will it all play together?

Dec 28, 2026 · the owner

Yes, and most of it already sits in one game. This evening everything was put together for the first time: flying, your ship designs, landing, open planets, walking, weapons, talking, the alien races, live time, sound, Dev mode and the ten superweapons. It builds. What’s missing is the joints between them, and each one now has a Claude on it. It isn’t in your version yet.

## One trip, step by step

| Step | In the joined game now | Still missing | Who does it |
| --- | --- | --- | --- |
| Buy or design a ship | Works, paid from your own money | Nothing |  |
| Fly to another world | Works | The Earth stops while you fly. It should just carry on | Make Earth play like space |
| Swap between ship, map and menus | Only out of the ship and back in | M for the map, Tab for your menus | Create flyable ships that shoot |
| Land | The screen goes dark and the base’s page opens | The real way down, anywhere on the world | Fly from space to the ground |
| Walk in your own city | Test pages only, with made-up cities | Your real city from your save | Bring space colonies to life |
| Use your own things and weapons | You can buy and own them. The game’s own Things screen opens on a walk, on the test page | The walk in the game | Add weapons you carry |
| Talk to people | Connected to your real people, cash and the AI | The walk in the game, and one mistake being mended | Talk to people in your colonies |
| What you do there counts | Buying counts | Deaths and lost domes don’t change your colony yet | Add weapons you carry |
| Meet other peoples | They’re on the map, with their home worlds | Meeting them while you fly, and landing on their worlds | Design alien races to meet |
| Go anywhere the same way | The map, the Atlas, Space and the walk each have their own way in | One way: zoom in, press a place, go there | Connect all the gameplay systems |

## What was there twice

These are settled, so nothing gets counted or drawn twice:

- **Time.** The Earth ran on its own clock, space on another, and the walk had no hour at all. Now one clock runs everything.
- **People in a city.** Three parts each made their own. Now it’s one list: the people you know, the dealer and those who live there.
- **Walking.** Landing and the city page each had their own walk. It becomes one.
- **Gravity.** Two lists of how hard each world pulls. One stays.

## The order

1. The Windows version that’s in its tests now: Dev mode, superweapons, sound, slower climb, steady camera
2. Flying and your ship designs
3. One clock for Earth and space
4. M and Tab
5. The way down, and walking in your own city with your own things
6. Talking, weapons on foot, and what happens there counting
7. The other peoples
8. One way to get anywhere

The whole trip then gets played in one game before you get it. You see every limit you didn’t ask for before a part goes in.

## The engine and the scenario

You’re right that they’re different things, so the engine was checked for places where it assumes Fate. Its space side also runs without Fate’s people and story, in 1900 or 2300 (tried on the game’s sums, not played yet). These places still need fixing:

- **Playing a country, most of Space is missing.** Research, Fleets and Factions aren’t shown, and prices are only taken from a person’s own money, so a country pays nothing.
- **Every game starts with nothing in space,** even one set in 2300. A scenario has no way to say “you begin with a ship” or “you already have a colony”.
- **You can’t just be a pilot.** Buying a ship needs research and a launch site of your own. That’s a rule you can delete, but a scenario should be able to start differently.
- **You can only walk in cities you own.** Somebody without a colony has no city to visit.
- **Prices in space are always in pounds,** whatever money the scenario uses.
- **Live time only works in games about one person,** not yet when you play a country.
