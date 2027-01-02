# The opening scene of Rise to Power

**Banked on 31 December 2026. It is not being built.** The game starts on 1 January 2016 as before, and its opening text is unchanged. This folder keeps the scene so that it can be picked up later. Contains story secrets.

| Page | What it is |
| --- | --- |
| [story.md](story.md) | What happens, from the flat to "Hello, sir.", with the owner's nine target pictures |
| [script.md](script.md) | Every word that is thought, said or shown, in order |
| [pictures/](pictures/) | The nine target pictures. Number 2, the stairs, was never made |

## What it is about

He means to end his life on the last night of 2015, and walks to London Bridge. At midnight time stops, and the selves he once was stop him. It is where his powers, his three voices and JAX come from.

**How it is told, whoever builds it:**
- That he means to end his life is unmistakable. It shows in what he leaves behind and how he says goodbye, never in how it would be done.
- The scene takes him to the edge. No key does that, how he gets there isn't shown, and the picture never looks down.
- Time stops before anything happens. Nobody falls, and there is no other ending.
- What is in the envelope is never shown.
- Nothing that could be used for it lies in a room or a window. Nobody in the crowd is a child. He is eighteen.
- The only choice on the bridge is "Yes.": to live.
- No warning screen and no way to skip it, by the owner's decision.

## What the owner has decided, and what is open

**Decided:** he starts in the flat shortly before midnight, in the rain, while others celebrate; one way to the bridge; the clock moves only when he reaches certain points; the line when he leaves the way; time freezing at midnight with him at the edge; the Warlord, the Architect and the Paragon telling him to stop; "This is not our time."; the merging; gold and blue lightning; JAX as a voice and a ring only, with no body, greeting him with "Hello, sir."; the player chooses his own man first (built: the screen "Who are you?" in New Game), a man for now.

**Open:**
- The newest words in script.md were written on the last evening. The owner has not confirmed them line by line.
- The scenario's own opening text says he fell asleep on his floor and woke up changed. It has to follow this scene when the scene comes in. The game's AI reads that text, so its exact words need the owner's yes first. `scripts/scenarios/rise-to-power.test.js` also refuses some words of an older bridge version.

## What exists

Nothing of it is in `try/editor`.

| What | Branch | State |
| --- | --- | --- |
| The whole scene, playable from flat to "Hello, sir.", with sounds and a page to walk it | `claude/project-thread-x0y6nq` | **Refused.** Guide: `docs/integration/worlds/london-opening.md`. Its words are the older ones |
| Kingsland Road and the house on the Fate Engine | `claude/project-thread-5zzemz` | Begun and stopped at a street one can stand in. Guide: `docs/integration/worlds/new-city.md`, also the recipe for any further street |
| Choosing the man | `try/editor` | In the game (pull request 411) |

Worth keeping from the first one: the order of events and checkpoints (`src/Game/Space/london/opening.js`), the three selves with their clothes, armour and lightning (`selves.js`, `bolts.js`), and the makers that build the real street out of the open map (`scripts/space-age/london/`). Whatever shows that map must name © OpenStreetMap contributors, OpenMapTiles and OpenFreeMap.

## What was refused, and why

The owner walked the first version on a real PC:
- **Very long loads, and it stood still.** Flat, street and bridge were three places, each made whole in one go at every cut. The street alone meant 24 whole people, 2 GB of pictures and 64 shader programs, with nothing drawn meanwhile. The measurements are in its guide.
- **It looked poorer than its own still pictures,** with broken hands and people holding their arms out.
- **The rain was harsh and far too loud.** It was generated noise, not a recording.
- **It had a drawing of its own** instead of the Fate Engine, so none of what the Liss' city had taught was in it.

The lesson: judge a place one walks in by a film through the player's eyes, not by stills, and build it on the Fate Engine from the first day.

## Two ways on

**1. Told in pictures.** About ten full-screen pictures in the style of these nine, the lines appearing one by one, with rain, the ticking watch, the voicemail and midnight, and "Yes." at the end. Two or three minutes, hardly any loading, no AI while playing. The catch: the player chooses his own face, so the pictures must show him from behind, his hands, his shape in a wet window, and the people around him. Seven of the nine show his face and would have to be made again. It needs recorded rain with a licence that allows selling.

**2. Walked on the Fate Engine.** Flat, stairs, front door and street as one place without a cut, going on from `claude/project-thread-5zzemz`; then the bridge the same way. Suggested: one walks through his eyes, and the held moments are shown from outside, as in the pictures. Nothing is shown to the owner before a film from the player's eyes holds up beside the pictures, with hands seen from close by, and the shaders have been timed with Windows' compiler.

The first can come soon and be replaced by the second later. The story and the script serve both.
