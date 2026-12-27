# Adventures of Ediseu · The Grand Bazaar

**Sector 6 · 42.014193° N, 42.008752° E**. Look for the pool and palms on the world map. Walk north from the water to reach the chieftain's tent. The bazaar and its outlying lanes occupy an ellipse with radii of 181 m east and 411 m north, about 33.6% of the 639 × 1,088 m sector. Open ground between neighbourhoods is included in this footprint.

The deterministic layout has 104 tents, 43 houses, 16 stalls, nine roads, three watchtowers, nine tethered horses, nine supply carts and 29 traders. The heights for the basin and the pavilion steps are included in walking and riding. No new save fields are required.

## Use the build

Extract the entire ZIP before opening `index.html`. Keep the directory structure intact. The offline game includes the local runtime, art, audio and all six environment scripts. A web host may also serve the extracted directory as static files. For a desktop wrapper, keep its normal WebGL2 and user-gesture audio support enabled.

## Integration in this project

The attached build already runs this code. To port a change, use the corresponding v90 renderer, scene and gameplay files together. These are classic scripts with no bundler or CDN. The village builder uses the game's geometry helpers, collision bins and actor rigs. It is not a standalone Three.js scene.

1. Keep `world.js`, `village.js`, `figures.js`, `regions.js`, the existing region and actor modules, and the renderer in their normal order. Load `weather.js`, `AudioWeatherEngine.js`, `WorldAtmosphereLights.js`, `NPCWeatherReactionSystem.js`, `Sector6DesertVillage.js` and `environment.js` before `campaign.js`.
2. The terrain sampler calls `desertGrade(x, s, baseHeight)` from `steppe.js`. The game uses metres, with east as x, north as s, up as y and renderer z equal to −s. The village uses a local seeded generator, leaving the main world seed alone.
3. `realm.js` calls `buildEnvironment()` once after `addRegions()` and `snowVillage.build()`. It builds the settlement and registers the actors and emitters. The actual village call can also take an explicit centre.

```js
globalThis.desertVillage = buildDesertVillage(
  structures, terrainLevel, { x: 724, s: 1580 }
)
```

Pass the game's culled `structures` list or a scene with `.add()`. The result includes `center`, `radii`, `lots`, `market`, `paths`, `towers`, `horses`, `people`, `shelters`, `shadows` and `deck(x,s)`. Read `lot.shelterPoint` for a specific doorway, stall or tent. Move the grading centre, deck bounds, map icon, shader water bounds, culling bounds and location label together if relocating the whole district.

4. `campaign.js` supplies elapsed seconds during active gameplay. The clock pauses in menus. Do not run a second animation loop.

```js
const dt = Math.min(elapsedSeconds, 0.05)
if (mode === 'play' && player) tickEnvironment(dt, player)
```

`environment.js` derives the region with `sector(player.x, player.s)`. The starting territory uses the forest profile, with a cold exception for the snowy highlands. In Sector 8 the eastern grasslands and riverbanks raise `hybridMix`, the forest fraction from 0 to 1. All other transitions interpolate from the current visual mix over six seconds. Arctic crossings convert lingering liquid to ice. The default day lasts about 22 minutes 46 seconds of play. Set `timeManager.period` in seconds to change it.

The expanded order for a custom loop is shown below. In the integrated game, `tickEnvironment` also manages audio pause, coordinates lightning, refreshes replaced actors after loading, and advances nearby traders.

```js
timeManager.update(dt)
weatherManager.update(dt, sectorId, forestFraction)
audioEngine.hybridMix = weatherManager.hybridMix
audioEngine.daylight = timeManager.daylight
audioEngine.update(weatherManager.currentSector, weatherManager.currentWeather,
                   timeManager.isNight, dt)
npcWeather.update(dt, player)
atmosphereLights.update(dt, player, weatherManager, timeManager)
```

