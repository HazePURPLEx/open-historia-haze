# Race tags: design, 29 December 2026

Waits for the owner's yes. Nothing is built. Picture: `race-tags.png` (a drawing; the alien faces in the Editor part are stand-ins). For a version after 0.0.30.

## How it works
- **One list.** `POWERS` in `src/runtime/space/age/others.js` already has each people's id, name and colour (all twelve on the branch of "Bring the alien races into the game"; only Liss and Hurn in `try/editor` today). The tags read it. Human is added for the tags. The thirty young peoples come from `peoples.js`. No second list. (`OWNERS` in `races.js` only says whose each thing is.)
- **On a person.** The tag reads the "Species" already on their card (`species` in `src/runtime/circle.js`). A name from the list gives that race's tag and colour. Any other word typed there shows as a plain grey tag. A human with nothing written: Human. Somebody not human with nothing written (JAX): no race tag until one is chosen.
- **Choosing it.** On the person's form, "Not human" opens a choice of races, with "Something else" to type.
- **Where it shows.** The person's page and their contact card on the phone, after Adult / Child / Ageless.
- **In the Editor.** Buttons above "Choose a head" and above the list for mixing: All, then each race that has a face there. It opens on All. It only sorts: any face goes on anybody, and choosing a face doesn't change somebody's race.
- **The AI.** No new words. Today a card with a species already sends `species: <what is written>`. Choosing a race writes there, so the AI would read, for instance, `species: Kessari`. Nothing is sent for humans.

## An idea for the owner: races of one's own
A name and a colour, made by the player. It then works like any other race, for people and for sorting faces.

## A new face: one field in `tools/scene-maker-heads/heads.json`
    "race": "kessari"
- One of: `human`, `liss`, `green`, `violet`, `hurn`, `kessari`, `naiun`, `velune`, `ennu`, `ordin`, `thrum`, `orrukai`, `ouranth`, a young people as `young-1` to `young-30`, or `other` for one that fits none.
- Leave it out for a human face: the 40 heads there now need no change.
- It can be written from today: `many.py` leaves it alone and the game's list stays the same until the tags are built (tried).
- Which is which, by looks:

| Write | Looks like |
| --- | --- |
| `liss` | pale or silver-blue skin, pointed ears, white and gold |
| `green` | pointed ears, green skin, leaves and bark |
| `violet` | pointed ears, grey-violet skin, black and midnight blue (the dark elves) |
| `hurn` | big horns, black or ash skin, glowing cracks |
| `kessari` | lizard, snake or crocodile |
| `naiun` | fish or sea people, fins, blue |
| `velune` | moth-like, cream, feelers or wings |
| `ennu` | grey, bald, big black eyes |
| `ordin` | robot, bare metal |
| `thrum` | insect, black and red |
| `orrukai` | blue skin with glowing veins, soldier |
| `ouranth` | white, gold and pearl, hardly a face |
