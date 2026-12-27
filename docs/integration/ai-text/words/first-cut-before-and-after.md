# The first cut, before and after

This is the exact text, taken from what the game really sends (your Rise to Power, a new game, a skip of one month). It is only on a branch of its own. Nothing here is in the test version.

What is not shown here is not changed. Your scenario's own rules, the adult age rules and the other safety rules are word for word the same.

## How much smaller

| Skip of a month | Now (characters) | After | Smaller by |
|---|---|---|---|
| New game, no Action | 101,509 | 97,370 | 4.1% |
| New game, one Action | 136,255 | 129,402 | 5.0% |
| Three years in, no Action | 135,345 | 131,206 | 3.1% |
| Three years in, one Action | 170,176 | 163,323 | 4.0% |

The three years were played with a pretend AI, so a real game will differ somewhat.

## 1. The opening said you run a country

**Before**
~~~
We are making an A.I.-powered turn-based strategy game, in the spirit of Paradox's Hearts of Iron and Europa Universalis but told as a living timeline. The player runs one polity; YOU simulate the rest of the world.

[What a Polity Is]
Polities are the entities that act in the world: countries, empires, warlords, even single people. An alliance or faction of separate polities is not one polity. Each polity has a name and a colour; its name is just its name, with no parentheses or descriptions added.
~~~
**After**
~~~
We are making an A.I.-powered game told as a living timeline. The player lives one person's life; YOU simulate everybody else and the rest of the world.

[What a Polity Is]
A polity is a country or another body that acts in the world, and the player, one person, is written as one too. Its name is just its name, with no parentheses or descriptions added.
~~~

## 2. A list of six capitals and where they lie: taken out

The game finds a city by its name, so the numbers are not needed.

~~~
[City Coordinates]
The map's cities, by the names the map uses, each with its region and who holds it now: an event's place "city: <name>, country: <holder>", a unit's or a structure's `at`. Look a city up only when it is not here. lat, lng:
- London (capital); region London, held by United Kingdom: 51.52, -0.12
- Douglas (capital); region Douglas, held by United Kingdom: 54.15, -4.52
- Cockburn Town (capital); region Grand Turk, held by United Kingdom: 21.47, -71.14
- Edinburgh (capital); region Edinburgh, held by United Kingdom: 55.96, -3.25
- Belfast (capital); region Belfast, held by United Kingdom: 54.59, -5.94
- Cardiff (capital); region Cardiff, held by United Kingdom: 51.51, -3.18
~~~

## 3. A second place in the answer for the same letters: taken out

Countries can still write to you, in the event that has them write. It stays where your country is at war and in a shared game.

~~~
"diplomaticOutreach": {
 "type": "array",
 "description": "Independent outreach to the player; empty when none.",
 "items": {
  "type": "object",
  "description": "A chat opened toward the player; the initiating polity speaks first.",
  "properties": {
   "title": {
    "type": "string",
    "description": "Short title naming the purpose (e.g. 'French mediation offer').",
    "minLength": 1
   },
   "countries": {
    "type": "array",
    "description": "The other side: one or more polities' FULL names, never the player's.",
    "minItems": 1,
    "items": {
     "type": "string",
     "description": "A polity's FULL name (\"Spain\"), never a code.",
     "minLength": 1
    }
   },
   "openingMessage": {
    "type": "string",
    "description": "The speaker's own first message, in its leader's voice, TO the player: never the player's words.",
    "minLength": 1
   },
   "speaker": {
    "type": "string",
    "description": "Who sends it: one of countries, as written. Never the player.",
    "minLength": 1
   },
   "to": {
    "type": "string",
    "description": "When several people play: the player polity it is written to. Otherwise empty."
   },
   "linkedEventId": {
    "type": "string",
    "description": "The event that caused it, when one did."
   },
   "peaceOffer": {
    "type": "object",
    "description": "Only in a letter offering the player peace: its terms.",
    "properties": {
     "territory": {
      "type": "string",
      "enum": [
       "as held",
       "restored"
      ]
     },
     "reparationsPayer": {
      "type": "string",
      "description": "Who pays; empty for nobody."
     },
     "reparationsPercent": {
      "type": "number",
      "description": "% of the payer's GDP a year."
     },
     "reparationsYears": {
      "type": "integer"
     },
     "moreTerms": {
      "type": "string",
      "description": "Other terms, as in a peaceTreaties line."
     }
    },
    "required": [
     "territory"
    ],
    "additionalProperties": false
   }
  },
  "required": [
   "countries",
   "title",
   "speaker",
   "openingMessage"
  ],
  "additionalProperties": false
 }
},
~~~

