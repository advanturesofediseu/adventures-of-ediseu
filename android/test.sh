#!/usr/bin/env bash
# JDK 17+ test harness. Arguments: built APK, optional older signed feed and
# optional directory of files retrieved from the public release origin.
set -euo pipefail
base=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
ed="${EDDSA_JAR:-$tmp/eddsa.jar}"
json="${JSON_JAR:-$tmp/json.jar}"
[[ -e "$ed" ]] || curl -fsSL https://repo.maven.apache.org/maven2/net/i2p/crypto/eddsa/0.3.0/eddsa-0.3.0.jar -o "$ed"
[[ -e "$json" ]] || curl -fsSL https://repo.maven.apache.org/maven2/org/json/json/20240303/json-20240303.jar -o "$json"
echo "4dda1120db856640dbec04140ed23242215a075fe127bdefa0dcfa29fb31267d  $ed" | sha256sum -c -
echo "3cf6cd6892e32e2b4c1c39e0f52f5248a2f5b37646fdfbb79a66b46b618414ed  $json" | sha256sum -c -
java -m jdk.compiler/com.sun.tools.javac.Main -cp "$ed:$json" -d "$tmp" "$base"/src/{ContentStore,Slice,Feed}.java "$base/test/ContentTest.java"
java -cp "$tmp:$ed:$json" com.advanturesofediseu.game.ContentTest "$tmp" "$@"
