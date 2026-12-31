# ChatGPT's advice on graphics and engine (31 December 2026)

Its words, saved for a later review. Its costs are its own guesses, not measured. Our verdict comes at the end, once all parts are in.

## Part 1: Technical assessment
You can get surprisingly close to the concept artwork with the existing engine. It inspected the branch claude/project-thread-qezx2r, the shared world builder, crowd renderer, shaders, WebGPU experiment and a Liss gameplay screenshot. Several techniques needed for the other capitals already exist in the code.

Subjective estimates of achievable likeness to the concepts, not measured:

| Capital | Likeness | Difficulty | Biggest challenge |
|---|---|---|---|
| Hurn | 85–95% | Medium | Convincing firelight and detailed armour |
| Ordin | 85–95% | Medium–high | Wet reflections and large-scale movement |
| Ouranth | 80–90% | High | Organic architecture and iridescent materials |
| Liss | 85–95% | Medium | Surface detail, lighting and vegetation |

The remaining difference comes from cinematic lighting, character detail and the amount of handcrafted detail in concept artwork.

## Part 2: Performance budget
At 90 FPS there are 11.11 ms per frame.

| Measurement | Current | Budget |
|---|---|---|
| CPU | ~7.0 ms | 11.11 ms |
| GPU | ~6.5 ms | 11.11 ms |
| Draw calls | ~850 | Target 550–650 |
| Triangles | ~5.8 million | Profile before increasing |
| FPS | 119–135 | Minimum 90 |

CPU and GPU work can overlap, so don't simply add them. Aim for 9 ms CPU and 9 ms GPU in normal play, about 2 ms of margin for demanding moments. The complete game with AI processing, crowds, interiors and rapid camera movement still needs testing.

What it found in the code:

| File | Existing capability |
|---|---|
| scene.js | Instancing, LOD, planar reflections, shadow management |
| fine.js | Environment reflections, material sheen, pearl effects |
| weather.js | GPU-driven rain, smoke, ash, embers |
| ownLook.js | Molten surfaces and lava |
| gleam.js | Precomputed street lighting |
| far.js | City environment cubemap, distant shadows |
| figures.js | GPU skeletal animation, instanced crowds, four LOD levels |

## Part 3: The five biggest visual improvements
Provisional estimates; they need measuring on the Windows machine.

| Priority | Technique | Extra GPU cost | Impact |
|---|---|---|---|
| 1 | Baked indirect lighting | 0.1–0.5 ms | Excellent |
| 2 | Material roughness and reflection variation | 0.2–0.6 ms | Excellent |
| 3 | Surface detail and edge treatment | 0.1–0.4 ms | Excellent |
| 4 | Localised atmospheric lighting | 0.2–0.7 ms | Very high |
| 5 | Environmental animation | 0.1–0.4 ms | Very high |

They can have little CPU overhead when built into existing materials and batches.

### 1. Baked indirect lighting (its first investment)
Extend gleam.js, which already calculates street lighting into a texture. Add:
- Coloured bounce lighting from nearby surfaces
- Darkening underneath arches and balconies
- Warm light spilling from windows
- Orange illumination beside molten channels
- Violet illumination around Ouranth crystals
- Cool reflected light beneath Ordin towers

Generate these during loading or offline. For multilevel streets use separate height layers or sparse irradiance probes, because a single overhead lighting texture cannot distinguish stacked floors.

### 2. Better material response
The Liss screenshot shows excellent scale, but some surfaces respond to light too similarly. Suggested starting roughness:

| Material | Roughness |
|---|---|
| Wet Ordin pavement | 0.08–0.20 |
| Polished black armour | 0.18–0.32 |
| Brushed metal | 0.30–0.50 |
| Hurn basalt | 0.65–0.90 |
| Ouranth pearl | 0.18–0.35 |
| Gold detailing | 0.15–0.30 |

Use the existing environment cubemap, packed material textures and fresnel calculations. The foundation is already in fine.js.

### 3. Improve surfaces within 20 metres
Where it sees the biggest difference between the gameplay screenshot and the concepts. Add:
- Small bevels along architectural edges
- Detail normal maps
- Recessed seams between panels
- Material-specific surface variation
- Ambient darkening at intersections
- Fine manufacturing details on nearby vehicles
- Subtle wear where people actually walk

Use actual geometry for the closest important objects and textures for smaller details. A perfectly flat rectangular wall will look artificial regardless of how many millions of triangles are behind it.