5. The global getters are `currentSector`, `currentWeather`, `windDirection`, `windStrength`, `hybridMix`, `timeOfDay` and `isNight`. `gpu.js` consumes the sky, directional light, wetness, heat, wind, nearest lights and canopy projections. Shadows use projected footprints and terrain normals to avoid a full dynamic shadow map. `drawCaravans()`, `drawEnvironmentLights()` and `drawLocalWeather()` render local actors, depth-tested glows and weather. The pools hold six unshadowed point lights, 80 smoke puffs and 520 weather motes. Static props share baked geometry for WebGL instancing.

## Audio, NPC and light examples

The game calls `audioEngine.init(ac)` on its existing unlock gesture. On a standalone page use `new AudioWeatherEngine().arm()` instead. Three six-second generated noise loops feed the four buses. The engine reuses its noise, oscillators, filters and envelopes. It requires no recordings. Connect an optional 0–1 range input and mute button with the following handlers.

```js
slider.oninput = () => audioEngine.setMasterVolume(slider.valueAsNumber)
muteButton.onclick = () => audioEngine.toggleMute()
```

Use a separate registration for each actor. The example variables below refer to actors and surveyed anchors in the scene. Use `npcWeather.step(record, dt)` only on a clear local lane. For longer routes use the actor's navigator with `record.goal`, then call `npcWeather.arrive(record)`. The integrated polar household uses its own escort and carry routine.

```js
const roof = npcWeather.registerShelter(porch, 'awning')
const hearth = npcWeather.registerShelter(fire, 'fire')
npcWeather.register(woodcutter, 'woodcutters', { homePoint: hut, shelterPoint: leanTo })
npcWeather.register(gardener, 'gardeners', { homePoint: cottage, shelterPoint: roof })
npcWeather.register(parent, 'inuitAdults', { shelterPoint: igloo, firePoint: hearth })
npcWeather.register(child, 'babies', { shelterPoint: igloo, firePoint: hearth })
npcWeather.register(mount, 'horses')
npcWeather.register(deer, 'wildlife', { shelterPoint: pine })
npcWeather.register(trader, 'travelers', { shelterPoint: stall, firePoint: brazier })
atmosphereLights.registerLantern({ x, s, y }, { sector: 6 })
atmosphereLights.registerCampfire(brazier, { sector: 6 })
atmosphereLights.registerWindow(windowCenter, { sector: 1, mesh: glass })
```

Light coordinates include an absolute y in metres. Windows use a separate material per independently lit pane. Lamps fade in from 17:30 to 19:30, out from 05:30 to 07:00, with per-prop delays up to 30 game minutes. Severe weather adds 1–6 real seconds of ignition delay. Permanent sheltered fires stay lit. Nearby NPCs re-evaluate every 1–2 seconds and react after a staggered 1–5 second delay.

## Preview in the console

Run these during gameplay. Biome overrides change the weather at the current position. They do not teleport the player or spawn a second settlement.

```js
setBiome(6)
setTime(18.5)
setWeather('sandstorm')
npcWeather.forceCheck()
npcWeather.logStates()
audioEngine.forcePreset(5, 'blizzard')
atmosphereLights.forceNightGlow(true)
atmosphereLights.setSmokeWind({ x: 1, s: 0 }, 0.95)
```

To restore normal play, release all overrides. Passing a number to `setTime` pins the clock. Changing biome clears the previous forced weather.

```js
setBiome(null)
setWeather('auto')
setTime(null)
audioEngine.forcePreset(null)
atmosphereLights.forceNightGlow(false)
atmosphereLights.setSmokeWind(null)
npcWeather.forceCheck()
```

| Sector | Valid weather names |
| --- | --- |
| 0 and 1 | clear, overcast, rain, storm |
| 5 | clear, snowfall, blizzard, freezingFog |
| 6 | clear, windy, sandstorm, desertRain |
| 7 | clear, dryWind, distantStorm |
| 8 | clear, windy, mist, rain |

## Exact sRGB source palettes

These are the six base colours before cloud, dust, lightning and exposure adjustments. Sector 8 shows its midpoint. Its dry and green ends interpolate toward Sectors 6 and 1.

