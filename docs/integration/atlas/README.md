# Living Atlas · a continuous 2D map for Open Historia Haze

**22 December 2026 · Planning branch `atlas/plan` · Roboticist 6.6 first**

[Open the original reference at full size](living-atlas.webp) · [Visual guide](visual-guide.md) · [Start an agent](assignments.md) · [Technical agreement](interfaces.md) · [Acceptance and tests](checks.md)

![Owner-approved concept. A political world map with shaded oceans above three close views of London, Tokyo and Rio.](living-atlas.webp)

**One map fills the existing game window.** The three city panels illustrate different places you can zoom into. In play, the player scrolls from the United Kingdom to the Thames, finds their Hackney home and clicks it to open the existing character screen. Scrolling back out restores the political map. The Advisor, date, timeline and other game controls stay usable throughout.

## Backup guides if an agent pauses

[Astra 1 · geography and offline data](backup-astra-1.md) · [Astra 2 · cartography and rendering](backup-astra-2.md)

The original agents keep their assignments. Each guide includes a short checkpoint for the outgoing agent and a copyable prompt for the replacement. Activate a replacement only after the owner transfers that role. Use the live branch, report and board to identify the latest working commit.

## What to start today

Open [the assignments](assignments.md) and give each agent its own short brief. Astra 3 is the current assistant and coordinates the two other Astra sessions. The Claude sessions finish their current work first. They can join individually.

| Who | First result | Parallel work |
|---|---|---|
| [Astra 1](assignments.md#astra-1) | A small London map extract that can be loaded and removed safely | Prove the source, size, rights and offline behaviour |
| [Astra 2](assignments.md#astra-2) | A flat world and London style compared to this image | Use a tiny invented street fixture before real tiles arrive |
| [Astra 3](assignments.md#astra-3) | A switchable prototype in the actual game with the existing markers | Capture the baseline and connect both contributions |
| [Claude A](assignments.md#claude-a) | Independent visual, performance and save checks | Can start with the unchanged game once free |
| [Claude B](assignments.md#claude-b) | Region downloads, validation and recovery | Can start with a fake archive once the pack format is agreed |
| [Claude C](assignments.md#claude-c) | Readable groups of homes, people and businesses | Can start with synthetic markers once their inputs are agreed |

**First demonstration.** A player opens a disposable 6.6 game, turns on Living Atlas, zooms through London to Hackney, opens a home, uses Find me and turns the feature off again. The Thames, roads and parks should be recognisable without labels. Use the same save and camera for the before and after. Show the same trip with the London pack missing. The game must remain playable.

## Delivery order

| Stage | What changes for the player | Evidence required to move on |
|---|---|---|
| 0 · Baseline | Existing world, Britain and London at matched zooms | Record the selected map, fill opacity, weather, loaded sources and missing tiles. Compare Ocean with Streets where available. Identify what hides detail before changing the style. |
| 1A · London | One optional map style, geographic detail and working game markers | Real London data inside the game. Before and after at identical cameras plus an uninterrupted zoom recording. No blank frame when the source fails. |
| 1B · Three cities | The same style handles London, Tokyo and Rio | All three pass the [city checks](visual-guide.md#three-city-tests) without city-specific paint rules. Demonstrate one area outside the packs. |
| 2 · World coverage | Players can obtain additional regions as needed | Verified regional delivery and attribution, or a documented manual pack route. Prove a small town, a sparse area, a pack edge and the date line. Publish the actual coverage and gaps. |
| 3 · Release candidate | Clearer groups, local preferences, reliable switching and existing game panels | Independent checks on the combined branch, current trunk retest, full build, visual comparison, update notice, rollback and owner review. |

Stages describe evidence, not a timetable. The Astra team can deliver the first demonstration on its own. If Claude B is busy, side-load verified local packs. If Claude C is busy, preserve the current clickable markers. If Claude A is busy, Astra 3 runs the initial checks and records independent review as outstanding.

## Boundaries

- Keep the map flat, with shaded terrain painted into the view. No extruded buildings, tilted camera or new city simulation. Existing globe, Moon, custom maps and other modes retain their current behaviour outside Atlas.
- Keep political ownership and game dates authoritative. The reference sets the mood, hierarchy and density. Actual coastlines and streets come from geographical data. A modern street pack may differ from the world of 2016.
- Keep existing records and saves. The map reads the result of a move, purchase or timeskip. It cannot perform one by itself. No new model calls, prompt context, keyword detection or work inside the timeskip loop.
- Keep the feature optional during development. Existing map choices stay available. A local pack proves the approach without subscribing to a service, deploying a server or bundling a planet download.
- This is a development plan. No game change, paid service, release, merge or additional agent session has been started by this document.

## Repository starting point

Planning snapshot [`b99db59d`](https://github.com/HazePURPLEx/open-historia-haze/commit/b99db59d076e05212ba3ea9b86d3398f2d3041df) on `fix-advisor-integration`. The three Claude sessions have active repairs. Recheck the [live board](https://github.com/HazePURPLEx/open-historia-haze/blob/agents/board/BOARD.md) and [bug list](https://github.com/HazePURPLEx/open-historia-haze/blob/agents/board/BUGS.md) before claiming implementation work. Read [START-HERE](../../../START-HERE.md), [AGENTS](../../../AGENTS.md), [map vocabulary](../../../CONTEXT.md), [Astra guidance](../../Astra-Learning.md) and the [handoff format](../../agents/handoff.md) on current trunk.

[Planning handoff](planning.md) · [Repeatable camera positions](cameras.json)