### 4. Localised atmosphere
Use depth-aware fog and restrained transparent light volumes.

| City | Atmosphere |
|---|---|
| Hurn | Smoke, furnace haze, drifting sparks |
| Ordin | Fine rain, low mist, illuminated rainfall |
| Ouranth | Suspended luminous particles, soft violet haze |
| Liss | Humid atmosphere, reflected canal light |

Avoid full-resolution volumetric ray marching. Localised meshes and depth-based effects should achieve most of the appearance.

### 5. Make the environment move
Much of the perceived quality comes from movement:
- Ships passing between distant buildings
- Curtains and banners reacting to wind
- Machinery operating inside shops
- Windows gradually changing illumination
- Moving reflections from passing transport
- Ouranth rings slowly rotating
- Hurn furnaces periodically releasing sparks

Drive these through shader time and instance attributes wherever possible. No additional AI tokens are necessary.

## Part 4: Reducing draw calls
It read the WebGPU benchmark report (scripts/space-age/webgpu-trial/README.md on claude/project-thread-jpdm74), which estimates about 8–9 microseconds of processor time per draw.

| Draw calls | Estimated submission time at 8.5 µs |
|---|---|
| 850 | 7.23 ms |
| 700 | 5.95 ms |
| 600 | 5.10 ms |
| 500 | 4.25 ms |

Not perfectly linear, but removing 250 calls could recover around 2 ms of processor time.

### A. Measure where the 850 calls originate
Before restructuring anything, introduce a per-pass breakdown. Proposed budgets, not measured:

| Category | Target |
|---|---|
| Architecture | 120 |
| Terrain and ground | 40 |
| Props and vegetation | 60 |
| Crowds | 120 |
| Vehicles | 30 |
| Shadows | 80 |
| Reflections | 90 |
| Post-processing and effects | 30 |
| Total | 570 |

The renderer already disables automatic statistics resets, which makes this easier.

### B. Reduce crowd batch fragmentation
One of the most promising opportunities. The crowd renderer creates separate geometry batches for each appearance and LOD, plus separate shadow batches. With 24 appearances that can mean 24 × 4 appearance/LOD batches, 24 × 2 shadow batches and additional carried-object batches: 144 potential batches before accessories, although only populated ones draw. Investigate:
- Shared body geometry where compatible
- Texture arrays for different appearances
- Per-instance appearance selection
- Common distant crowd geometry
- Shared simplified shadow geometry

Preserve the approved faces, bodies, hair and outfits.

