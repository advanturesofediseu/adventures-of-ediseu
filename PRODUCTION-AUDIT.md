# Adventures of Ediseu · PC v66 performance audit

**Release decision — candidate for Windows testing.** All 45 automated suites passed. The Windows x64 application payload was assembled and its contents verified. No installer was released. An actual Windows launch, frame pacing, visual quality and GPU memory still need hardware validation. The application still allocates memory.

The comparison starts from v65 at commit `429b47b4782b92c1de9a324a9612643c358864c3`. This candidate keeps the existing quality controls, draw distances, saves, gameplay controls and optional launcher updates. Both the main campaign and the classic siege game are included.

## Measurements

| Experiment | v65 | v66 | Interpretation |
| --- | ---: | ---: | --- |
| One 1/120 s simulation update and one camera sweep | 121,624 B | 13,154 B | 89% lower sampled allocation per pass |
| One 60 Hz frame budget, simulation and camera only | 117,808 B | 22,345 B | 81% lower even with four player steps in v66 |
| Median batch time per simulated 60 Hz frame with allocation profiling enabled | 380 µs | 266 µs | Diagnostic CPU measurement only |

The Node 24.24.0 test walks a repeated Martvili route starting at x 90, s 298. It warms 480 passes and samples five batches of 2,400 passes with V8's 4,096-byte sampling interval. It includes collected objects. Playback, GPU work, the HUD, saving, and painting are excluded. Times varied substantially across batches. Neither measurement predicts game FPS or a zero-GC result. The frame-budget test uses one v65 step versus four v66 steps with one camera sweep in both cases.

| Building submission test | Draw API calls | Indices | Repeat geometry uploads |
| --- | ---: | ---: | ---: |
| Standard WebGL fallback | 1,053 | 1,036,716 | 0 |
| WEBGL_multi_draw | 166 | 1,036,716 | 0 |

The test queues all 1,118 eligible full-detail static architecture meshes at once, with a mock WebGL call recorder. These are two v66 paths. The counts describe API submissions, not driver work or a typical visible scene. The second pass checks buffer reuse. Independent tests check material isolation, tree poses, depth handling, texture eviction and fire batching.

## Bottlenecks and changes

| Area | Finding | Change or remaining action |
| --- | --- | --- |
| Camera and collision | Repeated scans of all walls, rebuilding candidates at every camera sweep and testing objects throughout the boom | Indexed nearby walls, cached a padded broad phase, and reused packed numeric bounds. Recheck dimensions, contact and roof state every frame. Tests compare local wall results and 350 moving and zooming queries against fresh lookups. |
| Terrain and roads | Repeated intermediate road data and point calculations during floor queries | Reuse road scratch storage and scalar distances. Height evaluation remains CPU work, especially on slopes. |
| Navigation | Local search allocated a fresh queue and many candidate nodes | Reuse the search queue, visited set, obstacle buffers and candidate storage. Returned routes keep their own corners to avoid corrupting another actor's path. New paths and set growth still allocate. |
| Animation | Leg and arm solves, reins, riders, swimming, petting, fishing and camp poses created frequently discarded math objects | Reuse vectors, matrices, quaternions, solver outputs and rig-local buffers. Initial rig creation, rare state transitions and model detail changes can still allocate. |
| Projection and visibility | Transformed actor lists, nearby sorting, screen points, sky colors and light parameters were rebuilt during drawing | Reuse cast buffers, bounded nearby selection, projection outputs, sky and shadow storage. Reuse cinematic cast and meteor trail buffers. |
| Input | Gamepad filtering, array slicing, copying keys and creating callbacks during polling | Iterate connected devices directly, rotate button buffers, reuse stick outputs and a temporary key overlay. Browser gamepad snapshots and connection changes remain outside the steady-state pool. |
| Combat and effects | Sparks, arrow state, magic bolts and impact objects created during fights | Both games have 224 spark slots each. The campaign reuses one companion shot, four spell slots and 16 impact slots. Saturated transient pools skip excess effects. Normal spell cadence is below the limit. |
| Pickups | Treasure respawn replaced active records | Reposition 15 reusable chest records and preserve a separate opening effect. Forage nodes already persist through cooldown. Classic shards keep their meshes and toggle visibility. Choosing a new spawn, awarding loot and saving remain event costs. |
| Geometry | Repeated static building submissions incurred redundant driver calls | Pack eligible world-space architecture into shared vertex and index pages. Merge compatible ranges by material, use multi-draw when present and retain individual draws otherwise. Keep moving doors, characters, plant transforms, fades and damaged objects out of the static path. Preserve existing tree instancing and terrain batching. |
| GPU streaming | First-use texture, atlas, model and buffer uploads can hitch | Retain lazy loads, cache reuse and cold texture eviction. New pages, resizing, first shader compilation and GPU context recovery remain hardware test targets. |
| Time steps | Movement and timers consumed different amounts of a stalled frame. Display-dependent integration also changed results. | Bound active elapsed time to 50 ms and advance gameplay in 1/240 s increments, at most 12 per render callback. Carry fractional time. Drop hidden time and use a nominal resume step after long gaps. Only the last simulation step requests a paint. |
| Background simulation | Running full background AI four times per 60 Hz frame would waste the savings | Use a 60 Hz accumulated clock for village, birds, Koxi, nearby polar wildlife and everyday NPC work. Keep fine steps for the player, collision and combat. Interactions, AI, inventory and timer tests cover representative paths. |
| CPU renderer and UI | Canvas image readbacks, gradients, dynamic strings, overlays and text updates still generate work | Reuse output and depth storage. Canvas readback still allocates, especially at high resolution. Measure the software fallback independently. |
| Audio and storage | Web Audio sources, decoding, first-play setup, checkpoints and JSON serialization can spike | Preserve existing caches, save compatibility and recovery. One-shot sound nodes, save snapshots and input events remain sources of allocations. |
| Diagnostics and unused data | Logging, obsolete variables and redundant scratch state in both entry paths | Removed console.log calls including vendored log sites, retained warnings, licenses and test output. Disabled PC DevTools. No gameplay cheat shortcut was found. Kept the user-facing FPS toggle, character viewer and backpack API. Shared and dynamically named assets were checked across both games. No packaged asset was proven orphaned. |
| PC packaging | The previous installer baseline was behind the game contents | Synced the package version and signed file manifest. Checked all 240 files in the assembled Electron Windows x64 payload, 328 archive entries total. The content signature does not sign the Windows executable. |