## 4. The Projects board, when there is nothing on it: taken out of the answer

Its rules were already left out when the board is empty. It comes back as soon as something is on the board, and in every skip with an Action.

~~~
"projectOps": {
 "type": "array",
 "items": {
  "type": "object",
  "properties": {
   "op": {
    "type": "string",
    "enum": [
     "create",
     "update",
     "setback",
     "boost",
     "cancel",
     "fail"
    ]
   },
   "name": {
    "type": "string",
    "minLength": 1
   },
   "kind": {
    "type": "string",
    "enum": [
     "project",
     "operation"
    ]
   },
   "ownerCode": {
    "type": "string"
   },
   "summary": {
    "type": "string"
   },
   "secrecy": {
    "type": "string",
    "enum": [
     "public",
     "restricted",
     "covert"
    ]
   },
   "plan": {
    "type": "object",
    "properties": {
     "benefitVersion": {
      "type": "integer",
      "enum": [
       2
      ]
     },
     "durationDays": {
      "type": "integer"
     },
     "monthlyCost": {
      "type": "number"
     },
     "milestones": {
      "type": "array",
      "items": {
       "type": "object",
       "properties": {
        "title": {
         "type": "string",
         "minLength": 1
        },
        "atProgress": {
         "type": "integer"
        }
       },
       "required": [
        "title",
        "atProgress"
       ],
       "additionalProperties": false
      }
     },
     "effects": {
      "type": "array",
      "items": {
       "type": "object",
       "properties": {
        "type": {
         "type": "string",
         "enum": [
          "stat",
          "relation",
          "structure",
          "territory"
         ]
        },
        "stat": {
         "type": "string"
        },
        "change": {
         "type": "number"
        },
        "country": {
         "type": "string"
        },
        "name": {
         "type": "string"
        },
        "kind": {
         "type": "string"
        },
        "region": {
         "type": "string"
        },
        "claim": {
         "type": "boolean"
        }
       },
       "required": [
        "type"
       ],
       "additionalProperties": false
      }
     }
    },
    "required": [
     "durationDays",
     "monthlyCost"
    ],
    "additionalProperties": false
   },
   "days": {
    "type": "integer"
   },
   "overrun": {
    "type": "integer"
   },
   "lastUpdate": {
    "type": "string"
   },
   "believedBy": {
    "type": "string"
   }
  },
  "required": [
   "op",
   "name"
  ],
  "additionalProperties": false
 },
 "description": "What THIS event did to the Projects board; rules under [How the Board Is Kept]. Most events have none."
}
~~~

## 5. Seven operations for a state's inner politics: taken out of a list

In one person's life the AI was already told nothing about how to use them: create-power-bloc, update-power-bloc, set-power-bloc-influence, set-strategy, set-traits, set-perceptions, remove-perception.

## 6. The page of what an Action may do to the world: said shorter

It is sent with every Action, even "my uncle gives me 20000 and I buy a Mini". It went from 16,045 to 11,858 characters. All 23 weapons and every operation are still there. Only the lines that changed are shown.

