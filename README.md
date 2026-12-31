# Adventures of Ediseu

An open-world adventure through the forests, coast and mountains of mythical Georgia. Explore Gonio Fortress, ride with Saba, and travel north to the frozen lakes.

[Windows releases](https://github.com/advanturesofediseu/adventures-of-ediseu/releases) · [Android installer](https://github.com/advanturesofediseu/adventures-of-ediseu/releases/tag/pc-v152.0.0) · [Play the web game](https://adventures-of-ediseu.adeptmoat32.chatgpt.site)

![Ediseu and the mountain fortress](dist/cover.webp)

## Update 172

Ride into Svaneti for the revised reunion with Saba and new English and Georgian performances. In **The Price of a Crossing**, Mzia and the White Sturgeon offer different ways onto a prison barge. Fight the King’s Hound and head for the watchtower. Explore new farms, Emerald Valley’s gardens and the Kaji caves along the way.

[Meet Saba](https://adventures-of-ediseu.adeptmoat32.chatgpt.site/?saba) · [Start Level 2 on a temporary save](https://adventures-of-ediseu.adeptmoat32.chatgpt.site/?crossing)

This checkout includes the signed game data for version 172. Earlier compatible Windows and Android launchers can check the game site for content updates. Back up your saves before upgrading.

## Update 152

In Sector 3, walk south from Royal Village and press E inside the Chidaoba circle. J grips, K braces and Space throws on the gold cue. On foot, switch between sword and bare hands with U or hold Guard and tap Strike on a touchscreen.

[Wrestle Givi](https://adventures-of-ediseu.adeptmoat32.chatgpt.site/?wrestling) · [Try the Enguri rooftops](https://adventures-of-ediseu.adeptmoat32.chatgpt.site/?parkour)

## Run locally

From the repository root, restore the models and chapter audio after each checkout or pull, then start a local server with Python 3. The first command joins the local parts and verifies each original file with SHA-256. It needs no network or account. Run it before testing, packaging or copying the game folder.

```sh
python tools/restore-models.py
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [the game](http://127.0.0.1:8000/) in a WebGL-capable browser. On Windows you can use `py` in place of `python`. The browser build includes its runtime dependencies. Browser progress is separate from the Windows edition.

## Project layout

| Folder | Contents |
| --- | --- |
| `dist/` | Playable browser game, JavaScript, 3D models, textures, fonts and audio |
| `model-parts/` | Large models split for transfer |
| `audio-parts/` | Local dialogue and chapter audio restored using the release inventory |
| `android/` | Offline Android app, launcher activity and public certificate fingerprint |
| `desktop/` | Windows launcher, local saves, custom icon and installer sources |
| `tests/` | Game and updater checks |
| `tools/` | Asset utilities and release signing |

## Check a release

Run these checks with a current Node.js installation.

```sh
node tests/atlas-weather.cjs
node tests/chidaoba.cjs
node tests/minimap.cjs
node tests/touch.cjs
node tests/release.cjs
node tests/pc-saves.cjs
node tests/update59.cjs
node tests/launcher-choice.cjs
node tests/production.cjs
node tests/pre-export.cjs
node tests/render-performance.cjs
node tests/offline.cjs
node tests/packaged-files.cjs
npm run build
node tests/update-host.cjs
```

## Windows and Android releases

Choose the x64 Setup EXE for Windows or the signed APK for Android from [Releases](https://github.com/advanturesofediseu/adventures-of-ediseu/releases). Both contain the game and can play offline.

- **Windows** keeps saves under Documents. The launcher checks GitHub and falls back to the signed website feed. Use `--offline` to skip network checks.
- **Android** needs Android 8 or later, a recent Android System WebView and WebGL 2 support. Open the APK on your phone to install it. Saves stay in that app on the device. For game content, tap **Updates** or **Update to v172** on the title screen and select **Update now**. For a new Android launcher, install the new APK over the current app. Uninstalling the app or clearing its storage deletes local saves.

### Checking the shared update server

Deploy the browser build from `out/` after running `npm run build`. PC and Android expect the exact bytes listed in `dist/pc/latest.json` even between releases. The build separates browser changes and verifies every signed download before publication. If a changed file needs to be recovered, use a checkout with the history of the commit that published the signed feed.

After publishing, use a restored previous release and the new APK to test the public downloads in a temporary directory. Run from the matching new release checkout with Node 22+, Bash and JDK 17+. Omit the APK argument to run just the PC checks.

```sh
node tests/live-update.cjs ../previous-release/dist /path/to/new-release.apk
```

This checks the game site manifest, downloads changed files through the PC updater, simulates a successful launch, reopens the installed files and checks a test save and backup. The Android test uses the same downloads with its own content store. GitHub Actions handles native installation separately.

### Building and publishing

Restore the models and audio first. Follow the [desktop release instructions](desktop/RELEASE.md) for the Windows toolchain and signed game feed. The normal PC export now builds, checks and publishes both packages, their SHA-256 checksums and the Windows update manifest together. The release tag stays `pc-vMAJOR.MINOR.PATCH` for installed launchers. See the [production audit](PRODUCTION-AUDIT.md) for the performance checklist.

For Android, install JDK 21, Android SDK Platform 36 and Build Tools 35.0.1 on Linux. Set `ANDROID_HOME` to the SDK directory. Point `EDISEU_KEYSTORE` at the original private PKCS#12 keystore (alias `ediseu`) and `EDISEU_PASSFILE` at its separate passphrase file. Keep both files and the PC signing key outside the repository. Only the Android public certificate fingerprint is tracked here.

```sh
# Build and check just the Android package locally
python tools/export-android.py

# Build and publish both packages
python tools/export-pc.py path/to/electron-v45.8.2-win32-x64.zip
```

Use `--windows-only` on the combined export for a deliberate Windows-only release. A missing Android signing key stops the normal paired export. Android updates must keep the same package ID, local origin and signing certificate. The version code is `major * 10000 + minor * 100 + patch` and must increase for each new build.
