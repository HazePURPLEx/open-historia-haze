/*! Open Historia — Britain's twelve regions in January 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Real figures, each looked up (docs/integration/regions/plan.md, "Britain's start"):
//   people   mid-2015, the ONS (England's by region: what it makes in all over what it makes a head)
//   out      out of work, %, November 2015 to January 2016, the ONS regional labour market, March 2016
//   made     made per person a year, GBP: gross value added a head, 2015, the ONS
//   parties  votes at the general election of 7 May 2015, %, electionresults.parliament.uk
//   seats    won that day, 650 in all: 330 Conservative, 232 Labour (as the board has them, Claude A, 23 December 2026)
//   leave, remain  votes counted on 23 June 2016, the Electoral Commission
// `towns`: what its card says it is. Another country with figures of its own is a file like this one and a line in real.js.
export const BRITAIN = Object.freeze({
  country: "United Kingdom", capital: "London",
  // How the parties stood in all of it as 2016 began: what they have now, beside this, is how each has done since.
  parties: { Conservatives: 37, Labour: 30, UKIP: 13, "Lib Dems": 8, SNP: 5 },
  provinces: {
    "South East": { people: 8.95e6, out: 3.8, made: 27847, towns: "Southampton, Portsmouth, Brighton, Oxford", parties: { Conservatives: 50.8, Labour: 18.3, UKIP: 14.7, "Lib Dems": 9.4, Greens: 5.2 }, seats: { Conservatives: 78, Labour: 4, Greens: 1, Others: 1 }, leave: 2567965, remain: 2391718 },
    London: { people: 8.67e6, out: 6.3, made: 43629, towns: "The capital", parties: { Conservatives: 34.9, Labour: 43.7, UKIP: 8.1, "Lib Dems": 7.7, Greens: 4.9 }, seats: { Conservatives: 27, Labour: 45, "Lib Dems": 1 }, leave: 1513232, remain: 2263519 },
    "North West": { people: 7.17e6, out: 4.9, made: 21867, towns: "Manchester, Liverpool, Blackburn", parties: { Conservatives: 31.2, Labour: 44.6, UKIP: 13.6, "Lib Dems": 6.5, Greens: 3.2 }, seats: { Conservatives: 22, Labour: 51, "Lib Dems": 2 }, leave: 1966925, remain: 1699020 },
    "East of England": { people: 6.08e6, out: 3.6, made: 23970, towns: "Norwich, Cambridge, Peterborough, Ipswich", parties: { Conservatives: 49, Labour: 22, UKIP: 16.2, "Lib Dems": 8.2, Greens: 3.9 }, seats: { Conservatives: 52, Labour: 4, "Lib Dems": 1, UKIP: 1 }, leave: 1880367, remain: 1448616 },
    "West Midlands": { people: 5.75e6, out: 5.4, made: 20826, towns: "Birmingham, Coventry, Stoke-on-Trent", parties: { Conservatives: 41.8, Labour: 32.9, UKIP: 15.7, "Lib Dems": 5.5, Greens: 3.3 }, seats: { Conservatives: 34, Labour: 25 }, leave: 1755687, remain: 1207175 },
    "South West": { people: 5.47e6, out: 3.8, made: 23031, towns: "Bristol, Plymouth, Bournemouth, Swindon", parties: { Conservatives: 46.9, Labour: 17.8, UKIP: 13.7, "Lib Dems": 15.2, Greens: 6 }, seats: { Conservatives: 51, Labour: 4 }, leave: 1669711, remain: 1503019 },
    Yorkshire: { people: 5.39e6, out: 6.1, made: 20351, towns: "Leeds, Sheffield, Hull, York", parties: { Conservatives: 32.7, Labour: 39.3, UKIP: 16.1, "Lib Dems": 7.1, Greens: 3.5 }, seats: { Conservatives: 19, Labour: 33, "Lib Dems": 2 }, leave: 1580937, remain: 1158298 },
    Scotland: { people: 5.37e6, out: 6.1, made: 23685, towns: "Glasgow, Edinburgh, Aberdeen, Dundee", parties: { Conservatives: 14.9, Labour: 24.3, SNP: 50, UKIP: 1.6, "Lib Dems": 7.5, Greens: 1.3 }, seats: { Conservatives: 1, Labour: 1, "Lib Dems": 1, SNP: 56 }, leave: 1018322, remain: 1661191 },
    "East Midlands": { people: 4.68e6, out: 4.4, made: 20929, towns: "Nottingham, Leicester, Derby, Lincoln", parties: { Conservatives: 43.5, Labour: 31.7, UKIP: 15.8, "Lib Dems": 5.6, Greens: 3 }, seats: { Conservatives: 32, Labour: 14 }, leave: 1475479, remain: 1033036 },
    Wales: { people: 3.1e6, out: 5.2, made: 18002, towns: "Cardiff, Swansea, Newport, Wrexham", parties: { Conservatives: 27.2, Labour: 36.9, UKIP: 13.6, "Plaid Cymru": 12.1, "Lib Dems": 6.5, Greens: 2.6 }, seats: { Conservatives: 11, Labour: 25, "Lib Dems": 1, "Plaid Cymru": 3 }, leave: 854572, remain: 772347 },
    "North East": { people: 2.62e6, out: 7.8, made: 18927, towns: "Newcastle, Sunderland, Middlesbrough, Durham", parties: { Conservatives: 25.3, Labour: 46.9, UKIP: 16.7, "Lib Dems": 6.5, Greens: 3.6 }, seats: { Conservatives: 3, Labour: 26 }, leave: 778103, remain: 562595 },
    "Northern Ireland": { people: 1.85e6, out: 6, made: 18584, towns: "Belfast, Derry, Lisburn", parties: { DUP: 25.7, "Sinn Féin": 24.5, "Ulster Unionists": 16, SDLP: 13.9, Alliance: 8.6, UKIP: 2.6, Conservatives: 1.3 }, seats: { DUP: 8, "Sinn Féin": 4, SDLP: 3, "Ulster Unionists": 2, Others: 1 }, leave: 349442, remain: 440707 },
  },
  // How many live in a city, where the count behind the others is an old one: London's as its region.
  cities: { London: 8.67e6 },
  // Other names a place in it goes by: counties, boroughs, and towns the map has under another.
  names: {
    "South East": ["Kent", "Surrey", "Sussex", "East Sussex", "West Sussex", "Hampshire", "Berkshire", "Buckinghamshire", "Oxfordshire"],
    London: ["Greater London", "City of London", "Westminster", "Camden", "Islington", "Hackney", "Tower Hamlets", "Greenwich", "Lewisham", "Southwark", "Lambeth", "Wandsworth", "Hammersmith", "Fulham", "Kensington", "Chelsea",
      "Barnet", "Brent", "Ealing", "Hounslow", "Richmond", "Kingston", "Merton", "Sutton", "Bromley", "Bexley", "Havering", "Barking", "Dagenham", "Redbridge", "Newham", "Waltham Forest", "Haringey", "Enfield", "Harrow", "Hillingdon", "Shoreditch", "Mayfair"],
    "North West": ["Cheshire", "Lancashire", "Cumbria", "Merseyside", "Greater Manchester"],
    "East of England": ["East Anglia", "Essex", "Norfolk", "Suffolk", "Cambridgeshire", "Hertfordshire", "Bedfordshire"],
    "West Midlands": ["Birmingham", "Warwickshire", "Staffordshire", "Shropshire", "Worcestershire", "Herefordshire", "Black Country"],
    "South West": ["Cornwall", "Devon", "Somerset", "Dorset", "Wiltshire", "Gloucestershire", "Bath"],
    Yorkshire: ["Yorkshire and the Humber", "Humber", "Humberside", "North Yorkshire", "South Yorkshire", "West Yorkshire", "East Yorkshire"],
    "East Midlands": ["Derbyshire", "Nottinghamshire", "Leicestershire", "Lincolnshire", "Northamptonshire", "Rutland"],
    "North East": ["Newcastle", "Northumberland", "County Durham", "Tyneside", "Tyne and Wear", "Teesside"],
    "Northern Ireland": ["Ulster", "Londonderry"],
  },
  // Whose vote each of the calendar's is, by its id: by region, or a province's own.
  votes: { election: { parties: true, cast: ["leave", "remain"] }, "gb-general-2017": { parties: true, cast: ["leave", "remain"] }, "gb-general-2019": { parties: true, cast: ["leave", "remain"] }, "gb-general-2024": { parties: true, cast: ["leave", "remain"] }, "eu-referendum-2016": { sides: { Leave: "leave", Remain: "remain" } }, "london-mayor-2016": { only: ["London"] } },
});
