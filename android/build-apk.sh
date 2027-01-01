#!/bin/bash
# Builds waffles.apk from the game files. GitHub runs this by itself after every upload.
# Needs: SIGNING_KEY (from signing-key.txt), VERSION_CODE (a number that goes up), REPO (name/project, or empty)
set -euo pipefail
cd "$(dirname "$0")"; ROOT="$(cd .. && pwd)"; OUT="$ROOT/build"; rm -rf "$OUT"; mkdir -p "$OUT"/{assets/www,classes,src/app/waffles}
: "${VERSION_CODE:?}"; REPO="${REPO:-}"
if [ -z "${SIGNING_KEY:-}" ]; then echo "::error::The SIGNING_KEY secret is missing. Add it under Settings, Secrets and variables, Actions, then run this again."; exit 1; fi
[[ "$REPO" =~ ^([A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+)?$ ]] || { echo "Bad REPO"; exit 1; }
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
[ -f "$JAR" ] || { echo "Install the tools first: sudo apt-get install aapt apksigner zipalign libandroid-23-java dalvik-exchange"; exit 1; }
cp "$ROOT"/{index.html,style.css,fonts.css,three.min.js,cat.js,art.js,audio.js,rooms.js,app.js,games.js,learn.js,update.js} "$OUT/assets/www/"
sed -i 's#<link rel="manifest"[^>]*>##; s#<link rel="icon"[^>]*>##; s#<link rel="apple-touch-icon"[^>]*>##' "$OUT/assets/www/index.html"
printf 'package app.waffles;\n\nfinal class Config {\n  static final String REPO = "%s";\n}\n' "$REPO" > "$OUT/src/app/waffles/Config.java"
javac -nowarn -Xlint:-options -source 8 -target 8 -bootclasspath "$JAR" -d "$OUT/classes" src/app/waffles/*.java "$OUT"/src/app/waffles/*.java
dalvik-exchange --dex --min-sdk-version=26 --output="$OUT/classes.dex" "$OUT/classes"
aapt package -f -M AndroidManifest.xml -S res -A "$OUT/assets" -I "$JAR" -0 arsc --min-sdk-version 26 --target-sdk-version 34 --version-code "$VERSION_CODE" --version-name "1.$VERSION_CODE" -F "$OUT/raw.apk"
(cd "$OUT" && zip -q -X raw.apk classes.dex)
zipalign -f -p 4 "$OUT/raw.apk" "$OUT/aligned.apk"
umask 077; export KEY_PASS="${SIGNING_KEY%%:*}"; printf '%s' "${SIGNING_KEY#*:}" | tr -d ' \r\n' | base64 -d > "$OUT/key.p12"
apksigner sign --ks "$OUT/key.p12" --ks-type PKCS12 --ks-key-alias waffles --ks-pass env:KEY_PASS --key-pass env:KEY_PASS --out "$OUT/waffles.apk" "$OUT/aligned.apk"; rm -f "$OUT/key.p12"
apksigner verify "$OUT/waffles.apk"; echo "Built $OUT/waffles.apk"
