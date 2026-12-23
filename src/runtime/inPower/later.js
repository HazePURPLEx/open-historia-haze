/*! Open Historia — people in power as the game goes on © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The casts (britain.js and the rest) say who everybody was on 1 January 2016. What has a date in it, or hangs on a vote, moves on here:
//
//   from    [{ on: "2016-05-06", … }]: from that day, whatever happened. So it says nothing of how anything went
//   after   { "<vote id>": { "<side that won>": { … } } }: once that vote is settled in THIS game; "*" for whoever won
//
// Each is what changes of the person: role, wants, stuck, weight, leadsParty. Who leads a country is never here: that is the country's own record
// (known.js). Pure.
const EU = "eu-referendum-2016", MAYOR = "london-mayor-2016", WHITE_HOUSE = "us-president-2016", MP = "MP", STILL = "He has just lost London";
const heathrow = { wants: "No third runway at Heathrow", stuck: "His own government wants one" };
const america = (role, wants, stuck, won = null) => ({ from: [{ on: "2016-11-09", role, wants, stuck }], ...(won ? { after: { [WHITE_HOUSE]: won } } : {}) });
const elected = (wants, stuck) => ({ role: "President-elect", weight: 5, wants, stuck });

export const LATER = Object.freeze({
  "gb-cameron": { after: { [EU]: { Remain: { wants: "His party to stop fighting over Europe", stuck: "It has for thirty years" }, Leave: { wants: "The vote carried out without the country coming apart", stuck: "He asked for the other answer" } } } },
  "gb-may": { from: [{ on: "2016-12-01", wants: "Fewer people moving to Britain than were promised", stuck: "It's three times what was promised" }] },
  "gb-johnson": { after: { [MAYOR]: { "*": { role: "MP, and once Mayor of London", weight: 3 } }, [EU]: { "*": { wants: "A part in what comes next", stuck: "Half his party has the same idea" } } } },
  "gb-corbyn": { from: [{ on: "2016-08-01", wants: "An end to austerity, and his party behind him" }] },
  "gb-khan": { after: { [MAYOR]: { "Sadiq Khan": { role: "Mayor of London", weight: 4, wants: "Homes Londoners can pay for", stuck: "The land and the money are the government's" }, "Zac Goldsmith": { role: MP, weight: 2, wants: "Another way to the front", stuck: STILL } } } },
  "gb-goldsmith": { after: { [MAYOR]: { "Zac Goldsmith": { role: "Mayor of London", weight: 4, ...heathrow }, "Sadiq Khan": { role: MP, weight: 2, ...heathrow } } } },
  "gb-farage": { after: { [EU]: { Remain: { wants: "To be asked the question again", stuck: "The country has just answered it" }, Leave: { wants: "Out, and no half measures", stuck: "It isn't his to do" } } } },
  "gb-sturgeon": { from: [{ on: "2016-05-06", wants: "Scotland's own say, on Europe and on itself", stuck: "Westminster would have to agree" }] },
  "gb-whitcombe": { after: { [EU]: { Remain: { wants: "One quiet year", stuck: "There hasn't been one since she joined" }, Leave: { wants: "Somebody to say what leaving means", stuck: "Nobody who asked for it has written it down" } } } },
  "gb-donnelly": { after: { [EU]: { Leave: { wants: "The border left exactly as it is", stuck: "London has found out that there is one" } } } },
  "gb-bellamy": { after: { [EU]: { "*": { wants: "To be asked to stand for leader", stuck: "Everyone he hasn't offended is a friend of someone he has" } } } },

  "us-obama": { from: [{ on: "2017-01-21", role: "President until 2017", weight: 3, wants: "What he did not undone", stuck: "It isn't his to defend any more" }] },
  "us-biden": { from: [{ on: "2017-01-21", role: "Vice President until 2017", weight: 2, wants: "A great push to cure cancer", stuck: "It needs a government behind it" }] },
  "us-clinton": america("Once Secretary of State, and Senator for New York", "Women in every room where things are decided", "Half the country has made up its mind about her", { "Hillary Clinton": elected("A government ready to begin on the first day", "She needs the Senate for most of it") }),
  "us-sanders": america("Senator for Vermont", "Health care for everyone, and public college for nothing", "There aren't the votes for it in the Senate"),
  "us-trump": america("Businessman", "A wall on the Mexican border", "Somebody has to pay for it", { "Donald Trump": elected("A wall on the Mexican border, begun", "Congress holds the money") }),
  "us-cruz": america("Senator for Texas", "Judges who read the constitution as it was written", "They have to get past the Senate"),
  "us-rubio": america("Senator for Florida", "Nobody trading with Havana until it votes", "The embassy there has already opened"),
  "us-mcconnell": { from: [{ on: "2016-11-09", wants: "His judges on the courts for a generation", stuck: "Each one is a fight" }] },
  "us-tanaka-hill": { from: [{ on: "2016-11-10", wants: "To be right again in two years", stuck: "The people who won't talk to pollsters" }] },
  "us-mcallister": { from: [{ on: "2016-11-10", wants: "To be the one they ring from the White House", stuck: "He's told his listeners four different names" }] },

  "fr-hollande": { from: [{ on: "2017-05-20", role: "President until 2017", weight: 3, wants: "To be judged kindly", stuck: "It's early" }] },
  "fr-valls": { from: [{ on: "2016-04-15", wants: "Work rules that let firms hire and fire more freely", stuck: "The unions are in the streets" }] },
  "fr-lepen": { from: [{ on: "2017-05-20", wants: "France out of the euro", stuck: "Most of France isn't sure" }] },
  "fr-sarkozy": { from: [{ on: "2016-12-01", role: "President until 2012", leadsParty: false, weight: 2, wants: "To be listened to", stuck: "He has said a great deal already" }] },
  "fr-juppe": { from: [{ on: "2016-12-01", wants: "A right that sounds like him", stuck: "Louder ones are on offer" }] },
  "fr-martinet": { from: [{ on: "2017-05-20", role: "Once an adviser at the Élysée", weight: 2, wants: "A job where the telephone rings", stuck: "She knows too much to be hired and too much to be ignored" }] },

  "de-kretschmann": { from: [{ on: "2016-03-14", wants: "The car makers building electric ones before somebody else does", stuck: "They earn their living from the other sort" }] },
  "de-petry": { from: [{ on: "2016-03-14", wants: "Seats in the Bundestag in 2017", stuck: "Her party quarrels with itself in public" }] },
  "de-falkenrath": { from: [{ on: "2017-01-01", stuck: "Things keep happening" }] },
  "de-hartwig": { from: [{ on: "2016-09-01", wants: "The two hundred to stop being called the two hundred", stuck: "Most of the town still crosses the road" }] },
  "de-vonarx": { after: { [EU]: { Leave: { wants: "London's banks, before Paris has them", stuck: "Paris has better lunches" }, Remain: { wants: "To fill three empty towers", stuck: "London is staying where it is" } } } },

  "cn-zhang": { from: [{ on: "2016-03-17", wants: "Hong Kong quiet", stuck: "Its young people aren't" }] },
  "cn-fang": { from: [{ on: "2016-09-02", stuck: "She started this September, in a mask" }] },
  "cn-ho": { from: [{ on: "2017-08-01", wants: "What was promised for 2017, whenever it comes" }] },

  "ru-medvedev": { from: [{ on: "2016-09-19", wants: "A budget that adds up", stuck: "It was written for dearer oil" }] },
  "ru-kadyrov": { from: [{ on: "2016-09-19", wants: "Grozny rebuilt, and Moscow's money still coming", stuck: "Moscow has less of it" }] },
  "ru-zyuganov": { from: [{ on: "2016-09-19", wants: "The old industries back in the state's hands", stuck: "His voters are older every time" }] },
  "ru-zhirinovsky": { from: [{ on: "2016-09-19", wants: "To be louder than the Communists", stuck: "They have more members" }] },

  "sa-assaf": { from: [{ on: "2017-01-01", stuck: "The oil still pays for nearly everything" }] },
  "sa-mbs": { from: [{ on: "2016-05-01", stuck: "The war in Yemen isn't over" }] },
  "sa-nayef": { from: [{ on: "2017-01-01", stuck: "There's always another cell" }] },
});

// Somebody of a cast as they are on a day. `votes`: { "<vote id>": the side that won }.
export const asOf = (person, date, votes = {}) => {
  const later = person && LATER[person.id];
  if (!later) return person;
  const moved = [...(later.from || []).filter(({ on }) => date && date >= on).map(({ on, ...change }) => change), ...Object.entries(later.after || {}).filter(([id]) => votes[id]).map(([id]) => later.after[id][votes[id]] || later.after[id]["*"])].filter(Boolean);
  return moved.length ? Object.assign({}, person, ...moved) : person;
};
