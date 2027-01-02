/*! Open Historia — the real world after a 2016 calendar ends © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A Fate scenario's calendar has what really happened in 2016 and stops there, so a game played on for years found the real world silent from
// 1 January 2017. These are the years after, for every game on such a calendar, one already begun as well: they join its own events when the
// game reads its direction (gameFeatures.js), and nothing of the scenario or the save is changed.
//
// Nothing here that a vote, a treaty or a war decides: those are the game's own to work out (votes.js, races.js, wars.js) or the story's. It is
// storms, crashes, launches, science, sport, crime and the pandemic. Each is told as the calendar's own are: it happens as it did unless
// something in play has changed or prevented it. Dates checked 23 December 2026.
import { normalizeScriptedEvents } from "../../server/gameFeatures.js";

// A row: the day, the title, what happens, and where: [town, longitude, latitude], for the map alone (server/scriptedPlaces.js). One that happens everywhere, or on no Earth, has none.
// i18n-ignore: the model's instructions, never shown as they are.
const AS_IT_WAS = "[Unless events in play have already changed or prevented it, it happens as it really did.]";
const ROWS = [
  ["2017-02-22", "Seven Worlds Round One Star", "NASA announces seven planets the size of Earth circling one small star, TRAPPIST-1, about forty light years away. Three of them could have water.", ["Washington", -77.04, 38.9]],
  ["2017-03-30", "A Rocket Flies Twice", "SpaceX launches a satellite on a booster that has flown before, and lands it again: a first.", ["Cape Canaveral", -80.6, 28.39]],
  ["2017-05-12", "WannaCry Locks the NHS Out", "The ransomware WannaCry spreads through more than a hundred countries in hours. Hospitals across England turn patients away."],
  ["2017-05-22", "Bombing at Manchester Arena", "A suicide bomber kills twenty-two people, many of them young, as a concert ends at Manchester Arena.", ["Manchester", -2.24, 53.48]],
  ["2017-05-27", "A Machine Beats the Best at Go", "Google's AlphaGo beats Ke Jie, the best Go player in the world, in all three games.", ["Wuzhen", 120.49, 30.75]],
  ["2017-06-14", "Fire at Grenfell Tower", "A tower block in west London burns through the night, its cladding alight from bottom to top. More than seventy people die.", ["London", -0.13, 51.51]],
  ["2017-08-25", "Hurricane Harvey Hits Texas", "Hurricane Harvey stops over Texas, and days of rain put much of Houston under water.", ["Houston", -95.37, 29.76]],
  ["2017-09-12", "Apple Shows the iPhone X", "Apple shows a thousand-dollar phone that knows its owner's face.", ["Cupertino", -122.03, 37.32]],
  ["2017-10-05", "The Weinstein Story Breaks", "The New York Times reports decades of accusations against the film producer Harvey Weinstein. Within days women everywhere speak up.", ["New York", -74.01, 40.71]],
  ["2017-12-17", "Bitcoin Nears $20,000", "Bitcoin comes close to $20,000, about twenty times its price in January. Within weeks it is falling."],
  ["2018-02-06", "Falcon Heavy Flies", "SpaceX launches the most powerful rocket in the world, with a red sports car on top, and lands two boosters side by side.", ["Cape Canaveral", -80.6, 28.39]],
  ["2018-02-09", "The Winter Olympics Open in Korea", "The Winter Olympics open in Pyeongchang, with athletes from North and South Korea walking in together.", ["Pyeongchang", 128.39, 37.37]],
  ["2018-03-04", "Nerve Agent in Salisbury", "Sergei Skripal, a Russian officer who spied for Britain, and his daughter are found poisoned in Salisbury with a Soviet nerve agent.", ["Salisbury", -1.79, 51.07]],
  ["2018-03-14", "Stephen Hawking Dies", "Stephen Hawking dies at home in Cambridge, aged seventy-six.", ["Cambridge", 0.12, 52.2]],
  ["2018-03-17", "Facebook and Cambridge Analytica", "Reporters show that Cambridge Analytica took the details of tens of millions of Facebook users for political campaigns. Facebook's shares fall.", ["London", -0.13, 51.51]],
  ["2018-05-19", "A Royal Wedding at Windsor", "Prince Harry marries the American actress Meghan Markle at Windsor.", ["Windsor", -0.61, 51.48]],
  ["2018-07-10", "The Boys in the Cave Are Out", "Divers bring the last of twelve boys and their football coach out of a flooded cave in Thailand, seventeen days after they went in.", ["Mae Sai", 99.88, 20.43]],
  ["2018-07-15", "France Win the World Cup", "France beat Croatia 4-2 in Moscow to win a World Cup that began on 14 June.", ["Moscow", 37.62, 55.75]],
  ["2018-08-02", "Apple Is Worth a Trillion", "Apple becomes the first American company worth a trillion dollars.", ["Cupertino", -122.03, 37.32]],
  ["2018-08-14", "A Motorway Bridge Falls in Genoa", "The Morandi bridge in Genoa collapses with cars and lorries on it. Forty-three people die.", ["Genoa", 8.93, 44.41]],
  ["2018-10-02", "A Journalist Never Leaves the Consulate", "The Saudi journalist Jamal Khashoggi is killed in his country's consulate in Istanbul. It takes weeks to be admitted.", ["Istanbul", 28.98, 41.01]],
  ["2018-11-08", "Paradise Burns", "A wildfire destroys the town of Paradise in California within hours. Eighty-five people die.", ["Paradise", -121.62, 39.76]],
  ["2019-01-03", "China Lands on the Far Side of the Moon", "China's Chang'e 4 lands on the far side of the Moon, a first, and lets out a rover."],
  ["2019-03-10", "A New Boeing Crashes Again", "An Ethiopian Airlines Boeing 737 MAX crashes after take-off, killing 157 people, five months after one did in Indonesia. Within days the plane is grounded everywhere.", ["Bishoftu", 38.98, 8.75]],
  ["2019-03-15", "Gunman Attacks Mosques in Christchurch", "A gunman kills fifty-one people at two mosques in Christchurch, New Zealand, during Friday prayers.", ["Christchurch", 172.64, -43.53]],
  ["2019-04-10", "The First Picture of a Black Hole", "Astronomers show the first picture of a black hole, taken by telescopes across the whole Earth."],
  ["2019-04-15", "Notre-Dame Burns", "Fire takes the spire and most of the roof of Notre-Dame in Paris. The towers stand.", ["Paris", 2.35, 48.86]],
  ["2019-04-21", "Easter Bombings in Sri Lanka", "Suicide bombers attack churches and hotels across Sri Lanka on Easter Sunday, killing more than 250 people.", ["Colombo", 79.86, 6.93]],
  ["2019-05-10", "Uber Goes Public", "Uber's shares go on sale in New York and end the day lower.", ["New York", -74.01, 40.71]],
  ["2019-06-09", "Hong Kong Marches", "Hundreds of thousands march in Hong Kong against a law that would send people to mainland China for trial, and go on for months.", ["Hong Kong", 114.17, 22.28]],
  ["2019-09-14", "Drones Hit Saudi Oil", "Drones and missiles hit the oil plant at Abqaiq and stop about half of Saudi Arabia's oil for days.", ["Abqaiq", 49.67, 25.93]],
  ["2019-10-23", "Google Claims a Quantum First", "Google says its quantum computer did in minutes what an ordinary one would need thousands of years for. IBM says days.", ["Santa Barbara", -119.7, 34.42]],
  ["2019-12-31", "A Strange Pneumonia in Wuhan", "China reports a pneumonia in the city of Wuhan that nobody can put a name to. Few people notice.", ["Wuhan", 114.3, 30.59]],
  ["2020-01-23", "Wuhan Is Shut", "China closes off Wuhan, a city of eleven million, to hold back a new coronavirus. It is already in other countries.", ["Wuhan", 114.3, 30.59]],
  ["2020-03-11", "The World Has a Pandemic", "The World Health Organization calls COVID-19 a pandemic. Markets crash and borders begin to close.", ["Geneva", 6.14, 46.2]],
  ["2020-03-23", "Britain Is Told to Stay at Home", "Everybody in Britain is told to stay at home. Shops, schools and pubs are shut, as in much of the world.", ["London", -0.13, 51.51]],
  ["2020-03-24", "The Tokyo Olympics Are Put Off", "The Tokyo Olympics are put off for a year, a first.", ["Tokyo", 139.69, 35.69]],
  ["2020-04-20", "Oil Below Nothing", "With nobody driving and nowhere left to store it, American oil falls below zero dollars a barrel for a day.", ["New York", -74.01, 40.71]],
  ["2020-05-25", "George Floyd Is Killed in Minneapolis", "A police officer in Minneapolis kneels on George Floyd's neck until he dies, and it is filmed. Protests spread across America and the world.", ["Minneapolis", -93.27, 44.98]],
  ["2020-05-30", "A Company Puts People in Orbit", "SpaceX sends two NASA astronauts to the space station, the first people a private company has put in orbit.", ["Cape Canaveral", -80.6, 28.39]],
  ["2020-08-04", "Beirut Explodes", "Ammonium nitrate left for years in a warehouse at the port blows up and wrecks much of Beirut. More than two hundred people die.", ["Beirut", 35.5, 33.89]],
  ["2020-11-09", "A Vaccine That Works", "Pfizer and BioNTech say their COVID-19 vaccine is more than ninety per cent effective. Markets jump.", ["New York", -74.01, 40.71]],
  ["2020-12-08", "The First Vaccinations", "Britain begins giving out a tested COVID-19 vaccine, the first to a woman of ninety in Coventry.", ["Coventry", -1.51, 52.41]],
  ["2021-02-18", "A Rover Lands on Mars", "NASA's rover Perseverance lands on Mars, carrying a small helicopter that will fly there two months later."],
  ["2021-03-23", "A Ship Blocks the Suez Canal", "The Ever Given, one of the biggest container ships in the world, wedges itself across the Suez Canal. Nothing gets through for six days.", ["Suez", 32.55, 29.97]],
  ["2021-04-09", "Prince Philip Dies", "Prince Philip dies at Windsor, aged ninety-nine.", ["Windsor", -0.61, 51.48]],
  ["2021-05-07", "Hackers Stop America's Petrol", "Ransomware shuts the pipeline that carries nearly half the fuel of America's east coast. Garages run dry within days."],
  ["2021-07-23", "The Tokyo Olympics, a Year Late", "The Tokyo Olympics open a year late, in an empty stadium.", ["Tokyo", 139.69, 35.69]],
  ["2021-10-28", "Facebook Becomes Meta", "Mark Zuckerberg renames Facebook's company Meta and bets it on virtual worlds.", ["Menlo Park", -122.18, 37.45]],
  ["2021-11-26", "Omicron", "The World Health Organization names a new variant of COVID-19, Omicron. It spreads faster than any before it.", ["Geneva", 6.14, 46.2]],
  ["2021-12-25", "The Webb Telescope Launches", "The James Webb Space Telescope, the most powerful ever sent into space, launches on Christmas Day.", ["Kourou", -52.65, 5.16]],
  ["2022-01-15", "A Volcano Heard Round the World", "An undersea volcano erupts off Tonga with a blast heard thousands of miles away, and cuts the islands off.", ["Nukuʻalofa", -175.2, -21.14]],
  ["2022-07-12", "The Deepest Picture of Space", "NASA shows the first pictures from the Webb telescope, of galaxies as they were more than thirteen billion years ago.", ["Washington", -77.04, 38.9]],
  ["2022-09-08", "The Queen Dies", "Queen Elizabeth II dies at Balmoral, aged ninety-six, after seventy years as Queen. Charles is King.", ["Balmoral Castle", -3.23, 57.04, "structure"]],
  ["2022-10-27", "Musk Buys Twitter", "Elon Musk takes over Twitter for $44 billion and sacks its bosses the same day.", ["San Francisco", -122.42, 37.77]],
  ["2022-11-11", "FTX Goes Under", "FTX, one of the biggest cryptocurrency exchanges, goes bankrupt within days, with billions of its customers' money gone.", ["Nassau", -77.34, 25.05]],
  ["2022-11-30", "ChatGPT Is Let Out", "OpenAI puts ChatGPT online for anyone to talk to. A million people try it within days.", ["San Francisco", -122.42, 37.77]],
  ["2022-12-13", "More Out of Fusion Than Went In", "American scientists say they have got more energy out of a fusion reaction than the lasers put into it, for the first time.", ["Livermore", -121.77, 37.68]],
  ["2022-12-18", "Argentina Win the World Cup", "Argentina beat France on penalties in Qatar after a 3-3 draw, and Messi has his World Cup.", ["Lusail", 51.49, 25.42]],
  ["2023-02-06", "Earthquake in Turkey and Syria", "Two huge earthquakes hit Turkey and Syria on one day. More than fifty thousand people die.", ["Gaziantep", 37.38, 37.07]],
  ["2023-03-10", "Silicon Valley Bank Fails", "Silicon Valley Bank, where many young technology firms keep their money, collapses in two days. Others wobble.", ["Santa Clara", -121.97, 37.35]],
  ["2023-03-14", "GPT-4", "OpenAI brings out GPT-4, which passes exams most people fail. The race to build the next one is on.", ["San Francisco", -122.42, 37.77]],
  ["2023-04-20", "Starship Flies and Explodes", "SpaceX launches Starship, the biggest rocket ever built, for the first time. It explodes four minutes later.", ["Boca Chica launch site", -97.16, 26.0, "structure"]],
  ["2023-06-18", "The Titan Is Lost", "A small submarine taking five people down to the Titanic vanishes. It has been crushed, and nobody lives.", ["The wreck of the Titanic", -49.95, 41.73, "sea"]],
  ["2023-08-08", "Fire Destroys Lahaina", "Wildfire driven by high winds burns down the town of Lahaina in Hawaii. About a hundred people die.", ["Lahaina", -156.68, 20.88]],
  ["2023-08-23", "India Lands Near the Moon's South Pole", "India's Chandrayaan-3 lands near the Moon's south pole, where nobody has landed before."],
  ["2023-11-17", "OpenAI Sacks Its Boss", "OpenAI's board sacks Sam Altman without warning. Nearly all the staff threaten to leave, and he is back within five days.", ["San Francisco", -122.42, 37.77]],
  ["2024-01-01", "Earthquake in Japan", "A strong earthquake hits Japan's Noto peninsula on New Year's Day. Hundreds die.", ["Wajima", 136.9, 37.39]],
  ["2024-03-26", "A Ship Brings Down Baltimore's Bridge", "A container ship loses power and brings down the Francis Scott Key Bridge in Baltimore. Six people die and the port is shut.", ["Baltimore", -76.61, 39.29]],
  ["2024-06-18", "Nvidia on Top", "Nvidia, which makes the chips AI runs on, becomes the most valuable company in the world.", ["Santa Clara", -121.97, 37.35]],
  ["2024-07-19", "One Bad Update Stops the World", "A faulty update from the security firm CrowdStrike crashes millions of Windows computers. Airlines, banks and hospitals stop."],
  ["2024-07-26", "The Paris Olympics Open", "The Paris Olympics open with the teams coming down the Seine by boat, in the rain.", ["Paris", 2.35, 48.86]],
  ["2024-10-13", "A Tower Catches a Rocket", "SpaceX's launch tower catches Starship's huge booster in its arms as it comes back down.", ["Boca Chica launch site", -97.16, 26.0, "structure"]],
  ["2024-10-29", "Floods in Valencia", "A year's rain falls on Valencia in hours. More than two hundred people die.", ["Valencia", -0.38, 39.47]],
  ["2024-12-05", "Bitcoin Passes $100,000", "Bitcoin passes $100,000 for the first time."],
  ["2025-01-07", "Los Angeles Burns", "Fires driven by high winds destroy more than sixteen thousand buildings in Los Angeles.", ["Los Angeles", -118.24, 34.05]],
  ["2025-01-27", "DeepSeek Shakes the Markets", "A cheap Chinese AI, DeepSeek, turns out to be nearly as good as America's best. Nvidia loses almost $600 billion in a day.", ["Hangzhou", 120.16, 30.27]],
  ["2025-04-21", "Pope Francis Dies", "Pope Francis dies on Easter Monday, aged eighty-eight.", ["Vatican City", 12.45, 41.9]],
  ["2025-04-28", "Spain and Portugal Go Dark", "The power goes off across Spain and Portugal at midday, and most of it is out until night.", ["Madrid", -3.7, 40.42]],
  ["2025-06-12", "An Air India Jet Crashes", "An Air India jet bound for London crashes seconds after leaving Ahmedabad. One man of the 242 on board lives.", ["Ahmedabad", 72.57, 23.02]],
  ["2025-07-09", "Nvidia Is Worth Four Trillion", "Nvidia becomes the first company worth four trillion dollars.", ["Santa Clara", -121.97, 37.35]],
  ["2025-10-19", "The Louvre Is Robbed", "Thieves in workmen's vests take France's crown jewels from the Louvre in broad daylight, in about seven minutes.", ["Paris", 2.35, 48.86]],
];
export const LATER_FROM = "2017-01-01";
export const LATER_YEARS = Object.freeze(normalizeScriptedEvents(ROWS.map(([date, title, text, [name, lng, lat, kind = "city"] = []]) => ({
  id: `cal-${date}`, date, title, text: `${text} ${AS_IT_WAS}`, textMode: "generated",
  trigger: { mode: "rules", operator: "all", conditions: [], percent: 100 }, ...(name ? { places: [{ kind, name, lng, lat }] } : {}),
}))));

// A calendar of 2016's that says nothing of the years after it but what is voted on in them, in a game of one person's life: with them.
const known = new WeakMap();
export const withLaterYears = (direction, { life = false } = {}) => {
  const events = direction?.scriptedEvents;
  if (!life || !Array.isArray(events) || !events.some(({ id }) => /^cal-2016-/.test(id)) || events.some(({ date, vote }) => date >= LATER_FROM && !vote)) return direction;
  if (!known.has(events)) known.set(events, [...events, ...LATER_YEARS]);
  return { ...direction, scriptedEvents: known.get(events) };
};
