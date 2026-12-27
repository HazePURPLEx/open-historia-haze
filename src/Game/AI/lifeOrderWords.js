/*! Open Historia — what an Action may do to the world, said in fewer words © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A life's skip with an Action in it is sent a page of forms for what an Action may do to the world (lifeSkipText.js
// orderPage): parties, governments, strikes, buildings, wars. It was 16,000 characters, for "my uncle gives me 20000 and I
// buy a Mini" too, and two thirds of it was the country game's own long wording. Here each of those lines is said shorter.
// Nothing is taken away: every operation, every weapon, every form's fields and every rule about them is still there.
// A line that is not the one known here (changed since, or new) is sent as it stands. Import-free, pure.

// The start of the long line, and what is said for it. i18n-ignore: the model's instructions, never shown.
const SAID = [
  ['• politicalActorOps {"op":"<operation>","polityKey":',
    '• politicalActorOps {"op":"<operation>","polityKey":"<the country\'s full name; the new one if this event also renames it>","argsJson":"<one JSON object, as a string>"}: every change of government, leader or party, or it changes only the story. The operations and their shapes are below: never guess one.'],
  ["• On an event completing a national Political World change, write politicalClaims",
    "• politicalClaims, on the event itself, beside those operations and never instead of them: polity~effectsCSV, one line a country, by the same name. Only these effects: legislative-election-result (final seats), government-formation (one formed, replaced or rebuilt), coalition, head-of-state, head-of-government, party-leadership, party-policy, strategy, election-schedule (a vote's date set or moved), system, parties. A government formed is a claim apart from the result. Nothing for campaigning, routine policy or what follows later."],
  ["• institutionLifecycleOps: found, invite, apply, respond,",
    "• institutionLifecycleOps: found, invite, apply, respond, withdraw, expel, suspend, reinstate or dissolve, each with its actorPolity by exact name, an existing institution's exact institutionId, and for respond the pending caseId. Governments decide by their own interests, never because relations are friendly, and never for the human player's own membership. An invitation or application is not membership: the institution's rules decide. A member, full or suspended, is not invited again; an observer or candidate may be, to a higher status."],
  ['- create-party argsJson={"party":{',
    '- create-party argsJson={"party":{"id":"stable-party-id","name":"Party Name","ideology":"Political ideology","publicDescription":"Public description","publicPriorities":["Domestic priority"],"publicForeignPolicy":["Foreign policy"]}} - every field inside party. Where known also nameNative and shortNameNative (as its own speakers write them, never word for word), ideologyFamily (one of the ten ideologies), subideology, role (opposition, extraParliamentary, underground, exile or banned), seats, founded. Leave out what is not known'],
  ['- update-party argsJson={"partyId":',
    '- update-party argsJson={"partyId":"stable-party-id","patch":{"ideology":"Updated ideology","seats":120,"role":"opposition"}} - any party field. A rename gives name, shortName, nameNative and shortNameNative together; a new ideology also gives ideologyFamily, subideology and politicalPosition (null if unknown)'],
  ['- dissolve-party argsJson=', '- dissolve-party argsJson={"partyId":"stable-party-id"} - dissolved, merged away or abolished'],
  ['- transfer-party-seats argsJson=',
    '- transfer-party-seats argsJson={"transfers":[{"fromPartyId":"donor-party-id","toPartyId":"recipient-party-id","seats":3}]} - a defection, split or merger, with exact ids and known seats. newParties:[{id,name,...}] makes a party that receives them (no seats in it); dissolvePartyIds lists donors that gave every seat; if one of those governed, governmentMembership:{rulingPartyIds:[],coalitionPartyIds:[]} is the whole final list, where only a party that took its seats may replace it. Never write those seats or that dissolution a second time'],
  ['- set-party-support argsJson=', '- set-party-support argsJson={"partyId":"stable-party-id","percent":42} - its share of voters, 0-100'],
  ['- set-party-influence argsJson=', '- set-party-influence argsJson={"partyId":"stable-party-id","percent":42} - its power without votes, 0-100'],
  ['- set-government argsJson={"patch":',
    '- set-government argsJson={"patch":{"form":"Parliamentary Republic","ideology":"social liberalism"}} - inside patch also legislature, legislatureSeats, legislatureVacancies and legislatureIndependentSeats (whole numbers, null if unknown) and nextElection. It does not say which parties govern: form-coalition does. A cabinet of no party sets rulingPartyIds: []'],
  ['- form-coalition argsJson=',
    '- form-coalition argsJson={"rulingPartyIds":["stable-party-id"],"coalitionPartyIds":["coalition-party-id"],"coalitionName":"Governing Coalition"} - who governs, one party alone or a minority too; coalitionPartyIds may be empty'],
  ["When replacing an officeholder, explicitly resolve",
    "Whoever is replaced may hold another office or lead a party: say what becomes of each (a successor, null, or kept, with the reason). An opposition leader who becomes premier needs form-coalition; seats and party leadership never move by themselves."],
  ["Leave nextElection out of unrelated government patches.",
    "nextElection only where the vote itself changes (a snap election too). Then set-government carries electionResolution:{id,outcome,kind,reason}, with the old obligation's own id and outcome held, deferred, suspended or superseded, and patch.nextElection: {status:'scheduled',kind,earliestDate,latestDate}, or {status,kind,reason} where it is suspended, none or unknown. Where it was not held, the new one gives the reason too. Never invent a date; a new date does not mean a vote was held."],
  ["Government formation in a parliamentary party system must identify",
    "In a parliament, a new government is told by form-coalition; set-government and replace-leader alone do not say who governs."],
  ["When a polity already has canonical parties, government formation MUST reuse",
    "Use the exact ids of the parties there are. create-party is only for one that is really new: founded, split off or merged."],
];

// What a weapon's name does not say by itself. One that is not here is told as the long line tells it.
const WEAPONS = {
  "paratroopers": "count: aircraft",
  "orbital beam": "any beam from orbit",
  "emp burst": "knocks out power and electronics",
  "chemical missile": "poison gas",
  "smoke missile": "hides a place, harms nobody",
  "incendiary missile": "sets a place alight",
  "white phosphorus": "burning shell",
  "drone strike": "one drone or a few",
  "drone swarm": "many small ones",
  "gravity bomb": "collapses a place, then blasts it; not nuclear",
  "prank bomb": "glitter and confetti, harmless",
  "firework display": "no attack: side puts it on, from and target are the place, count: shells",
  "laser strike": "red laser from its launch site, count: beams",
  "titan strike": "a colossal war robot's eye lasers: from is its unit, count: volleys",
  "reality tear": "a rift in reality that seals again, count: tears",
  "rocket launch": "into space, no attack: side launches it, from and target are the launch site, count: rockets",
  "anti-satellite strike": "from is the launch site, target the satellite as structure: X, count: missiles; the event also sets what it destroyed to status destroyed",
  "shield dome": "no attack: side raises it, from and target are the place it covers, count 1; a strike it stops is written with that many shot down",
};
const STRIKES = /^(• strikes: .*? weapon: )(.*?)\. from: where it is launched .*? Example: (.*)$/;
const AFTER_WEAPONS = "from: where it is launched (city: X, structure: X, unit: X), or blank for the game to pick. target: the place hit, on the map (city: X, structure: X, unit: X, a region or a country), never the thing destroyed: what is brought down is written where it came down. count: how many. shot down: how many were stopped on the way, a number, all, most, half, some or none, owed by an event that tells of it; a seventh field, tesla coil, only where that and not interceptors stopped them. Every weapon the event fires is a line, a test and a shot that brings down a drone or a missile too. It only draws: what it destroyed or took is the event's other operations.";
const strikesLine = (line) => {
  const found = line.match(STRIKES);
  if (!found) return line;
  const weapons = found[2].split(" | ").map((one) => {
    const name = one.replace(/ \(.*$/, "");
    return Object.hasOwn(WEAPONS, name) && one !== name ? `${name} (${WEAPONS[name]})` : one;
  });
  return `${found[1]}${weapons.join(" | ")}. ${AFTER_WEAPONS} Example: ${found[3]}`;
};

// One line of the page, in fewer words where they are known.
export const saidShort = (line) => {
  if (line.startsWith("• strikes: ")) return strikesLine(line);
  return SAID.find(([start]) => line.startsWith(start))?.[1] ?? line;
};

// The starts of the lines known here, for the test that each is still a line the skip has.
export const LONG_LINES = Object.freeze(SAID.map(([start]) => start));
