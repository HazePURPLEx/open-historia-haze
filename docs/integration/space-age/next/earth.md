# What the Earth's maps give space

As built, 27 December 2026. Test version only. Nothing of it is told to the AI.

## Backers (Political)
- A country where his grip is 40 or more backs him if he asks. It sends its people (more settlers a month, and each colony fills quicker) or puts its factories to work (ships, buildings and power stations cost less). Each one after the first adds a little less.
- His grip is read once, as a skip begins. Below 40 it stops the next day, he keeps all that came, and it begins again by itself.
- Where: the country's card on Political ("Backing you in space", there from the first day, saying what it takes), the colour "Space" at the top of Political, the country's card on the Space page, and "What you need next".
- Code: `age/backing.js` (the record and what it comes to), `age/backers.js` (who may be asked, the part), `Space/Backing.jsx`. Sizes: `BACKER_DIALS`. Another thing to send is one entry in `SENDS`.

## The launch site (Atlas)
- The nearer the equator, the less each launch costs: a quarter off at the equator, nothing north of 69 degrees. Land of his is a launch site.
- The list of sites says what each saves, the best first. While he chooses a spot on the map for something he buys, the map says what a rocket saves from there (`PoliticalMap/LaunchHere.jsx`).
- Code: `space/launchSite.js`. Sizes: `EARTH_DIALS`.

## Not built yet
- The port, and quicker break-ins on the Net with satellites up.
- What the AI is told of backers: off until the owner has seen the words and their size.