| Region | Time | Sun or moon | Upper sky light | Ground light | Zenith | Horizon | Fog |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 · Forest | Sunrise 06:15 | #ffbb68 | #f4cbaf | #74668b | #657ab0 | #ffb770 | #e5ab7b |
| 1 · Forest | Noon 12:00 | #fff2d1 | #d5edff | #989467 | #4378a4 | #c6e1e6 | #afc8c2 |
| 1 · Forest | Golden hour 17:30 | #ffb544 | #ffd391 | #8d655d | #547aa4 | #ffb951 | #edb274 |
| 1 · Forest | Sunset 18:45 | #ff7637 | #f69171 | #584471 | #343361 | #f8844c | #c57062 |
| 1 · Forest | Night 20:18–05:00 | #bedbff | #55719f | #322f50 | #071120 | #202c49 | #253752 |
| 5 · Polar | Sunrise 06:15 | #ffe7aa | #ffd4eb | #a6b9f5 | #858ecd | #ffc8d5 | #dbc8e2 |
| 5 · Polar | Noon 12:00 | #fffbed | #e0f4ff | #96bcf2 | #558cca | #dcf5ff | #c0daef |
| 5 · Polar | Golden hour 17:30 | #ffdb92 | #ffdcde | #96aee8 | #758ec4 | #ffc3ad | #e7cccf |
| 5 · Polar | Sunset 18:45 | #ffae91 | #dea6f1 | #8789d0 | #504c93 | #f589ab | #ae98c6 |
| 5 · Polar | Night 20:18–05:00 | #f3fbff | #769adb | #3d5585 | #050d2d | #20356a | #314877 |
| 6 · Desert | Sunrise 06:15 | #ff983a | #ffaf84 | #764366 | #685074 | #ff7b34 | #da774f |
| 6 · Desert | Noon 12:00 | #fff3be | #ffeac1 | #cc965d | #468bc2 | #ffe5af | #e6c697 |
| 6 · Desert | Golden hour 17:30 | #ff9d32 | #ffa867 | #893d4a | #846179 | #ff7929 | #e59141 |
| 6 · Desert | Sunset 18:45 | #ff4825 | #ff7850 | #632447 | #52224e | #f64622 | #b14d42 |
| 6 · Desert | Night 20:18–05:00 | #c2ddff | #586dac | #3d2c52 | #090921 | #212044 | #302b50 |
| 7 · Badlands | Sunrise 06:15 | #ff8949 | #ffb38d | #794660 | #775179 | #ff7635 | #d07148 |
| 7 · Badlands | Noon 12:00 | #ffdfa2 | #f0d4b0 | #b77f66 | #637eaa | #eac18b | #d9ac84 |
| 7 · Badlands | Golden hour 17:30 | #ff883c | #ff9863 | #7b3b56 | #865577 | #ff712c | #d67646 |
| 7 · Badlands | Sunset 18:45 | #ff4f31 | #ed744d | #5e2247 | #491d4c | #dd392e | #a74549 |
| 7 · Badlands | Night 20:18–05:00 | #b7d3ff | #596ca0 | #35294f | #090a23 | #211d40 | #302843 |
| 8 · Hybrid | Sunrise 06:15 | #ffaa51 | #ffbf9a | #755578 | #675695 | #ff994a | #e09165 |
| 8 · Hybrid | Noon 12:00 | #fff3c8 | #eaeccc | #b29661 | #4482b3 | #e3d3ae | #cbc7a3 |
| 8 · Hybrid | Golden hour 17:30 | #ffa93b | #ffbf7c | #8b5054 | #6c6d8f | #ff993d | #e9a25b |
| 8 · Hybrid | Sunset 18:45 | #ff602e | #f98561 | #5e345c | #432b58 | #f76537 | #bb5f52 |
| 8 · Hybrid | Night 20:18–05:00 | #c0dcff | #576fa6 | #382e51 | #080d21 | #21264a | #2b314e |
