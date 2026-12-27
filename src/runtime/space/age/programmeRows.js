/*! Open Historia — what the countries have really done in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every day here was looked up on 27 December 2026, and docs/integration/space-age/programmes-checked.md has the page it came from. What couldn't
// be found was left out. Pure.
//
//   ROWS   [country, [day, how far it had come by then (programmes.js PROGRAMME_STEPS), what it had done], …]: those with a programme of their own
//   FIRSTS [country, the day its first satellite went up]: everybody else who has one
//   PLANS  what those who say when mean to do next: { country: { step: day } }
export const ROWS = Object.freeze([
  ["United States", ["1958-02-01", 2, "Flies its own rockets."], ["1962-02-20", 3, "Takes its own people into orbit."], ["2012-01-01", 3, "Its people live on the International Space Station, and ride there on Russian rockets."], ["2020-05-30", 3, "Takes its people to the Station in ships of its own again."], ["2026-04-11", 3, "Four people went round the Moon and back in April 2026, the first since 1972."]],
  ["Russia", ["1957-10-04", 2, "Flies its own rockets."], ["1961-04-12", 3, "Takes its own people into orbit."], ["2012-01-01", 3, "Its rockets carry everybody who goes to the International Space Station."], ["2020-05-30", 3, "Its people live on the International Space Station, with America's."]],
  ["Soviet Union", ["1957-10-04", 2, "Flies its own rockets."], ["1961-04-12", 3, "Takes its own people into orbit."]],
  ["China", ["1970-04-24", 2, "Flies its own rockets."], ["2003-10-15", 3, "Takes its own people into orbit."], ["2013-12-14", 3, "Takes its own people into orbit, and has landed a rover on the Moon."], ["2019-01-03", 3, "Has landed on the far side of the Moon, where nobody had before."], ["2021-06-17", 3, "Its people live on a station of its own."], ["2022-11-03", 3, "Its own station is finished, with people always aboard."]],
  ["France", ["1965-11-26", 2, "Flies its own rockets."], ["1979-12-24", 2, "Europe's rockets go up from its own land, at Kourou."], ["2024-07-09", 2, "Europe's new rocket, Ariane 6, goes up from Kourou."]],
  ["Japan", ["1970-02-11", 2, "Flies its own rockets."], ["2024-01-19", 2, "Flies its own rockets, and has landed a craft on the Moon."]],
  ["India", ["1975-04-19", 1, "Its first satellite went up on a Soviet rocket."], ["1980-07-18", 2, "Flies its own rockets."], ["2014-09-24", 2, "Flies its own rockets, and has a craft round Mars."], ["2023-08-23", 2, "Has landed near the Moon's south pole, where nobody had before."]],
  ["Israel", ["1988-09-19", 2, "Puts up small satellites on its own rocket."]],
  ["Iran", ["2005-10-27", 1, "Its first satellite went up on somebody else's rocket."], ["2009-02-02", 2, "Puts up small satellites on its own rocket."]],
  ["North Korea", ["2012-12-12", 2, "Has put one small satellite up on its own rocket."], ["2023-11-21", 2, "Has put up a satellite to watch from."]],
  ["Italy", ["1964-12-15", 1, "Its first satellite went up on an American rocket."], ["2012-02-13", 2, "Builds most of Vega, Europe's small rocket."]],
  ["South Korea", ["1992-08-10", 1, "Its first satellite went up on somebody else's rocket."], ["2013-01-30", 1, "Has put a satellite up, on a rocket whose first stage was Russian."], ["2022-06-21", 2, "Flies a rocket that is all its own."]],
  ["Germany", ["1969-11-08", 1, "Builds satellites, and a part of what Europe flies."], ["2026-09-05", 2, "A company of its own has reached orbit."]],
  ["United Kingdom", ["1962-04-26", 1, "Its first satellite went up on an American rocket."], ["1971-10-28", 1, "Put one satellite up on its own rocket, in 1971, and gave rockets up."], ["2015-12-15", 1, "Builds satellites, and has one of its own on the International Space Station."], ["2016-06-18", 1, "Builds satellites. It put one up on its own rocket, in 1971, and gave rockets up."]],
  ["Ukraine", ["1995-08-31", 1, "Builds rockets that others launch."]],
  ["Canada", ["1962-09-29", 1, "Has had satellites since 1962, on others' rockets."], ["2026-04-11", 1, "One of its own went round the Moon with the Americans in April 2026."]],
  ["Brazil", ["1985-02-08", 1, "Has satellites, and a launch site near the Equator."]],
  ["Australia", ["1967-11-29", 1, "Has satellites, on others' rockets."]],
  ["Spain", ["1974-11-15", 1, "Has satellites, and a part in what Europe flies."]],
  ["Saudi Arabia", ["1985-02-08", 1, "Has satellites, on others' rockets."], ["2023-05-21", 1, "Bought two of its people a trip to the International Space Station."]],
  ["Turkey", ["1994-08-10", 1, "Has satellites, on others' rockets."], ["2024-01-18", 1, "Its first person has been to the International Space Station."]],
  ["United Arab Emirates", ["2000-10-21", 1, "Has satellites, on others' rockets."], ["2019-09-25", 1, "Its first person has been to the International Space Station."], ["2021-02-09", 1, "Has a craft round Mars, sent on a Japanese rocket."]],
  ["New Zealand", ["2018-01-21", 2, "Rockets go up from Mahia, built by a company it shares with America."]],
]);
export const FIRSTS = Object.freeze([
  ["Netherlands", "1974-08-30"], ["Indonesia", "1976-07-08"], ["Bulgaria", "1981-08-07"], ["Mexico", "1985-06-17"], ["Sweden", "1986-02-22"], ["Philippines", "1987-03-20"], ["Luxembourg", "1988-12-11"], ["Argentina", "1990-01-22"], ["Pakistan", "1990-07-16"],
  ["Portugal", "1993-09-26"], ["Thailand", "1993-12-18"], ["Czech Republic", "1995-08-02"], ["Malaysia", "1996-01-13"], ["Norway", "1997-05-20"], ["Egypt", "1998-04-28"], ["Singapore", "1998-08-25"], ["Taiwan", "1999-01-27"], ["South Africa", "1999-02-23"], ["Denmark", "1999-02-23"],
  ["Georgia", "1999-07-17"], ["Belgium", "2001-10-22"], ["Morocco", "2001-12-10"], ["Algeria", "2002-11-28"], ["Greece", "2003-05-13"], ["Nigeria", "2003-09-27"], ["Kazakhstan", "2006-06-17"], ["Colombia", "2007-04-17"], ["Mauritius", "2007-12-21"], ["Vietnam", "2008-04-18"],
  ["Venezuela", "2008-10-29"], ["Afghanistan", "2008-12-20"], ["Switzerland", "2009-09-23"], ["Hungary", "2012-02-13"], ["Poland", "2012-02-13"], ["Romania", "2012-02-13"], ["Belarus", "2012-07-22"], ["Azerbaijan", "2013-02-07"], ["Austria", "2013-02-25"], ["Ecuador", "2013-04-26"],
  ["Estonia", "2013-05-07"], ["Qatar", "2013-08-29"], ["Peru", "2013-11-21"], ["Bolivia", "2013-12-20"], ["Lithuania", "2014-01-09"], ["Iraq", "2014-06-19"], ["Uruguay", "2014-06-19"], ["Turkmenistan", "2015-04-27"], ["Laos", "2015-11-20"], ["Finland", "2017-04-18"],
  ["Bangladesh", "2017-06-03"], ["Ghana", "2017-06-03"], ["Mongolia", "2017-06-03"], ["Latvia", "2017-06-23"], ["Slovakia", "2017-06-23"], ["Angola", "2017-12-26"], ["Costa Rica", "2018-04-02"], ["Kenya", "2018-04-02"], ["Bhutan", "2018-06-29"], ["Jordan", "2018-12-03"],
  ["Nepal", "2019-04-17"], ["Sri Lanka", "2019-04-17"], ["Rwanda", "2019-09-24"], ["Sudan", "2019-11-03"], ["Ethiopia", "2019-12-20"], ["Guatemala", "2020-03-07"], ["Slovenia", "2020-09-03"], ["Monaco", "2020-09-03"], ["Paraguay", "2021-02-20"], ["Myanmar", "2021-02-20"],
  ["Tunisia", "2021-03-22"], ["Kuwait", "2021-06-30"], ["Bahrain", "2021-12-21"], ["Armenia", "2022-05-25"], ["Moldova", "2022-07-15"], ["Uganda", "2022-11-07"], ["Zimbabwe", "2022-11-07"], ["Albania", "2023-01-03"], ["Oman", "2023-11-11"], ["Djibouti", "2023-11-11"],
  ["Ireland", "2023-12-01"], ["Senegal", "2024-08-16"], ["Croatia", "2024-12-21"], ["Botswana", "2025-03-15"], ["Montenegro", "2025-12-28"],
]);
// (America: "early 2028". China: "2029 or 2030". India: 2028. A plan is kept to only where he has found what it takes.)
export const PLANS = Object.freeze({ "United States": { 4: "2028-03-31" }, China: { 4: "2030-01-01" }, India: { 3: "2028-12-31" } });
export const CHECKED_TO = "2026-12-27";
