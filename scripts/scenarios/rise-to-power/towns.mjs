// Where the calendar's real events of 2016 happen, by the event's id, for the map (server/scriptedPlaces.js). What Britain's Parliament votes on is in London (brexit.mjs).
const at = (name, lng, lat, kind = "city") => [{ kind, name, lng, lat }];
export const TOWNS = {
  "cal-2016-01-06-north-korea-s-fourth-nuclear-test": at("Punggye-ri test site", 129.08, 41.28, "structure"),
  "cal-2016-01-16-sanctions-on-iran-lifted": at("Vienna", 16.37, 48.21),
  "cal-2016-01-16-tsai-ing-wen-wins-taiwan-s-presidency": at("Taipei", 121.56, 25.04),
  "cal-2016-02-07-super-bowl-50": at("Santa Clara", -121.97, 37.4),
  "cal-2016-03-22-bombings-in-brussels": at("Brussels", 4.35, 50.85),
  "cal-2016-04-03-the-panama-papers": at("Panama City", -79.52, 8.98),
  "cal-2016-04-21-prince-dies": at("Chanhassen", -93.53, 44.86),
  "cal-2016-05-02-leicester-city-are-champions": at("Leicester", -1.13, 52.64),
  "cal-2016-05-07-sadiq-khan-elected-mayor-of-london": at("London", -0.13, 51.51),
  "cal-2016-06-10-euro-2016-opens-in-france": at("Saint-Denis", 2.36, 48.92),
  "cal-2016-06-12-orlando-nightclub-shooting": at("Orlando", -81.38, 28.54),
  "cal-2016-06-24-britain-votes-to-leave-the-eu": at("London", -0.13, 51.51),
  "cal-2016-07-10-portugal-win-euro-2016": at("Saint-Denis", 2.36, 48.92),
  "cal-2016-07-13-theresa-may-becomes-prime-minister": at("London", -0.13, 51.51),
  "cal-2016-07-14-lorry-attack-in-nice": at("Nice", 7.26, 43.7),
  "cal-2016-07-15-coup-attempt-in-turkey": at("Ankara", 32.85, 39.93),
  "cal-2016-08-05-rio-olympics-open": at("Rio de Janeiro", -43.2, -22.91),
  "cal-2016-11-08-donald-trump-wins-the-us-election": at("Washington", -77.04, 38.9),
  "cal-2016-11-25-fidel-castro-dies": at("Havana", -82.38, 23.13),
  "cal-2016-12-19-attack-on-a-berlin-christmas-market": at("Berlin", 13.4, 52.52),
};
export const withTowns = (events) => events.map((event) => (TOWNS[event.id] || event.vote?.country === "United Kingdom" ? { ...event, places: TOWNS[event.id] || at("London", -0.13, 51.51) } : event));
