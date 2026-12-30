# Who left their job (30 December 2026)

Lives were run to 2046 in Britain, America and Germany, month by month. Nothing stopped or slowed, and no figure went wrong. The people a country's politics page lists were read in 2016, 2017, 2021 and 2030.

They were written on the first day, and only a great vote moved them on. So in 2030 the page still had Theresa May as Home Secretary, Boris Johnson as an MP, Manuel Valls as Prime Minister of France, Dmitry Medvedev as Prime Minister of Russia, Frank-Walter Steinmeier as Foreign Minister though he is head of state, and Jeremy Corbyn as Leader of the Opposition while his party governed under somebody else.

`runtime/inPower/known.js` now goes by the country's own record:

- whoever led the country in this game and doesn't now "Was Prime Minister" (`rostra.left`, which the game kept already);
- the government and the state are headed by whom the record has there, and whoever followed Valls, Medvedev or Li Keqiang is on the page with that title (`heads`, `inPower/index.js`);
- whoever led a party on the first day leads it until the record says somebody else does.

They count as much as a former leader did already (3 of 5), a head of state as before (2).

`rostraNetwork.js` kept the last 60 who stopped leading a country. In ten years of history some 350 do, so from about 2018 Barack Obama and David Cameron lost their "Former" on the network once a game was loaded. 600 are kept, and a list is looked over once.

For the owner to say: the ministers under them (George Osborne, Wolfgang Schäuble, Bernard Cazeneuve and others) stand still in 2016, as nothing in the record says who followed. New ones would have to be written for the years after.

![The Power page in January 2030, before and after](who-left-their-job.jpg)

Tests: pretend AI only.