### C. Introduce THREE.BatchedMesh selectively
Instancing is already used well for identical geometry. BatchedMesh (https://threejs.org/docs/pages/BatchedMesh.html) is useful when different geometries share a material: benches, machinery, street furniture, architectural ornaments. Check WEBGL_multi_draw support inside the actual Electron application and benchmark the fallback path. Trial it on static props first; don't replace the whole custom instancing system.

### D. Combine architectural details
A Hurn building might contain a basalt foundation, metal walls, gold edging, windows, decorative ribs and glowing strips. Encode the surface type into vertex attributes and draw compatible opaque parts together. The existing OF material system in net.js already supports this. Avoid merging objects into geometry with numerous material groups: three.js draws those groups separately (https://threejs.org/docs/pages/BufferGeometry.html).

### E. Reduce secondary-pass work
For reflections and shadows:
- Exclude small decorative objects
- Use simplified crowd silhouettes
- Remove invisible interiors
- Use the cheapest appropriate tower geometry
- Cache static shadows where possible
- Avoid rendering weather particles into reflections

The existing mirror already simplifies some geometry; extend that approach.

## Part 5: How to build each capital
### Hurn: the easiest dramatic improvement (feasibility very high)

| Feature | Implementation |
|---|---|
| Molten iron | Animated emissive shader |
| Glowing cracks | Emissive mask with noise |
| Furnace lighting | Precomputed orange light field |
| Sparks | GPU-instanced particles |
| Smoke | Low-overdraw animated billboards |
| Horn arches | Reusable procedural curved geometry |
| Basalt | Instanced hexagonal columns |
| Armour | Shared metallic material with variation |

Molten iron: lavaLook, HEAT and OF.ember exist already. Extend them with:
- Two scrolling noise textures
- Directional flow following the channel
- Dark cooling crust along the edges
- Bright orange centres
- Existing bloom
- Baked illumination on surrounding buildings

Estimated extra cost: 0.3–0.9 ms GPU for the street effects, depending on screen coverage. The molten channels could become the most visually impressive feature in the game for little processing cost.

### Ordin: the most demanding (feasibility high)
The real challenge is the mirror pavement.

Rain: weather.js already has a rain preset with 5,200 particles. Keep it and add:
- Camera-local rainfall
- Small animated pavement ripples
- Rain intensity around illuminated areas
- Dry zones beneath roofs
- Fine water droplets on armour materials

Wet reflections in three layers:

| Reflection | Technique |
|---|---|
| Distant towers | Existing city cubemap |
| Nearby architecture and people | Single planar reflection |
| Surface imperfections | Animated normal maps and roughness masks |

The existing maximum-quality mirror already renders at half the screen width and height, about a quarter of the pixels. Adapt it to a predominantly flat Ordin boulevard; use the cubemap for elevated platforms and uneven surfaces. Do not create a mirror for every pavement panel. Estimated cost: 0.9–2.0 ms GPU for reflection and rain, with extra CPU submission; some of it replaces the Liss water reflection cost.

Giant soldiers: the 25-metre Hush soldiers are entirely achievable. Use high-detail close models, simplified distant models and a limited number of animated giants at once. Height itself is inexpensive; geometry, shadows and materials determine the cost. The Hall of Mending could become one of Fate's strongest visual landmarks.

### Ouranth: the greatest artistic challenge (feasibility high, if the architecture gets enough attention)
The code already has OF.shell, OF.metal, OF.ember, OF.ice, OF.water: a dedicated mother-of-pearl surface and view-dependent colour.

Mother-of-pearl: extend the shell shader with
- Fresnel reflections
- View-dependent iridescence
- Subtle thickness variation
- Directional shell growth patterns
- Warm internal illumination

A small lookup texture could give controlled iridescent colours without a physical thin-film simulation.

Captured star:
- One sphere with animated procedural plasma
- A small number of transparent corona layers
- Instanced or merged orbital rings
- Existing bloom
- A corresponding directional lighting setup

Garden gate: at first a perspective-responsive destination panorama, or a simplified destination scene rendered to a texture. Load the actual destination as the player approaches and transfer them when ready. Rendering two complete planets at once would be an unnecessary performance risk.

Ouranth themselves could be cheaper to animate than the Liss population: floating, rotating rings, opening petals, slow hand movements, pulsing inner light; much of it in vertex shaders and instancing.

Estimated cost: 0.5–1.5 ms extra GPU for the signature materials and effects, without a live portal. The hardest part will be genuinely beautiful organic architecture: an art and procedural modelling problem.

## Part 6: Making 500+ people feel alive
The crowd system already has ten walking styles, four LOD levels, GPU animation and detailed nearby models. Prioritise behaviour and visual variety.

| Distance | Representation |
|---|---|
| 0–5 m | Existing full-detail characters |
| 5–15 m | High-detail instanced characters |
| 15–35 m | Simplified animated characters |
| 35–85 m | Low-detail animated characters |
| 85–200 m | Very simplified silhouettes |
| Beyond 200 m | Distant representations where needed |

Prevent the clone effect: give every NPC a fixed identity seed that controls
- Approved appearance selection
- Animation starting position
- Walking speed with matching stride
- Idle behaviour
- Head movements
- Carried items
- Destination
- Social group

Avoid placing identical-looking people next to one another.

| People | Crowd behaviour |
|---|---|
| Hurn | Groups of warriors, arguments, spectators, smiths, processions |
| Ordin | Precise formations, coordinated crossings, simultaneous pauses |
| Ouranth | Sparse population, almost imperceptible movement |
| Liss | Social groups, couples, shopping, conversation, leisure |

Support 500+ NPCs technically without forcing 500 visible pedestrians on every civilisation. The Ouranth would probably feel more powerful with twelve enormous, almost motionless inhabitants on an avenue.

## Part 7: The remaining vegetation shimmer
In look.js the material already enables alphaToCoverage, but the leaf shader also uses a hard alpha discard threshold. That hard cutoff can still make distant leaves flicker. Test:
1. Coverage-preserving alpha mipmaps
2. Smooth derivative-based alpha transitions
3. Actual partial alpha output on the MSAA foliage path
4. Matching shadow cutout behaviour
5. Simplified foliage clusters at distance

Three.js supports alpha-to-coverage for smoothing cutout edges with MSAA (https://threejs.org/docs/pages/Material.html). A promising investigation, but moving footage and an A/B test are needed to confirm the cause.

## Part 8: Change engine or move to WebGPU?
Recommendation: stay on WebGL 2. The earlier testing was sensible. Changing resolveStencilBuffer to false took maximum from about 59–66 to 119–135 FPS, which shows how much can stay hidden in the existing pipeline; look for similar bottlenecks before considering a migration.

| Technology | Recommendation |
|---|---|
| Three.js / WebGL 2 | Continue |
| WebGPU | Keep an experimental branch |
| Unreal, Unity, Godot | No current justification for a rewrite |
| Custom native renderer | Only if a future requirement demands it |

ShaderMaterial is specific to WebGLRenderer, so the custom GLSL collection is a real migration cost.

Reconsider WebGPU for:
- Several thousand fully animated characters
- GPU-driven instance culling and indirect rendering
- Hundreds of genuinely dynamic lights
- Compute-driven environmental simulation
- Workloads consistently over the frame budget after optimisation

Before approving a migration, a complete comparable street must show:
- At least 20% improvement in CPU or GPU time on the limiting component
- Better worst-case frame times
- Identical or improved image quality
- No new shader compilation stutters
- Acceptable loading times and memory

Test the actual Electron Windows application with identical cameras, crowds, shops, weather and movement.

## Part 9: Priorities it suggests
1. A per-pass draw-call and frame-time profiler
2. Reduce draw calls towards 600 without visual loss
3. Extend baked lighting into coloured indirect illumination
4. Improve close-range materials, bevels and detail
5. Resolve vegetation shimmer
6. Build a small, representative street section for each approved capital
7. Test 500+ NPCs with interiors, transport and weather
8. Expand successful prototypes into full capitals

For approval, measure frame times across scripted walks, rapid turns, entering buildings, riding trains and teleporting. Record 1% lows, 0.1% lows and every frame over 11.11 ms. A 135 FPS average can still conceal stuttering.

Verdict: architectural scale excellent; procedural generation excellent foundation; crowds strong; lighting the biggest opportunity; materials strong potential; many effects already there; 90 FPS plausible, requires testing; concept art highly achievable stylistically. The biggest limits are asset quality, lighting and artistic execution, not the technology. Use the twelve concept pictures as targets. All projections come from code inspection and supplied benchmarks; it did not run the game and changed no files.

---

# Our review (first pass, not yet checked in the code)

**Newer numbers than it had:** a recording of the playable city on the target PC (window 1225 x 739, maximum) shows 115–130 pictures a second before a shoot-out and 87–100 during it, processor and card both about 10 ms. So the spare room it counts on is mostly gone. Making room comes before new effects.

**Do first, for the Liss' city**
- A breakdown of what draws the 750 or so pieces, then fewer pieces (parts 4A, 4D, 4E). Nothing seen may change.
- The crowd's many groups (part 4B), above all their shadows and distant people. Count how many really draw before changing anything.
- The leaves (part 7), compared in motion before and after.
- Worst pictures, not only averages: 1% lows and every picture over 11 ms.

**Then, for looks**
- Coloured light from surroundings, worked out beforehand (part 3.1). Best value for its cost.
- Surfaces near the player (part 3.3) and how each material shines (part 3.2).

**For the other capitals**
- One short piece of street each, judged and measured, before a whole capital is built (priority 6).
- Hurn: molten channels. Ordin: one mirror for the flat avenue. Ouranth: few, huge, almost still inhabitants; the gate shows a picture of the other place, not a second live world.

**Careful with**
- Its costs in milliseconds and the likeness in per cent are guesses.
- BatchedMesh (4C) only if the breakdown shows many small different things; test in Electron.

**Not now:** another engine or WebGPU. It agrees with our own tests.

# Targets agreed afterwards (31 December, 00:51)
ChatGPT accepted the correction. Proposed targets:

| Priority | Target |
|---|---|
| Combat | 110–120 pictures a second before graphical upgrades |
| Draw calls | Investigate reducing towards 600 |
| Minimum | 90 in demanding play |
| Vegetation | No shimmer left |
| Lighting | Inexpensive coloured bounce light |
| New capitals | One 50–100 metre trial street each |

Every optimisation comes with before and after pictures and measurements, combat included. The ambition of the twelve concepts is not lowered.

Our addition: the speed work happens in the shared builder before the other capitals start, and only one team changes the shared builder at a time.