**Before**
~~~
• politicalActorOps {"op":"<operation>","polityKey":"<current full name; the new one if this event also renames it>","argsJson":"<one JSON object, as a string>"}: set-government, replace-leader, form-coalition / leave-coalition, create / update / set-party-*, set-political-system. Never guess the decoded argsJson shape: use the one given for the op below. Every change of government, leader or party carries these ops, or it changes only the story; stats.leader and stats.government never carry it.
~~~
**After**
~~~
• politicalActorOps {"op":"<operation>","polityKey":"<the country's full name; the new one if this event also renames it>","argsJson":"<one JSON object, as a string>"}: every change of government, leader or party, or it changes only the story. The operations and their shapes are below: never guess one.
~~~

---

**Before**
~~~
• On an event completing a national Political World change, write politicalClaims on the event itself: polity~effectsCSV, one line per polity. Use ONLY these effect names, comma-separated: legislative-election-result, election-schedule, party-policy, strategy, government-formation, coalition, head-of-state, head-of-government, party-leadership, system, parties. No arguments or descriptions in claims; empty if none. legislative-election-result means final legislative results; executive results use the office effect. government-formation means formation, replacement or a structural government change, not administrative activity. For an announced or changed vote date, use election-schedule and write nextElection/electionResolution only in politicalActorOps. Explicit party/bloc policy changes use party-policy and their own policy patch. Durable national strategic realignment uses strategy and set-strategy on changed goals, fears or ambitions; faction policy changes only if established separately. Government formation is separate from results; no claim for ordinary campaigning, routine policy, references or later consequences. Use the same polityKey as the causal event's operations. Claims never replace operations.
~~~
**After**
~~~
• politicalClaims, on the event itself, beside those operations and never instead of them: polity~effectsCSV, one line a country, by the same name. Only these effects: legislative-election-result (final seats), government-formation (one formed, replaced or rebuilt), coalition, head-of-state, head-of-government, party-leadership, party-policy, strategy, election-schedule (a vote's date set or moved), system, parties. A government formed is a claim apart from the result. Nothing for campaigning, routine policy or what follows later.
~~~

---

**Before**
~~~
• institutionLifecycleOps: found, invite, apply, respond, withdraw, expel, suspend, reinstate or dissolve, each naming its actorPolity by exact current name; an existing institution by its exact institutionId, and respond with the pending caseId. Governments join, refuse or leave by their own interests and politics, never because relations are friendly, and never for the human player's own membership. An invitation or application is not membership: the institution's own rules decide it. A government that is already an observer, candidate, participant or associate may be invited to, or apply for, a higher status in the same institution; one that holds that status already, a full member and a suspended member may not.
~~~
**After**
~~~
• institutionLifecycleOps: found, invite, apply, respond, withdraw, expel, suspend, reinstate or dissolve, each with its actorPolity by exact name, an existing institution's exact institutionId, and for respond the pending caseId. Governments decide by their own interests, never because relations are friendly, and never for the human player's own membership. An invitation or application is not membership: the institution's rules decide. A member, full or suspended, is not invited again; an observer or candidate may be, to a higher status.
~~~

---

**Before**
~~~
• strikes: a missile launch or a bombing run the event tells of, one line each: side~weapon~from~target~count~shot down. weapon: silo missile | submarine missile | nuclear bomber (these three are nuclear) | missile strike | bombing run | paratroopers (transport aircraft dropping soldiers by parachute onto a place: count is how many aircraft) | orbital beam (an ion cannon, a laser or any other beam from orbit) | emp burst (an electromagnetic pulse over the target that knocks out its power and electronics without blasting it) | chemical missile (a poison gas warhead, seen as a green cloud) | smoke missile (a smoke screen that hides a place and harms nobody, a grey cloud) | incendiary missile (a burning warhead that sets a place alight, a red haze) | white phosphorus (a shell that bursts above a place and rains burning white phosphorus on it, a white cloud) | drone strike (one attack drone, or a few, flown into a place: count is how many) | drone swarm (a swarm of many small drones that circle a place and dive on it) | gravity bomb (a bomb that collapses a place in on itself and then blasts it apart, not nuclear) | prank bomb (a harmless joke warhead that bursts into glitter and confetti over a place) | firework display (a fireworks show over a place, not an attack: side is who puts it on, from and target are the place, count is how many shells) | laser strike (a focused high-energy red laser fired straight from its launch site at the target, cutting it: count is how many beams) | titan strike (a colossal war robot firing red lasers from its eyes, from where it stands: from is its unit, count is how many volleys) | reality tear (a rift torn in reality itself over the target, opening onto a void, that seals again and leaves a scar; it breaks the screen too, not only the map: count is how many tears) | rocket launch (a rocket going up into space from its launch site, not an attack: side is who launches it, from and target are the launch site, count is how many rockets) | anti-satellite strike (a missile fired up from its launch site to destroy a satellite or station in orbit: from is the launch site, target is the satellite as structure: X, count is how many missiles; the event also sets what it destroyed to status destroyed, and its debris stays in orbit) | shield dome (a defensive energy shield raised over a place, not an attack: side is who raises it, from and target are the place it covers, count 1; a strike there that it stops is written with that many shot down). from: where it is launched (city: X, structure: X, unit: X) or blank for the game to pick; target: the place hit, always a place on the map (city: X, structure: X, unit: X, a region or a country) and never the thing destroyed: a drone or missile brought down is written at the place it was brought down; count: how many missiles, aircraft, beams or pulses; shot down: how many were intercepted on the way, a number or all | most | half | some | none, which an event telling of interceptions owes; and only where something other than interceptors shot them down, a seventh field saying what: tesla coil (lightning from a Tesla coil). Every weapon the event fires is a line, a test firing on a range and a shot that brings down a drone or a missile included. It is drawn on the map and changes nothing itself: what it destroyed or took is the event's other operations. Example: A~missile strike~~city: X~12~some
~~~
**After**
~~~
• strikes: a missile launch or a bombing run the event tells of, one line each: side~weapon~from~target~count~shot down. weapon: silo missile | submarine missile | nuclear bomber (these three are nuclear) | missile strike | bombing run | paratroopers (count: aircraft) | orbital beam (any beam from orbit) | emp burst (knocks out power and electronics) | chemical missile (poison gas) | smoke missile (hides a place, harms nobody) | incendiary missile (sets a place alight) | white phosphorus (burning shell) | drone strike (one drone or a few) | drone swarm (many small ones) | gravity bomb (collapses a place, then blasts it; not nuclear) | prank bomb (glitter and confetti, harmless) | firework display (no attack: side puts it on, from and target are the place, count: shells) | laser strike (red laser from its launch site, count: beams) | titan strike (a colossal war robot's eye lasers: from is its unit, count: volleys) | reality tear (a rift in reality that seals again, count: tears) | rocket launch (into space, no attack: side launches it, from and target are the launch site, count: rockets) | anti-satellite strike (from is the launch site, target the satellite as structure: X, count: missiles; the event also sets what it destroyed to status destroyed) | shield dome (no attack: side raises it, from and target are the place it covers, count 1; a strike it stops is written with that many shot down). from: where it is launched (city: X, structure: X, unit: X), or blank for the game to pick. target: the place hit, on the map (city: X, structure: X, unit: X, a region or a country), never the thing destroyed: what is brought down is written where it came down. count: how many. shot down: how many were stopped on the way, a number, all, most, half, some or none, owed by an event that tells of it; a seventh field, tesla coil, only where that and not interceptors stopped them. Every weapon the event fires is a line, a test and a shot that brings down a drone or a missile too. It only draws: what it destroyed or took is the event's other operations. Example: A~missile strike~~city: X~12~some
~~~

---

**Before**
~~~
- create-party argsJson={"party":{"id":"stable-party-id","name":"Party Name","ideology":"Political ideology","publicDescription":"Public description","publicPriorities":["Established domestic priority"],"publicForeignPolicy":["Established foreign policy"]}} - party fields MUST be nested under party; do not put name/id/ideology at argsJson root. A party can also carry nameNative and shortNameNative (its name and abbreviation as its own speakers write them: correct grammar, real words and that language's capitalisation, never a word-for-word gloss), ideologyFamily (one of the ten ideologies), subideology, role (opposition, extraParliamentary, underground, exile or banned; the government's parties are set by form-coalition), seats and founded. Include established publicDescription, publicPriorities and publicForeignPolicy in the party itself when the event supplies them; unknown facts stay omitted
~~~
**After**
~~~
- create-party argsJson={"party":{"id":"stable-party-id","name":"Party Name","ideology":"Political ideology","publicDescription":"Public description","publicPriorities":["Domestic priority"],"publicForeignPolicy":["Foreign policy"]}} - every field inside party. Where known also nameNative and shortNameNative (as its own speakers write them, never word for word), ideologyFamily (one of the ten ideologies), subideology, role (opposition, extraParliamentary, underground, exile or banned), seats, founded. Leave out what is not known
~~~

---

**Before**
~~~
- update-party argsJson={"partyId":"stable-party-id","patch":{"ideology":"Updated ideology","publicDescription":"Public description","seats":120,"role":"opposition"}} - patch takes any party field, seats and role among them; a rename gives name, shortName, nameNative and shortNameNative together; changing an established ideology explicitly retains, replaces or clears (null if unknown) its established ideologyFamily, subideology and politicalPosition
~~~
**After**
~~~
- update-party argsJson={"partyId":"stable-party-id","patch":{"ideology":"Updated ideology","seats":120,"role":"opposition"}} - any party field. A rename gives name, shortName, nameNative and shortNameNative together; a new ideology also gives ideologyFamily, subideology and politicalPosition (null if unknown)
~~~

---

**Before**
~~~
- dissolve-party argsJson={"partyId":"stable-party-id"} - a party dissolved, merged away or abolished: it leaves the list and the government
~~~
**After**
~~~
- dissolve-party argsJson={"partyId":"stable-party-id"} - dissolved, merged away or abolished
~~~

---

**Before**
~~~
- transfer-party-seats argsJson={"transfers":[{"fromPartyId":"donor-party-id","toPartyId":"recipient-party-id","seats":3}]} - explicit parliamentary defections/splits/mergers: exact IDs, known seats, positive integers; optional newParties:[{id,name,...}] creates recipients with the same supported public profile fields as create-party (omit seats/governing flags). For a merger, dissolvePartyIds lists only existing donors transferring every seat to survivors. If dissolved donors govern, include governmentMembership:{rulingPartyIds:[],coalitionPartyIds:[]} with complete final IDs, retaining surviving members in their roles; only direct recipients of dissolved governing donors may replace them. No inferred dissolution, government succession or election result; do not duplicate seat or lifecycle writes.
~~~
**After**
~~~
- transfer-party-seats argsJson={"transfers":[{"fromPartyId":"donor-party-id","toPartyId":"recipient-party-id","seats":3}]} - a defection, split or merger, with exact ids and known seats. newParties:[{id,name,...}] makes a party that receives them (no seats in it); dissolvePartyIds lists donors that gave every seat; if one of those governed, governmentMembership:{rulingPartyIds:[],coalitionPartyIds:[]} is the whole final list, where only a party that took its seats may replace it. Never write those seats or that dissolution a second time
~~~

---

**Before**
~~~
- set-party-support argsJson={"partyId":"stable-party-id","percent":42} - use for electoral/popular support; percent is 0-100
~~~
**After**
~~~
- set-party-support argsJson={"partyId":"stable-party-id","percent":42} - its share of voters, 0-100
~~~

---

**Before**
~~~
- set-party-influence argsJson={"partyId":"stable-party-id","percent":42} - use for non-electoral or party-state influence; percent is 0-100
~~~
**After**
~~~
- set-party-influence argsJson={"partyId":"stable-party-id","percent":42} - its power without votes, 0-100
~~~

---

**Before**
~~~
- set-government argsJson={"patch":{"form":"Parliamentary Republic","ideology":"social liberalism"}} - government fields belong inside patch (form, ideology, legislature, legislatureSeats, legislatureVacancies, legislatureIndependentSeats, nextElection among them; vacancies and unaffiliated seats not already represented by party rows must be explicit known integers or null if unknown); this does NOT establish governing party membership - use form-coalition for that; a non-party or caretaker cabinet sets rulingPartyIds: []
~~~
**After**
~~~
- set-government argsJson={"patch":{"form":"Parliamentary Republic","ideology":"social liberalism"}} - inside patch also legislature, legislatureSeats, legislatureVacancies and legislatureIndependentSeats (whole numbers, null if unknown) and nextElection. It does not say which parties govern: form-coalition does. A cabinet of no party sets rulingPartyIds: []
~~~

---

**Before**
~~~
- form-coalition argsJson={"rulingPartyIds":["stable-party-id"],"coalitionPartyIds":["coalition-party-id"],"coalitionName":"Governing Coalition"} - use to establish governing party membership even for a single-party or minority government; REUSE exact existing canonical party ids when parties already exist; rulingPartyIds may contain one party and coalitionPartyIds may be empty
~~~
**After**
~~~
- form-coalition argsJson={"rulingPartyIds":["stable-party-id"],"coalitionPartyIds":["coalition-party-id"],"coalitionName":"Governing Coalition"} - who governs, one party alone or a minority too; coalitionPartyIds may be empty
~~~

---

**Before**
~~~
When replacing an officeholder, explicitly resolve every other recorded office or party/bloc leadership held by that same person: write the successor, a null vacancy via set-government/update-party/update-power-bloc, or justified retention. An opposition leader becoming parliamentary premier needs explicit governing membership; do not infer seats or automatically transfer party leadership.
~~~
**After**
~~~
Whoever is replaced may hold another office or lead a party: say what becomes of each (a successor, null, or kept, with the reason). An opposition leader who becomes premier needs form-coalition; seats and party leadership never move by themselves.
~~~

---

**Before**
~~~
Leave nextElection out of unrelated government patches. To change an established election (including announcing a snap election), set-government must resolve its existing obligation with electionResolution:{id,outcome,kind,reason} and patch.nextElection as a typed schedule. Use the actual old obligation id; outcomes held/deferred/suspended/superseded. A scheduled successor has status:'scheduled',kind,earliestDate,latestDate; suspended/none/unknown have status,kind,reason. For a non-held resolution preserve its reason on the successor schedule. Never invent an election date or claim an election was held just because a new date was announced.
~~~
**After**
~~~
nextElection only where the vote itself changes (a snap election too). Then set-government carries electionResolution:{id,outcome,kind,reason}, with the old obligation's own id and outcome held, deferred, suspended or superseded, and patch.nextElection: {status:'scheduled',kind,earliestDate,latestDate}, or {status,kind,reason} where it is suspended, none or unknown. Where it was not held, the new one gives the reason too. Never invent a date; a new date does not mean a vote was held.
~~~

---

**Before**
~~~
Government formation in a parliamentary party system must identify the governing force canonically. Use form-coalition to set rulingPartyIds/coalitionPartyIds; set-government plus replace-leader alone does not say which party or parties govern.
~~~
**After**
~~~
In a parliament, a new government is told by form-coalition; set-government and replace-leader alone do not say who governs.
~~~

---

**Before**
~~~
When a polity already has canonical parties, government formation MUST reuse their exact existing ids. Do not create replacement/near-duplicate parties merely to populate form-coalition. create-party is only for an event that actually establishes a genuinely new party, split, merger or reorganization.
~~~
**After**
~~~
Use the exact ids of the parties there are. create-party is only for one that is really new: founded, split off or merged.
~~~

---

