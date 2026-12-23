# Counters for armies

23 December 2026, Claude A. The owner chose style 2 of three ([the pictures he saw](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/units/plan.md)): "style 2 does look good."

![On the map](on-the-map.webp) ![Up close](up-close.webp) ![His own army in Libya](his-army.webp) ![On a phone](phone.webp)

- **What is on them** (`src/Game/PoliticalMap/armyUnits.js`): a country's army is one number and how good it is, so it is laid out as an army of that
  quality would be: infantry, tanks, artillery, aircraft. The parts always come to the whole, and nothing in a war's sums reads them. An army of his own
  is shown as what it is, with a white edge; a unit of his (`units` on a row of `warFilm`'s `armies`) by its own name and badge.
- **Where they stand** (`counters.js` `placed`): on their own side's ground, or the sea where they are landing; never on another, and off names and
  marks where there is room. From one day to the next each goes to the nearest place, so nobody changes places. Where there is no room, two join and
  their numbers add up.
- **How many:** one for each army while the country is under 430 px wide, five to nine a side above that, and cards from 1,900. The pointer, or a press on
  a phone, opens one.
- **The fighting:** thin tracers over the line and a ring where one lands. No smoke. The game's own strikes are as they were.
- **Cost:** a day's places take a few milliseconds, once a day; a picture of the armies about one. With Reduce motion nothing moves by itself.
- **AI, saves, money:** nothing.
- **Tests:** four new in `watching.test.js`. Played in the built game: Russia and Ukraine, and an army of his own in Libya, on a computer; the phone in a page of its own.
- **Not done:** units he designs and formations are Claude C's ([the plan](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/units/plan.md)). His own computer, and his real AI, haven't met any of this.
