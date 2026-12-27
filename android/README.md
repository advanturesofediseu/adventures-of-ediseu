# Adventures of Ediseu for Android

This is the one-time upgrade from the v86 wrapper. It keeps the original package
ID, Android signing certificate, activity, local HTTPS origin and WebView storage.
The APK includes a complete offline game. The app needs Internet access only for
game updates. It has no package-install permission or Android installer flow.

## In-game updates

The title screen shows **v93 · Updates** in the top right. Startup checks for a
new release in the background. Tap the badge to check again, read the size and
release notes, and choose **Update now** or **Later**. The menu stays usable
offline. Changing game files requires a title-screen reload. The app remains
installed, with the same save slots, settings and storage.

The Android client follows the same signed feed as the PC launcher. To ship
content, increment the integer release number, sign the finished site with
`node tools/sign-release.cjs VERSION NOTES-FILE PRIVATE-KEY-OUTSIDE-REPO`,
keep the desktop baseline and version in sync, run `node tests/packaged-files.cjs`
and deploy the entire matching site atomically. Keep the private key off the
site and out of source control. The release must retain the title page's
`ready`, `mode`, and `rendered` startup signals. Test compatibility with the
existing shell and saved data before deployment. Publish a higher version if
a release needs correcting. Native wrapper changes require a separately
signed Android release.

The client verifies the Ed25519 signature before interpreting the inventory.
It checks the product, version, file sizes, paths and web extensions. It fetches
missing hashes from the fixed HTTPS origin, verifies SHA-256 while streaming,
then stages a trial in app-private storage. No executable Android code is loaded.
WebView receives a read-only, per-page file set. The renderer must load the scene
and reach the title before the manifest is promoted atomically. Interrupted
trials stay on the previous build. Startup revalidates downloaded content and
can recover from the previous manifest or bundled copy. A failed trial is
available on explicit retry. The update store never touches WebView save data.

## Build and check

Use Linux, JDK 21, Android SDK platform 36, build tools 35.0.1, Node 22+,
Python 3, curl and sha256sum. Set ANDROID_HOME, EDISEU_KEYSTORE (PKCS12)
and EDISEU_PASSFILE to absolute paths outside the repository. For GitHub
source checkouts, restore any split models using `python3 tools/restore-models.py`
first. The script verifies the game inventory and the v86 certificate fingerprint.

```sh
bash android/build.sh /tmp/Ediseu.apk
bash android/test.sh /tmp/Ediseu.apk
# Optional second argument for checking a real delta from a prior release
bash android/test.sh /tmp/Ediseu.apk /tmp/prior-signed-manifest.json
```

The scripts pin the EdDSA-Java 0.3.0 fallback (CC0, net.i2p.crypto)
and the host-only JSON-java 20240303 test dependency by SHA-256. Set
EDDSA_JAR and JSON_JAR to local copies for offline builds and tests.
