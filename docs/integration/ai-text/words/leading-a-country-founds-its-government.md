# Leading a country lets you found its government bodies

**The rule.** Once you lead a country (in office, behind somebody else, or because your army holds it), you can found, change and close its council, courts, treasury and other bodies. It works by asking the Advisor, with an Action, or on the Power screen under The country. Lose the country and they stay as they were, but you can only read them until you lead it again.

**What the AI reads.** While you lead no country: nothing, the same as now. The rest is below, word for word. Rowan Marsh and the United Kingdom stand for you and whichever country you lead.

## The Advisor, while you lead a country and have set up nothing (750 characters)
~~~~
[Rowan Marsh's Government: Its Own Bodies, Kept by the Game]

The bodies of the state he leads, the United Kingdom (a cabinet, a council, courts, a treasury...), on his Power screen, not the international institutions. He has set up none yet.
When he asks for one, set it up yourself in the same reply, never by sending him to a screen, with a line at the end (the game files it and takes it out of what is shown):
[GOVERNMENT] add | name: <name> | kind: <charter, court, register, treasury, foreign office, legislature, ministry, agency, council, other> | status: <active, or planned when it is still to be built> | head: <who> | officials: <who sits in it> | powers: <what it may do alone> | needs: <what waits for his word> | rules: <how it works>
~~~~

## The Advisor, once you have some (1797 characters with these two)
All of this is the game's older text for countries. Only "Power screen" is new.
~~~~
[Rowan Marsh's Government: Its Own Bodies, Kept by the Game]

These are his state's own bodies at home (a cabinet, a council, courts, a treasury, a legislature...), kept on his Power screen. They are not the international institutions (alliances, unions, blocs between powers): when he asks to set up, turn something into, or change one of his own state's bodies, write the [GOVERNMENT] line yourself, in the same reply; never send him to found it by hand.

- The Privy Council (Council, since 2016-09-01), led by Ada Lowe.
  May decide or do alone: may order inquiries
- The Treasury (Treasury, PLANNED).

To change them, add one line per change at the end of the reply (the game files it and takes it out of what is shown):
[GOVERNMENT] <add|update|remove> | name: <name> | field: value | field: value
Fields: kind (charter, court, register, treasury, foreign office, legislature, ministry, agency, council, other), head, officials (who sits in it), powers (what it may decide or do alone), needs (what waits for his own word), rules (how it works: its procedure, or a charter's articles), status (planned, active, suspended or abolished), founded (a date), alone (yes: it acts on its own every period; no: only when he orders it, like a law office that drafts on request), notes, deed (something it just did, a few words).
Keep the cards up to date yourself, without being asked: when he sets one up, add it (status: active when it exists now, planned when it is to be built: the next time skip makes it real); when one acts in the story, write its deed; when he changes what one may do, update it. Use their names exactly as the cards have them, and never add one that is already there.
Each acts on its own within its powers, never beyond them: what its card says needs his word waits for it.
~~~~

## A time skip with an Action, while you have set up nothing (396 characters)
~~~~
[Rowan Marsh's Government: Its Institutions]
Rowan Marsh leads the United Kingdom and has set up no body of state there yet (a council, a court, a treasury…). When an Action of his has one set up, write a characterUpdates line for it: government add | name: <name> | kind: <charter, court, register, treasury, foreign office, legislature, ministry, agency, council, other> | head: <who leads it>.
~~~~

## A time skip, once you have some (2338 characters with these two)
Also the older text for countries.
~~~~
[Rowan Marsh's Government: Its Institutions]
- The Privy Council (Council, since 2016-09-01), led by Ada Lowe.
  May decide or do alone: may order inquiries
- The Treasury (Treasury, PLANNED).
AT WORK THIS PERIOD: The Privy Council. Each works on its own within its powers, and every one gets an outcome or a step forward this period (a ruling, a vote, a budget, a reply to a power, a register opened…); anything its card says needs Rowan Marsh's word waits for it.
BEING SET UP: The Treasury: each is founded this period.
WHAT IT MOVES: a real result of an institution's work (a source turned, a leak found or plugged, a rival removed or exposed, a law passed, a deal won, an operation blown) moves the stats it touches in the impacts of the event that shows it, by the size of what was done: any stat of the sheet, the scenario's own included (intelligence, stability, security, reputation, sovereignty, or whatever this scenario's sheet keeps), up or down. A failure or an exposure costs as much as a success gains. Where the player is one person, it moves his own stats with a stat line instead. Routine watching and preparing moves nothing.
ONE EVENT FOR ALL OF IT: everything these institutions do this period, foundings included, goes into ONE event of the United Kingdom's news for the period, titled by its biggest story (like "Senate Passes the Grain Act", never a bare "the United Kingdom This Week"), the most important first and one sentence for each, every institution named exactly as above, carrying every consequence of what they did. Never an event of its own for each; only something that shakes the world (a ruling that topples a minister, a vote against Rowan Marsh) may stand as its own event.
When an event of this period has one of them act, change head or members, or be suspended, write a characterUpdates line for it, using its name exactly as above: government update | name: <name> | deed: <what it did, a few words> | status: <active, suspended or abolished> | head: <who leads it now>. Give only what changed. When an event has Rowan Marsh set up a new institution by name, add it: government add | name: <name> | kind: <charter, court, register, treasury, foreign office, legislature, ministry, agency, council, other> | head: <who leads it>. At most 2 a period, never one already listed. Never remove one.
~~~~

## The Advisor, after you have lost the country (350 characters with these two)
~~~~
[Rowan Marsh's Government: Its Own Bodies, Kept by the Game]

Not his to found or change, as he doesn't lead their country; no line does:

- The Privy Council (Council, since 2016-09-01), led by Ada Lowe.
  A body of the United Kingdom.
  May decide or do alone: may order inquiries
- The Treasury (Treasury, PLANNED).
  A body of the United Kingdom.
~~~~
