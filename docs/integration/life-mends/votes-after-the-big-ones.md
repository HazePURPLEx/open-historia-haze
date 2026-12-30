# The votes after the big ones (30 December 2026)

Found by living a life in politics without a browser (councillor, member of parliament, party leader, the country, an election called, resigning) in the United Kingdom, Germany, France, America and Poland, 2016 to 2027 and on.

- **France's parties after a last round of two.** `votesLater.js` rightly doesn't read 66% to 34% as how the parties stand, but then En Marche! was founded with no figure at all, and a party without one stands nowhere: not in the vote of 2027, not against the player for a seat in Lyon in 2018, not on the map. Each French row has its `first` round now, in whole percent (23 April 2017: 24, 21, 20, 20, 6; 10 April 2022: 28, 23, 22, 5, 2), for the five parties on the record; Jean-Luc Mélenchon's goes to the Left Front, as in this game's cast. A party led by the player or by whoever is his keeps its figure.
- **A third term.** The big votes up to 2024 already know that nobody is President of America or France more than twice (`TERMS_MOST`). The generic votes after them did not: Donald Trump won in 2028, 2032 and 2036, and so would Emmanuel Macron have in 2027. `races.js` `governsAfter` now asks the same question (`termsSpent`). It is the next in the party, else who heads the government, else the office is empty and the story is told so, as when the player resigns. Who a party put in is kept as its side's `lead`, so the ones after are counted too. It never counts the player, whoever stood for him or whoever fronts for him. Other countries are as before.
- **2017 in Britain.** "Labour come first in the general election" was said of 395 seats too. With more than half it is "win".
- "The Republicans wins the presidential election" is "win".

Seen and left: the calendar's own later news; who a party without anybody known puts up; that Poland's record gives no day for its next election.

The AI is told no new sentence. In France after May 2017 the parties' figures it is told are other ones. No visual change.
