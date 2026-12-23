// How each country was governed on 1 January 2016, in the names the game knows (politicalActors.js, POLITICAL_SYSTEM_TYPES): only the
// countries whose record in 6.6 has a name of its own. Used by roboticist-67.mjs.
export const SYSTEMS = Object.freeze({
  constitutional_monarchy: ["Andorra", "Antigua and Barbuda", "Australia", "Bahamas", "Barbados", "Belgium", "Belize", "Cook Islands", "Grenada", "New Zealand", "Norway", "Papua New Guinea", "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Sweden"],
  absolute_monarchy: ["Bahrain"],
  // (South Africa, the Marshall Islands and Micronesia: a president whom the parliament elects, and who answers to it.)
  parliamentary_republic: ["Albania", "Austria", "Bangladesh", "Ethiopia", "Malta", "Marshall Islands", "Mauritius", "Micronesia", "Moldova", "Montenegro", "South Africa"],
  semi_presidential_republic: ["Algeria", "Armenia", "Madagascar", "Mali", "Mongolia", "Somalia", "Sri Lanka"],
  presidential_republic: ["Abkhazia", "Afghanistan", "Argentina", "Azerbaijan", "Belarus", "Central African Republic", "Malawi", "Maldives", "Mauritania", "Mexico", "Mozambique", "Myanmar", "Somaliland", "South Ossetia", "South Sudan", "Sudan", "Suriname"],
  dominant_party_state: ["Angola", "Chad", "Syria", "Tajikistan", "Tanzania", "Togo", "Western Sahara", "Zimbabwe"],
  other: ["Libya", "Switzerland", "Yemen"],
});
