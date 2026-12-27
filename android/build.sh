#!/usr/bin/env bash
# Run from any directory. The output is a standalone, signed APK.
set -euo pipefail
: "${ANDROID_HOME:?Set ANDROID_HOME to the Android SDK}"
: "${EDISEU_KEYSTORE:?Supply the existing Android PKCS12 path}"
: "${EDISEU_PASSFILE:?Supply the keystore password file path}"
out=$(realpath -m "${1:?Supply the output APK path}")
cd "$(dirname "$0")/.."
bt="${BUILD_TOOLS:-$ANDROID_HOME/build-tools/35.0.1}"
jar="$ANDROID_HOME/platforms/android-36/android.jar"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp"/{classes,dex,res/drawable-nodpi}
# This library supplies Ed25519 on older Android devices only.
ed="${EDDSA_JAR:-$tmp/eddsa.jar}"
if [[ ! -f "$ed" ]]; then
  curl -fsSL https://repo.maven.apache.org/maven2/net/i2p/crypto/eddsa/0.3.0/eddsa-0.3.0.jar -o "$ed"
fi
echo "4dda1120db856640dbec04140ed23242215a075fe127bdefa0dcfa29fb31267d  $ed" | sha256sum -c -
node tests/packaged-files.cjs
major=$(node -p "JSON.parse(require('./dist/pc/latest.json').payload).version")
cp desktop/000gameicon.webp "$tmp/res/drawable-nodpi/ediseu.webp"
"$bt/aapt2" compile --dir "$tmp/res" -o "$tmp/resources.zip"
"$bt/aapt2" link -I "$jar" --manifest android/AndroidManifest.xml --version-code "$((major*10000))" \
    --version-name "$major.0.0" -o "$tmp/app.apk" "$tmp/resources.zip"
java -m jdk.compiler/com.sun.tools.javac.Main -encoding UTF-8 -source 8 -target 8 -bootclasspath "$bt/core-lambda-stubs.jar:$jar" \
    -cp "$ed" -d "$tmp/classes" android/src/*.java
"$bt/d8" --release --lib "$jar" --min-api 26 --output "$tmp/dex" "$ed" "$tmp/classes"/com/advanturesofediseu/game/*.class
# Explicit inventory. Don't include launchers, build scripts, or signing keys.
python3 - "$tmp" <<'PY'
import sys, pathlib, json, zipfile
tmp=pathlib.Path(sys.argv[1])
feed=pathlib.Path('dist/pc/latest.json')
manifest=json.loads(json.loads(feed.read_bytes())['payload'])
with zipfile.ZipFile(tmp/'app.apk','a',compression=zipfile.ZIP_DEFLATED,compresslevel=7) as apk:
    apk.write(tmp/'dex/classes.dex','classes.dex')
    apk.write(feed,'assets/release.json')
    apk.write('android/menu.js','assets/menu.js')
    for file in manifest['files']:
        name=file['name']
        method=zipfile.ZIP_STORED if name.endswith(('.mp3','.webp','.png','.woff2')) else zipfile.ZIP_DEFLATED
        apk.write('dist/'+name,'assets/game/'+name,compress_type=method)
PY
"$bt/zipalign" -f 4 "$tmp/app.apk" "$tmp/aligned.apk"
"$bt/apksigner" sign --ks "$EDISEU_KEYSTORE" --ks-type PKCS12 --ks-pass "file:$EDISEU_PASSFILE" \
    --v4-signing-enabled false --out "$tmp/signed.apk" "$tmp/aligned.apk"
"$bt/apksigner" verify --verbose --print-certs "$tmp/signed.apk" | tee "$tmp/certificate"
grep -q 'certificate SHA-256 digest: a64268ae160e441f076dae19135bcfa05c0f2f1fadd14fd543c336080d4e14e4' "$tmp/certificate"
"$bt/zipalign" -c 4 "$tmp/signed.apk"
cp "$tmp/signed.apk" "$out"
sha256sum "$out"
