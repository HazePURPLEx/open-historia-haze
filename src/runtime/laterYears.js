/*! Open Historia — the real world after a 2016 calendar ends © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A Fate scenario's calendar has what really happened in 2016 and stops there, so a game played on for years found the real world silent from
// 1 January 2017. These are the years after, for every game on such a calendar, one already begun as well: they join its own events when the
// game reads its direction (gameFeatures.js), and nothing of the scenario or the save is changed.
//
// Nothing here that a vote, a treaty or a war decides: those are the game's own to work out (votes.js, races.js, wars.js) or the story's. It is
// storms, crashes, launches, science, sport, crime and the pandemic. Each is told as the calendar's own are: it happens as it did unless
// something in play has changed or prevented it. Dates checked 23 December 2026.
import { normalizeScriptedEvents } from "../../server/gameFeatures.js";

// i18n-ignore: the model's instructions, never shown as they are.
const AS_IT_WAS = "[Unless events in play have already changed or prevented it, it happens as it really did.]";
const ROWS = [
  ["2017-02-22", "Seven Worlds Round One Star", "NASA announces seven planets the size of Earth circling one small star, TRAPPIST-1, about forty light years away. Three of them could have water."],
  ["2017-03-30", "A Rocket Flies Twice", "SpaceX launches a satellite on a booster that has flown before, and lands it again: the first time anybody has reused a rocket this size."],
  ["2017-05-12", "WannaCry Locks the NHS Out", "Ransomware called WannaCry spreads through more than a hundred countries in hours. Hospitals across England lose their computers and turn patients away."],
  ["2017-05-22", "Bombing at Manchester Arena", "A suicide bomber kills twenty-two people as a concert ends at Manchester Arena. Many of them are young."],
  ["2017-05-27", "A Machine Beats the Best at Go", "Google's AlphaGo wins its third game of three against Ke Jie, the best Go player in the world, and is retired."],
  ["2017-06-14", "Fire at Grenfell Tower", "A tower block in west London burns through the night, its outside cladding alight from bottom to top. More than seventy people die, and the country asks who knew."],
  ["2017-08-21", "The Sun Goes Out Over America", "A total eclipse crosses the United States from coast to coast, the first in ninety-nine years. Millions travel to stand under it."],
  ["2017-08-25", "Hurricane Harvey Hits Texas", "Hurricane Harvey comes ashore in Texas and stops there. Days of rain put much of Houston under water."],
  ["2017-09-12", "Apple Shows the iPhone X", "Apple shows a phone with no button and a camera that knows its owner's face. It costs about a thousand dollars."],
  ["2017-09-20", "Hurricane Maria Wrecks Puerto Rico", "Hurricane Maria crosses Puerto Rico and leaves the whole island without power, much of it for months."],
  ["2017-10-05", "The Weinstein Story Breaks", "The New York Times reports decades of accusations against the film producer Harvey Weinstein. Within days women everywhere are saying what happened to them."],
  ["2017-11-21", "Mugabe Resigns", "A week after the army moved in, Robert Mugabe resigns after thirty-seven years in charge of Zimbabwe. Emmerson Mnangagwa takes over within days."],
  ["2017-12-17", "Bitcoin Nears $20,000", "Bitcoin comes close to $20,000, about twenty times what it cost in January. Everybody has an opinion, and within weeks it is falling."],
  ["2018-02-06", "Falcon Heavy Flies", "SpaceX launches the most powerful rocket in the world and lands two of its boosters side by side. On top of it is a red sports car, now going round the Sun."],
  ["2018-02-09", "The Winter Olympics Open in Korea", "The Winter Olympics open in Pyeongchang, with athletes from North and South Korea walking in together."],
  ["2018-03-04", "Nerve Agent in Salisbury", "Sergei Skripal, once a Russian officer who spied for Britain, and his daughter are found poisoned on a bench in Salisbury. It is a nerve agent made in the Soviet Union."],
  ["2018-03-14", "Stephen Hawking Dies", "Stephen Hawking dies at home in Cambridge, aged seventy-six."],
  ["2018-03-17", "Facebook and Cambridge Analytica", "Reporters show that Cambridge Analytica used the details of tens of millions of Facebook users for political campaigns. Billions come off Facebook's value within days."],
  ["2018-05-19", "A Royal Wedding at Windsor", "Prince Harry marries the American actress Meghan Markle at Windsor."],
  ["2018-06-14", "The World Cup Opens in Russia", "The World Cup opens in Moscow."],
  ["2018-07-10", "The Boys in the Cave Are Out", "Divers bring the last of twelve boys and their football coach out of a flooded cave in Thailand, seventeen days after they went in."],
  ["2018-07-15", "France Win the World Cup", "France beat Croatia 4-2 in Moscow to win the World Cup."],
  ["2018-08-02", "Apple Is Worth a Trillion", "Apple becomes the first American company worth a trillion dollars."],
  ["2018-08-14", "A Motorway Bridge Falls in Genoa", "The Morandi bridge in Genoa collapses in the rain with cars and lorries on it. Forty-three people die."],
  ["2018-10-02", "A Journalist Never Leaves the Consulate", "The Saudi journalist Jamal Khashoggi walks into his country's consulate in Istanbul and is killed there. It takes weeks for that to be admitted."],
  ["2018-11-08", "Paradise Burns", "A wildfire destroys the town of Paradise in California in a few hours. Eighty-five people die: the state's deadliest fire."],
  ["2019-01-03", "China Lands on the Far Side of the Moon", "China's Chang'e 4 lands on the far side of the Moon, where nobody has landed before, and lets out a rover."],
  ["2019-03-10", "A New Boeing Crashes Again", "An Ethiopian Airlines Boeing 737 MAX crashes minutes after take-off, killing 157 people, five months after another did in Indonesia. Within days the plane is grounded everywhere."],
  ["2019-03-15", "Gunman Attacks Mosques in Christchurch", "A gunman kills fifty-one people at two mosques in Christchurch, New Zealand, during Friday prayers."],
  ["2019-04-10", "The First Picture of a Black Hole", "Astronomers show the first picture of a black hole, taken with telescopes across the whole Earth working as one."],
  ["2019-04-15", "Notre-Dame Burns", "Fire takes the spire and most of the roof of Notre-Dame in Paris. The towers stand, and about a billion euros is promised for it within days."],
  ["2019-04-21", "Easter Bombings in Sri Lanka", "Suicide bombers attack churches and hotels across Sri Lanka on Easter Sunday, killing more than 250 people."],
  ["2019-05-10", "Uber Goes Public", "Uber's shares go on sale in New York and end their first day lower than they began."],
  ["2019-06-09", "Hong Kong Marches", "Hundreds of thousands march in Hong Kong against a law that would let people be sent to mainland China for trial. The marches go on for months."],
  ["2019-09-14", "Drones Hit Saudi Oil", "Drones and missiles hit Saudi Arabia's biggest oil plant, at Abqaiq, and stop about half of the country's oil for days."],
  ["2019-10-23", "Google Claims a Quantum First", "Google says its quantum computer did in minutes what the best ordinary one would need thousands of years for. IBM says it is days."],
  ["2019-12-31", "A Strange Pneumonia in Wuhan", "China reports a cluster of pneumonia in the city of Wuhan that nobody can put a name to. Few people anywhere notice."],
  ["2020-01-23", "Wuhan Is Shut", "China closes off Wuhan, a city of eleven million people, to hold back a new coronavirus. It has already reached other countries."],
  ["2020-03-11", "The World Has a Pandemic", "The World Health Organization calls COVID-19 a pandemic. Markets have their worst days in decades, and borders begin to close."],
  ["2020-03-23", "Britain Is Told to Stay at Home", "The government tells everybody in Britain to stay at home. Shops, schools and pubs are shut, and much of the world is doing the same."],
  ["2020-03-24", "The Tokyo Olympics Are Put Off", "The Tokyo Olympics are put off for a year, the first time that has happened in peacetime."],
  ["2020-04-20", "Oil Below Nothing", "With nobody driving or flying and nowhere left to store it, American oil falls below zero dollars a barrel for a day."],
  ["2020-05-25", "George Floyd Is Killed in Minneapolis", "A police officer in Minneapolis kneels on George Floyd's neck for about nine minutes, and he dies. A bystander films it. Protests spread across America and then the world."],
  ["2020-05-30", "A Company Puts People in Orbit", "SpaceX sends two NASA astronauts to the space station: the first time a private company has put people in orbit."],
  ["2020-08-04", "Beirut Explodes", "Thousands of tonnes of ammonium nitrate, left for years in a warehouse at the port, blow up and wreck much of Beirut. More than two hundred people die."],
  ["2020-11-09", "A Vaccine That Works", "Pfizer and BioNTech say their COVID-19 vaccine is more than ninety per cent effective. Markets jump."],
  ["2020-12-08", "The First Vaccinations", "Britain gives the first people outside a trial a tested COVID-19 vaccine, beginning with a woman of ninety in Coventry."],
];
export const LATER_FROM = "2017-01-01";
export const LATER_YEARS = Object.freeze(normalizeScriptedEvents(ROWS.map(([date, title, text]) => ({
  id: `cal-${date}-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`, date, title, text: `${text} ${AS_IT_WAS}`, textMode: "generated",
  trigger: { mode: "rules", operator: "all", conditions: [], percent: 100 },
}))));

// A calendar of 2016's that says nothing of the years after it, in a game of one person's life: with them.
const known = new WeakMap();
export const withLaterYears = (direction, { life = false } = {}) => {
  const events = direction?.scriptedEvents;
  if (!life || !Array.isArray(events) || !events.some(({ id }) => /^cal-2016-/.test(id)) || events.some(({ date }) => date >= LATER_FROM)) return direction;
  if (!known.has(events)) known.set(events, [...events, ...LATER_YEARS]);
  return { ...direction, scriptedEvents: known.get(events) };
};
