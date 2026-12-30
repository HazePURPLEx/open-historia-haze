# An event in France shows France (30 December 2026)

An event placed in France moved the map to the Kerguelen islands, between Africa and Antarctica; so did a press on "France" on the event's card. Left before, right after:

![before and after](an-event-in-france.jpg)

`eventFocus.js` `combineFocusBounds` groups a country's regions by where they lie and frames the biggest group. "Biggest" was the area of the regions' boxes. "Archipel des Kerguelen" is one region of islands far apart, so its box of 26 by 15 degrees is nearly all sea, and larger than all of mainland France. Now a group is weighed by that area times its number of regions. The older case, small islands cut into many regions, still comes out right (its test is unchanged).

Compared for every country that holds land in a game of March 2019 (202): only France's frame changes.

**What the AI reads:** nothing new. **Limits:** none.

Checked: one new test, which fails without the change; seen in the game with a week's skip and an event in France. Search and the country's card were right before and are untouched.
