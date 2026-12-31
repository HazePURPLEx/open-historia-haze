# Fate city rendering review — Astra 2

Reviewed [claude/project-thread-7gh6fi at ad036233](https://github.com/HazePURPLEx/open-historia-haze/tree/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made) with Three.js r188, WebGL 2 and the Windows Electron 44 client in mind. Scope covers the shared city renderer and Liss. Crowd code is excluded.

This is a source review. The savings below are hypotheses. No frame times, draw totals or triangle totals were measured on this revision. The earlier RTX 3070 baseline predates the latest geometry reductions. The combat target of 110–120 FPS allows 8.33–9.09 ms per frame, with 11.11 ms at the 90 FPS floor. The aim is roughly 600 calls with unchanged appearance.

## Where the work goes on maximum

| Stage | Work submitted | When |
| --- | --- | --- |
| Main picture | Full-resolution half-float colour, 4× MSAA, depth and stencil. One draw per visible terrain or sea tile and per populated shape/detail batch, plus interiors, traffic, sky and effects. | Every frame |
| Local shadows | 4096² sun map and 1024² overhead map. Each redraw submits eligible casters again. | Sun when requested on maximum. Both on recentering or a forced refresh. |
| Distant shadow | Separate 4096² map of simplified city geometry | Initial load, large moves and periodic refreshes |
| Water | Another city view at half width and height with simpler static geometry and selected objects hidden | When a sheet passes the visibility test |
| Environment | Six 256² cube faces, each drawing simplified geometry, sky, ground and optional clouds | Normally staggered after movement, all six at startup or a large jump |
| Film | Two half-resolution ambient occlusion passes, five glow reductions, four additive expansions and one final composite | 12 draws and 12 triangles with all effects enabled |

[scene.js#L60–64](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/scene.js#L60-L64) and [tile.js#L4–11](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/tile.js#L4-L11) give **8,712, 2,312 or 200 triangles** per tile for index strides 1, 2 or 8 including skirts. The Liss seabed typically uses stride 2 and deeper water above larger tiles uses stride 8. For instanced shapes, multiply the index count divided by three by the actual submitted instance count for each pass. The land field returned at [scene.js#L168–170](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/scene.js#L168-L170) sums visible flags before camera culling and excludes water. It cannot identify actual pass costs.

The renderer disables automatic statistics resets and resets once before drawing. Capture successive differences in calls and triangles around the far, mirror and film stages, splitting out the shadow framebuffers inside the scene renders. Compare stationary, turning, combat and relocation frames separately. Disabling the farShade or around shader lookups alone still leaves the far scene updates running ([scene.js#L135–141](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/scene.js#L135-L141) and [scene.js#L152–158](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/scene.js#L152-L158)).

Street lamps are already baked once in [gleam.js#L7–10](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/gleam.js#L7-L10). Near surfaces can still use five samples of that texture in [fine.js#L15–19](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/fine.js#L15-L19). No explicit recurring GPU-to-CPU pixel readback was found in these paths. [film.js#L25–28](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/film.js#L25-L28) already suppresses stencil resolve. The recurring copies identified below are primarily CPU list copies and GPU uploads.

## Findings in priority order

### 1. The water view can consume the main shadow refresh

[scene.js#L152–158](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/scene.js#L152-L158) and [scene.js#L168–169](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/scene.js#L168-L169) · **Very high confidence**

**Observed.** The mirror hides objects and substitutes simpler geometry before rendering the same scene and lights. It runs before the main view with shadow updates enabled. [Three.js shadow handling](https://github.com/mrdoob/three.js/blob/r188/src/renderers/webgl/WebGLShadowMap.js#L170-L378) consumes each pending light update and clears its flag. Restoring the meshes does not restore those flags.

**Change and expected benefit.** Schedule each pending shadow refresh once with the complete caster set before applying mirror substitutions. Prevent the mirror from consuming another refresh. This protects image correctness and gives a consistent timing baseline. Full casters may cost more.

**Proof and risk.** Force a refresh at a fixed camera, then compare the shadow framebuffer and caster geometry with the mirror enabled and disabled. Check nearby plants and building edges. Incorrect ordering could produce stale maps or two updates per light.

### 2. The fallback sea triggers reflection renders with no water in view

[scene.js#L129–129](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/scene.js#L129-L129), [scene.js#L152–158](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/scene.js#L152-L158) and [worlds/liss-city.js#L116–120](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/worlds/liss-city.js#L116-L120) · **High confidence**

**Observed.** The canal has bounds. The fallback sea has none, so the visibility predicate returns true whenever that sheet is selected. A camera above the sea outside the canal rectangle can face entirely upwards and still render the mirror.

**Change and possible saving.** Reject sheets outside the camera frustum using conservative surface bounds that include wave displacement. Skip the entire mirror pass in qualifying views, potentially dozens of calls. Frustum checks alone cannot detect a wall hiding otherwise visible water.

**Proof and risk.** Compare the mirror framebuffer submissions and timings with effect("mirror", false) while looking up, inside a shop, facing a wall and looking along the canal. Check screen edges and transitions between canal and sea for disappearing reflections. Control shadow refreshes as in finding 1.

### 3. Local shadows process geometry well outside the light volume

[scene.js#L90–90](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/scene.js#L90-L90), [scene.js#L109–116](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/scene.js#L109-L116), [scene.js#L125–125](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/scene.js#L125-L125) and [kitCanal.js#L214–222](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/kitCanal.js#L214-L222) · **High confidence**

**Observed.** Instanced meshes disable frustum culling. The first two detail levels can cast shadows. Some second levels reach 420 or 900 m while the local shadow cameras cover 240 m across. The GPU receives the entire eligible batch even when only a few instances can affect the map.

**Change and possible saving.** Build compact caster lists using conservative transformed shape bounds against each light volume. Reuse static lists until the volume or geometry changes. This can remove substantial vertex work on frequent sun refreshes. Calls fall only where a batch becomes empty.

**Proof and risk.** Count submitted and intersecting instances and triangles per light during combat. Compare shadow silhouettes against the original, including tall towers and long angled shadows. Player distance alone would reject valid casters.

### 4. Camera rotation recopies and uploads unchanged static batches

[scene.js#L103–112](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/scene.js#L103-L112) and [spread.js#L5–5](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/spread.js#L5-L5) · **Very high confidence**

**Observed.** Rotation beyond the matrix tolerance invalidates fill(). It scans nearby cells, copies qualifying rows and flags every populated buffer for upload, including unchanged lists. Each row contains ten floats. Rewriting 25,000 rows would move 1 MB per update. Matrix slices, Object.values arrays, mirror scratch arrays and the per-frame square list at scene.js:169 also allocate temporary memory.

**Change and possible saving.** Preserve stable batch membership and ordering where possible, track dirty ranges, and reuse scratch storage. This targets CPU time, garbage collection and upload bandwidth during rapid turns. It need not reduce draw count.

**Proof and risk.** Record fill() time, allocation samples, bufferSubData bytes and unchanged batches during a stationary 360-degree turn and repeated combat turns. Check worker arrivals, field-of-view changes, resize and detail transitions. Incorrect invalidation can leave holes or stale objects.

### 5. A grown instance buffer can retain its original draw limit

[scene.js#L90–91](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/scene.js#L90-L91), [scene.js#L147–150](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/scene.js#L147-L150) and [far.js#L14–23](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/far.js#L14-L23) · **Very high confidence in the mechanism**

**Observed.** Growth replaces attributes on existing geometry. [Three.js binding setup](https://github.com/mrdoob/three.js/blob/r188/src/renderers/webgl/WebGLBindingStates.js#L375-L378) records the capacity only when undefined. [The renderer](https://github.com/mrdoob/three.js/blob/r188/src/renderers/WebGLRenderer.js#L1356-L1361) clamps the requested count to that cached capacity. A batch first drawn at capacity 16 can stay capped at 16 after growing to 32.

**Change and expected benefit.** Renew the geometry binding or safely invalidate the cached capacity on growth, including mirror and distant variants. This protects correctness. Restoring missing instances could increase rendering cost.

**Proof and risk.** Draw 16, grow to 32 after the first render, and compare requested counts with the actual instanced draw in all three views. Check shared attribute lifetimes before disposing any old geometry. Private renderer fields are version-sensitive.

### 6. Every environment face receives the surrounding city batches

[far.js#L8–23](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/far.js#L8-L23) and [far.js#L30–42](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/far.js#L30-L42) · **High confidence**

**Observed.** The far renderer gathers qualifying objects within 4,200 m and disables mesh frustum culling. Each face receives the full batches. A horizontal jump over 500 m from the shadow anchor also drains the gather generator, draws the distant shadow and renders all six faces synchronously.

**Change and possible saving.** Use conservative spatial groups or compact per-face lists. Where the transition allows it, stage relocation work and keep the previous complete cube until its replacement is ready. This can reduce repeated vertex processing and the longest relocation frames.

**Proof and risk.** Compare submitted triangles per face with intersecting geometry, then trace a jump exceeding 500 m. Fine partitions can increase calls. Updating a visible cube piecemeal can create seams or stale reflections.

### 7. Textured leaves discard pixels before supplying gradual sample coverage

[look.js#L108–123](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/look.js#L108-L123), [look.js#L154–154](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/look.js#L154-L154), [leaves.js#L7–30](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/leaves.js#L7-L30) and [net.js#L6–7](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/net.js#L6-L7) · **Very high confidence in the binary edge, unmeasured contribution to shimmer**

**Observed.** The material enables alpha-to-coverage. The textured leaf branch discards below a varying threshold and leaves surviving alpha fully opaque. Consequently texture edges switch abruptly. The atlas already has mipmaps and anisotropic filtering. Screen-space detail dithering at look.js:121 and wind can contribute separately.

**Proposed change.** Keep the existing filtered texture sample and distance threshold. On multisampled targets replace the binary leaf test with the following, calculating derivatives before divergent discards where possible.

```glsl
float cutoff = mix(.45, .22, smoothstep(1., 6., n_));
float width_ = max(fwidth(l_.a), .001);
float coverage = smoothstep(cutoff - width_ * .5,
                            cutoff + width_ * .5, l_.a);
if (coverage <= .001) discard;
diffuseColor.a *= coverage;
```

Retain the original hard threshold on single-sample targets, including the mirror and the film path with smoothing disabled. Select the path by actual target sampling. Keep the depth pass binary but narrow its current open-ended material test to textured leaves alone.

```glsl
if (vLeaf.x > 8.5 && vLeaf.x < 9.5 &&
    texture2D(leaves, vLeaf.yz).a < .4) discard;
```

**Benefit, proof and risk.** The existing shadow test also admits hulls, lights, metal and water whenever those objects cast. Narrowing it avoids unrelated leaf samples and false holes. The primary gain is temporal stability. Slowly pan past the same trees with wind frozen, then enabled. Compare 4×, 2× and single-sample captures both inside and outside detail transitions. Watch canopy density, softened edges, reflection cutouts and shadow shape.

### 8. Eviction omits the separate water geometry

[scene.js#L61–64](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/scene.js#L61-L64), [scene.js#L76–79](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/scene.js#L76-L79) and [scene.js#L169–170](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/scene.js#L169-L170) · **High confidence in missing disposal, uncertain retained memory**

**Observed.** Water receives a separate geometry sharing terrain attributes. Eviction removes both meshes but explicitly disposes only the terrain geometry. World teardown repeats the omission. Shared tile indices also pass through [Three.js geometry disposal](https://github.com/mrdoob/three.js/blob/r188/src/renderers/webgl/WebGLGeometries.js#L16-L55), which removes attribute buffers.

**Change and possible saving.** Establish ownership for shared indices and attributes, then retire both geometries explicitly. This can reduce resource churn and delayed cleanup on long journeys. The code alone does not establish permanent GPU leakage.

**Proof and risk.** Travel several kilometres and return repeatedly. Track geometry counters, buffer creation and deletion, live GPU memory and frame-time spikes after settling. Blindly disposing shared buffers can force surviving tiles to upload them again.

### 9. New shape types can miss loading-time preparation

[scene.js#L90–90](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/scene.js#L90-L90), [scene.js#L110–110](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/scene.js#L110-L110), [scene.js#L166–168](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/scene.js#L166-L168), [prepare.js#L10–21](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/prepare.js#L10-L21) and [net.js#L31–55](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/net.js#L31-L55) · **High confidence**

**Observed.** Preparation draws the objects already present. A later worker result can cause netsOf() to synchronously construct all detail levels on first encounter. Surface evaluation, normal construction, temporary arrays and typed-array conversion happen together. Shared shaders may already be compiled, so a new shape alone does not prove a shader stall.

**Change and possible saving.** Queue upcoming shapes incrementally as worker results arrive. Warm only missing material variants and textures before first visibility. This targets isolated long frames while entering unfamiliar districts.

**Proof and risk.** Correlate first-seen names with geometry construction time, program creation, texture uploads, buffer uploads and garbage collection. Compare first and second visits. Preparing the entire kit upfront increases loading time and memory.

### 10. Two ambient occlusion draws hide a substantial sampling cost

[film.js#L7–14](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/film.js#L7-L14) and [film.js#L33–37](https://github.com/HazePURPLEx/open-historia-haze/blob/ad036233bf05b2338c483095b5fad66741d232f0/src/Game/Space/made/film.js#L33-L37) · **High confidence in workload, medium in timing impact**

**Observed.** The half-resolution occlusion shader uses up to 19 depth samples per pixel. Smoothing uses 17 samples. At 1920 × 1080 this is up to 18,662,400 texture lookups per frame before early exits and edge skips.

**Change and possible saving.** If GPU timing warrants it, test equivalent filtering with fewer or reused samples against the existing image. The benefit would be GPU time at higher resolutions, with little change to call count.

**Proof and risk.** Compare GPU timings with effect("corners", false) at fixed camera positions and resolutions. Check contact shadows, halos, thin foreground edges and noise during motion.

## Order of work

Verify findings 1 and 5 before treating lower triangle counts as a gain. For sustained combat frame time, measure 2–4 first. Check leaf stability separately with 7. Use 6, 8 and 9 for movement and first-visit spikes. Pursue 10 if the resolution comparison indicates a meaningful GPU cost.
