# Fate: London, Roboticist 6.3

Built from 6.2 by `build_roboticist_63.py` (kept outside the repo with the earlier builds). The one change: the next national election of 19 countries, as it stood on 1 January 2016, in each government's `nextElection` (the schedule format in `src/runtime/electionSchedule.js`). 6.2 had none, so no skip was ever told an election was due.

Before each time skip, `planElectionAttention` hands the skip the elections whose window falls in it (at most 10 a skip). The skip is told to hold each as an event with its result and set the next date (`describeElectionAttention`). Nothing enforces it afterwards: an election a skip leaves unheld is raised again as overdue in the next.

| Country | Kind | Date or window |
|---|---|---|
| Taiwan | head of state | 2016-01-16 |
| Iran | legislative | 2016-02-26 |
| Ireland | legislative | 2016-02-01 to 2016-04-08 |
| South Korea | legislative | 2016-04-13 |
| Austria | head of state | 2016-04-24 |
| Philippines | head of state | 2016-05-09 |
| Japan | legislative | July 2016 |
| Russia | legislative | 2016-09-18 |
| United States | head of state | 2016-11-08 |
| Australia | legislative | 2016-08-06 to 2017-01-14 |
| Netherlands | legislative | March 2017 |
| France | head of state | 2017-04-23 to 2017-05-07 |
| Germany | legislative | 2017-08-27 to 2017-10-22 |
| Italy | legislative | 2018-02-01 to 2018-05-31 |
| Mexico | head of state | 2018-07-01 |
| Brazil | head of state | 2018-10-07 |
| India | legislative | 2019-04-01 to 2019-05-31 |
| Canada | legislative | 2019-10-21 |
| United Kingdom | legislative | 2020-05-07 |

Where only a window was fixed on that day, the window is given, not the date history later chose. Snap elections (Australia's of July 2016, Britain's of 2017) are the story's to call, and its answer supersedes the scheduled one.

Not included: Spain (its December 2015 result was unresolved on 1 January 2016), the London mayoral and Scottish elections of May 2016 (not national), and the EU referendum (not an election).

Tests: `src/runtime/roboticist63.test.js`.