## Offline operation

Launch `"Adventures of Ediseu.exe" --offline` to start directly from installed files without an update check. Normal launches retain the optional GitHub and game-site check. The game renderer blocks HTTP and HTTPS and serves the local signed files. Documentation, SVG namespaces, vendored warnings and the optional updater still contain URL strings.

The offline test checks relative entry points, styles, fonts, artwork, speech files in both languages, hoof surfaces, sound effects, character paths, launcher assets and the embedded resources of 16 GLBs. It checks script parsing and missing or unaccounted files. The launcher simulation verifies zero update calls with `--offline`. Physical network isolation on a Windows machine remains a release check.

The browser build uses local fetch calls. Use the loopback server in the README instead of opening index.html via file URLs. The two large models are already assembled in this ZIP. The repository also retains their split sources for reproducible checkout.

## Reproducing the checks

From the source directory, use Python 3.11+ and Node 24. These commands need no package install for the included runtime and tests.

```sh
python tools/restore-models.py
node tests/production.cjs
node tests/pre-export.cjs
node tests/render-performance.cjs
node tests/offline.cjs
node tests/packaged-files.cjs
node --random-seed=66 tools/profile.cjs dist
node --random-seed=66 tools/profile.cjs dist --frames60
```

To compare, replace `dist` with an assembled v65 dist folder. The profiler uses the same scenario for both. Run every test in a separate process from PowerShell with the following command.

```powershell
Get-ChildItem tests -Filter *.cjs | ForEach-Object {
    node $_.FullName
    if ($LASTEXITCODE -ne 0) { throw $_.Name }
}
```

The campaign test checks position, health, stamina, gait state, a world timer and a crow clock after two seconds of simulated movement at 60, 75, 90, 120, 144, 165, 200 and 240 Hz. Classic mode has matching scheduler coverage. Additional checks cover tab suspension, stalls, fractional display scaling, collisions, both rendering paths at the submission level, travel, inventory, combat, PC save recovery and optional updates. These are simulated rates. The suite does not exhaust every NPC or input sequence.

## Before public release

1. Run the packaged game on Windows offline, then online. Check Continue, manual save, exit, rollback and a declined update against copies of existing saves.
2. Capture frame times on target GPUs at the intended resolutions. At 60 Hz the budget is 16.67 ms. Record p95, p99, maximum frame time, GC pauses and memory after warm-up. Repeat with a cold cache. Include a fast eagle flight, village doors, campfire, combat, river tour and the polar camp. Check the forest and fortress from the islands.
3. Test both multi-draw support and the fallback. Check shadows, animated doors, skinning, foliage, water, particles and controller hotplug. The local Chromium wrapper had no browser executable, so no real GPU or Windows session was available for this audit.
4. Release procedure updated after the audit. Confirm the signed feed is deployed before publishing a public installer from the matching main commit. Keep the signing key private.
