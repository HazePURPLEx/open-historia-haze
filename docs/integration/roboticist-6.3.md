# Fate: London, Roboticist 6.3

Built from 6.2 by `build_roboticist_63.py` (kept outside the repo with the earlier builds). The one change: the next national election of 27 countries, as it stood on 1 January 2016, in each government's `nextElection` (the schedule format in `src/runtime/electionSchedule.js`). 6.2 had none, so no skip was ever told an election was due.

Before each time skip, `planElectionAttention` hands the skip the elections whose window falls in it (at most 12 a skip). The skip is told to hold each as an event with its result and set the next date (`describeElectionAttention`). Nothing enforces it afterwards: an election a skip leaves unheld is raised again as overdue in the next.

| Country | Kind | Date or window |
|---|---|---|
| Portugal | head of state | 2016-01-24 |
| Taiwan | head of state | 2016-01-16 |
| Iran | legislative | 2016-02-26 |
| Ireland | legislative | 2016-02-01 to 2016-04-09 |
| Peru | head of state | 2016-04-10 |
| South Korea | legislative | 2016-04-13 |
| Austria | head of state | April to May 2016 |
| Philippines | head of state | 2016-05-09 |
| Vietnam | legislative | 2016-05-22 |
| Japan | legislative | July 2016 |
| Russia | legislative | 2016-09-18 |
| United States | head of state | 2016-11-08 |
| Australia | legislative | 2016-08-06 to 2017-01-14 |
| Netherlands | legislative | March 2017 |
| France | head of state | April to May 2017 |
| Kenya | head of state | 2017-08-08 |
| Germany | legislative | 2017-08-27 to 2017-10-22 |
| Argentina | legislative | 2017-10-22 |
| Italy | legislative | 2018-02-01 to 2018-05-20 |
| Colombia | legislative | 2018-03-11 |
| Egypt | head of state | March to May 2018 |
| Pakistan | legislative | 2018-06-01 to 2018-07-30 |
| Mexico | head of state | 2018-07-01 |
| Brazil | head of state | 2018-10-07 |
| India | legislative | 2019-04-01 to 2019-05-31 |
| Canada | legislative | 2019-10-21 |
| United Kingdom | legislative | 2020-05-07 |

Where only a window was fixed on that day, the window is given, not the date history later chose. Snap elections (Australia's of July 2016, Britain's of 2017) are the story's to call, and its answer supersedes the scheduled one.

Not included: Spain (its December 2015 result was unresolved on 1 January 2016), the London mayoral and Scottish elections of May 2016 (not national), and the EU referendum (not an election).

Astra 2's review (2026-12-20) corrected Austria, Ireland, France and Italy to what was known on 1 January 2016, and added Portugal, Peru, Vietnam, Kenya, Argentina, Colombia, Pakistan and Egypt.

Astra 1's review (2026-12-20) found that in a one-person life the skip's held election was thrown away: a life skip keeps no country's politics unless an order of the player's causes it. Now an election handed to the skip is the one exception: its event's political record operations for that country stand (`lifeOrderLevers.js` LIFE_ELECTION_RULE), and the skip's answer format and levers keep them while one is due. Any other country's politics in a life skip still go. The same review corrected two starting heads of government: Taiwan's (Mao Chi-kuo) and Iceland's (Sigmundur Davíð Gunnlaugsson).

Astra 2's second review (2026-12-20) corrected the governments of 1 January 2016 in 14 countries: full coalitions for Australia, Brazil, France, India, Indonesia (without Golkar, which came over on 25 January; with PAN, which joined in September 2015), Italy, Bulgaria and Ireland; caretakers in Croatia (Milanović's coalition until 22 January), Latvia and Spain; Luxembourg's government named Bettel–Schneider; Romania's Cioloș cabinet with no governing party; and South Korea's People's Party taken out until its founding on 2 February 2016.

Tests: `src/runtime/roboticist63.test.js`, `src/Game/AI/lifeOrderLevers.test.js`.
