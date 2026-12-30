# Nothing cut off in what he is worth

Mended:
- You > Overview: "Your companies' accounts", "Businesses (your share)" and long lines of money ended in dots; they run on to a second line now (`characterScreen.jsx`).
- You > Overview: long names of jobs, studies, powers, clothes and injuries were cut the same way ("Crane driver, Galway Har…"); they run on too.
- You and the bank: "lasts about 83262 months" reads 83,262. "Power control" at full level pushed its number over the edge of its card; a long name takes a second line now (`yourBars.css`).

The AI is told nothing new.

Checked: the tests that touch these files, and in the game: the lines and cards on You.

At 390 wide nothing on the page is cut off either. The full suite was not run.

The way from Power to the events is in pull request 212.

![What he is worth](power-reads-events.jpg)
